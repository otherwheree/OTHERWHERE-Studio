# Sculpted Character Pipeline

OTHERWHERE uses **unique sculpted models**, not one shared procedural body template.

## The asset format

- Primary runtime format: **GLB** (a single-file form of glTF).
- Each character has its own model, silhouette, proportions, face, surface details, and materials.
- A character manifest in JSON describes the model path, scale, rig status, animation clips, and continuity notes.
- The browser loads the GLB through Three.js and the GLTFLoader.

## Separation of responsibilities

1. **Sculpting / modelling:** create or obtain the unique 3D mesh in a compatible 3D authoring tool. Blender can be used later on a capable computer; it is not required to run the studio.
2. **Rigging:** add a skeleton when the character needs articulated movement. Unusual creatures may use custom rigs rather than a standard humanoid rig.
3. **Export:** export a GLB with materials and, when available, animation clips.
4. **Studio runtime:** load the GLB, display it, expose its animation clips, and place it into scenes.
5. **Continuity:** keep the character manifest and visual notes beside the model so different AI assistants can understand the intended design.

## Current implementation

- `schemas/character.schema.json` defines the manifest structure.
- `src/character-loader.js` loads a GLB, prepares meshes, exposes animation clips, and provides an update/dispose API.
- The existing preview still shows its old temporary procedural proxy. The loader is a separate foundation module and is not wired into the preview yet.
- No finished sculpted model or rig is included at this stage.

## Mobile constraints

- Prefer one GLB per character.
- Keep texture sizes and polygon counts modest for phone browsers.
- Use compressed textures / geometry only after a basic model loads reliably.
- Load characters on demand rather than loading every asset at startup.
- Avoid expensive real-time effects on mobile.

## Next milestones

1. Add a character manifest and a clear empty asset location.
2. Add a model-selection panel and connect it to the loader.
3. Verify a small test GLB on a phone.
4. Add rig inspection and animation controls.
5. Replace temporary preview content only when the correct character asset is ready.
