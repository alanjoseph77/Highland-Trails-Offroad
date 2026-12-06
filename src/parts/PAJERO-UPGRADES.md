# Mitsubishi Pajero — modular visual upgrades

Procedural Three.js geometry; no external model or texture downloads. The shared safari-truck-kit.js module contains both vehicle-specific profiles. This branch tags only the Mitsubishi Pajero stock builder, leaving the other vehicles unchanged.

Classic chrome safari hoop with round rally lamps, winch, angular steel rear armour, hinged spare carrier with ladder, low basket / cargo basket / four-lamp roof rack, two rock sliders, snorkel, wide flares, seam backing trim, mud/all-terrain/highway tyres and three independently selected rim styles.

```js
import {attachKit, expedition} from './src/parts/safari-truck-kit.js';
const mods = attachKit(THREE, vehicle, 'pajero', expedition);
mods.update({rack:'heavy', slider:'tube', tyre:'at', rim:'forged'});
mods.update({angle:90});
mods.restore();
mods.dispose();
```

Use the original vehicle builder result before optimization that merges the stock groups. Stock is default. Front, winch, rear, carrier, snorkel, flares and seals are booleans. Winch requires front bumper; carrier requires rear bumper. Rack: none/normal/expedition/heavy. Sliders: none/tube/armour. Tyre: stock/mt/at/ht. Rim: stock/forged/beadlock/turbine. Stock tyre and rim must be selected as a pair. Carrier angle: 0–100 degrees. The RAM advanced/heavy racks mount on the pickup bed, not the cab. Replacement nominal wheel radius is .38 m; original driving wheel pivots are unchanged. Inactive geometry is disposed.

## Validation and limitations
Original builder and procedural kit instantiated using repository Three.js r160 and mock texture canvas. Sixteen variant/angle switch checks, finite position checks, stock restore and disposal passed. This is a visual accessory kit, not yet connected to workshop UI, save system, game bundler or generated WebView bundle. No WebGL render, hardware frame-rate, animated door/spare/rack collision clearance or winch/tow physics test. Gap backing is not a complete body rebuild. Do not use the game geometry as a fabrication drawing.
