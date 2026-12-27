// Window1: white window with steel bars and four frosted panes in each sash.
import * as THREE from 'three';
import { finish, mats, once } from './_shared.js';
import { barredWindow } from './_window.js';

export const meta = {
  id: 'window1',
  folder: 'Window1',
  name: 'White barred window, frosted glass',
  kind: 'window',
  mount: 'wall',
  origin: 'Centre of the window, with the frame front on the inside wall surface. It needs a hole 0.075 of its height deep.',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 1.46,
  metresPerBuildUnit: 1.4,
  estimateBasis: 'Window head taken at 2.10 m and sill at 0.70 m, so the frame is 1.40 m tall. The width follows from Window1/window1.jpg and Room1/room1 (6).jpg',
  sourcePhotos: ['Window1/window1.jpg'],
  options: { sashes: 'Default 3, as in Room1. Use 2 for the dining area and the stairs2 landing.' },
  placement: [
    { status: 'inferred', room: 'Room1', surface: 'wall', count: 1, sashes: 3, position: 'Pale green wall beside the wardrobe. The same dirt marks show on the glass in both photos.', photo: 'Room1/room1 (6).jpg' },
    { status: 'inferred', room: 'Hall1 Dinning area', surface: 'wall', count: 2, sashes: 2, position: 'Olive wall, one on each side of the wall lights', photo: 'Hall1/Hall1 Dinning area/hall1 dinning area (6).jpg' },
    { status: 'inferred', room: 'Hall1 Dinning area', surface: 'wall', count: 1, sashes: 2, position: 'Beige wall beside the wash basin', photo: 'Hall1/Hall1 Dinning area/hall1 dinning area (7).jpg' },
    { status: 'inferred', room: 'Room2', surface: 'wall', count: 1, sashes: 3, position: 'Pale blue wall beside the wardrobe niche', photo: 'Room2/room2 (1).jpg' },
    { status: 'inferred', room: 'Room2', surface: 'wall', count: 1, sashes: 2, position: 'To the right of the wardrobe', photo: 'Room2/room2 (4).jpg' },
    { status: 'inferred', room: 'stairs2', surface: 'wall', count: 1, sashes: 2, position: 'Top landing, below Light3', photo: 'stairs2/stairs2 (4).jpg' },
  ],
};

export function create(options = {}) {
  const glass = once('mat:window1-glass', () => new THREE.MeshStandardMaterial({
    name: 'window1-glass', color: 0xdce6ea, emissive: 0xb9c8cf, emissiveIntensity: 0.35,
    transparent: true, opacity: 0.88, roughness: 0.7, side: THREE.DoubleSide,
  }));
  const model = barredWindow({
    sashes: options.sashes ?? 3,
    openingWidth: 0.286, border: 0.046, mullion: 0.048,
    bars: 10, barRadius: 0.0085, barStart: 0.09, barEnd: 0.91,
    stile: 0.045, panes: 4, paneTop: 0.055, paneBottom: 0.955, rail: 0.035,
    sashMaterial: mats.white(), glass,
  });
  return finish(meta, model, options);
}
