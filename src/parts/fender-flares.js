// Part 4 — Fender flares (sheet): UV-stable ABS/PP, +50 mm width per side, 1,000 × 320 mm, Ø6.5 mm holes × 8 per flare,
// 4.6 kg set. High-clearance angular arch so 37" tyres can articulate. Jeep model coordinates (metres, forward +z).
// Stock flare: outer face x ≈ 0.97, top y ≈ 1.03, span ±0.55 m around the wheel centre (z ±1.505).
export function buildFenderFlares(THREE) {
  const g = new THREE.Group(); g.name = 'FenderFlares';
  const abs = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: .82, metalness: .02, side: THREE.DoubleSide });
  const abs2 = new THREE.MeshStandardMaterial({ color: 0x212325, roughness: .74, metalness: .03, side: THREE.DoubleSide });
  const bolt = new THREE.MeshStandardMaterial({ color: 0x8e9398, roughness: .35, metalness: .85 });
  const amber = new THREE.MeshStandardMaterial({ color: 0xffb02e, emissive: 0x7a4300, emissiveIntensity: .6, roughness: .3 });
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m };
  // arch band in side view (z, y) around the wheel centre: outer edge then wheel opening reversed
  const outer = [[.56, .56], [.5, .86], [.3, 1.045], [-.3, 1.045], [-.5, .86], [-.56, .56]];
  const inner = [[.45, .56], [.41, .79], [.25, .945], [-.25, .945], [-.41, .79], [-.45, .56]];
  const band = (o, i, depth, bev) => { const s = new THREE.Shape(); o.forEach(([z, y], k) => k ? s.lineTo(z, y) : s.moveTo(z, y)); [...i].reverse().forEach(([z, y]) => s.lineTo(z, y)); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }); geo.rotateY(-Math.PI / 2); return geo };
  const lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  const midLine = outer.map((p, k) => lerp(p, inner[k], .5));
  for (const zc of [1.505, -1.505]) for (const k of [-1, 1]) {
    const f = new THREE.Group(); f.name = (zc > 0 ? 'Front' : 'Rear') + ' flare ' + (k < 0 ? 'L' : 'R'); f.userData.explode = new THREE.Vector3(k * .28, .05, 0); g.add(f);
    const fz = zc > 0 ? 1 : -1;                                   // keep the front end leading on both axles
    const flip = p => p.map(([z, y]) => [zc + z * fz, y]);
    // main body (x .87 → 1.0) and a stepped outer lip (+50 mm total over stock .97)
    const body = add(f, band(flip(outer), flip(inner), .12, .01), abs, 0, 0, 0); body.scale.x = k; body.position.x = k * 1.0;
    const lipO = outer.map((p, n) => lerp(p, inner[n], -.02)), lipI = outer.map((p, n) => lerp(p, inner[n], .45));
    const lip = add(f, band(flip(lipO), flip(lipI), .025, .008), abs2, 0, 0, 0); lip.scale.x = k; lip.position.x = k * 1.022;
    // 8 mounting bolts along the arch midline
    const pts = []; for (let n = 0; n < midLine.length - 1; n++) { const a = midLine[n], b = midLine[n + 1]; pts.push(a, lerp(a, b, .5)) } pts.push(midLine.at(-1));
    for (const [z, y] of pts.slice(0, 11).filter((_, n) => n % 3 !== 2).slice(0, 8)) { const h = add(f, new THREE.CylinderGeometry(.008, .008, .008, 6), bolt, k * 1.028, y, zc + z * fz); h.rotation.z = Math.PI / 2 }
    // inner liner skirt (stops mud flinging into the body)
    { const l = add(f, band(flip(inner.map(([z, y]) => [z * .99, y - .005])), flip(inner.map(([z, y]) => [z * .97, y - .03])), .14, .002), abs2, 0, 0, 0); l.scale.x = k; l.position.x = k * .88 }
    if (zc > 0) add(f, new THREE.BoxGeometry(.012, .035, .07), amber, k * 1.03, .83, zc + .46);       // side marker
  }
  for (const p of g.children) p.userData.home = p.position.clone();
  return {
    group: g,
    explode(t) { for (const p of g.children) p.position.copy(p.userData.home).addScaledVector(p.userData.explode, t * 1.6) },
    spec: [['Material', 'ABS / PP (UV-stable)'], ['Width increase', '+50 mm per side'], ['Length × height', '1,000 × 320 mm'], ['Flange', '50 mm'], ['Mounting holes', 'Ø6.5 mm × 8 per flare'], ['Weight (set)', '4.6 kg'], ['Tyre fit', 'Up to 37" (high-clearance)']]
  };
}
