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

The workshop itself lives in `garage-scene.js` (`buildGarageScene(THREE, {renderer, Reflector, reflections})`), which only
builds objects and lights into one group. `vehicle-garage.js` uses it for the standalone viewer described above.

The game uses the same file for its garage screen: `scripts/bundle-game.cjs` inlines `garage-scene.js` into the offline
game bundle at the `/*@garage-scene*/` marker in `src/game.html`. The game builds the workshop once into its showroom
scene with its own renderer (no second WebGL context), scales it to the selected vehicle, and stands the live vehicle on
the turntable, which spins with it (drag sideways to turn it, up/down to tilt the view, pinch to zoom). Reflections and
shadows are off on phones. If the workshop cannot be built, the garage falls back to the photo backdrop.
