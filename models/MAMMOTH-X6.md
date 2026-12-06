# Highland Mammoth X6 — visual prototype V1

Original fictional six-wheel expedition pickup for Highland Trails Offroad. All mesh geometry is generated procedurally in JavaScript; no asset download, font, CDN, or external model is needed for the HTML. The HTML uses an inline WebGL renderer with software fallback. The module provides an adapter for an existing Three.js namespace.

## Preview

Open [docs/mammoth-x6.html](../docs/mammoth-x6.html) in a local browser. Drag to orbit, pinch/scroll to zoom. Change camera angle, toggle static open/closed door poses, inspect cabin cutaway and three-axle chassis, remove expedition accessories, or use wireframe. No driving controls/physics included.

## Three.js integration

```js
import { createMammothX6, mammothSpec } from './models/mammoth-x6.mjs';
const vehicle = createMammothX6(THREE, { expedition: true });
scene.add(vehicle.root);
vehicle.configure({ doorsOpen: true });
vehicle.configure({ cutaway: true });
```

The six independent wheel groups are in vehicle.wheelAssemblies (left rear, left middle, left front, right rear, right middle, right front), positioned at x ±0.955 m, y 0.47 m, z -2.27/-0.94/+2.05 m. Axle rotation is along local X. Door poses are static meshes, not real-time animated door hinges. Materials are shared by key. Coordinates +Y up/+Z forward. Prototype closed dimensions including accessories: approximately 6.70 × 2.39 × 2.41 m (length × width × height).

## Verified

- Both committed model and preview blobs are byte-identical to the original V1 local files.
- Node JavaScript syntax check; all geometry positions, normals and indices finite/in range; six wheel groups present.
- 89,568 triangles in all geometry including both door states; 88,056 triangles including hidden groups but excluding open-door pose.
- Chromium software-rendered preview tests from the original V1 passed; no page errors.
- Three.js r160 adapter instantiated using the repository's embedded Three.js; all six pivot positions and door, cutaway and expedition visibility controls checked.

## Experimental game integration

The model is registered as the seventh vehicle in the game and is included in the offline app bundle, website and seven mission/map pages. The existing engine uses six contact patches with three axle pairs, front-wheel steering and the mean rear-axle position for effective steering wheelbase (3.655 m). Rear lock couples both rear axle pairs separately. Per-axle grip capacity is computed independently. This is an initial simcade implementation, not a validated 6x6 drivetrain; there are no independent three-axle or inter-axle lock controls yet. Paint, seat colour, generic tuning and the expedition equipment toggle use the existing garage. The expedition equipment is currently a combined kit, not a full dedicated workshop catalog.

## Garage persistence

A versioned shared snapshot preserves the selected vehicle, committed modifications on every vehicle and owned parts. Existing workshop and selection keys are migrated. Previewing a part does not persist it before fitting. The mobile/WebView and web iframe host carry the latest snapshot between scene reloads, with localStorage and sessionStorage used for browser persistence. The automatic thumbnail vehicle-cycling prepass is disabled; thumbnails are captured after the player selects a vehicle. Storage-disabled native sessions can retain state across modes in memory, but persistence after an app process restart is not guaranteed.

## Integration checks

- Legacy save migration, preview isolation, committed save, part ownership and in-memory handover with blocked browser storage tested using mock storage.
- All seven mission builders ran and generated modules passed an async JavaScript syntax check.
- Mammoth registered using repository Three.js r160: six finite wheel groups, three axle positions, two front contacts, correct effective wheelbase, paint and expedition toggle checked.
- The main website and all seven map pages were regenerated from the patched game bundle.

## Pending

Full WebGL driving, physical fit, all mission exit/return flows on real Android devices and browsers, online multiplayer with the new vehicle, independent differential controls, mobile FPS and collision verification remain untested. The mass, power and torque are proposed design targets, not measured performance. No APK was built. The standalone V1 preview is retained unchanged.

## Independent workshop catalogue
Mammoth has three rack variants, a separate cargo pack, light bar, raised intake, bed spare, two rock-slider styles, six flare extensions and underbody skids. The factory rails remain when no replacement is fitted. The legacy combined rack save migrates to the previous full expedition configuration. The workshop stores each part separately and shares the normalized equipment settings with peers. Accessory mass and intake/protection modifiers affect the existing approximate physics; the LED is visual only. This change does not add a new suspension model or certify real-world vehicle performance. Browser and Android fitting checks remain necessary.
