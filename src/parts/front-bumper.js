// Part 1 — Front bull bar + winch (technical reference sheet v3)
// W 1,300 × H 420 × D 340 mm · bull-bar tube Ø60 mm · shell 6–8 mm · winch plate 6–8 mm · shackle pin ≈ Ø22 mm.
// Separate parts (bar, shell, winch, plate, brackets, shackle mounts, fairlead, hardware) so it can explode/animate.
// Model coordinates of the Jeep: metres, ground y = 0, forward +z.
export function buildFrontBumper(THREE) {
  const g = new THREE.Group(); g.name = 'FrontBullBarWinch';
  const paint = new THREE.MeshStandardMaterial({ color: 0x1b1d1f, roughness: .7, metalness: .3 });
  const paint2 = new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: .62, metalness: .32 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: .85 });
  const red = new THREE.MeshStandardMaterial({ color: 0xd2281d, roughness: .32, metalness: .1 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd3d7da, roughness: .2, metalness: .95 });
  const cable = new THREE.MeshStandardMaterial({ color: 0x9ea3a7, roughness: .38, metalness: .9 });
  const bolt = new THREE.MeshStandardMaterial({ color: 0x8e9398, roughness: .35, metalness: .85 });
  const part = (name, explode) => { const p = new THREE.Group(); p.name = name; p.userData.explode = new THREE.Vector3(...explode); g.add(p); return p };
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m };
  const Y = .5, ZB = 2.28, ZF = 2.6;
  const shellPiece = (p, pts, x0, x1, mat, ch = .025) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); const geo = new THREE.ExtrudeGeometry(s, { depth: x1 - x0 - ch * 2, bevelEnabled: true, bevelSegments: 1, bevelSize: ch * .6, bevelThickness: ch }); geo.rotateY(-Math.PI / 2); return add(p, geo, mat, x1 - ch, 0, 0) };
  const wingProfile = [[ZB, Y], [ZF - .06, Y], [ZF, Y + .06], [ZF, Y + .13], [ZF - .045, Y + .185], [ZB, Y + .185]];

  // ② Bumper shell: two boxy wings + a low centre front wall around the winch bay
  const shell = part('Bumper shell', [0, 0, 0]);
  shellPiece(shell, wingProfile, -.65, -.33, paint, .035);
  shellPiece(shell, wingProfile, .33, .65, paint, .035);
  shellPiece(shell, [[ZF - .075, Y], [ZF - .06, Y], [ZF, Y + .06], [ZF, Y + .11], [ZF - .03, Y + .125], [ZF - .075, Y + .125]], -.345, .345, paint, .01);
  add(shell, new THREE.BoxGeometry(.7, .02, ZF - ZB - .07), paint2, 0, Y + .01, (ZB + ZF - .07) / 2);
  add(shell, new THREE.BoxGeometry(.7, .11, .02), paint2, 0, Y + .065, ZB + .01);
  for (const k of [-1, 1]) {
    add(shell, new THREE.BoxGeometry(.075, .012, .075), dark, k * .53, Y + .19, 2.44);
    for (const y of [Y + .085, Y + .115]) { const h = add(shell, new THREE.CylinderGeometry(.011, .011, .01, 12), dark, k * .43, y, ZF + .001); h.rotation.x = Math.PI / 2 }
    const h2 = add(shell, new THREE.CylinderGeometry(.016, .016, .01, 14), dark, k * .6, Y + .1, ZF - .012); h2.rotation.x = Math.PI / 2; h2.rotation.z = k * -.6;
  }
  // ④ Winch plate with slots
  const plate = part('Winch plate', [0, .09, 0]);
  add(plate, new THREE.BoxGeometry(.6, .008, .22), paint2, 0, Y + .024, 2.43);
  for (const x of [-.18, -.06, .06, .18]) add(plate, new THREE.BoxGeometry(.07, .009, .018), dark, x, Y + .025, 2.36);
  // ③ Winch: steel cable drum, faceted motor, chunky gear housing, control box
  const w = part('Winch', [0, .2, 0]);
  const ax = m => { m.rotation.z = Math.PI / 2; return m }, WY = Y + .115, WZ = 2.43;
  ax(add(w, new THREE.CylinderGeometry(.07, .07, .32, 32), cable, 0, WY, WZ));
  for (let i = 0; i < 13; i++) { const r = add(w, new THREE.TorusGeometry(.072, .0055, 6, 32), cable, -.144 + i * .024, WY, WZ); r.rotation.y = Math.PI / 2 }
  for (const k of [-1, 1]) ax(add(w, new THREE.CylinderGeometry(.092, .092, .018, 32), paint, k * .168, WY, WZ));
  ax(add(w, new THREE.CylinderGeometry(.088, .088, .17, 8), paint, -.27, WY, WZ));
  ax(add(w, new THREE.CylinderGeometry(.07, .08, .04, 8), paint2, -.375, WY, WZ));
  add(w, new THREE.BoxGeometry(.13, .17, .17), paint, .265, WY, WZ);
  add(w, new THREE.BoxGeometry(.03, .14, .14), paint2, .345, WY, WZ);
  add(w, new THREE.CylinderGeometry(.018, .018, .03, 12), dark, .265, WY + .1, WZ);
  for (const [y, z] of [[WY - .075, WZ + .085], [WY + .075, WZ + .085]]) ax(add(w, new THREE.CylinderGeometry(.009, .009, .36, 8), bolt, 0, y, z));
  { const s = new THREE.Shape(), a = .13, b = .075, r = .02; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    const geo = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }); geo.rotateX(-Math.PI / 2); add(w, geo, paint, 0, WY + .085, WZ) }
  // ⑦ Hawse fairlead on the centre front wall
  const fl = part('Fairlead', [0, 0, .14]);
  { const s = new THREE.Shape(), a = .13, b = .042; s.absarc(-a + b, 0, b, Math.PI / 2, Math.PI * 1.5, false); s.lineTo(a - b, -b); s.absarc(a - b, 0, b, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-a + b, b);
    const h = new THREE.Path(); h.absarc(-.065, 0, .017, Math.PI / 2, Math.PI * 1.5, false); h.lineTo(.065, -.017); h.absarc(.065, 0, .017, -Math.PI / 2, Math.PI / 2, false); h.lineTo(-.065, .017); s.holes.push(h);
    add(fl, new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 3 }), chrome, 0, Y + .085, ZF + .004) }
  for (const x of [-.105, .105]) { const b = add(fl, new THREE.CylinderGeometry(.009, .009, .012, 6), bolt, x, Y + .085, ZF + .03); b.rotation.x = Math.PI / 2 }
  { const c = add(fl, new THREE.CylinderGeometry(.006, .006, .2, 8), cable, 0, Y + .1, ZF - .08); c.rotation.x = 1.35 }
  // ⑥ Shackle mounts + red D-shackles
  for (const k of [-1, 1]) {
    const sm = part('Shackle mount ' + (k < 0 ? 'L' : 'R'), [k * .06, -.05, .16]), x = k * .49;
    for (const d of [-.03, .03]) { const t = new THREE.Shape(); t.moveTo(0, 0); t.lineTo(.07, 0); t.absarc(.07, .04, .04, -Math.PI / 2, Math.PI / 2, false); t.lineTo(0, .08); t.lineTo(0, 0); const geo = new THREE.ExtrudeGeometry(t, { depth: .016, bevelEnabled: false }); geo.rotateY(-Math.PI / 2); add(sm, geo, paint2, x + d + .008, Y + .03, ZF - .02) }
    const sh = new THREE.Group(); sh.position.set(x, Y + .07, ZF + .05); sm.add(sh);
    const bow = add(sh, new THREE.TorusGeometry(.05, .013, 12, 32, Math.PI * 1.32), red, 0, -.052, 0); bow.rotation.set(0, Math.PI / 2, Math.PI * 1.34);
    const pin = add(sh, new THREE.CylinderGeometry(.011, .011, .1, 12), chrome, 0, 0, 0); pin.rotation.z = Math.PI / 2;
    for (const e of [-1, 1]) { const c = add(sh, new THREE.CylinderGeometry(.02, .02, .014, 14), red, e * .045, 0, 0); c.rotation.z = Math.PI / 2 }
  }
  // ① Bull-bar tube Ø60 on tapered foot blocks
  const bar = part('Bull bar tube', [0, .26, 0]);
  for (const k of [-1, 1]) add(bar, new THREE.CylinderGeometry(.04, .062, .07, 4), paint, k * .53, Y + .22, 2.44).rotation.y = Math.PI / 4;
  const pts = [[-.53, Y + .25, 2.44], [-.5, Y + .33, 2.445], [-.45, Y + .39, 2.45], [-.36, Y + .415, 2.45], [0, Y + .42, 2.45], [.36, Y + .415, 2.45], [.45, Y + .39, 2.45], [.5, Y + .33, 2.445], [.53, Y + .25, 2.44]].map(p => new THREE.Vector3(...p));
  add(bar, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 72, .03, 16), paint);
  // ⑤ Mounting brackets (L/R)
  for (const k of [-1, 1]) {
    const br = part('Mounting bracket ' + (k < 0 ? 'L' : 'R'), [k * .1, -.08, -.2]);
    add(br, new THREE.BoxGeometry(.1, .14, .012), paint2, k * .44, Y + .09, ZB - .006);
    add(br, new THREE.BoxGeometry(.012, .14, .14), paint2, k * .44 + k * .044, Y + .09, ZB - .07);
    for (const y of [Y + .05, Y + .13]) for (const z of [ZB - .04, ZB - .1]) { const b = add(br, new THREE.CylinderGeometry(.011, .011, .01, 6), bolt, k * .44 + k * .052, y, z); b.rotation.z = Math.PI / 2 }
  }
  // ⑧ Hardware
  const hw = part('Hardware', [0, -.12, 0]);
  for (const k of [-1, 1]) for (const z of [2.37, 2.49]) add(hw, new THREE.CylinderGeometry(.01, .01, .012, 6), bolt, k * .127, Y + .032, z);
  // close the gap to the body: back face sits on the frame horns just ahead of the grille (z 2.12) + end infill plates
  for (const k of [-1, 1]) { const ip = new THREE.Mesh(new THREE.BoxGeometry(.2, .16, .14), paint2); ip.position.set(k * .55, Y + .09, ZB - .06); ip.castShadow = true; shell.add(ip) }
  { const v = new THREE.Mesh(new THREE.BoxGeometry(1.0, .07, .06), paint2); v.position.set(0, Y + .215, ZB - .02); shell.add(v) }   // top valance under the grille
  g.position.z = -.135;
  for (const p of g.children) p.userData.home = p.position.clone();
  return {
    group: g, winch: w,
    explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) },
    spec: [['W × H × D', '1,300 × 420 × 340 mm'], ['Bull bar tube', 'Ø60 mm'], ['Bumper shell', '6–8 mm steel'], ['Winch plate', '6–8 mm'], ['Shackle pin', '≈ Ø22 mm'], ['Fairlead', 'Hawse, synthetic or steel rope'], ['Finish', 'Matte painted steel']]
  };
}
