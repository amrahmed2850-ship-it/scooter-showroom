// Photo studio: softboxes for reflections, one key light with real shadow, transparent background.
import * as THREE from 'three';
const softbox = (w, h, i, pos, col = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0.5, 0); return m; };
export const studio = renderer => {
  const s = new THREE.Scene(); s.background = new THREE.Color('#8b9097').multiplyScalar(0.55);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: '#77736d' })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.6; s.add(floor);
  s.add(softbox(6, 2.2, 9, [0, 5, 0]), softbox(1.1, 4, 7, [4, 2, 3.5]), softbox(1.1, 4, 6, [-4, 2, 3.5]), softbox(5, 0.7, 6, [0, 2.6, -5]), softbox(1.2, 3, 4, [5, 1.5, -2]), softbox(3.5, 0.35, 5, [0, 1.2, 5]));
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.02).texture; g.dispose(); return t;
};
export const makeScene = canvas => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.environment = studio(renderer); scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight('#fff6ea', 1.6); key.position.set(1.2, 4, 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 1, far: 8 }); key.shadow.radius = 6; key.shadow.normalBias = 0.02; scene.add(key);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.28 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(0.5, 'rgba(0,0,0,.26)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.002; scene.add(blob);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
  return { renderer, scene, camera };
};
