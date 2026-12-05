# Vehicle garage

A browser/WebView Three.js module converted from the standalone Highland Trails garage prototype. It preserves the procedural workshop, wall decals, warning stickers, roller shutter, workbench, tyre racks, forest-view window texture, lit turntable and optional floor reflection.

## Usage

Use a browser build that resolves `three` and `three/addons/` from the existing Three.js 0.160.1 dependency. The host container needs a nonzero width and height.

```js
import { createVehicleGarage } from './src/garage/vehicle-garage.js';

const garage = createVehicleGarage(document.querySelector('#garage'), {
  quality: 'low', // use 'high' for reflections and shadows
  spin: false
});

// Either load a GLB:
await garage.loadGLB('/assets/vehicles/example.glb'); // replace with an actual path

// Or use a dedicated preview instance of an existing model:
// garage.setVehicle(previewModel);

garage.setLights(true);
garage.setSpin(true);
// On leaving the garage:
garage.dispose();
```

The module owns its scene, renderer, camera, animation loop and controls. `setVehicle(object, {fit: true})` reparents the supplied object, so use a dedicated preview instance rather than a live physics vehicle. It does not dispose borrowed model resources by default. Models loaded by `loadGLB` are owned and disposed by the garage. Do not share resources from owned models with live vehicles.

The returned object exposes `garage`, `scene`, `renderer`, `camera`, `controls`, `platform`, `vehicleRoot`, `setVehicle`, `clearVehicle`, `loadGLB`, `setQuality`, `setLights`, `setSpin`, `resetView`, `resize` and `dispose`.

## Integration status

This is a standalone module on a separate branch, not a replacement of the existing game garage yet. It uses DOM and WebGL APIs, not native React Native rendering. The existing offline WebView game bundler must also bundle this module and its Three.js addons before in-game integration. The JavaScript was syntax-checked, but browser rendering, mobile FPS and actual vehicle fit have not yet been tested.


## Garage UI

`garage-ui.js` exports `mountGarageUI(container, options)`. Use the same positioned container as the 3D garage. Supply the actual vehicle list, optional thumbnail URLs, verified 0–100 stat values, profile name, save availability, and callbacks:

```js
import { mountGarageUI } from './garage-ui.js';
const ui = mountGarageUI(container, {
  vehicles: vehicleCatalogue, // [{name, description, thumbnail?, stats?}]
  selectedIndex: 0,
  canContinue: hasSave,
  onSelect: async (vehicle, index) => { /* load dedicated preview model */ },
  onAction: async (action, {vehicle, index}) => { /* route to game feature */ }
});
// ui.setVehicles(list, index), ui.setActiveMode(mode), ui.setCanContinue(value)
// ui.dispose() when leaving the screen
```

Actions: garage, explore, missions, multiplayer, continue, start, customize, paint, upgrades, parts, interior, bell, profile, settings. The multiplayer action is also used by the Friends icon. Return false to reject an action. The UI does not invent stats, profiles, thumbnails or saved games; these must come from the host. Continue is disabled if no save is supplied.

### Local preview

From repository root, install dependencies (`npm install`) and run `python -m http.server 8000` (or `python3`). Open http://localhost:8000/src/garage/preview.html in a landscape browser. The import map uses the locally installed Three.js package. Use Customize to select a GLB file. Demo vehicle names are placeholders for actual catalogue entries; the standalone preview does not contain game vehicle assets. Settings controls the actual garage renderer. Other game actions show an explicit preview-only message until connected.

The new layout does not replace the current game menu. Syntax checked; live browser rendering and touch layout still need device testing.
