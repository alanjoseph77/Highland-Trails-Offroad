const fs = require('fs'), path = require('path');
const three = fs.readFileSync(path.join(path.dirname(require.resolve('three')), 'three.module.js'), 'utf8');
let html = fs.readFileSync('src/game.html', 'utf8');
const mobileTuning = fs.readFileSync(path.join(__dirname, 'mobile-tuning.js'), 'utf8');
const missionsEntry = fs.readFileSync(path.join(__dirname, 'missions-entry.js'), 'utf8');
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
html = html.replace('</body>', () => `<script>${mobileTuning}</script><script>${missionsEntry}</script></body>`);
// Hermes stores a string literal as UTF-16 (2 bytes per char) if it has even one non-ASCII character, so the
// 4.7 MB game would take ~9.3 MB in the app bundle and in memory. Escape the few symbols (·, °, —, ▶ …) so it
// stays 1 byte per char: \uXXXX inside scripts, CSS escapes inside styles, &#x..; in markup.
const asciiHtml = page => page.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>)/i).map(part => {
  if (/^<script/i.test(part)) return part.replace(/[^\x00-\x7f]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  if (/^<style/i.test(part)) return part.replace(/[^\x00-\x7f]/gu, c => '\\' + c.codePointAt(0).toString(16) + ' ');
  return part.replace(/[^\x00-\x7f]/gu, c => '&#x' + c.codePointAt(0).toString(16) + ';');
}).join('');
html = asciiHtml(html);
if (/[^\x00-\x7f]/.test(html)) throw Error('Game HTML still has non-ASCII characters');
fs.writeFileSync('src/game.generated.js', 'export default ' + JSON.stringify(html) + ';\n');
// Missions run on top of the same offline game build (the app applies each mission at runtime), so
// only the mission's own page is packaged here (~55 KB) instead of a second copy of the game.
const mission01 = fs.readFileSync(path.join(__dirname, '..', 'missions', 'mission-1', 'Mission01_Mud_Quarry_V7_Force_Balance.html'), 'utf8');
// Missions are built in the app from its own offline game: the mission page's makeTest() patches are
// extracted here into a plain module, so the phone loads ONE patched page (no nested frame, no second copy
// of the game held in the WebView). Injected engine code is stored as text because Hermes cannot toString().
const missionScript = (mission01.match(/<script>([\s\S]*?)<\/script>/) || [])[1];
if (!missionScript) throw Error('Mission 01 page has no script');
const grab = (start, end) => {
  const a = missionScript.indexOf(start), b = missionScript.indexOf(end, a);
  if (a < 0 || b < 0) throw Error('Mission 01: cannot find ' + start);
  return missionScript.slice(a, b);
};
const makeTestSrc = grab('function makeTest(s){', '\nfunction runSource');
const toolSrc = grab('function createSoilModel7(){', '\nconst status');
const injected = new Function(toolSrc + '\nreturn createSoilModel7.toString()+"\\n("+installMudBasin.toString()+")();";')();
const injectExpr = "createSoilModel7.toString()+'\\n('+installMudBasin.toString()+')();'";
if (!makeTestSrc.includes(injectExpr)) throw Error('Mission 01: injection expression changed');
const exitButton = '<style>#htExitMission{position:fixed;top:3px;left:calc(50% - 120px);transform:translateX(-50%);z-index:30;font:10px system-ui;padding:4px 7px;opacity:.8;border-radius:6px;border:1px solid #ffffff40;background:#172521cf;color:#f1e6cd}</style>' +
  '<button id="htExitMission" onclick="window.ReactNativeWebView?window.ReactNativeWebView.postMessage(\'HT_EXIT_MISSION\'):parent!==window?parent.postMessage({source:\'highland-trails\',type:\'exitMission\'},\'*\'):location.href=\'./\'">Exit mission</button>';
const builder = 'const INJECT_01 = ' + JSON.stringify(injected) + ';\n' +
  'const EXIT_01 = ' + JSON.stringify(exitButton) + ';\n' +
  makeTestSrc.replace(injectExpr, 'INJECT_01') + '\n' +
  'export function buildMission01(gameHtml) {\n  const page = makeTest(gameHtml);\n  const at = page.lastIndexOf(\'</body>\');\n  return at < 0 ? page + EXIT_01 : page.slice(0, at) + EXIT_01 + page.slice(at);\n}\n';
fs.writeFileSync('src/missions.generated.js', '/* Generated by scripts/bundle-game.cjs from missions/mission-1 — do not edit. */\n' + builder);
console.log('Three.js bundled locally; generated offline game HTML and mission pages.');
