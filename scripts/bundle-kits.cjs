// Bundles the per-vehicle modified-parts kits (src/parts) into one script block for game.html: defines `HTKits`.
// Each kit keeps its own scope, because the files share helper names (kit, batch, S, seq ...).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'src', 'parts');
const src = n => fs.readFileSync(path.join(dir, n + '.js'), 'utf8').replace(/^import [^;]*;?\s*$/gm, '').replace(/^export /gm, '');
const scope = (files, names) => `(()=>{\n${files.map(src).join('\n')}\nreturn {${names.join(',')}};})()`;
module.exports = function bundleKits() {
  return `const HTKits={
exp:${scope(['expedition-vehicle-kit'], ['attachKit'])},
safari:${scope(['safari-truck-kit'], ['attachKit'])},
ridge:${scope(['ridge-x4-geometry', 'ridge-x4-accessories'], ['createRidgeX4Accessories'])},
trx:${scope(['trx-parts', 'trx-spare-carrier'], ['buildTrxBullbar', 'buildTrxSliders', 'buildTrxRoofRack', 'createSpareCarrier'])},
p09:${scope(['rear-armour-p09'], ['createRidgeX4RearBumper'])}
};`;
};
