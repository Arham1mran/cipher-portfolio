// Turns simple 3D objects into thousands of points. scene.js draws a glowing letter at every point.
import * as THREE from './lib/three.js';

export const COUNT = 15000;
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const rod = (r, h, x = 0, y = 0, z = 0, top = r) => new THREE.CylinderGeometry(top, r, h, 20).translate(x, y, z);
const tube = (points, r, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed), 90, r, 10, closed);
const ring = (r, thick, x = 0, y = 0, z = 0) => new THREE.TorusGeometry(r, thick, 10, 80).translate(x, y, z);
const slab = (shape, depth, bevel = .08) => new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, -depth / 2 + bevel);

// Pick random spots on the surfaces. Bigger triangles get more spots. A third go on the edges, which makes the shape easy to recognise.
function fill(solids, { edges = .34, moving = [] } = {}) {
  const at = new Float32Array(COUNT * 3), facing = new Float32Array(COUNT * 3), lift = new Float32Array(COUNT), faces = [], sides = []; let area = 0, length = 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), p = new THREE.Vector3();
  solids.forEach(solid => {
    const g = solid.index ? solid.toNonIndexed() : solid, v = g.attributes.position, up = moving.includes(solid) ? 1 : 0;
    for (let i = 0; i < v.count; i += 3) { a.fromBufferAttribute(v, i); b.fromBufferAttribute(v, i + 1); c.fromBufferAttribute(v, i + 2); n.copy(b).sub(a).cross(p.copy(c).sub(a)); area += n.length(); faces.push([area, a.toArray(), b.toArray(), c.toArray(), n.normalize().toArray(), up]); }
    const e = new THREE.EdgesGeometry(solid, 35).attributes.position;
    for (let i = 0; i < e.count; i += 2) { a.fromBufferAttribute(e, i); b.fromBufferAttribute(e, i + 1); length += a.distanceTo(b); sides.push([length, a.toArray(), b.toArray(), up]); }
  });
  const pick = (list, amount) => { let low = 0, high = list.length - 1; while (low < high) { const half = (low + high) >> 1; if (list[half][0] < amount) low = half + 1; else high = half; } return list[low]; };
  for (let i = 0; i < COUNT; i++) {
    if (sides.length && Math.random() < edges) { const [, s, e, up] = pick(sides, Math.random() * length), t = Math.random(); for (let k = 0; k < 3; k++) at[i * 3 + k] = s[k] + (e[k] - s[k]) * t; lift[i] = up; continue; }
    const [, A, B, C, N, up] = pick(faces, Math.random() * area); let u = Math.random(), w = Math.random(); if (u + w > 1) { u = 1 - u; w = 1 - w; }
    for (let k = 0; k < 3; k++) { at[i * 3 + k] = A[k] + (B[k] - A[k]) * u + (C[k] - A[k]) * w; facing[i * 3 + k] = N[k]; } lift[i] = up;
  }
  return { at, facing, lift };
}
const turned = (solids, x, y = 0, z = 0) => solids.map(s => s.rotateX(x).rotateY(y).rotateZ(z));

const recipes = {
  lock() {
    const body = new THREE.Shape(), hole = new THREE.Path(), r = .45, w = 1.95, t = .55, b = -2.55;
    body.moveTo(-w + r, b); body.lineTo(w - r, b); body.quadraticCurveTo(w, b, w, b + r); body.lineTo(w, t - r); body.quadraticCurveTo(w, t, w - r, t); body.lineTo(-w + r, t); body.quadraticCurveTo(-w, t, -w, t - r); body.lineTo(-w, b + r); body.quadraticCurveTo(-w, b, -w + r, b);
    hole.moveTo(-.17, -1.75); hole.lineTo(-.17, -1.03); hole.absarc(0, -.72, .38, -2.05, -1.09, true); hole.lineTo(.17, -1.75); hole.lineTo(-.17, -1.75); body.holes.push(hole);
    const bow = tube([[-1.2, .5, 0], [-1.2, 1.3, 0], [-1.08, 2, 0], [-.6, 2.62, 0], [0, 2.82, 0], [.6, 2.62, 0], [1.08, 2, 0], [1.2, 1.3, 0], [1.2, .5, 0]], .3);
    return fill([slab(body, 1.5), bow], { moving: [bow], edges: .3 });
  },
  chip() {
    const solids = [box(3.3, .3, 3.3), box(1.7, .3, 1.7, 0, .3, 0)];
    for (let i = 0; i < 6; i++) { const at = (i - 2.5) * .54; for (const s of [-1, 1]) { solids.push(box(.95, .1, .2, s * 2.15, 0, at), box(.2, .1, .95, at, 0, s * 2.15)); if (i > 0 && i < 5) solids.push(box(.7, .03, .06, s * 1.22, .17, at * .8), box(.06, .03, .7, at * .8, .17, s * 1.22)); } }
    return fill(turned(solids, 1.12, .2, .32), { edges: .42 });
  },
  rocket() {
    const line = [[0, 3], [.28, 2.6], [.62, 1.9], [.86, 1], [.92, 0], [.8, -1], [.58, -1.6]].map(p => new THREE.Vector2(...p)), solids = [new THREE.LatheGeometry(line, 28), rod(.62, .5, 0, -1.85, 0, .4), ring(.36, .09, 0, .85, .86), ring(.92, .05).rotateX(Math.PI / 2).translate(0, .05, 0), ring(.8, .05).rotateX(Math.PI / 2).translate(0, -1, 0)];
    for (let i = 0; i < 3; i++) { const fin = new THREE.Shape(); fin.moveTo(.75, -.4); fin.lineTo(1.75, -1.6); fin.lineTo(1.75, -2.5); fin.lineTo(.6, -1.6); solids.push(slab(fin, .16, .03).rotateY(i * Math.PI * 2 / 3 + .5)); }
    for (let i = 0; i < 9; i++) solids.push(new THREE.ConeGeometry(.09 + Math.random() * .12, .7 + Math.random() * .8, 6).rotateX(Math.PI).translate((Math.random() - .5) * .7, -2.6 - Math.random() * .4, (Math.random() - .5) * .7));
    return fill(turned(solids, .1, 0, -.5), { edges: .22 });
  },
  globe() {
    const solids = [new THREE.SphereGeometry(1.95, 40, 24)]; for (let i = -3; i <= 3; i++) { const y = i * .52; solids.push(ring(Math.sqrt(1.98 ** 2 - y * y), .03).rotateX(Math.PI / 2).translate(0, y, 0)); } for (let i = 0; i < 6; i++) solids.push(ring(1.98, .03).rotateY(i * Math.PI / 6));
    solids.push(ring(2.75, .035).rotateX(1.25).rotateZ(.45), ring(2.6, .035).rotateX(1.8).rotateZ(-.7)); for (const [x, y, z] of [[2.45, 1.05, .5], [-2.1, 1.5, .4], [1.5, -1.9, 1]]) solids.push(box(.34, .34, .34, x, y, z));
    return fill(turned(solids, .3, 0, .2), { edges: .12 });
  },
  dna() {
    const one = [], two = [], solids = []; for (let i = 0; i <= 40; i++) { const t = i / 40, y = (t - .5) * 6, turn = t * Math.PI * 3.4; one.push([Math.cos(turn) * 1.15, y, Math.sin(turn) * 1.15]); two.push([-Math.cos(turn) * 1.15, y, -Math.sin(turn) * 1.15]); if (i % 2 && i < 40) solids.push(rod(.065, 2.2).rotateZ(Math.PI / 2).rotateY(-turn).translate(0, y, 0)); }
    return fill(turned([...solids, tube(one, .2), tube(two, .2)], .1, 0, -.35), { edges: .06 });
  },
  eye() {
    const lid = s => { const line = []; for (let i = 0; i <= 14; i++) { const t = i / 14; line.push([(t - .5) * 6, s * Math.sin(t * Math.PI) ** .8 * 1.65, Math.sin(t * Math.PI) * .7]); } return tube(line, .1); };
    const solids = [lid(1), lid(-1), ring(1.28, .09, 0, 0, .75), ring(.55, .07, 0, 0, .95), new THREE.SphereGeometry(.42, 20, 14).translate(0, 0, .85)];
    for (let i = 0; i < 44; i++) { const turn = i / 44 * Math.PI * 2, from = .66, to = 1.02 + (i % 3) * .08, mid = (from + to) / 2; solids.push(box(to - from, .045, .045, mid, 0, .87).rotateZ(turn)); }
    for (let i = 0; i < 9; i++) { const t = .14 + i * .09, x = (t - .5) * 6, y = Math.sin(t * Math.PI) ** .8 * 1.65; solids.push(rod(.045, .55, 0, .42, 0).rotateZ(-(t - .5) * 1.5).translate(x, y, .5)); }
    return fill(solids, { edges: .3 });
  },
  city() {
    const solids = [box(5.2, .08, 4.6, 0, -2.3, 0)], tall = [[1.5, 2.6, 1.9, 1.1], [2.9, 4.9, 3.6, 1.8], [1.2, 2.2, 3, 1]];
    tall.forEach((line, z) => line.forEach((h, x) => { const w = .82, at = [(x - 1.5) * 1.28, (z - 1) * 1.45]; solids.push(box(w, h, w, at[0], -2.26 + h / 2, at[1])); for (let y = .45; y < h - .2; y += .45) solids.push(box(w + .02, .03, w + .02, at[0], -2.26 + y, at[1])); }));
    solids.push(rod(.03, .9, -.64, 3.05, 0));
    return fill(turned(solids.map(s => s.rotateY(.55)), .3), { edges: .6 });
  },
  key() {
    const head = new THREE.Shape(), hole = new THREE.Path(); head.absarc(0, 0, 1.15, 0, Math.PI * 2); hole.absarc(0, .3, .5, 0, Math.PI * 2); head.holes.push(hole);
    return fill(turned([slab(head, .5).translate(0, 1.85, 0), box(.52, 3.5, .4, 0, -1, 0), box(.75, .34, .34, .6, -2.5, 0), box(.5, .34, .34, .48, -1.92, 0), box(.75, .34, .34, .6, -1.34, 0), rod(.42, .22, 0, .62, 0)], 0, -.35, -.55), { edges: .34 });
  },
  fingerprint() {      // rings that wobble, cut into a fingertip shape, with a few gaps
    const at = new Float32Array(COUNT * 3), facing = new Float32Array(COUNT * 3), lift = new Float32Array(COUNT); let i = 0;
    while (i < COUNT) {
      const line = Math.floor(Math.sqrt(Math.random()) * 19) + .4, turn = Math.random() * Math.PI * 2, r = line * .185 + .13 * Math.sin(turn * 2 + line * .5) + .06 * Math.sin(turn * 5 - line);
      const x = r * .8 * Math.cos(turn), y = r * 1.08 * Math.sin(turn) + .35, edge = (x / 2.05) ** 2 + (y / 2.85) ** 2; if (edge > 1 || Math.sin(turn * 9 + line * 4.7) > .955) continue;
      at.set([x + (Math.random() - .5) * .055, y + (Math.random() - .5) * .055, .9 * Math.sqrt(1 - edge) - .4], i * 3); facing[i * 3 + 2] = 1; i++;
    }
    return { at, facing, lift };
  },
};
const ready = {};
export const shapeNames = Object.keys(recipes);
export const getShape = name => ready[name] ??= (recipes[name] ?? recipes.chip)();
