// Materials for the house. Surfaces come from surfaces.js: colour, normal and roughness maps, all made by code.
// No image files are used. A plain, cheaper copy of each material is kept for slow phones.
import * as THREE from 'three';
import { surface, normalFrom, dataTexture } from './surfaces.js';
import { lampGlowMaterial } from './wallGlow.js';
import { coveFadeMaterial } from './coveGlow.js';
import { trayGlowMaterial } from './ceiling.js';

export const quality = { scale: 1 };   // texture size factor, set before the house is built

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const draw = {
  // Geometric lattice used on railings, the loft doors and the grilles. White is solid, black is cut away.
  lattice(g, w, h) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    const s = w / 2;
    g.fillStyle = '#000';
    const poly = (cx, cy, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](cx + x * s, cy + y * s)); g.fill(); };
    for (let i = -1; i < 3; i++) for (let j = -1; j < 5; j++) {
      const cx = i * s + s / 2, cy = j * s + s / 2;
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2, c = Math.cos(a), n = Math.sin(a), R = ([x, y]) => [x * c - y * n, x * n + y * c];
        poly(cx, cy, [[0.08, 0.05], [0.4, 0.17], [0.4, -0.17], [0.08, -0.05]].map(R));
        poly(cx, cy, [[0.2, 0.24], [0.33, 0.21], [0.37, 0.34], [0.24, 0.37]].map(R));
      }
    }
  },
  net(g, w, h) {
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(235,235,230,.55)'; g.lineWidth = 1.2;
    for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo((i * w) / 8, 0); g.lineTo((i * w) / 8 + w, h); g.moveTo((i * w) / 8, 0); g.lineTo((i * w) / 8 - w, h); g.stroke(); }
  },
};

function glowTexture(kind) {
  const t = canvasTexture(128, 128, (g, w, h) => {
    if (kind === 'round') {
      const a = g.createRadialGradient(64, 64, 2, 64, 64, 63);
      a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(0.25, 'rgba(255,255,255,.55)'); a.addColorStop(0.6, 'rgba(255,255,255,.15)'); a.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = a; g.fillRect(0, 0, w, h);
    } else {
      // Four strips in one image: used for cove light, which fades away from the hidden strip.
      const a = g.createLinearGradient(0, h, 0, 0);
      a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(0.18, 'rgba(255,255,255,.7)'); a.addColorStop(0.55, 'rgba(255,255,255,.22)'); a.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = a; g.fillRect(0, 0, w, h);
    }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// size: metres covered by one repeat [u, v]. s: recipe, px: map size, relief: strength of the normal map.
const defs = {
  wall: { s: 'plaster', px: [256, 256], size: [0.9, 0.9], relief: 0.15, vc: true },
  tile: { s: 'tile', px: [768, 512], size: [1.8, 1.2], relief: 1, color: '#fdf8f0' },
  marble: { s: 'marble', px: [768, 384], size: [1.67, 0.83], relief: 1, alongY: true },
  // Kitchen marble. The pattern starts at the counter, 0.86 m up, so one repeat is that high.
  marbleWall: { s: 'marbleWall', px: [1024, 368], size: [2.4, 0.86], relief: 0.5 },
  marbleHob: { s: 'marbleHob', px: [1024, 368], size: [2.4, 0.86], relief: 0.5 },
  marbleSink: { s: 'marbleSink', px: [1488, 368], size: [3.5, 0.86], relief: 0.5 },
  // Work area, low end wall: starts at the counter, 0.79 m up. The width makes the pattern start in the corner.
  marbleWorkEnd: { s: 'marbleWorkEnd', px: [256, 320], size: [0.63125, 0.79], relief: 0.5 },
  marbleWorkSink: { s: 'marbleWorkSink', px: [1096, 336], size: [2.57, 0.79], relief: 0.5 },   // work area: starts at its counter, 0.79 m up
  wetFloor: { s: 'wetFloor', px: [256, 256], size: [1, 1], relief: 1.4 },
  goldMarble: { s: 'goldMarble', px: [256, 256], size: [0.4, 0.4], relief: 0.5 },
  bathMarble: { s: 'bathMarble', px: [512, 256], size: [1.2, 0.6], relief: 1 },
  greyWall: { s: 'greyWall', px: [512, 256], size: [1.2, 0.6], relief: 0.8 },
  brownWall: { s: 'brownWall', px: [512, 256], size: [1.2, 0.6], relief: 0.8 },
  greyTile: { s: 'greyTile', px: [512, 256], size: [1.2, 0.6], relief: 0.8 },
  darkTile: { s: 'darkTile', px: [256, 256], size: [0.6, 0.6], relief: 1 },
  plankTile: { s: 'plankTile', px: [384, 576], size: [0.8, 1.2], relief: 1.1 },
  workPlank: { s: 'workPlank', px: [576, 768], size: [1.2, 2.4], relief: 0.9 },
  wood: { s: 'cabinet', px: [384, 576], size: [0.6, 0.97], relief: 0.7, color: '#bd9b78', mirror: true },
  woodH: { s: 'cabinet', px: [384, 576], size: [0.97, 0.6], relief: 0.7, color: '#b89470', mirror: true, turn: true },
  darkwood: { s: 'cabinet', px: [384, 576], size: [0.6, 0.97], relief: 0.7, color: '#86694f', mirror: true },
  walnut: { s: 'walnut', px: [384, 576], size: [0.7, 1.3], relief: 0.6, mirror: true },
  walnutH: { s: 'walnut', px: [384, 576], size: [1.3, 0.7], relief: 0.6, mirror: true, turn: true },
  honey: { s: 'honey', px: [256, 512], size: [0.5, 1.0], relief: 0.6, mirror: true },
  goldTeak: { s: 'goldTeak', px: [384, 768], size: [0.6, 1.2], relief: 0.6, vc: true },
  teakFrame: { s: 'goldTeak', px: [384, 768], size: [0.6, 1.2], relief: 0.6, vc: true, color: '#a58d68' },
  chrome2: { color: '#d9d9d6', rough: 0.16, metal: 0.9 },
  loftTeak: { s: 'honey', px: [256, 512], size: [0.5, 1.0], relief: 0.6, mirror: true, color: '#a19f82' },
  teakDoor: { s: 'honey', px: [256, 512], size: [0.5, 1.0], relief: 0.6, mirror: true, color: '#e2d08a' },
  slatWood: { s: 'slatWood', px: [256, 256], size: [0.9, 0.5], relief: 0.5, mirror: true, turn: true, color: '#c4baa4' },
  doorFrame: { s: 'slatWood', px: [256, 256], size: [0.5, 0.9], relief: 0.5, mirror: true, color: '#a59882' },
  doorDark: { color: '#2a2320', rough: 0.55 }, satin: { color: '#bdb8ad', rough: 0.3, metal: 0.8 },
  slats: { s: 'slats', px: [512, 512], size: [0.525, 1.3], relief: 1.2 },
  teak: { s: 'teak', px: [256, 576], size: [0.4, 1.1], relief: 0.8, mirror: true },
  woodCeiling: { s: 'woodCeiling', px: [384, 640], size: [0.6, 1.6], relief: 0.9 },
  granite: { s: 'granite', px: [512, 384], size: [0.6, 0.45], relief: 0.9 },
  stoneEdge: { color: '#85898c', rough: 0.35 },
  cladding: { s: 'cladding', px: [640, 224], size: [1.6, 0.44], relief: 0.75 },
  paving: { s: 'paving', px: [576, 576], size: [1.6, 1.6], relief: 1.3 },
  grass: { s: 'grass', px: [256, 256], size: [2, 2], relief: 1.5 },
  stone: { s: 'stone', px: [512, 512], size: [1.4, 1.4], relief: 0.6 },
  white: { s: 'paint', px: [256, 256], size: [0.5, 0.5], relief: 0.15, color: '#f3f1ec' },
  black: { s: 'powder', px: [256, 256], size: [0.3, 0.3], relief: 0.25, color: '#202022', rough: 0.75 },
  blackMetal: { s: 'powder', px: [256, 256], size: [0.3, 0.3], relief: 0.4, color: '#292b30', metal: 0.35 },
  doorMetal: { s: 'powder', px: [256, 256], size: [0.3, 0.3], relief: 0.4, color: '#43464d', metal: 0.3 },
  stairBlack: { color: '#1b1918', rough: 0.85 }, knob: { color: '#7d4a2c', rough: 0.35, metal: 0.3 },   // painted side of stairs 2, bronze cupboard knobs
  steel: { s: 'brushed', px: [256, 256], size: [0.3, 0.3], relief: 0.5, color: '#c4c7ca', metal: 0.9 },
  gold: { s: 'laminate', px: [256, 256], size: [0.8, 0.8], relief: 0.5, color: '#a98039', metal: 0.25 },
  green: { s: 'plaster', px: [256, 256], size: [0.9, 0.9], relief: 0.35, color: '#4f5342' },
  taupe: { s: 'plaster', px: [256, 256], size: [0.9, 0.9], relief: 0.35, color: '#a69588' },
  olive: { s: 'plaster', px: [256, 256], size: [0.9, 0.9], relief: 0.35, color: '#736e56' },
  ceramic: { color: '#f6f6f4', rough: 0.08 },
  fanSatin: { color: '#ffffff', rough: 0.42, vc: true }, fanGloss: { color: '#ffffff', rough: 0.12, vc: true },
  leaf: { color: '#5d7d3c', rough: 0.7 }, trunk: { color: '#8a7a66', rough: 0.9 }, bush: { color: '#4f6d38', rough: 0.9 },
  glass: { color: '#dfeaf0', opacity: 0.32, rough: 0.05 }, mirror: { color: '#dfe5e5', rough: 0.03, metal: 1 },
  frosted: { s: 'frosted', px: [256, 256], size: [0.4, 0.4], color: '#f8faf8', basic: true, glow: 1.15 },
  coveWarm: { color: '#ffcf7d', basic: true, glow: 1.5 }, coveCool: { color: '#e6f0ff', basic: true, glow: 1.5 },
  amber: { color: '#ffb23e', basic: true, glow: 2.2 }, lampWarm: { color: '#ffe2ae', basic: true, glow: 4 }, lampCool: { color: '#f1f7ff', basic: true, glow: 4 },
  tubeCool: { color: '#f3f8ff', basic: true, glow: 3, vc: true }, tubeWarm: { color: '#ffe9c4', basic: true, glow: 3, vc: true },
};

const cache = new Map(), plainCopies = new Map();
export const alongY = (name) => !!defs[name]?.alongY;
export const textureSize = (name) => defs[name]?.size || [1, 1];

function place(t, d) {
  if (!d.mirror && !d.turn) return t;
  const c = t.clone(); if (d.mirror) c.wrapS = c.wrapT = THREE.MirroredRepeatWrapping; if (d.turn) c.rotation = Math.PI / 2; c.needsUpdate = true; return c;
}

export function material(name) {
  if (cache.has(name)) return cache.get(name);
  let m;
  if (name === 'glowHalo') {
    // Halo around a ceiling lamp. Phones draw straight to the screen, where the same light would look twice as strong.
    m = material('glowRound').clone(); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n if (linearToOutputTexel(vec4(0.5)).r > 0.6) gl_FragColor.rgb *= 0.42;'); };
  } else if (name === 'glowRound' || name === 'glowStrip') {
    m = new THREE.MeshBasicMaterial({ map: glowTexture(name === 'glowRound' ? 'round' : 'strip'), vertexColors: true, transparent: true, depthWrite: false, blending: name === 'glowRound' ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide, forceSinglePass: true });
  } else if (name === 'glowLamp') {
    m = lampGlowMaterial();
  } else if (name === 'glowTray') {
    m = trayGlowMaterial();
  } else if (name === 'glowCove') {
    m = coveFadeMaterial();
  } else if (name === 'shade') {
    m = new THREE.MeshStandardMaterial({ colorWrite: false, depthWrite: false });   // cannot be seen, only stops the sun
  } else if (name === 'net') {
    m = new THREE.MeshBasicMaterial({ map: canvasTexture(128, 128, draw.net), transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
  } else if (name === 'lattice' || name === 'latticeBlack') {
    const a = canvasTexture(256, 256, draw.lattice); a.colorSpace = THREE.NoColorSpace;
    const o = { color: '#1f2124', alphaMap: a, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5 };
    if (name === 'lattice') { const w = surface('teak', 256, 576, { relief: 0.8, scale: quality.scale }); Object.assign(o, { color: '#ffffff', map: w.map, roughnessMap: w.roughnessMap, roughness: 1 }); }
    m = new THREE.MeshStandardMaterial(o);
  } else {
    const d = defs[name] || (console.warn(`unknown material "${name}"`), defs.white), o = { color: d.color || '#ffffff' };
    if (d.s) {
      const t = surface(d.s, d.px[0], d.px[1], { relief: d.relief, scale: quality.scale }); o.map = place(t.map, d);
      if (!d.basic) { o.normalMap = place(t.normalMap, d); o.roughnessMap = place(t.roughnessMap, d); }
    }
    if (!d.basic) { o.roughness = d.rough ?? (d.s ? 1 : 0.6); o.metalness = d.metal || 0; }
    if (d.vc) o.vertexColors = true;
    if (d.opacity) { o.transparent = true; o.opacity = d.opacity; o.depthWrite = false; }
    if (d.glow) o.color = new THREE.Color(o.color).multiplyScalar(d.glow);   // brighter than white, so lamps bloom
    m = d.basic ? new THREE.MeshBasicMaterial(o) : new THREE.MeshStandardMaterial(o);
  }
  m.name = name;
  cache.set(name, m);
  return m;
}

// Detailed models bring their own grain drawings. Give those a matching normal and roughness map.
export function withRelief(m) {
  if (m.name === 'teak' && !m.userData.toned) { m.userData.toned = true; m.color.setRGB(0.92, 1.2, 1.0); }
  const img = m.map?.image;
  if (!m.isMeshStandardMaterial || m.normalMap || !img?.getContext || quality.scale < 1) return m;
  const W = img.width, H = img.height, d = img.getContext('2d').getImageData(0, 0, W, H).data, h = new Float32Array(W * H), rough = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, p = y * W + x, l = (d[i] * 0.4 + d[i + 1] * 0.45 + d[i + 2] * 0.15) / 255; h[p] = l; rough[p * 4] = rough[p * 4 + 2] = rough[p * 4 + 3] = 255; rough[p * 4 + 1] = Math.min(255, 235 - l * 90); }
  const same = (t) => { t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; t.repeat.copy(m.map.repeat); return t; };
  m.normalMap = same(dataTexture(normalFrom(h, W, H, 1.1), W, H)); m.roughnessMap = same(dataTexture(rough, W, H)); m.needsUpdate = true;
  return m;
}

// Cheap copy without relief, shine or reflections, for phones that cannot keep up.
// Shine for metal without reflections: a small painted ball with bright top, dark horizon band and a soft floor
let ball;
const metalBall = () => (ball ??= (() => {
  const t = canvasTexture(128, 128, (g, w, h) => {
    const a = g.createLinearGradient(0, 0, 0, h); [[0, '#f6f7f6'], [0.35, '#e0e0dc'], [0.55, '#cbcac6'], [0.72, '#aeada8'], [0.82, '#64625e'], [0.9, '#a39d92'], [1, '#938d81']].forEach(([k, c]) => a.addColorStop(k, c)); g.fillStyle = a; g.fillRect(0, 0, w, h);
    const s = g.createRadialGradient(44, 34, 1, 44, 34, 30); s.addColorStop(0, 'rgba(255,255,255,1)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
})());

export function plain(m) {
  if (!m.isMeshStandardMaterial || m.name === 'shade') return m;
  if (!plainCopies.has(m) && m.metalness >= 0.6 && !m.transparent) plainCopies.set(m, new THREE.MeshMatcapMaterial({ name: m.name, color: m.color, matcap: metalBall(), map: m.map, side: m.side }));
  if (!plainCopies.has(m)) {
    const l = new THREE.MeshLambertMaterial({ name: m.name, color: m.color, map: m.map, alphaMap: m.alphaMap, alphaTest: m.alphaTest, transparent: m.transparent, opacity: m.opacity, side: m.side, vertexColors: m.vertexColors, depthWrite: m.depthWrite });
    l.emissive.copy(m.emissive); l.emissiveIntensity = m.emissiveIntensity; l.emissiveMap = m.emissiveMap; plainCopies.set(m, l);
  }
  return plainCopies.get(m);
}
