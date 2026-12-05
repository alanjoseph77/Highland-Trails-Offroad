// Part 9 — Underbody skid plates (sheet): aluminium 5052, 6 mm, three overlapping plates covering the engine/oil pan,
// transmission and transfer case, 16.2 kg set. Bent-up side flanges, angled front lip, vent slots, countersunk bolts,
// hung from the frame rails on cross-member brackets. Jeep model coordinates (metres, forward +z):
// frame rails x ±0.42 (bottom y ≈ 0.36), axles at z ±1.505, front diff bottom y ≈ 0.29.
export function buildSkidPlates(THREE) {
  const g = new THREE.Group(); g.name = 'SkidPlates';
  const alu = new THREE.MeshStandardMaterial({ color: 0x9ea4a8, roughness: .42, metalness: .85 });
  const alu2 = new THREE.MeshStandardMaterial({ color: 0x80868b, roughness: .5, metalness: .8 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x151719, roughness: .7, metalness: .3 });
  const bolt = new THREE.MeshStandardMaterial({ color: 0x2a2d30, roughness: .4, metalness: .8 });
  const part = (name, ex) => { const p = new THREE.Group(); p.name = name; p.userData.explode = new THREE.Vector3(...ex); g.add(p); return p };
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m };
  const T = .006, Y = .335, HW = .4;                                    // 6 mm plate, plate bottom height, half width at the flat
  // cross-section in (x,y): flat belly + bent-up side flanges, extruded along z
  const section = (w, up = .07) => { const s = new THREE.Shape(), a = w, b = w + .05;
    s.moveTo(-b, up); s.lineTo(-a, 0); s.lineTo(a, 0); s.lineTo(b, up); s.lineTo(b - T * 1.4, up); s.lineTo(a - T * .4, T); s.lineTo(-a + T * .4, T); s.lineTo(-b + T * 1.4, up); s.closePath(); return s };
  const plate = (p, z0, z1, w, lipFront) => {
    const geo = new THREE.ExtrudeGeometry(section(w), { depth: z1 - z0, bevelEnabled: false }); const m = add(p, geo, alu, 0, Y, z0);
    if (lipFront) { const lip = add(p, new THREE.BoxGeometry(w * 2 + .02, T, .22), alu, 0, Y + .05, z1 + .1); lip.rotation.x = -.5 }   // ramps up toward the bumper
    // vent slots (dark recesses on the belly)
    const slots = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .002, .026), dark, 24), m4 = new THREE.Matrix4(); let n = 0;
    for (let z = z0 + .1; z < z1 - .08 && n < 24; z += .075) for (const x of [-.16, 0, .16]) if (n < 24) slots.setMatrixAt(n++, m4.makeTranslation(x, Y - .0012, z));
    slots.count = n; p.add(slots);
    // countersunk bolts along both sides and the ends
    const bolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(.011, .008, .004, 10), bolt, 16); n = 0;
    for (const z of [z0 + .04, (z0 + z1) / 2, z1 - .04]) for (const x of [-w + .03, w - .03]) bolts.setMatrixAt(n++, m4.makeTranslation(x, Y - .002, z));
    for (const x of [-.2, .2]) for (const z of [z0 + .04, z1 - .04]) bolts.setMatrixAt(n++, m4.makeTranslation(x, Y - .002, z));
    bolts.count = n; p.add(bolts);
    // stiffening ribs pressed lengthwise
    for (const x of [-.27, .27]) add(p, new THREE.BoxGeometry(.012, .006, z1 - z0 - .12), alu2, x, Y - .003, (z0 + z1) / 2);
  };
  // ① Engine / oil-pan plate: front axle area back past the engine, lip up to the bumper
  const eng = part('Engine skid plate', [0, -.12, .25]); plate(eng, .55, 1.25, HW, true);
  // ② Transmission plate, overlapping the engine plate by 30 mm
  const tr = part('Transmission skid plate', [0, -.18, 0]); plate(tr, -.08, .58, HW - .02, false); tr.position.y = -.004;
  // ③ Transfer-case plate with a rear kick-up so it slides off rocks in reverse
  const tc = part('Transfer-case skid plate', [0, -.12, -.25]); plate(tc, -.7, -.05, HW - .04, false); tc.position.y = -.008;
  { const k = add(tc, new THREE.BoxGeometry((HW - .04) * 2 + .02, T, .14), alu, 0, Y + .025, -.76); k.rotation.x = .45 }
  // Cross-member brackets hanging the plates from the frame rails
  const br = part('Frame brackets', [0, .12, 0]);
  for (const z of [1.15, .55, -.05, -.65]) {
    add(br, new THREE.BoxGeometry(.9, .03, .05), dark, 0, Y + .045, z);
    for (const k of [-1, 1]) { add(br, new THREE.BoxGeometry(.05, .06, .06), dark, k * .42, Y + .075, z); add(br, new THREE.CylinderGeometry(.01, .01, .012, 6), bolt, k * .42, Y + .108, z) }
  }
  for (const p of g.children) p.userData.home = p.position.clone();
  return {
    group: g,
    explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) },
    spec: [['Material', 'Aluminium 5052'], ['Thickness', '6 mm'], ['Coverage', 'Engine, transmission, transfer case'], ['Plates', '3, overlapping'], ['Mounting', 'Frame cross-member brackets'], ['Weight (set)', '16.2 kg']]
  };
}
