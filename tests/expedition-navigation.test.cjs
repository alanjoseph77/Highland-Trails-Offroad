const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');
const source = read('game.html');
const bundled = JSON.parse(read('game.generated.js').trim().slice('export default '.length, -1));
for (const [name, html] of [['source', source], ['Android bundle', bundled]]) {
  const ui = html.slice(html.indexOf('<div class="sheet" id="hgExplore"'), html.indexOf('<div class="sheet help" id="hgHelp"'));
  test(name + ': one world card retains five conditions and two standalone maps', () => {
    assert.ok(ui.includes('class="exp-card main expedition-choice"'));
    const group = ui.match(/<div class="exp-conditions"[^>]*>([\s\S]*?)<\/div>/);
    assert.ok(group);
    for (const action of ['liveWorld', 'dayWorld', 'afternoonWorld', 'nightWorld', 'rainWorld']) {
      assert.equal(group[1].split('data-a="' + action + '"').length, 2);
      assert.ok(html.includes(action + ':()=>openExpedition('));
    }
    for (const action of ['cliff', 'forest']) assert.ok(ui.includes('data-a="' + action + '"'));
    assert.equal((ui.match(/class="opt exp-card"/g) || []).length, 2);
  });
  test(name + ': quick start, maps and one multiplayer entry remain', () => {
    const nav = html.match(/<div class="nav"><button class="on" data-a="garage">[\s\S]*?<\/div>/);
    assert.ok(nav);
    assert.ok(nav[0].includes('data-a="explore"') && nav[0].includes('MAPS</button>'));
    assert.ok(nav[0].includes('data-a="start"') && nav[0].includes('START DRIVE'));
    assert.equal(nav[0].split('data-a="online"').length, 2);
    assert.ok(!html.includes('class="ib" data-a="online"'));
    assert.ok(!html.includes(".ib[data-a=online]"));
    assert.ok(html.includes('online:()=>press(mpBtn())'));
  });
}
