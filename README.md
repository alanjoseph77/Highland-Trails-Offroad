# Highland Trails Offroad

Android off-road driving game using Expo Router and Three.js.
For future OTA updates, the routine is:
git pull
npm run prepare:game
git add src/game.generated.js
git commit -m "Rebuild game bundle"
git push
npx eas-cli update --channel production --message "what changed"

## World extensions

`src/extensions/*.js` are extra regions joined to the edge of the valley map; the valley itself is never changed.
`scripts/bundle-game.cjs` inlines them in place of `const worldExtensions = [];` in `src/game.html`.

- **Cliffside Expedition** (`src/extensions/cliffside.js`): a 1.4 x 1.3 km mountain region joined to the valley's
  west edge beside the Flooded forest trail (x < -480). Drive west from the Flooded forest trail onto the Highland link
  road, pick "Cliffside Expedition" on the Map to get a waypoint, or press **CLIFFSIDE ›** in the garage to start at
  its trailhead. 2.1 km main ascent to a 505 m summit, ravine bridge, hairpins, 10 side trails, Pinewood camp, Dune
  quarry, lake and about 4,000 trees. It uses the game's own vehicle physics: beyond the valley edge the game asks the
  extension for ground height, surface, water depth and cliff faces, and its colliders join `solid`. The last climb
  of the Lake rim road needs 4L. `SIDE` at the top of the module picks the west (-1) or east (+1) edge.
  It is also its own map: in the app, **CLIFFSIDE ›** in the garage opens Cliffside alone (catalogue entry
  `cliffside`, built by `buildMission07` in separate-map mode: the valley is skipped, so it loads faster and the link
  road ends at a TRAIL END barrier).
