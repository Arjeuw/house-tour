// Turns one floor's data (see LAYOUT.md) into merged meshes, colliders and walkable surfaces.
import * as THREE from 'three';
import { tubeLight } from './tube.js';
import { ceilingFan } from './fan.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Batch, rgb } from './geometry.js';
import { withRelief, textureSize } from './materials.js';
import { plate } from './plates.js';
import { lampGlow, lampStrength } from './wallGlow.js';
import { openings, roundLamp, tray } from './ceiling.js';
import { edgeCove } from './coveGlow.js';
import { panelDoor, lever } from './door.js';
import { carvedDoors } from './loft.js';
import { carvedScreen } from './screen.js';
import { wallNiche, panelBox } from './niche.js';
import { mainDoor } from './mainDoor.js';
import { railing, newel } from './railing.js';
import { threshold } from './threshold.js';
import { stairs2 } from './stairs2.js';

export const inPoly = (x, y, p) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i], [d, e] = p[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
};
const area = (p) => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;

// Outline pushed outwards by d
const grow = (p, d) => p.map((q, i) => {
  const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], sg = Math.sign(area(p)), u = (m, n) => { const L = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1; return [((n[1] - m[1]) / L) * sg, (-(n[0] - m[0]) / L) * sg]; };
  const n1 = u(a, q), n2 = u(q, b), k = d / Math.max(0.3, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [q[0] + (n1[0] + n2[0]) * k, q[1] + (n1[1] + n2[1]) * k];
});

const WARM = '#ffc766', COOL = '#dcebff', CEIL = '#efebe4';
const tone = (t) => (t === 'cool' ? COOL : t === 'amber' ? '#ff9d0a' : WARM);
const PANES = { white2: 2, white3: 3, wood1: 1, wood3: 3, wood4: 4, bath: 2, slit: 1 };

// Merge every placed model into one mesh per material.
function mergeModels(objects) {
  const by = new Map();
  for (const o of objects) {
    o.updateMatrixWorld(true);
    o.traverse((m) => {
      if (!m.isMesh || !m.visible) return;
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
      const n = g.attributes.position.count, mat = withRelief(m.material);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      if (mat.vertexColors && !g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      if (!mat.vertexColors) g.deleteAttribute('color');
      g.applyMatrix4(m.matrixWorld);
      if (m.matrixWorld.determinant() < 0) { const p = g.attributes; for (const k of Object.keys(p)) { const a = p[k], z = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < z; j++) { const t = a.array[(i + 1) * z + j]; a.array[(i + 1) * z + j] = a.array[(i + 2) * z + j]; a.array[(i + 2) * z + j] = t; } } }
      if (!by.has(mat)) by.set(mat, []); by.get(mat).push(g);
    });
  }
  return [...by].map(([mat, gs]) => { const mesh = new THREE.Mesh(mergeGeometries(gs), mat); mesh.matrixAutoUpdate = false; mesh.renderOrder = mat.transparent ? 2 : 0; mesh.name = mat.name; return mesh; });
}

export function buildFloor(data, models = {}) {
  const B = new Batch(), Z = data.z, group = new THREE.Group();
  group.name = data.id;
  const colliders = [], surfaces = [], fans = [], placed = [], detailed = [], doors = [], detailedDoors = [];
  const rooms = data.rooms || [], walls = data.walls || [];
  const voids = data.voids || [];
  const overlaps = (v, p) => cells(p, [v]).total !== cells(p, []).total;
  function cells(poly, holes) {
    const ux = [...new Set(poly.concat(...holes).map((q) => q[0]))].sort((a, b) => a - b), uy = [...new Set(poly.concat(...holes).map((q) => q[1]))].sort((a, b) => a - b), out = []; out.total = 0;
    for (let i = 0; i < ux.length - 1; i++) for (let j = 0; j < uy.length - 1; j++) {
      const cx = (ux[i] + ux[i + 1]) / 2, cy = (uy[j] + uy[j + 1]) / 2;
      if (!inPoly(cx, cy, poly) || holes.some((h) => inPoly(cx, cy, h))) continue;
      out.push([[ux[i], uy[j]], [ux[i + 1], uy[j]], [ux[i + 1], uy[j + 1]], [ux[i], uy[j + 1]]]); out.total += Math.round((ux[i + 1] - ux[i]) * (uy[j + 1] - uy[j]) * 1e4);
    }
    return out;
  }
  // Cut edge of the slab around each stairwell
  for (const v of voids) v.forEach((q, i) => { const n = v[(i + 1) % v.length], cw = area(v) > 0, [a, b] = cw ? [n, q] : [q, n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = (b[1] - a[1]) / L, oy = -(b[0] - a[0]) / L; if (rooms.some((r) => inPoly((a[0] + b[0]) / 2 - ox * 0.06, (a[1] + b[1]) / 2 - oy * 0.06, r.poly))) B.upright('wall', a, b, Z - 0.25, Z - 0.001, { colors: Array(4).fill(rgb('#e4dfd4')) }); });
  const roomAt = (x, y) => rooms.find((r) => inPoly(x, y, r.poly));

  // ---------- rooms: floor, ceiling ----------
  for (const r of rooms) {
    const zr = Z + (r.z || 0);
    if (data.outdoor) r.outdoor = true;
    const off = r.tileOffset || data.tileOffset || [0, 0], cut = voids.length && r.poly.concat(...voids).length && voids.some((v) => overlaps(v, r.poly));
    // Rooms around a stairwell are laid as rectangles that skip the opening.
    if (r.floor) (cut ? cells(r.poly, voids) : [r.poly]).forEach((q) => B.flat(r.floor, q, zr, true, undefined, off));
    // A slightly larger layer just underneath closes hairline gaps along walls and thresholds
    if (r.floor && !cut) B.flat(r.floor, grow(r.poly, 0.09), zr - 0.003, true, undefined, off);
    surfaces.push({ poly: r.poly, z: zr, room: r, floor: data.id, not: cut ? voids : null });
    if (r.ceiling) {
      if (r.ceilingStyle === 'wood') B.flat('woodCeiling', r.poly, Z + r.ceiling, false);
      else if (r.ceilingStyle !== 'open') B.flat('wall', r.poly, Z + r.ceiling, false, rgb(r.ceilingColor || CEIL), [0, 0], openings(data, r.poly, r.ceiling));
    }
  }
  for (const c of data.ceilings || []) {
    const z = Z + c.z, col = rgb(c.color || CEIL);
    if (c.mat && c.mat !== 'white') B.flat(c.mat, c.poly, z, false); else B.flat('wall', c.poly, z, false, col, [0, 0], openings(data, c.poly, c.z));
    const up = c.top ? Z + c.top : 0;
    if (up) c.poly.forEach((q, i) => { const n = c.poly[(i + 1) % c.poly.length]; const cw = area(c.poly) > 0; const [a, b] = cw ? [q, n] : [n, q]; B.upright('wall', a, b, z, up, { colors: Array(4).fill(rgb(c.color || CEIL, 0.93)) }); });
  }
  // Single painted faces that slope or have uneven sides. pts: four [x, y, z] corners, counter-clockwise from the side that shows.
  for (const q of data.faces || []) B.quad('wall', ...q.pts.map(([x, y, z]) => [x, y, Z + z]), { colors: Array(4).fill(rgb(q.color || CEIL)) });

  // ---------- walls ----------
  const wallFrame = (w) => {
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), dx = (w.b[0] - w.a[0]) / L, dy = (w.b[1] - w.a[1]) / L;
    return { L, dx, dy, nx: dy, ny: -dx, at: (s, o = 0) => [w.a[0] + dx * s + dy * o, w.a[1] + dy * s - dx * o] };
  };

  // Outside walls close the gap up to the next floor. The ceiling hides this from inside.
  const outer = (w) => { if (w.z0) return false; const f = wallFrame(w), o = (w.t || 0.15) / 2 + 0.12; return [0.3, 0.5, 0.7].some((k) => !roomAt(...f.at(f.L * k, o)) !== !roomAt(...f.at(f.L * k, -o))); };
  // Only a wall that carries on beside a stairwell overlaps the wall above, to close the seam. Elsewhere it would poke through the floor.
  const besideStairwell = (w) => { const f = wallFrame(w), o = (w.t || 0.15) / 2 + 0.08; return [0.1, 0.3, 0.5, 0.7, 0.9].some((k) => [o, -o].some((d) => { const q = f.at(f.L * k, d); return (data.openAbove || []).some((v) => inPoly(q[0], q[1], v)); })); };
  for (const w of walls) {
    const f = wallFrame(w), t = w.t || 0.15, zb = Z + (w.z0 || 0), h = (w.h == null || w.h === data.ceiling) ? (outer(w) ? (data.storey || data.ceiling) + (besideStairwell(w) ? 0.004 : 0) : data.ceiling) : w.h, zt = zb + h;
    const cl = w.left || '#e4dfd6', cr = w.right || '#e4dfd6';
    const ops = [...(w.openings || [])].filter((o) => o.w > 0).sort((a, b) => a.at - b.at);

    // Slightly darker near floor and ceiling. The shade depends on the height only, so pieces side by side show no seam.
    const shaded = (z0, z1, kind, col, draw) => {
      const goesDown = kind & 1, open = kind & 2 || zt - Z < data.ceiling - 0.1, reaches = Math.abs(z1 - zt) < 0.02 && !open, rows = [z0];
      if (z0 - Z < 0.02 && z1 - z0 > 0.45) rows.push(z0 + 0.35);
      if (reaches && z1 - z0 > 0.8) rows.push(z1 - 0.4);
      rows.push(z1);
      const shade = (z) => (Math.abs(z - Z) < 0.02 ? (goesDown ? 1 : 0.8) : reaches && zt - z < 0.4 ? 1 - 0.13 * (1 - (zt - z) / 0.4) : 1);
      for (let i = 0; i < rows.length - 1; i++) { const a = rgb(col, shade(rows[i])), b = rgb(col, shade(rows[i + 1])); draw(rows[i], rows[i + 1], [a, a, b, b]); }
    };
    // Free ends of this wall, and the sides of open passages in it. They get a full face with its own skirting.
    const SK = 0.012, corners = [], turns = (s, dir, side) => corners.some((c) => c.dir === dir && Math.abs(c.s - s) < 1e-4 && c.sides.includes(side));
    const insideOther = ([x, y]) => walls.some((o) => { if (o === w || Z + (o.z0 || 0) > zb + 0.01 || Z + (o.z0 || 0) + (o.h ?? data.ceiling) < zt - 0.3) return false; const g = wallFrame(o), px = x - o.a[0], py = y - o.a[1], u = px * g.dx + py * g.dy, v = Math.abs(px * g.nx + py * g.ny); return u > -0.001 && u < g.L + 0.001 && v < (o.t || 0.15) / 2 - 0.001; });
    const cornerAt = (s, dir, room) => { const c = { s, dir, room, sides: [1, -1].filter((sd) => !insideOther(f.at(s - dir * 0.03, sd * (t / 2 + 0.03)))) }; corners.push(c); return c; };
    const endFace = (c, z0, z1, col) => {
      const { s, dir, room } = c, at = (k, out = 0) => f.at(s + dir * out, dir * k), q = f.at(s + dir * 0.08), hit = (l) => (l || []).some((v) => inPoly(q[0], q[1], v));
      shaded(z0, z1, (hit(voids) ? 1 : 0) + (hit(data.openAbove) ? 2 : 0), col, (za, zc, colors) => B.upright('wall', at(t / 2), at(-t / 2), za, zc, { colors }));
      if (!room || hit(voids)) return;
      const base = Z + (room.z || 0), d = room.dado || (room.floor && !room.outdoor ? { mat: room.floor, h: 0.1 } : null);
      if (room.wallTile && z0 < base + room.wallTile.h) B.upright(room.wallTile.mat, at(t / 2, SK / 2), at(-t / 2, SK / 2), Math.max(z0, base), Math.min(z1, base + room.wallTile.h));
      if (d && z0 <= base + 0.01 && z1 > base + d.h) {
        const l = t / 2 + (c.sides.includes(dir) ? SK : 0), r = -t / 2 - (c.sides.includes(-dir) ? SK : 0);
        B.upright(d.mat, at(l, SK), at(r, SK), base, base + d.h); B.flat(d.mat, [at(l), at(r), at(r, SK), at(l, SK)], base + d.h, true);
      }
    };

    // One painted face, split where the room behind it changes.
    const stairwell = (s, side) => { const q = f.at(s, side * (t / 2 + 0.08)), hit = (l) => (l || []).some((v) => inPoly(q[0], q[1], v)); return (hit(voids) ? 1 : 0) + (hit(data.openAbove) ? 2 : 0); };
    const face = (s0, s1, z0, z1, side, whole) => {
      if (s1 - s0 < 0.004 || z1 - z0 < 0.004) return;
      if (!whole && (voids.length || data.openAbove?.length)) {
        // Split where a stairwell starts, so the shading there runs on to the next floor.
        const n = Math.max(1, Math.ceil((s1 - s0) / 0.05)), at = (i) => s0 + ((s1 - s0) * i) / n;
        let from = 0, kind = stairwell(at(0.5), side);
        for (let i = 1; i <= n; i++) { const k = i < n ? stairwell(at(i + 0.5), side) : -1; if (k !== kind) { face(at(from), at(i), z0, z1, side, true); from = i; kind = k; } }
        return;
      }
      const o = (side * t) / 2, col = side > 0 ? cl : cr, mat = side > 0 ? w.leftMat : w.rightMat;
      const P = (s, off = o) => f.at(s, off);
      const put = (m, a, b, za, zc, off, opt) => (side > 0 ? B.upright(m, P(a, off), P(b, off), za, zc, opt) : B.upright(m, P(b, off), P(a, off), za, zc, opt));
      if (mat) put(mat, s0, s1, z0, z1, o);
      else {
        shaded(z0, z1, stairwell((s0 + s1) / 2, side), col, (za, zc, colors) => put('wall', s0, s1, za, zc, o, { colors }));
      }
      // skirting and wall tiles, by room
      const n = Math.max(1, Math.ceil((s1 - s0) / 0.02));
      let start = s0, cur = null, first = true;
      const flush = (end) => {
        if (!cur || end - start < 0.03) return;
        const off = o + side * 0.006, base = Z + (cur.z || 0);
        if (cur.wallTile && z0 < base + cur.wallTile.h) put(cur.wallTile.mat, start, end, Math.max(z0, base), Math.min(z1, base + cur.wallTile.h), off);
        const d = cur.dado || (cur.floor && !cur.outdoor ? { mat: cur.floor, h: 0.1 } : null);
        if (d && z0 <= base + 0.01 && z1 > base + d.h) {
          // Around a free corner the skirting runs on to meet the piece on the wall end. Its top edge closes the gap to the wall.
          const e0 = start - (turns(start, -1, side) ? SK : 0), e1 = end + (turns(end, 1, side) ? SK : 0), edge = o + side * SK;
          // lie: the grain runs along walls that go up and down the page, cut from the tile at this distance from a joint. top: colour of the ledge.
          const [su, sv] = d.lie != null && Math.abs(f.dx) < 0.5 ? textureSize(d.mat) : [], uvAt = (s, z) => [(d.lie + z) / su, -P(s)[1] / sv], [ea, eb] = side > 0 ? [e0, e1] : [e1, e0];
          put(d.mat, e0, e1, base, base + d.h, edge, su ? { uv: [uvAt(eb, 0), uvAt(ea, 0), uvAt(ea, d.h), uvAt(eb, d.h)] } : undefined); B.flat(d.top ? 'wall' : d.mat, [P(e0), P(e1), P(e1, edge), P(e0, edge)], base + d.h, true, d.top ? rgb(d.top) : undefined);
        }
      };
      for (let i = 0; i < n; i++) {
        const s = s0 + ((i + 0.5) / n) * (s1 - s0), q = P(s, o + side * 0.08), rm = voids.some((v) => inPoly(q[0], q[1], v)) ? undefined : roomAt(q[0], q[1]);
        if (first || rm !== cur) { if (!first) flush(s0 + (i / n) * (s1 - s0)); start = s0 + (i / n) * (s1 - s0); cur = rm; first = false; }
      }
      flush(s1);
    };
    const reveal = rgb(w.reveal || (w.leftMat || w.rightMat ? '#e6e3dd' : cr), 0.95), rc = { colors: Array(4).fill(reveal) }, cap = { colors: Array(4).fill(rgb(w.leftMat || w.rightMat ? (w.leftMat ? cl : cr) : w.reveal || cr, 0.95)) };
    const across = (s, z0, z1, dir, rc_ = rc) => (dir > 0 ? B.upright('wall', f.at(s, t / 2), f.at(s, -t / 2), z0, z1, rc_) : B.upright('wall', f.at(s, -t / 2), f.at(s, t / 2), z0, z1, rc_));
    const level = (s0, s1, z, up) => {
      const a = [...f.at(s0, -t / 2), z], b = [...f.at(s1, -t / 2), z], c = [...f.at(s1, t / 2), z], d = [...f.at(s0, t / 2), z];
      up ? B.quad('wall', a, b, c, d, rc) : B.quad('wall', d, c, b, a, rc);
    };
    const solid = (s0, s1, z0, z1) => { face(s0, s1, z0, z1, 1); face(s0, s1, z0, z1, -1); if (s1 - s0 > 0.004 && z1 - z0 > 0.004) colliders.push({ a: f.at(s0), b: f.at(s1), t, z0, z1 }); };

    let s = 0;
    // A wall end takes the colour of the side that belongs to the space it faces.
    const capFor = (s, dir) => { const seen = roomAt(...f.at(s + dir * 0.12)); if (!seen) return cap; const at = (sd) => roomAt(...f.at(s - dir * 0.2, sd * (t / 2 + 0.08))) === seen; const l = at(1), r = at(-1); return l !== r ? { colors: Array(4).fill(rgb(l ? cl : cr, 0.95)) } : cap; };
    // An end that runs into another wall is hidden, so it is not drawn.
    const buried = (s) => { const [x, y] = f.at(s); return walls.some((o) => { if (o === w || (o.z0 || 0) > (w.z0 || 0) + 0.01) return false; const g = wallFrame(o), px = x - o.a[0], py = y - o.a[1], u = px * g.dx + py * g.dy, v = Math.abs(px * g.nx + py * g.ny); return Math.abs(g.dx * f.dx + g.dy * f.dy) < 0.5 && u > -0.01 && u < g.L + 0.01 && v < (o.t || 0.15) / 2 + 0.01 && Z + (o.z0 || 0) + (o.h ?? data.ceiling) >= zt - 0.3; }); };
    for (const [s, dir, own] of [[0, -1, w.endA], [f.L, 1, w.endB]]) {
      if (buried(s)) continue;
      const room = roomAt(...f.at(s + dir * 0.12)), free = room && !w.leftMat && !w.rightMat && [-0.4, 0, 0.4].every((k) => !insideOther(f.at(s + dir * 0.015, k * t)));
      if (!free) { across(s - dir * 0.003, zb, zt, dir, capFor(s, dir)); continue; }
      const sees = (sd) => roomAt(...f.at(s - dir * 0.2, sd * (t / 2 + 0.08))) === room, l = sees(1), r = sees(-1);
      endFace(cornerAt(s, dir, room), zb, zt, own || (l !== r ? (l ? cl : cr) : w.reveal || cr));
    }
    for (const o of ops) if (o.kind === 'gap' && (o.z0 || 0) < 0.02) for (const [s, dir] of [[Math.max(0, o.at), 1], [Math.min(f.L, o.at + o.w), -1]]) if (s > 0.01 && s < f.L - 0.01) cornerAt(s, dir, roomAt(...f.at(s + dir * 0.08)) || roomAt(...f.at(s, -t / 2 - 0.1)) || roomAt(...f.at(s, t / 2 + 0.1)));
    level(0, f.L, zt - 0.004, true); if (w.z0) level(0, f.L, zb, false);
    for (const o of ops) {
      const s0 = Math.max(0, o.at), s1 = Math.min(f.L, o.at + o.w), oz = Z + (o.z0 || 0), ot = Math.min(zt, oz + o.h);
      solid(s, s0, zb, zt);
      solid(s0, s1, zb, oz); solid(s0, s1, ot, zt);
      for (const [q, dir] of [[s0, 1], [s1, -1]]) if (q > 0.01 && q < f.L - 0.01) { const c = o.kind === 'gap' && corners.find((k) => k.dir === dir && Math.abs(k.s - q) < 1e-4); if (c) endFace(c, oz, ot, w.reveal || cr); else across(q, oz, ot, dir); }
      if (oz > zb + 0.01) level(s0, s1, oz, true);
      if (ot < zt - 0.01) level(s0, s1, ot, false);
      if (o.kind === 'window') { windowIn(w, f, t, o, s0, s1, oz, ot); colliders.push({ a: f.at(s0), b: f.at(s1), t, z0: oz, z1: ot }); }
      else if (o.kind === 'door') doorIn(f, t, o, s0, s1, oz, ot);
      if (o.kind === 'door' && oz <= Z + 0.25) threshold(B, f, t, o, s0, s1, oz, (sd) => roomAt(...f.at((s0 + s1) / 2, sd * (t / 2 + 0.1)))?.floor, data.tileOffset || [0, 0]);
      if (o.kind !== 'window' && oz <= Z + 0.25 && !(o.kind === 'door' && o.open === false)) {
        surfaces.push({ poly: [f.at(s0, t / 2 + 0.03), f.at(s1, t / 2 + 0.03), f.at(s1, -t / 2 - 0.03), f.at(s0, -t / 2 - 0.03)], z: oz, floor: data.id });
        const sill = o.sillMat || roomAt(...f.at((s0 + s1) / 2, -t / 2 - 0.1))?.floor || 'tile';
        if (o.kind !== 'door') B.flat(sill, [f.at(s0, t / 2), f.at(s1, t / 2), f.at(s1, -t / 2), f.at(s0, -t / 2)], oz + 0.002, true, undefined, data.tileOffset || [0, 0]);
      } else if (o.kind === 'door') colliders.push({ a: f.at(s0), b: f.at(s1), t: 0.06, z0: oz, z1: ot });
      s = s1;
    }
    solid(s, f.L, zb, zt);
  }

  function windowIn(w, f, t, o, s0, s1, z0, z1) {
    const style = o.style || 'white2', wood = style.startsWith('wood'), fr = style === 'slit' ? 'steel' : wood ? 'teak' : 'white';
    const n = PANES[style] || Math.max(1, Math.round((s1 - s0) / 0.5)), mid = (s0 + s1) / 2;
    // The room side gets the steel bars; the shutters sit nearer the outside.
    const inside = roomAt(...f.at(mid, -t / 2 - 0.15)) && !roomAt(...f.at(mid, -t / 2 - 0.15)).outdoor ? -1 : 1;
    const wanted = { white2: ['window1', { sashes: 2 }], white3: ['window1', { sashes: 3 }], wood1: ['window2', { sashes: 1 }], wood3: ['window2', { sashes: 3 }], bath: ['bathroomWindow', {}], wood4: ['kitchenWindow', {}, 0.035] }[style];
    if (wanted && models.item) {
      const m = models.item(wanted[0], wanted[1]); m.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(m), size = b.getSize(new THREE.Vector3()), q = f.at(mid, inside * (t / 2 - (wanted[2] ?? 0.055))), g = new THREE.Group();
      m.position.set(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0); g.add(m);
      g.scale.set((s1 - s0) / size.x, (z1 - z0) / size.y, 1); g.position.set(q[0], (z0 + z1) / 2, q[1]); g.rotation.y = Math.atan2(f.nx * inside, f.ny * inside);
      detailed.push(g); return;
    }
    const back = -inside * t * 0.22, p = (s, off) => f.at(s, off);
    const fw = style === 'slit' ? 0.01 : 0.05;
    const beam = (m, a, b, th, za, zc, off) => B.beam(m, p(a, off), p(b, off), th, za, zc);
    const outer = wood ? 'white' : fr;
    beam(outer, s0, s1, 0.07, z0, z0 + fw, back); beam(outer, s0, s1, 0.07, z1 - fw, z1, back);
    beam(outer, s0, s0 + fw, 0.07, z0, z1, back); beam(outer, s1 - fw, s1, 0.07, z0, z1, back);
    const pw = (s1 - s0 - fw) / n;
    for (let i = 0; i < n; i++) {
      const a = s0 + fw + i * pw, b = s0 + (i + 1) * pw;
      if (i) beam(outer, a - fw, a, 0.07, z0, z1, back);
      if (style !== 'slit') {
        const sw = Math.min(0.06, (b - a) * 0.18);
        beam(fr, a, a + sw, 0.035, z0 + fw, z1 - fw, back); beam(fr, b - sw, b, 0.035, z0 + fw, z1 - fw, back);
        beam(fr, a, b, 0.035, z0 + fw, z0 + fw + sw, back); beam(fr, a, b, 0.035, z1 - fw - sw, z1 - fw, back);
        if (z1 - z0 > 0.9) for (const k of [0.27, 0.5, 0.74]) beam(fr, a, b, 0.03, z0 + (z1 - z0) * k - 0.018, z0 + (z1 - z0) * k + 0.018, back);
      }
      const glass = wood ? 'glass' : 'frosted';
      B.upright(glass, p(a, back), p(b, back), z0 + fw, z1 - fw); B.upright(glass, p(b, back), p(a, back), z0 + fw, z1 - fw);
    }
    // The panes are frosted: they let daylight through, but no sharp patch of sun
    if (style === 'slit') beam('shade', s0, s1, 0.01, z0, z1, back);
    if (style !== 'slit') {
      const rows = Math.max(2, Math.round((z1 - z0) / 0.14)), off = inside * t * 0.2;
      for (let i = 1; i < rows; i++) { const z = z0 + ((z1 - z0) * i) / rows; beam('steel', s0, s1, 0.016, z - 0.008, z + 0.008, off); }
    }
  }

  function doorIn(f, t, o, s0, s1, z0, z1) {
    const st = o.style || 'white';
    if (st === 'teakDouble' && o.open !== false) { const d = mainDoor(B, f, t, o, s0, s1, z0, z1); d.leaves.forEach((q) => detailedDoors.push(q.group)); doors.push(d); return; }
    if (!['slat', 'bathGold', 'grilleMetal'].includes(st)) { const d = panelDoor(B, f, t, o, s0, s1, z0, z1); if (d) { d.leaves.forEach((q) => detailedDoors.push(q.group)); doors.push(d); } return; }
    const M = { slat: 'darkwood', bathGold: 'gold', grilleMetal: 'doorMetal' }[st];
    // The grille doors open to the outside and hang in a slim frame there, so the painted sides of the opening show in the room
    const grille = st === 'grilleMetal', F = st === 'slat' ? 'doorFrame' : M, fw = grille ? 0.035 : 0.05;
    const side = o.swing === 'left' ? 1 : -1, edge = (side * t) / 2, set = grille ? side * (t / 2 - 0.025) : 0, deep = grille ? 0.045 : t + 0.02;
    for (const [a, b] of [[s0, s0 + fw], [s1 - fw, s1]]) B.beam(F, f.at(a), f.at(b), deep, z0, z1, set);
    B.beam(F, f.at(s0), f.at(s1), deep, z1 - fw, z1, set);
    const leaf = (sh, dir, W) => {
      const ang = o.open === false ? 0 : ((o.angle ?? 86) * Math.PI) / 180, c = Math.cos(ang), n = Math.sin(ang);
      const P = (r, off = 0) => f.at(sh + dir * (r * c - off * n), edge + side * (r * n + off * c) - (o.open === false ? edge - set : 0));
      const th = 0.04, bm = (m, a, b, k, za, zc, off = 0) => B.beam(m, P(a, off), P(b, off), k, za, zc);
      const lo = z0 + 0.012, hi = z1 - fw - 0.004;
      if (st === 'grilleMetal') {
        // work area (1): square tubes around two sheets, narrow and wide bars in turn above, sliding bolt with its hasp, two hinges. off is negative towards the room
        const H = hi - lo, mid = lo + H * 0.58, low = lo + H * 0.296, e = 0.045, Q = (r, off, z) => [...P(r, -off), z];
        bm(M, 0, e, 0.032, lo, hi); bm(M, W - e, W, 0.032, lo, hi); bm(M, e, W - e, 0.004, lo, mid - 0.01, 0.004);
        for (const [a, b] of [[lo, lo + e], [low - 0.016, low + 0.016], [mid - 0.104, mid - 0.062], [mid - 0.038, mid], [hi - e, hi]]) bm(M, e, W - e, 0.027, a, b);
        for (let i = 1; i < 8; i++) { const c = e + (W - 2 * e) * (i * 0.1333 - 0.033), k = i % 2 ? 0.008 : 0.017; bm(M, c - k, c + k, i % 2 ? 0.014 : 0.024, mid, hi - e); }
        const z = mid + 0.006, X = (r, a, b, w) => bm('blackMetal', r - w, r + w, 0.02, z + a, z + b, -0.024);
        B.rod('blackMetal', Q(W + 0.022, 0.024, z), Q(W - 0.27, 0.024, z), 0.006, { n: 8 }); X(W + 0.014, -0.012, 0.012, 0.009); X(W - 0.035, -0.012, 0.012, 0.009); X(W - 0.185, -0.012, 0.012, 0.009); X(W - 0.265, -0.008, 0.008, 0.006);
        const hasp = [[0.135, 0.175, 0], [0.112, 0.158, -0.048], [0.092, 0.132, -0.08], [0.092, 0.132, -0.125], [0.104, 0.12, -0.14]];
        for (let i = 0; i < 4; i++) { const [a, b, c] = hasp[i], [a1, b1, c1] = hasp[i + 1], q = [Q(W - a, 0.026, z + c), Q(W - b, 0.026, z + c), Q(W - b1, 0.026, z + c1), Q(W - a1, 0.026, z + c1)]; B.quad('blackMetal', ...q); B.quad('blackMetal', ...q.reverse()); }
        for (const k of [0.115, 0.9]) B.rod(M, Q(0.002, 0.02, lo + H * k - 0.035), Q(0.002, 0.02, lo + H * k + 0.035), 0.008, { n: 8 });
        return;
      }
      if (st === 'slat') {
        // Horizontal boards standing proud of a dark core, a plain dark strip on the lock side, and a plain gold-brown back. See room1 (7) and Bathroom1 (2).
        const n = 25, p = (hi - lo) / n, x1 = W * 0.78;
        bm('doorDark', 0.002, W - 0.004, 0.022, lo, hi, -0.003); bm('gold', 0, W - 0.004, 0.012, lo, hi, 0.014); bm('doorDark', x1, W - 0.004, 0.006, lo, hi, -0.017); bm('doorFrame', W - 0.004, W, th, lo, hi);
        for (let i = 0; i < n; i++) bm('slatWood', 0, x1 - 0.004, 0.006, lo + i * p + (i ? 0.005 : 0), lo + (i + 1) * p - (i < n - 1 ? 0.005 : 0), -0.017);
      } else bm(M, 0, W, th, lo, hi);
      const hr = st === 'slat' ? W * 0.89 : W - 0.07, hz = lo + 1.0, Q = (r, off, z) => [...P(r, off), z];
      lever(B, P, hr, hz, th);
      if (st === 'slat') { const z = hz + 0.4, o = th / 2; bm('satin', hr - 0.03, hr + 0.03, 0.006, z - 0.018, z + 0.018, o + 0.003); B.rod('satin', Q(hr - 0.028, o + 0.014, z), Q(hr + 0.045, o + 0.014, z), 0.006, { n: 8 }); B.rod('satin', Q(hr - 0.01, o + 0.014, z), Q(hr - 0.01, o + 0.034, z), 0.005, { n: 8 }); }
    };
    const W = s1 - s0 - 2 * fw;
    if (o.hinge === 'b') leaf(s1 - fw, -1, W); else leaf(s0 + fw, 1, W);
  }

  const wallAt = (x, y, z, max = 0.35) => {
    let best = null;
    for (const w of walls) {
      const f = wallFrame(w), t = w.t || 0.15, px = x - w.a[0], py = y - w.a[1], s = px * f.dx + py * f.dy, o = px * f.nx + py * f.ny, gap = Math.abs(o) - t / 2;
      if (s < -0.05 || s > f.L + 0.05 || gap > max || gap < -0.12 || z < Z + (w.z0 || 0) - 0.05 || z > Z + (w.z0 || 0) + (w.h ?? data.ceiling) + 0.1) continue;
      if (!best || gap < best.gap) best = { w, f, s, gap, side: Math.sign(o) || 1, t };
    }
    return best;
  };

  // ---------- fitted furniture and other boxes ----------
  for (const b of data.boxes || []) {
    const c = b.color ? rgb(b.color) : null;
    if (b.round) {
      // Rounded bowl or drum: ellipse at the top, narrower at the bottom by `taper`.
      const n = 20, k = b.taper ?? 0.7, cx = b.x + b.w / 2, cy = b.y + b.d / 2, z0 = Z + b.z, z1 = z0 + b.h, e = b.square ?? 0.6;
      const at = (i, q, z) => { const a = (-i * 2 * Math.PI) / n, C = Math.cos(a), S = Math.sin(a); return [cx + Math.sign(C) * Math.abs(C) ** e * (b.w / 2) * q, cy + Math.sign(S) * Math.abs(S) ** e * (b.d / 2) * q, z]; };
      const m = c ? 'wall' : b.mat || 'white', o = c ? { colors: [c, c, c, c] } : {};
      for (let i = 0; i < n; i++) {
        B.quad(m, at(i, k, z0), at(i + 1, k, z0), at(i + 1, 1, z1), at(i, 1, z1), o);
        if (b.hollow) { B.quad(m, at(i, 1, z1), at(i + 1, 1, z1), at(i + 1, 0.86, z1), at(i, 0.86, z1), o); B.quad(m, at(i, 0.86, z1), at(i + 1, 0.86, z1), at(i + 1, 0.5, z0 + b.h * 0.25), at(i, 0.5, z0 + b.h * 0.25), o); }
      }
      B.flat(m, Array.from({ length: n }, (_, i) => at(i, b.hollow ? 0.5 : 1, 0).slice(0, 2)), b.hollow ? z0 + b.h * 0.25 : z1, true, c || undefined);
    } else B.box(c ? 'wall' : b.mat || 'white', b.x, b.y, Z + (b.z || 0), b.w, b.d, b.h, c ? { colors: c } : {});
    if (b.solid) colliders.push({ box: [b.x, b.y, b.x + b.w, b.y + b.d], z0: Z + (b.z || 0), z1: Z + (b.z || 0) + b.h });
  }
  for (const b of data.slabs || []) B.slab(b.color ? 'wall' : b.mat, b.outline.map(([x, z]) => [x, Z + z]), b.y, b.d, { turn: b.turn, colors: b.color ? rgb(b.color) : undefined });
  for (const [list, draw] of [[data.niches, wallNiche], [data.panelBoxes, panelBox]]) for (const q of list || []) draw(B, { ...q, at: [q.at[0], q.at[1], Z + q.at[2]] });
  for (const c of data.carved || []) carvedDoors(B, { ...c, at: [c.at[0], c.at[1], Z + c.at[2]] });
  for (const c of data.screens || []) carvedScreen(B, { ...c, at: [c.at[0], c.at[1], Z + c.at[2]] });
  // Round vent holes high on the walls: open and dark, or closed with a pale cap
  for (const v of data.vents || []) { const q = (d) => [v.at[0] + v.n[0] * d, v.at[1] + v.n[1] * d, Z + v.at[2]]; if (v.cap) B.rod('white', q(0), q(0.005), 0.027, { n: 18 }); else { B.rod('white', q(0), q(0.0012), 0.0275, { n: 18 }); B.rod('doorDark', q(0.0008), q(0.0018), 0.0245, { n: 18 }); } }
  // Switch and socket plates. They are only shown, not clickable, in this version.
  for (const q of data.plates || []) {
    const hit = wallAt(q.x, q.y, Z + q.z); if (!hit) continue;
    const { f, side, t } = hit;
    plate(B, [...f.at(hit.s, (side * t) / 2), Z + q.z], [f.nx * side, f.ny * side], q);
  }
  // Stairs 2 draws itself. Its entries in the stairs list, marked `own`, only give the walking surfaces and the plan.
  if (data.stairs2) {
    stairs2(B, Z, data.stairs2.wall, colliders);
    for (const s of data.stairs.filter((q) => q.own)) { const n = s.risers, ax = s.dir[1], z0 = Z + s.z0, at = ax === 'x' ? s.x : s.y; surfaces.push({ poly: s.poly || [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.d], [s.x, s.y + s.d]], floor: data.id, stair: true, ramp: n > 1 ? { ax, sg: s.dir[0] === '-' ? -1 : 1, o: at, run: ax === 'x' ? s.w : s.d, z0, h: s.rise * n, n } : null, z: z0 + s.rise * n }); }
  }
  const mirrors = [];
  for (const p of data.panels || []) {
    const mat = { lattice: 'lattice', grille: 'latticeBlack', net: 'net', mirror: 'mirror' }[p.kind] || p.mat || 'white';
    const L = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]), z0 = Z + (p.z0 || 0), z1 = z0 + p.h;
    const k = p.kind === 'net' ? 0.5 : p.repeat || Math.min(0.32, p.h, Math.max(L, 0.1)), nu = Math.max(1, Math.round(L / k)), nv = Math.max(1, Math.round(p.h / (k * 1)));
    const uv = [[nu / 1, 0], [0, 0], [0, nv], [nu, nv]];
    if (p.kind === 'mirror') { B.beam('mirror', p.a, p.b, 0.005, z0, z1); mirrors.push({ a: p.a, b: p.b, z0, z1 }); continue; }
    B.upright(mat, p.a, p.b, z0, z1, { uv });
    if (p.kind !== 'net' && p.frame !== false) {
      const m = p.frameMat || (p.kind === 'grille' ? 'blackMetal' : 'darkwood'), g = Math.min(0.045, p.h / 6), d = [(p.b[0] - p.a[0]) / L, (p.b[1] - p.a[1]) / L];
      B.beam(m, p.a, p.b, 0.03, z0, z0 + g); B.beam(m, p.a, p.b, 0.03, z1 - g, z1);
      B.beam(m, p.a, [p.a[0] + d[0] * g, p.a[1] + d[1] * g], 0.03, z0, z1); B.beam(m, [p.b[0] - d[0] * g, p.b[1] - d[1] * g], p.b, 0.03, z0, z1);
    }
    if (p.solid) colliders.push({ a: p.a, b: p.b, t: 0.06, z0, z1 });
  }

  // ---------- stairs ----------
  for (const s of (data.stairs || []).filter((q) => !q.own)) {
    const z0 = Z + (s.z0 || 0), n = s.risers, mat = s.mat || 'granite', riser = s.riserMat || (mat === 'granite' ? 'black' : mat), ax = s.dir?.[1] || 'x', sg = s.dir?.[0] === '-' ? -1 : 1;
    if (s.poly) {
      const top = z0 + s.rise, cw = area(s.poly) > 0;
      B.flat(mat, s.poly, top, true); B.flat('wall', s.poly, top - s.rise - 0.02, false, rgb(CEIL));
      s.poly.forEach((q, i) => { const r = s.poly[(i + 1) % s.poly.length], [a, b] = cw ? [q, r] : [r, q]; B.upright(riser, a, b, top - s.rise, top); });
      surfaces.push({ poly: s.poly, z: top, floor: data.id, stair: true }); continue;
    }
    const run = ax === 'x' ? s.w : s.d, step = run / n;
    for (let i = 0; i < n; i++) {
      const top = z0 + s.rise * (i + 1), at = sg > 0 ? i * step : run - (i + 1) * step, under = Math.max(z0 - 0.0, top - s.rise - ((s.wider && s.x + at < s.wider.to ? s.wider.under : null) ?? s.under ?? (n > 1 ? 0.13 : 0.12)));   // s.under: slab thickness below each step
      // s.wider: steps up to `to` reach further out on the lower side, past the wall that begins there.
      // wider.lip: how far their treads stand out over the side. wider.cap: thickness of the border piece on the end of that wall.
      const more = s.wider && s.x + at < s.wider.to ? s.wider.by : 0, whole = more && s.x + at + step <= s.wider.to + 0.01;
      const [x, y, w, d] = ax === 'x' ? [s.x + at, s.y - (whole ? more : 0), step, s.d + (whole ? more : 0)] : [s.x, s.y + at, s.w, step];
      // Riser in the stair finish, dark side band, white plaster underneath
      const front = ax === 'x' ? (sg > 0 ? 'l' : 'r') : sg > 0 ? 'u' : 'd', h = top - under - 0.0225, sides = ax === 'x' ? 'ud' : 'lr', back = { l: 'r', r: 'l', u: 'd', d: 'u' }[front];
      const only = (k) => [...'udlrtb'].filter((q) => !k.includes(q)).join('');
      B.box(riser, x, y, under, w, d, h, { skip: only(front) }); B.box(s.sideMat || 'black', x, y, under, w, d, h, { skip: only(sides) });
      B.box('wall', x, y, under, w, d, h, { skip: only('b' + back), colors: rgb('#e9e5dd') });
      // Stepped border on the walls beside the flight: 'a' is the side with the lower coordinate, 'b' the other. It stands a little
      // ahead of each riser, so the tread edge ends against it. skirtFrom: where the wall begins. skirtWrap: runs on around a corner.
      for (const sd of s.skirt || '') {
        const lead = 0.05, q = 0.014, lim = s.skirtFrom?.[sd], c0 = ax === 'x' ? x : y, c1 = c0 + step, last = i === n - 1, more = last ? s.skirtWrap?.[sd] || 0 : -lead;
        let lo = sg > 0 ? c0 - lead : c0 - more, up = sg > 0 ? c1 + more : c1 + lead;
        if (lim != null) { if (sg > 0) lo = Math.max(lo, lim); else up = Math.min(up, lim); }
        if (up - lo < 0.01) continue;
        const hi = s.skirtTrim === sd && last ? 0.1 : s.rise + 0.1, bm = s.skirtMat || 'black';
        if (ax === 'x') B.box(bm, lo, sd === 'a' ? s.y : s.y + s.d - q, top - s.rise, up - lo, q, hi, { skip: 'b' }); else B.box(bm, sd === 'a' ? x : x + w - q, lo, top - s.rise, q, up - lo, hi, { skip: 'b' });
      }
      const nose = 0.02, X = ax === 'x' ? x - (sg > 0 ? nose : 0) : x, Y = ax === 'y' ? y - (sg > 0 ? nose : 0) : y;
      const lip = more ? s.wider.lip || 0 : 0;
      // The step where the wall begins is cut around its corner
      if (more && !whole) { const cut = s.wider.to - x; B.box(riser, x, y - more, under, cut, more, h, { skip: only(front) }); B.box(s.sideMat || 'black', x, y - more, under, cut, more, h, { skip: only('u') }); B.box(mat, X, Y - more - lip, top - 0.022, cut + nose, more + lip, 0.022, { skip: 'd' });
        if (s.wider.cap) B.box('black', s.wider.to - s.wider.cap, y - more, top, s.wider.cap, more + 0.014, 0.1, { skip: 'br' }); }
      // head: outline of the stone of the last step, where it runs on into the floor above. arris: the pale polished line along each step edge
      const out = whole ? lip : 0, up = s.head && i === n - 1 ? 0.004 : 0, [tx, ty, tw, td] = up ? s.head : [X, Y - out, w + (ax === 'x' ? nose : 0), d + (ax === 'y' ? nose : 0) + out];
      B.box(mat, tx, ty, top - 0.022, tw, td, 0.022 + up);
      if (s.arris) { const e = 0.001, z = top + up - e, k = ax === 'x' ? (sg > 0 ? tx + e : tx + tw - e) : sg > 0 ? ty + e : ty + td - e, a = s.y - (more ? more + lip : 0); B.bar('stoneEdge', ax === 'x' ? [k, a, z] : [s.x, k, z], ax === 'x' ? [k, s.y + s.d, z] : [s.x + s.w, k, z], 0.0045); }
    }
    surfaces.push({ poly: [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.d], [s.x, s.y + s.d]], floor: data.id, stair: !s.room, room: rooms.find((r) => r.id === s.room),
      // A single step is a level platform. Only real flights are walked as a slope.
      ramp: n > 1 ? { ax, sg, o: ax === 'x' ? s.x : s.y, run, z0, h: s.rise * n, n } : null, z: z0 + s.rise * n });
  }

  // ---------- railings: black bars, lattice panels, wood top rail ----------
  for (const r of data.railings || []) {
    const H = (r.h || 0.95) + 0.025;
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i], b = r.pts[i + 1], za = Z + (a[2] || 0), zb = Z + (b[2] || 0); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.02) continue;
      railing(B, a, b, Z, { H, foot: r.foot, panels: r.panels, layout: r.layout, bar: r.barMat });
      colliders.push({ a: a.slice(0, 2), b: b.slice(0, 2), t: 0.05, z0: Math.min(za, zb), z1: Math.max(za, zb) + H });
    }
    if (r.posts !== false) for (const p of r.posts || [r.pts[0], r.pts[r.pts.length - 1]]) newel(B, p[0], p[1], Z + (p[2] || 0), r.postTop || H + 0.06, r.barMat, p[3]);
  }

  // ---------- lights ----------
  const glowFlat = (x, y, z, r, c, k, mat = 'glowRound') => { const q = rgb(c, k); B.quad(mat, [x - r, y + r, z], [x + r, y + r, z], [x + r, y - r, z], [x - r, y - r, z], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], colors: [q, q, q, q] }); };
  // Light only lands on a floor that is really there, not over a stairwell.
  const onFloor = (x, y, r) => !voids.some((v) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => inPoly(x + a, y + b, v)));
  const wallBy = wallAt;
  const wallGlow = (hit, z, w, h, c, k, top = Infinity) => {
    const L = hit.f.L, home = roomAt(...hit.f.at(hit.s, hit.side * (hit.t / 2 + 0.1)));
    // Spread past a wall joint only while it is still the same room.
    const reach = (from, dir, most) => { let d = 0; while (d < most && home && roomAt(...hit.f.at(from + dir * (d + 0.06), hit.side * (hit.t / 2 + 0.1))) === home) d += 0.05; return Math.min(d, most); };
    const a0 = hit.s - w / 2, b0 = hit.s + w / 2, s0 = a0 >= 0 ? a0 : -reach(0, -1, -a0), s1 = b0 <= L ? b0 : L + reach(L, 1, b0 - L), off = hit.side * (hit.t / 2 + 0.016), u = (s) => (s - (hit.s - w / 2)) / w, q = rgb(c, k);
    if (s1 <= s0) return;
    const a = [...hit.f.at(s0, off)], b = [...hit.f.at(s1, off)];
    const zt = Math.min(z + h / 2, top), v = (zt - z + h / 2) / h;   // top: keeps the light below a low ceiling
    B.quad('glowRound', [...a, z - h / 2], [...b, z - h / 2], [...b, zt], [...a, zt], { uv: [[u(s0), 0], [u(s1), 0], [u(s1), v], [u(s0), v]], colors: [q, q, q, q] });
  };

  for (const l of data.lights || []) {
    const z = Z + l.z, c = tone(l.tone), lamp = l.tone === 'cool' ? 'lampCool' : 'lampWarm', lit = l.on !== false;
    if (l.kind === 'downlight' || l.kind === 'spot') {
      const spot = l.kind === 'spot', r = l.r || (spot ? 0.033 : 0.062);
      roundLamp(B, { x: l.x, y: l.y, z, r, mat: lit ? lamp : 'white', spot });
      if (!lit) continue;
      // Halo on the ceiling: tight and bright, then wide and faint
      glowFlat(l.x, l.y, z - 0.008, r * 3.4, c, 0.42, 'glowHalo'); glowFlat(l.x, l.y, z - 0.0095, spot ? 0.2 : 0.34, c, spot ? 0.1 : 0.15, 'glowHalo');
      const hit = l.kind === 'downlight' && wallBy(l.x, l.y, z - 0.3, 0.6);
      if (hit) lampGlow(B, 'fan', hit, roomAt, z, l.tone === 'cool' ? '#dfecff' : '#ffdca4', l.k ?? lampStrength(hit, 2.7));
      const rm = roomAt(l.x, l.y);
      if (rm && onFloor(l.x, l.y, 0.7)) glowFlat(l.x, l.y, Z + (rm.z || 0) + 0.012, l.kind === 'spot' ? 0.6 : 0.95, c, 0.045);
    } else if (l.kind === 'tube' || l.kind === 'bar') {
      const len = l.len || (l.kind === 'bar' ? 0.4 : 1.15), hit = wallBy(l.x, l.y, z, 0.35);
      if (hit) {
        const f = hit.f, sd = hit.side, bar = l.kind === 'bar';
        tubeLight(B, { O: [...f.at(hit.s, sd * (hit.t / 2)), z], D: [f.dx, f.dy, 0], N: [f.nx * sd, f.ny * sd, 0], U: [0, 0, 1], len, size: bar ? 0.85 : 1, lit, warm: l.tone !== 'cool', body: l.body !== false, base: l.base || 0, box: bar ? null : l.box || (len < 0.9 ? 'square' : 'round') });
        // Wide soft light on the wall, and a brighter band close to the tube
        if (lit) { wallGlow(hit, z, len * 2.1, 1.3, c, 0.18, l.glowTop && Z + l.glowTop); wallGlow(hit, z, len * 1.3, bar ? 0.2 : 0.42, c, bar ? 0.26 : 0.42); }
      } else {
        const d = l.axis === 'y' ? [0, 1, 0] : [1, 0, 0];
        tubeLight(B, { O: [l.x, l.y, z + 0.018], D: d, N: [0, 0, -1], U: [d[1], d[0], 0], len, lit, warm: l.tone !== 'cool' });
      }
    } else if (/^Light\d$/.test(l.kind)) {
      let hit = l.kind === 'Light5' || l.kind === 'Light6' ? null : wallBy(l.x, l.y, z, 0.4);
      // Its wall belongs to the next floor: x and y are then on the wall face, and `normal` points into the room
      if (!hit && l.kind === 'Light3' && l.normal) { const [nx, ny] = l.normal, dx = -ny, dy = nx; hit = { s: 50, side: 1, t: 0, f: { L: 100, dx, dy, nx, ny, at: (s, o = 0) => [l.x + dx * (s - 50) + nx * o, l.y + dy * (s - 50) + ny * o] } }; }
      placed.push({ ...l, hit, zAbs: z });
      if (hit && lit) {
        // z is the middle of the wall plate. The strip of Light2 hangs a little lower.
        if (l.kind === 'Light2') lampGlow(B, 'bar', hit, roomAt, z - 0.024, '#ffdf9f', l.k ?? lampStrength(hit, 5.4));
        else if (l.kind === 'Light3') lampGlow(B, 'loops', hit, roomAt, z, '#e9fff2', l.k ?? lampStrength(hit, 2.6));
        else { wallGlow(hit, z + 0.1, 1.8, 1.8, c, 0.3); wallGlow(hit, z + 0.12, 0.7, 0.7, c, 0.62); }
      }
      if (!hit && lit) { const rm = roomAt(l.x, l.y); if (rm && onFloor(l.x, l.y, 0.8)) glowFlat(l.x, l.y, Z + (rm.z || 0) + 0.012, 1.1, c, 0.08); }
    }
  }
  // Hidden cove light: a bright edge and a soft fade across the ceiling.
  for (const v of data.coves || []) {
    if (v.to) { edgeCove(B, v, Z); continue; }
    if (v.up) { tray(B, v, Z); continue; }
    const z = Z + v.z - 0.014, W = v.width || 0.42, q = rgb(v.tone === 'cool' ? '#e4efff' : v.tone === 'amber' ? '#ffb01e' : '#ffc04a', 1.1 + (v.k || 0.75) * 0.5), pts = v.pts, n = pts.length, sg = v.closed ? Math.sign(area(pts)) : 1;
    const sides = v.glow === 'both' || !v.closed ? [1, -1] : v.glow === 'out' ? [-1] : [1];
    // Point at distance w beside corner i, on the bisector, so neighbouring strips meet cleanly.
    const beside = (i, w, sd, end) => {
      const dir = (k) => { const p = pts[(k + n) % n], r = pts[(k + 1 + n) % n], L = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; return [(r[0] - p[0]) / L, (r[1] - p[1]) / L]; };
      const q = pts[i % n], single = !v.closed && (i === 0 || i === n - 1), d2 = dir(single && end ? i - 1 : i), d1 = single ? d2 : dir(i - 1);
      const n1 = [-d1[1] * sg * sd, d1[0] * sg * sd], n2 = [-d2[1] * sg * sd, d2[0] * sg * sd], k = w / Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
      return [q[0] + (n1[0] + n2[0]) * k, q[1] + (n1[1] + n2[1]) * k, z];
    };
    for (let i = 0; i < (v.closed ? n : n - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      B.beam(v.tone === 'cool' ? 'coveCool' : v.tone === 'amber' ? 'amber' : 'coveWarm', a, b, 0.01, z - 0.002, z + 0.012);
      for (const sd of sides) B.quad('glowStrip', [a[0], a[1], z], [b[0], b[1], z], beside(i + 1, W, sd, true), beside(i, W, sd), { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], colors: [q, q, q, q] });
    }
  }

  // ---------- palms and bushes, only as background ----------
  (data.trees || []).forEach(([x, y, H, kind], i) => {
    if (kind === 'bush') { for (let k = 0; k < 3; k++) { const a = i * 1.7 + k * 2.1, w = H * (0.9 - k * 0.15); B.box('bush', x + Math.cos(a) * H * 0.35 - w / 2, y + Math.sin(a) * H * 0.35 - w / 2, Z - 0.5, w, w, H * (0.75 + 0.12 * k), { skip: 'b' }); } return; }
    const lean = 0.5 * Math.sin(i * 2.3), tx = x + lean, ty = y + 0.4 * Math.cos(i * 1.7);
    B.bar('trunk', [x, y, Z - 0.6], [tx + 0.001, ty, Z + H], 0.2);
    B.box('trunk', tx - 0.09, ty - 0.09, Z - 0.6, 0.18, 0.18, H + 0.6);
    for (let k = 0; k < 11; k++) {
      const a = k * 0.571 + i, L = 2.1 + 0.4 * Math.sin(k * 3 + i), c = Math.cos(a), s = Math.sin(a), up = 0.5 + 0.35 * Math.sin(k * 5), q = (r, o, h) => [tx + c * r - s * o, ty + s * r + c * o, Z + H + h];
      const A = q(0, 0, 0), M1 = q(L * 0.5, 0.32, up), M2 = q(L * 0.5, -0.32, up), E1 = q(L, 0.16, up - 1.1), E2 = q(L, -0.16, up - 1.1);
      for (const f of [[A, A, M1, M2], [M2, M1, E1, E2]]) { B.quad('leaf', ...(f[0] === f[1] ? [q(0, -0.05, 0), q(0, 0.05, 0), f[2], f[3]] : f)); B.quad('leaf', ...(f[0] === f[1] ? [f[3], f[2], q(0, 0.05, 0), q(0, -0.05, 0)] : [f[3], f[2], f[1], f[0]])); }
    }
  });

  B.meshes().forEach((m) => group.add(m));

  detailedDoors.forEach((g) => group.add(g));
  // ---------- fans ----------
  for (const f of data.fans || []) {
    const F = new Batch(); ceilingFan(F, f, (f.top || (roomAt(f.x, f.y)?.ceiling ?? data.ceiling)) - f.z);
    const g = new THREE.Group(); F.meshes().forEach((m) => { m.userData.moving = true; g.add(m); });
    g.position.set(f.x, Z + f.z, f.y); group.add(g); fans.push(g);
  }

  // ---------- the owner's own light and object models ----------
  for (const p of placed) {
    const make = models[p.kind];
    if (!make) continue;
    const o = make(p); if (!o) continue;
    if (p.hit) {
      const { f, side, t } = p.hit, at = f.at(p.hit.s, side * (t / 2 + 0.002));
      o.position.set(at[0], p.zAbs, at[1]); o.rotation.y = Math.atan2(f.nx * side, f.ny * side);
    } else o.position.set(p.x, p.zAbs, p.y);
    detailed.push(o);
  }
  // items: { id, x, y, z, face: [nx, ny], options, size: [w, d, h], solid }
  for (const i of data.items || []) {
    if (!models.item) break;
    const o = models.item(i.id, i.options || {}), g = new THREE.Group(); g.add(o);
    if (i.size) { o.updateMatrixWorld(true); const v = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()); g.scale.set(i.size[0] / v.x, i.size[2] / v.y, i.size[1] / v.z); }
    g.position.set(i.x, Z + (i.z || 0), i.y); g.rotation.y = Math.atan2(i.face?.[0] || 0, i.face?.[1] ?? 1);
    detailed.push(g);
    if (i.solid) colliders.push({ box: i.solid, z0: Z + (i.z || 0), z1: Z + (i.z || 0) + 2 });
  }
  mergeModels(detailed).forEach((m) => group.add(m));
  return { id: data.id, data, group, colliders, surfaces, fans, mirrors, doors };
}
