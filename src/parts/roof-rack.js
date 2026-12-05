// Part 2 — Steel roof rack (reference sheet): 1,650 L × 1,250 W × 140 H mm, Ø31.8 mm (1.25") tube frame,
// slats 25 × 25 × 2 mm RHS at ~120 mm, 4 mm plate brackets, 6 × M10 to roll bar / body, 150 kg static load.
// Jeep model coordinates (metres, forward +z). Rack bottom sits at y 1.95 over the roll cage.
export function buildRoofRack(THREE, opts = {}) {
  const g = new THREE.Group(); g.name = 'SteelRoofRack';
  const paint = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: .62, metalness: .38 });
  const paint2 = new THREE.MeshStandardMaterial({ color: 0x25282b, roughness: .58, metalness: .4 });
  const bolt = new THREE.MeshStandardMaterial({ color: 0x8e9398, roughness: .35, metalness: .85 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: .9 });
  const led = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffe2a0, emissiveIntensity: 1.1, roughness: .2 });
  const part = (name, ex) => { const p = new THREE.Group(); p.name = name; p.userData.explode = new THREE.Vector3(...ex); g.add(p); return p };
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m };
  const R = .0159, W = 1.25 / 2 - R, ZF = .64, ZR = ZF - 1.65 + R * 2, Y0 = 1.885 + R, Y1 = 1.885 + .14 - R, rc = .13;
  // rounded-rectangle loop; front edge can drop to make the wind fairing
  const loop = (y, yFront, inset = 0) => { const w = W - inset, f = ZF - inset - .0, r = ZR + inset, pts = [];
    const corner = (cx, cz, a0, yy) => { for (let i = 0; i <= 4; i++) { const a = a0 + i * Math.PI / 8; pts.push(new THREE.Vector3(cx + Math.cos(a) * rc, yy, cz + Math.sin(a) * rc)) } };
    corner(w - rc, f - rc, 0, yFront); corner(-w + rc, f - rc, Math.PI / 2, yFront); corner(-w + rc, r + rc, Math.PI, y); corner(w - rc, r + rc, Math.PI * 1.5, y);
    return new THREE.CatmullRomCurve3(pts, true, 'centripetal') };

  // Tube frame: lower loop, upper loop (front corners drop into a fairing), posts
  const frame = part('Tube frame Ø31.8', [0, .2, 0]);
  add(frame, new THREE.TubeGeometry(loop(Y0, Y0), 140, R, 12, true), paint);
  add(frame, new THREE.TubeGeometry(loop(Y1, Y0 + .055, .02), 140, R, 12, true), paint);
  const sides = [ZF - .32, ZF - .62, ZF - .92, ZF - 1.22, ZR + .14];
  for (const k of [-1, 1]) for (const z of sides) add(frame, new THREE.CylinderGeometry(R * .85, R * .85, Y1 - Y0, 10), paint, k * (W - .01), (Y0 + Y1) / 2, z);
  for (const x of [-.3, 0, .3]) add(frame, new THREE.CylinderGeometry(R * .85, R * .85, Y1 - Y0, 10), paint, x, (Y0 + Y1) / 2, ZR + .01);
  // cross members carrying the slats
  for (const z of [ZF - .16, ZF - .6, ZF - 1.05, ZR + .12]) { const c = add(frame, new THREE.CylinderGeometry(R * .9, R * .9, W * 2, 10), paint, 0, Y0, z); c.rotation.z = Math.PI / 2 }
  // Slats: 25 × 25 RHS running lengthwise, ~120 mm apart
  const slats = part('Slats 25×25 RHS', [0, .42, 0]);
  const n = 9, span = .96;
  for (let i = 0; i < n; i++) add(slats, new THREE.BoxGeometry(.025, .025, ZF - ZR - .14), paint2, -span / 2 + i * span / (n - 1), Y0 + R + .0125, (ZF + ZR) / 2 - .02);
  // Integrated LED bar in the front fairing
  const lb = part('LED light bar', [0, .2, .3]);
  add(lb, new THREE.BoxGeometry(.86, .05, .05), paint, 0, Y0 + .03, ZF - .02);
  for (let i = 0; i < 10; i++) add(lb, new THREE.BoxGeometry(.074, .03, .006), led, -.387 + i * .086, Y0 + .03, ZF + .006);
  for (const k of [-1, 1]) add(lb, new THREE.BoxGeometry(.03, .05, .05), paint2, k * .45, Y0 + .03, ZF - .02);
  // Brackets: 4 mm plate L-feet, 3 per side, M10 bolts, rubber pads
  const br = part('Mounting brackets (4 mm)', [0, -.02, 0]);
  // clamp brackets onto the roll-cage side rails (rail centre x ±0.65, y 1.805, tube r ≈ 0.03)
  const feet = [ZF - .2, ZF - .82, ZR + .12], RX = .65, RY = 1.805, RR = .031;
  for (const k of [-1, 1]) for (const z of feet) {
    add(br, new THREE.BoxGeometry(.075, .006, .07), paint2, k * (RX - .012), Y0 - R - .003, z);            // tab under the rack tube
    add(br, new THREE.BoxGeometry(.006, Y0 - R - (RY + RR), .07), paint2, k * (RX + .03), (Y0 - R + RY + RR) / 2, z);   // 4 mm drop plate
    add(br, new THREE.BoxGeometry(.07, .022, .07), paint2, k * RX, RY + RR + .011, z);                      // saddle on the rail
    add(br, new THREE.BoxGeometry(.07, .004, .07), rubber, k * RX, RY + RR + .002, z);
    const ub = add(br, new THREE.TorusGeometry(RR + .006, .0055, 8, 20, Math.PI), bolt, k * RX, RY, z); ub.rotation.z = Math.PI;   // U-bolt round the rail
    for (const dx of [-1, 1]) { add(br, new THREE.CylinderGeometry(.0055, .0055, .03, 8), bolt, k * RX + dx * (RR + .006), RY + .02, z); add(br, new THREE.CylinderGeometry(.009, .009, .007, 6), bolt, k * RX + dx * (RR + .006), RY + RR + .025, z) }
  }
  // optional expedition load: 2 recovery boards on mount pins + 20 L jerry can in a steel holder
  const load = part('Expedition load', [0, .45, 0]); load.visible = !!opts.load;
  const top = Y0 + R + .025;                                   // top of the slats
  const orange = new THREE.MeshStandardMaterial({ color: 0xe8701a, roughness: .7 }), orangeD = new THREE.MeshStandardMaterial({ color: 0xb9520f, roughness: .8 });
  const olive = new THREE.MeshStandardMaterial({ color: 0x4a5a2c, roughness: .55, metalness: .15 }), oliveD = new THREE.MeshStandardMaterial({ color: 0x3a4722, roughness: .6, metalness: .15 });
  { // board outline: long rounded plate with tapered digging ends and 3 handle slots
    const L = 1.07, Wb = .33, sh = new THREE.Shape(), t = .06;
    sh.moveTo(-L / 2 + t, -Wb / 2); sh.lineTo(L / 2 - t, -Wb / 2); sh.lineTo(L / 2, -Wb / 2 + .05); sh.lineTo(L / 2, Wb / 2 - .05); sh.lineTo(L / 2 - t, Wb / 2); sh.lineTo(-L / 2 + t, Wb / 2); sh.lineTo(-L / 2, Wb / 2 - .05); sh.lineTo(-L / 2, -Wb / 2 + .05); sh.lineTo(-L / 2 + t, -Wb / 2);
    for (const hx of [-.38, 0, .38]) { const h = new THREE.Path(); h.absarc(hx - .05, 0, .022, Math.PI / 2, Math.PI * 1.5, false); h.lineTo(hx + .05, -.022); h.absarc(hx + .05, 0, .022, -Math.PI / 2, Math.PI / 2, false); h.lineTo(hx - .05, .022); sh.holes.push(h) }
    const boardGeo = new THREE.ExtrudeGeometry(sh, { depth: .022, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }); boardGeo.rotateX(-Math.PI / 2); boardGeo.rotateY(Math.PI / 2);
    const nub = new THREE.ConeGeometry(.009, .016, 6), nubs = [];
    for (let a = -.48; a <= .48; a += .06) for (const b of [-.12, -.06, .06, .12]) if (Math.abs(((a + .48) % .38) - .19) > .02 || Math.abs(b) > .07) nubs.push([b, a]);
    for (const [bx, lift] of [[-.4, 0], [-.4, .042]]) {
      add(load, boardGeo, orange, bx, top + .004 + lift, -.28);
      const inst = new THREE.InstancedMesh(nub, orangeD, nubs.length), m4 = new THREE.Matrix4();
      nubs.forEach(([x, z], i) => inst.setMatrixAt(i, m4.makeTranslation(bx + x, top + .04 + lift, -.28 + z))); inst.castShadow = true; load.add(inst);
    }
    for (const z of [-.28 - .38, -.28 + .38]) { add(load, new THREE.CylinderGeometry(.01, .01, .12, 10), bolt, -.4, top + .05, z); add(load, new THREE.CylinderGeometry(.03, .03, .02, 6), paint2, -.4, top + .115, z) }
  }
  { // NATO jerry can 470 × 340 × 160, upright, in a steel holder
    const jx = .36, jz = ZR + .3, H = .47, Wj = .34, Dj = .16, base = top + .012;
    const sh = new THREE.Shape(); sh.moveTo(-Wj / 2, 0); sh.lineTo(Wj / 2, 0); sh.lineTo(Wj / 2, H - .07); sh.lineTo(Wj / 2 - .05, H); sh.lineTo(-Wj / 2 + .05, H); sh.lineTo(-Wj / 2, H - .07); sh.lineTo(-Wj / 2, 0);
    const can = new THREE.ExtrudeGeometry(sh, { depth: Dj - .02, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 3 }); can.translate(0, 0, -(Dj - .02) / 2);
    const cg = new THREE.Group(); cg.position.set(jx, base, jz); cg.rotation.y = Math.PI / 2; load.add(cg);
    add(cg, can, olive);
    for (const s2 of [-1, 1]) for (const sgn of [-1, 1]) { const x = add(cg, new THREE.BoxGeometry(.4, .016, .006), oliveD, 0, H * .45, s2 * (Dj / 2 + .002)); x.rotation.z = sgn * .9 }
    for (const hx of [-.09, 0, .09]) { const hb = add(cg, new THREE.CylinderGeometry(.009, .009, .1, 8), olive, hx, H + .035, 0); hb.rotation.x = Math.PI / 2; add(cg, new THREE.BoxGeometry(.012, .04, .012), olive, hx, H + .015, -.045); add(cg, new THREE.BoxGeometry(.012, .04, .012), olive, hx, H + .015, .045) }
    const sp = add(cg, new THREE.CylinderGeometry(.03, .034, .05, 14), oliveD, Wj / 2 - .07, H + .01, 0); sp.rotation.z = -.5;
    // holder: base tray, two uprights, strap with buckle
    add(cg, new THREE.BoxGeometry(Wj + .04, .012, Dj + .04), paint2, 0, -.006, 0);
    for (const sx of [-1, 1]) add(cg, new THREE.BoxGeometry(.025, H * .7, .025), paint2, sx * (Wj / 2 + .02), H * .35, -(Dj / 2 + .015));
    add(cg, new THREE.BoxGeometry(Wj + .06, .035, Dj + .05), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .9 }), 0, H * .62, 0);
    add(cg, new THREE.BoxGeometry(.04, .045, .012), bolt, 0, H * .62, Dj / 2 + .03);
  }
  for (const p of g.children) p.userData.home = p.position.clone();
  return {
    group: g, load,
    explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) },
    spec: [['L × W × H', '1,650 × 1,250 × 140 mm'], ['Frame', 'Ø31.8 mm (1.25") tube'], ['Slats', '25 × 25 × 2 mm RHS'], ['Slat spacing', '120 mm typ.'], ['Brackets', '4 mm plate'], ['Mounting', '6 × M10 to roll bar / body'], ['Load (static)', '150 kg']]
  };
}
