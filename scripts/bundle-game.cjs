const fs = require('fs'), path = require('path');
const threeDir = path.dirname(require.resolve('three'));
const threeMin = path.join(threeDir, 'three.module.min.js');
const three = fs.readFileSync(fs.existsSync(threeMin) ? threeMin : path.join(threeDir, 'three.module.js'), 'utf8');
let html = fs.readFileSync('src/game.html', 'utf8');
const mammothMarker='/*@mammoth-x6*/';
if(html.split(mammothMarker).length!==2)throw Error('Expected Mammoth module marker');
const mammothCode=fs.readFileSync('models/mammoth-x6.mjs','utf8').replace(/^export /gm,'');
html=html.replace(mammothMarker,()=> 'const HTMammoth=(()=>{\n'+mammothCode+'\nreturn {createMammothX6,mammothSpec,mammothOptions,mammothPartsMass};\n})();');
const vehicleMarker = 'const extraVehicleBuilders = [];';
if (html.split(vehicleMarker).length !== 2) throw Error('Expected exactly one vehicle builder marker');
html = html.replace(vehicleMarker, () => 'const extraVehicleBuilders = ' + require('./bundle-vehicles.cjs')() + ';');
// The 3D workshop (src/garage/garage-scene.js) is shared with the standalone garage module; inline it as a plain function.
const garageMarker = '/*@garage-scene*/';
if (html.split(garageMarker).length !== 2) throw Error('Expected exactly one garage scene marker');
const partsMarker = '/*@jeep-parts*/';
if (html.split(partsMarker).length !== 2) throw Error('Expected exactly one jeep parts marker');
html = html.replace(partsMarker, () => require('./bundle-parts.cjs')());
const kitsMarker = '/*@vehicle-kits*/';
if (html.split(kitsMarker).length !== 2) throw Error('Expected exactly one vehicle kits marker');
html = html.replace(kitsMarker, () => require('./bundle-kits.cjs')());
html = html.replace(garageMarker, () => fs.readFileSync(path.join(__dirname, '..', 'src', 'garage', 'garage-scene.js'), 'utf8').replace('export function buildGarageScene', 'function buildGarageScene'));
const extensionMarker = 'const worldExtensions = [];';
if (html.split(extensionMarker).length !== 2) throw Error('Expected exactly one world extension marker');
html = html.replace(extensionMarker, () => 'const worldExtensions = [\n' + require('./bundle-extensions.cjs')() + '\n];');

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
// Sreenath driver (V76): the GLB and the GLTF loader are kept as inert text until the first drive, so they
// add nothing to start-up time. The loader uses the game's own THREE (see scripts/vendor/README.md).
const driverGlb = fs.readFileSync(path.join(__dirname, '..', 'assets', 'driver', 'sreenath_driver.glb')).toString('base64');
const gltfLib = fs.readFileSync(path.join(__dirname, 'vendor', 'gltf-meshopt.iife.js'), 'utf8').replace(/<\/(script)/gi, '<\\/$1');
const driverBlock = `<script type="text/plain" id="htDriverGlb">${driverGlb}</script><script type="text/plain" id="htGltfLib">${gltfLib}</script>`;
// Online multiplayer relay URL (set after deploying server/multiplayer; empty = online disabled).
const mpCfgPath = path.join(__dirname, '..', 'multiplayer.json');
const mpUrl = fs.existsSync(mpCfgPath) ? String(JSON.parse(fs.readFileSync(mpCfgPath, 'utf8')).url || '') : '';
html = html.replace('</head>', () => `<script>window.__HT_MP_URL=window.__HT_MP_URL||${JSON.stringify(mpUrl)};</script></head>`);
html = html.replace('</body>', () => `${driverBlock}<script>${mobileTuning}</script><script>${missionsEntry}</script></body>`);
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
fs.writeFileSync('src/sounds.generated.js', 'export default ' + JSON.stringify(soundAssets) + ';\n');
// Missions run on top of the same offline game build (the app applies each mission at runtime), so
// only the mission's own page patches are packaged here instead of extra copies of the game.
// Injected engine code is stored as text because Hermes cannot toString().
// Each built mission page learns its own id and the next playable mission (for the NEXT MISSION button).
const PLAYABLE = ['mission01', 'mission02', 'mission03', 'mission04', 'mission05', 'mission06'];
const catalogueAll = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'mission-catalogue.json'), 'utf8'));
function missionInfoScript(outFnName) {
  const id = 'mission' + outFnName.slice(-2);
  const order = catalogueAll.filter(m => PLAYABLE.includes(m.id) && !m.world);
  const world = !!(catalogueAll.find(m => m.id === id) || {}).world;
  const next = order[order.findIndex(m => m.id === id) + 1];
  return '<script>window.__HT_MISSION_ID=' + JSON.stringify(id) + ';window.__HT_NEXT_MISSION=' +
    JSON.stringify(world ? null : next ? {id: next.id, number: next.number, title: next.title} : null) + ';window.__HT_WORLD=' + world + ';</script>';
}
function loadMissionBuilder(relPath, makeStart, toolStart, toolEnd, injectExpr, makeFnName, injectName, outFnName) {
  const src = fs.readFileSync(path.join(__dirname, '..', relPath), 'utf8');
  const script = (src.match(/<script>([\s\S]*?)<\/script>/) || [])[1];
  if (!script) throw Error(relPath + ' has no script');
  const grab = (start, end) => {
    const a = script.indexOf(start), b = script.indexOf(end, a);
    if (a < 0 || b < 0) throw Error(relPath + ': cannot find ' + start);
    return script.slice(a, b);
  };
  let makeSrc = grab(makeStart, '\nfunction runSource');
  const toolSrc = grab(toolStart, toolEnd);
  const injected = new Function(toolSrc + '\nreturn ' + injectExpr)();
  if (!makeSrc.includes(injectExpr)) throw Error(relPath + ': injection expression changed');
  makeSrc = makeSrc.replace(makeStart, 'function ' + makeFnName + '(s){').replace(injectExpr, injectName);
  // Mission pages keep their own saves, but share the garage: chosen vehicle, fitted mods and owned parts.
  const keyRe = '(["\'])ht-/g';
  if (!makeSrc.includes(keyRe)) throw Error(relPath + ': storage key rename changed');
  makeSrc = makeSrc.replace(keyRe, '(["\'])ht-(?!workshop-v24|ws-owned|ws-tester|sel-vehicle)/g');
  return 'const ' + injectName + ' = ' + JSON.stringify(injected) + ';\n' +
    makeSrc + '\n' +
    'const INFO_' + outFnName.slice(-2) + ' = ' + JSON.stringify(missionInfoScript(outFnName)) + ';\n' +
    'export function ' + outFnName + '(gameHtml) {\n  const page = ' + makeFnName + '(gameHtml);\n  const extra = EXIT_BTN + INFO_' + outFnName.slice(-2) + ';\n  const at = page.lastIndexOf(\'</body>\');\n  return at < 0 ? page + extra : page.slice(0, at) + extra + page.slice(at);\n}\n';
}

const exitButton = '<style>#htExitMission{position:fixed;top:max(10px,env(safe-area-inset-top));left:max(96px,calc(env(safe-area-inset-left) + 82px));z-index:30;font:700 10px system-ui;padding:5px 8px;opacity:.9;border-radius:7px;border:1px solid #ffffff45;background:#101a1ce0;color:#f1e6cd}</style>' +
  '<button id="htExitMission" onclick="window.__htSaveGarage?.();window.ReactNativeWebView?window.ReactNativeWebView.postMessage(\'HT_EXIT_MISSION\'):parent!==window?parent.postMessage({source:\'highland-trails\',type:\'exitMission\'},\'*\'):location.href=window.__HT_SITE&&!window.__HT_WORLD?\'./missions.html\':\'./\'">Exit</button>';

const m1 = loadMissionBuilder(
  'missions/mission-1/Mission01_Mud_Quarry_V7_Force_Balance.html',
  'function makeTest(s){',
  'function createSoilModel7(){',
  '\nconst status',
  "createSoilModel7.toString()+'\\n('+installMudBasin.toString()+')();'",
  'makeTest01',
  'INJECT_01',
  'buildMission01'
);
const m2 = loadMissionBuilder(
  'missions/mission-2/Mission02_River_Crossing.html',
  'function makeTest02(s){',
  'function createRiverPhysics2(){',
  '\nconst status',
  "createRiverPhysics2.toString()+'\\n('+installRiverCrossing.toString()+')();'",
  'makeTest02',
  'INJECT_02',
  'buildMission02'
);
const m3 = loadMissionBuilder(
  'missions/mission-3/Mission03_Rock_Garden.html',
  'function makeTest03(s){',
  'function createRockPhysics3(){',
  '\nconst status',
  "createRockPhysics3.toString()+'\\n('+installRockGarden.toString()+')();'",
  'makeTest03',
  'INJECT_03',
  'buildMission03'
);
const m4 = loadMissionBuilder(
  'missions/mission-4/Mission04_Night_Rescue.html',
  'function makeTest04(s){',
  'function createNightRescuePhysics4(){',
  '\nconst status',
  "createNightRescuePhysics4.toString()+'\\n('+installNightRescue.toString()+')();'",
  'makeTest04',
  'INJECT_04',
  'buildMission04'
);
const m5 = loadMissionBuilder(
  'missions/mission-5/Mission05_Monsoon_Ghat_Climb.html',
  'function makeTest05(s){',
  'function createMonsoonPhysics5(){',
  '\nconst status',
  "createMonsoonPhysics5.toString()+'\\n('+installMonsoonGhat.toString()+')();'",
  'makeTest05',
  'INJECT_05',
  'buildMission05'
);
const m6 = loadMissionBuilder(
  'missions/mission-6/Mission06_Forest_Expedition.html',
  'function makeTest06(s){',
  'function createForestPhysics6(){',
  '\nconst status',
  "createForestPhysics6.toString()+'\\n('+installForestExpedition.toString()+')();'",
  'makeTest06',
  'INJECT_06',
  'buildMission06'
);

// Cliffside Expedition as its own map: the same game page in separate-map mode, so the valley is skipped and only
// the Cliffside world extension (src/extensions/cliffside.js) is built. The game starts the drive at its trailhead.
const soloCliffside = '<script>window.__HT_IN_MISSION=true;window.__HT_WORLD=true;window.__HT_SOLO_EXT="cliffside";window.__HT_MISSION_ID="cliffside";window.__HT_NEXT_MISSION=null;</script>';
const m7 = 'const SOLO_07 = ' + JSON.stringify(soloCliffside) + ';\n' +
  'export function buildMission07(gameHtml) {\n  const head = gameHtml.indexOf(\'<head>\');\n  const page = head < 0 ? SOLO_07 + gameHtml : gameHtml.slice(0, head + 6) + SOLO_07 + gameHtml.slice(head + 6);\n  const at = page.lastIndexOf(\'</body>\');\n  return at < 0 ? page + EXIT_BTN : page.slice(0, at) + EXIT_BTN + page.slice(at);\n}\n';

fs.writeFileSync(
  'src/missions.generated.js',
  '/* Generated by scripts/bundle-game.cjs from missions/ — do not edit. */\n' +
    'const EXIT_BTN = ' + JSON.stringify(exitButton) + ';\n' + m1 + '\n' + m2 + '\n' + m3 + '\n' + m4 + '\n' + m5 + '\n' + m6 + '\n' + m7
);
console.log('Three.js bundled locally; generated offline game HTML and mission pages.');
