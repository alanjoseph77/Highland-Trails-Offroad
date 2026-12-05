// Part 8 — Rear spare-tyre carrier (sheet): HS steel 4 mm, up to a 35" tyre, 14.5 kg, heavy-duty hinge, lockable latch,
// 870 mm frame, 310 mm stand-off. Swing-out carrier built from 50 × 50 bevelled box section, pivoting on a gusseted
// hinge welded to the steel rear bumper and latching on a striker block at the other end.
// Jeep model coordinates (metres, forward +z): tailgate face z −2.16, steel bumper top y 0.69 / face z −2.36,
// tail lights x ±0.75, tailgate x ±0.6.
import { buildWheel } from './wheels.js';

// Box with bevelled edges (chamfered like cut-and-welded plate), centred on its origin.
export function bevelBox(THREE, w, h, d, mat, bev = .008) {
  const s = new THREE.Shape(), a = w / 2 - bev, b = h / 2 - bev;
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - bev * 2), bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 });
  g.translate(0, 0, -(d - bev * 2) / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}

export function buildSpareCarrier(THREE, { rim = 'm6', tread = 'mt', R = .438 } = {}) {
  const g = new THREE.Group(); g.name = 'SpareCarrier';
  const steel = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: .58, metalness: .42 });
  const steel2 = new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: .5, metalness: .48 });
  const bolt = new THREE.MeshStandardMaterial({ color: 0x9aa0a5, roughness: .3, metalness: .9 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0d0e10, roughness: .9 });
  const red = new THREE.MeshStandardMaterial({ color: 0xd01818, emissive: 0x600000, roughness: .3 });
  const part = (name, ex) => { const p = new THREE.Group(); p.name = name; p.userData.explode = new THREE.Vector3(...ex); g.add(p); return p };
  const put = (p, m, x, y, z, rz = 0) => { m.position.set(x, y, z); m.rotation.z = rz; p.add(m); return m };
  const box = (p, w, h, d, x, y, z, mat = steel, bev = .008) => put(p, bevelBox(THREE, w, h, d, mat, bev), x, y, z);
  const beam = (p, x0, y0, x1, y1, z, s = .05) => { const L = Math.hypot(x1 - x0, y1 - y0); return put(p, bevelBox(THREE, L + s, s, s, steel, .007), (x0 + x1) / 2, (y0 + y1) / 2, z, Math.atan2(y1 - y0, x1 - x0)) };
  const hex = (p, x, y, z, r = .011, axis = 'z') => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .012, 6), bolt); m.position.set(x, y, z); if (axis === 'z') m.rotation.x = Math.PI / 2; m.castShadow = true; p.add(m); return m };
  const tri = (p, x, y, z, w, h, mat) => { const t = new THREE.Shape(); t.moveTo(0, 0); t.lineTo(w, 0); t.lineTo(0, h); t.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: .008, bevelEnabled: false }), mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m };
  const BT = .69, ZF = -2.24, PX = -.6, LX = .56;   // bumper top, frame plane (80 mm off the tailgate), pivot x, latch x

  // Hinge: gusseted base welded to the bumper top, spindle housing, top cap with grease bolt
  const hinge = part('Heavy-duty hinge', [-.12, 0, -.05]);
  box(hinge, .16, .03, .2, PX, BT + .015, -2.27, steel2);
  for (const dx of [-.065, .057]) { const gs = new THREE.Shape(); gs.moveTo(0, 0); gs.lineTo(.1, 0); gs.lineTo(0, .1); gs.closePath(); const gg = new THREE.ExtrudeGeometry(gs, { depth: .008, bevelEnabled: false }); gg.rotateY(-Math.PI / 2); const gm = new THREE.Mesh(gg, steel2); gm.position.set(PX + dx + .008, BT + .03, -2.35); gm.rotation.y = Math.PI; gm.castShadow = true; hinge.add(gm) }
  { const h = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .16, 20), steel); h.position.set(PX, BT + .11, ZF); h.castShadow = true; hinge.add(h) }
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .02, 20), steel2); c.position.set(PX, BT + .2, ZF); hinge.add(c); hex(hinge, PX, BT + .216, ZF, .012, 'y') }
  for (const dx of [-.05, .05]) for (const dz of [-.06, .06]) hex(hinge, PX + dx, BT + .032, -2.27 + dz, .009, 'y');

  // Swing frame: 50 × 50 box section — pivot post, rails, latch post, diagonal, corner gussets
  const arm = part('Swing frame', [0, 0, -.2]);
  const YB = BT + .2, YT = 1.36;
  beam(arm, PX, BT + .21, PX, YT, ZF);
  beam(arm, PX, YB, LX, YB, ZF);
  beam(arm, PX, YT, LX - .04, YT, ZF);
  beam(arm, LX, YB, LX - .04, YT, ZF);
  beam(arm, PX + .05, YT - .05, -.06, YB + .05, ZF, .04);
  tri(arm, PX + .025, YT - .025, ZF - .03, .09, -.09, steel2);
  tri(arm, PX + .025, YB + .025, ZF - .03, .09, .09, steel2);
  tri(arm, LX - .065, YT - .025, ZF - .03, -.09, -.09, steel2);
  tri(arm, LX - .025, YB + .025, ZF - .03, -.09, .09, steel2);
  // rubber bump stops against the tailgate
  for (const [x, y] of [[-.25, YB], [.35, YB], [.1, YT]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.022, .026, .05, 14), rubber); s.rotation.x = Math.PI / 2; s.position.set(x, y, ZF + .05); arm.add(s) }
  // tyre mount: box arm out of the frame, 5-stud plate
  const TY = Math.max(YB + R * .55, BT + R + .07), TX = -.02;
  beam(arm, TX, YB, TX, YT, ZF, .045);
  box(arm, .12, .12, .12, TX, TY, ZF - .085, steel);
  { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .012, 32), steel2); pl.rotation.x = Math.PI / 2; pl.position.set(TX, TY, ZF - .15); arm.add(pl) }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, s = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .06, 8), bolt); s.rotation.x = Math.PI / 2; s.position.set(TX + Math.cos(a) * .057, TY + Math.sin(a) * .057, ZF - .18); arm.add(s) }
  // third brake light on a short mast above the pivot post, clear of the tyre
  box(arm, .04, .14, .04, PX, YT + .095, ZF);
  box(arm, .22, .05, .05, PX + .08, YT + .17, ZF - .01);
  box(arm, .19, .028, .008, PX + .08, YT + .17, ZF - .037, red, .002);

  // Lockable latch: striker block welded on the bumper + latch body on the frame
  const latch = part('Lockable latch', [.14, 0, -.06]);
  box(latch, .1, .1, .1, LX, BT + .05, -2.27, steel2);
  box(latch, .08, .08, .07, LX, YB - .07, ZF, steel);
  { const h = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .14, 10), bolt); h.rotation.z = Math.PI / 2; h.position.set(LX + .08, YB - .06, ZF - .03); latch.add(h) }
  { const k = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .02, 16), bolt); k.rotation.x = Math.PI / 2; k.position.set(LX, YB - .07, ZF - .04); latch.add(k) }
  for (const dx of [-.03, .03]) hex(latch, LX + dx, BT + .102, -2.27, .008, 'y');

  // Spare wheel (matches the fitted rim, tread and size), face out on the studs
  const sp = part('Spare wheel', [0, 0, -.45]);
  const wh = buildWheel(THREE, { R, rim, tread, low: true }); wh.rotation.y = Math.PI / 2; wh.position.set(TX, TY, ZF - .156 - .16 * R / .438); sp.add(wh);

  for (const p of g.children) p.userData.home = p.position.clone();
  return {
    group: g, spare: sp,
    explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) },
    spec: [['Material', 'HS steel (4 mm)'], ['Frame', '50 × 50 box section'], ['Tyre capacity', 'Up to 35 in'], ['Frame width', '870 mm'], ['Stand-off', '310 mm'], ['Hinge', 'Gusseted spindle on bumper'], ['Latch', 'Lockable, bumper striker'], ['Weight', '14.5 kg']]
  };
}
