// Part 3 — Snorkel (reference sheet): UV-stabilised HDPE/ABS, inlet head 160 × 90 mm, tube Ø90 mm, height 920 mm,
// 3 × M6 brackets + hose clamps, silicone waterproof seal. Right-hand fender → up the windscreen pillar.
// Jeep model coordinates (metres, forward +z). Fender top y ≈ 1.03, windscreen pillar x ≈ 0.70.
export function buildSnorkel(THREE) {
  const g = new THREE.Group(); g.name = 'Snorkel';
  const abs = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: .78, metalness: .05 });
  const abs2 = new THREE.MeshStandardMaterial({ color: 0x262829, roughness: .7, metalness: .05 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: .3, metalness: .9 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: .95 });
  const silicone = new THREE.MeshStandardMaterial({ color: 0x3a3d40, roughness: .85 });
  const part = (name, ex) => { const p = new THREE.Group(); p.name = name; p.userData.explode = new THREE.Vector3(...ex); g.add(p); return p };
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m };
  const R = .045, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ring = (p, c, dir, r, t, mat) => { const m = add(p, new THREE.TorusGeometry(r, t, 8, 28), mat, c.x, c.y, c.z); m.quaternion.setFromUnitVectors(V(0, 0, 1), dir.clone().normalize()); return m };

  // windscreen pillar line on the Jeep model: z(y) — the snorkel runs parallel to it, just in front and outside
  const pillarZ = y => .86 - .435 * (y - 1.12), X = .8, B = V(X, 1.1, 1.0), T = V(X - .01, 1.83, 1.0 - .435 * .73);
  // Base elbow out of the fender top with a silicone-sealed flange
  const base = part('Fender elbow + seal', [0, -.16, .04]);
  const elbow = new THREE.CatmullRomCurve3([V(.62, .9, 1.06), V(.74, .95, 1.04), V(X, 1.02, 1.02), B], false, 'centripetal');
  add(base, new THREE.TubeGeometry(elbow, 24, R * .96, 18), abs2);
  { const f = add(base, new THREE.CylinderGeometry(.075, .08, .012, 28), silicone, X, 1.036, 1.02); f.scale.z = 1.25 }
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + .5; add(base, new THREE.CylinderGeometry(.007, .007, .006, 6), steel, X + Math.cos(a) * .062, 1.045, 1.02 + Math.sin(a) * .078) }

  // Main body: one straight Ø90 tube on the windscreen rake
  const body = part('Body tube Ø90', [.12, .05, 0]);
  const path = new THREE.CatmullRomCurve3([B, B.clone().lerp(T, .5), T]);
  add(body, new THREE.TubeGeometry(path, 24, R, 24), abs);
  const dir = T.clone().sub(B).normalize();
  for (const t of [.04, .5]) ring(body, path.getPoint(t), dir, R + .003, .004, abs2);                 // moulded joint rings

  // Hose clamps (stainless) at the elbow joint and under the head
  const cl = part('Hose clamps', [.16, 0, .05]);
  for (const t of [.02, .97]) { const p = path.getPoint(t); ring(cl, p, dir, R + .005, .005, steel); add(cl, new THREE.BoxGeometry(.016, .016, .02), steel, p.x + R + .008, p.y, p.z) }

  // Cobra-style ram head: neck bends forward into a wide scoop facing the direction of travel
  const head = part('Inlet head 160×90', [0, .2, .08]);
  const neck = new THREE.CatmullRomCurve3([T, T.clone().addScaledVector(dir, .05), V(X - .01, 1.9, T.z + .02), V(X - .01, 1.925, T.z + .09)], false, 'centripetal');
  add(head, new THREE.TubeGeometry(neck, 20, R * 1.04, 22), abs);
  const hs = new THREE.Shape(), a = .085, b = .062, r = .03;
  hs.moveTo(-a + r, -b); hs.lineTo(a - r, -b); hs.quadraticCurveTo(a, -b, a, -b + r); hs.lineTo(a, b - r); hs.quadraticCurveTo(a, b, a - r, b); hs.lineTo(-a + r, b); hs.quadraticCurveTo(-a, b, -a, b - r); hs.lineTo(-a, -b + r); hs.quadraticCurveTo(-a, -b, -a + r, -b);
  const hg = new THREE.ExtrudeGeometry(hs, { depth: .15, bevelEnabled: true, bevelSize: .018, bevelThickness: .02, bevelSegments: 4 }); hg.translate(0, 0, -.075);
  const H = new THREE.Group(); H.position.set(X - .01, 1.93, T.z + .13); H.rotation.x = -.12; head.add(H);
  add(H, hg, abs);
  add(H, new THREE.BoxGeometry(.15, .1, .006), rubber, 0, -.004, .096);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) add(H, new THREE.BoxGeometry(.018, .016, .01), abs2, -.055 + i * .022, -.037 + j * .022, .098);
  add(H, new THREE.BoxGeometry(.19, .014, .05), abs2, 0, .075, .08);                                   // rain hood lip

  // 3 × M6 brackets from the tube back to the windscreen pillar
  const br = part('Pillar brackets (M6)', [-.08, 0, -.06]);
  for (const t of [.3, .6, .88]) {
    const p = path.getPoint(t), q = V(.705, p.y, pillarZ(p.y)), len = p.distanceTo(q), m = p.clone().add(q).multiplyScalar(.5);
    const arm = add(br, new THREE.BoxGeometry(.03, .022, len), abs2, m.x, m.y, m.z); arm.quaternion.setFromUnitVectors(V(0, 0, 1), q.clone().sub(p).normalize());
    ring(br, p, dir, R + .006, .006, abs2);
    add(br, new THREE.BoxGeometry(.012, .04, .05), abs2, q.x, q.y, q.z);
    for (const dy of [-.012, .012]) { const b2 = add(br, new THREE.CylinderGeometry(.005, .005, .012, 6), steel, q.x + .008, q.y + dy, q.z); b2.rotation.z = Math.PI / 2 }
  }
  for (const p of g.children) p.userData.home = p.position.clone();
  return {
    group: g,
    explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) },
    spec: [['Material', 'UV-stabilised HDPE / ABS'], ['Inlet', '160 × 90 mm'], ['Tube', 'Ø90 mm'], ['Height', '920 mm'], ['Mount', '3 × M6 + hose clamps'], ['Seal', 'Silicone (waterproof)'], ['Wading depth', '76 → 150 cm']]
  };
}
