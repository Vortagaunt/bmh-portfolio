/**
 * The renderer. Draws into our own float buffers only; the browser's compositor
 * never touches a frame, so large frames can't drop tiles and 3D can't shear.
 *
 * One output frame:
 *   N sub-frames across a 180 degree shutter, each nudged by part of a pixel
 *     -> averaged in 32-bit float (motion blur and clean edges in one go)
 *     -> bloom and light rays
 *     -> highlight roll-off, sRGB curve, dither
 *     -> packed on the GPU as 10-bit planar YUV and read back
 */
import * as THREE from "three";
import { COMMON, FULL_VERT } from "./glsl.js";
import { halton } from "./time.js";

THREE.ColorManagement.enabled = false;
export const W = 1920, H = 1080;

const lin1 = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** "#003C24" to linear light */
export const lin = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Color(lin1((n >> 16) / 255), lin1(((n >> 8) & 255) / 255), lin1((n & 255) / 255));
};

const raw = (fragmentShader, uniforms, extra = {}) => new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3, vertexShader: FULL_VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra });

export class Engine {
  constructor({ width, height, alpha = false }) {
    this.w = width; this.h = height; this.scale = height / H; this.alpha = alpha;
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 16;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    this.gl = this.r.getContext();
    this.gl.getExtension("EXT_color_buffer_float"); this.gl.getExtension("EXT_float_blend"); this.gl.getExtension("OES_texture_float_linear");
    this.r.autoClear = false;
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.r.toneMapping = THREE.NoToneMapping;

    const rt = (w, h, type, depth = false, o = {}) => new THREE.WebGLRenderTarget(w, h, {
      type, format: THREE.RGBAFormat, depthBuffer: depth, stencilBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
    const HF = THREE.HalfFloatType, FL = THREE.FloatType, near = { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter };
    this.main = rt(width, height, HF, true);
    this.main.depthTexture = new THREE.DepthTexture(width, height, THREE.FloatType);
    this.refl = rt(width >> 1, height >> 1, HF, true);
    this.acc = rt(width, height, FL, false, near);
    this.fin = rt(width, height, HF, false, near);
    /* bloom chain: more levels at bigger sizes, so the glow is the same size on the board */
    this.levels = 6 + Math.round(Math.log2(this.scale)) + 1;
    this.down = []; this.up = [];
    for (let i = 0, a = width >> 1, b = height >> 1; i < this.levels; i++, a = Math.max(2, a >> 1), b = Math.max(2, b >> 1)) {
      this.down.push(rt(a, b, HF)); if (i < this.levels - 1) this.up.push(rt(a, b, HF));
    }
    this.rayA = rt(width >> 2, height >> 2, HF); this.rayB = rt(width >> 2, height >> 2, HF);
    this.fill = alpha ? rt(width, height, HF, false, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }) : null;
    this.pack = alpha ? rt(width / 2, height * 4, THREE.UnsignedByteType, false, near) : rt(width / 2, height * 2, THREE.UnsignedByteType, false, near);
    this.rgb8 = null;

    /* uniforms every material shares */
    this.U = {
      uRes: { value: new THREE.Vector2(width, height) }, uFloorY: { value: -400 }, uEye: { value: new THREE.Vector3() },
      uWipe: { value: 1e6 }, uSweep: { value: new THREE.Vector4(-9999, 160, 0, 0) }, uKey: { value: lin("#F1F2F0") },
      uPow: { value: new THREE.Vector2(0, 0) }, uPhase: { value: new THREE.Vector2(0, 0) }, uSeed: { value: 0 },
    };
    /* the finish */
    this.post = { bloom: 0.55, rays: 0, rayX: 0, rayY: 0, rayR: 260, rayLen: 0.55, rayCol: lin("#D6E2DA"), vig: 0.3, exposure: 1 };

    this.tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.tri.frustumCulled = false;
    this.quad = new THREE.Scene(); this.quad.add(this.tri);
    this.flat = new THREE.Camera();
    this.#materials();

    this.scene = new THREE.Scene();
    this.cam = new THREE.Camera();
    this.cam.matrixAutoUpdate = false; this.cam.matrixWorldAutoUpdate = false;
    this.view = {};
  }

  #materials() {
    const t = () => ({ value: null });
    const head = `precision highp float; precision highp int; precision highp sampler2D; out vec4 o;\n`;
    this.mAdd = raw(`${head} uniform sampler2D a; uniform float k; void main(){ o = min(texelFetch(a, ivec2(gl_FragCoord.xy), 0), vec4(64.)) * k; }`,
      { a: t(), k: { value: 1 } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
    /* only light brighter than paper white blooms, so type faces stay crisp */
    this.mBright = raw(`${head} uniform sampler2D a; uniform vec2 px; uniform float karis;
      vec3 g(vec2 uv){ vec3 c = texture(a, uv).rgb; float m = max(c.r, max(c.g, c.b)); return c * (max(m - .98, 0.) / max(m, 1e-4)); }
      void main(){ vec2 uv = gl_FragCoord.xy * px; vec3 s = vec3(0.); float w = 0.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 c = min(g(uv + vec2(x, y) * px * .5), vec3(14.)); s += c; w += 1.; }
        o = vec4(s / w, 0.); }`, { a: t(), px: { value: new THREE.Vector2() }, karis: { value: 1 } });
    this.mDown = raw(`${head} uniform sampler2D a; uniform vec2 px;
      void main(){ vec2 uv = gl_FragCoord.xy * px, h = px * .5; vec4 s = texture(a, uv) * 4.;
        s += texture(a, uv + vec2(-h.x, -h.y)) + texture(a, uv + vec2(h.x, -h.y)) + texture(a, uv + vec2(-h.x, h.y)) + texture(a, uv + h); o = s / 8.; }`,
      { a: t(), px: { value: new THREE.Vector2() } });
    this.mUp = raw(`${head} uniform sampler2D a, b; uniform vec2 px, pb; uniform float k;
      void main(){ vec2 uv = gl_FragCoord.xy * px; vec4 s = vec4(0.);
        s += texture(b, uv + vec2(-pb.x * 2., 0.)) + texture(b, uv + vec2(pb.x * 2., 0.)) + texture(b, uv + vec2(0., pb.y * 2.)) + texture(b, uv - vec2(0., pb.y * 2.));
        s += 2. * (texture(b, uv + vec2(-pb.x, pb.y)) + texture(b, uv + pb) + texture(b, uv - pb) + texture(b, uv + vec2(pb.x, -pb.y)));
        o = texture(a, uv) + s / 12. * k; }`, { a: t(), b: t(), px: { value: new THREE.Vector2() }, pb: { value: new THREE.Vector2() }, k: { value: 1 } });
    /* light rays: a soft lamp behind the type, blocked by whatever stands in front, smeared away from its centre */
    this.mRay0 = raw(`${head} uniform sampler2D a; uniform vec2 px, src; uniform float rad;
      void main(){ vec2 uv = gl_FragCoord.xy * px; vec2 d = (uv - .5) * vec2(1920., 1080.) - src;
        float cov = 0.; for (int i = 0; i < 4; i++) cov += texture(a, uv + vec2(float(i & 1) - .5, float(i >> 1) - .5) * px * .5).a; cov = clamp(cov * .25, 0., 1.);
        o = vec4(vec3(exp(-dot(d, d) / (rad * rad)) * (1. - cov)), 1.); }`,
      { a: t(), px: { value: new THREE.Vector2() }, src: { value: new THREE.Vector2() }, rad: { value: 200 } });
    this.mRay = raw(`${head} uniform sampler2D a; uniform vec2 px, src; uniform float len;
      void main(){ vec2 uv = gl_FragCoord.xy * px, s = src / vec2(1920., 1080.) + .5, d = (s - uv) * len / 12.; vec3 c = vec3(0.); float w = 0., k = 1.;
        for (int i = 0; i < 12; i++) { c += texture(a, uv + d * float(i)).rgb * k; w += k; k *= .96; } o = vec4(c / w, 1.); }`,
      { a: t(), px: { value: new THREE.Vector2() }, src: { value: new THREE.Vector2() }, len: { value: 0.5 } });
    /* a bank of lamps is wide, not a point: shadows in the rays soften the further they fall. Turned a little either way about the lamp */
    this.mSoft = raw(`${head} uniform sampler2D a; uniform vec2 px, src; uniform float turn;
      void main(){ vec2 r = vec2(1920., 1080.), d = (gl_FragCoord.xy * px - .5) * r - src; vec3 c = vec3(0.); float w = 0.;
        for (int i = -6; i <= 6; i++) { float t = float(i) / 6., k = exp(-t * t * 2.2), s = sin(t * turn), q = cos(t * turn); c += texture(a, (src + vec2(d.x * q - d.y * s, d.x * s + d.y * q)) / r + .5).rgb * k; w += k; } o = vec4(c / w, 1.); }`,
      { a: t(), px: { value: new THREE.Vector2() }, src: { value: new THREE.Vector2() }, turn: { value: 0.2 } });
    this.mFill = raw(`${head} uniform sampler2D a; void main(){ o = texelFetch(a, ivec2(gl_FragCoord.xy), 0); }`, { a: t() });
    this.mFinish = raw(`${head}
      uniform sampler2D a, bl, ry, fl; uniform vec2 res; uniform float bloom, rays, vig, seed, expo; uniform vec3 rayCol; uniform bool alpha;
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec3 knee(vec3 c){ vec3 x = max(c - .9, 0.); return min(c, .9) + .1 * (1. - exp(-x / .1)); }
      vec3 oetf(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      void main(){
        vec2 uv = gl_FragCoord.xy / res; vec4 s = texelFetch(a, ivec2(gl_FragCoord.xy), 0);
        vec3 g = texture(bl, uv).rgb * bloom; float al = clamp(s.a, 0., 1.);
        /* two flat noises make a triangular one, about 1.3 steps of an 8-bit code: hides banding in every delivery */
        float n = h(gl_FragCoord.xy + seed * vec2(17.13, 91.7)) - h(gl_FragCoord.xy + seed * vec2(53.71, 11.3) + 71.);
        if (alpha) {
          vec3 p = s.rgb + g; float gm = min(1., max(g.r, max(g.g, g.b))); float A = clamp(al + (1. - al) * gm, 0., 1.);
          vec3 c;
          if (A > .02) c = p / A;
          else { c = vec3(0.); for (int i = 2; i < 9; i++) { vec4 m = textureLod(fl, uv, float(i)); if (m.a > .004) { c = m.rgb / m.a; break; } } }
          c = oetf(clamp(knee(c), 0., 1.));
          o = vec4(clamp(c + (A < .002 ? 0. : n * 1.3 / 255.), 0., 1.), A < .002 ? 0. : A);   // no grain where nothing shows: it only makes the file big
        } else {
          vec3 c = s.rgb + texture(ry, uv).rgb * rayCol * rays * (1. - .9 * al) + g;   // light in the air stays off type and marks: their colours are the brand's
          vec2 q = (uv - vec2(.5, .52)) / vec2(1.3, 1.05); c *= 1. - vig * smoothstep(.36, .98, length(q) * 1.42);
          c = oetf(clamp(knee(c * expo), 0., 1.));
          o = vec4(clamp(c + n * 1.3 / 255., 0., 1.), 1.);
        } }`,
      { a: t(), bl: t(), ry: t(), fl: t(), res: { value: new THREE.Vector2(this.w, this.h) }, bloom: { value: 1 }, rays: { value: 0 }, vig: { value: 0 }, seed: { value: 0 }, expo: { value: 1 }, rayCol: { value: new THREE.Color() }, alpha: { value: this.alpha } });
    /* planar 10-bit, two 16-bit samples per RGBA8 pixel, rows laid out exactly as ffmpeg reads yuv422p10le / yuva444p10le */
    const yuv = `
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float Y(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
      float U(vec3 c){ return (c.b - Y(c)) / 1.8556; } float V(vec3 c){ return (c.r - Y(c)) / 1.5748; }
      vec4 px(int x, int y){ return texelFetch(a, ivec2(x, size.y - 1 - y), 0); }
      vec2 b16(float v){ float n = floor(clamp(v, 0., 1023.) + h(gl_FragCoord.xy + v)); n = min(n, 1023.); return vec2(mod(n, 256.), floor(n / 256.)) / 255.; }`;
    this.mPack = raw(this.alpha
      ? `${head} uniform sampler2D a; uniform ivec2 size; ${yuv}
        void main(){ ivec2 p = ivec2(gl_FragCoord.xy); int pl = p.y / size.y, y = p.y - pl * size.y; vec4 c0 = px(p.x * 2, y), c1 = px(p.x * 2 + 1, y); vec2 v;
          if (pl == 0) v = 64. + 876. * vec2(Y(c0.rgb), Y(c1.rgb)); else if (pl == 1) v = 512. + 896. * vec2(U(c0.rgb), U(c1.rgb));
          else if (pl == 2) v = 512. + 896. * vec2(V(c0.rgb), V(c1.rgb)); else v = floor(vec2(c0.a, c1.a) * 1023. + .5);
          if (pl == 3) { o = vec4(mod(v.x, 256.) / 255., floor(v.x / 256.) / 255., mod(v.y, 256.) / 255., floor(v.y / 256.) / 255.); } else o = vec4(b16(v.x), b16(v.y + .0)); }`
      : `${head} uniform sampler2D a; uniform ivec2 size; ${yuv}
        vec3 two(int x, int y){ return .5 * (px(x * 2, y).rgb + px(x * 2 + 1, y).rgb); }
        void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec2 v;
          if (p.y < size.y) v = 64. + 876. * vec2(Y(px(p.x * 2, p.y).rgb), Y(px(p.x * 2 + 1, p.y).rgb));
          else { int i = (p.y - size.y) * size.x / 2 + p.x, half_ = size.x / 4, total = half_ * size.y; bool isV = i >= total; if (isV) i -= total;
            int y = i / half_, x = (i - y * half_) * 2; vec3 c0 = two(x, y), c1 = two(x + 1, y);
            v = 512. + 896. * (isV ? vec2(V(c0), V(c1)) : vec2(U(c0), U(c1))); }
          o = vec4(b16(v.x), b16(v.y)); }`,
      { a: t(), size: { value: new THREE.Vector2(this.w, this.h) } });
    this.mPack.uniforms.size = { value: [this.w, this.h] };
  }

  #pass(mat, target, clear = false) {
    this.tri.material = mat; this.r.setRenderTarget(target);
    if (clear) { this.r.setClearColor(0x000000, 0); this.r.clear(true, false, false); }
    this.r.render(this.quad, this.flat);
  }

  /**
   * The camera is a window. The layout plane (z = 0) always fills the frame
   * exactly, wherever the eye goes, so type facing us can never keystone, shear
   * or drift out of title-safe while everything around it moves with real
   * parallax. x/y/z/zoom move the window itself, yaw/pitch turn it for the
   * travelling shots.
   *   ex, ey   eye offset from the window centre (parallax)
   *   ez       eye distance (smaller = more dramatic)
   */
  setCamera({ ex = 0, ey = -120, ez = 2200, x = 0, y = 0, z = 0, zoom = 1, yaw = 0, pitch = 0, roll = 0, jx = 0, jy = 0 } = {}) {
    const rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ"));
    const eye = new THREE.Vector3(ex, ey, ez).applyMatrix4(rot).add(new THREE.Vector3(x, y, z));
    this.cam.matrixWorld.copy(rot).setPosition(eye);
    this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert();
    const n = 20, f = 30000, k = n / ez, hw = (W / 2) / zoom, hh = (H / 2) / zoom;
    const sx = (jx / this.w) * 2 * hw, sy = (jy / this.h) * 2 * hh;
    this.cam.projectionMatrix.makePerspective((-hw - ex + sx) * k, (hw - ex + sx) * k, (hh - ey + sy) * k, (-hh - ey + sy) * k, n, f);
    this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert();
    this.U.uEye.value.copy(eye);
    return this.cam;
  }

  /** draw one instant into `main` */
  #drawOnce(stage, t, i, n) {
    const jx = halton(i, 2) - 0.5, jy = halton(i, 3) - 0.5;
    this.U.uSeed.value = i + 1;
    const cam = stage.update(t);
    this.setCamera({ ...cam, jx, jy });
    this.scene.updateMatrixWorld();
    const { r } = this;
    if (!this.alpha) {
      /* what the wet-looking field reflects: the same scene, mirrored in the ground */
      const keep = this.cam.matrixWorldInverse.clone(), fy = this.U.uFloorY.value;
      this.cam.matrixWorldInverse.multiply(new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * fy, 0, 0, 1, 0, 0, 0, 0, 1));
      this.U.uRes.value.set(this.refl.width, this.refl.height); stage.reflecting(true);
      this.cam.layers.set(1);
      r.setRenderTarget(this.refl); r.setClearColor(0x000000, 0); r.clear(true, true, false); r.render(this.scene, this.cam);
      this.cam.matrixWorldInverse.copy(keep); stage.reflecting(false);
      this.U.uRes.value.set(this.w, this.h);
    }
    this.cam.layers.set(0); this.cam.layers.enable(1);
    if (!this.alpha) this.cam.layers.enable(2);
    r.setRenderTarget(this.main); r.setClearColor(0x000000, 0); r.clear(true, true, false); r.render(this.scene, this.cam);
    this.mAdd.uniforms.a.value = this.main.texture; this.mAdd.uniforms.k.value = 1 / n;
    this.#pass(this.mAdd, this.acc, i === 0);
  }

  /** a whole frame at time t; shutter in seconds (0 = frozen) */
  frame(stage, t, { shutter = 0, samples = 16, seed = 0 } = {}) {
    for (let i = 0; i < samples; i++) this.#drawOnce(stage, t + shutter * ((i + 0.5) / samples - 0.5), i, samples);
    stage.update(t);                                     // leave the finish settings at the frame's own time
    const P = this.post, px = (m, rt) => m.uniforms.px.value.set(1 / rt.width, 1 / rt.height);
    let src = this.acc;
    this.mBright.uniforms.a.value = src.texture; px(this.mBright, this.down[0]); this.#pass(this.mBright, this.down[0]);
    for (let i = 1; i < this.levels; i++) { this.mDown.uniforms.a.value = this.down[i - 1].texture; px(this.mDown, this.down[i]); this.#pass(this.mDown, this.down[i]); }
    for (let i = this.levels - 2; i >= 0; i--) {
      const lo = i === this.levels - 2 ? this.down[i + 1] : this.up[i + 1], u = this.mUp.uniforms;
      u.a.value = this.down[i].texture; u.b.value = lo.texture; px(this.mUp, this.up[i]); u.pb.value.set(1 / lo.width, 1 / lo.height); u.k.value = 0.85; this.#pass(this.mUp, this.up[i]);
    }
    const F = this.mFinish.uniforms;
    if (!this.alpha && P.rays > 0.001) {
      const R = this.mRay0.uniforms; R.a.value = this.acc.texture; px(this.mRay0, this.rayA); R.src.value.set(P.rayX, P.rayY); R.rad.value = P.rayR; this.#pass(this.mRay0, this.rayA);
      let a = this.rayA, b = this.rayB;
      for (const s of [1, 1 / 12, 1 / 144]) { const u = this.mRay.uniforms; u.a.value = a.texture; px(this.mRay, b); u.src.value.set(P.rayX, P.rayY); u.len.value = P.rayLen * s; this.#pass(this.mRay, b); [a, b] = [b, a]; }
      for (const s of [0.24, 0.24 / 8]) { const u = this.mSoft.uniforms; u.a.value = a.texture; px(this.mSoft, b); u.src.value.set(P.rayX, P.rayY); u.turn.value = s; this.#pass(this.mSoft, b); [a, b] = [b, a]; }
      F.ry.value = a.texture; F.rays.value = P.rays;
    } else { F.ry.value = this.rayA.texture; F.rays.value = 0; }
    if (this.alpha) { this.mFill.uniforms.a.value = this.acc.texture; this.#pass(this.mFill, this.fill); F.fl.value = this.fill.texture; }
    F.a.value = this.acc.texture; F.bl.value = this.up[0].texture; F.bloom.value = P.bloom; F.rayCol.value.copy(P.rayCol); F.vig.value = P.vig; F.seed.value = (seed % 997) + 1; F.expo.value = P.exposure;
    this.#pass(this.mFinish, this.fin);
  }

  /** raw values at a few points, for finding faults */
  probe(pts = [[0.5, 0.5], [0.5, 0.9], [0.2, 0.2], [0.8, 0.35]]) {
    const out = {}, get = (n, rt, half) => { out[n] = pts.map(([x, y]) => { const b = half ? new Uint16Array(4) : new Float32Array(4); this.r.readRenderTargetPixels(rt, Math.floor(x * rt.width), Math.floor(y * rt.height), 1, 1, b); return [...b].map((v) => (half ? THREE.DataUtils.fromHalfFloat(v) : v).toPrecision(3)).join(" "); }); };
    get("refl", this.refl, 1); get("main", this.main, 1); get("acc", this.acc, 0); get("bright", this.down[0], 1); get("bloom", this.up[0], 1); get("ray", this.rayA, 1); get("fin", this.fin, 1);
    out.proj = [...this.cam.projectionMatrix.elements].map((v) => +v.toPrecision(4)).join(' '); out.view = [...this.cam.matrixWorldInverse.elements].map((v) => +v.toPrecision(4)).join(' '); out.eye = this.U.uEye.value.toArray(); out.calls = this.r.info.render; return JSON.stringify(out, null, 1);
  }
  /** the finished frame as 10-bit planar YUV bytes, ready for ffmpeg */
  readYUV(buf) {
    this.mPack.uniforms.a.value = this.fin.texture; this.#pass(this.mPack, this.pack);
    const { width: w, height: h } = this.pack;
    const out = buf && buf.length === w * h * 4 ? buf : new Uint8Array(w * h * 4);
    this.r.readRenderTargetPixels(this.pack, 0, 0, w, h, out);
    return out;
  }
  /** the finished frame as 8-bit RGBA, top row first (stills and checks) */
  readRGBA(w = this.w, h = this.h) {
    if (!this.rgb8 || this.rgb8.width !== w || this.rgb8.height !== h) {
      this.rgb8?.dispose();
      this.rgb8 = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, depthBuffer: false });
      this.mCopy = raw(`precision highp float; uniform sampler2D a; uniform vec2 res; uniform ivec2 src; out vec4 o;
        void main(){ vec2 uv = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / res; ivec2 k = max(src / ivec2(res), ivec2(1)), b = ivec2(uv * vec2(src)) - k / 2; vec4 s = vec4(0.);
          for (int y = 0; y < k.y; y++) for (int x = 0; x < k.x; x++) s += texelFetch(a, clamp(b + ivec2(x, y), ivec2(0), src - 1), 0); o = s / float(k.x * k.y); }`,
        { a: { value: null }, res: { value: new THREE.Vector2(w, h) }, src: { value: [this.w, this.h] } });
    }
    this.mCopy.uniforms.a.value = this.fin.texture; this.#pass(this.mCopy, this.rgb8);
    const out = new Uint8Array(w * h * 4); this.r.readRenderTargetPixels(this.rgb8, 0, 0, w, h, out);
    return out;
  }
}
export { THREE, COMMON };
