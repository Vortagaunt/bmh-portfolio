/** Shader pieces shared by everything that is drawn. All colour maths is linear light. */

/* The Rake leans like the claw marks on Clawed, stood up a little so it crosses
   faster: x = x0 + y * SLANT. */
export const SLANT = 0.42;

export const COMMON = /* glsl */`
precision highp float;
precision highp int;
#define SLANT ${SLANT.toFixed(3)}
uniform vec2 uRes;        // size of the buffer being drawn, px
uniform float uFloorY;
uniform vec3 uEye;
uniform float uWipe;      // where the scene splits, layout px on the frame's centre line
uniform vec4 uSweep;      // x position, width, strength, unused
uniform vec3 uKey;        // light colour
uniform vec2 uPow;        // stadium lights (0 off .. 1 full) right and left of the split
uniform vec2 uPhase;      // cos/sin of the loop phase, already scaled by the envelope
uniform float uSeed;      // changes every sub-frame

vec2 winPos(){ return (gl_FragCoord.xy / uRes - .5) * vec2(1920., 1080.); }
float rakeX(vec2 p){ return p.x - p.y * SLANT; }
#define uPower (rakeX(winPos()) < uWipe ? uPow.y : uPow.x)
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash3(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ return .5 * noise(p) + .3 * noise(p * 2.03 + 7.1) + .2 * noise(p * 4.1 + 3.7); }
`;

/* One quad, whole frame */
export const FULL_VERT = /* glsl */`
precision highp float;
in vec3 position;
void main(){ gl_Position = vec4(position.xy, 0., 1.); }
`;
