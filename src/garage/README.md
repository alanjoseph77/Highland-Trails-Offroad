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
