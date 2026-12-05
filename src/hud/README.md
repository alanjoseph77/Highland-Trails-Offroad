# Highland Trails — Driving HUD

The black-and-gold driving HUD from the HTML preview, converted to a reusable DOM/WebView JavaScript module. This branch is based on main, independently of vehicle-garage.

## Integration

```js
import { mountDriveHUD } from './src/hud/drive-hud.js';

const hud = mountDriveHUD(gameContainer, {
  keyboard: false, // enable only if the existing engine does not own keyboard input
  initialState: { gear: 'D', low: false },
  onInput(input) {
    // Bridge input.gas, input.brake and input.steering (-1, 0, 1)
    // to the existing driving input controller.
  },
  onAction(type, value, state) {
    // Route requests to the existing game controller.
    // Confirm accepted requests by calling hud.update() with real state.
  }
});

// In the existing telemetry update:
// hud.update({speed, rpm, pitch, roll, gear, low, rear, front,
//             winch, paused, orbit, location, subtitle});
// speed in km/h, rpm in rev/min, pitch and roll in degrees.
// hud.setMapImage(actualMapUrl);
// hud.setControlEnabled('low', false); // example: unsupported feature
// hud.dispose(); // when leaving the driving screen
```

Action types: gear (P/R/D), low (4L), rear, front, winch, orbit, pause, menu, online, exit, map and recovery. Toggles send the requested boolean; gear sends the requested string. Other actions send undefined. Gear shifting, differential locks, recovery, multiplayer and pause are authoritative engine decisions; the overlay does not simulate or enforce them. Calling update with paused:true clears driving input. The host should clear input on other modal transitions as needed.

Steering and pedals support simultaneous pointers, pointer capture, cancellation, lost capture, window blur and page visibility release. Optional keyboard support uses arrows, WASD and space. The module has no dependencies, uses Shadow DOM for style isolation, and exposes update, setMapImage, setControlEnabled, getInput, clearInputs, notify and dispose.

## Status

The original preview layout, SVG icons, gauges, black-and-gold styling and responsive sizing are preserved. Static scenery, static minimap art, demonstration popups and simulated telemetry have been removed. The live game supplies the map and telemetry; unknown telemetry displays a dash. This is an isolated UI module, not yet wired into game.html or the offline WebView bundler. No changes to the existing driving engine, garage or missions. JavaScript syntax checked; live integration and physical device testing remain pending.
