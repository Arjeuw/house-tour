// A small imaginary room, used only for reflections: bright ceiling strips, two windows, pale walls.
import * as THREE from 'three';

export function makeEnvironment(renderer) {
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const add = (color, k, x, y, z, w, h, d, side = THREE.FrontSide) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
  add('#d8cdbd', 0.75, 0, 1.6, 0, 9, 5, 9, THREE.BackSide);
  add('#f4ecdf', 0.95, 0, 4.0, 0, 8.8, 0.1, 8.8); add('#b7a88f', 0.55, 0, -0.85, 0, 8.8, 0.1, 8.8);
  for (const [x, z, w, d] of [[0, -2.4, 5, 0.22], [0, 2.4, 5, 0.22], [-2.4, 0, 0.22, 5], [2.4, 0, 0.22, 5]]) add('#ffd38a', 6, x, 3.92, z, w, 0.06, d);
  for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) add('#ffffff', 14, x, 3.92, z, 0.22, 0.06, 0.22);
  add('#e9f3fb', 4.5, 4.4, 1.7, 1.3, 0.05, 1.7, 1.2); add('#e9f3fb', 4.5, -1.2, 1.7, -4.4, 1.2, 1.7, 0.05);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.02).texture;
  s.traverse((o) => o.material?.dispose()); box.dispose(); p.dispose(); return t;
}
