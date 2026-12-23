// عارض الـ3D: تحميل موديل، دوران، زوايا، نور. بيرسم بس لما حاجة تتغيّر.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { makeScene } from './stage.js';
import { build } from './scooters.js';

const ANG = { q: [0.85, 1.32], s: [0, 1.45], f: [Math.PI / 2, 1.42], b: [-0.95, 1.28] }; // [الدوران، الميل]
export const viewer = (canvas, { calm, touched }) => {
  const { renderer, scene, camera } = makeScene(canvas), ctl = new OrbitControls(camera, canvas), sph = new THREE.Spherical(), C = new THREE.Vector3(0, 0.63, 0);
  let bike = null, id = null, lit = false, goal = null, dirty = true, visible = true, dist = 4, last = 0;
  ctl.target.copy(C); ctl.enablePan = ctl.enableZoom = false; ctl.enableDamping = !calm; ctl.minPolarAngle = 0.7; ctl.maxPolarAngle = 1.52; ctl.autoRotate = !calm; ctl.autoRotateSpeed = 0.9;
  const put = (t, p) => { camera.position.setFromSpherical(sph.set(dist, p, t)).add(C); camera.lookAt(C); dirty = true; };
  ctl.addEventListener('start', () => { goal = null; ctl.autoRotate = false; touched(); }); ctl.addEventListener('change', () => { dirty = true; });
  const size = () => { const r = canvas.parentElement.getBoundingClientRect(); if (!r.width) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; const k = 2 * Math.tan(camera.fov * Math.PI / 360); dist = Math.max(1.62 / k, 2.12 / k / camera.aspect / (r.width > 860 ? 0.64 : 1)) + 0.35; camera.updateProjectionMatrix(); sph.setFromVector3(camera.position.clone().sub(C)); put(sph.theta, sph.phi); };
  put(...ANG.q); new ResizeObserver(size).observe(canvas.parentElement); new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(canvas); size();
  const near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
  renderer.setAnimationLoop(now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!visible) return;
    if (goal) { sph.setFromVector3(camera.position.clone().sub(C)); const t = near(sph.theta, goal[0]), k = calm ? 1 : 1 - Math.exp(-6 * dt); put(sph.theta + (t - sph.theta) * k, sph.phi + (goal[1] - sph.phi) * k); if (Math.abs(t - sph.theta) < 0.004) goal = null; } else ctl.update(dt);
    if (dirty) { renderer.render(scene, camera); dirty = false; }
  });
  return {
    get lit() { return lit; },
    load(next, k) { if (next === id) return this.paint(k); id = next; if (bike) { scene.remove(bike.model); bike.dispose(); } bike = build(id, k); bike.lights(lit); scene.add(bike.model); dirty = true; },
    paint(k) { const M = bike.M; M.paint.color.set(k.paint); M.paint2.color.set(k.paint2 ?? k.paint); M.accent.color.set(k.accent ?? '#c8102e'); M.seat.color.set(k.seat ?? '#17181b'); dirty = true; },
    look(v) { ctl.autoRotate = false; goal = ANG[v]; }, toggle() { lit = !lit; bike.lights(lit); dirty = true; return lit; },
  };
};
