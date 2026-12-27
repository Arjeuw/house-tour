// Window2: white frame, teak sash, steel bars, and glass with frosted horizontal stripes.
import * as THREE from 'three';
import { canvasTexture, finish, mats, once } from './_shared.js';
import { barredWindow } from './_window.js';

export const meta = {
  id: 'window2',
  folder: 'Window2',
  name: 'Teak barred window, striped glass',
  kind: 'window',
  mount: 'wall',
  origin: 'Centre of the window frame, with the frame front on the inside wall surface. The stone sill hangs just below it.',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 1.43,
  metresPerBuildUnit: 1.4,
  estimateBasis: 'Window head taken at 2.10 m and sill at 0.70 m, so the frame is 1.40 m tall, plus the sill. The width follows from Window2/window2 (1).jpg and Hall1/hall1 (13).jpg',
  sourcePhotos: ['Window2/window2 (1).jpg', 'Window2/window2 (2).jpg'],
  options: { sashes: 'Default 1, as photographed. Room3 also has a wider window of the same kind with 3 sashes.' },
  placement: [
    { status: 'inferred', room: 'Hall1', surface: 'wall', count: 2, sashes: 1, position: 'One on each side of the torch and bar lights', photo: 'Hall1/hall1 (13).jpg' },
    { status: 'inferred', room: 'Room1', surface: 'wall', count: 2, sashes: 1, position: 'Dark green wall, one on each side of the wall lights', photo: 'Room1/room1 (5).jpg' },
    { status: 'inferred', room: 'Room3', surface: 'wall', count: 2, sashes: 1, position: 'Orange wall, one on each side of the bar light', photo: 'Room3/room3 (6).jpg' },
    { status: 'inferred', room: 'Room3', surface: 'wall', count: 1, sashes: 3, position: 'Cream wall beside the balcony door', photo: 'Room3/room3 (5).jpg' },
    { status: 'inferred', room: 'hall2', surface: 'wall', count: 1, sashes: 1, position: 'Under the upper stairs, beside the white door', photo: 'hall2/hall2 (12).jpg' },
  ],
};

/** Ten frosted stripes per pane, clear in between. */
function stripes() {
  return canvasTexture('window2-stripes', 16, 256, (c, w, h) => {
    c.fillStyle = 'rgba(96,122,128,0.45)';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(236,240,242,0.95)';
    for (let i = 0; i < 10; i++) c.fillRect(0, ((i + 0.25) / 10) * h, w, h * 0.056);
  });
}

export function create(options = {}) {
  const glass = once('mat:window2-glass', () => new THREE.MeshStandardMaterial({
    name: 'window2-glass', map: stripes(), emissive: 0xffffff, emissiveMap: stripes(), emissiveIntensity: 0.15,
    transparent: true, roughness: 0.4, side: THREE.DoubleSide,
  }));
  const model = barredWindow({
    sashes: options.sashes ?? 1,
    openingWidth: 0.285, border: 0.043, mullion: 0.045,
    bars: 10, barRadius: 0.0078, barStart: 0.108, barEnd: 0.912,
    stile: 0.042, panes: 4, paneTop: 0.062, paneBottom: 0.945, rail: 0.034,
    sashMaterial: mats.teak(), glass, sill: mats.stone(),
  });
  return finish(meta, model, options);
}
