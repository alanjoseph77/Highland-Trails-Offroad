# Highland Trails Offroad

Android off-road driving game using Expo Router and Three.js.
For future OTA updates, the routine is:
git pull
npm run prepare:game
git add src/game.generated.js
git commit -m "Rebuild game bundle"
git push
npx eas-cli update --channel production --message "what changed"