# Vendor bundle

`gltf-meshopt.iife.js` is three's GLTFLoader + MeshoptDecoder (three 0.160), bundled so they use the
game's own Three.js instead of a second copy. The game uses it only to load the Sreenath driver
(`assets/driver/sreenath_driver.glb`). Rebuild after upgrading three:

```
npx esbuild@0.24 scripts/vendor/gltf-entry.js --bundle --minify --format=iife --charset=ascii \
  --alias:three=./scripts/vendor/three-global.cjs --outfile=scripts/vendor/gltf-meshopt.iife.js
```
