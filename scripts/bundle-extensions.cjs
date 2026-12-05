const fs = require('fs');
const path = require('path');

// World extensions: each file in src/extensions is one object expression ({id, name, async create(api)}).
// They are inlined into the game in place of `const worldExtensions = [];` (see src/game.html, V77).
function buildWorldExtensions() {
  const dir = path.join(__dirname, '..', 'src', 'extensions');
  if (!fs.existsSync(dir)) return '';
  return fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort().map(f => {
    const src = fs.readFileSync(path.join(dir, f), 'utf8').trim();
    new Function('return (\n' + src + '\n)');
    if (/<\/script/i.test(src)) throw Error(f + ' must not contain a closing script tag');
    return src;
  }).join(',\n');
}

module.exports = buildWorldExtensions;
