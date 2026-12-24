import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const stage = document.querySelector('#stage');
const errorBox = document.querySelector('#error');

try {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x080b22, 0.055);

  const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 1.55, 7.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0x9ba9ff, 0x101020, 2.0));
  const key = new THREE.DirectionalLight(0xd8d5ff, 2.6);
  key.position.set(-3, 5, 4);
  scene.add(key);
  const rim = new THREE.PointLight(0x625dff, 22, 10);
  rim.position.set(2, 2, -2);
  scene.add(rim);

  const toon = (color) => new THREE.MeshToonMaterial({ color });
  const narrator = new THREE.Group();
  scene.add(narrator);

  const addShape = (geometry, material, pos, scale) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...pos);
    if (scale) mesh.scale.set(...scale);
    narrator.add(mesh);
    return mesh;
  };

  // Simple, deliberately abstract silhouette: a temporary proxy, not the final model.
  const black = toon(0x05060d);
  const dark = toon(0x101326);
  addShape(new THREE.SphereGeometry(0.63, 24, 18), black, [0, 1.95, 0], [0.78, 1.0, 0.68]);
  addShape(new THREE.CapsuleGeometry(0.72, 1.25, 5, 12), black, [0, 0.45, 0], [1.05, 1.0, 0.58]);
  addShape(new THREE.SphereGeometry(0.38, 20, 16), dark, [-0.52, 0.65, 0.03], [0.8, 1.5, 0.8]);
  addShape(new THREE.SphereGeometry(0.38, 20, 16), dark, [0.52, 0.65, 0.03], [0.8, 1.5, 0.8]);

  // Two pale, watchful eyes.
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe9e8ff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090b1a });
  for (const x of [-0.22, 0.22]) {
    addShape(new THREE.SphereGeometry(0.105, 16, 12), eyeMat, [x, 2.0, 0.56], [1.0, 0.72, 0.35]);
    addShape(new THREE.SphereGeometry(0.045, 12, 10), pupilMat, [x, 2.0, 0.60], [1.0, 1.0, 0.4]);
  }

  // Strange embroidered eye motifs on the coat.
  const motifMat = new THREE.MeshBasicMaterial({ color: 0xb98bff });
  for (const x of [-0.36, 0.36]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 28), motifMat);
    ring.position.set(x, 0.48, 0.55);
    narrator.add(ring);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), eyeMat);
    pupil.position.set(x, 0.48, 0.57);
    narrator.add(pupil);
  }

  // Floating star-like points create a quiet dreamlike space.
  const starsGeo = new THREE.BufferGeometry();
  const starPositions = [];
  for (let i = 0; i < 240; i++) {
    starPositions.push((Math.random() - 0.5) * 18, Math.random() * 10 - 2, -Math.random() * 12 - 2);
  }
  starsGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xb8c6ff, size: 0.035 }));
  scene.add(stars);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 4.5;
  controls.maxDistance = 10;
  controls.target.set(0, 1.25, 0);
  controls.update();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    narrator.position.y = Math.sin(t * 0.8) * 0.035;
    narrator.rotation.y = Math.sin(t * 0.22) * 0.08;
    stars.rotation.y = t * 0.006;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  });
} catch (error) {
  errorBox.textContent = 'The 3D preview could not start. Try a modern browser with WebGL enabled.';
  console.error(error);
}
