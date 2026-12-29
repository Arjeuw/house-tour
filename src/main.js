import * as THREE from 'three';
import { buildFloor } from './engine/builder.js';
import { Player } from './engine/player.js';
import { createItem } from './models/index.js';
import { quality, plain } from './engine/materials.js';
import { HouseLight } from './engine/lighting.js';
import { LiveMirrors } from './engine/mirror.js';

const $ = (id) => document.getElementById(id);
const T0 = performance.now(), marks = (window.marks = {}), mark = (k) => (marks[k] = Math.round(performance.now() - T0));
const ORDER = ['ground', 'first', 'top'];
const touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
document.body.classList.toggle('touch', touch);

const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let ratio = Math.min(devicePixelRatio, touch ? 1.6 : 1.5);
renderer.setPixelRatio(ratio);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#cfe0ea');
scene.fog = new THREE.Fog('#cfe0ea', 30, 90);
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 140);
if (touch) quality.scale = 0.5;
const light = new HouseLight(renderer, scene, camera, touch);
// Quality: 3 everything, 2 no occlusion or light in the air, 1 no bloom, 0 plain materials. It steps down by itself on slow devices.
function setQuality(n) {
  if (n === light.level) return; const simple = n === 0, was = light.level === 0; light.setLevel(n);
  if (simple !== was) {
    scene.traverse((o) => { if (!o.isMesh) return; o.userData.full ??= o.material; o.material = simple ? plain(o.userData.full) : o.userData.full; });
    light.sky.intensity = simple ? 2.1 : 0.8; scene.environmentIntensity = simple ? 0.25 : 0.5; light.lamp.intensity = 0; light.room = null; refresh(true);
  }
}

function resize() {
  const w = innerWidth, h = innerHeight;
  camera.aspect = w / h; camera.fov = w < h ? 78 : 66; camera.updateProjectionMatrix(); renderer.setSize(w, h, false); light?.resize();
}
addEventListener('resize', resize);

resize();

// ---------- build the house ----------
const models = Object.fromEntries(['Light1', 'Light2', 'Light3', 'Light4', 'Light5', 'Light6'].map((k) => [k, (p) => createItem(k, { scale: 'metres', glow: false, on: p.on !== false }).object]));
models.item = (id, options) => createItem(id, { scale: 'metres', ...options }).object;
const floors = [];
// Background planting only. The real surroundings are not modelled.
const TREES = [[-9, -5, 7], [-6, 11, 8], [-1, 13, 9], [3, 10.5, 7.5], [6.5, 13.5, 9.5], [10, 11, 8], [15, 12, 9], [18, 5, 8], [19, -3, 9], [-11, 3, 8], [-12, 8, 9], [-3, -13, 9], [4, -15, 8], [12, -14, 9], [20, 10, 7], [-2, 8.2, 1.4, 'bush'], [1, 8.4, 1.7, 'bush'], [4.5, 8.1, 1.5, 'bush'], [8, 8.6, 1.8, 'bush'], [11.5, 8.4, 1.6, 'bush'], [15.6, 3, 1.7, 'bush'], [15.9, 6.4, 1.9, 'bush'], [-8, 6, 1.7, 'bush']];
async function load() {
  for (const id of [...ORDER, 'exterior']) {
    try {
      const data = (await import(`./floors/${id}.js`)).default;
      if (id === 'exterior') { data.outdoor = true; data.trees ??= TREES; }
      if (id === 'ground' || id === 'first') data.storey = 3.3;
      const above = ORDER[ORDER.indexOf(id) + 1];
      if (id !== 'exterior' && above) data.openAbove = (await import(`./floors/${above}.js`)).default.voids || [];
      for (const r of data.rooms) if (/^bath/.test(r.id)) { r.wallTile ??= { mat: 'greyWall', h: 2.1 }; r.dado ??= { mat: 'darkTile', h: 0.32 }; if (r.wallTile.mat === 'taupe') r.wallTile.mat = 'brownWall'; }
      const t1 = performance.now(); floors.push(buildFloor(data, models)); marks[id] = Math.round(performance.now() - t1);
    }
    catch (e) { console.error(`Floor "${id}" could not be built`, e); }
  }
  floors.forEach((f) => scene.add(f.group));
}

const player = new Player(camera, canvas, $('stick'));
const floorOf = (id) => floors.find((f) => f.id === id);
function goFloor(id) { const f = floorOf(id); if (!f) return; const s = f.data.spawn; player.place(s.x, s.y, f.data.z + (s.z || 0), s.yaw, s.pitch || 0); refresh(true); }

// ---------- map ----------
const map = $('map'), mg = map.getContext('2d'); let mapFit = null;
function drawMap() {
  const f = floorOf(player.floor === 'exterior' ? 'ground' : player.floor) || floors[0]; if (!f) return;
  const dpr = Math.min(devicePixelRatio, 2), W = map.clientWidth, H = map.clientHeight;
  if (map.width !== W * dpr) { map.width = W * dpr; map.height = H * dpr; }
  const all = floors.filter((q) => q.id !== 'exterior').flatMap((q) => q.data.rooms.flatMap((r) => r.poly)), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const x0 = Math.min(...xs) - 0.4, x1 = Math.max(...xs) + 0.4, y0 = Math.min(...ys) - 0.4, y1 = Math.max(...ys) + 0.4, k = Math.min(W / (x1 - x0), H / (y1 - y0));
  const ox = (W - k * (x1 - x0)) / 2 - x0 * k, oy = (H - k * (y1 - y0)) / 2 - y0 * k, P = (x, y) => [x * k + ox, y * k + oy];
  mapFit = { k, ox, oy, f };
  mg.setTransform(dpr, 0, 0, dpr, 0, 0); mg.clearRect(0, 0, W, H);
  const path = (poly) => { mg.beginPath(); poly.forEach((q, i) => mg[i ? 'lineTo' : 'moveTo'](...P(...q))); mg.closePath(); };
  for (const r of f.data.rooms) { path(r.poly); mg.fillStyle = r === player.room ? '#d99a4e' : 'rgba(255,255,255,.2)'; mg.fill(); }
  for (const s of f.data.stairs || []) {
    path(s.poly || [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.d], [s.x, s.y + s.d]]); mg.fillStyle = 'rgba(255,255,255,.1)'; mg.fill();
    mg.strokeStyle = 'rgba(255,255,255,.5)'; mg.lineWidth = 0.7;
    if (!s.poly) for (let i = 1; i < s.risers; i++) { const x = s.dir[1] === 'x', q = i / s.risers; mg.beginPath(); mg.moveTo(...P(x ? s.x + s.w * q : s.x, x ? s.y : s.y + s.d * q)); mg.lineTo(...P(x ? s.x + s.w * q : s.x + s.w, x ? s.y + s.d : s.y + s.d * q)); mg.stroke(); }
  }
  mg.strokeStyle = '#fff'; mg.lineWidth = Math.max(1.4, 0.1 * k);
  for (const w of f.data.walls) {
    if ((w.z0 || 0) > 1.2) continue;
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), at = (s) => P(w.a[0] + ((w.b[0] - w.a[0]) * s) / L, w.a[1] + ((w.b[1] - w.a[1]) * s) / L);
    let s = 0; for (const o of [...(w.openings || []).filter((q) => q.kind !== 'window' && q.open !== false), { at: L, w: 0 }].sort((a, b) => a.at - b.at)) { mg.beginPath(); mg.moveTo(...at(s)); mg.lineTo(...at(Math.max(s, o.at))); mg.stroke(); s = o.at + o.w; }
  }
  const [px, py] = P(player.x, player.y); mg.save(); mg.translate(px, py); mg.rotate(player.yaw);
  mg.beginPath(); mg.moveTo(0, 0); mg.arc(0, 0, 20, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); mg.fillStyle = 'rgba(255,214,150,.4)'; mg.fill();
  mg.beginPath(); mg.moveTo(0, -7); mg.lineTo(5, 5); mg.lineTo(0, 2.5); mg.lineTo(-5, 5); mg.closePath(); mg.fillStyle = '#ffcf87'; mg.strokeStyle = '#3a2411'; mg.lineWidth = 1; mg.fill(); mg.stroke(); mg.restore();
}
map.addEventListener('click', (e) => {
  if (!mapFit || !player.enabled) return;
  const b = map.getBoundingClientRect(), x = (e.clientX - b.left - mapFit.ox) / mapFit.k, y = (e.clientY - b.top - mapFit.oy) / mapFit.k, z = mapFit.f.data.z, s = player.surfaceAt(x, y, z);
  if (!s || s.s.stair) return;
  const keep = player.z; player.z = s.h; const [nx, ny] = player.resolve(x, y), t = player.surfaceAt(nx, ny, s.h); player.z = keep;
  if (t) { player.place(nx, ny, t.h, (player.yaw * 180) / Math.PI); refresh(true); }
});

// ---------- room name, floors, photos ----------
let photos = {}, shown = null, list = [], at = 0;
fetch('assets/photos.json').then((r) => r.json()).then((j) => { photos = Object.fromEntries(Object.entries(j).map(([k, v]) => [k.toLowerCase(), v])); refresh(true); }).catch(() => {});
const roomPhotos = (r) => [].concat(r?.photos || []).flatMap((p) => photos[p.toLowerCase().replace(/\\/g, '/').replace(/\/$/, '')] || []);
function refresh(force) {
  const key = (player.room?.id || 'stairs') + player.floor; if (key === shown && !force) return; shown = key;
  const stairs = !player.room, name = player.room?.name || 'Stairs';
  $('room').textContent = name;
  list = stairs ? [...(photos.stairs1 || []), ...(photos.stairs2 || [])] : roomPhotos(player.room);
  $('photos').hidden = !list.length; $('photoCount').textContent = list.length;
  if (player.room) light.enter(floorOf(player.floor), player.room);
  const fl = player.floor === 'exterior' ? 'ground' : player.floor;
  document.querySelectorAll('#floors button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.floor === fl));
}
function show(i) {
  at = (i + list.length) % list.length; const s = list[at];
  $('photo').src = `assets/photos/${s}.webp`; $('photo').alt = `Photo ${at + 1} of ${list.length}: ${$('room').textContent}`; $('photoPos').textContent = `${$('room').textContent}, photo ${at + 1} of ${list.length}`;
}
$('photos').onclick = () => { document.exitPointerLock?.(); player.enabled = false; player.keys.clear(); $('viewer').showModal(); show(0); };
$('prev').onclick = () => show(at - 1); $('next').onclick = () => show(at + 1); $('closePhotos').onclick = () => $('viewer').close();
$('viewer').addEventListener('close', () => { player.enabled = true; $('photo').removeAttribute('src'); });
$('viewer').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
{ let sx = 0; $('viewer').addEventListener('pointerdown', (e) => (sx = e.clientX)); $('viewer').addEventListener('pointerup', (e) => { const d = e.clientX - sx; if (Math.abs(d) > 50) show(at - Math.sign(d)); }); }
document.querySelectorAll('#floors button').forEach((b) => (b.onclick = () => { goFloor(b.dataset.floor); b.blur(); }));
// ---------- full screen ----------
// The whole page goes full screen, so the map, thumb pad and photo viewer keep working. iPhones do not offer this
// to web pages, so the button stays hidden there. Adding the page to the home screen gives the same result.
{
  const page = document.documentElement, b = $('full'), now = () => document.fullscreenElement || document.webkitFullscreenElement;
  const open = page.requestFullscreen || page.webkitRequestFullscreen, close = document.exitFullscreen || document.webkitExitFullscreen;
  if (open && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    b.hidden = false;
    const swap = () => Promise.resolve(now() ? close.call(document) : open.call(page, { navigationUI: 'hide' })).catch(() => {});
    b.onclick = () => { b.blur(); swap(); };
    // On a laptop the mouse is held by the view while walking, so F does the same
    addEventListener('keydown', (e) => { if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && player.enabled) swap(); });
    const show = () => { const on = !!now(); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); b.title = on ? 'Leave full screen' : 'Full screen'; setTimeout(resize, 120); };
    document.addEventListener('fullscreenchange', show); document.addEventListener('webkitfullscreenchange', show);
  }
}
$('start').onclick = () => { $('intro').hidden = true; document.body.classList.add('walking'); player.enabled = true; if (!touch) canvas.requestPointerLock?.()?.catch?.(() => {}); };

// ---------- run ----------
const timer = new THREE.Timer(), mirrors = new LiveMirrors(scene, renderer, touch); timer.connect(document);
let slow = 0, frames = 0, acc = 0, mapAt = 0, was = { x: 0, y: 0, z: 0 };
// Keeps the picture smooth. It steps down on slow devices and tries one step up again after a calm while,
// so a short busy moment does not leave the house in its simplest look. After a step up that was too heavy it waits longer each time.
const top = { level: touch ? 1 : 3, ratio }; let fast = 0, triedAt = 0, settled = false, restUntil = 0, rest = 30000;
const setRatio = (r) => { ratio = r; renderer.setPixelRatio(r); resize(); };
function stepDown() {
  if (triedAt && performance.now() - triedAt < 12000) { restUntil = performance.now() + rest; rest = Math.min(rest * 2, 600000); }
  if (light.level === 3) setQuality(2); else if (ratio > 1) setRatio(Math.max(1, ratio * 0.8)); else if (light.level > 0) setQuality(light.level - 1); else if (ratio > 0.8) setRatio(0.8);
}
function stepUp() {
  if (settled || performance.now() < restUntil || (light.level >= top.level && ratio >= top.ratio)) return; triedAt = performance.now();
  if (ratio < 1) setRatio(Math.min(1, top.ratio)); else if (light.level < Math.min(2, top.level)) setQuality(light.level + 1); else if (ratio < top.ratio) setRatio(Math.min(top.ratio, ratio * 1.25)); else setQuality(light.level + 1);
}
function frame() {
  timer.update(); const raw = timer.getDelta(), dt = Math.min(0.05, raw);
  player.update(dt);
  floors.forEach((f) => { if (f.group.visible) f.fans.forEach((g) => (g.rotation.y -= dt * 5)); });
  // The main door stands closed and swings open when a visitor comes near. So do the doors marked auto in the floor data.
  // Those find their place at once after a jump by the map, so that no leaf sweeps through the visitor.
  const jumped = Math.hypot(player.x - was.x, player.y - was.y, player.z - was.z) > 0.6; was = { x: player.x, y: player.y, z: player.z };
  floors.forEach((f) => (f.doors || []).forEach((d) => {
    const px = player.x - d.at[0], py = player.y - d.at[1], far = Math.hypot(px, py), near = d.near ? d.near[px * d.into[0] + py * d.into[1] > 0 ? 0 : 1] : 1.6, want = Math.abs(player.z - d.z) < 1.5 && far < near + (d.want ? 0.4 : 0); d.want = want; d.k ??= want ? 1 : 0;
    d.k = Math.min(1, Math.max(0, d.k + (want ? dt : -dt) * 1.5)); if (d.shadow && jumped) d.k = want ? 1 : 0; const e = d.k * d.k * (3 - 2 * d.k); d.leaves.forEach((q) => (q.group.rotation.y = q.open * e));
    // Its shadow turns along: every frame on a fast device, in four steps on a slow one
    if (d.shadow) { const s = light.level >= 2 ? d.k : Math.floor(d.k * 4); if (s !== d.drawn) { d.drawn = s; renderer.shadowMap.needsUpdate = true; } }
  }));
  light.update(dt); mirrors.update(floorOf(player.floor), player.room, light.level); light.render(dt); refresh();
  if ((mapAt += raw) > 0.08) { mapAt = 0; drawMap(); }
  // Lower the drawing resolution if this phone cannot keep up.
  frames++; acc += raw;
  if (document.hidden || !player.enabled) slow = fast = frames = acc = 0;
  if (acc > 1.5) { const ms = (acc / frames) * 1000; slow = ms > 38 ? slow + 1 : 0; fast = ms < 21 ? fast + 1 : 0; if (slow >= 2) { slow = 0; stepDown(); } else if (fast >= 4) { fast = 0; stepUp(); } window.tour.ms = ms; frames = acc = 0; }
}
window.tour = { setQuality, light, player, floors, renderer, scene, camera, goFloor, refresh, frame, get ratio() { return ratio; } };
load().then(async () => {
  mark('built');
  light.ready(floors); player.setWorld(floors); goFloor('ground'); const q = /[?&]quality=(\d)/.exec(location.search); if (q) { setQuality(Math.min(touch ? 1 : 3, +q[1])); settled = true; }
  mark('lit'); await renderer.compileAsync(scene, camera);
  // The higher quality levels draw into their own buffer first, which needs its own version of every shader
  if (light.composer) { renderer.setRenderTarget(light.composer.renderTarget1); const both = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); await both; }
  mark('compiled');
  // Draw everything once, unseen, and take the reflections of the entrance, so the first step outside does not pause
  if (light.composer) {
    const shown = floors.map((f) => f.group.visible), loose = []; floors.forEach((f) => (f.group.visible = true)); scene.traverse((o) => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; loose.push(o); } });
    renderer.setRenderTarget(light.composer.renderTarget1); renderer.render(scene, camera); renderer.setRenderTarget(null); loose.forEach((o) => (o.frustumCulled = true)); floors.forEach((f, i) => (f.group.visible = shown[i]));
    light.prepare(floors.map((f) => [f, (f.data.rooms || []).find((r) => r.name === 'Entrance')]).find((q) => q[1]));
  }
  // Send every surface to the graphics chip now, so nothing pauses when the main door opens or a new room comes into view
  const sent = new Set(); scene.traverse((o) => { if (o.isMesh) for (const k of ['map', 'normalMap', 'roughnessMap', 'alphaMap']) { const t = o.material[k]; if (t && !sent.has(t)) { sent.add(t); renderer.initTexture(t); } } }); mark('surfaces'); frame(); mark('first frame');
  renderer.setAnimationLoop(frame);
  $('start').disabled = false; $('start').textContent = 'Start walking'; document.body.dataset.ready = '1';
});
