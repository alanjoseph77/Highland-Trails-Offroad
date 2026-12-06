// RAM TRX (crew-cab pickup) off-road kit, from the engineering & CAD reference sheet.
// Model coordinates of the TRX: metres, ground y = 0, forward +z. Wheels x ±0.94, z +1.82 / −1.78, r 0.48.
// Stock bumper face z ≈ 2.82 (y 0.6–1.05), hood nose y ≈ 1.38, stock side step x ≈ 1.02 at y 0.6, belly y ≈ 0.73.

const mats = THREE => ({
  coat: new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: .62, metalness: .38 }),   // powder-coated S355
  coat2: new THREE.MeshStandardMaterial({ color: 0x23262a, roughness: .55, metalness: .42 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x08090a, roughness: .85 }),
  red: new THREE.MeshStandardMaterial({ color: 0xd2281d, roughness: .3, metalness: .15 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x9aa0a5, roughness: .32, metalness: .9 }),
  rope: new THREE.MeshStandardMaterial({ color: 0xa7acb0, roughness: .4, metalness: .85 }),
  lens: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0cc, emissiveIntensity: 1.2, roughness: .15 }),
  punch: new THREE.MeshStandardMaterial({ color: 0x3a3e42, roughness: .45, metalness: .6 })
});
const kit = (THREE, name) => {
  const g = new THREE.Group(); g.name = name;
  const part = (n, ex) => { const p = new THREE.Group(); p.name = n; p.userData.explode = new THREE.Vector3(...ex); g.add(p); return p };
  const add = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o };
  const tube = (p, pts, r, m) => add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), false, 'centripetal'), 96, r, 16), m);
  const strut = (p, a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = add(p, new THREE.CylinderGeometry(r, r, A.distanceTo(B), 14), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); return o };
  const finish = (spec, extra = {}) => { for (const p of g.children) p.userData.home = p.position.clone(); return { group: g, spec, ...extra, explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) } } };
  return { g, part, add, tube, strut, finish };
};
// polygon in the side view (z,y) extruded across x from x0 to x1
const sideExtrude = (THREE, pts, x0, x1, bev = .008) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: x1 - x0 - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 }); geo.rotateY(-Math.PI / 2); geo.translate(x1 - bev, 0, 0); return geo };
// polygon in the plan view (x,z) extruded up in y from y0, height h
const planExtrude = (THREE, pts, y0, h, bev = .008) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: h - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 }); geo.rotateX(-Math.PI / 2); geo.translate(0, y0 + bev, 0); return geo };

/* 1. Front bullbar with winch — 1,760 × 720 mm, 420 mm deep at the hoop / 310 mm at the base, plate 1,180 mm,
      main tube Ø76 × 3.0, secondary Ø50 × 2.5, skid plate 6 mm, HS steel S355 powder coated, 12,000 lb winch, 2 × 3.25 t D-shackles, ~38 kg. */
export function buildTrxBullbar(THREE) {
  const M = mats(THREE), K = kit(THREE, 'TRXBullbarWinch'), { part, add, tube, strut } = K;
  const ZB = 2.56, ZF = 2.87, YB = .5, YT = .86;             // back / front face of the 310 mm base, beam bottom/top
  // ② Bumper body: centre plate section 1,180 wide with a winch bay, swept wings out to 1,760
  const body = part('Bumper body', [0, 0, 0]);
  add(body, sideExtrude(THREE, [[ZB, YB], [ZF - .05, YB], [ZF, YB + .05], [ZF, YB + .13], [ZB, YB + .13]], -.59, .59), M.coat);   // lower beam
  add(body, sideExtrude(THREE, [[ZB, YT - .06], [ZF - .03, YT - .06], [ZF + .01, YT - .03], [ZF - .03, YT], [ZB, YT]], -.59, .59), M.coat);   // top lip
  for (const k of [-1, 1]) add(body, sideExtrude(THREE, [[ZB, YB + .13], [ZF, YB + .13], [ZF, YT - .06], [ZB, YT - .06]], k < 0 ? -.59 : .3, k < 0 ? -.3 : .59), M.coat);   // winch-bay cheeks
  for (const k of [-1, 1]) {
    const pl = [[k * .59, ZB], [k * .59, ZF], [k * .76, ZF - .09], [k * .88, ZF - .21], [k * .88, ZB + .02], [k * .8, ZB]];
    add(body, planExtrude(THREE, k < 0 ? pl : pl.slice().reverse(), YB + .07, YT - YB - .07), M.coat);                          // swept wings
    add(body, new THREE.BoxGeometry(.12, .035, .02), M.lens, k * .74, YB + .2, ZF - .1).rotation.y = k * -.6;                   // wing LED
    add(body, new THREE.BoxGeometry(.13, .055, .012), M.dark, k * .74, YB + .2, ZF - .11).rotation.y = k * -.6;
  }
  add(body, new THREE.BoxGeometry(.6, .13, .012), M.coat2, 0, YB + .2, ZB + .03);                                              // bay back wall
  // ⑥ Skid plate 1,180 × 6 mm with angular cut-outs, angled under the nose
  const skid = part('Skid plate 6 mm', [0, -.2, .12]);
  { const s = new THREE.Shape(); s.moveTo(-.59, 0); s.lineTo(.59, 0); s.lineTo(.5, .2); s.lineTo(-.5, .2); s.closePath();
    for (const [cx, sl] of [[-.33, 1], [-.16, 1], [.16, -1], [.33, -1]]) { const h = new THREE.Path(); h.moveTo(cx - .05 * sl, .05); h.lineTo(cx + .02 * sl, .05); h.lineTo(cx + .06 * sl, .15); h.lineTo(cx - .01 * sl, .15); h.closePath(); s.holes.push(h) }
    const geo = new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: false }); const o = add(skid, geo, M.coat2, 0, YB - .02, ZF - .02); o.rotation.x = -Math.PI / 2 + .55; o.scale.z = -1 }
  // ① Hoop: main tube Ø76 from wing tip to wing tip, leaning forward to 420 mm at the top (720 mm overall height)
  const hoop = part('Hoop Ø76', [0, .32, .05]), r1 = .038, r2 = .025, top = YB - .1 + .72;
  tube(hoop, [[-.84, YT, ZB + .1], [-.86, YT + .12, ZB + .2], [-.78, top - .05, ZB + .33], [-.6, top, ZB + .4], [0, top, ZB + .42], [.6, top, ZB + .4], [.78, top - .05, ZB + .33], [.86, YT + .12, ZB + .2], [.84, YT, ZB + .1]], r1, M.coat);
  for (const k of [-1, 1]) {
    strut(hoop, [k * .3, YT, ZF - .09], [k * .3, top - .02, ZB + .41], r2, M.coat);                                            // uprights Ø50
    tube(hoop, [[k * .59, YT - .03, ZF - .02], [k * .74, YT + .02, ZF - .06], [k * .88, YT, ZF - .2], [k * .9, YT - .05, ZB + .05]], r2, M.coat);   // wing tubes Ø50
    for (const y of [YT + .003]) add(hoop, new THREE.BoxGeometry(.09, .012, .09), M.coat2, k * .84, y, ZB + .1);
  }
  // ⑦ Twin square LED pods on the top lip between the uprights
  const led = part('LED pods', [0, .2, .15]);
  for (const k of [-1, 1]) { const x = k * .15; add(led, new THREE.BoxGeometry(.14, .14, .08), M.coat, x, YT + .1, ZF - .05); add(led, new THREE.BoxGeometry(.12, .12, .006), M.lens, x, YT + .1, ZF - .007);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) add(led, new THREE.CylinderGeometry(.012, .012, .004, 10), M.steel, x - .035 + i * .035, YT + .065 + j * .035, ZF - .002).rotation.x = Math.PI / 2;
    add(led, new THREE.BoxGeometry(.03, .04, .03), M.coat, x, YT + .02, ZF - .05) }
  // ③ Winch 12,000 lb — 535 × 180 × 175 mm, steel rope, red hook, hawse fairlead on the front
  const w = part('Winch 12,000 lb', [0, .1, .32]), WY = YB + .21, WZ = ZB + .14;
  const along = o => { o.rotation.z = Math.PI / 2; return o };
  along(add(w, new THREE.CylinderGeometry(.068, .068, .25, 28), M.rope, 0, WY, WZ));
  for (let i = 0; i < 10; i++) { const r = add(w, new THREE.TorusGeometry(.07, .005, 6, 28), M.rope, -.11 + i * .025, WY, WZ); r.rotation.y = Math.PI / 2 }
  for (const k of [-1, 1]) along(add(w, new THREE.CylinderGeometry(.088, .088, .014, 28), M.coat, k * .13, WY, WZ));
  along(add(w, new THREE.CylinderGeometry(.085, .085, .14, 24), M.coat, -.21, WY, WZ));
  { const lb = add(w, new THREE.BoxGeometry(.04, .07, .002), M.red, -.21, WY, WZ + .087) }
  add(w, new THREE.BoxGeometry(.11, .16, .16), M.coat, .21, WY, WZ);
  add(w, new THREE.BoxGeometry(.2, .07, .11), M.coat, 0, WY + .11, WZ - .02);
  add(w, new THREE.BoxGeometry(.05, .02, .002), M.red, .06, WY + .11, WZ + .037);
  for (const [y, z] of [[WY - .07, WZ + .08], [WY + .07, WZ + .08]]) along(add(w, new THREE.CylinderGeometry(.008, .008, .3, 8), M.steel, 0, y, z));
  { const s = new THREE.Shape(), a = .11, b = .04; s.absarc(-a + b, 0, b, Math.PI / 2, Math.PI * 1.5, false); s.lineTo(a - b, -b); s.absarc(a - b, 0, b, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-a + b, b);
    const h = new THREE.Path(); h.absarc(-.05, 0, .015, Math.PI / 2, Math.PI * 1.5, false); h.lineTo(.05, -.015); h.absarc(.05, 0, .015, -Math.PI / 2, Math.PI / 2, false); h.lineTo(-.05, .015); s.holes.push(h);
    add(w, new THREE.ExtrudeGeometry(s, { depth: .018, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), M.steel, 0, WY - .01, ZF + .004) }
  { const c = add(w, new THREE.CylinderGeometry(.006, .006, .18, 8), M.rope, 0, WY - .01, (WZ + ZF) / 2 + .03); c.rotation.x = Math.PI / 2 }
  { const hk = add(w, new THREE.TorusGeometry(.024, .008, 8, 20, Math.PI * 1.4), M.red, 0, WY - .04, ZF + .055); hk.rotation.set(0, Math.PI / 2, Math.PI * .3) }
  // ④ D-shackles 3.25 t × 2, hanging from tabs under the lower beam
  const dsh = part('D-shackles 3.25 t', [0, -.12, .12]);
  for (const k of [-1, 1]) { const x = k * .43;
    for (const d of [-.024, .024]) add(dsh, new THREE.BoxGeometry(.012, .08, .07), M.coat2, x + d, YB - .02, ZF - .02);
    const sh = new THREE.Group(); sh.position.set(x, YB - .03, ZF + .02); dsh.add(sh);
    const bow = add(sh, new THREE.TorusGeometry(.05, .013, 12, 32, Math.PI * 1.3), M.red, 0, -.05, .01); bow.rotation.set(0, Math.PI / 2, Math.PI * 1.35);
    { const p = add(sh, new THREE.CylinderGeometry(.011, .011, .09, 12), M.steel, 0, 0, 0); p.rotation.z = Math.PI / 2 }
    for (const e of [-1, 1]) { const c = add(sh, new THREE.CylinderGeometry(.019, .019, .014, 14), M.red, e * .04, 0, 0); c.rotation.z = Math.PI / 2 } }
  // ⑤ Chassis mounting brackets: plate bolted to the chassis rail
  const br = part('Chassis brackets', [0, 0, -.22]);
  for (const k of [-1, 1]) { const x = k * .5; add(br, new THREE.BoxGeometry(.012, .26, .28), M.coat2, x, YB + .16, ZB - .13); add(br, new THREE.BoxGeometry(.16, .26, .012), M.coat2, x - k * .07, YB + .16, ZB - .005);
    for (const y of [YB + .08, YB + .24]) for (const z of [ZB - .06, ZB - .2]) { const b = add(br, new THREE.CylinderGeometry(.012, .012, .012, 6), M.steel, x + k * .008, y, z); b.rotation.z = Math.PI / 2 } }
  return K.finish([['Material', 'HS steel (S355)'], ['Main tube', 'Ø76 × 3.0 mm'], ['Secondary tube', 'Ø50 × 2.5 mm'], ['Width × height', '1,760 × 720 mm'], ['Depth', '420 mm (310 at base)'], ['Skid plate', '6.0 mm, 1,180 mm'], ['Winch', '12,000 lb (5.4 t)'], ['D-shackle', '3.25 t (×2)'], ['Weight', '~38 kg']], { winch: w });
}

/* 2. Rock sliders — 2,000 mm, 160 mm tall, 340 mm kick-out, main tube Ø60 × 3.0, 4.0 mm punch step plate,
      5.0 mm brackets 130 mm with Ø12.5 holes ×2, HS steel S355 powder coated, ~22 kg pair. */
export function buildTrxSliders(THREE) {
  const M = mats(THREE), K = kit(THREE, 'TRXRockSliders'), { part, add, tube, strut } = K;
  const L = 1.0, Z0 = .02, XO = 1.0, XI = XO - .34 + .03, Y = .5, R = .03;
  for (const k of [-1, 1]) {
    const s = part((k < 0 ? 'Left' : 'Right') + ' slider', [k * .35, -.06, 0]), xo = k * XO, xi = k * XI;
    // one bent Ø60 tube: outer rail with up-swept ends (160 mm) that return to the frame
    tube(s, [[xi, Y + .06, Z0 + L - .02], [k * (XO - .1), Y + .13, Z0 + L - .02], [xo, Y + .08, Z0 + L - .16], [xo, Y, Z0 + L - .34], [xo, Y, Z0], [xo, Y, Z0 - L + .34], [xo, Y + .08, Z0 - L + .16], [k * (XO - .1), Y + .13, Z0 - L + .02], [xi, Y + .06, Z0 - L + .02]], R, M.coat);
    // 4 mm punch-plate step over the middle
    const stepW = XO - XI - .02, sx = k * (XO + XI) / 2, sl = 1.05;
    add(s, new THREE.BoxGeometry(stepW, .004, sl), M.punch, sx, Y + R - .004, Z0);
    for (const e of [-1, 1]) add(s, new THREE.BoxGeometry(.004, .03, sl), M.coat2, sx + e * stepW / 2, Y + R - .016, Z0);
    const holes = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .006, .03), M.dark, 26), m4 = new THREE.Matrix4(); let n = 0;
    for (let z = Z0 - sl / 2 + .07; z < Z0 + sl / 2 - .05 && n < 26; z += .085) for (const dx of [-.07, .07]) if (n < 26) holes.setMatrixAt(n++, m4.makeTranslation(sx + dx, Y + R - .002, z));
    holes.count = n; s.add(holes);
    // inner support tube and cross struts under the step
    strut(s, [xi, Y, Z0 - .62], [xi, Y, Z0 + .62], .022, M.coat);
    for (const z of [Z0 - .55, Z0, Z0 + .55]) strut(s, [xi, Y, z], [xo, Y, z], .022, M.coat);
    // 3 × 5 mm brackets, 130 mm, up to the chassis, 2 × Ø12.5 bolts each
    for (const z of [Z0 - .55, Z0, Z0 + .55]) {
      add(s, new THREE.BoxGeometry(.005, .13, .09), M.coat2, k * (XI - .05), Y + .08, z);
      add(s, new THREE.BoxGeometry(.06, .005, .09), M.coat2, k * (XI - .02), Y + .02, z);
      for (const dy of [.05, .11]) { const b = add(s, new THREE.CylinderGeometry(.0125, .0125, .012, 6), M.steel, k * (XI - .055), Y + dy, z); b.rotation.z = Math.PI / 2 } }
    for (const e of [-1, 1]) { const c = add(s, new THREE.CylinderGeometry(R * .9, R * .9, .006, 16), M.coat2, xi, Y + .06, Z0 + e * (L - .02)); c.rotation.x = Math.PI / 2 }
  }
  return K.finish([['Material', 'HS steel (S355)'], ['Length', '2,000 mm'], ['Height', '160 mm'], ['Kick-out', '340 mm'], ['Main tube', 'Ø60 × 3.0 mm'], ['Step plate', '4.0 mm punch plate'], ['Brackets', '5.0 mm, Ø12.5 × 2'], ['Weight (pair)', '~22 kg']]);
}

/* 3. Roof platform rack + 40" LED bar (draft spec, no sheet yet) — low-profile aluminium platform 1,500 × 1,300 mm
      over the crew-cab roof (flat at y ≈ 1.95 from z 0.7 to −0.9, edges x ±0.74), 6 gutter clamps, wind fairing. */
export function buildTrxRoofRack(THREE) {
  const M = mats(THREE), K = kit(THREE, 'TRXRoofRack'), { part, add } = K;
  const alu = new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: .5, metalness: .6 }), alu2 = new THREE.MeshStandardMaterial({ color: 0x2c2f33, roughness: .45, metalness: .65 });
  const Y = 2.03, X = .65, ZF = .66, ZR = -.84;
  // ① Platform: perimeter extrusion (40 × 20) + 9 slats
  const plat = part('Platform 1,500 × 1,300', [0, .3, 0]);
  for (const k of [-1, 1]) add(plat, new THREE.BoxGeometry(.04, .025, ZF - ZR), alu, k * X, Y, (ZF + ZR) / 2);
  for (const z of [ZF, ZR]) add(plat, new THREE.BoxGeometry(X * 2 + .04, .025, .04), alu, 0, Y, z);
  for (let i = 1; i < 10; i++) { const z = ZF - (ZF - ZR) * i / 10; add(plat, new THREE.BoxGeometry(X * 2, .018, .05), alu2, 0, Y + .004, z); add(plat, new THREE.BoxGeometry(X * 2, .004, .008), M.dark, 0, Y + .014, z) }
  // ② Wind fairing with the LED bar tucked under it
  const fair = part('Wind fairing + 40" LED', [0, .1, .3]);
  { const f = add(fair, new THREE.BoxGeometry(X * 2 + .04, .005, .14), alu, 0, Y + .015, ZF + .05); f.rotation.x = .38 }
  add(fair, new THREE.BoxGeometry(1.02, .06, .06), M.coat, 0, Y - .02, ZF + .03);
  for (let i = 0; i < 12; i++) add(fair, new THREE.BoxGeometry(.07, .035, .006), M.lens, -.47 + i * .0855, Y - .02, ZF + .062);
  for (const k of [-1, 1]) add(fair, new THREE.BoxGeometry(.02, .07, .07), M.coat2, k * .52, Y - .02, ZF + .03);
  // ③ Gutter clamps ×6 down onto the roof edge
  const ft = part('Gutter clamps ×6', [0, -.12, 0]);
  for (const k of [-1, 1]) for (const z of [ZF - .1, (ZF + ZR) / 2, ZR + .1]) {
    add(ft, new THREE.BoxGeometry(.06, .07, .06), alu2, k * (X + .02), Y - .045, z);
    add(ft, new THREE.BoxGeometry(.03, .04, .05), alu2, k * (X + .07), Y - .07, z);
    add(ft, new THREE.BoxGeometry(.06, .008, .06), M.dark, k * (X + .02), 1.956, z);
    add(ft, new THREE.CylinderGeometry(.008, .008, .012, 6), M.steel, k * (X + .02), Y - .006, z) }
  return K.finish([['Platform', '1,500 × 1,300 mm'], ['Material', 'Aluminium 6063 extrusion'], ['Slats', '9 × T-slot, 150 mm pitch'], ['Mounting', '6 × roof gutter clamps'], ['Light', '40" LED bar under fairing'], ['Load', '150 kg static / 75 kg off-road'], ['Weight', '~19 kg'], ['Spec', 'Draft — send a sheet to match']]);
}
