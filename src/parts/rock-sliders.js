// Part 5 — Rock sliders (side protection), two designs from the reference sheets.
//  Kick-out:  HS steel 3.5 mm, Ø60 mm main tube, 2,250 mm, 190 mm tall kick-out rail, posts 400 mm typ., M10 × 4 per bracket, 21 kg pair.
//  Flat step: Ø50.8 mm (2") tube + 5 mm perforated plate, 2,300 mm, 150 mm, 3 reinforced M12 brackets, rock protection + step.
// Jeep model coordinates (metres, forward +z). Sill outer x ≈ 0.72, frame rail x ≈ 0.42 at y ≈ 0.36–0.43.
const V3 = (T, x, y, z) => new T.Vector3(x, y, z);
function kit(THREE, name) {
  const g = new THREE.Group(); g.name = name;
  const steel = new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: .58, metalness: .45 });
  const plate = new THREE.MeshStandardMaterial({ color: 0x23262a, roughness: .5, metalness: .5 });
  const bolt = new THREE.MeshStandardMaterial({ color: 0x8e9398, roughness: .35, metalness: .85 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: .9 });
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m };
  const tube = (p, pts, r, mat = steel, closed = false) => add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V3(THREE, ...q)), closed, 'centripetal'), 120, r, 16, closed), mat);
  const strut = (p, a, b, r, mat = steel) => { const A = V3(THREE, ...a), B = V3(THREE, ...b), m = add(p, new THREE.CylinderGeometry(r, r, A.distanceTo(B), 12), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(THREE, 0, 1, 0), B.clone().sub(A).normalize()); return m };
  const cap = (p, x, y, z, r) => { const c = add(p, new THREE.CylinderGeometry(r * .92, r * .92, .006, 16), plate, x, y, z); c.rotation.x = Math.PI / 2 };
  const side = k => { const s = new THREE.Group(); s.name = (k < 0 ? 'Left' : 'Right') + ' slider'; s.userData.explode = V3(THREE, k * .3, -.05, 0); g.add(s); return s };
  const bracket = (s, k, z, bolts, w) => {               // box bracket from the frame rail out to the slider
    add(s, new THREE.BoxGeometry(.34, .07, w), plate, k * .63, .43, z);
    add(s, new THREE.BoxGeometry(.012, .12, w + .02), plate, k * .465, .42, z);
    for (let i = 0; i < bolts; i++) { const b = add(s, new THREE.CylinderGeometry(.011, .011, .01, 6), bolt, k * .456, .385 + (i % 2) * .07, z + (i < 2 ? -1 : 1) * w * .28); b.rotation.z = Math.PI / 2 }
  };
  return { g, steel, plate, bolt, dark, add, tube, strut, cap, side, bracket };
}
const finish = (g, spec) => { for (const p of g.children) p.userData.home = p.position.clone(); return { group: g, spec, explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) } } };

export function buildKickoutSliders(THREE) {
  const K = kit(THREE, 'RockSlidersKickout'), { g, add, tube, strut, cap, side, bracket, plate } = K;
  const L = 1.125, X = .815, Y = .43, r = .03;
  // diamond-tread texture for the step plate
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#2a2d31'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#4a4f55'; c.lineWidth = 5; for (const [x, y, a] of [[16, 16, .7], [48, 48, .7], [48, 16, -.7], [16, 48, -.7]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.stroke(); c.restore() }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 22); tex.colorSpace = THREE.SRGBColorSpace;
  const tread = new THREE.MeshStandardMaterial({ map: tex, roughness: .45, metalness: .6 });
  for (const k of [-1, 1]) {
    const s = side(k), x = k * X;
    tube(s, [[x, Y, -L], [x, Y, 0], [x, Y, L]], r);                               // Ø60 main tube
    cap(s, x, Y, L + .003, r); cap(s, x, Y, -L - .003, r);
    // kick-out rail: rises out of the main tube at both ends, 190 mm overall
    const xo = k * (X + .075), yt = Y + .16 - r;
    tube(s, [[x, Y + .01, L - .05], [k * (X + .04), Y + .08, L - .17], [xo, yt, L - .32], [xo, yt, 0], [xo, yt, -L + .32], [k * (X + .04), Y + .08, -L + .17], [x, Y + .01, -L + .05]], .024);
    for (const z of [-.4, 0, .4]) strut(s, [x, Y + .02, z], [xo, yt, z], .02);     // posts, 400 mm typ.
    // step plate with diamond tread on the inner side of the main tube
    add(s, new THREE.BoxGeometry(.12, .006, 1.55), tread, k * (X - .085), Y + .025, 0);
    add(s, new THREE.BoxGeometry(.006, .03, 1.55), plate, k * (X - .145), Y + .012, 0);
    for (const z of [-.4, 0, .4]) bracket(s, k, z, 4, .08);                       // M10 × 4 each
  }
  return finish(g, [['Material', 'HS steel (3.5 mm)'], ['Length', '2,250 mm'], ['Main tube', 'Ø60 mm'], ['Height', '190 mm (kick-out)'], ['Mounting', '3 brackets · M10 × 4 each'], ['Step', 'Diamond-tread plate'], ['Weight (pair)', '21 kg']]);
}

export function buildFlatSliders(THREE) {
  const K = kit(THREE, 'RockSlidersFlat'), { g, add, tube, strut, side, bracket, plate, dark } = K;
  const L = 1.15, XO = .85, XI = .73, Y = .43, r = .0254;
  for (const k of [-1, 1]) {
    const s = side(k), xo = k * XO, xi = k * XI;
    // one bent 2" tube: outer rail, upturned front/rear ends, returning along the sill
    tube(s, [[xi, Y, L - .12], [k * (XO - .03), Y + .1, L - .04], [xo, Y + .055, L - .2], [xo, Y, L - .4], [xo, Y, 0], [xo, Y, -L + .4], [xo, Y + .055, -L + .2], [k * (XO - .03), Y + .1, -L + .04], [xi, Y, -L + .12]], r);
    tube(s, [[xi, Y, L - .12], [xi, Y, 0], [xi, Y, -L + .12]], r);
    for (const z of [-.55, 0, .55]) strut(s, [xi, Y, z], [xo, Y, z], r * .9);
    // 5 mm perforated step plate
    add(s, new THREE.BoxGeometry(XO - XI, .005, 2 * L - .5), plate, k * (XO + XI) / 2, Y + r - .002, 0);
    const holes = new THREE.InstancedMesh(new THREE.CylinderGeometry(.012, .012, .007, 12), dark, 30), m4 = new THREE.Matrix4(); let n = 0;
    for (let z = -.85; z <= .86 && n < 30; z += .12) for (const dx of [-.025, .025]) { if (n < 30) holes.setMatrixAt(n++, m4.makeTranslation(k * (XO + XI) / 2 + dx * (Math.round(z / .12) % 2 ? 1 : -1), Y + r, z)) }
    holes.count = n; s.add(holes);
    for (const z of [-.6, 0, .6]) { bracket(s, k, z, 2, .1); add(s, new THREE.BoxGeometry(.2, .05, .006), plate, k * .6, .45, z + .05) }   // reinforced M12 + gusset
  }
  return finish(g, [['Material', 'Ø50.8 mm (2") tube + 5 mm plate'], ['Length', '2,300 mm per side'], ['Height', '150 mm'], ['Mounting', '3 × reinforced brackets (M12)'], ['Step', 'Perforated 5 mm plate'], ['Function', 'Rock protection + step']]);
}
