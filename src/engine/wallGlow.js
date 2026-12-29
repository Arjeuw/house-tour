// Light that wall lamps throw on the wall behind them, matched to room1 (5) and (8), room2 (2), room3 (6) and stairs2 (2).
// One small drawing holds the shapes. It brightens the wall colour that is already there instead of adding a white spot,
// so green stays green, and it looks the same with and without the colour pipeline of the higher quality levels.
import * as THREE from 'three';
import { rgb } from './geometry.js';

const S = 128, clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// Each shape covers w x h metres. `up` is how far it reaches above the lamp. at(x, y): metres sideways and upwards from the lamp.
const SHAPES = {
  // Bar with a strip that shines down: a line of light 0.3 m long, 0.087 m off the wall
  bar: { col: 0, row: 0, w: 1.0, h: 0.66, up: 0.05, at: (x, y) => {
    const d = 0.087, down = 0.028 - y; if (down <= 0) return 0;
    let e = 0; for (let i = 0; i < 9; i++) { const q = x - (i / 8 - 0.5) * 0.3, r2 = q * q + down * down + d * d; e += (down * d) / (r2 * r2); }
    return e * smooth(0, 0.03, down);
  } },
  // Lamp that shines up and down through clear loops, with a brass box in the middle that keeps the sides darker
  loops: { col: 1, row: 0, w: 1.1, h: 1.3, up: 0.65, at: (x, y) => {
    const d = 0.085, e = [0.085, -0.085].reduce((s, c) => { const r2 = x * x + (y - c) ** 2 + d * d; return s + d / r2 ** 1.35; }, 0);
    const a = Math.atan2(Math.abs(y), Math.abs(x)), rays = 1 + 0.1 * Math.sin(a * 34) * smooth(0.9, 1.3, a) * smooth(0.12, 0.25, Math.abs(y));
    return e * (0.3 + 0.7 * smooth(0.05, 0.75, a)) * rays;
  } },
  // Ceiling downlight close to a wall: a fan that is brightest right under the ceiling
  fan: { col: 0, row: 1, w: 1.3, h: 1.1, up: 0, at: (x, y) => {
    const down = 0.02 - y, wide = 0.16 + down * 0.42; return down <= 0 ? 0 : Math.exp(-((x / wide) ** 2)) * Math.exp(-down * 3.2) * smooth(0, 0.03, down);
  } },
};

export function lampGlowMaterial() {
  const px = new Uint8Array(S * S * 16);
  for (const f of Object.values(SHAPES)) {
    const v = new Float32Array(S * S); let top = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / (S - 1), t = j / (S - 1), edge = smooth(0, 0.22, Math.min(u, 1 - u)) * smooth(0, 0.22, f.up ? Math.min(t, f === SHAPES.bar ? 1 : 1 - t) : t);
      const q = f.at((u - 0.5) * f.w, f.up - (1 - t) * f.h) * edge; v[j * S + i] = q; if (q > top) top = q;
    }
    // Stored as a square root, so the long faint end stays free of bands
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = ((f.row * S + j) * S * 2 + f.col * S + i) * 4; px[k] = px[k + 1] = px[k + 2] = Math.round(Math.sqrt(v[j * S + i] / top) * 255); px[k + 3] = 255; }
  }
  const map = new THREE.DataTexture(px, S * 2, S * 2); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const m = new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true,
    blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  // Result on screen: wall x (1 + light). Straight to the screen the wall is already in display values, so the factor is converted.
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'float lampV = texture2D(map, vMapUv).r; diffuseColor.rgb *= lampV * lampV;')
      .replace('#include <colorspace_fragment>', 'if (linearToOutputTexel(vec4(0.5)).r > 0.6) gl_FragColor.rgb = pow(1.0 + gl_FragColor.rgb, vec3(0.45)) - 1.0;');
  };
  return m;
}

// A lamp shows strongly on a dark wall and only gently on a pale one, as in the photos. full: strength on the green wall.
export function lampStrength(hit, full) {
  const c = hit.w && (hit.side > 0 ? hit.w.left : hit.w.right), [r, g, b] = rgb(typeof c === 'string' ? c : '#c8d0b0'), light = 0.21 * r + 0.72 * g + 0.07 * b;
  return full * Math.min(1.1, Math.max(0.44, 0.23 / light));
}

// hit: the wall behind the lamp. z: height of the lamp. colour and k: how much brighter the wall gets at the brightest point.
export function lampGlow(B, shape, hit, roomAt, z, colour, k) {
  const { f, side, t } = hit, g = SHAPES[shape], L = f.L, room = roomAt(...f.at(hit.s, side * (t / 2 + 0.1)));
  // Spread past a wall joint only while it is still the same room
  const reach = (from, dir, most) => { let d = 0; while (d < most && room && roomAt(...f.at(from + dir * (d + 0.06), side * (t / 2 + 0.1))) === room) d += 0.05; return Math.min(d, most); };
  const a0 = hit.s - g.w / 2, b0 = hit.s + g.w / 2, s0 = a0 >= 0 ? a0 : -reach(0, -1, -a0), s1 = b0 <= L ? b0 : L + reach(L, 1, b0 - L); if (s1 <= s0) return;
  const o = side * (t / 2 + 0.012), z1 = z + g.up, z0 = z1 - g.h, e = 0.5 / (S * 2), U = (s) => g.col / 2 + e + ((s - a0) / g.w) * (0.5 - 2 * e), v0 = g.row / 2 + e, v1 = g.row / 2 + 0.5 - e, c = rgb(colour, k);
  B.quad('glowLamp', [...f.at(s0, o), z0], [...f.at(s1, o), z0], [...f.at(s1, o), z1], [...f.at(s0, o), z1], { uv: [[U(s0), v0], [U(s1), v0], [U(s1), v1], [U(s0), v1]], colors: [c, c, c, c] });
}
