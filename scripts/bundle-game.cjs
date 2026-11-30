const fs = require('fs'), path = require('path');
const three = fs.readFileSync(path.join(path.dirname(require.resolve('three')), 'three.module.js'), 'utf8');
let html = fs.readFileSync('src/game.html', 'utf8');
const mobileTuning = fs.readFileSync(path.join(__dirname, 'mobile-tuning.js'), 'utf8');
const b64 = f => 'data:audio/mp3;base64,' + fs.readFileSync(path.join(__dirname, '..', 'sounds', f)).toString('base64');
const soundAssets = {
  music: b64('alex-morgan-car-car-music-545487.mp3'),
  start: b64('-car-engine-start-44357.mp3'),
  rev: b64('engine-start-and-rev-28544.mp3'),
  gravel: b64('freesound_community-gravel-road-6747.mp3'),
  mud: b64('freesound_community-squelch-106250.mp3'),
  brake: b64('universfield-car-braking-153305.mp3'),
  water: b64('universfield-water-splash-199583.mp3'),
};
const moduleSource = Buffer.from(three).toString('base64');
const staticImport = /import\s+\*\s+as\s+THREE\s+from\s+['"][^'"]+['"];?/;
const dynamicLoader = /^let THREE;for\(const url of \[.*?\]\)\{try\{THREE=await import\(url\);break\}catch\(e\)\{.*?\}\}if\(!THREE\)\{.*?throw new Error\('Three\.js unavailable'\)\}[ \t]*$/m;
const replacement = "import * as THREE from 'data:text/javascript;base64," + moduleSource + "';";
const matches = [staticImport, dynamicLoader].filter(pattern => pattern.test(html));
if (matches.length !== 1) throw Error('Expected exactly one supported Three.js loader; found ' + matches.length);
html = html.replace(matches[0], () => replacement);
if (dynamicLoader.test(html) || !html.includes(replacement)) throw Error('Three.js offline bundling failed');
if (!html.includes('</body>')) throw Error('Game HTML is missing a closing body tag');
html = html.replace('</head>', `<script>window.__HT_SOUNDS=${JSON.stringify(soundAssets)};</script></head>`);
html = html.replace('</body>', `<script>${mobileTuning}</script></body>`);
fs.writeFileSync('src/game.generated.js', 'export default ' + JSON.stringify(html) + ';\n');
console.log('Three.js bundled locally; generated offline game HTML.');
