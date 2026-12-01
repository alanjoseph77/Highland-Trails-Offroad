// Builds the website (GitHub Pages, served from docs/ on main) at https://keralagames.world:
//   docs/index.html       the full offline game (Three.js, sounds bundled in one file)
//   docs/mission-01.html  Mission 01 · Mud Quarry
//   docs/CNAME            custom domain
// docs/privacy.html (store privacy policy) is left untouched.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
require('./bundle-game.cjs');

const loadModule = file => {
  const src = fs.readFileSync(path.join(root, 'src', file), 'utf8');
  const exports = {};
  new Function('exports', src.replace(/export default /, 'exports.default = ').replace(/export function (\w+)/g, 'exports.$1 = function $1'))(exports);
  return exports;
};
const game = loadModule('game.generated.js').default;
const {buildMission01} = loadModule('missions.generated.js');

const site = '<script>window.__HT_SITE=true;</script>';
const withSite = html => html.replace('<head>', () => '<head>' + site +
  '<meta name="description" content="Highland Trails: realistic off-road driving in the browser. Mud, rocks, rivers and hill climbs.">');
const docs = path.join(root, 'docs');
fs.writeFileSync(path.join(docs, 'index.html'), withSite(game));
fs.writeFileSync(path.join(docs, 'mission-01.html'), withSite(buildMission01(game)));
fs.writeFileSync(path.join(docs, 'CNAME'), 'keralagames.world\n');
console.log('Website written to docs/ (index.html, mission-01.html, CNAME).');
