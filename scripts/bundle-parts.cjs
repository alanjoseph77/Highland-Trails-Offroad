// Bundles src/parts/*.js (ES modules) into one script block for game.html: defines `HTParts`.
const fs = require('fs'), path = require('path');
const order = ['mud-terrain-tyre', 'wheels', 'front-bumper', 'roof-rack', 'snorkel', 'fender-flares', 'rock-sliders', 'body-cover', 'spare-carrier', 'rear-bumper', 'skid-plates'];
module.exports = function bundleParts() {
  const dir = path.join(__dirname, '..', 'src', 'parts');
  const body = order.map(n => fs.readFileSync(path.join(dir, n + '.js'), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
  return `const HTParts=(()=>{\n${body}\nreturn {createMudTerrainWheel,RIMS,buildWheel,buildFrontBumper,buildRoofRack,buildSnorkel,buildFenderFlares,buildKickoutSliders,buildFlatSliders,buildSoftTop,buildHardTop,buildSpareCarrier,buildRearBumper,buildSkidPlates,bevelBox};})();`;
};
