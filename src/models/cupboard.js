// Cupboard: four-door walnut wardrobe with a small dressing niche and drawer on its left side.
import * as THREE from 'three';
import { Kit, box, cyl, finish, mats, rod, turnGrain } from './_shared.js';

export const meta = {
  id: 'cupboard',
  folder: 'Cupboard',
  name: 'Four-door walnut wardrobe with dressing niche',
  kind: 'furniture',
  mount: 'floor',
  origin: 'Floor level, at the back (wall side) and centred on the four doors. The niche extends to the left (-X).',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 2.13,
  metresPerBuildUnit: 2.13 / 0.992,
  estimateBasis: 'Height worked out in Room2/room2 (4).jpg from the 1.40 m tall window on the same wall, allowing for the doors standing nearer the camera. The depth is not visible, so a normal 0.58 m is assumed.',
  sourcePhotos: ['Cupboard/cupboard (1).jpg', 'Cupboard/cupboard (2).jpg'],
  options: {
    width: 'Width of the four doors as a fraction of the height. Default 0.76.',
    nicheWidth: 'Niche width as a fraction of the height. Default 0.11, as in Room1. Room2 and Room3 look like 0.22.',
    ledge: 'Length of the board on the side wall in front of the drawer, as a fraction of the height. Default 0.2129, up to the Bedroom 1 window. 0 leaves it out.',
    sideMirror: 'Default false. Adds the mirror and ledge that Room1 has on the side wall at the left of the niche.',
    open: 'Door opening from 0 (closed, default) to 1.',
  },
  placement: [
    { status: 'inferred', room: 'Room1', surface: 'floor', count: 1, position: 'Beside the bathroom door. Both folder photos match this room.', photo: 'Room1/room1 (7).jpg' },
    { status: 'inferred', room: 'Room2', surface: 'floor', count: 1, position: 'To the left of the two-sash window', photo: 'Room2/room2 (4).jpg' },
    { status: 'inferred', room: 'Room3', surface: 'floor', count: 1, position: 'To the left of the white door', photo: 'Room3/room3 (4).jpg' },
  ],
};

// Satin nickel of the bar handles
const nickel = new THREE.MeshStandardMaterial({ name: 'nickel', color: 0xcfcabf, roughness: 0.34, metalness: 0.7 });

// Darker walnut of the ledge, with the grain maps of the doors
let darkWalnut;
const ledgeWood = (walnut) => { if (!darkWalnut) { darkWalnut = walnut.clone(); darkWalnut.name = 'ledgeWalnut'; darkWalnut.color.set(0xb8aca8); } return darkWalnut; };
// Muted copper of the round key tag
const tag = new THREE.MeshStandardMaterial({ name: 'keyTag', color: 0xa07a66, roughness: 0.45, metalness: 0.35 });

export function create(options = {}) {
  const walnut = mats.walnut();
  const board = mats.greyBoard();
  const steel = mats.steel();
  const niche = options.nicheWidth ?? 0.11;

  const W = options.width ?? 0.76;
  const D = 0.27;
  const T = 0.009;
  const plinth = 0.022;
  const topY = 0.978;
  const bodyH = topY - plinth;
  const midY = plinth + bodyH / 2;

  const model = new THREE.Group();
  const body = new Kit();

  // Carcass, back boards and plinth.
  for (const x of [-W / 2 + T / 2 + 0.001, 0, W / 2 - T / 2 - 0.001]) body.add(mats.innerBoard(), box(T - 0.002, bodyH, D - 0.014), { p: [x, midY, (D - 0.014) / 2] });
  // Outer sides in the door walnut with upright grain, scribed to the wall. Room3/room3 (14).jpg shows this side.
  // They stop just short of the doors, which leaves one thin dark line along the edge.
  for (const sd of [-1, 1]) {
    const side = box(0.002, bodyH, D - 0.0105), uv = side.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.8 + (sd > 0 ? 0.13 : 0.47), uv.getY(k) * 1.64 + 0.2);
    body.add(walnut, side, { p: [sd * (W / 2 - 0.001), midY, (D - 0.0165) / 2] });
    body.add(mats.black(), box(0.0052, bodyH, 0.0035), { p: [sd * (W / 2 - 0.0036), midY, D - 0.0121] });
  }
  body.add(mats.innerBoard(), box(W - 0.006, bodyH, 0.004), { p: [0, midY, 0.003] });
  body.add(board, box(W - 0.02, plinth, D - 0.04), { p: [0, plinth / 2, (D - 0.04) / 2] });
  body.add(board, box(W - 0.003, T, D - 0.012), { p: [0, topY - T / 2, (D - 0.012) / 2] });
  body.add(walnut, turnGrain(box(W + niche + 0.018, 0.014, D + 0.023)), { p: [-niche / 2 + 0.003, topY + 0.007, (D + 0.017) / 2] });

  // Shelves. Fractions are measured from the top, from the two photos.
  const half = W / 2 - T * 1.5;
  const shelf = (centre, t) => body.add(board, box(half, T, D - 0.03), { p: [centre, topY - t * bodyH, (D - 0.03) / 2] });
  for (const t of [0.63, 0.825, 0.995]) shelf(-W / 4, t);
  for (const t of [0.3, 0.575, 0.795, 0.995]) shelf(W / 4, t);
  body.add(steel, cyl(0.007, 0.007, half, 8), { p: [-W / 4, topY - 0.06, D * 0.5], r: [0, 0, Math.PI / 2] });

  // Dressing niche: open shelf space with one locked drawer. The space below it is open.
  const nx = -W / 2 - niche / 2;
  // Heights and widths are read off Room1/room1 (6).jpg and (7).jpg. There is no hanging rail in this niche.
  const drawerTop = 0.4706, drop = 0.0897, middle = drawerTop - drop / 2;
  body.add(board, box(niche - 0.002, T, D - 0.004), { p: [nx + 0.001, topY - T / 2, (D - 0.004) / 2] });   // pale board under the walnut top
  body.add(board, box(niche, T, D), { p: [nx, drawerTop, D / 2] });
  body.add(board, box(niche, T, D), { p: [nx, drawerTop - drop, D / 2] });
  body.add(board, box(T, drop - T, D), { p: [-W / 2 - niche + T / 2, middle, D / 2] });
  // Pale cream edging on the front of all four boards
  for (const y of [drawerTop, drawerTop - drop]) body.add(mats.white(), box(niche, T, 0.0008), { p: [nx, y, D + 0.0004] });
  body.add(mats.white(), box(T, drop - T, 0.0008), { p: [-W / 2 - niche + T / 2, middle, D + 0.0004] });
  body.add(mats.white(), box(niche - 0.002, T, 0.0008), { p: [nx + 0.001, topY - T / 2, D - 0.0036] });
  // Drawer front with upright grain at true size, 1 mm clear of the boards, on a dark backing
  const front = box(niche - T, drop - T - 0.0012, 0.01), grain = front.attributes.uv, faceX = nx + T / 2;
  for (let k = 0; k < grain.count; k++) { grain.setX(k, grain.getX(k) * 0.26 + 0.12); grain.setY(k, grain.getY(k) * 0.133 + 0.3); }
  body.add(walnut, front, { p: [faceX, middle, D - 0.004] });
  body.add(mats.black(), box(niche - T, drop - T, 0.002), { p: [faceX, middle, D - 0.0105] });
  // Round lock right of the middle with a black key in it, a second key on a small ring, and a round tag below
  const facing = { r: [Math.PI / 2, 0, 0] }, F = D + 0.001, lockX = faceX + 0.005;
  body.add(nickel, cyl(0.0046, 0.0053, 0.003, 16), { p: [lockX, drawerTop - 0.0187, F + 0.0015], ...facing });
  body.add(mats.black(), box(0.0026, 0.0092, 0.0036), { p: [lockX, drawerTop - 0.0222, F + 0.0045] });
  body.add(nickel, new THREE.TorusGeometry(0.0036, 0.0005, 5, 14), { p: [lockX, drawerTop - 0.0296, F + 0.0036] });
  body.add(mats.black(), box(0.0042, 0.0095, 0.0016), { p: [lockX + 0.0004, drawerTop - 0.0362, F + 0.003] });
  body.add(tag, cyl(0.0066, 0.0066, 0.0008, 18), { p: [lockX, drawerTop - 0.0492, F + 0.0014], ...facing });
  body.add(nickel, box(0.0014, 0.0125, 0.0008), { p: [lockX - 0.0004, drawerTop - 0.0462, F + 0.003] });
  // Ledge under the mirror: one 22 mm walnut board on the side wall, from the drawer's front corner to the window.
  // Its underside meets the top of the drawer's bottom board. It is a shade darker than the doors, as in both photos.
  const ledge = options.ledge ?? 0.2129;
  if (ledge) {
    const high = 0.0284, deep = 0.01025, plank = turnGrain(box(deep, high, ledge)), lie = plank.attributes.uv;
    for (let k = 0; k < lie.count; k++) lie.setXY(k, lie.getX(k) * 0.087 + 0.31, lie.getY(k) * 0.35 + 0.22);
    body.add(ledgeWood(walnut), plank, { p: [-W / 2 - niche + deep / 2, drawerTop - drop + T / 2 + high / 2, D + 0.0006 + ledge / 2] });
  }

  if (options.sideMirror) {
    const x = -W / 2 - niche;
    body.add(mats.mirror(), box(0.004, 0.52, 0.2), { p: [x + 0.002, 0.7, D + 0.12] });
    body.add(walnut, box(0.02, 0.03, 0.24), { p: [x + 0.01, 0.42, D + 0.12] });
  }
  // Dark strips behind the joints, so the pale inside never shows between closed doors.
  // Each strip reaches almost to the door face, so every joint reads as one dark line from any side.
  for (let i = 1; i < 4; i++) body.add(mats.black(), box(0.0033, bodyH - 0.004, 0.0095), { p: [-W / 2 + (i * W) / 4, midY, D - 0.0078] }).add(mats.black(), box(0.02, bodyH - 0.004, 0.0015), { p: [-W / 2 + (i * W) / 4, midY, D - 0.0133] });
  model.add(body.build());

  // Four doors in two pairs, hinged on the outer edge of each pair.
  const gap = 0.0034;
  const doorW = W / 4 - gap;
  const doors = [];
  for (let i = 0; i < 4; i++) {
    const hingeLeft = i % 2 === 0;
    const dir = hingeLeft ? 1 : -1;
    const door = new Kit();
    const front = box(doorW, bodyH - 0.004, T);
    const uv = front.attributes.uv;
    for (let k = 0; k < uv.count; k++) { uv.setX(k, uv.getX(k) * 0.53 + i * 0.61); uv.setY(k, uv.getY(k) * 1.64 + (i > 1 ? 0.35 : 0)); }
    door.add(walnut, front, { p: [(dir * (doorW + gap)) / 2, 0, T / 2] });
    door.add(board, box(doorW - 0.004, bodyH - 0.01, 0.001), { p: [(dir * (doorW + gap)) / 2, 0, -0.0006] });
    const hx = dir * (doorW - 0.026);
    // Slim flat bar that curves back to the door at both ends, about 1.05 to 1.25 m high. See room1 (7) and cupboard (2).
    door.add(nickel, rod([[0, 0.079, T - 0.001], [0, 0.0785, T + 0.008], [0, 0.074, T + 0.0135], [0, 0.066, T + 0.0148], [0, 0.034, T + 0.015], [0, 0.002, T + 0.0148], [0, -0.006, T + 0.0135], [0, -0.0105, T + 0.008], [0, -0.011, T - 0.001]], 0.0021, 26, 8), { p: [hx, 0, 0], s: [2.1, 1, 1] });
    for (const y of [0.42, 0.17, -0.12, -0.4]) door.add(steel, box(0.024, 0.02, 0.012), { p: [dir * 0.016, y, -0.007] });
    const leaf = door.build();
    leaf.position.set(-W / 2 + (hingeLeft ? i : i + 1) * (W / 4), midY, D - 0.011);
    doors.push({ leaf, dir });
    model.add(leaf);
  }

  /** Opens all doors together. 0 is closed and 1 is about 95 degrees. */
  const setOpen = (amount = 0) => {
    for (const { leaf, dir } of doors) leaf.rotation.y = -dir * amount * 1.66;
  };

  const result = finish(meta, model, options, { api: { setOpen } });
  setOpen(options.open);
  return result;
}
