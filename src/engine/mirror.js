// True reflections for the wall mirrors of the room the visitor is in. The house is drawn a second time for each mirror
// in view, in a smaller picture at the lower quality levels. Phones keep the plain shiny panel behind it.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = { ...Reflector.ReflectorShader, fragmentShader: `
  uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv;
  void main() { gl_FragColor = vec4(texture2DProj(tDiffuse, vUv).rgb * color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` };
const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };

export class LiveMirrors {
  constructor(scene, renderer, phone) { Object.assign(this, { scene, renderer, phone, made: new Map(), key: '', on: [] }); }

  make(m, room) {
    const L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]), mx = (m.a[0] + m.b[0]) / 2, my = (m.a[1] + m.b[1]) / 2; let nx = (m.b[1] - m.a[1]) / L, ny = -(m.b[0] - m.a[0]) / L;
    if (!inside(room.poly, mx + nx * 0.15, my + ny * 0.15)) { nx = -nx; ny = -ny; if (!inside(room.poly, mx + nx * 0.15, my + ny * 0.15)) return null; }
    const r = new Reflector(new THREE.PlaneGeometry(L, m.z1 - m.z0), { shader, color: 0xe3e9e7, textureWidth: 512, textureHeight: 512, multisample: 4 });
    r.position.set(mx + nx * 0.0045, (m.z0 + m.z1) / 2, my + ny * 0.0045); r.rotation.y = Math.atan2(nx, ny); r.name = 'mirror';
    this.scene.add(r); return r;
  }

  update(floor, room, level) {
    const key = !this.phone && floor && room ? `${floor.id}/${room.id}/${level}` : '';
    if (key !== this.key) {
      this.key = key; this.on.forEach((r) => (r.visible = false)); this.on = [];
      if (key) for (const m of floor.mirrors) { const id = `${room.id}/${m.a}/${m.b}/${m.z0}`; if (!this.made.has(id)) this.made.set(id, this.make(m, room)); const r = this.made.get(id); if (r) { r.visible = true; this.on.push(r); } }
      this.size = 0;
    }
    if (!this.on.length) return;
    const c = this.renderer.domElement, k = [0.6, 0.6, 0.5, 0.6][level], w = Math.round(c.width * k), h = Math.round(c.height * k);
    if (this.size !== w * 1e5 + h) { this.size = w * 1e5 + h; this.on.forEach((r) => r.getRenderTarget().setSize(w, h)); }
  }
}
