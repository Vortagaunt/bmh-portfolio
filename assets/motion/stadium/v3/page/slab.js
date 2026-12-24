/**
 * Slabs: the solid objects of the package. Industry Black from the font's own
 * outlines, the marks from their own SVG paths, and the Rake's blades.
 *
 * Fronts sit exactly on their plane and the body goes away from us, so in the
 * window camera a front is never keystoned. The bevel is cut inwards: the
 * silhouette is the font's or the file's, to the last curve.
 */
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { COMMON, SLANT } from "./glsl.js";
import { lin } from "./engine.js";
import "/clipper";   // sets window.ClipperLib

export const TRACK = 0.055;      // of the font size, animated or not (the letters touch without it)
export const CAP = 0.7;          // Industry Black's capital height, of the font size

/* ---------------------------------------------------------------- material */
const VERT = /* glsl */`
precision highp float;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
in vec3 position, normal;
out vec3 vW, vN; out float vU;
uniform vec2 uSpan;               // local y of the bottom and top, for the face's shading
void main(){
  vec4 w = modelMatrix * vec4(position, 1.);
  vW = w.xyz; vN = mat3(modelMatrix) * normal; vU = (position.y - uSpan.x) / max(uSpan.y - uSpan.x, 1e-3);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = /* glsl */`
${COMMON}
in vec3 vW, vN; in float vU;
out vec4 o;
uniform vec3 uCol, uSide, uRim, uFog;
uniform float uOpacity, uShade, uGloss, uVis, uGround, uDepth, uFogK, uFlat, uCover, uGlow, uLit, uFlare;
uniform vec2 uCut;                // a second slanted mask, for reveals: x position, side (0 off)
uniform vec4 uStrip;              // keep only the slice between two slanted cuts (x, y), measured from the slice's own offset (z, w)
uniform vec4 uInner;              // light inside a cut letter: colour, strength

/* what a polished edge sees: soft stadium banks overhead and to each side, dark field below */
vec3 env(vec3 r){
  vec3 c = mix(uSide * .35, uKey * .30, smoothstep(-.35, .9, r.y));
  c += uKey * 2.3 * smoothstep(.42, .72, r.y) * (1. - .55 * smoothstep(.8, 1., r.y));
  c += uKey * 1.5 * smoothstep(.55, .8, -r.x) * smoothstep(-.35, .2, r.y);
  c += uRim * 1.6 * smoothstep(.55, .85, r.x) * smoothstep(-.6, .1, r.y);
  return c * uLit;
}
void main(){
  vec2 win = winPos(); float side = rakeX(win);
  if (uVis > .5 && side < uWipe) discard;
  if (uVis < -.5 && side >= uWipe) discard;
  if (uCut.y > .5 && rakeX(vW.xy) < uCut.x) discard;
  if (uCut.y < -.5 && rakeX(vW.xy) >= uCut.x) discard;
  if (uStrip.y > uStrip.x) { float s = rakeX(vW.xy - uStrip.zw); if (s < uStrip.x || s >= uStrip.y) discard; }
  if (uGround > .5 && vW.y < uFloorY) discard;
  float nl = length(vN); vec3 n = nl > 1e-3 ? vN / nl : vec3(0., 0., 1.), v = normalize(uEye - vW), r = reflect(-v, n);
  float face = smoothstep(.985, .9995, n.z), wall = 1. - smoothstep(.02, .30, n.z);
  float band = (rakeX(vW.xy) - uSweep.x) / uSweep.y, sw = exp(-band * band) * uSweep.z;
  vec3 c;
  /* front: its own colour, a touch darker toward the ground, and the sweep */
  vec3 front = uCol * mix(uShade, 1., smoothstep(-.05, .95, vU)) * mix(.55, 1., uLit);
  front += (uCol * mix(.8, .22, smoothstep(0., .5, dot(uCol, vec3(.2126, .7152, .0722)))) + uKey * .028) * sw + uCol * uGlow;   // green stays green under the light
  /* bevel: painted like the front, but it catches the lights */
  float key = max(dot(n, normalize(vec3(-.45, .85, .55))), 0.);
  vec3 bevel = uCol * (.10 + .95 * key) * uLit + env(r) * uFlare * mix(.16, .55, uGloss) * (.35 + .65 * key) * mix(.12, 1., smoothstep(0., .03, dot(uCol, vec3(.2126, .7152, .0722)))) + (uCol + uKey) * sw * .55 * (.3 + key);
  /* wall: the side colour in gloss paint, falling into shadow toward the back */
  float back = clamp(-vW.z / max(uDepth, 1.), 0., 1.), fres = pow(1. - max(dot(n, v), 0.), 3.);
  vec3 body = uSide * (.42 + .75 * max(n.y, 0.) + .30 * max(-n.x, 0.)) * uLit + env(r) * uGloss * (.10 + .5 * fres);
  body *= mix(1., .32, back); body += uSide * sw * .6;
  c = mix(bevel, body, wall); c = mix(c, front, face);
  if (uFlat > .5) c = uCol * mix(uShade, 1., smoothstep(-.05, .95, vU)) * (1. + sw * .8);
  if (uInner.w > 0. && !gl_FrontFacing) c = uInner.rgb * uInner.w;
  float fog = 1. - exp(-max(-vW.z - 60., 0.) * uFogK);
  c = mix(c, uFog, fog);
  o = vec4(c * uOpacity, uOpacity * uCover);
}`;

let shared = null;
export function shareUniforms(U) { shared = U; }

export function slabMaterial({ color = "#F1F2F0", side = "#003C24", rim = "#D6E2DA", shade = 0.8, gloss = 0.7, flat = false, ground = true, fog = "#05281A", fogK = 0, depth = 60, cover = 1, span = [0, 1], blend = false } = {}) {
  const m = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
    uniforms: {
      ...shared,
      uCol: { value: lin(color) }, uSide: { value: lin(side) }, uRim: { value: lin(rim) }, uFog: { value: lin(fog) },
      uOpacity: { value: 1 }, uShade: { value: shade }, uGloss: { value: gloss }, uVis: { value: 0 }, uGround: { value: ground ? 1 : 0 },
      uDepth: { value: depth }, uFogK: { value: fogK }, uFlat: { value: flat ? 1 : 0 }, uCover: { value: cover }, uGlow: { value: 0 }, uLit: { value: 1 }, uFlare: { value: 1 },
      uSpan: { value: new THREE.Vector2(...span) }, uCut: { value: new THREE.Vector2(0, 0) }, uStrip: { value: new THREE.Vector4(0, 0, 0, 0) }, uInner: { value: new THREE.Vector4(1, 1, 1, 0) },
    },
    transparent: blend, depthWrite: !blend, blending: THREE.CustomBlending,   // solids too: one that is fading in must not cut a hole in what is behind it
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  return m;
}

/* ---------------------------------------------------------------- geometry */
/** outlines as plain points, repeats dropped */
const outlines = (shapes, n) => shapes.flatMap((s) => [s, ...s.holes]).map((c) => c.getPoints(n).filter((p, i, a) => p.distanceTo(a[(i || a.length) - 1]) > 1e-3));
/** true where a drawing comes to a point: a bevel has no room there and would nick the tip */
const pointed = (lines) => lines.some((p) => p.some((b, i) => { const a = p[(i || p.length) - 1], c = p[(i + 1) % p.length], ux = b.x - a.x, uy = b.y - a.y, vx = c.x - b.x, vy = c.y - b.y; return (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy)) < -0.55; }));
/** true if any forward-facing triangle lies outside the drawing (a bad bevel can close up a hole) */
function spills(g, lines) {
  const p = g.attributes.position.array;
  for (let i = 0; i < p.length; i += 9) {
    const area = Math.abs((p[i + 3] - p[i]) * (p[i + 7] - p[i + 1]) - (p[i + 4] - p[i + 1]) * (p[i + 6] - p[i])) / 2; if (area < 0.5) continue;
    const x = (p[i] + p[i + 3] + p[i + 6]) / 3, y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3; let hit = false;
    for (const l of lines) for (let k = 0, j = l.length - 1; k < l.length; j = k++) if (l[k].y > y !== l[j].y > y && x < ((l[j].x - l[k].x) * (y - l[k].y)) / (l[j].y - l[k].y) + l[k].x) hit = !hit;
    if (!hit) return true;
  }
  return false;
}
const solid = (shapes, depth, bevel, segments) => { const g = new THREE.ExtrudeGeometry(shapes, { depth: Math.max(depth - bevel, 0.01), curveSegments: segments, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3 }); return g.index ? g.toNonIndexed() : g; };
/** extrude shapes: front face at z = 0, body to z = -depth, bevel cut inwards. A bevel that would change the drawing is left off */
export function extrude(shapes, { depth, bevel, segments = 20, flipY = false, exact = false }) {
  const lines = outlines(shapes, segments); if (exact && bevel > 0 && pointed(lines)) bevel = 0;
  let g = solid(shapes, depth, bevel, segments);
  if (bevel > 0 && spills(g, lines)) { bevel = 0; g = solid(shapes, depth, 0, segments); }
  if (spills(g, lines)) throw new Error("a shape does not match its drawing");
  g.translate(0, 0, -depth);
  if (flipY) {
    const p = g.attributes.position, a = p.array;
    for (let i = 0; i < a.length; i += 9) {
      for (let k = 0; k < 3; k++) a[i + k * 3 + 1] *= -1;
      for (let k = 0; k < 3; k++) { const q = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = q; }
    }
  }
  g.deleteAttribute("uv"); g.deleteAttribute("normal");
  g = toCreasedNormals(g, 0.62);
  /* flat fronts stay flat: smoothing would bleed the bevel's normal across them */
  const p = g.attributes.position.array, n = g.attributes.normal.array;
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx, l = Math.hypot(cx, cy, cz) || 1;
    if (cz / l > 0.999) for (let k = 0; k < 3; k++) { n[i + k * 3] = 0; n[i + k * 3 + 1] = 0; n[i + k * 3 + 2] = 1; }
  }
  /* where a bevel runs out at a sharp tip the triangles have no area and no direction: face them forward, or they glint */
  for (let i = 0; i < n.length; i += 3) if (!(Math.hypot(n[i], n[i + 1], n[i + 2]) > 0.5)) { n[i] = 0; n[i + 1] = 0; n[i + 2] = 1; }
  g.computeBoundingBox();
  return g;
}

/* ---------------------------------------------------------------- type */
export class Type {
  constructor(font) { this.font = font; this.cache = new Map(); }
  shapes(ch, size) {
    const key = ch + "|" + size;
    if (this.cache.has(key)) return this.cache.get(key);
    const g = this.font.charToGlyph(ch), s = size / this.font.unitsPerEm, sp = new THREE.ShapePath();
    for (const c of g.path.commands) {
      if (c.type === "M") sp.moveTo(c.x * s, c.y * s);
      else if (c.type === "L") sp.lineTo(c.x * s, c.y * s);
      else if (c.type === "C") sp.bezierCurveTo(c.x1 * s, c.y1 * s, c.x2 * s, c.y2 * s, c.x * s, c.y * s);
      else if (c.type === "Q") sp.quadraticCurveTo(c.x1 * s, c.y1 * s, c.x * s, c.y * s);
    }
    const out = { shapes: holesByNesting(sp), adv: g.advanceWidth * s };
    this.cache.set(key, out);
    return out;
  }
  /** pen positions for a line; the same numbers whether or not the letters move */
  layout(text, cap) {
    const size = cap / CAP, out = []; let x = 0; const cs = [...text];
    cs.forEach((ch, i) => { const { adv } = this.shapes(ch, size); out.push({ ch, x, adv }); x += adv + (i < cs.length - 1 ? TRACK * size : 0); });
    return { size, glyphs: out, width: x };
  }
}
/* The font marks counters by nesting, not by a promise about winding, so sort it out by containment */
function holesByNesting(sp) {
  const subs = sp.subPaths.filter((p) => p.curves.length).map((p) => { const pts = p.getPoints(12); return { p, pts, area: Math.abs(THREE.ShapeUtils.area(pts)) }; }).filter((s) => s.area > 1e-6).sort((a, b) => b.area - a.area);
  const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i].y > pt.y) !== (poly[j].y > pt.y) && pt.x < ((poly[j].x - poly[i].x) * (pt.y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) c = !c; return c; };
  const out = [];
  subs.forEach((s, i) => {
    const parents = subs.slice(0, i).filter((q) => inside(s.pts[0], q.pts));
    if (parents.length % 2 === 0) { const sh = new THREE.Shape(); sh.curves = s.p.curves; s.shape = sh; out.push(sh); }
    else { const host = parents.filter((q) => q.shape).pop(); const h = new THREE.Path(); h.curves = s.p.curves; host?.shape.holes.push(h); }
  });
  return out;
}

/**
 * A line of type as standing letters. Origin: centre of the line, on the baseline.
 * `letters[i]` are meshes with .home (their x) so a scene can move them one by one.
 */
export class Word extends THREE.Group {
  constructor(type, text, { cap, depth = cap * 0.3, bevel = Math.max(1.6, cap * 0.016), ...mat }) {
    super();
    const L = type.layout(text, cap);
    this.text = text; this.cap = cap; this.width = L.width; this.isWord = true; this.depth = depth;
    this.material = slabMaterial({ depth, span: [0, cap], ...mat });
    this.letters = [];
    const made = new Map();
    for (const g of L.glyphs) {
      const { shapes, adv } = type.shapes(g.ch, L.size);
      if (!shapes.length) continue;
      if (!made.has(g.ch)) {
        const geo = mat.flat ? new THREE.ShapeGeometry(shapes, 20) : extrude(shapes, { depth, bevel });
        geo.translate(-adv / 2, 0, 0); geo.computeBoundingBox(); made.set(g.ch, geo);
      }
      const m = new THREE.Mesh(made.get(g.ch), this.material);
      m.home = g.x + adv / 2 - L.width / 2; m.position.x = m.home; m.adv = adv; m.frustumCulled = false; m.layers.enable(1);
      this.letters.push(m); this.add(m);
    }
  }
  set opacity(v) { this.material.uniforms.uOpacity.value = v; this.visible = this.inScene !== false && v > 0.001; }
  get opacity() { return this.visible ? this.material.uniforms.uOpacity.value : 0; }
  /** give the letters their own materials, so each can fade or glow alone */
  split() { for (const l of this.letters) { l.material = this.material.clone(); for (const k in this.material.uniforms) if (sharedKey(k)) l.material.uniforms[k] = shared[k]; } return this; }
}
const sharedKey = (k) => k in shared;

/* ---------------------------------------------------------------- marks */
const isWhite = (c) => !!c && c !== "none" && new THREE.Color(c).getHexString() === "ffffff";
const strokeOf = (st) => (st.stroke && st.stroke !== "none" ? parseFloat(st.strokeWidth) || 0 : 0);
/**
 * Two marks carry their white keyline as an SVG stroke, which has no outline of its own to
 * extrude. This works the outline out: every white fill and every stroke, joined into one shape.
 */
const K = 1000, clip = () => window.ClipperLib;
const linesOf = (p) => p.subPaths.map((q) => q.getPoints(16).map((v) => ({ X: Math.round(v.x * K), Y: Math.round(v.y * K) }))).filter((l) => l.length > 2);
/** joins outlines into clean shapes with holes: nothing crosses itself, nothing touches itself */
function joined(lines, rule = "pftNonZero") {
  const C = clip(), c = new C.Clipper(), tree = new C.PolyTree(), pts = (l) => l.map((q) => new THREE.Vector2(q.X / K, q.Y / K)), shapes = []; c.StrictlySimple = true; c.AddPaths(lines, C.PolyType.ptSubject, true); c.Execute(C.ClipType.ctUnion, tree, C.PolyFillType[rule], C.PolyFillType[rule]);
  for (const e of C.JS.PolyTreeToExPolygons(tree)) { if (Math.abs(C.Clipper.Area(e.outer)) < 2 * K * K) continue; const s = new THREE.Shape(pts(e.outer)); s.holes = e.holes.filter((h) => Math.abs(C.Clipper.Area(h)) > K * K).map((h) => new THREE.Path(pts(h))); shapes.push(s); }
  return shapes;
}
/** the outline a path is clipped to in its file, if any (Illustrator puts the clip on a class of an outer group) */
function clipOf(node, svg) {
  for (let n = node; n && n.getAttribute; n = n.parentNode) {
    let id = (n.getAttribute("clip-path") || "").match(/#([^)"']+)/)?.[1];
    for (const c of (n.getAttribute("class") || "").split(/\s+/).filter(Boolean)) id ||= svg.match(new RegExp(`\\.${c}\\s*\\{[^}]*clip-path:\\s*url\\(["']?#([^)"']+)`))?.[1];
    if (!id) continue;
    const inner = svg.match(new RegExp(`<clipPath[^>]*id="${id}"[^>]*>([\\s\\S]*?)</clipPath>`))[1].replace(/class="[^"]*"/g, ""); return new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`).paths.flatMap(linesOf);
  }
  return null;
}
const within = (lines, mask, rule) => { const C = clip(), c = new C.Clipper(), out = new C.Paths(); c.AddPaths(lines, C.PolyType.ptSubject, true); c.AddPaths(mask, C.PolyType.ptClip, true); c.Execute(C.ClipType.ctIntersection, out, C.PolyFillType[rule], C.PolyFillType.pftNonZero); return out; };
function keyline(paths) {
  const C = clip(), all = [];
  for (const p of paths) {
    const st = p.userData.style, w = strokeOf(st); if (!w && !isWhite(st.fill)) continue;
    if (w && !isWhite(st.stroke)) throw new Error("only white keylines are handled"); const lines = linesOf(p);
    /* same direction for every piece, or two that overlap would cancel out */
    const c = new C.Clipper(), one = new C.Paths(); c.AddPaths(lines, C.PolyType.ptSubject, true); c.Execute(C.ClipType.ctUnion, one, C.PolyFillType.pftNonZero, C.PolyFillType.pftNonZero); all.push(...one);
    if (w) { const o = new C.ClipperOffset(parseFloat(st.strokeMiterLimit) || 4, 20), out = new C.Paths(); o.AddPaths(C.Clipper.CleanPolygons(lines, 2), C.JoinType.jtMiter, C.EndType.etClosedLine); o.Execute(out, (w / 2) * K); all.push(...out); }
  }
  return joined(all);
}
/**
 * A catalogued mark as layered relief: every path in the file is its own slab,
 * in the file's own order and colours, each a hair in front of the last.
 * Origin: centre of the artwork, sitting on y = 0 when `stand` is set.
 */
export class Mark extends THREE.Group {
  constructor(svg, { height, depth = height * 0.13, step, bevel = height * 0.0035, side = "#05281A", knockout = false, shade = 0.9, gloss = 0.8, lift = {}, stand = true }) {
    super();
    const data = new SVGLoader().parse(svg);
    const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/[\s,]+/).map(Number), s = height / vb[3];
    this.isMark = true; this.height = height; this.width = vb[2] * s; this.materials = []; this.cap = null;
    /* a stroked mark becomes its white silhouette with everything else laid on it, in order */
    const stroked = data.paths.some((p) => strokeOf(p.userData.style) > 0), layers = stroked ? [{ shapes: keyline(data.paths), fill: "#ffffff" }, ...data.paths.filter((p) => !strokeOf(p.userData.style) && !isWhite(p.userData.style.fill))] : data.paths;
    step ??= Math.min(height * 0.0045, (height * 0.06) / layers.length);
    layers.forEach((path, i) => {
      const fill = path.shapes ? path.fill : knockout ? "#ffffff" : path.userData.style.fill;
      if (!fill || fill === "none") return;
      const rule = path.userData?.style.fillRule === "evenodd" ? "pftEvenOdd" : "pftNonZero", mask = path.userData && clipOf(path.userData.node, svg), raw = path.subPaths && linesOf(path);
      const shapes = path.shapes || (mask ? joined(within(raw, mask, rule)) : SVGLoader.createShapes(path));
      if (!shapes.length) return;
      const base = i === 0 || knockout, z = (base ? 0 : step * (i + 1)) + (lift[i] || 0) * height;
      const o = { depth: base ? depth : z + step * 0.5, bevel, segments: 16, flipY: true, exact: true }; let g;
      /* a drawing that crosses or touches itself cannot be filled with triangles as it stands: clean it, then try again */
      try { g = extrude(scaleShapes(shapes, s, vb), o); } catch { const again = joined(mask ? within(raw, mask, rule) : raw, rule); if (!again.length) return; try { g = extrude(scaleShapes(again, s, vb), { ...o, bevel: 0 }); } catch (e) { throw new Error(`${e.message}: path ${i} of ${layers.length}, ${fill}`); } }
      if (!g.attributes.position.count) return;   // a speck with no area
      g.translate(0, stand ? height / 2 : 0, z); g.computeBoundingBox();
      const hex = "#" + new THREE.Color(fill).getHexString();
      const mat = slabMaterial({ color: hex, side: base ? side : "#0C0C0C", shade, gloss, depth, span: stand ? [0, height] : [-height / 2, height / 2] });
      const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.layers.enable(1); m.z0 = z;
      this.materials.push(mat); this.add(m);
    });
  }
  each(fn) { this.materials.forEach((m) => fn(m.uniforms)); }
  set opacity(v) { this.visible = this.inScene !== false && v > 0.001; this.each((u) => { u.uOpacity.value = v; }); }
  get opacity() { return this.visible ? this.materials[0].uniforms.uOpacity.value : 0; }
}
/* move the artwork to its own centre and scale it, without touching its curves' shape */
function scaleShapes(shapes, s, vb) {
  const cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2, seen = new Set();
  const pt = (v) => { if (v && v.isVector2 && !seen.has(v)) { seen.add(v); v.set((v.x - cx) * s, (v.y - cy) * s); } };
  const curve = (c) => { for (const k of ["v0", "v1", "v2", "v3"]) pt(c[k]); if (c.points) c.points.forEach(pt); if ("aX" in c) { c.aX = (c.aX - cx) * s; c.aY = (c.aY - cy) * s; c.xRadius *= s; c.yRadius *= s; } };
  for (const sh of shapes) { sh.curves.forEach(curve); sh.holes.forEach((h) => h.curves.forEach(curve)); }
  return shapes;
}
/** just the outline of a mark, one flat colour, for the ghost in the sky */
export function markFlat(svg, height) {
  const data = new SVGLoader().parse(svg), vb = svg.match(/viewBox="([^"]+)"/)[1].split(/[\s,]+/).map(Number), s = height / vb[3], all = [];
  data.paths.forEach((p) => all.push(...scaleShapes(SVGLoader.createShapes(p), s, vb)));
  const g = new THREE.ShapeGeometry(all, 16); g.scale(1, -1, 1); return g;
}

/* ---------------------------------------------------------------- the Rake */
/** one slanted blade: a solid parallelogram, taller than the frame, leaning like the claw marks */
export function blade(width, { color, side, depth = 40, height = 1700, bevel = 5, shade = 0.86, gloss = 0.9 }) {
  const h = height / 2, w = width / 2, sh = new THREE.Shape();
  sh.moveTo(-w - h * SLANT, -h); sh.lineTo(w - h * SLANT, -h); sh.lineTo(w + h * SLANT, h); sh.lineTo(-w + h * SLANT, h); sh.closePath();
  const g = extrude([sh], { depth, bevel, segments: 1 });
  const m = new THREE.Mesh(g, slabMaterial({ color, side, shade, gloss, depth, span: [-h, h], ground: false }));
  m.frustumCulled = false; m.solid = true; m.width = width;   // not on layer 1: a wipe is not in the stadium, so the turf must not mirror it
  return m;
}
/** a low slanted plate for type to stand on (overlays, templates) */
export function plate(width, height, { color, side, depth = 40, bevel = 5, shade = 0.86, gloss = 0.8 }) {
  const h = height, w = width / 2, k = (h * SLANT) / 2, sh = new THREE.Shape();
  sh.moveTo(-w - k, 0); sh.lineTo(w - k, 0); sh.lineTo(w + k, h); sh.lineTo(-w + k, h); sh.closePath();
  const m = new THREE.Mesh(extrude([sh], { depth, bevel, segments: 1 }), slabMaterial({ color, side, shade, gloss, depth, span: [0, h], ground: false }));
  m.frustumCulled = false; m.layers.enable(1); return m;
}
