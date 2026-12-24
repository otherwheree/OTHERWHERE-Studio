# OTHERWHERE — The Dreamcore Animation Studio

OTHERWHERE is an experimental, mobile-friendly browser prototype and an AI-readable production kit for creating original surreal / dreamcore 3D stories.

## Current status

This repository is an early foundation, not a finished animation studio.

- The current preview uses Three.js and procedural placeholder geometry for the Narrator.
- A sculpted-character manifest schema and GLB loader foundation are now available; they are not yet connected to the preview.
- The Narrator's JSON file is a concept specification; it is not yet loaded by the renderer.
- Scene and story files describe production data. They do not yet drive an automatic text-to-animation pipeline.
- No finished character rig, animation export pipeline, bundled models, music, or textures are included.

## Preview

Open the GitHub Pages site (when Pages deployment is enabled) or serve this folder from a local HTTP server. The project uses JavaScript modules, so opening `index.html` directly with a `file://` URL may fail.

The preview imports Three.js v0.170.0 and OrbitControls from jsDelivr, so an internet connection is required for those dependencies.

On a phone, open the hosted preview in a modern browser with WebGL support. Drag to rotate the view and use pinch gestures to zoom.

## Project structure

- `src/main.js` — Three.js prototype and render loop.
- `src/character-loader.js` — loads custom sculpted GLB characters and exposes their animation clips.
- `src/style.css` — responsive presentation.
- `data/narrator.json` — Narrator concept and continuity rules.
- `schemas/` — JSON schemas and example scene data, including the sculpted-character manifest.
- `data/characters/` — character manifest templates.
- `docs/SCULPTED_CHARACTER_PIPELINE.md` — modelling, rigging, GLB export, and runtime workflow.
- `docs/VISUAL_BIBLE.md` — visual and storytelling rules.
- `docs/ROADMAP.md` — planned development stages.
- `LICENSES_AND_ASSETS.md` — asset provenance and licensing policy.

## Design direction

Dreamlike wonder slowly turns into existential unease. Keep characters readable and consistent; make the uncanny feeling come from behaviour, timing, context, and carefully chosen anomalies rather than random visual noise.

## Portability

The intended deliverable is a ZIP that can be shared with different AI assistants. GitHub is used for development, backup, and optional hosted preview; it is not intended to be a required account for using the final ZIP.

## License

See [LICENSES_AND_ASSETS.md](./LICENSES_AND_ASSETS.md). A formal project-wide software license has not yet been selected.
