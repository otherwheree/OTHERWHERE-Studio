import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Loads one custom sculpted GLB character.
 * The model is authored externally; this module handles browser loading,
 * scene setup, and optional animation playback.
 */
export async function loadSculptedCharacter(manifest, options = {}) {
  if (!manifest || typeof manifest !== 'object') {
    throw new TypeError('A character manifest is required.');
  }

  const model = manifest.model;
  if (!model || model.format !== 'glb' || typeof model.src !== 'string' || !model.src.trim()) {
    throw new Error('Character manifest needs model.src and model.format "glb".');
  }

  const loader = options.loader || new GLTFLoader();
  const gltf = await loader.loadAsync(model.src);
  const root = gltf.scene;

  if (!root) {
    throw new Error('The GLB file did not contain a scene.');
  }

  root.name = manifest.display_name || manifest.character_id || 'Sculpted Character';
  root.scale.setScalar(Number.isFinite(model.scale) && model.scale > 0 ? model.scale : 1);
  if (Number.isFinite(model.rotation_y)) root.rotation.y = model.rotation_y;

  root.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    if (object.material) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        material.side = THREE.FrontSide;
      }
    }
  });

  const mixer = gltf.animations.length ? new THREE.AnimationMixer(root) : null;

  return {
    root,
    mixer,
    clips: gltf.animations,
    play(clipName, options = {}) {
      if (!mixer) return null;
      const clip = gltf.animations.find((item) => item.name === clipName);
      if (!clip) {
        console.warn(`Animation clip not found: ${clipName}`);
        return null;
      }
      const action = mixer.clipAction(clip);
      action.reset();
      action.setLoop(
        options.loop === false ? THREE.LoopOnce : THREE.LoopRepeat,
        options.loop === false ? 1 : Infinity
      );
      if (options.loop === false) action.clampWhenFinished = true;
      action.play();
      return action;
    },
    update(deltaSeconds) {
      if (mixer && Number.isFinite(deltaSeconds)) mixer.update(deltaSeconds);
    },
    dispose() {
      if (mixer) mixer.stopAllAction();
      root.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry?.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) material?.dispose();
      });
    }
  };
}
