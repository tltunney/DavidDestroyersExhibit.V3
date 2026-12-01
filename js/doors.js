// A pair of tall solid mahogany doors that the visitor opens and closes (E, a click, or a
// tap): { type:'doors', wall:'north', at:0, width:5, title }. They swing into the room on brass
// hinges, and block the way while they're shut.
import * as THREE from 'three';
import { DOOR_HEIGHT, HALF_WALL, SIDES, parent, wallPoint, addCollider, colliders, animators, makeInteractive } from './world.js';
import { camera } from './engine.js';
import { MAT } from './materials.js';
import { piece } from './util.js';
import { blocked } from './player.js';

// Doorways whose doors are shut, as "roomA|roomB" (ids, sorted). app.js doesn't draw the rooms
// behind a shut door. `doorsChanged` counts openings and closings so it knows when to look again.
export const shutDoorways = new Set();
export let doorsChanged = 0;

const OPEN_ANGLE = THREE.MathUtils.degToRad(92);
const SWING_SECONDS = 1.3;

// One leaf, `w` wide, built out from its hinge (at x = 0) toward +x.
function leaf(w, h, astragal = false) {
  const g = new THREE.Group();
  const box = (bw, bh, bd, mat, x, y, z) => piece(g, new THREE.BoxGeometry(bw, bh, bd), mat, x, y, z);
  const t = 0.07; // thickness
  const rail = 0.14;
  box(rail, h, t, MAT.mahogany, rail / 2, h / 2, 0); // hinge stile
  box(rail, h, t, MAT.mahogany, w - rail / 2, h / 2, 0); // meeting stile
  box(w, rail, t, MAT.mahogany, w / 2, h - rail / 2, 0); // top rail
  box(w, 0.28, t, MAT.mahogany, w / 2, 0.14, 0); // bottom rail
  box(w, rail, t, MAT.mahogany, w / 2, 1.05, 0); // lock rail
  // a raised panel below the lock rail
  box(w - rail * 2, 1.05 - 0.28 - rail / 2, t * 0.6, MAT.mahogany, w / 2, (0.28 + 1.05 - rail / 2) / 2, 0);
  for (const side of [-1, 1]) box(w - rail * 2 - 0.12, 0.5, 0.012, MAT.trim, w / 2, 0.66, side * (t * 0.3 + 0.006));
  // solid above it too: a tall raised panel with a moulded border on each face
  const upperH = h - rail - 1.05 - rail / 2;
  const upperY = 1.05 + rail / 2 + upperH / 2;
  box(w - rail * 2, upperH, t * 0.6, MAT.mahogany, w / 2, upperY, 0);
  for (const side of [-1, 1]) {
    const z = side * (t * 0.3 + 0.006);
    box(w - rail * 2 - 0.12, 0.03, 0.012, MAT.trim, w / 2, upperY + upperH / 2 - 0.09, z);
    box(w - rail * 2 - 0.12, 0.03, 0.012, MAT.trim, w / 2, upperY - upperH / 2 + 0.09, z);
    for (const dx of [-1, 1]) box(0.03, upperH - 0.18, 0.012, MAT.trim, w / 2 + dx * ((w - rail * 2 - 0.12) / 2 - 0.015), upperY, z);
  }
  // brass push plate and pull handle near the meeting stile, on both faces
  for (const side of [-1, 1]) {
    box(0.1, 0.32, 0.006, MAT.brass, w - 0.26, 1.35, side * (t / 2 + 0.003));
    piece(g, new THREE.CylinderGeometry(0.016, 0.016, 0.42, 12), MAT.brass, w - 0.26, 1.05, side * (t / 2 + 0.06));
    for (const dy of [-0.19, 0.19]) piece(g, new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8).rotateX(Math.PI / 2), MAT.brass, w - 0.26, 1.05 + dy, side * (t / 2 + 0.03));
  }
  // the strip that covers the gap where the two doors meet
  if (astragal) box(0.07, h - 0.02, t + 0.016, MAT.mahogany, w + 0.01, h / 2, 0);
  for (const y of [0.35, h / 2, h - 0.35]) piece(g, new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10), MAT.brass, 0, y, 0.045); // hinges
  g.traverse((m) => m.isMesh && (m.receiveShadow = true));
  return g;
}

export function buildDoors(room, ex) {
  const width = ex.width ?? 5;
  const h = DOOR_HEIGHT - 0.04;
  const half = width / 2;
  const group = new THREE.Group();
  group.userData.dynamic = true; // moves, so it's never merged into the static meshes
  const p = wallPoint(room, ex.wall, ex.at ?? 0, HALF_WALL + 0.04);
  group.position.set(p.x, 0, p.z);
  group.rotation.y = SIDES[ex.wall].rotY; // +z now points into the room
  parent.add(group);

  // hinged at each side of the opening; the left leaf runs right, the right leaf runs left
  const left = leaf(half - 0.01, h, true);
  left.position.x = -half;
  const right = leaf(half - 0.01, h);
  right.position.x = half;
  right.rotation.y = Math.PI; // mirrored: built toward +x, turned to run toward -x
  group.add(left, right);

  // shut, the doors are a wall the visitor can't walk through
  addCollider(p.x, p.z, SIDES[ex.wall].horizontal ? width : 0.3, SIDES[ex.wall].horizontal ? 0.3 : width);
  const wall = colliders[colliders.length - 1];

  const behind = room.doors[ex.wall]?.find((d) => Math.abs(d.at - (ex.at ?? 0)) < 0.01)?.to;
  const doorway = behind ? [room.id, behind.id].sort().join('|') : null;
  const setShut = (shut) => {
    if (!doorway) return;
    if (shut) shutDoorways.add(doorway);
    else shutDoorways.delete(doorway);
    doorsChanged++;
  };
  setShut(true);

  const door = {
    id: ex.id,
    title: ex.title ?? 'the doors',
    verb: 'Open',
    use() {
      if (target === 1) {
        // only close if nobody is standing in the doorway
        colliders.push(wall);
        if (blocked(camera.position.x, camera.position.z)) {
          colliders.pop();
          return;
        }
        target = 0;
        door.verb = 'Open';
        closing = true;
      } else {
        colliders.splice(colliders.indexOf(wall), 1);
        setShut(false); // show what's behind as soon as they start to open
        target = 1;
        door.verb = 'Close';
      }
    },
  };
  const meshes = [];
  group.traverse((m) => m.isMesh && meshes.push(m));
  makeInteractive(meshes, door, room);

  // swing: eased toward open (1) or shut (0)
  let target = 0;
  let amount = 0;
  let closing = false;
  let last = null;
  animators.push((time) => {
    const dt = last === null ? 0 : Math.min(time - last, 0.05);
    last = time;
    if (amount === target) {
      if (closing) {
        closing = false;
        setShut(true); // hide what's behind once they're fully shut
      }
      return;
    }
    amount = target > amount ? Math.min(target, amount + dt / SWING_SECONDS) : Math.max(target, amount - dt / SWING_SECONDS);
    const eased = amount * amount * (3 - 2 * amount);
    left.rotation.y = -OPEN_ANGLE * eased;
    right.rotation.y = Math.PI + OPEN_ANGLE * eased;
  });
}
