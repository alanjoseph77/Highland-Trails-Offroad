// Steel rear bumper (pairs with the swing-out spare carrier). Jeep model coordinates.
import { bevelBox } from './spare-carrier.js';
export function buildRearBumper(THREE, HW = .93, rz = -2.225) {
  const g = new THREE.Group(); g.name = 'SteelRearBumper';
  const STEEL = new THREE.MeshStandardMaterial({ color: 0x1c1e20, metalness: .55, roughness: .5 });
  const ALLOY = new THREE.MeshStandardMaterial({ color: 0x34383b, metalness: .7, roughness: .38 });
  const RED = new THREE.MeshStandardMaterial({ color: 0xb2271d, metalness: .3, roughness: .45 });
  const CHROME = new THREE.MeshStandardMaterial({ color: 0xc9cdd0, metalness: 1, roughness: .2 });
  const bb = (w, h, d, x, y, z, m = STEEL, bv = .012, ry = 0) => { const q = bevelBox(THREE, w, h, d, m, bv); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); return q };
  const W2 = HW - .2;
  bb(W2 * 2, .18, .22, 0, .6, rz - .03);
  bb(W2 * 2 - .04, .03, .2, 0, .705, rz - .03, ALLOY, .006);
  for (const k of [-1, 1]) { bb(.26, .18, .2, k * (W2 + .1), .6, rz + .02, STEEL, .012, k * -.45);
    bb(.12, .06, .16, k * .42, .5, rz - .02, ALLOY, .006);
    for (const dz of [-.025, .025]) bb(.014, .09, .07, k * .3 + dz, .57, rz - .16, ALLOY, .003);
    bb(.08, .025, .012, k * .62, .63, rz - .146, RED, .003) }
  for (const x of [-.48, -.16, .16, .48]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .01, 6), CHROME); h.rotation.x = Math.PI / 2; h.position.set(x, .6, rz - .143); g.add(h) }
  return { group: g };
}
