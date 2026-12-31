// Draws the glowing letters. The graphics card moves all 15,000 of them, so the rest of the computer stays free.
import * as THREE from './lib/three.js';
import { COUNT, getShape } from './shapes.js';

const mix = (a, b, t) => a + (b - a) * t, limit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// one picture with all 26 letters and 10 numbers, 6 by 6
function letterSheet() {
  const c = document.createElement('canvas'), p = c.getContext('2d'); c.width = c.height = 384; p.fillStyle = '#fff'; p.font = '700 58px "Spline Sans Mono", monospace'; p.textAlign = 'center'; p.textBaseline = 'middle';
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].forEach((l, i) => p.fillText(l, i % 6 * 64 + 32, Math.floor(i / 6) * 64 + 35)); return new THREE.CanvasTexture(c);
}

const vertex = `
attribute vec3 from, to, fromFacing, toFacing; attribute vec4 luck; attribute vec2 lift;
uniform float time, travel, size, glitch, open, turn, tilt, wideness, burst, shove; uniform vec2 mouse;
varying float light, hot; varying vec2 cell;
mat2 spin(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float dice(float n) { return fract(sin(n * 91.7) * 4375.5); }
void main() {
  float t = clamp(travel * 1.7 - luck.x * .7, 0., 1.); t = t * t * (3. - 2. * t); float fly = sin(t * 3.14159);
  vec3 p = mix(from, to, t), n = mix(fromFacing, toFacing, t);
  p.y += mix(lift.x, lift.y, t) * open * .62;                                                  // the lock opens
  p.xz = spin(fly * 1.6 * (luck.y - .3)) * p.xz; p += (luck.yzw - .5) * fly * vec3(7., 6., 9.);     // between two shapes, the letters fly apart
  p += normalize(p + .001) * burst * (.6 + luck.z * 3.5);
  p.xz = spin(turn) * p.xz; n.xz = spin(turn) * n.xz; p.yz = spin(tilt) * p.yz; n.yz = spin(tilt) * n.yz;
  bool dust = luck.w > .94;
  if (dust) { p = (fract(luck.xyz * vec3(7.3, 5.1, 3.7) + vec3(0., time * .012 * (luck.y + .3), 0.)) - .5) * vec3(20., 12., 5.) - vec3(0., 0., 3.); }
  float band = floor(p.y * 3.5 + dice(floor(time * 18.)) * 9.); p.x += (dice(band + floor(time * 18.)) - .5) * glitch * 2.4 * step(.45, dice(band * 3.1));      // slices jump sideways
  vec4 seen = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * seen;
  vec2 away = gl_Position.xy / gl_Position.w - mouse; away.x *= wideness; float near = smoothstep(.2, 0., length(away)) * shove; gl_Position.xy += normalize(away + .0001) * vec2(1. / wideness, 1.) * near * .07 * gl_Position.w;      // letters step out of the way of the mouse
  float flat_ = 1. - step(.1, length(n)), front = dot(normalize(n + .0001), normalize(-seen.xyz));
  light = dust ? .2 : mix(front < 0. ? .1 : .2 + .85 * max(0., dot(normalize(n + .0001), normalize(vec3(-.5, .65, .7)))), .8, flat_); light = mix(light, .8, fly * .7) + near * .5;
  hot = step(.93, dice(luck.x * 50. + floor(time * 2.5 + luck.y * 9.))) + near * .4 + flat_ * .07; if (dust) hot = 0.;
  gl_PointSize = size * (.62 + luck.z * .5 + hot * .12) / -seen.z * (dust ? 1.25 : 1.);
  float letter = mod(floor(luck.y * 36. + floor(time * (luck.x < .3 ? 7. : .7) + luck.z * 9.) * 7.), 36.); cell = vec2(mod(letter, 6.), 5. - floor(letter / 6.));
}`;
const fragment = `
uniform sampler2D letters; uniform vec3 color; varying float light, hot; varying vec2 cell;
void main() { float a = texture2D(letters, (cell + vec2(gl_PointCoord.x, 1. - gl_PointCoord.y)) / 6.).a; if (a < .05) discard; gl_FragColor = vec4(mix(color, vec3(1.), min(1., hot * .8)) * light * a, a * light * .5); }`;

export function makeScene(canvas, first, calm) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, powerPreference: 'high-performance' }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const g = new THREE.BufferGeometry(), start = getShape(first), copy = (list, each) => new THREE.BufferAttribute(new Float32Array(list), each);
  g.setAttribute('position', copy(start.at, 3)); g.setAttribute('from', copy(start.at, 3)); g.setAttribute('to', copy(start.at, 3)); g.setAttribute('fromFacing', copy(start.facing, 3)); g.setAttribute('toFacing', copy(start.facing, 3));
  const luck = new Float32Array(COUNT * 4), lift = new Float32Array(COUNT * 2); for (let i = 0; i < luck.length; i++) luck[i] = Math.random(); for (let i = 0; i < COUNT; i++) lift[i * 2] = lift[i * 2 + 1] = start.lift[i];
  g.setAttribute('luck', new THREE.BufferAttribute(luck, 4)); g.setAttribute('lift', new THREE.BufferAttribute(lift, 2));
  const u = { time: { value: 0 }, travel: { value: 1 }, size: { value: 1 }, glitch: { value: 0 }, open: { value: 0 }, burst: { value: 0 }, turn: { value: 0 }, tilt: { value: 0 }, wideness: { value: 1 }, shove: { value: 0 }, mouse: { value: new THREE.Vector2(9, 9) }, color: { value: new THREE.Color('#fff') }, letters: { value: letterSheet() } };
  const points = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true })); points.frustumCulled = false; scene.add(points);

  let wide = 1, high = 1, sharp = 1, ratio = 1, travelling = 1, openGoal = 0, burstGoal = 0, spin = 0, spinSpeed = 0, leanX = 0, leanY = 0, movedAt = -9, clock = 0; const goal = { x: .5, y: .4, size: .5 }, now = { ...goal }, colorGoal = new THREE.Color('#fff');
  function measure() { wide = canvas.clientWidth; high = canvas.clientHeight; ratio = Math.min(devicePixelRatio, 1.6) * sharp; renderer.setPixelRatio(ratio); renderer.setSize(wide, high, false); camera.aspect = wide / high; }
  new ResizeObserver(measure).observe(canvas); measure();

  return {
    // change into another shape. If it is still changing, it starts from wherever every letter is right now
    become(name) {
      const next = getShape(name), { from, to, fromFacing, toFacing, lift } = g.attributes, t0 = travelling;
      for (let i = 0; i < COUNT; i++) { let t = limit(t0 * 1.7 - luck[i * 4] * .7); t = t * t * (3 - 2 * t); for (let k = i * 3; k < i * 3 + 3; k++) { from.array[k] = mix(from.array[k], to.array[k], t); fromFacing.array[k] = mix(fromFacing.array[k], toFacing.array[k], t); to.array[k] = next.at[k]; toFacing.array[k] = next.facing[k]; } lift.array[i * 2] = mix(lift.array[i * 2], lift.array[i * 2 + 1], t); lift.array[i * 2 + 1] = next.lift[i]; }
      for (const a of [from, to, fromFacing, toFacing, lift]) a.needsUpdate = true; travelling = calm ? 1 : 0; if (!calm) u.glitch.value = Math.max(u.glitch.value, .35);
    },
    prepare: getShape,
    color(hex) { colorGoal.set(hex); }, place(x, y, size) { Object.assign(goal, { x, y, size }); },
    unlock(yes) { openGoal = yes ? 1 : 0; }, glitch(amount) { if (!calm) u.glitch.value = amount; }, blast() { if (!calm) burstGoal = 1; },
    push(amount) { spinSpeed += amount; }, mouse(x, y) { u.mouse.value.set(x, y); movedAt = clock; },
    sharpness(value) { sharp = value; measure(); }, get sharp() { return sharp; }, get travelling() { return travelling; },
    draw(dt, time) {
      const follow = speed => calm ? 1 : 1 - Math.exp(-dt * speed), seen = Math.abs(u.mouse.value.x) <= 1;
      clock = time; u.shove.value = mix(u.shove.value, time - movedAt < .5 ? 1 : 0, follow(4));      // the letters come back when the mouse rests
      travelling = Math.min(1, travelling + dt / 1.5); u.travel.value = travelling; u.time.value = calm ? 1 : time; u.glitch.value *= Math.exp(-dt * 5); if (u.glitch.value < .01) u.glitch.value = 0;
      u.open.value = mix(u.open.value, openGoal, follow(7)); u.burst.value = mix(u.burst.value, burstGoal, follow(burstGoal ? 12 : 3.2)); if (u.burst.value > .75) burstGoal = 0;
      u.color.value.lerp(colorGoal, follow(4)); for (const k in goal) now[k] = mix(now[k], goal[k], follow(4.5));
      spin += spinSpeed * dt; spinSpeed *= Math.exp(-dt * 2.5); spin = mix(spin, Math.round(spin / Math.PI / 2) * Math.PI * 2, Math.abs(spinSpeed) < .4 ? follow(2) : 0);
      leanX = mix(leanX, seen ? u.mouse.value.x : 0, follow(4)); leanY = mix(leanY, seen ? u.mouse.value.y : 0, follow(4)); u.turn.value = -spin - leanX * .35 - (calm ? 0 : Math.sin(time * .45) * .28); u.tilt.value = -leanY * .16;
      const far = 6.2 * high / (2 * Math.tan(Math.PI / 12) * now.size); camera.position.set(0, 0, far); camera.setViewOffset(wide, high, (.5 - now.x) * wide, (.5 - now.y) * high, wide, high); u.wideness.value = wide / high;
      u.size.value = now.size * ratio * .0225 * far; renderer.render(scene, camera);
    },
  };
}
