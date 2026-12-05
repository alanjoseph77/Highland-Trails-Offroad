# Toyota Land Cruiser modification kit

Separate feature branch. Procedural Three.js geometry, no downloaded assets. Safari hoop, gold recovery hardware, rooftop tent and awning, cargo rack and spare/jerry-can carrier.

```js
import {attachKit, expedition} from './src/parts/expedition-vehicle-kit.js';
const mods = attachKit(THREE, vehicle, 'toyota', expedition);
mods.update({rack:'heavy', slider:'armour', tyre:'mt', rim:'beadlock'});
mods.update({angle:90});
mods.restore();
mods.dispose();
```

Both branches carry the same shared kit file; the stock tags in models/vehicles.js are vehicle-specific. Options: front/winch/rear/carrier/snorkel/flares/seals booleans; rack none/normal/expedition/heavy; slider none/tube/armour; tyre stock/mt/at/ht; rim stock/forged/beadlock/turbine. Stock tyre and rim must be selected together. Winch requires front armour, carrier requires rear armour. Angle 0–100 degrees. Inactive variants released from memory. Preserve stock groups and original wheel pivots during game optimization.

Verification: actual model builders and repository Three.js r160 executed in JavaScript using mock canvas texture contexts. 16 selection/angle tests passed per vehicle, finite mesh coordinates and stock restoration checked. No live WebGL screenshot, fit/clearance or performance benchmark. Parts are visual only. Not yet connected to the existing workshop UI, game bundler, save state or physics. Not a real-world fabrication design.
