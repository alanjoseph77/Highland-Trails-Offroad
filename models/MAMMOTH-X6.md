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

## Pending

Native Three.js WebGL rendering and game integration remain untested. Materials/glass are simplified; cabin and exterior refinement, collision checks and runtime mobile optimization remain. Proposed 550 HP, 850 Nm, 3,750 kg are game design targets, not tested performance. Before game integration generalize four-wheel assumptions to six contact patches, three axles, 6×6 torque allocation, axle/inter-axle locks, suspension, traction/braking/steering, and garage/save-state compatibility.

This branch is isolated from the existing game. No vehicle registration, game-physics changes, generated bundle edits or APK build. Screenshots and ZIP are kept out of the repository to avoid redundant binary assets.
