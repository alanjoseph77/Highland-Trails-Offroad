# Alpine Expedition V2.1

Converted from Highland_Trails_Alpine_Expedition_V2_1_Loading_Fix.html. The original terrain generation, six zone anchors, vehicle physics, convoy, particles, controls and mobile quality settings are retained. This branch is independent of the garage and button-ui branches.

## Run the separate preview
From repository root:
```sh
npm install
python -m http.server 8000
```
Open http://localhost:8000/src/alpine-expedition/index.html in a WebGL-capable browser. The import map uses the repository's installed Three.js package rather than public CDNs.

## Build offline
```sh
node scripts/build-alpine-expedition.cjs
```
Outputs in build/alpine-expedition:
- Alpine_Expedition_Offline.html — standalone HTML with Three.js embedded, no runtime network download.
- alpine-expedition.generated.js — default export of the complete HTML, suitable as a React Native WebView source (after importing into the app and configuring its WebView).

An optional first argument selects a different output directory. Generated files are not committed. The source entry point is alpine-expedition.js and the standalone page calls startAlpineExpedition() once. This entry point owns the whole document and is not a drop-in world-extension module; use a dedicated WebView or page. Integrating it with the existing vehicle models, shared physics and main game menu is separate work.

## Verification
Source JavaScript and build script syntax checked. Offline build and mobile WebGL rendering have not been executed here. Removing remote downloads addresses one potential startup failure, but does not guarantee that terrain generation or GPU memory usage will fit every phone. No existing game files or package scripts changed.
