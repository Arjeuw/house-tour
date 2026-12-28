// Light hidden on the edge of a lower ceiling panel that throws a golden fade into the recess beside it, matched to
// hall1 kichen area (8) and (9). The strip starts at one wall and stops part of the way, so the light also fades along it.
import * as THREE from 'three';
import { rgb } from './geometry.js';

const W = 128, H = 128, clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// Lower half of the picture: the strong gold close to the strip. Upper half: the wide pale warmth. Alpha only, no hard end.
export function coveFadeMaterial() {
  const px = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const wide = j >= H / 2, v = ((j % (H / 2)) + 0.5) / (H / 2), u = i / (W - 1), k = (j * W + i) * 4;
    const along = wide ? 0.25 + 0.75 * (1 - smooth(0.5, 1, u)) : 1 - smooth(0.6, 0.84, u + v * 0.05), across = (wide ? Math.exp(-v * 1.5) * 0.4 : Math.exp(-v * v * 5.5) * 0.92) * (1 - smooth(0.6, 1, v));
    px[k] = px[k + 1] = px[k + 2] = 255; px[k + 3] = Math.round(along * across * 255);
  }
  const map = new THREE.DataTexture(px, W, H); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  return new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
}

const HALF = [0.006, 0.494];

// v.pts: the panel edge from the lit end to the dark end. v.to: direction into the recess. v.low and v.z: underside of the
// panel and of the recess. v.reach: width of the recess up to the wall. v.over: how far the light runs down that wall.
export function edgeCove(B, v, Z) {
  const GOLD = rgb('#ffa916', 1.18), PALE = rgb('#ffdc94', 1.05), [a, b] = v.pts, [ox, oy] = v.to, e = 0.0025, top = Z + v.z - 0.004;
  const P = (q, d, z) => [q[0] + ox * d, q[1] + oy * d, z];
  const fade = (p, q, r, s, wide, c, part = 1) => { const n = wide ? 0.5 : 0, m = n + HALF[0] + (HALF[1] - HALF[0]) * part, uv = [[0, n + HALF[0]], [1, n + HALF[0]], [1, m], [0, m]]; B.quad('glowCove', p, q, r, s, { uv, colors: [c, c, c, c] }); };
  // Recess ceiling: pale warmth right across, gold beside the panel. Then the edge of the panel, brightest at the top.
  fade(P(a, 0, top), P(b, 0, top), P(b, v.reach, top), P(a, v.reach, top), true, PALE);
  fade(P(a, 0, top - 0.0015), P(b, 0, top - 0.0015), P(b, v.reach * 0.62, top - 0.0015), P(a, v.reach * 0.62, top - 0.0015), false, GOLD);
  fade(P(a, e, Z + v.z), P(b, e, Z + v.z), P(b, e, Z + v.low), P(a, e, Z + v.low), false, GOLD, 0.55);
  // The thin warm line where the recess meets the wall over the shelf
  if (v.over) { const d = v.reach - 0.004; fade(P(a, d, top), P(b, d, top), P(b, d, top - v.over), P(a, d, top - v.over), true, rgb('#f3cb86')); }
}
