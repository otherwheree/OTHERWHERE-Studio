import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadSculptedCharacter } from './character-loader.js';

const stage = document.querySelector('#stage');
const errorBox = document.querySelector('#error');
const modelInput = document.querySelector('#model-file');
const manifestInput = document.querySelector('#manifest-file');
const titleNode = document.querySelector('#character-title');
const subtitleNode = document.querySelector('#character-subtitle');
const statusNode = document.querySelector('#preview-status');
const anatomyNode = document.querySelector('#anatomy-value');
const rigNode = document.querySelector('#rig-value');
const clipsNode = document.querySelector('#clips-value');
const clipSelect = document.querySelector('#clip-select');
const playButton = document.querySelector('#play-clip');
const messageNode = document.querySelector('#import-message');

let selectedManifest = null;
let loadedCharacter = null;
let modelObjectUrl = null;
let manifestFileName = '';

try {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x080b22, 0.055);
  const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 1.6, 7.4);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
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

  const placeholder = new THREE.Group();
  scene.add(placeholder);
  const darkMat = new THREE.MeshToonMaterial({ color: 0x101326 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.7, 1.25, 5, 12), darkMat);
  torso.position.y = .8; placeholder.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.52, 20, 16), darkMat);
  head.position.y = 2.15; placeholder.add(head);

  const starPositions = [];
  for (let i=0;i<220;i++) starPositions.push((Math.random()-.5)*18,Math.random()*10-2,-Math.random()*12-2);
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
  const stars = new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xb8c6ff,size:.035}));
  scene.add(stars);

  const controls = new OrbitControls(camera,renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 1.5; controls.maxDistance = 14;
  controls.target.set(0,1.2,0); controls.update();

  async function importCharacter(file) {
    if (!file) return;
    messageNode.textContent = 'Loading model…';
    errorBox.textContent = '';
    const nextUrl = URL.createObjectURL(file);
    const manifest = selectedManifest ? structuredClone(selectedManifest) : {
      character_id: file.name.replace(/\.glb$/i,'').toLowerCase().replace(/[^a-z0-9]+/g,'-'),
      display_name: file.name.replace(/\.glb$/i,''),
      model: { src: nextUrl, format: 'glb', scale: 1 },
      rig: { type: 'unknown', status: 'not assessed' },
      anatomy: { status: 'custom sculpt — visual review needed' }
    };
    manifest.model = { ...(manifest.model || {}), src: nextUrl, format: 'glb' };
    try {
      const nextCharacter = await loadSculptedCharacter(manifest);
      const box = new THREE.Box3().setFromObject(nextCharacter.root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      nextCharacter.root.position.sub(center);
      scene.add(nextCharacter.root);
      placeholder.visible = false;
      if (loadedCharacter) {
        scene.remove(loadedCharacter.root);
        loadedCharacter.dispose();
      }
      loadedCharacter = nextCharacter;
      if (modelObjectUrl) URL.revokeObjectURL(modelObjectUrl);
      modelObjectUrl = nextUrl;
      const maxDim = Math.max(size.x,size.y,size.z) || 2;
      controls.target.set(0,0,0);
      camera.position.set(0,maxDim*.25,maxDim*2.5);
      controls.minDistance = Math.max(.5,maxDim*.8);
      controls.maxDistance = maxDim*8;
      controls.update();
      titleNode.textContent = manifest.display_name || file.name;
      subtitleNode.textContent = 'Custom sculpt loaded into the preview stage.';
      statusNode.textContent = 'MODEL LOADED';
      anatomyNode.textContent = manifest.anatomy?.status || manifest.visual_notes?.silhouette || 'Visual review needed';
      rigNode.textContent = manifest.rig?.status || manifest.rig?.type || 'Not specified';
      clipsNode.textContent = nextCharacter.clips.length + ' detected';
      clipSelect.innerHTML = '';
      if (nextCharacter.clips.length) {
        for (const clip of nextCharacter.clips) {
          const option = document.createElement('option');
          option.value = clip.name; option.textContent = clip.name || 'Unnamed clip';
          clipSelect.append(option);
        }
        playButton.disabled = false;
      } else {
        clipSelect.add(new Option('No animation clips',''));
        playButton.disabled = true;
      }
      messageNode.textContent = 'Loaded successfully. Rotate the model by dragging the preview.';
    } catch (error) {
      URL.revokeObjectURL(nextUrl);
      messageNode.textContent = 'Could not load this model: ' + error.message;
      statusNode.textContent = 'IMPORT FAILED';
    }
  }

  modelInput.addEventListener('change', () => importCharacter(modelInput.files?.[0]));
  manifestInput.addEventListener('change', async () => {
    const file = manifestInput.files?.[0];
    if (!file) return;
    try {
      selectedManifest = JSON.parse(await file.text());
      manifestFileName = file.name;
      messageNode.textContent = 'Manifest loaded: ' + manifestFileName + '. Now choose its GLB model.';
      titleNode.textContent = selectedManifest.display_name || 'Character manifest ready';
      anatomyNode.textContent = selectedManifest.anatomy?.status || 'Manifest loaded';
      rigNode.textContent = selectedManifest.rig?.status || selectedManifest.rig?.type || 'Not specified';
    } catch {
      selectedManifest = null;
      messageNode.textContent = 'That JSON could not be parsed. Check the file and try again.';
    }
  });
  playButton.addEventListener('click', () => {
    if (loadedCharacter && clipSelect.value) loadedCharacter.play(clipSelect.value);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    loadedCharacter?.update(delta);
    stars.rotation.y += delta * .006;
    controls.update();
    renderer.render(scene,camera);
  }
  animate();

  addEventListener('resize',() => {
    camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  });
} catch (error) {
  errorBox.textContent='The 3D preview could not start. Try a modern browser with WebGL enabled.';
  console.error(error);
}
