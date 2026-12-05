// Body covers for the open Jeep (model coordinates, metres, forward +z).
// Fits over the roll cage (rails x ±0.65, top y 1.83) and the rear tub (top y 1.21, tail z −2.16).
// Door openings stay open for the tube doors. The roof top stays under the roof-rack clamps (y < 1.885).
const ZH = .58, ZC = -.95, ZT = -2.12, YT = 1.21, YR = 1.875, XW = .8;

function shared(THREE) {
  const part = (g, name, ex) => { const p = new THREE.Group(); p.name = name; p.userData.explode = new THREE.Vector3(...ex); g.add(p); return p };
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m };
  // panel in the side view (z,y) with optional window hole, extruded in x
  const sidePanel = (pts, hole, t) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); if (hole) { const h = new THREE.Path(); hole.forEach(([z, y], i) => i ? h.lineTo(z, y) : h.moveTo(z, y)); s.holes.push(h) } const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }); geo.rotateY(-Math.PI / 2); return geo };
  // panel in the rear view (x,y), extruded in z
  const rearPanel = (pts, hole, t) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); if (hole) { const h = new THREE.Path(); hole.forEach(([x, y], i) => i ? h.lineTo(x, y) : h.moveTo(x, y)); s.holes.push(h) } return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }) };
  const rounded = (a, b, r, cx = 0, cy = 0) => { const p = []; for (const [x, y, a0] of [[a - r, b - r, 0], [-a + r, b - r, Math.PI / 2], [-a + r, -b + r, Math.PI], [a - r, -b + r, Math.PI * 1.5]]) for (let i = 0; i <= 4; i++) { const t = a0 + i * Math.PI / 8; p.push([cx + x + Math.cos(t) * r, cy + y + Math.sin(t) * r]) } return p };
  const finish = (g, spec, extra = {}) => { for (const p of g.children) p.userData.home = p.position.clone(); return { group: g, spec, ...extra, explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) } } };
  return { part, add, sidePanel, rearPanel, rounded, finish };
}

/* Soft top: black marine canvas on bows, zip-out clear-vinyl quarter and rear windows. */
export function buildSoftTop(THREE) {
  const { part, add, sidePanel, rearPanel, rounded, finish } = shared(THREE);
  const g = new THREE.Group(); g.name = 'SoftTop';
  const canvas = new THREE.MeshStandardMaterial({ color: 0x1b1c1d, roughness: .97, metalness: 0 });
  const seam = new THREE.MeshStandardMaterial({ color: 0x0d0e0f, roughness: .9 });
  const vinyl = new THREE.MeshStandardMaterial({ color: 0xb8c4c8, roughness: .12, metalness: .1, transparent: true, opacity: .38 });
  const zip = new THREE.MeshStandardMaterial({ color: 0x3a3c3e, roughness: .6, metalness: .3 });
  // roof sheet: sags slightly between the bows, wraps down at the edges
  const roof = part(g, 'Canvas roof', [0, .35, 0]);
  { const geo = new THREE.PlaneGeometry(XW * 2 + .04, ZH - ZT, 24, 60); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, bows = [ZH, -.1, ZC, -1.55, ZT];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + (ZH + ZT) / 2; let d = 1e9; for (const b of bows) d = Math.min(d, Math.abs(z - b)); const sag = Math.min(1, d / .3) * .014, edge = Math.max(0, Math.abs(x) - (XW - .04)) / .06; p.setXYZ(i, x, YR - .004 - sag - edge * edge * .05, z) }
    geo.computeVertexNormals(); const m = add(roof, geo, canvas); m.material = canvas; canvas.side = THREE.DoubleSide }
  for (const z of [ZH - .01, -.1, ZC, -1.55]) add(roof, new THREE.BoxGeometry(XW * 2 + .03, .012, .025), seam, 0, YR - .004, z);   // bow seams
  for (const k of [-1, 1]) add(roof, new THREE.CylinderGeometry(.008, .008, ZH - ZT, 8), seam, k * (XW + .015), YR - .045, (ZH + ZT) / 2).rotation.x = Math.PI / 2;
  // aluminium frame: windshield header channel, door-surround rails, tailgate bar, tub retention channels
  const rail = new THREE.MeshStandardMaterial({ color: 0x141516, roughness: .45, metalness: .55 }), snap = new THREE.MeshStandardMaterial({ color: 0xb9bdc0, roughness: .3, metalness: .9 });
  const fr = part(g, 'Frame & rails', [0, .12, 0]);
  add(fr, new THREE.BoxGeometry(XW * 2 + .02, .03, .045), rail, 0, YR - .035, ZH + .005);
  for (const k of [-1, 1]) { add(fr, new THREE.BoxGeometry(.03, .045, ZH - ZC), rail, k * (XW - .01), YR - .065, (ZH + ZC) / 2); add(fr, new THREE.BoxGeometry(.03, .016, ZH - ZC - .02), seam, k * (XW - .012), YR - .095, (ZH + ZC) / 2);
    add(fr, new THREE.BoxGeometry(.03, YR - .09 - YT, .03), rail, k * (XW - .005), (YR - .09 + YT) / 2, ZC);
    add(fr, new THREE.BoxGeometry(.03, .02, ZC - ZT), rail, k * (XW + .006), YT + .01, (ZC + ZT) / 2);
    for (let z = ZC - .15; z > ZT; z -= .3) add(fr, new THREE.SphereGeometry(.008, 8, 6), snap, k * (XW + .014), YT + .045, z) }
  add(fr, new THREE.BoxGeometry(XW * 2, .03, .03), rail, 0, YT + .02, ZT - .015);
  for (let x = -XW + .15; x < XW; x += .3) add(fr, new THREE.SphereGeometry(.008, 8, 6), snap, x, YT + .05, ZT - .014);
  // quarter curtains with clear windows
  for (const k of [-1, 1]) {
    const q = part(g, 'Quarter curtain ' + (k < 0 ? 'L' : 'R'), [k * .3, 0, 0]);
    const cn = add(q, new THREE.CylinderGeometry(.05, .05, YR - .05 - YT, 14, 1, true, 0, Math.PI / 2), canvas, k * (XW + .009 - .05), (YR - .05 + YT) / 2, ZT - .008 + .05); cn.rotation.y = k > 0 ? Math.PI / 2 : Math.PI;
    const win = rounded(.4, .17, .05, -1.5, 1.58).map(([z, y]) => [z, y]);
    add(q, sidePanel([[ZC, YT], [ZT + .05, YT], [ZT + .05, YR - .05], [ZC + .04, YR - .05], [ZC, YR - .1]], win, .008), canvas, k * (XW + .005) + (k > 0 ? .004 : .004), 0, 0);
    add(q, new THREE.BoxGeometry(.004, .34, .8), vinyl, k * (XW + .002), 1.58, -1.5);
    for (const [y, z, h, d] of [[1.76, -1.5, .008, .82], [1.4, -1.5, .008, .82]]) add(q, new THREE.BoxGeometry(.006, h, d), zip, k * (XW + .012), y, z);
    for (const z of [-1.92, -1.08]) add(q, new THREE.BoxGeometry(.006, .35, .008), zip, k * (XW + .012), 1.58, z);
  }
  // rear curtain with large clear window
  const r = part(g, 'Rear curtain', [0, 0, -.35]);
  add(r, rearPanel([[-XW + .05, YT], [XW - .05, YT], [XW - .05, YR - .05], [-XW + .05, YR - .05]], rounded(.6, .2, .06, 0, 1.58), .008), canvas, 0, 0, ZT - .008);
  add(r, new THREE.BoxGeometry(1.2, .4, .004), vinyl, 0, 1.58, ZT - .004);
  for (const y of [1.37, 1.79]) add(r, new THREE.BoxGeometry(1.22, .008, .006), zip, 0, y, ZT - .014);
  canvas.userData.stock = canvas.color.getHex();
  return finish(g, [['Type', 'Soft top · marine canvas'], ['Material', 'Black canvas, UV-stable'], ['Windows', 'Zip-out clear vinyl ×3'], ['Bows', '5, folding'], ['Fits', 'Over roll cage, open doors'], ['Weight', '≈ 30 kg']], { paint: canvas });
}

/* Hard top: body-colour fibreglass, two removable black front panels, tinted quarter and rear glass. */
export function buildHardTop(THREE) {
  const { part, add, sidePanel, rearPanel, rounded, finish } = shared(THREE);
  const g = new THREE.Group(); g.name = 'HardTop';
  const body = new THREE.MeshStandardMaterial({ color: 0x1565a8, roughness: .32, metalness: .35 });
  const black = new THREE.MeshStandardMaterial({ color: 0x151617, roughness: .6, metalness: .15 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x1b2328, roughness: .05, metalness: .6, transparent: true, opacity: .72 });
  const seal = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: .9 });
  const roofShape = (x0, x1, z0, z1, r = .05) => { const s = new THREE.Shape(); rounded((x1 - x0) / 2, (z0 - z1) / 2, r, (x0 + x1) / 2, (z0 + z1) / 2).forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); const geo = new THREE.ExtrudeGeometry(s, { depth: .028, bevelEnabled: true, bevelSize: .012, bevelThickness: .01, bevelSegments: 3 }); geo.rotateX(-Math.PI / 2); return geo };
  // removable front panels over the front seats
  const fp = part(g, 'Front panels (removable)', [0, .45, .1]);
  for (const k of [-1, 1]) add(fp, roofShape(k < 0 ? -XW + .01 : .005, k < 0 ? -.005 : XW - .01, ZH - .01, -.1), black, 0, YR - .038, 0);
  add(fp, new THREE.BoxGeometry(.03, .012, ZH + .1), seal, 0, YR - .006, (ZH - .1) / 2);
  // main shell: roof over the rear seats + cargo, with quarter walls and rear wall
  const sh = part(g, 'Hard-top shell', [0, .22, -.05]);
  add(sh, roofShape(-XW, XW, -.1, ZT + .02, .07), body, 0, YR - .038, 0);
  add(sh, new THREE.BoxGeometry(XW * 2 + .02, .012, .03), seal, 0, YR - .006, -.1);
  for (const k of [-1, 1]) {
    const win = rounded(.42, .19, .06, -1.53, 1.56).map(([z, y]) => [z, y]);
    add(sh, sidePanel([[ZC + .02, YT], [ZT + .03, YT], [ZT + .03, YR - .03], [ZC + .02, YR - .03]], win, .03), body, k * XW + (k > 0 ? .03 : 0), 0, 0);
    // black rubber surround on the quarter glass
    for (const [y, z, h, d] of [[1.756, -1.53, .02, .86], [1.364, -1.53, .02, .86]]) add(sh, new THREE.BoxGeometry(.012, h, d), seal, k * (XW + .032), y, z);
    for (const z of [-1.96, -1.1]) add(sh, new THREE.BoxGeometry(.012, .4, .02), seal, k * (XW + .032), 1.56, z);
    // door surround: body-colour channel above both door openings, rubber seal under it
    add(sh, new THREE.BoxGeometry(.04, .075, ZH - ZC + .02), body, k * (XW - .005), YR - .075, (ZH + ZC) / 2);
    add(sh, new THREE.BoxGeometry(.03, .016, ZH - ZC), seal, k * (XW - .01), YR - .12, (ZH + ZC) / 2);
    add(sh, new THREE.BoxGeometry(.04, YR - .12 - YT, .045), body, k * (XW + .005), (YR - .12 + YT) / 2, ZC + .005);   // C-pillar / quarter front edge
    add(sh, new THREE.BoxGeometry(.03, YR - .14 - YT - .05, .016), seal, k * (XW - .005), (YR - .14 + YT + .05) / 2, ZC + .04);
    // rounded rear corner
    const cn = add(sh, new THREE.CylinderGeometry(.06, .06, YR - .03 - YT, 16, 1, false, 0, Math.PI / 2), body, k * (XW + .03 - .06), (YR - .03 + YT) / 2, ZT - .03 + .06); cn.rotation.y = k > 0 ? Math.PI / 2 : Math.PI;
    // bottom seal on the tub + Torx bolts
    add(sh, new THREE.BoxGeometry(.05, .014, ZC - ZT), seal, k * (XW + .01), YT + .007, (ZC + ZT) / 2);
    for (const z of [-1.1, -1.5, -1.9]) { const b = add(sh, new THREE.CylinderGeometry(.009, .009, .008, 6), seal, k * (XW + .034), YT + .05, z); b.rotation.z = Math.PI / 2 }
    add(sh, new THREE.BoxGeometry(.006, .36, .82), glass, k * (XW + .012), 1.56, -1.53);
    add(sh, new THREE.BoxGeometry(.012, .012, ZH - ZT), seal, k * (XW + .012), YR - .05, (ZH + ZT) / 2);     // drip rail
    add(sh, new THREE.BoxGeometry(.035, .5, .035), black, k * (XW - .01), YR - .3, -.1);                    // B-pillar trim over the cage
  }
  add(sh, rearPanel([[-XW + .03, YT], [XW - .03, YT], [XW - .03, YR - .03], [-XW + .03, YR - .03]], rounded(.62, .21, .07, 0, 1.56), .03), body, 0, 0, ZT - .03);
  add(sh, new THREE.BoxGeometry(XW * 2 - .06, .014, .05), seal, 0, YT + .007, ZT - .01);
  // front: rubber seal on the windshield header, panel latches, centre T-bar
  add(sh, new THREE.BoxGeometry(XW * 2, .018, .03), seal, 0, YR - .052, ZH + .01);
  for (const k of [-1, 1]) add(sh, new THREE.BoxGeometry(.05, .016, .025), new THREE.MeshStandardMaterial({ color: 0x2b2e31, roughness: .4, metalness: .6 }), k * .35, YR - .047, ZH - .005);
  // rear liftgate glass + third brake light
  const lg = part(g, 'Liftgate glass', [0, 0, -.35]);
  add(lg, new THREE.BoxGeometry(1.24, .42, .008), glass, 0, 1.56, ZT - .035);
  add(lg, new THREE.BoxGeometry(.3, .025, .02), new THREE.MeshStandardMaterial({ color: 0xb01212, emissive: 0x500000, roughness: .3 }), 0, YR - .06, ZT - .04);
  for (const x of [-.45, .45]) add(lg, new THREE.BoxGeometry(.08, .03, .03), black, x, 1.8, ZT - .045);         // gas-strut hinges
  for (let i = 0; i < 7; i++) add(lg, new THREE.BoxGeometry(1.0, .002, .002), new THREE.MeshStandardMaterial({ color: 0x5a3a28, roughness: .6 }), 0, 1.42 + i * .042, ZT - .041);   // heater lines
  { const wp = add(lg, new THREE.BoxGeometry(.4, .012, .01), black, -.12, 1.39, ZT - .046); wp.rotation.z = .25; add(lg, new THREE.CylinderGeometry(.018, .018, .02, 12), black, 0, 1.37, ZT - .046).rotation.x = Math.PI / 2 }   // rear wiper
  add(lg, new THREE.BoxGeometry(.12, .025, .02), black, 0, 1.335, ZT - .045);   // latch handle
  return finish(g, [['Type', 'Hard top · 3-piece'], ['Material', 'Fibreglass, body colour'], ['Front panels', '2 × removable'], ['Glass', 'Tinted, heated rear'], ['Fits', 'Over roll cage, open doors'], ['Weight', '≈ 68 kg']], { paint: body });
}
