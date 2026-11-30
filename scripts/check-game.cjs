// Verify offline game HTML matches the editable source and syntax-check each script.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const source = fs.readFileSync('src/game.html', 'utf8');
const bundle = fs.readFileSync('src/game.generated.js', 'utf8').trim();
assert.ok(bundle.startsWith('export default ') && bundle.endsWith(';'), 'Invalid generated module');
const html = JSON.parse(bundle.slice('export default '.length, -1));
const loader = /^let THREE;for\(const url of .*$/m;
const embedded = /^import \* as THREE from 'data:text\/javascript;base64,[^']+';$/m;
const sourceLoader = source.match(loader);
assert.ok(sourceLoader, 'Expected source Three.js loader');
assert.ok(embedded.test(html), 'Offline Three.js missing');
const sound = /<script>window\.__HT_SOUNDS=.*?;<\/script>/s;
assert.ok(sound.test(html), 'Offline audio missing');
const tuning = '<script>' + fs.readFileSync('scripts/mobile-tuning.js', 'utf8') + '</script>';
assert.ok(html.includes(tuning), 'Mobile tuning missing');
const normalized = html.replace(sound, '').replace(embedded, () => sourceLoader[0]).replace(tuning, '');
assert.equal(normalized, source, 'Bundle is stale: npm run prepare:game');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ht-check-'));
try {
  for (const [name, document] of [['source', source], ['bundle', html]]) {
    let count = 0;
    for (const match of document.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      const file = path.join(tmp, name + '-' + (++count) + (match[1].includes('type="module"') ? '.mjs' : '.cjs'));
      fs.writeFileSync(file, match[2]);
      execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
    }
    console.log(name + ': ' + count + ' scripts syntax checked');
  }
  console.log('Source and offline bundle match.');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
