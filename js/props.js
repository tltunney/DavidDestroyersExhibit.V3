// Small objects modeled in code for the glass display cases: a prop is chosen in config.js with
// `prop: 'ledger'` (see PROPS at the bottom). Each one is scaled to fill the case's felt and rocks
// gently from side to side so visitors can see it from more than one angle.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MAT } from './materials.js';
import { animators } from './world.js';
import { piece, canvasTexture, SERIF, rodBetween } from './util.js';

const std = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const M = {
  iron: std(0x45403a, 0.5, 0.85),
  gold: std(0xe0b54e, 0.25, 1),
  silver: std(0xd9d9d6, 0.25, 1),
  brass: MAT.brass,
  brassPan: new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 0.25, metalness: 1, side: THREE.DoubleSide }),
  ink: std(0x0d0d10, 0.08),
  feather: std(0xf3efe6, 0.8),
  velvet: std(0x6b0f1a, 0.95),
  leather: std(0x5a1e18, 0.55),
  pages: std(0xefe6d0, 0.9),
  ribbon: std(0x8f1420, 0.5),
  linen: std(0xe8e0cf, 0.95),
  blue: std(0x2d4f7c, 0.9),
  thread: std(0xa6232f, 0.8),
  wood: std(0xb98a55, 0.5),
  hat: std(0x111111, 0.45),
  satin: std(0x1d1d1d, 0.25),
  glove: std(0xe9e1cf, 0.85),
  tortoise: std(0x6b3b17, 0.25),
  cap: std(0x151515, 0.7),
  tassel: std(0xc9a24f, 0.6),
  envelope: std(0xe6dcc3, 0.9),
};

// A sheet of paper with writing on it (a canvas texture on a thin box).
function paperSheet(w, d, lines, { size = 26, ruled = false, title = '' } = {}) {
  const W = 512;
  const H = Math.round((W * d) / w);
  const tex = canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = '#f1e8d2';
    ctx.fillRect(0, 0, W, H);
    if (ruled) {
      ctx.strokeStyle = 'rgba(70,90,140,.35)';
      for (let y = 70; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(W - 18, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(160,40,40,.45)';
      ctx.beginPath(); ctx.moveTo(W * 0.72, 20); ctx.lineTo(W * 0.72, H - 10); ctx.stroke();
    }
    ctx.fillStyle = '#2b2118';
    if (title) { ctx.font = `bold ${size + 6}px ${SERIF}`; ctx.fillText(title, 26, 48); }
    ctx.font = `italic ${size}px ${SERIF}`;
    lines.forEach((line, i) => {
      const [left, right] = Array.isArray(line) ? line : [line, ''];
      const y = (title ? 98 : 60) + i * 34;
      ctx.fillText(left, 26, y, W * 0.66);
      if (right) ctx.fillText(right, W * 0.75, y, W * 0.23);
    });
  });
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  const edge = M.pages;
  return new THREE.Mesh(new THREE.BoxGeometry(w, 0.002, d), [edge, edge, face, edge, edge, edge]);
}

function coinStack(group, x, z, count, material = M.gold, r = 0.022) {
  const coin = new THREE.CylinderGeometry(r, r, 0.0032, 24);
  for (let i = 0; i < count; i++) {
    const c = piece(group, coin, material, x + (Math.random() - 0.5) * 0.002, 0.0016 + i * 0.0034, z + (Math.random() - 0.5) * 0.002);
    c.rotation.y = Math.random() * Math.PI;
  }
}

// ------------------------------------------------------------------ the props

// Micawber's formula: an open account book, a quill in an inkwell, and a sixpence.
function ledger() {
  const g = new THREE.Group();
  piece(g, new THREE.BoxGeometry(0.5, 0.012, 0.34), M.leather, 0, 0.006, 0);
  const left = paperSheet(0.235, 0.32, [['Annual income', '£20 0 0'], ['Expenditure', '£19 19 6'], ['Result', 'happiness']], { ruled: true, title: 'Micawber' });
  const right = paperSheet(0.235, 0.32, [['Annual income', '£20 0 0'], ['Expenditure', '£20 0 6'], ['Result', 'misery']], { ruled: true, title: 'ch. XII' });
  const blockL = piece(g, new THREE.BoxGeometry(0.235, 0.02, 0.32), M.pages, -0.122, 0.022, 0);
  const blockR = piece(g, new THREE.BoxGeometry(0.235, 0.02, 0.32), M.pages, 0.122, 0.022, 0);
  blockL.rotation.z = 0.06; blockR.rotation.z = -0.06;
  left.position.set(-0.122, 0.0335, 0); left.rotation.z = 0.06; g.add(left);
  right.position.set(0.122, 0.0335, 0); right.rotation.z = -0.06; g.add(right);
  // inkwell and quill
  const well = new THREE.Group();
  well.position.set(0.2, 0.012, 0.21);
  piece(well, new THREE.CylinderGeometry(0.035, 0.04, 0.05, 20), M.ink, 0, 0.025, 0);
  piece(well, new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16), M.brass, 0, 0.056, 0);
  const quill = new THREE.Group();
  quill.position.set(0, 0.05, 0);
  quill.rotation.set(0.35, 0, -0.45);
  piece(quill, new THREE.CylinderGeometry(0.003, 0.0015, 0.26, 6), M.feather, 0, 0.13, 0);
  const vane = piece(quill, new THREE.SphereGeometry(1, 16, 10), M.feather, 0.012, 0.17, 0);
  vane.scale.set(0.018, 0.1, 0.004);
  well.add(quill);
  g.add(well);
  coinStack(g, -0.2, 0.2, 1, M.silver, 0.012);
  return g;
}

// The Marshalsea: a turnkey's iron key on a velvet cushion.
function key() {
  const g = new THREE.Group();
  piece(g, new RoundedBoxGeometry(0.44, 0.07, 0.3, 4, 0.03), M.velvet, 0, 0.035, 0);
  for (const [x, z] of [[-0.2, -0.13], [0.2, -0.13], [-0.2, 0.13], [0.2, 0.13]]) piece(g, new THREE.SphereGeometry(0.014, 10, 8), M.tassel, x, 0.06, z);
  const k = new THREE.Group();
  k.position.set(0, 0.085, 0);
  k.rotation.set(-Math.PI / 2, 0, 0.35);
  piece(k, new THREE.TorusGeometry(0.05, 0.012, 10, 28), M.iron, -0.17, 0, 0);
  const shaft = piece(k, new THREE.CylinderGeometry(0.011, 0.011, 0.3, 12), M.iron, 0, 0, 0);
  shaft.rotation.z = Math.PI / 2;
  piece(k, new THREE.TorusGeometry(0.016, 0.006, 8, 16), M.iron, -0.105, 0, 0).rotation.y = Math.PI / 2;
  for (const [x, h] of [[0.12, 0.05], [0.135, 0.035], [0.15, 0.05]]) piece(k, new THREE.BoxGeometry(0.012, h, 0.016), M.iron, x, -h / 2, 0);
  g.add(k);
  return g;
}

// Amy Dorrit's needlework: folded linen, a cotton reel, a thimble, a needle and thread.
function sewing() {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const cloth = piece(g, new RoundedBoxGeometry(0.3, 0.018, 0.22, 2, 0.008), i % 2 ? M.blue : M.linen, -0.04, 0.009 + i * 0.019, 0);
    cloth.rotation.y = (i - 1.5) * 0.08;
  }
  const reel = new THREE.Group();
  reel.position.set(0.17, 0, 0.1);
  piece(reel, new THREE.CylinderGeometry(0.032, 0.032, 0.01, 20), M.wood, 0, 0.005, 0);
  piece(reel, new THREE.CylinderGeometry(0.025, 0.025, 0.06, 20), M.thread, 0, 0.04, 0);
  piece(reel, new THREE.CylinderGeometry(0.032, 0.032, 0.01, 20), M.wood, 0, 0.075, 0);
  g.add(reel);
  const thimble = new THREE.LatheGeometry([[0.019, 0], [0.019, 0.02], [0.017, 0.03], [0.012, 0.036], [0, 0.038]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
  piece(g, thimble, M.silver, 0.16, 0, -0.08);
  const needle = piece(g, new THREE.CylinderGeometry(0.0012, 0.0012, 0.09, 6), M.silver, 0.03, 0.084, 0.02);
  needle.rotation.set(0, 0.6, Math.PI / 2);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.07, 0.084, -0.01), new THREE.Vector3(0.12, 0.07, 0.05),
    new THREE.Vector3(0.15, 0.045, 0.09), new THREE.Vector3(0.17, 0.05, 0.1),
  ]);
  piece(g, new THREE.TubeGeometry(curve, 24, 0.0018, 6), M.thread);
  return g;
}

// Five per cent: stacks of gold sovereigns beside Micawber's notes of hand.
function coins() {
  const g = new THREE.Group();
  [[-0.12, -0.05, 14], [-0.06, 0.03, 9], [0.0, -0.08, 18], [0.06, 0.04, 6], [-0.16, 0.08, 4]].forEach(([x, z, n]) => coinStack(g, x, z, n));
  const note = paperSheet(0.2, 0.13, ['Notes of hand at', '12, 18 & 24 months', '5 per cent per annum'], { size: 30, title: 'W. Micawber' });
  note.position.set(0.14, 0.003, 0.07);
  note.rotation.y = -0.4;
  g.add(note);
  return g;
}

// Betsey's fortune: a Consols certificate tied with ribbon, a bundle of notes, and sovereigns.
function fortune() {
  const g = new THREE.Group();
  const scroll = piece(g, new THREE.CylinderGeometry(0.035, 0.035, 0.32, 24), M.pages, -0.03, 0.035, -0.06);
  scroll.rotation.z = Math.PI / 2;
  scroll.rotation.y = 0.25;
  const tie = piece(g, new THREE.TorusGeometry(0.037, 0.006, 8, 24), M.ribbon, -0.03, 0.035, -0.06);
  tie.rotation.y = Math.PI / 2 + 0.25;
  for (let i = 0; i < 8; i++) {
    const n = paperSheet(0.19, 0.11, i === 7 ? ['Bank of England', 'Promise to pay the', 'bearer ... Ten Pounds'] : [''], { size: 26 });
    n.position.set(0.06, 0.002 + i * 0.0028, 0.12);
    n.rotation.y = 0.15 + (Math.random() - 0.5) * 0.06;
    g.add(n);
  }
  const band = piece(g, new THREE.BoxGeometry(0.03, 0.026, 0.115), M.ribbon, 0.06, 0.011, 0.12);
  band.rotation.y = 0.15;
  coinStack(g, -0.17, 0.12, 7);
  coinStack(g, -0.11, 0.16, 3);
  return g;
}

// Mr. Merdle's status: a silk top hat, kid gloves, and a gold-topped cane.
function tophat() {
  const g = new THREE.Group();
  const hat = new THREE.Group();
  hat.position.set(-0.04, 0, -0.02);
  const brim = piece(hat, new THREE.CylinderGeometry(0.15, 0.15, 0.008, 40), M.hat, 0, 0.004, 0);
  brim.scale.set(1, 1, 0.82);
  const crown = piece(hat, new THREE.CylinderGeometry(0.1, 0.092, 0.17, 40), M.hat, 0, 0.093, 0);
  crown.scale.set(1, 1, 0.82);
  const band = piece(hat, new THREE.CylinderGeometry(0.0935, 0.0935, 0.03, 40, 1, true), M.satin, 0, 0.026, 0);
  band.scale.set(1, 1, 0.82);
  g.add(hat);
  for (const s of [0, 1]) {
    const glove = piece(g, new RoundedBoxGeometry(0.17, 0.02, 0.075, 3, 0.009), M.glove, 0.16, 0.01 + s * 0.02, 0.11 - s * 0.03);
    glove.rotation.y = 0.5 + s * 0.25;
  }
  const cane = piece(g, new THREE.CylinderGeometry(0.008, 0.008, 0.56, 10), M.hat, 0.02, 0.012, 0.19);
  cane.rotation.set(0, 0.15, Math.PI / 2);
  piece(g, new THREE.SphereGeometry(0.018, 14, 10), M.gold, -0.26, 0.016, 0.23);
  return g;
}

// Who caught them: a brass balance, tipped toward the pan with gold in it.
function scales() {
  const g = new THREE.Group();
  piece(g, new THREE.CylinderGeometry(0.09, 0.11, 0.025, 28), M.brass, 0, 0.0125, 0);
  piece(g, new THREE.CylinderGeometry(0.009, 0.012, 0.32, 12), M.brass, 0, 0.18, 0);
  piece(g, new THREE.SphereGeometry(0.018, 12, 10), M.brass, 0, 0.345, 0);
  const tilt = 0.18;
  const beam = new THREE.Group();
  beam.position.set(0, 0.335, 0);
  beam.rotation.z = -tilt;
  piece(beam, new THREE.BoxGeometry(0.46, 0.012, 0.014), M.brass);
  g.add(beam);
  for (const side of [-1, 1]) {
    const end = new THREE.Vector3(side * 0.23 * Math.cos(tilt), 0.335 - side * 0.23 * Math.sin(tilt), 0);
    const panY = end.y - 0.16;
    for (const a of [0, 2.1, 4.2]) rodBetween(g, end, new THREE.Vector3(end.x + Math.cos(a) * 0.06, panY, Math.sin(a) * 0.06), 0.0015, M.brass);
    const pan = new THREE.LatheGeometry([0, 0.04, 0.065, 0.07].map((r, i) => new THREE.Vector2(r, [0, 0.004, 0.012, 0.02][i])), 28);
    piece(g, pan, M.brassPan, end.x, panY - 0.02, 0);
  }
  // gold in the lower (right-hand) pan: the backer's side
  const rx = 0.23 * Math.cos(tilt);
  const ry = 0.335 - 0.23 * Math.sin(tilt) - 0.16 - 0.02 + 0.006;
  const coin = new THREE.CylinderGeometry(0.014, 0.014, 0.003, 20);
  [[0, 0], [0.018, 0.01], [-0.016, 0.012], [0.004, -0.02], [-0.006, 0.002]].forEach(([dx, dz], i) => piece(g, coin, M.gold, rx + dx, ry + (i > 2 ? 0.004 : 0.001), dz));
  return g;
}

// Families as backers: a graduation cap, a diploma, and a stack of bills.
function mortarboard() {
  const g = new THREE.Group();
  const cap = new THREE.Group();
  cap.position.set(-0.06, 0, -0.03);
  piece(cap, new THREE.CylinderGeometry(0.085, 0.09, 0.07, 32), M.cap, 0, 0.035, 0);
  const board = piece(cap, new THREE.BoxGeometry(0.26, 0.01, 0.26), M.cap, 0, 0.075, 0);
  board.rotation.y = 0.5;
  piece(cap, new THREE.CylinderGeometry(0.008, 0.008, 0.008, 10), M.tassel, 0, 0.084, 0);
  rodBetween(cap, new THREE.Vector3(0, 0.084, 0), new THREE.Vector3(0.11, 0.07, 0.06), 0.002, M.tassel);
  rodBetween(cap, new THREE.Vector3(0.11, 0.07, 0.06), new THREE.Vector3(0.115, 0.01, 0.065), 0.006, M.tassel);
  g.add(cap);
  const dip = piece(g, new THREE.CylinderGeometry(0.022, 0.022, 0.26, 20), M.pages, 0.08, 0.022, 0.15);
  dip.rotation.set(0, -0.4, Math.PI / 2);
  const tie = piece(g, new THREE.TorusGeometry(0.024, 0.005, 8, 20), M.ribbon, 0.08, 0.022, 0.15);
  tie.rotation.y = Math.PI / 2 - 0.4;
  for (let i = 0; i < 6; i++) {
    const env = i === 5
      ? paperSheet(0.16, 0.1, ['Student loan statement', 'Parent borrower', 'Amount due ...'], { size: 26 })
      : new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.003, 0.1), M.envelope);
    env.position.set(0.15, 0.002 + i * 0.0032, -0.08);
    env.rotation.y = -0.3 + (Math.random() - 0.5) * 0.2;
    g.add(env);
  }
  return g;
}


// ---------------------------------------------------------------- the Marshalsea, in miniature
// A model of the debtors' prison in Southwark as it stood in Dickens's day (not to scale): the long
// brick barrack block where debtors and their families lived, the high spiked wall around the yard,
// the lodge at the gate, a small chapel, and the yard pump. Units are model meters before fitting.
const brick = std(0x8a4a33, 0.9);
const slate = std(0x3b4047, 0.55);
const stone = std(0xb9ae99, 0.92);
const cobble = std(0x7d776c, 0.95);

// Brick with rows of sash windows (and a door on the ground floor if asked).
function facade(cols, rows, { door = -1, arch = false } = {}) {
  const W = 64 * cols;
  const H = 96 * rows;
  return new THREE.MeshStandardMaterial({
    roughness: 0.9,
    map: canvasTexture(W, H, (ctx) => {
      ctx.fillStyle = '#8a4a33';
      ctx.fillRect(0, 0, W, H);
      // a faint brick bond
      ctx.strokeStyle = 'rgba(40,20,10,0.25)';
      ctx.lineWidth = 1;
      for (let y = 0; y < H; y += 6) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        for (let x = (y / 6) % 2 ? 0 : 7; x < W; x += 14) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 6); ctx.stroke(); }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * 64 + 18;
          const y = r * 96 + 22;
          if (r === rows - 1 && c === door) {
            ctx.fillStyle = '#2a1a12';
            if (arch) { ctx.beginPath(); ctx.moveTo(x - 4, H); ctx.lineTo(x - 4, y + 22); ctx.arc(x + 14, y + 22, 18, Math.PI, 0); ctx.lineTo(x + 32, H); ctx.fill(); }
            else ctx.fillRect(x - 2, y + 4, 32, H - y - 4);
            continue;
          }
          ctx.fillStyle = '#e8e0cc'; // stone lintel and sill
          ctx.fillRect(x - 4, y - 6, 36, 6);
          ctx.fillRect(x - 4, y + 52, 36, 5);
          ctx.fillStyle = '#1b1d22';
          ctx.fillRect(x, y, 28, 52);
          ctx.strokeStyle = '#d9d2c0'; // glazing bars
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, 28, 52);
          ctx.beginPath(); ctx.moveTo(x + 14, y); ctx.lineTo(x + 14, y + 52); ctx.moveTo(x, y + 26); ctx.lineTo(x + 28, y + 26); ctx.stroke();
        }
      }
    }),
  });
}

// A pitched roof `len` long (along x) over a building `depth` deep.
function gable(len, depth, height, material) {
  const shape = new THREE.Shape([new THREE.Vector2(-depth / 2 - 0.015, 0), new THREE.Vector2(depth / 2 + 0.015, 0), new THREE.Vector2(0, height)]);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: len + 0.03, bevelEnabled: false });
  geo.translate(0, 0, -(len + 0.03) / 2).rotateY(Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

// A brick building: windows on the long faces, plainer ends, a slate roof and chimney stacks.
function building(g, { x, z, len, depth, floors, cols, door = -1, arch = false, chimneys = 0, roof = 0.1 }) {
  const h = floors * 0.12;
  const front = facade(cols, floors, { door, arch });
  const back = facade(cols, floors);
  const end = facade(Math.max(1, Math.round(cols * depth / len)), floors);
  const mats = [end, end, brick, brick, front, back];
  const body = piece(g, new THREE.BoxGeometry(len, h, depth), mats, x, h / 2, z);
  const r = gable(len, depth, roof, slate);
  r.position.set(x, h, z);
  g.add(r);
  piece(g, new THREE.BoxGeometry(len + 0.02, 0.012, depth + 0.02), stone, x, h + 0.004, z); // cornice
  for (let i = 0; i < chimneys; i++) {
    const cx = x - len / 2 + (len / chimneys) * (i + 0.5);
    piece(g, new THREE.BoxGeometry(0.05, 0.1, 0.03), brick, cx, h + roof * 0.6 + 0.04, z);
    for (const dx of [-0.012, 0.012]) piece(g, new THREE.CylinderGeometry(0.007, 0.007, 0.025, 8), std(0xa0603c, 0.8), cx + dx, h + roof * 0.6 + 0.1, z);
  }
  return body;
}

function marshalsea() {
  const g = new THREE.Group();
  const W = 2.2; // the walled site, x
  const D = 0.95; // and z
  piece(g, new THREE.BoxGeometry(W + 0.16, 0.05, D + 0.16), MAT.mahogany, 0, -0.025, 0); // display base
  piece(g, new THREE.BoxGeometry(W, 0.006, D), cobble, 0, 0.003, 0); // the yard
  // the long barrack block of debtors' rooms along the back of the yard
  building(g, { x: -0.15, z: -D / 2 + 0.17, len: 1.5, depth: 0.22, floors: 3, cols: 16, chimneys: 8, roof: 0.09 });
  // the chapel at the east end, with a little bell turret
  building(g, { x: 0.82, z: -D / 2 + 0.2, len: 0.34, depth: 0.28, floors: 2, cols: 3, door: 1, arch: true, roof: 0.12 });
  piece(g, new THREE.BoxGeometry(0.06, 0.07, 0.06), stone, 0.82, 0.24 + 0.12 + 0.02, -D / 2 + 0.2);
  piece(g, new THREE.ConeGeometry(0.05, 0.08, 4).rotateY(Math.PI / 4), slate, 0.82, 0.24 + 0.12 + 0.095, -D / 2 + 0.2);
  // the lodge at the gate, set into the front wall, where visitors and debtors were let in and out
  building(g, { x: -0.55, z: D / 2 - 0.1, len: 0.36, depth: 0.2, floors: 2, cols: 4, door: 1, arch: true, chimneys: 1, roof: 0.1 });
  // the high wall around everything, topped with iron spikes
  const wallH = 0.3;
  const t = 0.025;
  const runs = [
    [0, -D / 2, W, t], [-W / 2, 0, t, D], [W / 2, 0, t, D], // back and sides
    [(-W / 2 + (-0.55 - 0.18)) / 2, D / 2, (-0.55 - 0.18) + W / 2, t], // front, west of the lodge
    [((-0.55 + 0.18) + W / 2) / 2, D / 2, W / 2 - (-0.55 + 0.18), t], // front, east of the lodge
  ];
  for (const [x, z, w, d] of runs) {
    piece(g, new THREE.BoxGeometry(w, wallH, d), brick, x, wallH / 2, z);
    piece(g, new THREE.BoxGeometry(w + 0.004, 0.012, d + 0.012), stone, x, wallH + 0.006, z); // coping
    // a rail of spikes along the top
    const along = w > d;
    const n = Math.round((along ? w : d) / 0.035);
    const spikes = new THREE.InstancedMesh(new THREE.ConeGeometry(0.005, 0.03, 5), M.iron, n);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const o = -((along ? w : d) / 2) + ((along ? w : d) / n) * (i + 0.5);
      m.makeTranslation(along ? x + o : x, wallH + 0.027, along ? z : z + o);
      spikes.setMatrixAt(i, m);
    }
    g.add(spikes);
    rodBetween(g, new THREE.Vector3(along ? x - w / 2 : x, wallH + 0.018, along ? z : z - d / 2), new THREE.Vector3(along ? x + w / 2 : x, wallH + 0.018, along ? z : z + d / 2), 0.003, M.iron);
  }
  // the yard pump, and a bench against the block
  piece(g, new THREE.CylinderGeometry(0.018, 0.022, 0.1, 10), M.iron, 0.25, 0.05, 0.12);
  piece(g, new THREE.BoxGeometry(0.06, 0.008, 0.008), M.iron, 0.28, 0.09, 0.12);
  piece(g, new THREE.BoxGeometry(0.2, 0.02, 0.04), M.wood, -0.3, 0.02, -D / 2 + 0.31);
  return g;
}

const PROPS = { ledger, key, sewing, coins, fortune, tophat, scales, mortarboard, marshalsea };
export const PROP_NAMES = Object.keys(PROPS);

// Builds the named prop, scaled up to fill the case's felt (about 1.1 m wide, 0.5 m deep and 0.45 m
// high under the glass), and sets it rocking gently from side to side. Returns null for an unknown name.
const FIT = { w: 1.1, d: 0.5, h: 0.44 };
export function buildProp(name, { rock = 0.2, speed = 0.5 } = {}) {
  const make = PROPS[name];
  if (!make) {
    console.warn(`Unknown case prop "${name}". Choose one of: ${PROP_NAMES.join(', ')}`);
    return null;
  }
  const holder = new THREE.Group();
  const prop = make();
  const box = new THREE.Box3().setFromObject(prop);
  const size = box.getSize(new THREE.Vector3());
  const k = Math.min(2.2, FIT.w / size.x, FIT.d / size.z, FIT.h / size.y);
  const centre = box.getCenter(new THREE.Vector3());
  prop.scale.setScalar(k);
  prop.position.set(-centre.x * k, -box.min.y * k, -centre.z * k);
  const turntable = new THREE.Group(); // rocks about the prop's centre
  turntable.add(prop);
  holder.add(turntable);
  holder.userData.dynamic = true; // moves, so it's never merged into the room's static meshes
  holder.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  if (rock) {
    const phase = Math.random() * Math.PI * 2;
    animators.push((t) => { turntable.rotation.y = Math.sin(phase + t * speed) * rock; });
  }
  return holder;
}
