// Bathroom window: white double window, three thick steel bars per side, sashes that open outwards.
import * as THREE from 'three';
import { Kit, box, cyl, finish, mats, once, rod } from './_shared.js';

export const meta = {
  id: 'bathroomWindow',
  folder: 'Bathroom window',
  name: 'White double bathroom window',
  kind: 'window',
  mount: 'wall',
  origin: 'Centre of the window, with the frame front on the inside wall surface',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 0.8,
  metresPerBuildUnit: 0.8 / 370,
  estimateBasis: 'Low confidence. Width compared with the end wall of Bathroom1 in Room1/Bathroom1/bathroom1 (4).jpg, taken as 1.35 m wide in website/LAYOUT.md',
  sourcePhotos: ['Bathroom window/bathroom window.jpg'],
  options: { sashAngles: 'Opening angle of the left and right sash in degrees. Default [0, 0], closed. The photo shows about [22, 62].' },
  placement: [
    { status: 'inferred', room: 'Bathroom1', surface: 'wall', count: 1, position: 'High on the end wall, below the exhaust fan', photo: 'Room1/Bathroom1/bathroom1 (4).jpg' },
    { status: 'inferred', room: 'room2 bathroom', surface: 'wall', count: 1, position: 'High on the side wall, near the toilet. It has the same shape, but the sash colour there looks like wood.', photo: 'Room2/room2 bathroom/room2 bathroom (4).jpg' },
    { status: 'inferred', room: 'room3 bathroom', surface: 'wall', count: 1, position: 'High on the side wall, near the toilet', photo: 'Room3/room3 bathroom/room3 bathroom (3).jpg' },
  ],
};

export function create(options = {}) {
  const white = mats.white();
  const steel = mats.steel();
  const glass = once('mat:bathroom-glass', () => new THREE.MeshStandardMaterial({
    name: 'bathroom-glass', color: 0xdfe8ee, emissive: 0xc3d0d8, emissiveIntensity: 0.4,
    transparent: true, opacity: 0.9, roughness: 0.8, side: THREE.DoubleSide,
  }));

  const W = 370;
  const H = 290;
  const D = 26;
  const side = 36;
  const top = 34;
  const bottom = 26;
  const mullion = 30;
  const openW = (W - side * 2 - mullion) / 2;
  const openH = H - top - bottom;
  const midY = (bottom - top) / 2;

  const model = new THREE.Group();
  const frame = new Kit();
  frame.add(white, box(W, top, D), { p: [0, (H - top) / 2, -D / 2] });
  frame.add(white, box(W, bottom, D), { p: [0, -(H - bottom) / 2, -D / 2] });
  for (const s of [-1, 1]) frame.add(white, box(side, openH, D), { p: [s * (W - side) / 2, midY, -D / 2] });
  frame.add(white, box(mullion, openH, D), { p: [0, midY, -D / 2] });

  const leaves = [];
  for (const s of [-1, 1]) {
    const x = s * (mullion + openW) / 2;
    for (let i = 1; i <= 3; i++) {
      frame.add(steel, cyl(6.3, 6.3, openW, 10, true), { p: [x, midY + openH / 2 - (openH * i) / 4, -10], r: [0, 0, Math.PI / 2] });
    }
    frame.add(steel, rod([[x - 20 * s, midY - openH / 2 + 5, -14], [x - 5 * s, midY - openH / 2 + 3, -4], [x + 25 * s, midY - openH / 2 - 4, 3], [x + 30 * s, midY - openH / 2 + 2, 4]], 1.4, 8, 4));

    // Sash hinged on the outer side. Drawn from the hinge towards the middle.
    const sash = new Kit();
    const inward = -s;
    const stile = 38;
    const glassW = openW - stile * 2;
    const cap = 46;
    const glassH = openH - cap * 2;
    const at = (d) => inward * d;
    sash.add(white, box(stile, openH, 9), { p: [at(stile / 2), 0, 0] });
    sash.add(white, box(stile, openH, 9), { p: [at(openW - stile / 2), 0, 0] });
    for (const v of [-1, 1]) {
      sash.add(white, box(glassW, cap, 9), { p: [at(openW / 2), v * (openH - cap) / 2, 0] });
      sash.add(steel, box(12, 26, 3), { p: [at(5), v * openH * 0.3, 6] });
    }
    sash.add(glass, new THREE.PlaneGeometry(glassW, glassH), { p: [at(openW / 2), 0, 0] });
    const leaf = sash.build();
    leaf.position.set(s * (W / 2 - side), midY, -D - 5);
    leaves.push({ leaf, s });
    model.add(leaf);
  }
  model.add(frame.build());

  /** Swings the sashes outwards, away from the room. */
  const setOpen = ([left = 0, right = 0] = []) => {
    for (const { leaf, s } of leaves) {
      const degrees = s < 0 ? left : right;
      leaf.rotation.y = -s * THREE.MathUtils.degToRad(degrees);
    }
  };

  // Scale is worked out with the sashes closed, so opening them does not change the size.
  const result = finish(meta, model, options, { api: { setOpen } });
  setOpen(options.sashAngles);
  return result;
}
