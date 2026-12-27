// First-person walking: keyboard and mouse on a laptop, thumb stick and drag on a phone.
// Works in page coordinates (x right, y down the page, z up).
import { inPoly } from './builder.js';

const EYE = 1.55, RADIUS = 0.2, SPEED = 1.7, BODY = 1.72;

// Keep receiving a drag that leaves the element. The browser refuses this while the mouse is locked, which is fine.
const hold = (el, id) => { try { el.setPointerCapture(id); } catch { /* not needed */ } };

export class Player {
  constructor(camera, canvas, stick) {
    Object.assign(this, { camera, canvas, stick, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, eyeZ: 0, bob: 0, keys: new Set(), move: [0, 0], enabled: false, colliders: [], surfaces: [], room: null, floor: null });
    camera.rotation.order = 'YXZ';
    this.bind();
  }

  setWorld(floors) {
    this.colliders = floors.flatMap((f) => f.colliders); this.surfaces = floors.flatMap((f) => f.surfaces);
  }

  // yaw in degrees: 0 looks up the page, 90 looks right
  place(x, y, z, yaw = 0, pitch = 0) {
    Object.assign(this, { x, y, z, yaw: (yaw * Math.PI) / 180, pitch: (pitch * Math.PI) / 180 });
    const s = this.surfaceAt(x, y, z + 0.1); if (s) { this.z = s.h; this.note(s.s); }
    this.eyeZ = this.z + EYE; this.sync();
  }

  surfaceAt(x, y, z) {
    const probe = (px, py) => {
      let best = null;
      for (const s of this.surfaces) {
        if (!inPoly(px, py, s.poly) || s.not?.some((v) => inPoly(px, py, v))) continue;
        let h = s.z;
        if (s.ramp) { const r = s.ramp, d = (r.ax === 'x' ? px : py) - r.o, k = Math.min(1, Math.max(0, (r.sg > 0 ? d : r.run - d) / r.run)); h = r.z0 + r.h * k; }
        if (h > z + 0.42 || h < z - 0.62) continue;
        if (!best || h > best.h) best = { h, s };
      }
      return best;
    };
    const e = 0.07;
    return probe(x, y) || probe(x + e, y) || probe(x - e, y) || probe(x, y + e) || probe(x, y - e);
  }

  // Push a circle out of walls, railings and furniture at body height.
  resolve(x, y) {
    const lo = this.z + 0.3, hi = this.z + BODY;
    for (let pass = 0; pass < 3; pass++) {
      let hit = false;
      for (const c of this.colliders) {
        if (c.z0 >= hi || c.z1 <= lo) continue;
        let qx, qy, R = RADIUS;
        if (c.box) { qx = Math.min(c.box[2], Math.max(c.box[0], x)); qy = Math.min(c.box[3], Math.max(c.box[1], y)); }
        else {
          const dx = c.b[0] - c.a[0], dy = c.b[1] - c.a[1], L = dx * dx + dy * dy || 1e-9, k = Math.min(1, Math.max(0, ((x - c.a[0]) * dx + (y - c.a[1]) * dy) / L));
          qx = c.a[0] + dx * k; qy = c.a[1] + dy * k; R += c.t / 2;
          // Square wall ends: stop the end cap from being rounder than the wall
          if (k === 0 || k === 1) R -= c.t / 4;
        }
        const ox = x - qx, oy = y - qy, d = Math.hypot(ox, oy);
        if (d < R) {
          if (d > 1e-5) { x = qx + (ox / d) * R; y = qy + (oy / d) * R; } else if (c.box) { x = this.x; y = this.y; }
          hit = true;
        }
      }
      if (!hit) break;
    }
    return [x, y];
  }

  step(dx, dy) {
    const tryMove = (mx, my) => {
      const [nx, ny] = this.resolve(this.x + mx, this.y + my), s = this.surfaceAt(nx, ny, this.z);
      if (!s) return false;
      this.x = nx; this.y = ny; this.z = s.h; this.note(s.s); return true;
    };
    return tryMove(dx, dy) || tryMove(dx, 0) || tryMove(0, dy);
  }

  note(s) { this.floor = s.floor; if (s.room) this.room = s.room; else if (s.stair) this.room = null; }

  update(dt) {
    let f = this.move[1], r = this.move[0], turn = 0;
    const k = this.keys, on = (...a) => a.some((q) => k.has(q));
    if (this.enabled) {
      if (on('KeyW', 'ArrowUp')) f += 1; if (on('KeyS', 'ArrowDown')) f -= 1;
      if (on('KeyD')) r += 1; if (on('KeyA')) r -= 1;
      if (on('ArrowLeft', 'KeyQ')) turn -= 1; if (on('ArrowRight', 'KeyE')) turn += 1;
    } else f = r = 0;
    this.yaw += turn * dt * 1.7;
    const m = Math.hypot(f, r);
    if (m > 0.05) {
      const v = (SPEED * Math.min(1, m) * (on('ShiftLeft', 'ShiftRight') ? 1.7 : 1) * dt) / m, s = Math.sin(this.yaw), c = Math.cos(this.yaw);
      const dx = (s * f + c * r) * v, dy = (-c * f + s * r) * v, n = Math.ceil(Math.hypot(dx, dy) / 0.06);
      for (let i = 0; i < n; i++) if (!this.step(dx / n, dy / n)) break;
      this.bob += dt * 8;
    }
    this.eyeZ += (this.z + EYE - this.eyeZ) * Math.min(1, dt * 12);
    this.sync();
  }

  sync() {
    this.camera.position.set(this.x, this.eyeZ + Math.sin(this.bob) * 0.008, this.y);
    this.camera.rotation.set(this.pitch, -this.yaw, 0);
  }

  look(dx, dy, k) { this.yaw += dx * k; this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dy * k)); }

  bind() {
    const late = new Map();
    const typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    addEventListener('keydown', (e) => { if (typing(e) || !this.enabled) return; if (/^Arrow|Space/.test(e.code)) e.preventDefault(); clearTimeout(late.get(e.code)); this.keys.add(e.code); });
    // A quick tap still counts as a small step.
    addEventListener('keyup', (e) => late.set(e.code, setTimeout(() => this.keys.delete(e.code), 90)));
    addEventListener('blur', () => this.keys.clear());
    const el = this.canvas; let drag = null;
    el.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      if (e.pointerType === 'mouse') { if (document.pointerLockElement === el) return; drag = e.pointerId; hold(el, e.pointerId); el.requestPointerLock?.()?.catch?.(() => {}); }
      else if (!drag) { drag = e.pointerId; hold(el, e.pointerId); this.last = [e.clientX, e.clientY]; }
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.enabled) return;
      if (document.pointerLockElement === el) return this.look(e.movementX, e.movementY, 0.0022);
      if (drag !== e.pointerId) return;
      if (e.pointerType === 'mouse') this.look(e.movementX, e.movementY, 0.004);
      else { this.look(e.clientX - this.last[0], e.clientY - this.last[1], 0.0052); this.last = [e.clientX, e.clientY]; }
    });
    const end = (e) => { if (drag === e.pointerId) drag = null; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);

    const st = this.stick, knob = st.firstElementChild; let id = null;
    const set = (e) => {
      const b = st.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
      this.move = [x, -y]; knob.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
    };
    const stop = (e) => { if (e.pointerId !== id) return; id = null; this.move = [0, 0]; knob.style.transform = ''; };
    st.addEventListener('pointerdown', (e) => { id = e.pointerId; hold(st, id); set(e); e.preventDefault(); });
    st.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); });
    st.addEventListener('pointerup', stop); st.addEventListener('pointercancel', stop);
  }
}
