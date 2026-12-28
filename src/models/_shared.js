// Shared helpers for the house item models: geometry merging, procedural textures and shared materials.
// Every model is drawn in convenient "build units" taken from its photo, then scaled by finish().
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from '../engine/surfaces.js';

// ---------------------------------------------------------------- geometry

/** Collects geometries per material and merges them, so a model costs one draw call per material. */
export class Kit {
  constructor() {
    this.parts = new Map();
    this.lit = [];
  }

  add(material, geometry, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], m = null } = {}) {
    const matrix = m || new THREE.Matrix4().compose(
      new THREE.Vector3(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      new THREE.Vector3(...s),
    );
    geometry.applyMatrix4(matrix);
    if (!geometry.index) {
      geometry.setIndex([...Array(geometry.attributes.position.count).keys()]);
    }
    for (const name of Object.keys(geometry.attributes)) {
      if (!['position', 'normal', 'uv'].includes(name)) geometry.deleteAttribute(name);
    }
    geometry.clearGroups();
    if (!this.parts.has(material)) this.parts.set(material, []);
    this.parts.get(material).push(geometry);
    return this;
  }

  /** Adds a part that glows. `pair` is { off, on }: two shared materials that setOn() swaps. */
  addLit(pair, geometry, transform) {
    this.add(pair.off, geometry, transform);
    if (!this.lit.includes(pair)) this.lit.push(pair);
    return this;
  }

  build(group = new THREE.Group()) {
    const litMeshes = [];
    for (const [material, list] of this.parts) {
      const merged = list.length === 1 ? list[0] : mergeGeometries(list);
      if (list.length > 1) list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(merged, material);
      const pair = this.lit.find((x) => x.off === material);
      if (pair) litMeshes.push({ mesh, pair });
      if (material.transparent) mesh.renderOrder = 1;
      group.add(mesh);
    }
    group.userData.litMeshes = litMeshes;
    return group;
  }
}

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rTop, rBottom, h, seg = 12, open = false) =>
  new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open);
export const ball = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h);
export const lathe = (pts, seg = 24) =>
  new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

/** Smooth bent rod through 3D points. */
export function rod(points, radius, segments = 20, radial = 5) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  return new THREE.TubeGeometry(curve, segments, radius, radial, false);
}

export function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/** Extrudes a shape from z=0 to z=depth with no bevel. Curved edges are shaded smooth, corners stay sharp. */
export const slab = (shape, depth, curveSegments = 6) =>
  toCreasedNormals(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments }), 0.6);

/** Flat closed shape from [x, y] points. */
export const poly = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));

/** Turns the wood grain by 90 degrees by swapping the texture axes. */
export function turnGrain(geometry) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
  return geometry;
}

// ---------------------------------------------------------------- textures

/** Small seeded random generator, so textures look the same on every visit. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cache = new Map();
/** Builds a shared resource once and returns the same one afterwards. */
export function once(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}

export function canvasTexture(key, w, h, draw, { repeat = null, srgb = true } = {}) {
  return once(`tex:${key}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    const texture = new THREE.CanvasTexture(canvas);
    if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    if (repeat) {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(...repeat);
    }
    return texture;
  });
}

/** Vertical streaks over a base colour. Used for wood grain and for brushed bronze paint. */
function streaks(key, base, colours, count, seed, wave = 6) {
  return canvasTexture(key, 256, 512, (c, w, h) => {
    const rnd = seeded(seed);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      c.strokeStyle = colours[Math.floor(rnd() * colours.length)];
      c.globalAlpha = 0.08 + rnd() * 0.3;
      c.lineWidth = 0.6 + rnd() * 3;
      const x = rnd() * w;
      const y0 = rnd() * h * 0.8 - h * 0.2;
      const len = h * (0.3 + rnd() * 0.9);
      const bend = (rnd() - 0.5) * wave;
      c.beginPath();
      c.moveTo(x, y0);
      c.bezierCurveTo(x + bend, y0 + len * 0.3, x - bend, y0 + len * 0.6, x + bend * 0.5, y0 + len);
      c.stroke();
    }
    c.globalAlpha = 1;
  }, { repeat: [1, 1] });
}

// ---------------------------------------------------------------- materials

const std = (key, options) => once(`mat:${key}`, () => new THREE.MeshStandardMaterial({ name: key, ...options() }));

export const mats = {
  bronze: () => std('bronze', () => ({
    map: streaks('bronze', '#87683a', ['#2a1d0f', '#46331a', '#c2a062', '#1f160c'], 420, 11, 3), roughness: 0.5, metalness: 0.35,
  })),
  gold: () => std('gold', () => ({ color: 0xb58a45, emissive: 0x2c1d08, roughness: 0.2, metalness: 0.9, side: THREE.DoubleSide })),
  darkGold: () => std('darkGold', () => ({ color: 0x8c6426, roughness: 0.3, metalness: 0.65 })),
  copper: () => std('copper', () => ({ color: 0xc98a62, roughness: 0.25, metalness: 0.75 })),
  steel: () => std('steel', () => ({ color: 0xa09a8d, roughness: 0.28, metalness: 0.8 })),
  black: () => std('black', () => ({ color: 0x1f2022, roughness: 0.5, metalness: 0.2 })),
  iron: () => std('iron', () => ({ color: 0x1c1b1b, roughness: 0.6, metalness: 0.3 })),
  walnut: () => std('walnut', () => {
    const t = surface('walnut', 384, 576, { relief: 0.6 }), same = (m) => { const c = m.clone(); c.wrapS = c.wrapT = THREE.MirroredRepeatWrapping; c.needsUpdate = true; return c; };
    return { map: same(t.map), normalMap: same(t.normalMap), roughnessMap: same(t.roughnessMap), roughness: 1 };
  }),
  teak: () => std('teak', () => ({
    map: streaks('teak', '#90522a', ['#5a2c14', '#6f3a1b', '#a8683a', '#4b2410'], 240, 31, 12), roughness: 0.5,
  })),
  burntWood: () => std('burntWood', () => ({
    map: streaks('burntWood', '#93622f', ['#3a210f', '#4f2e15', '#b98450', '#2a1508'], 380, 47, 26), roughness: 0.6,
  })),
  palewood: () => std('palewood', () => ({
    map: streaks('palewood', '#d9b48c', ['#c39a6e', '#e8cba6', '#b98f63'], 90, 53, 6), roughness: 0.6,
  })),
  white: () => std('white', () => ({ color: 0xe9e5dd, roughness: 0.6 })),
  handrail: () => std('handrail', () => ({
    map: streaks('handrail', '#76563a', ['#513722', '#644527', '#94714c', '#42301f'], 200, 61, 10), roughness: 0.5,
  })),
  innerBoard: () => std('innerBoard', () => ({ color: 0xa3a6a6, roughness: 0.8 })),
  greyBoard: () => std('greyBoard', () => ({ color: 0xc4c6c6, roughness: 0.75 })),
  stone: () => std('stone', () => ({ color: 0xb9ad98, roughness: 0.4 })),
  mirror: () => std('mirror', () => ({ color: 0xc9d2d4, roughness: 0.05, metalness: 0.95 })),
  // Wash counter of the dining room
  goldVeins: () => std('goldVeins', () => { const t = surface('goldVeins', 768, 640, { relief: 0.15 }); return { map: t.map, roughnessMap: t.roughnessMap, roughness: 1 }; }),
  washPlank: () => std('washPlank', () => { const t = surface('plankTile', 384, 576, { relief: 1.1 }); return { map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, normalScale: new THREE.Vector2(0.7, 0.7), color: 0x928279 }; }),
  washGranite: () => std('washGranite', () => { const t = surface('granite', 512, 384, { relief: 0.9 }); return { map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 0.55, normalScale: new THREE.Vector2(0.25, 0.25), color: 0xb4b4ba }; }),
  washKnob: () => std('washKnob', () => ({ color: 0x7d5334, roughness: 0.5 })),
  washChrome: () => std('washChrome', () => ({ color: 0xc6cacd, roughness: 0.1, metalness: 0.95 })),
  // Bathroom fittings
  chrome: () => std('chrome', () => ({ color: 0x8e9498, roughness: 0.13, metalness: 0.95 })),
  sanitary: () => std('sanitary', () => ({ color: 0xf0efea, roughness: 0.12 })),
  hose: () => std('hose', () => ({ color: 0x83888b, roughness: 0.4, metalness: 0.7 })),
  dish: () => std('dish', () => ({ color: 0xc3cacd, roughness: 0.15, metalness: 0.25 })),
  grille: () => std('grille', () => ({ color: 0xa9a59d, roughness: 0.7 })),
  daylight: () => once('mat:daylight', () => new THREE.MeshBasicMaterial({ name: 'daylight', color: 0xfff6e6 })),
  showerFace: () => std('showerFace', () => ({
    map: canvasTexture('showerFace', 128, 128, (c, w, h) => {
      c.fillStyle = '#6b6966'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f3e3c';
      for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) { c.beginPath(); c.arc(w * (0.07 + i * 0.0717), h * (0.07 + j * 0.0717), 1.1, 0, Math.PI * 2); c.fill(); }
    }), roughness: 0.3, metalness: 0.6,
  })),
};

/** Makes the { off, on } material pair used by Kit.addLit. */
export function litPair(key, off, on) {
  return once(`lit:${key}`, () => {
    const Off = off.basic ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial;
    const { basic, ...rest } = off;
    const a = new Off({ name: `${key}-off`, ...rest });
    const b = a.clone();
    b.name = `${key}-on`;
    b.setValues(on);
    return { off: a, on: b };
  });
}

/** Soft light on the wall behind a fitting. One additive quad instead of a real light. */
export function wallGlow(key, colour, w, h, draw, { p = [0, 0, 1], opacity = 0.7 } = {}) {
  const texture = canvasTexture(`glow:${key}`, 128, 128, draw);
  const material = once(`mat:glow:${key}`, () => new THREE.MeshBasicMaterial({
    map: texture, color: colour, transparent: true, opacity, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.position.set(...p);
  mesh.name = 'wall-glow';
  mesh.raycast = () => {};
  return mesh;
}

export function radialGlow(c, w, h) {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = '#000';
  c.fillRect(0, 0, w, h);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

// ---------------------------------------------------------------- finishing

const defaults = { scale: 'unit', on: undefined, glow: true, pointLight: false };

/**
 * Scales a model and returns the object the house builder places.
 *   scale: 'unit'   -> the longest side is 1
 *   scale: 'metres' -> estimated real size (meta.metresPerBuildUnit)
 *   scale: number   -> the longest side is that many metres
 * The returned object's origin is the mounting point; +Y is up and +Z points out of the wall.
 */
export function finish(meta, model, options = {}, extra = {}) {
  const o = { ...defaults, ...options };
  model.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(model, true).getSize(new THREE.Vector3());
  const longest = Math.max(size.x, size.y, size.z);
  const k = o.scale === 'metres' ? meta.metresPerBuildUnit : (o.scale === 'unit' ? 1 : o.scale) / longest;

  const object = new THREE.Group();
  object.name = meta.id;
  model.scale.setScalar(k);
  object.add(model);

  const result = { object, meta, size: size.multiplyScalar(k), ...(extra.api || {}) };

  if (meta.kind === 'light') {
    const glow = o.glow && extra.glow ? extra.glow() : null;
    if (glow) model.add(glow);
    let light = null;
    if (o.pointLight && extra.light) {
      light = new THREE.PointLight(extra.light.colour, 0, 4, 2);
      light.position.set(...extra.light.p);
      model.add(light);
    }
    const lit = [];
    model.traverse((n) => { if (n.userData.litMeshes) lit.push(...n.userData.litMeshes); });
    result.isOn = false;
    result.setOn = (on) => {
      result.isOn = Boolean(on);
      for (const { mesh, pair } of lit) mesh.material = on ? pair.on : pair.off;
      if (glow) glow.visible = result.isOn;
      if (light) light.intensity = on ? extra.light.intensity : 0;
    };
    result.setOn(o.on ?? meta.defaultOn);
  }

  object.updateMatrixWorld(true);

  // Geometry belongs to this instance. Materials and textures are shared, so they are left alone.
  result.dispose = () => object.traverse((n) => n.geometry?.dispose());
  return result;
}

export function countTriangles(object) {
  let n = 0;
  object.traverse((m) => {
    if (m.isMesh) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
  });
  return n;
}
