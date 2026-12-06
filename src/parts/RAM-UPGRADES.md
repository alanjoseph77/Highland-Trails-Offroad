# RAM TRX — modular visual upgrades

Procedural Three.js geometry; no external model or texture downloads. The shared safari-truck-kit.js module contains both vehicle-specific profiles. This branch tags only the RAM TRX stock builder, leaving the other vehicles unchanged.

Low desert hoop with blue recovery hardware, winch, angular rear armour, bed-mounted tilting spare cradle, normal cab roof rack / bed expedition rack with folded tent and awning / heavy chase rack with LEDs and recovery boards, two slider designs, snorkel, flares, seam backing, mud/all-terrain/highway tyres and three rim styles.

```js
import {attachKit, desert} from './src/parts/safari-truck-kit.js';
const mods = attachKit(THREE, vehicle, 'ram', desert);
mods.update({rack:'heavy', slider:'tube', tyre:'at', rim:'forged'});
mods.update({angle:60});
mods.restore();
mods.dispose();
```

Use the original vehicle builder result before optimization that merges the stock groups. Stock is default. Front, winch, rear, carrier, snorkel, flares and seals are booleans. Winch requires front bumper; carrier requires rear bumper. Rack: none/normal/expedition/heavy. Sliders: none/tube/armour. Tyre: stock/mt/at/ht. Rim: stock/forged/beadlock/turbine. Stock tyre and rim must be selected as a pair. Carrier angle: 0–65 degrees. The RAM advanced/heavy racks mount on the pickup bed, not the cab. Replacement nominal wheel radius is .475 m; original driving wheel pivots are unchanged. Inactive geometry is disposed.

## Validation and limitations
Original builder and procedural kit instantiated using repository Three.js r160 and mock texture canvas. Sixteen variant/angle switch checks, finite position checks, stock restore and disposal passed. This is a visual accessory kit, not yet connected to workshop UI, save system, game bundler or generated WebView bundle. No WebGL render, hardware frame-rate, animated door/spare/rack collision clearance or winch/tow physics test. Gap backing is not a complete body rebuild. Do not use the game geometry as a fabrication drawing.
