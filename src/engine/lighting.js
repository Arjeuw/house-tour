// Light in the house: evening sun with soft shadows, one shadow-casting lamp that follows the visitor
// from room to room, reflections captured in each room, ambient occlusion, sunlight you can see in the air,
// bloom on lamps, and ACES tone mapping.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { makeEnvironment } from './environment.js';

// ---------- reflections that line up with the room ----------
// A captured room is treated as a box, so a window or ceiling light is mirrored at its true place in the floor.
const probe = { uProbePos: { value: new THREE.Vector3() }, uProbeMin: { value: new THREE.Vector3() }, uProbeMax: { value: new THREE.Vector3() } };
{
  const key = 'envmap_physical_pars_fragment', line = 'reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );';
  const src = THREE.ShaderChunk[key];
  if (!src.includes(line)) console.warn('Room-aligned reflections are off: this Three.js version words its shader differently.');
  THREE.ShaderChunk[key] = src.replace('#ifdef USE_ENVMAP', `#ifdef USE_ENVMAP
  #ifdef STANDARD
  uniform vec3 uProbePos, uProbeMin, uProbeMax;
  vec3 alignToRoom( vec3 dir ) {
    vec3 p = cameraPosition + ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
    if ( uProbeMax.x <= uProbeMin.x || any( lessThan( p, uProbeMin - 0.12 ) ) || any( greaterThan( p, uProbeMax + 0.12 ) ) ) return dir;
    vec3 a = ( uProbeMax - p ) / dir, b = ( uProbeMin - p ) / dir, m = max( a, b );
    return normalize( p + dir * max( min( min( m.x, m.y ), m.z ), 0.0 ) - uProbePos );
  }
  #else
  vec3 alignToRoom( vec3 dir ) { return dir; }   // plain materials keep the simple version
  #endif`).replace(line, `${line}\n reflectVec = alignToRoom( reflectVec );`).replace('return envMapColor.rgb * envMapIntensity;', '#ifdef STANDARD\n return envMapColor.rgb * envMapIntensity * 2.1;   // lamps and windows are far brighter than the room, so their mirror image is lifted\n#else\n return envMapColor.rgb * envMapIntensity;\n#endif');
}
export const followRoom = (m) => { if (m.isMeshStandardMaterial && !m.userData.room) { m.userData.room = true; m.onBeforeCompile = shareProbe; } return m; };
function shareProbe(shader) { Object.assign(shader.uniforms, probe); }

// ---------- ambient occlusion and sunlight in the air, worked out from the depth image ----------
const quadVertex = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const common = `
  varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uProjInv; uniform vec2 uPx;
  vec3 viewAt( vec2 uv ) { vec4 q = uProjInv * vec4( vec3( uv, texture2D( tDepth, uv ).r ) * 2.0 - 1.0, 1.0 ); return q.xyz / q.w; }`;
const airShader = `${common}
  uniform sampler2D tSun; uniform mat4 uCam, uSunMatrix; uniform vec3 uSunDir, uBoxMin, uBoxMax; uniform float uProjY, uAspect, uTime, uDust;
  float hash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
  float noise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
    return mix( mix( mix( hash( i ), hash( i + vec3( 1, 0, 0 ) ), f.x ), mix( hash( i + vec3( 0, 1, 0 ) ), hash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
                mix( mix( hash( i + vec3( 0, 0, 1 ) ), hash( i + vec3( 1, 0, 1 ) ), f.x ), mix( hash( i + vec3( 0, 1, 1 ) ), hash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
  void main() {
    vec3 P = viewAt( vUv ); float ign = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
    // Occlusion: how much nearby geometry rises above this surface
    vec3 r = viewAt( vUv + vec2( uPx.x, 0 ) ) - P, l = P - viewAt( vUv - vec2( uPx.x, 0 ) ), t = viewAt( vUv + vec2( 0, uPx.y ) ) - P, b = P - viewAt( vUv - vec2( 0, uPx.y ) );
    vec3 N = normalize( cross( abs( r.z ) < abs( l.z ) ? r : l, abs( t.z ) < abs( b.z ) ? t : b ) );
    const float R = 0.42; float sum = 0.0, rad = min( 0.25, R * uProjY * 0.5 / max( 0.2, - P.z ) ), bias = 0.012 + 0.004 * - P.z;
    for ( int i = 0; i < 14; i ++ ) {
      float a = ign * 6.2831 + float( i ) * 2.39996, q = sqrt( ( float( i ) + 0.5 ) / 14.0 ) * rad;
      vec3 v = viewAt( vUv + vec2( cos( a ) / uAspect, sin( a ) ) * q ) - P; float vv = dot( v, v ), f = max( R * R - vv, 0.0 );
      sum += f * f * f * max( ( dot( v, N ) - bias ) / ( 0.0004 + vv ), 0.0 );
    }
    float ao = - P.z > 40.0 ? 1.0 : max( 0.0, 1.0 - sum * 1.5 / ( pow( R, 6.0 ) * 14.0 ) * R );
    // Sunlight in the air: walk along the view ray and count the lit points
    vec3 eye = uCam[ 3 ].xyz, far = ( uCam * vec4( P, 1.0 ) ).xyz, dir = far - eye; float len = min( length( dir ), 13.0 ); dir = normalize( dir );
    float air = 0.0, stepLen = len / 20.0;
    for ( int i = 0; i < 20; i ++ ) {
      vec3 p = eye + dir * ( ( float( i ) + ign ) * stepLen ); if ( any( lessThan( p, uBoxMin ) ) || any( greaterThan( p, uBoxMax ) ) ) continue;
      vec3 s = ( uSunMatrix * vec4( p, 1.0 ) ).xyz * 0.5 + 0.5;
      if ( s.z < textureLod( tSun, s.xy, 0.0 ).r + 0.0006 ) air += 0.55 + 0.9 * noise( p * 2.3 + vec3( uTime * 0.05, - uTime * 0.03, uTime * 0.04 ) );
    }
    float g = 0.55, c = dot( dir, uSunDir ), phase = ( 1.0 - g * g ) / pow( 1.0 + g * g - 2.0 * g * c, 1.5 );
    gl_FragColor = vec4( ao, air * stepLen * uDust * ( 0.45 + 0.55 * phase ), - P.z, 1.0 );
  }`;
const smoothShader = `varying vec2 vUv; uniform sampler2D tAir; uniform vec2 uDir;
  void main() { vec4 c = texture2D( tAir, vUv ); vec2 sum = c.rg; float w = 1.0;
    for ( int i = - 3; i <= 3; i ++ ) { if ( i == 0 ) continue; vec4 s = texture2D( tAir, vUv + uDir * float( i ) ); float k = exp( - float( i * i ) * 0.12 ) * step( abs( s.b - c.b ), 0.06 + c.b * 0.03 ); sum += s.rg * k; w += k; }
    gl_FragColor = vec4( sum / w, c.b, 1.0 ); }`;
const mergeShader = `varying vec2 vUv; uniform sampler2D tDiffuse, tAir; uniform vec3 uSunColor;
  void main() { vec4 c = texture2D( tDiffuse, vUv ), a = texture2D( tAir, vUv ); float bright = smoothstep( 1.0, 2.2, max( c.r, max( c.g, c.b ) ) );
    gl_FragColor = vec4( c.rgb * mix( a.r, 1.0, bright ) + uSunColor * a.g, 1.0 ); }`;

class AirPass extends Pass {
  constructor(camera, sun) {
    super(); this.camera = camera; this.sun = sun;
    const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.a = new THREE.WebGLRenderTarget(2, 2, o); this.b = new THREE.WebGLRenderTarget(2, 2, o);
    const mat = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: quadVertex, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.air = mat(airShader, { tDepth: { value: null }, tSun: { value: sun.depth }, uProjInv: { value: camera.projectionMatrixInverse }, uCam: { value: camera.matrixWorld }, uSunMatrix: { value: sun.matrix }, uSunDir: { value: sun.dir }, uBoxMin: { value: new THREE.Vector3(-5.05, -0.5, -0.2) }, uBoxMax: { value: new THREE.Vector3(8.2, 9.4, 5.2) }, uPx: { value: new THREE.Vector2() }, uProjY: { value: 1 }, uAspect: { value: 1 }, uTime: { value: 0 }, uDust: { value: 0.02 } });
    this.smooth = mat(smoothShader, { tAir: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.merge = mat(mergeShader, { tDiffuse: { value: null }, tAir: { value: this.a.texture }, uSunColor: { value: new THREE.Color('#ffdca8') } });
    this.quad = new FullScreenQuad();
  }
  setSize(w, h) { const W = Math.max(2, Math.round(w / 2)), H = Math.max(2, Math.round(h / 2)); this.a.setSize(W, H); this.b.setSize(W, H); this.air.uniforms.uPx.value.set(1 / W, 1 / H); }
  render(renderer, writeBuffer, readBuffer, dt) {
    const u = this.air.uniforms, go = (m, target) => { this.quad.material = m; renderer.setRenderTarget(target); this.quad.render(renderer); };
    u.tDepth.value = readBuffer.depthTexture; u.uProjY.value = this.camera.projectionMatrix.elements[5]; u.uAspect.value = this.camera.aspect; u.uTime.value += dt || 0.016;
    go(this.air, this.a);
    const s = this.smooth.uniforms, px = u.uPx.value; s.tAir.value = this.a.texture; s.uDir.value.set(px.x, 0); go(this.smooth, this.b); s.tAir.value = this.b.texture; s.uDir.value.set(0, px.y); go(this.smooth, this.a);
    this.merge.uniforms.tDiffuse.value = readBuffer.texture; go(this.merge, this.renderToScreen ? null : writeBuffer);
  }
}

// ---------- the whole set-up ----------
export class HouseLight {
  constructor(renderer, scene, camera, phone) {
    Object.assign(this, { renderer, scene, camera, phone, level: phone ? 1 : 3, rooms: new Map(), room: null });
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
    this.base = makeEnvironment(renderer); scene.environment = this.base; scene.environmentIntensity = 0.5;
    this.sky = new THREE.HemisphereLight('#fbfaf8', '#d3cabd', 0.66); scene.add(this.sky);
    // Evening sun from the side passage and rear, as in the terrace, dining, Bedroom 1 and stairs2 photos
    const sun = this.sunLight = new THREE.DirectionalLight('#ffd6a0', 3.4), at = new THREE.Vector3(1.5, 3.5, 2.5), dir = new THREE.Vector3(-0.5, 0.52, 0.86).normalize();
    sun.position.copy(at).addScaledVector(dir, 24); sun.target.position.copy(at); sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1536 : 4096); sun.shadow.radius = 5; sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.015;
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 9, bottom: -9, near: 4, far: 46 }); sun.shadow.camera.updateProjectionMatrix(); scene.add(sun, sun.target);
    // The lamp of the room the visitor is in
    const lamp = this.lamp = new THREE.PointLight('#fff0dd', 0, 9, 1.6); lamp.castShadow = !phone; lamp.shadow.mapSize.setScalar(512); lamp.shadow.radius = 5; lamp.shadow.bias = -0.002; lamp.shadow.normalBias = 0.03; lamp.shadow.camera.near = 0.08; scene.add(lamp);
    this.sunDir = dir;
  }

  // Once the house exists: decide what casts shadows, and take the sun's view of the house for the light in the air.
  ready(floors) {
    const { scene, renderer } = this;
    scene.traverse((o) => {
      if (!o.isMesh) return; const m = o.material, clear = m.transparent || m.isMeshBasicMaterial;
      o.castShadow = !clear && !o.userData.moving; o.receiveShadow = !!m.isMeshStandardMaterial; followRoom(m);
    });
    renderer.shadowMap.needsUpdate = true;
    if (!this.phone) {
      const c = this.sunLight.shadow.camera.clone(), size = 2048, rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType) }), hidden = [];
      c.position.copy(this.sunLight.position); c.lookAt(this.sunLight.target.position); c.updateMatrixWorld(true);
      scene.traverse((o) => { if (o.isMesh && !o.castShadow && o.visible) { hidden.push(o); o.visible = false; } });
      const keep = scene.overrideMaterial; scene.overrideMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null); scene.overrideMaterial = keep; hidden.forEach((o) => (o.visible = true));
      this.sunView = { depth: rt.depthTexture, matrix: new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), dir: this.sunDir };
      this.buildComposer();
    }
    this.floors = floors;
  }

  buildComposer() {
    const w = innerWidth, h = innerHeight, rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.composer = new EffectComposer(this.renderer, rt); 
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass((this.air = new AirPass(this.camera, this.sunView)));
    this.composer.addPass((this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.2, 0.55, 1.25)));
    this.composer.addPass(new OutputPass());
    this.resize();
  }
  resize() { if (this.composer) { const c = this.renderer.domElement; this.composer.setPixelRatio(1); this.composer.setSize(c.width, c.height); } }   // exact canvas pixels, so no thin line appears at an edge

  // Reflections and lamp for one room. The first visit captures the room, later visits reuse it.
  capture(floor, r) {
    const xs = r.poly.map((q) => q[0]), ys = r.poly.map((q) => q[1]), z = floor.data.z + (r.z || 0), high = r.ceiling || (r.outdoor ? 6 : floor.data.ceiling || 3);
    let cx = 0, cy = 0; const n = 7, inside = (x, y) => { let c = false; const p = r.poly; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; }, x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let k = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = x0 + ((i + 0.5) / n) * (x1 - x0), y = y0 + ((j + 0.5) / n) * (y1 - y0); if (inside(x, y)) { cx += x; cy += y; k++; } } cx /= k || 1; cy /= k || 1;
    const e = { min: new THREE.Vector3(x0, z, y0), max: new THREE.Vector3(x1, z + high, y1), pos: new THREE.Vector3(cx, z + Math.min(1.35, high * 0.5), cy), lamp: r.lamp ? new THREE.Vector3(r.lamp[0], z + r.lamp[2], r.lamp[1]) : new THREE.Vector3(cx, z + Math.min(high - 0.35, 2.02), cy), power: r.outdoor ? 0 : 1.75 + Math.min(1.0, (x1 - x0) * (y1 - y0) * 0.075), shine: r.outdoor ? 1.15 : (x1 - x0) * (y1 - y0) < 5 ? 0.72 : 0.5 };
    this.lamp.position.copy(e.lamp); this.lamp.intensity = e.power; this.renderer.shadowMap.needsUpdate = true;
    if (!this.cube) { this.cube = new THREE.WebGLCubeRenderTarget(this.phone ? 64 : 128, { type: THREE.HalfFloatType }); this.cubeCam = new THREE.CubeCamera(0.05, 60, this.cube); this.scene.add(this.cubeCam); this.filter = new THREE.PMREMGenerator(this.renderer); }
    probe.uProbeMax.value.copy(probe.uProbeMin.value); this.scene.environment = this.base; this.cubeCam.position.copy(e.pos); this.cubeCam.update(this.renderer, this.scene);
    e.env = this.filter.fromCubemap(this.cube.texture).texture; return e;
  }
  // Takes the reflections of a room ahead of time, then puts lamp and surroundings back
  prepare(where) {
    if (!where || this.level === 0) return; const [floor, r] = where, id = floor.id + '/' + r.id; if (this.rooms.has(id)) return;
    const at = this.lamp.position.clone(), k = this.lamp.intensity, env = this.scene.environment, keep = [probe.uProbePos, probe.uProbeMin, probe.uProbeMax].map((u) => [u, u.value.clone()]);
    this.rooms.set(id, this.capture(floor, r)); this.lamp.position.copy(at); this.lamp.intensity = k; this.scene.environment = env; keep.forEach(([u, v]) => u.value.copy(v)); this.renderer.shadowMap.needsUpdate = true;
  }
  enter(floor, r) {
    if (!floor || !r || this.level === 0) return; const id = floor.id + '/' + r.id; if (id === this.room) return; this.room = id;
    if (!this.rooms.has(id)) this.rooms.set(id, this.capture(floor, r)); const e = this.rooms.get(id);
    this.scene.environment = e.env; probe.uProbePos.value.copy(e.pos); probe.uProbeMin.value.copy(e.min); probe.uProbeMax.value.copy(e.max);
    this.scene.environmentIntensity = e.shine; this.next = e; this.fade = 0;
  }
  // The old lamp dims, jumps to the new room, and brightens again
  update(dt) {
    const e = this.next; if (!e) return; this.fade += dt * 4.5;
    if (this.fade < 1) { this.lamp.intensity = Math.min(this.lamp.intensity, (this.power || 0) * (1 - this.fade)); return; }
    if (!this.lamp.position.equals(e.lamp) || !e.placed) { this.rooms.forEach((q) => (q.placed = false)); e.placed = true; this.lamp.position.copy(e.lamp); this.renderer.shadowMap.needsUpdate = true; }
    this.lamp.intensity = e.power * Math.min(1, this.fade - 1); if (this.fade >= 2) { this.power = e.power; this.lamp.intensity = e.power; this.next = null; }
  }

  setLevel(n) { this.level = n; if (this.air) { this.air.enabled = n >= 3; } }
  render(dt) { if (this.composer && this.level >= 2) this.composer.render(dt); else this.renderer.render(this.scene, this.camera); }
}
