const fs = require('fs');
const path = require('path');

function buildVehicleDefinitions() {
  const src = fs.readFileSync(path.join(__dirname, '..', 'models', 'vehicles.js'), 'utf8').trim();
  new Function('THREE', 'return (\n' + src + '\n)');
  return src;
}

module.exports = buildVehicleDefinitions;
