// Part 7 — Wheel & off-road tyre (reference sheet): 17 × 8.0J wheel, 5 × 114.3 mm bolt pattern, ET +10,
// 285/70 R17 mud-terrain tyre, Ø876 mm, load index 116 (1,250 kg). Plus a family of rim designs.
// Wheels are built facing +x (outer face), axle along x, centred on the hub; tyre radius R (matches the Jeep's stock size).
import { createMudTerrainWheel } from './mud-terrain-tyre.js';
export const RIMS = {
  ht: { name: 'Highland deep-dish beadlock', color: 0x17191b, metal: .72, rough: .33 },
  m6: { name: 'Off-road 6-spoke 17×8J', color: 0x1a1b1d, metal: .45, rough: .45 },
  bl: { name: 'Black beadlock', color: 0x141517, metal: .5, rough: .4, ring: 0x2a2c2f },
  bz: { name: 'Bronze beadlock', color: 0x8a6331, metal: .75, rough: .32, ring: 0x1a1b1d },
  mesh: { name: 'Gunmetal mesh', color: 0x3d4247, metal: .8, rough: .3 },
  steel: { name: 'White steel modular', color: 0xe6e6e2, metal: .2, rough: .45 },
  split: { name: 'Satin split-spoke', color: 0xb7bcc0, metal: .9, rough: .28 }
};
export function buildWheel(THREE, { R = .419, rim = 'm6', tread = 'mt', tyre = true, low = false } = {}) {
  const g = new THREE.Group(); g.name = 'Wheel ' + rim;
  const spec = RIMS[rim] || RIMS.m6, W = .285 * R / .438, rr = R * .49, rw = .2 * R / .438;
  const rubber = new THREE.MeshStandardMaterial({ color: tread === 'rd' ? 0x111315 : 0x18191b, roughness: .95 });
  const rubberLug = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 1 });
  const paint = new THREE.MeshStandardMaterial({ color: spec.color, roughness: spec.rough, metalness: spec.metal, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: .7, metalness: .3, side: THREE.DoubleSide });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xcfd3d6, roughness: .2, metalness: 1 });
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m };
  const alongX = m => { m.rotation.z = -Math.PI / 2; return m };     // cylinder/lathe axis y → x

  // ---------- tyre: lathe carcass + instanced tread blocks ----------
  const ty = new THREE.Group(); ty.name = 'Tyre'; g.add(ty); ty.visible = tyre;
  { const h = W / 2, p = [[rr + .005, -h * .82], [rr + .03, -h * .98], [R * .86, -h * 1.02], [R * .95, -h * .96], [R - .012, -h * .8], [R - .012, h * .8], [R * .95, h * .96], [R * .86, h * 1.02], [rr + .03, h * .98], [rr + .005, h * .82]].map(([r, y]) => new THREE.Vector2(r, y));
    alongX(add(ty, new THREE.LatheGeometry(p, 56), rubber)) }
  let mtw = null;
  if (tread === 'mt' || rim === 'ht') mtw = createMudTerrainWheel(THREE, { diameter: 2 * R, width: W * 1.1, rimDiameter: 2 * rr, lowDetail: low, label: R > .45 ? 'LT315/70R17' : 'LT285/70R17' });
  if (tread === 'mt' && mtw) { ty.children.forEach(c => c.visible = false); const t = mtw.userData.tyre; t.parent.remove(t); const ax = new THREE.Group(); ax.rotation.z = -Math.PI / 2; ax.add(t); ty.add(ax) }
  { const N = tread === 'rd' || tread === 'mt' ? 0 : 34, blocks = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pos = new THREE.Vector3(), e = new THREE.Euler();
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, st = i % 2 ? 1 : -1;
      if (tread === 'mt') { blocks.push([a, st * W * .2, W * .36, .02, .05, st * .35], [a + .09, -st * W * .12, W * .18, .018, .04, -st * .3], [a + .045, st * W * .45, W * .1, .02, .045, 0]) }
      else blocks.push([a, st * W * .22, W * .32, .011, .04, 0], [a + .09, -st * W * .22, W * .32, .011, .04, 0]) }
    if (blocks.length) { const lug = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), rubberLug, blocks.length);
      blocks.forEach(([a, x, w, h, d, yaw], i) => { pos.set(x, Math.cos(a) * (R - .014 + h / 2), Math.sin(a) * (R - .014 + h / 2)); e.set(a, yaw, 0); q.setFromEuler(e); s.set(w, h, d); lug.setMatrixAt(i, m4.compose(pos, q, s)) });
      lug.castShadow = true; ty.add(lug) }
    if (tread === 'rd') for (const x of [-W * .3, -W * .1, W * .1, W * .3]) { const gr = alongX(add(ty, new THREE.TorusGeometry(R - .011, .004, 6, 64), dark, x)); gr.rotation.set(0, Math.PI / 2, 0) }
  }
  // ---------- rim: barrel, lip, face design, hub with 5 × 114.3 lug nuts ----------
  const rm = new THREE.Group(); rm.name = 'Rim'; g.add(rm);
  if (rim === 'ht') { const r = mtw.userData.rim; r.parent.remove(r); const ax = new THREE.Group(); ax.rotation.z = -Math.PI / 2; ax.add(r); rm.add(ax); g.userData.parts = { tyre: ty, rim: rm }; return g }
  alongX(add(rm, new THREE.CylinderGeometry(rr, rr, rw, 48, 1, true), dark));
  const lip = add(rm, new THREE.TorusGeometry(rr + .004, .009, 10, 48), paint, rw / 2); lip.rotation.y = Math.PI / 2;
  const face = new THREE.Group(); face.position.x = rw / 2 - .035; rm.add(face);          // ET +10: face set close to the lip (deep look)
  alongX(add(face, new THREE.CylinderGeometry(rr * .995, rr * .995, .006, 48), dark, -.04));
  const spoke = (n, w0, w1, th, mat = paint, off = 0, from = .06, to = rr - .015, z = 0) => { for (let i = 0; i < n; i++) { const a = off + i * Math.PI * 2 / n, s = new THREE.Shape(); s.moveTo(-w0 / 2, from); s.lineTo(w0 / 2, from); s.lineTo(w1 / 2, to); s.lineTo(-w1 / 2, to); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1 }); geo.translate(0, 0, -th / 2); const m = add(face, geo, mat, z); m.rotation.set(a, Math.PI / 2, 0, 'XYZ') } };
  switch (rim) {
    case 'bl': case 'bz': spoke(8, .05, .038, .03); { const ring = new THREE.MeshStandardMaterial({ color: spec.ring, roughness: .4, metalness: .6 }), r2 = add(face, new THREE.TorusGeometry(rr - .006, .016, 10, 48), ring, .012); r2.rotation.y = Math.PI / 2;
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = add(face, new THREE.CylinderGeometry(.006, .006, .014, 6), chrome, .03, Math.cos(a) * (rr - .006), Math.sin(a) * (rr - .006)); b.rotation.z = Math.PI / 2 } } break;
    case 'mesh': spoke(12, .016, .012, .022, paint, 0); spoke(12, .016, .012, .022, paint, .13, .07, rr - .03, -.004); break;
    case 'steel': { const s = new THREE.Shape(); s.absarc(0, 0, rr - .01, 0, Math.PI * 2, false); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * rr * .62, Math.sin(a) * rr * .62, rr * .14, 0, Math.PI * 2, true); s.holes.push(h) }
      const geo = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }); const m = add(face, geo, paint); m.rotation.y = Math.PI / 2; m.position.x = -.006;
      const dish = alongX(add(face, new THREE.CylinderGeometry(rr * .42, rr * .5, .03, 32), paint, .01)) } break;
    case 'split': for (let i = 0; i < 5; i++) { const off = i * Math.PI * 2 / 5; spoke(1, .022, .02, .026, paint, off - .085); spoke(1, .022, .02, .026, paint, off + .085) } break;
    default: spoke(6, .07, .05, .034);           // m6: the sheet's 6-spoke
  }
  // hub, centre cap and 5 lug nuts on a 114.3 mm circle
  alongX(add(face, new THREE.CylinderGeometry(.068, .075, .045, 32), paint, .012));
  alongX(add(face, new THREE.CylinderGeometry(.032, .032, .012, 24), rim === 'steel' ? dark : chrome, .04));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + .3, n = alongX(add(face, new THREE.CylinderGeometry(.009, .009, .02, 6), chrome, .04, Math.cos(a) * .057, Math.sin(a) * .057)) }
  g.userData.parts = { tyre: ty, rim: rm };
  return g;
}

// Part Lab display: the sheet wheel (6-spoke + 285/70 R17 M/T) and the five other rim designs in an arc.
export function buildWheelSet(THREE) {
  const g = new THREE.Group(); g.name = 'WheelAndTyre';
  const main = buildWheel(THREE, { R: .438, rim: 'm6', tread: 'mt' }); main.rotation.y = -Math.PI / 2 + .35; main.position.set(0, .438, .35);
  const hero = new THREE.Group(); hero.add(main); hero.userData.explode = new THREE.Vector3(0, 0, 0); g.add(hero);
  main.userData.parts.tyre.userData.home = main.userData.parts.tyre.position.clone(); main.userData.parts.tyre.userData.explode = new THREE.Vector3(-.28, 0, 0);
  const others = ['ht', 'bl', 'bz', 'mesh', 'steel', 'split'];
  others.forEach((r, i) => { const w = buildWheel(THREE, { R: .438, rim: r, tyre: false }), a = (i - 2.5) * .5; w.rotation.y = -Math.PI / 2 + a * .5; w.position.set(Math.sin(a) * 1.05, .23, -.45 - Math.cos(a) * .25); const h = new THREE.Group(); h.add(w); h.userData.explode = new THREE.Vector3(0, .12, -.15); g.add(h) });
  for (const p of g.children) p.userData.home = p.position.clone();
  const tyre = main.userData.parts.tyre;
  return {
    group: g,
    explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6); tyre.position.copy(tyre.userData.home).addScaledVector(tyre.userData.explode, t * 1.6) },
    spec: [['Wheel size', '17 × 8.0J'], ['Bolt pattern', '5 × 114.3 mm'], ['Offset (ET)', '+10 mm'], ['Tyre size', '285/70 R17'], ['Tyre Ø', '876 mm'], ['Tread type', 'Mud-terrain (M/T)'], ['Load index', '116 (1,250 kg)'], ['Rim designs', '7 styles']]
  };
}
