const fs = require('fs');
const path = require('path');

const models = [
  ['Ridge X4', 'Trail SUV', 'Ridge_X4_Realistic.html', 2240, 69, 1.04, -.433],
  ['Toyota Land Cruiser', 'Expedition SUV', 'Toyota_Land_Cruiser_Expedition.html', 2570, 73, 1.08, -.433],
  ['Ford Bronco', 'Technical trails', 'Ford_Bronco_Geometry.html', 2380, 84, 1.10, .433],
];

// Standalone previews are the source of the meshes. Import only their model
// construction, so the game keeps its own renderer, camera and Three.js.
function buildVehicleDefinitions() {
  return models.map(([name, description, file, mass, power, drive, eyeX]) => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'models', file), 'utf8');
    const start = html.indexOf('const car = new THREE.Group();');
    const end = html.indexOf('const reflectionScene=', start);
    if (start < 0 || end < 0) throw Error('Vehicle model markers missing in ' + file);
    let model = html.slice(start, end)
      .replace('scene.add(car);', '')
      .replace(/const gearButton=[\s\S]*?\n};\n/, '')
      .replace(/^const paintPicker=.*\n/m, '');
    // Ridge creates and positions the group on the same line.
    const wheelPosition = /wheel\.position\.set\(s\*\.\d+,wheelY,z\);/g;
    const hits = model.match(wheelPosition);
    if (!hits || hits.length !== 1) throw Error('Cannot identify road wheels in ' + file);
    model = model.replace(wheelPosition, '$&\n  roadWheels.push(wheel);');
    if (/document\.querySelector|\bscene\.add\(/.test(model)) throw Error('Viewer UI leaked into ' + file);
    return `{
  name: ${JSON.stringify(name)}, spec: ${JSON.stringify('4×4 · ' + description)},
  create() {
    const roadWheels = [];
    ${model}
    const root = new THREE.Group();
    root.name = ${JSON.stringify(name)};
    root.add(car);
    root.updateMatrixWorld(true);
    const wheelAssemblies = roadWheels.map(wheel => {
      const pivot = new THREE.Group();
      root.add(pivot);
      pivot.position.copy(wheel.getWorldPosition(new THREE.Vector3()));
      pivot.updateMatrixWorld(true);
      pivot.attach(wheel);
      return pivot;
    });
    if (wheelAssemblies.length !== 4) throw Error('Expected four road wheels');
    const radius = wheelY * car.scale.y;
    root.userData.upholstery = [leather, seatInsert];
    return {
      root, wheelAssemblies, paint, rubber, steeringWheel: wheelGroup,
      eye: new THREE.Vector3(${eyeX} * car.scale.x, 1.663 * car.scale.y, -.203 * car.scale.z),
      profile: {mass: ${mass}, power: ${power}, drive: ${drive}, halfLength: 1.90 * car.scale.z,
        width: wheelAssemblies[0].position.x * -1, r: radius, ch: radius + .27},
      lamps: {headlightLED: lens, taillightLED: red, brakeLightLED: red, amberLED: amber},
    };
  }
}`;
  }).join(',\n');
}

module.exports = buildVehicleDefinitions;
