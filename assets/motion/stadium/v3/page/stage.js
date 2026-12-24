/**
 * The Ranch at night: the one place every piece happens in.
 *
 * Units are layout px (1920x1080) on the plane z = 0; +y up, the field at
 * y = -400, away from us is -z. Every value is set fresh from time on every
 * call, so any instant can be drawn in any order.
 */
import * as THREE from "three";
import { COMMON, SLANT } from "./glsl.js";
import { lin } from "./engine.js";
import { Type, Word, Mark, markFlat, blade, extrude, plate, slabMaterial, shareUniforms } from "./slab.js";
import { TAU, clamp, lerp, prog, slam, E, rng } from "./time.js";

export const FLOOR = -400;

const VERT_W = /* glsl */`
precision highp float;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; out vec3 vW; out vec2 vP;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vP = position.xy; gl_Position = projectionMatrix * viewMatrix * w; }`;

const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const OVER = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };

/* how far a point is above the top edge of the stands, as we see it (the sky draws the same curve) */
const BEHIND = /* glsl */`
float overStands(vec3 w){ vec3 d = w - uEye; float az = atan(d.x, -d.z) * 2200.; return d.y / max(length(d.xz), 1e-3) * 2200. - 205. - az * az * 6.5e-5; }`;

/* the two colour worlds a frame can be split between */
const MOOD = /* glsl */`
uniform vec3 uBase[2], uDark[2], uLite[2], uHaze[2];
int world(vec2 win){ return rakeX(win) < uWipe ? 1 : 0; }`;

export class Stage {
  constructor(engine, { font, marks, T }) {
    this.e = engine; this.T = T; this.svg = marks; this.scene = engine.scene; this.U = engine.U;
    shareUniforms(engine.U);
    this.type = new Type(font);
    const tones = {
      green: { base: lin("#003C24"), dark: lin("#05281A").multiplyScalar(0.42), lite: lin("#0A5733"), haze: lin("#0A5733").multiplyScalar(1.25).lerp(lin("#D6E2DA"), 0.012), beam: lin("#0A5733").multiplyScalar(2.6).lerp(lin("#D6E2DA"), 0.035) },
      red: { base: lin(T.red).multiplyScalar(0.80), dark: lin(T.red).multiplyScalar(0.12), lite: lin(T.red).multiplyScalar(0.55), haze: lin(T.red).multiplyScalar(0.85), beam: lin(T.red).multiplyScalar(1.3) },
    };
    this.tones = tones;
    this.mood = { uBase: { value: [tones.green.base, tones.green.base] }, uDark: { value: [tones.green.dark, tones.green.dark] }, uLite: { value: [tones.green.lite, tones.green.lite] }, uHaze: { value: [tones.green.haze, tones.green.haze] } };
    if (!engine.alpha) { this.#sky(); this.#field(); this.#towers(); this.#beams(); this.#motes(); }
    this.items = [];
  }
  mat(fragmentShader, uniforms = {}, extra = {}, vertexShader = VERT_W) {
    return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader: COMMON + fragmentShader, uniforms: { ...this.U, ...uniforms }, side: THREE.DoubleSide, ...extra });
  }
  #put(geo, mat, order, layer = 2) { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; m.layers.set(layer); this.scene.add(m); return m; }

  /* ------------------------------------------------------------ sky, stands */
  #sky() {
    const m = this.mat(/* glsl */`${MOOD}
      in vec3 vD; out vec4 o; uniform float uTwinkle, uHush, uBackSide; uniform vec4 uBack;
      void main(){
        vec2 win = winPos(); int k = world(win);
        vec3 d = normalize(vD); float az = atan(d.x, -d.z) * 2200., el = d.y / max(length(d.xz), 1e-3) * 2200.;
        vec3 c = mix(uBase[k], uDark[k], smoothstep(120., 700., el) * .82);
        /* the wallpaper's two lights */
        vec2 q = (win - vec2(-540., 410.)) / vec2(1500., 760.); c += uLite[k] * .42 * exp(-dot(q, q) * 2.4);
        q = (win - vec2(730., -500.)) / vec2(1300., 700.); c *= 1. - .45 * exp(-dot(q, q) * 1.8);
        c *= mix(.46, .86, uPower);
        /* the lights' glow hanging over the field */
        q = vec2(az, el - 190.) / vec2(900., 430.); c += uHaze[k] * exp(-dot(q, q) * 1.5) * mix(.05, .46, uPower);
        /* the stands: a dark bowl, higher toward the sides, dotted with people */
        float top = 205. + az * az * 6.5e-5, bowl = 1. - smoothstep(top - 5., top + 5., el);
        c = mix(c, uDark[k] * mix(.55, .9, uPower), bowl * .80);
        float tier = floor(el / 13.), row = az / 15. + hash(vec2(tier, 4.7)); vec2 cell = vec2(floor(row), tier), f = vec2(fract(row), fract(el / 13.)) - .5;
        f -= (vec2(hash(cell + 3.1), hash(cell + 9.7)) - .5) * .46;                 // nobody sits on a grid
        float who = hash(cell), crowd = smoothstep(.22, .72, noise(vec3(az * .011, el * .035, 3.))), aisle = smoothstep(5., 13., abs(mod(az + 130., 260.) - 130.));
        float dot_ = exp(-dot(f, f) * mix(16., 40., hash(cell + 5.5))) * step(.40, who) * bowl * smoothstep(4., 40., el) * aisle * mix(.30, 1., crowd);
        c += mix(uHaze[k], uKey, .10) * dot_ * mix(.10, .95, uPower) * pow(who, 5.) * 2.2;
        /* phone lights: tiny, slow, each on its own whole number of cycles */
        float ph = hash(cell + 17.3), tw = ph > .985 ? pow(max(0., .5 + .5 * (uPhase.x * cos(ph * 900.) + uPhase.y * sin(ph * 900.))), 6.) : 0.;
        c += uKey * dot_ * tw * 2.4 * uTwinkle;
        /* haze sitting on the horizon */
        c += uHaze[k] * exp(-max(el, 0.) / 90.) * mix(.08, .42, uPower) + mix(uHaze[k], uKey, .12) * exp(-abs(el) / 13.) * mix(.05, .62, uPower);
        /* light hung behind the emblem, so its green stands off the sky's */
        q = (win - uBack.xy) / uBack.z; c += mix(uHaze[k], uKey, .018) * exp(-dot(q, q)) * .85 * uBack.w * (uBackSide == 0. || (uBackSide > 0.) == (k == 0) ? 1. : 0.);
        o = vec4(c * uHush, 0.);
      }`, { ...this.mood, uTwinkle: { value: 1 }, uHush: { value: 1 }, uBack: { value: new THREE.Vector4(0, 0, 400, 0) }, uBackSide: { value: 0 } }, { depthTest: false, depthWrite: false },
      /* glsl */`precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; out vec3 vD;
        void main(){ vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1., 1.); vD = transpose(mat3(viewMatrix)) * (v.xyz / v.w); gl_Position = vec4(position.xy, 0., 1.); }`);
    this.sky = this.#put(new THREE.PlaneGeometry(2, 2), m, -100);
    /* the ghost horse of the wallpaper, far behind the stands */
    const g = markFlat(this.svg["LRHS Mustang 4.svg"], 2300), mt = slabMaterial({ color: "#FFFFFF", flat: true, ground: false, blend: true, cover: 0, shade: 1 });
    this.ghost = this.#put(g, mt, -90); this.ghost.position.set(1250, 820, -5200);
  }

  /* ------------------------------------------------------------ the field */
  #field() {
    this.feetU = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0));
    this.rings = [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0));
    const m = this.mat(/* glsl */`${MOOD}
      in vec3 vW; out vec4 o; uniform sampler2D uRefl; uniform vec4 uRing[3]; uniform vec4 uStand, uFeet[8]; uniform float uHush, uWet, uFeetSide; uniform vec3 uScroll; uniform vec2 uRuns;   // how far each side of the Rake has run
      /* turf texture; over a loop that travels, it crossfades into itself one loop back so the ends meet */
      float turf(vec2 p, float s, float k){ float n = noise(vec3(p * s, k)); return uScroll.z > 0. ? mix(n, noise(vec3((p + vec2(0., uScroll.y)) * s, k)), uScroll.z) : n; }
      float line(float d, float w, float a){ return 1. - smoothstep(w - a, w + a, abs(d)); }
      void main(){
        vec2 win = winPos(); int k = world(win); float x = vW.x, z = vW.z, zf = z - (k == 0 ? uRuns.x : uRuns.y); vec2 pf = vec2(x, zf);
        vec2 fw = max(fwidth(vW.xz), vec2(.001));
        float far = 1. - exp(min(z, 0.) / 5200.);
        /* mown stripes */
        float st = mod(zf + 300., 1200.), aa = fw.y * .75, mow = smoothstep(-aa, aa, st - 600.) * (1. - smoothstep(-aa, aa, st - 1200. + aa));
        mow = mix(mow, .5, clamp(fw.y / 500., 0., 1.));
        vec3 c = mix(uDark[k] * 1.5, uBase[k], .22 + .74 * mow);
        c *= .88 + .24 * turf(pf, .09, 2.) * exp(-length(vec2(x, z - 1400.)) / 2600.);
        /* light falling on the middle of the field */
        float pool = exp(-(x * x * .55 + (z + 300.) * (z + 300.) * .22) / 1.5e6);
        c *= mix(.40, .42 + 1.05 * pool, uPower);
        c += uLite[k] * pool * .30 * uPower;
        /* yard lines: one every 600, and the wallpaper's five columns running away from us */
        float cross_ = line(mod(zf + 300., 600.) - 300., 9., fw.y) * step(abs(x), 2600.);
        float col = line(mod(x + 161.2, 322.4) - 161.2 + 161.2 * 0., 2.6, fw.x) * step(abs(x), 820.);
        float hash_ = line(mod(zf + 60., 120.) - 60., 6., fw.y) * step(min(abs(abs(x) - 1180.), abs(abs(x) - 420.)), 30.);
        float chalk = max(cross_ * .9, max(col * .10, hash_ * .75)) * exp(min(z, 0.) / 4200.) * (.80 + .4 * turf(pf, .16, 8.));
        float lit = mix(.07, .16 + .50 * pool, uPower);
        /* rings of light from a landing: they show up on the lines most */
        float ring = 0.; for (int i = 0; i < 3; i++) { float r = length(vec2(x - uRing[i].x, (z - uRing[i].y) * .8)), w = 60. + uRing[i].z * .16; float q = (r - uRing[i].z) / w; ring += exp(-q * q) * uRing[i].w; }
        c += mix(uLite[k], uKey, .30) * ring * .55;
        c = mix(c, uKey * lit, chalk * .8); c += uKey * chalk * ring * 1.3;
        /* reflection: short, soft, strongest where things touch the ground */
        vec2 uv = gl_FragCoord.xy / uRes; float a = fract(uSeed * .6180340) - .5, b = fract(uSeed * .7548777) - .5;   // the sub-frames do the blurring
        float drop = clamp((-400. - win.y) / 150., 0., 1.);
        vec4 rf = texture(uRefl, uv + vec2(a * .0024, b * .013 * (.2 + drop)));
        vec3 v = normalize(uEye - vW); float fr = .20 + .80 * pow(1. - max(v.y, 0.), 4.);
        c = mix(c, c * .55, rf.a * uWet * .6); c += min(rf.rgb, vec3(3.)) * fr * uWet * mix(.72, .30, drop) * (.85 + .3 * turf(pf, .05, 5.));
        /* things standing here block the light */
        float sx = smoothstep(uStand.x - 60., uStand.x + 30., x) * (1. - smoothstep(uStand.y - 30., uStand.y + 60., x));
        float there = uStand.w == 0. || (uStand.w > 0.) == (k == 0) ? 1. : 0.;
        c *= 1. - there * uStand.z * sx * exp(-max(z - 0., 0.) / 46.) * smoothstep(-160., -40., z);
        if (uFeetSide == 0. || (uFeetSide > 0.) == (k == 0)) for (int i = 0; i < 8; i++) { vec4 q = uFeet[i]; if (q.w <= 0.) continue; float dz = z - q.z; c *= 1. - q.w * smoothstep(q.x - 60., q.x + 30., x) * (1. - smoothstep(q.y - 30., q.y + 60., x)) * exp(-max(dz, 0.) / 46.) * smoothstep(-160., -40., dz); }
        c = mix(c, uHaze[k] * mix(.14, .60, uPower), far * .80);
        o = vec4(c * uHush, 0.);
      }`, { ...this.mood, uRefl: { value: null }, uRing: { value: this.rings }, uStand: { value: new THREE.Vector4(0, 0, 0, 0) }, uFeet: { value: this.feetU }, uScroll: { value: new THREE.Vector3(0, 0, 0) }, uRuns: { value: new THREE.Vector2(0, 0) }, uFeetSide: { value: 0 }, uHush: { value: 1 }, uWet: { value: 0.75 } });
    const g = new THREE.PlaneGeometry(40000, 40000); g.rotateX(-Math.PI / 2); g.translate(0, 0, -16000);
    this.field = this.#put(g, m, -80); this.field.position.y = FLOOR;
  }

  /* ------------------------------------------------------------ light towers */
  #towers() {
    this.tower = [];
    for (const [i, x] of [[0, -1990], [1, 1990]]) {
      const m = this.mat(/* glsl */`
        in vec2 vP; in vec3 vW; out vec4 o; uniform vec2 uOns; uniform float uSide_;
        void main(){ float uOn = rakeX(winPos()) < uWipe ? uOns.y : uOns.x; vec2 n = vec2(6., 3.), p = (vP / vec2(470., 236.) + .5) * n, f = fract(p) - .5; vec2 id = floor(p);
          if (p.x < 0. || p.y < 0. || p.x > n.x || p.y > n.y) discard;
          float r = length(f * vec2(1., .93)), warm = clamp(uOn * 1.35 - hash(id + uSide_) * .35, 0., 1.);
          float lamp = 1. - smoothstep(.30, .40, r), core = exp(-r * r * 26.), house = 1. - smoothstep(.41, .47, r);
          vec3 c = uKey * (lamp * mix(.05, 1.15, warm * warm) + core * mix(.08, 4.2, warm * warm)) + uKey * house * .012;
          o = vec4(c, 0.); }`, { uOns: { value: new THREE.Vector2() }, uSide_: { value: i * 5 } }, ADD);
      const t = this.#put(new THREE.PlaneGeometry(470, 236), m, -60, 2); t.position.set(x, 1330, -3200); t.rotation.y = -Math.sign(x) * 0.32; t.layers.enable(1);
      this.tower.push(t);
      const fl = this.#put(new THREE.PlaneGeometry(2600, 1500), this.mat(/* glsl */`in vec2 vP; in vec3 vW; out vec4 o; uniform vec2 uOns;
        void main(){ float on = rakeX(winPos()) < uWipe ? uOns.y : uOns.x; vec2 p = vP / vec2(235., 118.); float r = length(p * vec2(.62, 1.)), s = exp(-abs(p.y) * 5.5) * exp(-abs(p.x) * .62);
          float edge = smoothstep(5.5, 3., abs(p.x)) * smoothstep(6.3, 3., abs(p.y)); o = vec4(mix(vec3(.10, .62, .36), uKey, .42) * (exp(-r * 1.15) * .30 + s * .22) * on * on * edge, 0.); }`, { uOns: m.uniforms.uOns }, ADD), 21, 2);
      fl.position.set(x, 1330, -3190); (this.flares ||= []).push(fl); t.home = fl.home = x;
      const pole = this.#put(new THREE.PlaneGeometry(26, 1620), this.mat(`${BEHIND} in vec3 vW; out vec4 o; uniform vec3 uC; void main(){ if (overStands(vW) < 0.) discard; o = vec4(uC, 0.); }`, { uC: { value: lin("#021A10").multiplyScalar(0.7) } }), -61, 2);
      pole.position.set(x, 400, -3210); pole.home = x; (this.poles ||= []).push(pole);
    }
  }
  #beams() {
    this.beams = [];
    const vert = /* glsl */`
      precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uEye, uA, uB; uniform vec2 uWide; in vec3 position; out vec2 vU; out vec3 vW;
      void main(){ vec3 p = mix(uA, uB, position.y), d = normalize(uB - uA), s = normalize(cross(d, uEye - p)); p += s * position.x * mix(uWide.x, uWide.y, position.y); vU = position.xy; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
    const g = new THREE.BufferGeometry(), v = [], n = 24;
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; v.push(-1, a, 0, 1, a, 0, 1, b, 0, -1, a, 0, 1, b, 0, -1, b, 0); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    const mk = (a, b, w0, w1, home) => {
      const m = this.mat(/* glsl */`${BEHIND}
        in vec2 vU; in vec3 vW; out vec4 o; uniform vec2 uIs; uniform vec3 uTint[2]; uniform float uUp;
        void main(){ vec3 tint = rakeX(winPos()) < uWipe ? uTint[1] : uTint[0]; float uI = rakeX(winPos()) < uWipe ? uIs.y : uIs.x; float e = exp(-vU.x * vU.x * 3.6) * smoothstep(1., .72, abs(vU.x)); float l = pow(1. - vU.y, 1.25) * smoothstep(0., .02, vU.y);
          float h = .55 + .9 * fbm(vec3(vW.xy * .0021 + uPhase * .16, vW.z * .0012 + uPhase.y * .2));
          o = vec4(tint * e * l * h * uI * smoothstep(uFloorY, uFloorY + 120., vW.y) * (uUp > .5 ? smoothstep(-4., 26., overStands(vW)) : 1.), 0.); }`,
        { uA: { value: new THREE.Vector3(...a) }, uB: { value: new THREE.Vector3(...b) }, uWide: { value: new THREE.Vector2(w0, w1) }, uIs: { value: new THREE.Vector2() }, uTint: { value: [lin("#D6E2DA"), lin("#D6E2DA")] }, uUp: { value: home >= 2 ? 1 : 0 } }, ADD, vert);
      const q = this.#put(g, m, 20); q.home = home; q.a = a; q.b = b; this.beams.push(q); return q;
    };
    mk([-1990, 1330, -3150], [-250, FLOOR, -900], 60, 560, 0); mk([-1990, 1330, -3150], [900, FLOOR, -1700], 60, 500, 0);
    mk([1990, 1330, -3150], [250, FLOOR, -900], 60, 560, 1); mk([1990, 1330, -3150], [-900, FLOOR, -1700], 60, 500, 1);
    for (const [i, x] of [-1500, -760, 760, 1500].entries()) mk([x, FLOOR, -2600], [x * 1.7, 2300, -2300], 26, 210, 2 + (i & 1));
  }

  /* ------------------------------------------------------------ air */
  #motes() {
    const n = 240, R = rng(9041), a = new Float32Array(n * 4), b = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { a.set([(R() - 0.5) * 3600, FLOOR + 20 + R() * 1300, -1900 + R() * 3000, 0.9 + R() * 1.5], i * 4); b.set([R(), R(), 1 + Math.floor(R() * 2), R()], i * 4); }
    const g = quadInstances(n, { aA: a, aB: b });
    const m = this.mat(/* glsl */`in vec2 vP; in float vI; out vec4 o; void main(){ float d = dot(vP, vP) * 4.; o = vec4(uKey * exp(-d * 3.2) * smoothstep(1., .6, d) * vI * mix(.15, 1., uPower), 0.); }`, { uDrift: { value: new THREE.Vector2(0, 0) }, uRun: { value: 0 } }, ADD, /* glsl */`
      precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform vec2 uDrift; uniform float uRun; in vec3 position; in vec4 aA, aB; out vec2 vP; out float vI;
      void main(){ float p = aB.x * 6.2831 + uDrift.x * aB.z, q = p + aB.y * 6.2831; vec3 c = vec3(aA.xy, -1900. + mod(aA.z + 1900. + uRun, 3200.)) + uDrift.y * vec3(46. * sin(p), 34. * sin(q), 40. * cos(p));
        vec4 v = viewMatrix * vec4(c, 1.); float near = smoothstep(-500., -1300., v.z); v.xy += position.xy * aA.w * 4.; vP = position.xy; vI = (.10 + .30 * aB.w * aB.w) * near * (.75 + .25 * uDrift.y * sin(q + p)); gl_Position = projectionMatrix * v;
        vec4 b = projectionMatrix * viewMatrix * vec4(c.xy, min(c.z, -300.), 1.); gl_Position.z = b.z / b.w * gl_Position.w; }`);   // sorted behind the type and the emblem, like the confetti
    this.motes = this.#put(g, m, 30);
  }

  /* ------------------------------------------------------------ props the pieces place */
  word(text, o) { const w = new Word(this.type, text, o); this.scene.add(w); this.items.push(w); return w; }
  mark(file, o) { const m = new Mark(this.svg[file], o); m.file = file; this.scene.add(m); this.items.push(m); return m; }
  plate(w, h, o) { const m = plate(w, h, o); this.scene.add(m); return m; }
  /** rows of the call word behind itself, tone on tone; speeds are whole word-lengths per loop */
  echoes(text, rows, { cap = 300, color, vis = 0, gap = 0.62 } = {}) {
    const g = new THREE.Group(); this.scene.add(g);
    g.rows = rows.map(({ y, z, dir = 1, turns = 1, o = 0.06 }) => {
      const row = new THREE.Group(), first = new Word(this.type, text, { cap, flat: true, ground: true, blend: true, cover: 0, color: color || this.T.paper, shade: 1, depth: 0 });
      const step = first.width + cap * gap, s = 2200 / (2200 - z), n = Math.ceil(2600 / s / step) + 2;
      for (let i = 0; i < n; i++) { const w = i ? new THREE.Group() : first; if (i) first.letters.forEach((l) => { const c = new THREE.Mesh(l.geometry, first.material); c.position.copy(l.position); c.frustumCulled = false; w.add(c); }); w.position.x = (i - (n - 1) / 2) * step; row.add(w); }
      row.traverse((c) => { c.layers.set(2); c.renderOrder = -40; }); row.position.set(0, y, z);
      Object.assign(row, { step, dir, turns, o, u: first.material.uniforms }); first.material.uniforms.uVis.value = vis; g.add(row); return row;
    });
    g.set = (cycles, op) => { g.visible = g.inScene !== false && op > 0.001; g.rows.forEach((r) => { const k = r.dir * r.turns * cycles; r.position.x = (k - Math.floor(k)) * r.step; r.u.uOpacity.value = r.o * op; }); };
    g.set(0, 0); return g;
  }

  /** confetti: cannon bursts and a rain that loops without a seam */
  confetti(n, { seed = 5, colors = ["#F1F2F0", "#A82424", "#0A5733", "#D6E2DA"], rain = false, box = [2300, 1250, 2300] } = {}) {
    const R = rng(seed * 7919), a = new Float32Array(n * 4), b = new Float32Array(n * 4), c = new Float32Array(n * 3), s = new Float32Array(n * 4);
    const pal = colors.map((h) => lin(h));
    for (let i = 0; i < n; i++) {
      a.set([R(), R(), R(), R()], i * 4); b.set([2 + Math.floor(R() * 5), 1 + Math.floor(R() * 3), R() * TAU, rain ? (R() < 0.45 ? 2 : 1) : R()], i * 4);
      const k = pal[Math.floor(R() * pal.length)]; c.set([k.r, k.g, k.b], i * 3);
      const ax = [R() - 0.5, R() - 0.5, R() - 0.5], l = Math.hypot(...ax) || 1; s.set([ax[0] / l, ax[1] / l, ax[2] / l, 0.75 + R() * 0.6], i * 4);
    }
    const g = quadInstances(n, { aA: a, aB: b, aC: c, aS: s });
    const U = { uT: { value: -1 }, uLoop: { value: 6 }, uBorn: { value: 0 }, uFrom: { value: new THREE.Vector3() }, uVel: { value: new THREE.Vector3() }, uSpread: { value: new THREE.Vector3(500, 500, 500) }, uBox: { value: new THREE.Vector3(...box) }, uSize: { value: 1 }, uFade: { value: 1 }, uVis: { value: 0 } };
    const m = this.mat(/* glsl */`
      in vec3 vC, vN2, vW; in vec2 vP; in float vK; out vec4 o; uniform float uFade, uVis;
      void main(){ if (vK < .5 || vW.y < uFloorY) discard; float side = rakeX(winPos()); if (uVis > .5 && side < uWipe) discard; if (uVis < -.5 && side >= uWipe) discard;
        vec3 n = normalize(vN2), v = normalize(uEye - vW); if (dot(n, v) < 0.) n = -n; float l = .60 + .55 * max(dot(n, normalize(vec3(-.3, .8, .55))), 0.); vec3 h = normalize(v + normalize(vec3(-.3, .8, .55)));
        o = vec4((vC * l + mix(uKey, vC, smoothstep(.75, .45, min(vC.r, min(vC.g, vC.b)))) * pow(max(dot(n, h), 0.), 26.) * .8) * mix(.4, 1., uPower) * uFade, uFade); }`, U, { ...OVER, depthWrite: true }, /* glsl */`
      precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform float uT, uLoop, uBorn, uSize; uniform vec3 uFrom, uVel, uSpread, uBox; uniform vec2 uPhase;
      in vec3 position, aC; in vec4 aA, aB, aS; out vec3 vC, vN2, vW; out vec2 vP; out float vK;
      mat3 rot(vec3 a, float t){ float c = cos(t), s = sin(t), k = 1. - c; return mat3(c + a.x * a.x * k, a.x * a.y * k + a.z * s, a.x * a.z * k - a.y * s, a.x * a.y * k - a.z * s, c + a.y * a.y * k, a.y * a.z * k + a.x * s, a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, c + a.z * a.z * k); }
      void main(){ vec3 p; float spin; vK = 1.;
        ${rain ? `float n = aB.w, f = fract(aA.y + n * uT / uLoop), age = f * uLoop / n; vK = uT - age >= uBorn ? 1. : 0.;
          float w = 6.2831853 * uT / uLoop; p = vec3((aA.x - .5) * uBox.x * 1.5, -400. + uBox.y * (1. - f), -1700. + aA.z * uBox.z) + vec3(46. * sin(w * aB.y + aB.z), 0., 30. * cos(w * aB.y + aB.z * 2.)); spin = w * aB.x + aB.z;`
      : `float u = uT; vK = u > 0. ? 1. : 0.; vec3 v0 = uVel * (.45 + .75 * aB.w) + (aA.xyz - .5) * uSpread; float k = 2.1 + aA.w * 1.2, e = (1. - exp(-k * u)) / k;
          p = uFrom + v0 * e + vec3(0., -1., 0.) * (170. + 150. * aA.w) * (u - e) + vec3(28. * sin(u * (3. + aA.x * 3.) + aB.z), 0., 22. * cos(u * 3.4 + aB.z)) * smoothstep(.2, 1.2, u); spin = u * (5. + 9. * aA.w) + aB.z;`}
        mat3 r = rot(aS.xyz, spin); vec3 q = r * vec3(position.xy * vec2(17., 27.) * aS.w * uSize, 0.); vN2 = r * vec3(0., 0., 1.); vW = p + q; vC = aC; vP = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
        /* sorted as if it were behind the type and the emblem: a flake across a letter looks like a bite out of it */
        vec4 b = projectionMatrix * viewMatrix * vec4(vW.xy, min(vW.z, -300.), 1.); gl_Position.z = b.z / b.w * gl_Position.w; }`);
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 40; o.layers.set(0); if (!this.e.alpha) o.layers.enable(1); this.scene.add(o); o.u = U;
    o.at = (t, on = 1) => { U.uT.value = t; U.uFade.value = on; o.visible = o.inScene !== false && on > 0.001; }; return o;
  }

  /** chalk: the puff off the yard line when something heavy lands on it */
  chalk(n, { seed = 3, width = 1700, size = 150, color = "#D6E2DA" } = {}) {
    const R = rng(seed * 104729), a = new Float32Array(n * 4), b = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { a.set([R() - 0.5, R(), R(), R()], i * 4); b.set([R(), R(), R(), R()], i * 4); }
    const U = { uT: { value: -1 }, uW: { value: width }, uS: { value: size }, uC: { value: lin(color) }, uK: { value: 1 }, uY: { value: FLOOR }, uZ: { value: 20 }, uX: { value: 0 } };
    const m = this.mat(/* glsl */`
      in vec2 vP; in vec3 vW; in vec4 vR; in float vA; out vec4 o; uniform vec3 uC; uniform float uK;
      void main(){ float d = length(vP) * 2.; float nz = fbm(vec3(vP * 2.6 + vR.xy * 19., vR.z * 9.)); float a = smoothstep(1., .15, d + (nz - .5) * .9) * vA * uK * smoothstep(uFloorY - 6., uFloorY + 40., vW.y);
        o = vec4(uC * (.55 + .5 * nz) * a * mix(.4, 1., uPower), a * .8); }`, U, OVER, /* glsl */`
      precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform float uT, uW, uS, uY, uZ, uX; in vec3 position; in vec4 aA, aB; out vec2 vP; out vec3 vW; out vec4 vR; out float vA;
      void main(){ float u = max(uT, 0.), e = 1. - exp(-3.4 * u); vec3 c = vec3(uX + aA.x * uW + (aA.x * 2.) * 260. * e * aA.y, uY + 8. + (30. + 150. * aA.z * aA.z) * e, uZ + (aA.w - .25) * 420. * e);
        float s = uS * (.35 + aB.x * .6) * (.35 + 1.5 * e), r = aB.y * 6.28 + u * (aB.z - .5); mat2 k = mat2(cos(r), sin(r), -sin(r), cos(r)); vec4 v = viewMatrix * vec4(c, 1.); v.xy += k * position.xy * s; vP = position.xy; vR = aB; vW = c + vec3(0., position.y * s, 0.);
        vA = uT <= 0. ? 0. : (.10 + .12 * aB.w) * smoothstep(0., .05, u) * exp(-2.3 * u); gl_Position = projectionMatrix * v; }`);
    const o = new THREE.Mesh(quadInstances(n, { aA: a, aB: b }), m); o.frustumCulled = false; o.renderOrder = 35; o.layers.set(0); this.scene.add(o); o.u = U;
    o.at = (t, k = 1) => { U.uT.value = t; U.uK.value = k; o.visible = o.inScene !== false && t > 0 && t < 2.6; }; return o;
  }

  /* ------------------------------------------------------------ set pieces */
  /** any solid: a flat drawing given thickness, or a ready geometry. Lit, reflected and wiped like the type */
  solid(shape, { depth = 60, bevel = 4, ground = true, layer = true, segments = 20, ...o } = {}) {
    const g = shape.isBufferGeometry ? shape : extrude([shape].flat(), { depth, bevel, segments }); g.computeBoundingBox(); const b = g.boundingBox;
    const m = new THREE.Mesh(g, slabMaterial({ depth, ground, span: [b.min.y, b.max.y], ...o })); m.frustumCulled = false; if (layer) m.layers.enable(1); this.scene.add(m); return m;
  }
  /** a box standing on its own y = 0 */
  box(w, h, o = {}) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); return this.solid(s, { segments: 1, ...o }); }
  tube(r, len, o = {}) { const g = new THREE.CylinderGeometry(r, r, len, 40, 1).toNonIndexed(); g.deleteAttribute("uv"); return this.solid(g, { depth: r * 3, ...o }); }
  /** goalposts: a crossbar `bar` above the field, two uprights `half` either side of the middle */
  goal({ half = 800, bar = 210, r = 17, tall = 1700, color = this.T.paper, side = "#8FA49A" } = {}) {
    const g = new THREE.Group(), o = { color, side, shade: 0.9, gloss: 0.9 }; this.scene.add(g);
    const put = (m, x, y, z, rz = 0) => { m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; };
    const L = put(this.tube(r, tall, o), -half, bar + tall / 2, 0), Rr = put(this.tube(r, tall, o), half, bar + tall / 2, 0), X = put(this.tube(r, half * 2 + r * 2, o), 0, bar, 0, Math.PI / 2), P = put(this.tube(r * 1.5, bar, o), 0, bar / 2, -70);
    g.mats = [L, Rr, X, P].map((m) => m.material.uniforms); g.glow = (k) => g.mats.forEach((u) => { u.uGlow.value = k; }); g.fade = (k) => { g.visible = g.inScene !== false && k > 0.001; g.mats.forEach((u) => { u.uOpacity.value = k; }); }; g.position.y = FLOOR; return g;
  }
  /** a sound meter: solid bars that come up out of the turf, each with a bright cap */
  meter(xs, { w = 84, z = -420, color = "#0A5733", side = this.T.deep, cap = "#3E8F68", hot = this.T.red, hotFrom = 700 } = {}) {
    const g = new THREE.Group(), H = 1100, o = { depth: 70, bevel: 4, gloss: 0.5 }; this.scene.add(g);
    const body = this.box(w, H, { ...o, color, side, shade: 0.35 }), capA = this.box(w, 46, { ...o, color: cap, side: this.T.green, shade: 0.9 }), capB = this.box(w, 46, { ...o, color: hot, side: "#5E1414", shade: 0.9 });
    const bars = xs.map((x) => { const q = [body, capA, capB].map((m) => { const c = new THREE.Mesh(m.geometry, m.material); c.frustumCulled = false; c.layers.enable(1); c.position.set(x, 0, z); g.add(c); return c; }); return q; });
    [body, capA, capB].forEach((m) => this.scene.remove(m));
    g.at = (heights) => { heights.forEach((h, i) => { const [b, a, r] = bars[i], y = FLOOR + h; b.position.y = y - 58 - H; a.position.y = r.position.y = y - 46; b.visible = h > 1; a.visible = h > 1 && h < hotFrom; r.visible = h >= hotFrom; }); }; g.xs = xs; return g;
  }
  /** an arrowhead pointing right: white, with a red one set into it */
  chevron(h, { depth = 70 } = {}) {
    const arm = h * 0.36, x = h * 0.30, mk = (k) => { const s = new THREE.Shape(), a = arm - k * 1.75, y = h / 2 - k; s.moveTo(-x - a / 2 + k * 0.1, -y); s.lineTo(-x + a / 2, -y); s.lineTo(x + a / 2, 0); s.lineTo(-x + a / 2, y); s.lineTo(-x - a / 2 + k * 0.1, y); s.lineTo(x - a / 2 + k * 0.1, 0); s.closePath(); return s; };
    const g = new THREE.Group(); this.scene.add(g); const a = this.solid(mk(0), { depth, color: this.T.paper, side: this.T.deep, bevel: 3, segments: 1 }), b = this.solid(mk(h * 0.045), { depth: 12, color: this.T.red, side: "#5E1414", bevel: 3, segments: 1 });
    b.position.z = 9; g.add(a, b); g.mats = [a, b].map((m) => m.material.uniforms); g.wide = h * 0.96; return g;
  }
  /** numbers painted on the turf */
  paint(text, cap, o = {}) { const w = new Word(this.type, text, { cap, flat: true, blend: true, ground: false, cover: 0, depth: 0, color: this.T.onGreen, shade: 1, ...o }); w.isWord = false; w.rotation.x = -Math.PI / 2; w.position.y = FLOOR + 1.5; w.traverse((c) => { c.layers.set(2); c.renderOrder = -70; }); this.scene.add(w); return w; }
  /** a streak of light along x, bright at its head (+x end) */
  streak(len, wide, color = "#F1F2F0") {
    const g = new THREE.PlaneGeometry(len, wide); g.translate(-len / 2, 0, 0);
    const m = this.mat(/* glsl */`in vec2 vP; in vec3 vW; out vec4 o; uniform vec3 uC; uniform vec2 uL; uniform float uK, uVis;
      void main(){ float side = rakeX(winPos()); if (uVis > .5 && side < uWipe) discard; if (uVis < -.5 && side >= uWipe) discard;
        if (vW.y < uFloorY) discard; float a = 1. + vP.x / uL.x, y = vP.y / uL.y * 2., taper = mix(.10, 1., pow(a, 1.6)), e = exp(-y * y / (taper * taper) * 5.), core = exp(-y * y / (taper * taper) * 60.); float tip = smoothstep(1., .985, a);
        o = vec4(uC * (e * .5 + core * 2.2) * pow(a, 2.2) * tip * uK, 0.); }`, { uC: { value: lin(color) }, uL: { value: new THREE.Vector2(len, wide) }, uK: { value: 1 }, uVis: { value: 0 } }, ADD);
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 45; o.layers.enable(1); this.scene.add(o); o.u = m.uniforms; o.strength = (k) => { o.visible = o.inScene !== false && k > 0.001; m.uniforms.uK.value = k; }; return o;
  }
  /** five yard lines that lift off the turf and become a music staff. k 0 lying down .. 1 flowing; whole waves per loop */
  staff({ gap = 54, y = 170, z = -300, width = 9 } = {}) {
    const n = 220, v = []; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (let l = 0; l < 5; l++) v.push(a, 0, l, b, 0, l, b, 1, l, a, 0, l, b, 1, l, a, 1, l); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    const U = { uK: { value: 0 }, uPhi: { value: 0 }, uG: { value: new THREE.Vector4(gap, y, z, width) }, uC: { value: lin(this.T.onGreen) }, uOp: { value: 1 }, uVis: { value: 0 } };
    const m = this.mat(/* glsl */`in vec3 vW; in float vA; out vec4 o; uniform vec3 uC; uniform float uOp, uVis;
      void main(){ float side = rakeX(winPos()); if (uVis > .5 && side < uWipe) discard; if (uVis < -.5 && side >= uWipe) discard; float b = (rakeX(vW.xy) - uSweep.x) / uSweep.y; o = vec4(uC * (.62 + .9 * exp(-b * b) * uSweep.z) * vA * uOp, vA * uOp); }`, U, OVER, /* glsl */`
      precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform float uK, uPhi; uniform vec4 uG; in vec3 position; out vec3 vW; out float vA;
      void main(){ float x = (position.x - .5) * 5200., l = position.z - 2., s = position.y - .5, k = smoothstep(0., 1., clamp(uK * 1.5 - .12 * (position.z) - abs(x) * .00008, 0., 1.));
        float wave = 58. * sin(x * .0019 + uPhi) + 22. * sin(x * .0047 - uPhi * 2. + .6), pinch = 1. + .22 * sin(x * .0026 - uPhi);
        vec3 lie = vec3(x, -399., -600. * position.z + s * 26.), up = vec3(x, uG.y + l * uG.x * pinch + wave + s * uG.w, uG.z + 60. * sin(x * .0015 + uPhi)); vec3 p = mix(lie, up, k); p.y += sin(3.14159 * k) * 60.;
        vW = p; vA = mix(.55, 1., k); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`);
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -20; o.layers.enable(1); this.scene.add(o); o.u = U;
    /** a place on the staff, for the notes: line -2..2 at x */
    o.where = (x, line, phi) => { const wave = 58 * Math.sin(x * 0.0019 + phi) + 22 * Math.sin(x * 0.0047 - phi * 2 + 0.6); return [x, y + line * gap * (1 + 0.22 * Math.sin(x * 0.0026 - phi)) + wave, z + 60 * Math.sin(x * 0.0015 + phi) + 8]; };
    o.at = (k, phi, op = 1) => { U.uK.value = k; U.uPhi.value = phi; U.uOp.value = op; o.visible = o.inScene !== false && op > 0.001; }; return o;
  }
  /** a musical note as a solid */
  note(h, { two = false } = {}) {
    const g = new THREE.Group(); this.scene.add(g); const o = { depth: 16, bevel: 2, color: this.T.paper, side: this.T.deep, shade: 0.95 }, r = h * 0.17, stem = h * 0.055, mats = [];
    const add = (s, x, y, rz = 0) => { const m = this.solid(s, o); m.position.set(x, y, 0); m.rotation.z = rz; g.add(m); mats.push(m.material.uniforms); };
    const head = () => { const s = new THREE.Shape(); s.absellipse(0, 0, r * 1.25, r * 0.88, 0, TAU); return s; }, bar = (w, q) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, q); s.lineTo(-w / 2, q); s.closePath(); return s; };
    const one = (x) => { add(head(), x, 0, 0.35); add(bar(stem, h * 0.86), x + r * 1.12, r * 0.2); };
    if (two) { one(-h * 0.30); one(h * 0.30); const s = new THREE.Shape(), w = h * 0.30 + stem / 2, x = r * 1.12; s.moveTo(x - w, h * 0.72); s.lineTo(x + w, h * 0.80); s.lineTo(x + w, h * 0.98); s.lineTo(x - w, h * 0.90); s.closePath(); add(s, 0, 0); }
    else { one(0); const s = new THREE.Shape(), x = r * 1.12 + stem / 2; s.moveTo(x - 1, h * 0.88); s.lineTo(x + h * 0.26, h * 0.52); s.lineTo(x + h * 0.24, h * 0.36); s.lineTo(x - 1, h * 0.62); s.closePath(); add(s, 0, 0); }
    g.fade = (k) => { g.visible = g.inScene !== false && k > 0.001; mats.forEach((u) => { u.uOpacity.value = k; }); }; return g;
  }
  /** a standing panel for a photo; with no photo it shows the ghosted mustang. Origin: middle of its foot */
  panel(w, h, { photo = null, depth = 54, rim = this.T.paper } = {}) {
    const g = new THREE.Group(), e = 14; this.scene.add(g);
    const frame = this.box(w, h, { depth, color: rim, side: this.T.green, shade: 0.9, bevel: 4 }), face = this.box(w - e * 2, h - e * 2, { depth: 10, color: "#0A4A2D", side: this.T.deep, shade: 0.45, bevel: 0 }); face.position.set(0, e, 3); g.add(frame, face); g.mats = [frame.material.uniforms, face.material.uniforms];
    if (photo) {
      const iw = w - e * 2, ih = h - e * 2, a = photo.image.width / photo.image.height / (iw / ih), geo = new THREE.PlaneGeometry(iw, ih); geo.translate(0, h / 2, 5); photo.colorSpace = THREE.NoColorSpace;
      const m = this.mat(/* glsl */`in vec3 vW; in vec2 vP; out vec4 o; uniform sampler2D uTex; uniform vec4 uFit; uniform vec2 uOff; uniform float uOpacity, uVis;
        void main(){ if (vW.y < uFloorY) discard; float side = rakeX(winPos()); if (uVis > .5 && side < uWipe) discard; if (uVis < -.5 && side >= uWipe) discard; vec2 q = (vP - uOff) / uFit.xy; vec3 c = texture(uTex, q * uFit.zw + .5).rgb; c = pow(c, vec3(2.2)); float b = (rakeX(vW.xy) - uSweep.x) / uSweep.y; o = vec4((c * .96 + uKey * .07 * exp(-b * b) * uSweep.z) * uOpacity, uOpacity); }`,
        { uTex: { value: photo }, uFit: { value: new THREE.Vector4(iw, ih, a > 1 ? 1 / a : 1, a > 1 ? 1 : a) }, uOff: { value: new THREE.Vector2(0, h / 2) }, uOpacity: { value: 1 }, uVis: { value: 0 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
      const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.layers.enable(1); g.add(q); g.mats.push(m.uniforms);
    } else { const mh = Math.min((w - e * 2) * 0.78 / 1.69, h * 0.5), gh = this.solid(markFlat(this.svg["LRHS Mustang 4.svg"], mh), { color: "#FFFFFF", flat: true, blend: true, shade: 1 }); gh.position.set(0, h / 2, 6); gh.renderOrder = 5; g.add(gh); g.ghost = gh.material.uniforms; }
    g.fade = (k) => { g.visible = g.inScene !== false && k > 0.001; g.mats.forEach((u) => { u.uOpacity.value = k; }); if (g.ghost) g.ghost.uOpacity.value = 0.13 * k; }; g.w = w; g.h = h; return g;
  }
  /** a football: a solid of revolution, long axis along x */
  ball(len, o = {}) { const p = [], R = len * 0.30; for (let i = 0; i <= 28; i++) { const a = i / 28; p.push(new THREE.Vector2(Math.max(0.01, R * Math.sin(Math.PI * a) ** 0.82), (a - 0.5) * len)); } const g = new THREE.LatheGeometry(p, 48).toNonIndexed(); g.deleteAttribute("uv"); g.rotateZ(-Math.PI / 2); return this.solid(g, { color: this.T.paper, side: "#7E958A", depth: R, shade: 0.9, ground: false, ...o }); }

  /**
   * The Rake: thin blade, wide blade, thin blade. The scene changes under the wide one.
   * `band` = { y, h } keeps it to a strip of the board (overlays: it must never cover the live picture).
   */
  rake(colors = {}, band = null) {
    const T = this.T, c = { lead: T.paper, main: T.green, tail: T.paper, side: T.deep, ...colors };
    /* [blade, offset on screen, how far in front of the layout]. They run close to the lens, so they cover the turf in front of the type too */
    const at = 860, w = (px) => px * (2200 - at) / 2200, k = band ? 0.6 : 1, y = band ? band.y : 0, height = band ? w(band.h) : 1700, o = { side: c.side, gloss: 0.12, height };
    const B = [[blade(w(76 * k), { color: c.lead, ...o }), 566 * k, at + 30], [blade(w(980 * k), { color: c.main, ...o, depth: 60, bevel: 6 }), 40 * k, at], [blade(w(44 * k), { color: c.thin || c.lead, ...o }), -470 * k, at + 30], [blade(w(170 * k), { color: c.tail, ...o }), -640 * k, at + 50]];
    const g = new THREE.Group(); B.forEach(([b]) => g.add(b)); this.scene.add(g); g.blades = B; g.visible = false; g.rotation.order = "YXZ";
    /** p 0..1 across the frame; returns the split position. The blades ride with the camera, so they always cross square to it */
    g.run = (p, cam) => {
      g.visible = p > 0 && p < 1; const X = band ? lerp(-1350, 1650, p) : lerp(-2350, 2350, p), zm = cam.zoom || 1, ex = (cam.ex || 0) * zm, ey = (cam.ey ?? -120) * zm, ez = (cam.ez || 2200) * zm;
      if (g.visible) {
        g.rotation.set(cam.pitch || 0, cam.yaw || 0, 0); g.position.set(cam.x || 0, cam.y || 0, cam.z || 0); g.scale.setScalar(1 / zm);
        for (const [b, off, z0] of B) { const z = Math.min(z0, ez * 0.42), q = ez / (ez - z); b.position.set(ex + (X + off + y * SLANT - ex) / q, ey + (y - ey) / q, z); b.scale.setScalar((2200 / (2200 - z0)) / q); }
      }
      return p <= 0 ? -1e6 : p >= 1 ? 1e6 : X;
    };
    return g;
  }

  /* ------------------------------------------------------------ per instant */
  /**
   * Set the whole stadium for one instant. Everything a piece doesn't touch is
   * the same in all of them; at env = 0 with the HOUSE world on, that is the
   * house frame every full-screen piece starts and ends on.
   *   phi, env   loop phase, and how much of the idle motion is on (0 at both ends)
   *   A, B       the worlds right and left of the split: { mood, pow, lights: [left tower, right tower, uplights] }
   */
  set({ phi = 0, env = 0, A = HOUSE, B = A, wipe = 1e6 }) {
    const U = this.U, P = this.e.post, d = lin("#D6E2DA");
    U.uPhase.value.set(env * Math.cos(phi), env * Math.sin(phi)); U.uPow.value.set(A.pow, B.pow); U.uSweep.value.set(-9999, 150, 0, 0); U.uWipe.value = wipe;
    P.bloom = 0.5; P.rays = 0; P.rayX = 0; P.rayY = 0; P.rayR = 260; P.rayLen = 0.55; P.vig = 0.42; P.exposure = 1; P.rayCol.copy(this.tones[B.mood].beam).lerp(d, B.mood === "red" ? 0.02 : 0.03);   // light in green air is green: more white than this turns the brand green to sage
    const f = this.tones[A.mood], t = this.tones[B.mood];
    for (const [k, n] of [["uBase", "base"], ["uDark", "dark"], ["uLite", "lite"], ["uHaze", "haze"]]) this.mood[k].value = [f[n], t[n]];
    if (this.e.alpha) return;
    this.rings.forEach((r) => r.set(0, 0, 0, 0)); this.standing(0, 0, 0); this.backlight(0, 0, 400, 0); this.feetU.forEach((q) => q.set(0, 0, 0, 0)); this.scroll(0); for (const q of [...this.tower, ...this.flares, ...this.poles]) q.position.x = q.home; for (const q of this.beams) q.material.uniforms.uA.value.x = q.a[0];
    this.ghost.material.uniforms.uOpacity.value = 0.006; this.ghost.position.set(1250 + 60 * env * Math.sin(phi), 820, -5200);
    this.motes.material.uniforms.uDrift.value.set(phi, env);
    this.tower.forEach((q, i) => q.material.uniforms.uOns.value.set(A.lights[i], B.lights[i]));
    this.beams.forEach((q, i) => {
      const u = q.material.uniforms, up = q.home >= 2, g = up ? 0.42 : 0.62, h = Math.min(q.home, 2); u.uIs.value.set(g * A.lights[h], g * B.lights[h]); u.uTint.value = [f.beam, t.beam];
      const sw = env * (up ? 420 : 260) * Math.sin(phi + i * 1.7); u.uB.value.set(q.b[0] + sw, q.b[1], q.b[2]);
    });
  }
  /** where a point in the stadium lands on the board, layout px from the centre */
  screen(v, cam) { this.e.setCamera(cam); const q = new THREE.Vector3(...v).applyMatrix4(this.e.cam.matrixWorldInverse).applyMatrix4(this.e.cam.projectionMatrix); return [q.x * 960, q.y * 540]; }
  ring(i, x, z, u, k = 1) { if (!this.e.alpha && u > 0) this.rings[i].set(x, z, 2600 * (1 - Math.exp(-1.5 * u)), k * Math.exp(-2.6 * u) * Math.min(1, u / 0.05)); }
  /** the shadow where things meet the turf; `side` (from sc.side) keeps it with them while the Rake crosses */
  standing(x0, x1, k, side = 0) { if (!this.e.alpha) this.field.material.uniforms.uStand.value.set(x0, x1, k, side || 0); }
  /** the same shadow for up to eight things standing anywhere on the field */
  foot(i, x0, x1, z, k, side = 0) { if (this.e.alpha) return; this.feetU[i].set(x0, x1, z, k); this.field.material.uniforms.uFeetSide.value = side || 0; }
  /** how far we have run downfield in scene k; every other scene stands still. For a loop that travels: `period` is its whole length (a multiple of 1200), `turn` 0..1 round it */
  scroll(d, { sc = null, k = 1, period = 0, turn = 0 } = {}) { if (this.e.alpha) return; const u = this.field.material.uniforms; u.uScroll.value.set(d, period, turn); u.uRuns.value.set(!sc || sc.a === k ? d : 0, !sc || sc.b === k ? d : 0); /* the dust repeats every 3200, so in a loop it runs a whole number of those */ this.motes.material.uniforms.uRun.value = period ? (d * Math.round(period / 3200) * 3200) / period : d; }
  /** when the camera travels sideways the far lights go with it, as the stands do, so every stop is framed by both banks and no mast grows out of a mark */
  follow(x) {
    if (this.e.alpha) return; const k = x * 0.94;
    for (const q of [...this.tower, ...this.flares, ...this.poles]) q.position.x = q.home + k;
    for (const q of this.beams) { q.material.uniforms.uA.value.x = q.a[0] + k; q.material.uniforms.uB.value.x += k; } this.ghost.position.x += k;
  }
  /** a glow on the sky behind the emblem */
  backlight(x, y, r, k, side = 0) { if (this.e.alpha) return; const u = this.sky.material.uniforms; u.uBack.value.set(x, y, r, k); u.uBackSide.value = side || 0; }
  sweep(p, k = 1, width = 130) { this.U.uSweep.value.set(lerp(-1500, 1500, p), width, p > 0 && p < 1 ? k : 0, 0); }
  reflecting(on) { if (this.field) this.field.material.uniforms.uRefl.value = on ? null : this.e.refl.texture; }
  /** the loop's slow camera drift, closed over one loop */
  drift({ phi, env }, ax = 70, ay = 16) { return { ex: ax * env * Math.sin(phi), ey: -120 + ay * env * Math.sin(phi + 1.1), ez: 2200 }; }
}

/** the lights, idling: what the board shows between plays */
export const HOUSE = { mood: "green", pow: 0.34, lights: [0.3, 0.3, 0.22] };
export const LIVE = { mood: "green", pow: 1, lights: [1, 1, 1] };
export const RED = { mood: "red", pow: 0.95, lights: [0.6, 0.6, 0.5] };
/** the name cards: the left bank is behind the photo, so it stays low and keeps its glow off a face */
export const CARD = { mood: "green", pow: 0.95, lights: [0.22, 1, 1] };
/** type set into a panel is not standing on the turf, so the turf does not mirror slices of it */
export const noMirror = (o) => o.traverse((m) => { if (m.isMesh) { m.layers.disable(1); m.solid = true; } });
export const between = (a, b, k) => ({ mood: b.mood, pow: lerp(a.pow, b.pow, k), lights: a.lights.map((v, i) => lerp(v, b.lights[i], k)) });

/**
 * Scenes joined by the Rake. cuts = [[t0, t1], ...]; scene i runs until cut i.
 * Returns which scenes are on each side now, the blade's progress, and what a
 * prop belonging to scene k should set as its visibility (null = hidden).
 */
export function scenes(t, cuts) {
  let i = 0; while (i < cuts.length && t >= cuts[i][1]) i++;
  const on = i < cuts.length && t > cuts[i][0], p = on ? E.linear(prog(t, cuts[i][0], cuts[i][1])) : 0;
  return { a: i, b: on ? i + 1 : i, p, side: (k) => (!on ? (k === i ? 0 : null) : k === i ? 1 : k === i + 1 ? -1 : null) };
}
/** light rays are laid over the whole frame, so they fade as the Rake takes their scene away */
export function raysLeave(S, sc, k) { if (sc.a === k) S.e.post.rays *= 1 - sc.p; }
/** put a prop in scene k */
export function inScene(sc, k, ...props) {
  const s = sc.side(k);
  for (const o of props) {
    o.inScene = s !== null; o.visible = s !== null;
    if (s === null) continue;
    o.traverse((c) => { const u = c.material?.uniforms; if (u?.uVis) u.uVis.value = s; });
    if (o.u?.uVis) o.u.uVis.value = s;
  }
  return s !== null;
}

/* Overlays sit on live video, with no stadium behind them to fly out of: things arrive inside the bar, about their own centre. */
/** a line of type punches up to size; p from slam() */
export function punch(w, x, y, cap, p) { const k = lerp(0.62, 1, p); w.scale.setScalar(k); w.position.set(x, y + (cap / 2) * (1 - k), 0); }
/** the emblem is stamped onto the bar from slightly too big */
export function stamp(m, x, y, height, t, t0, hit) { const k = 1 + 0.42 * (1 - slam(t, t0, hit, { over: 0.07, power: 1.3 })); m.scale.setScalar(k); m.position.set(x, y + (height / 2) * (1 - k), 20); m.opacity = clamp((t - t0) / 0.035); }

function quadInstances(n, attrs) {
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = n;
  g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(attrs[k], attrs[k].length / n));
  return g;
}
