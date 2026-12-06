# Ridge X4 modified parts

Compact procedural Three.js rewrite of the local Ridge X4 customization pack (P01, P02, P09, P10 and the remaining requested accessories). Uses the Ridge X4 builder's metre coordinates, +Y up and +Z forward. The original pack contained large embedded vertex buffers; this version creates the geometry at runtime. The shape details have been re-authored from the same design and mount dimensions, not copied vertex-for-vertex.

## Files
- ridge-x4-geometry.js: standalone factories for front bullbar, winch, rear bumper, hinged spare carrier, three roof racks, two slider types, snorkel, four fender flares, body aperture trim, three tread designs and three rim styles.
- ridge-x4-accessories.js: reversible controller. Geometry is generated only when a variant is first selected; static meshes are batched by material and replacement road-wheel resources are shared.
- models/vehicles.js: adds three named stock-visibility groups on Ridge X4 only (front lower bumper, rear bumper, spare cover). Stock geometry and existing wheel pivots remain. No other vehicle builder is changed.

## Integration

```js
import {createRidgeX4Accessories, ridgeExpeditionState} from './src/parts/ridge-x4-accessories.js';

// ridgeVehicle is the Ridge X4 builder result, not the whole scene.
const pack = createRidgeX4Accessories(THREE, ridgeVehicle);
pack.update(ridgeExpeditionState);
pack.update({rack:'heavy',slider:'tube',tyre:'at',rim:'alloy'});
pack.setCarrierAngle(90);
pack.update({tyre:'ht',rim:'multi'});
pack.restoreStock();
pack.dispose();
```

Options: front stock/bullbar/upgrade; rear stock/armour; rack none/normal/expedition/heavy; slider none/tube/armour; tyre stock/mt/at/ht; rim stock/alloy/beadlock/multi; carrier, snorkel, flares and seals booleans; carrierAngle 0–100 degrees. Carrier requires rear armour. Stock tyre and rim must be selected together. Stock is the default. The spare uses its own mud-terrain/beadlock geometry; road wheels preserve .475 m nominal radius and existing wheel pivots. Seal trim fills visible cabin gaps without changing door hinge geometry. It is not a complete body mesh repair.

This is an isolated feature branch. The new controller is not wired to the existing workshop UI or offline game bundler yet. Use it before any optimization that flattens/reparents stock or wheel groups; preserve those groups when integrating. Physics, damage, prices, winch forces, towing, suspension and real wading depth are not modified by these visual modules. Dynamic collision/door clearance and live WebGL screenshots need testing. Do not use the geometry as real-world fabrication specifications.
