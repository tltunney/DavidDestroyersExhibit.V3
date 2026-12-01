// =====================================================================
//  MUSEUM CONTENT — this is the file you edit to build your exhibit.
// =====================================================================
//
//  Coordinates: the map is a flat grid seen from above.
//    x  = left (-) / right (+)        (west / east)
//    z  = forward (-) / backward (+)  (north / south)
//  Units are roughly meters. The visitor starts in the lobby facing north.
//
//  ROOMS
//    id        unique name used by the code
//    name      shown on the screen and on door signs
//    x, z      center of the room
//    w, d      width (x direction) and depth (z direction)
//    height    ceiling height (default 5)
//    floor     'wood' (oak planks) | 'concrete' (polished)
//    floorColor, wallColor, accent   any CSS color
//    featureWall  one wall painted in the accent color: 'north' | 'south' | 'east' | 'west'
//    woodWall  one wall covered in light wood slats: 'north' | 'south' | 'east' | 'west'
//    ceiling   'wood' for a wood-slat ceiling (default is plain white)
//    skylight  true to add a glowing skylight in the ceiling
//    entrance  glass front doors with an EXIT sign on that wall, e.g. 'south'
//    fixtures  false to leave out the guard chair, EXIT sign, extinguisher, smoke detectors, and camera
//    victorian true for the period look: gas-lamp sconces beside panels, a plaster cornice, mahogany trim
//    wallpaper damask wallpaper color, e.g. '#5e1a1f'     wainscot  true for mahogany panelling below
//
//  THE ROTUNDA is an octagon (shape: 'octagon') sized by its `apothem` (center to wall).
//    Things on its walls use `face` instead of `wall`: the compass bearing of that wall
//    (0 = north, 90 = east, -90 = west). Gallery wings attach to it with
//    attach: { to: 'rotunda', angle }, and get a doorway on their own south wall.
//    Inside a wing, north is always the far end and south the doorway back to the rotunda.
//    doors     { north|south|east|west: [{ at, width }] }
//              `at` = how far the door is from the middle of that wall.
//              You only need to put a door on ONE side; the room on the
//              other side of the wall gets the matching opening automatically.
//    exhibits  list of things to see (see EXHIBIT TYPES below)
//    decor     furniture: [{ type, x, z, rotation }]  (rotation in degrees; the front faces south at 0)
//              types: bench, settee, plant, palm, monstera, admissions (desk), clock, coatstand, guide (map easel),
//              donations, brochures, and stanchions: { type:'stanchions', points:[[x, z], [x, z], ...] } (a rope line)
//              rug: { type:'rug', x, z, w, d, rotation } (a Persian rug, nothing to bump into)
//              banner: { type:'banner', x, z, rotation, title, subtitle, color } (hangs from the ceiling)
//              x/z are relative to the room's center.
//
//  EXHIBIT TYPES
//    painting  framed image hung on a wall
//              { type:'painting', wall:'north', at:0, width, height, y,
//                image:'assets/images/my-photo.jpg', title, subtitle, description, link }
//              With no `image`, generated placeholder art is shown.
//    panel     wall-mounted text sign (good for room intros)
//              { type:'panel', wall:'east', at:-5, title, text, width, height }
//    pedestal  3D object on a stand
//              { type:'pedestal', x, z, model:'assets/models/thing.glb', color, scale, facing, spotlight,
//                rope, title, description }
//              `plinth: { width, height, inscription }` stands it on a tall marble monument plinth, and
//              `material: 'marble'` gives a model a marble surface.
//              `rope: true` puts brass posts and a velvet rope around it.
//    door      a panelled door that doesn't open, with a brass sign: { type:'door', wall, at, sign }
//    poster    framed exhibition poster: { type:'poster', wall, at, design: 'micawber' (or leave out) }
//    case      glass display case on a mahogany cabinet
//              { type:'case', x, z, rotation, title, subtitle, description, image, prop }
//              prop: a small model under the glass (see js/props.js), e.g. 'marshalsea', 'ledger', 'key'
//    doors     a pair of glazed doors in a doorway that open and close: { type:'doors', wall, at, width, title }
//
//  `description` can be one string or an array of paragraphs.
//  Every painting, panel, and pedestal can be clicked (or press E) for details.
//
//  EMPTY SLOTS: a painting with no `image` and no `title` shows a blank
//  "Exhibit coming soon" frame, and a pedestal with no `shape` or `model`
//  is an empty plinth. Fill in the fields to add your exhibit.
// =====================================================================


export const MUSEUM = {
  title: 'What Trying Costs',
  subtitle: 'Dickens and the price of entry: debt, support, and who recovers, in David Copperfield, Little Dorrit and today',
  credits: 'A digital exhibit by the David Destroyers · MGT 3900: Debt and Dickens · University of Utah · Fall 2026',
  spawn: { x: 0, z: 5, facing: 'north' },
  // Ambient music is generated in the browser. To use your own royalty-free track instead,
  // put it in assets/audio/ and set file: 'assets/audio/your-track.mp3'.
  music: { enabled: true, volume: 0.3, file: '' },
  // Admin mode (settings menu) saves edited text and photos to this GitHub repository and branch,
  // which republishes the site. See "Admin mode" in README.md.
  admin: { repo: 'tltunney/DavidDestroyersExhibit.V3', branch: 'main' },
};

// The thesis, word for word from the team essay ("What Trying Costs: Dickens and the Price of
// Entry," final version, 30 Nov. 2026). On the wall it's a diagram; clicking it shows this text.
const THESIS = [
  'We argue that Dickens illustrates that debt is a level playing field but results in highly unequal outcomes. Although the initial ' +
  'adverse event is the same for all, the extent to which people are affected differs greatly according to the nature of ' +
  'their support. Within both David Copperfield and Little Dorrit, establishing self as an adult requires significant ' +
  'funds, and for almost nobody is this wholly self-funded. As such, people use familial funds, good social reputation or ' +
  'borrowing to finance their establishment. Support enables an individual to recover from adverse events. For example, ' +
  'David is able to overcome what appears to be a loss of his aunt’s wealth. Conversely, lacking support, debt leads to ' +
  'severe negative effects. Micawber, William Dorrit and Arthur Clennam are all incarcerated in debtors’ prisons. None is ' +
  'able to recover through their own endeavors. Whilst a good social reputation can generate substantial credit (as ' +
  'illustrated by Merdle), it provides no support if this is lost. Today’s student loan provision mirrors this. Family ' +
  'affluence and social status are key determinants of who borrows, their ability to continue repayment and also their ' +
  'capacity to recover from adverse events.',
  'From the David Destroyers\' essay, "What Trying Costs: Dickens and the Price of Entry" (2026).',
];

// Every fact, figure and quotation in the museum comes from that essay, cited as the essay cites it.
// Wall text is kept to a line or two; clicking an exhibit shows a few short sentences more.

// Image paths and the credit lines.
const img = (name) => `assets/images/${name}.jpg`;
const PHIZ = 'Illustration: Hablot K. Browne ("Phiz"), Little Dorrit (1855–57).';
const GRAPHIC = 'Exhibit graphic by the David Destroyers.';
const DCPHIZ = 'Illustration: Hablot K. Browne ("Phiz"), David Copperfield (1849–50), wood engraving by J. W. Orr.';

export const ROOMS = [
  // ------------------------------------------------------------- LOBBY (Victorian)
  {
    id: 'lobby',
    name: 'Lobby',
    x: 0, z: 0, w: 16, d: 14,
    floor: 'wood', floorColor: '#8a5a36', accent: '#a07a4c',
    victorian: true, wallpaper: '#2e4a3c', wainscot: true, entrance: 'south',
    doors: { north: [{ at: 0, width: 5 }] },
    exhibits: [
      {
        type: 'panel', wall: 'west', at: 0, width: 3.4, height: 2.2, title: 'What Trying Costs',
        text: 'Everyone starts out paying first.\n\nWhat a setback costs you depends on who stands behind you.',
        description: [
          'As an adult you receive a wage, but usually you are billed first: training for a profession, getting established, finding somewhere to live. Few people can fund this alone. Either someone backs them, or they borrow.',
          'Dickens does not tie recovery from debt to effort or financial know-how. What decides it is whether someone is in a position to back you.',
          'Source: David Destroyers, "What Trying Costs: Dickens and the Price of Entry" (2026).',
        ],
      },
      {
        type: 'panel', wall: 'east', at: 0, width: 3.4, height: 2.2,
        title: 'About This Project',
        text: 'A digital exhibit by the David Destroyers.\nMGT 3900: Debt and Dickens · Dr. Sarah Bishop · University of Utah · Fall 2026\n\nOpen the doors to the Rotunda to begin.',
        description: [
          'By Artur Scherer Stelzer, Dylan Meneses, Jake Humphries, Jake Lee, Joey Wareham and Thurstan Tunney, for MGT 3900: Debt and Dickens with Dr. Sarah Bishop, University of Utah, Fall 2026.',
          'Start in the Rotunda, then walk Galleries 1–4. Click or tap any frame, panel or case to read more; each one lists its sources.',
        ],
      },
      {
        type: 'painting', wall: 'south', at: -5, width: 2.2, height: 1.5,
        image: img('lobby-dickens-1824'),
        title: 'Dickens\'s Own Debt, 1824', subtitle: 'Before the novels',
        description: [
          'In 1824, when Charles was twelve, his father John was imprisoned in the Marshalsea for owing a baker £40 10s. John was freed after fourteen weeks only because his mother died and left him £450.',
          'Dickens hid this so well that the public learned it only in 1872, from Forster. Shame says not "I did something wrong" but "I am bad", and people hide from it.',
          'Sources: Bishop, "Debtors Prisons: Then and Now" and "Debtors No More" (MGT 3900 lectures); Allingham, The Victorian Web; Forster, The Life of Charles Dickens. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'south', at: 5, width: 1.15, height: 2.1,
        image: img('phiz-leaving-marshalsea'),
        title: 'Little Dorrit Leaving the Marshalsea', subtitle: 'Phiz, Little Dorrit (1855–57)',
        description: [
          'Dickens returned to his father\'s prison in Little Dorrit. William Dorrit is held in the Marshalsea for over two decades, and his daughter Amy is born there.',
          'This museum pairs that novel with David Copperfield: two books about who recovers from debt, and why.',
          PHIZ,
        ],
      },
      // the doors through to the rotunda: press E, click or tap to open them
      { type: 'doors', wall: 'north', at: 0, width: 5, title: 'the doors to the Rotunda' },
      // doors that don't open, so the building feels lived in
      { type: 'door', wall: 'west', at: -5.4, sign: 'PRIVATE · STAFF ONLY' },
      { type: 'door', wall: 'east', at: -3.5, sign: 'RESTROOMS' },
    ],
    decor: [
      { type: 'admissions', x: -4.6, z: -3.6 },
      { type: 'stanchions', points: [[-6.2, -1.9], [-6.2, 0.6]] },
      { type: 'brochures', x: -1.9, z: -4.4 },
      { type: 'stanchions', points: [[-3, -1.9], [-3, 0.6]] },
      { type: 'clock', x: 7.5, z: -5, rotation: -90 },
      { type: 'monstera', x: -3.6, z: -5.3 },
      { type: 'monstera', x: 3.6, z: -5.3 },
      { type: 'monstera', x: 7.1, z: 6.1 },
      { type: 'coatstand', x: -7.2, z: 5.6 },
      { type: 'guide', x: 2.3, z: 0.5, rotation: -25 }, // just past the rug, facing the way in
      { type: 'donations', x: 6.9, z: 3 },
      { type: 'settee', x: -4.5, z: 3.5, rotation: 90 },
      { type: 'settee', x: 4.5, z: 3.5, rotation: 90 },
      { type: 'rug', x: 0, z: 3.3, w: 6.4, d: 3.8 },
      // exhibition banners hanging either side of the way into the rotunda
      { type: 'banner', x: -5.6, z: -6.45, title: 'What Trying Costs', subtitle: 'Dickens and the price of entry' },
      {
        type: 'banner', x: 5.6, z: -6.45, color: '#1f3b2d', title: 'Four Galleries',
        subtitle: 'The Price Up Front · Ways to Pay · What Failure Takes · Same Price, Different Weight',
      },
    ],
  },

  // ------------------------------------------------------------- PASSAGE into the rotunda
  {
    id: 'vestibule',
    name: 'Rotunda',
    passage: true, // not counted on the map or the number keys
    x: 0, z: -8.5, w: 5, d: 3, height: 4.5,
    floor: 'wood', floorColor: '#8a5a36', accent: '#c9a24a',
    victorian: true, wallpaper: '#5e1a1f', wainscot: true,
    exhibits: [
      { type: 'poster', wall: 'west', at: 0 },
      { type: 'poster', wall: 'east', at: 0, design: 'micawber' },
    ],
    decor: [{ type: 'rug', x: 0, z: 0, w: 2.9, d: 1.9, rotation: 90 }],
  },

  // ------------------------------------------------------------- ROTUNDA
  {
    id: 'rotunda',
    name: 'Rotunda',
    shape: 'octagon', apothem: 13.5,
    x: 0, z: -23.5, height: 7.5,
    accent: '#c9a24a',
    victorian: true, wallpaper: '#5e1a1f', wainscot: true,
    // the doorway to the lobby passage; the four gallery wings add their own doorways
    openings: [{ angle: 180, width: 5, link: 'vestibule', label: 'Lobby' }],
    exhibits: [
      {
        // full-length marble statue (made by tools/statue/make-statue.mjs)
        type: 'pedestal', x: 0, z: 0, model: 'assets/models/copperfield.glb', material: 'marble',
        // a colossal 8 m figure (half again as tall as Michelangelo's 5.17 m David) under the dome
        color: '#f1eee8', scale: 8, plinth: { width: 3.2, height: 2.3, inscription: 'DAVID COPPERFIELD' },
        facing: 'south', spotlight: true, rope: true,
        title: 'David Copperfield', subtitle: 'The backed borrower',
        description: [
          'David never has to fund his own start. Betsey pays his £1,000 premium without expecting it back (ch. 23). When she seems ruined (ch. 34), he recovers by working hard, on top of the education, profession and contacts her money had already secured.',
          'As you walk the galleries, ask: would David\'s story end the same way if he were Micawber, or William Dorrit?',
          'Source: Dickens, David Copperfield, chs. 23, 34–35. Statue made for this exhibit; the face is "Infinite, 3D Head Scan" by Lee Perry-Smith (CC BY 3.0).',
        ],
      },
      { type: 'painting', face: 0, at: 0, width: 7, height: 3.8, y: 3.7, image: img('rot-thesis'), title: 'Thesis', subtitle: 'What Trying Costs', description: THESIS },
      {
        type: 'panel', face: 90, at: 0, width: 3.4, height: 2.4, y: 2.6, title: 'Why Dickens?',
        text: 'Statistics count who can\'t raise $400.\nDickens shows what that does to a life.',
        description: [
          'Statistics can reveal how many adults cannot raise $400 for an emergency, but not what that does to people\'s lives. Dickens can. William Dorrit\'s children grow up in the Marshalsea; support transforms Micawber.',
          'Together the novels expose the hidden variable in the modern statistics: support. The Marshalsea is gone, but its principle remains.',
          'Source: David Destroyers, "What Trying Costs" (2026), sec. 6.',
        ],
      },
      {
        type: 'panel', face: -90, at: 0, width: 3.4, height: 2.4, y: 2.6,
        title: 'The Galleries',
        text: '1  The Price Up Front\n2  Ways to Pay\n3  What Failure Takes\n4  Same Price, Different Weight',
        description: [
          'Lower left: 1. The Price Up Front. Upper left: 2. Ways to Pay. Upper right: 3. What Failure Takes. Lower right: 4. Same Price, Different Weight.',
          'Press 1–6 to jump between rooms.',
        ],
      },
      // glass display cases between the gallery doorways
      {
        type: 'case', x: -4, z: -9.5, rotation: 23,
        image: img('case-equal-terms'),
        prop: 'ledger',
        title: 'Equal on Paper', subtitle: 'The fiction of credit',
        description: [
          '"What makes debt different is that it is premised on an assumption of equality" (qtd. in Bishop, "Redemption and Cruelty").',
          'On paper, David\'s premium and Micawber\'s bills follow the same rules, and a first-generation student pays the same federal loan rate as a wealthy one. Dickens shows the equality breaking down as soon as something goes wrong.',
          'Source: Bishop, "Redemption and Cruelty: Two Sides of the Same Coin" (MGT 3900 lecture, 15 Sept. 2026). ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 4, z: -9.5, rotation: -23,
        image: img('phiz-pensioner-entertainment'),
        prop: 'key',
        title: 'The Father of the Marshalsea', subtitle: 'Little Dorrit, bk. 1, ch. 6',
        description: [
          'William Dorrit enters the Marshalsea over a failed partnership of which he "knew no more than that he had invested money in it." He stays over two decades. Amy, born inside, becomes his caregiver.',
          'Debt reshapes who he is: he proudly takes the title "the Father of the Marshalsea" (bk. 1, ch. 6).',
          'Source: Dickens, Little Dorrit, bk. 1, ch. 6. ' + PHIZ,
        ],
      },
      {
        // a small model of the prison itself, beside the way in from the lobby
        type: 'case', x: -9.5, z: 3.5, rotation: 110,
        image: img('case-marshalsea'),
        prop: 'marshalsea',
        title: 'The Marshalsea', subtitle: 'A model of the debtors\' prison',
        description: [
          'The Marshalsea held debtors "until their debts were paid off or settled." John Dickens was held here in 1824; in Little Dorrit, so are William Dorrit and Arthur Clennam.',
          'It closed in 1842, but jailing for debt lasted until the Debtors Act 1869, and even then "with the exceptions herein-after mentioned," keeping a "power of committal for small debts" (secs. 4–5).',
          'Sources: Allingham, The Victorian Web; Debtors Act 1869; Dickens, Little Dorrit. Model made for this exhibit (not to scale). ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 9.5, z: 3.5, rotation: -110,
        image: img('case-five-per-cent'),
        prop: 'coins',
        title: 'Five Per Cent', subtitle: 'David Copperfield, chs. 52, 54',
        description: [
          'Betsey offers to "find the capital" for the Micawbers to emigrate. Micawber insists it be a loan, "at five per cent interest, per annum" (ch. 52).',
          'Warned that Heep\'s claims will get him "constantly arrested," Betsey answers that "he must be constantly set free again" (ch. 54). He was never unwilling to pay; he lacked the funds.',
          'Source: Dickens, David Copperfield, chs. 52, 54. ' + GRAPHIC,
        ],
      },
    ],
    decor: [
      { type: 'settee', x: 0, z: -6.5 },
      { type: 'monstera', x: -3.4, z: 11.2 },
      { type: 'monstera', x: 3.4, z: 11.2 },
      { type: 'settee', x: 6.5, z: 0, rotation: 90 },
      { type: 'settee', x: -6.5, z: 0, rotation: 90 },
    ],
  },

  // ---------------------------------------- GALLERY 1 (lower left): THE PRICE UP FRONT
  {
    id: 'price',
    name: 'Gallery 1: The Price Up Front',
    attach: { to: 'rotunda', angle: -135 },
    w: 11, d: 16,
    floor: 'wood', floorColor: '#c29a6b', wallColor: '#ebe5da', accent: '#2f6fde', featureWall: 'north', ceiling: 'wood',
    exhibits: [
      {
        type: 'panel', wall: 'south', at: -3.8, width: 2.6, height: 2,
        title: 'The Price Up Front',
        text: 'Getting started costs money, it comes first, and it isn\'t refundable.',
        description: [
          'Establishing yourself as an adult requires significant funds, and for almost nobody is it wholly self-funded.',
          'In Dickens: Betsey pays David\'s £1,000 premium. At twelve, Dickens himself was sent to work instead. Today: university education.',
          'Source: David Destroyers, "What Trying Costs" (2026).',
        ],
      },
      {
        type: 'painting', wall: 'south', at: 4.2, width: 1.15, height: 1.63, image: img('phiz-dc-known-to-aunt'),
        title: 'I Make Myself Known to My Aunt', subtitle: 'David Copperfield, ch. 13',
        description: [
          'David meets his aunt, Betsey Trotwood. From here on he has a backer, the one thing the young Dickens never had.',
          DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: -4, width: 1.55, height: 2.05, image: img('phiz-dc-momentous-interview'),
        title: 'The Momentous Interview', subtitle: 'David Copperfield, ch. 14',
        description: [
          'Betsey takes David in. Years later she pays his premium without hesitation and without expecting repayment: "I have no other claim upon my means" (ch. 23).',
          'David never has to wonder whether he can afford a future. He only has to choose one.',
          'Source: Dickens, David Copperfield, ch. 23. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: 3.5, image: img('phiz-dc-aunt-astonishes'),
        title: 'My Aunt Astonishes Me', subtitle: 'David Copperfield, ch. 34',
        description: [
          'Betsey announces she is ruined (ch. 34). David tries to quit his articles and get part of the premium back, but "the recovery of my aunt\'s thousand pounds was out of the question" (ch. 35).',
          'Like tuition today, the entry fee is not refundable.',
          'Source: Dickens, David Copperfield, chs. 34–35. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'east', at: -4, image: img('g1-cambridge'),
        title: 'The Entry Price He Never Got', subtitle: 'Forster, Life of Charles Dickens',
        description: [
          'While other boys were being prepared for careers, twelve-year-old Charles was sent to work. His bitterness is about the price of entry.',
          'Source: Forster, The Life of Charles Dickens, vol. 1, ch. 2. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'east', at: 3.5, image: img('g1-squeeze'),
        title: 'Who Borrows to Pay for College?', subtitle: 'Today\'s price of entry',
        description: [
          'Whether a young person takes out student loans tracks their parents\' income, education, resources and status, most of all at private and costly schools (Houle).',
          'Middle-income families are often hit hardest: too much income for the most aid, not enough to write a check. As ambitious as David, but without Betsey, they borrow.',
          'Source: Houle, "Disparities in Debt," Sociology of Education 87.1 (2014). ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'north', at: 0, width: 3.2, height: 2.2, image: img('g1-premium'),
        title: 'The Price of a Profession', subtitle: 'David Copperfield, ch. 23',
        description: [
          'To be articled as a proctor at Spenlow and Jorkins, David must pay a £1,000 premium before he has earned anything (ch. 23). Betsey pays it.',
          'Source: Dickens, David Copperfield, chs. 23, 35. ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 0, z: -3.5, rotation: 0, image: img('case-betsey-consols'),
        prop: 'fortune',
        title: 'Betsey\'s "Ruin"', subtitle: 'David Copperfield, ch. 54',
        description: [
          'Betsey had sold £3,000 herself: £1,000 paid for David\'s articles, and £2,000 she quietly kept. Traddles recovers the rest from Heep (ch. 54).',
          'David\'s setback was real, but there was a safety net under it.',
          'Source: Dickens, David Copperfield, chs. 34, 54. ' + GRAPHIC,
        ],
      },
    ],
    decor: [{ type: 'bench', x: 0, z: 1.5 }],
  },

  // ---------------------------------------- GALLERY 2 (upper left): WAYS TO PAY
  {
    id: 'ways',
    name: 'Gallery 2: Ways to Pay',
    attach: { to: 'rotunda', angle: -45 },
    w: 11, d: 16,
    floor: 'wood', floorColor: '#c29a6b', wallColor: '#ebe5da', accent: '#e4572e', featureWall: 'north', ceiling: 'wood',
    exhibits: [
      {
        type: 'panel', wall: 'south', at: -3.8, width: 2.6, height: 2.2,
        title: 'Ways to Pay',
        text: 'Family money. A good name. Or borrowing.',
        description: [
          'People finance their start with family funds, a good social reputation, or borrowing.',
          'Family money: Betsey pays for David. A good name: Merdle\'s credit. Borrowing: Micawber\'s bills and I.O.U.s, and student loans today.',
          'Source: David Destroyers, "What Trying Costs" (2026).',
        ],
      },
      {
        type: 'painting', wall: 'south', at: 4.3, width: 1.6, height: 1.13, image: img('g2-traddles'),
        title: 'Traddles Signs Micawber\'s Bills', subtitle: 'David Copperfield, chs. 34, 36',
        description: [
          'Traddles signs Micawber\'s bills twice, then loses his few pieces of furniture when a broker breaks up the house where he lodges (chs. 34, 36).',
          'Good intentions without capital merely spread the losses.',
          'Source: Dickens, David Copperfield, chs. 34, 36. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'west', at: -4, image: img('phiz-dc-emigrants'),
        title: 'The Emigrants', subtitle: 'David Copperfield, ch. 57',
        description: [
          'After Heep\'s exposure, Betsey offers to "find the capital" for the Micawbers to emigrate (ch. 52). His character doesn\'t change; his support does.',
          'In Australia, the man who lived on debt becomes a district magistrate and sends money home toward his old debts (chs. 60, 63).',
          'Source: Dickens, David Copperfield. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: 3.5, image: img('phiz-merdle-borrower'),
        title: 'Mr. Merdle a Borrower', subtitle: 'Little Dorrit, bk. 2, ch. 24',
        description: [
          'Merdle\'s credit rests on his good name. Society adores him almost religiously, and people of every class invest with him (bk. 2, ch. 16).',
          'A good name can raise enormous credit. It gives no support once it is lost.',
          'Source: Dickens, Little Dorrit, bk. 2. ' + PHIZ,
        ],
      },
      {
        type: 'painting', wall: 'east', at: -4, image: img('phiz-dc-somebody-turns-up'),
        title: 'Somebody Turns Up', subtitle: 'David Copperfield, ch. 17',
        description: [
          'Micawber meets Uriah Heep. Later, as Heep\'s clerk, his advances are "secured by I O U\'s," and Heep uses them to control him (ch. 52).',
          'A borrower with no backer hands the lender leverage.',
          'Source: Dickens, David Copperfield, ch. 52. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'east', at: 3.5, image: img('phiz-dc-valedictory-remarks'),
        title: 'Mr. Micawber Delivers Some Valedictory Remarks', subtitle: 'David Copperfield, ch. 36',
        description: [
          'Gill Ballinger reads Micawber\'s debts as part of a moral economy of trust and obligation, a network of friendship rather than contracts.',
          'But only someone who trusts Micawber and also has money can save him.',
          'Source: Ballinger, "Countering the \'Contract-Bargain\'," Dickens Studies Annual 46 (2015). ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'north', at: 0, width: 3.2, height: 2.2, image: img('g2-three-ways'),
        title: 'Three Ways to Pay the Price of Entry', subtitle: 'Family money, a good name, or borrowing',
        description: [
          'Family money: Betsey pays David\'s premium. A good name: Merdle raises credit on his reputation. Borrowing: Micawber\'s bills and I.O.U.s; student loans today.',
          'The same price. Very different terms. ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 0, z: -3.5, rotation: 0, image: img('case-shadow'),
        prop: 'tophat',
        title: 'His Shadow', subtitle: 'Little Dorrit, bk. 2, ch. 16',
        description: [
          'When Merdle visits Mr. Dorrit, "people were already posted on the lower stairs, that his shadow might fall upon them when he came down" (bk. 2, ch. 16).',
          'Reputation working as collateral.',
          'Source: Dickens, Little Dorrit, bk. 2, ch. 16. ' + GRAPHIC,
        ],
      },
    ],
    decor: [{ type: 'bench', x: 0, z: 1.5 }],
  },

  // ---------------------------------------- GALLERY 3 (upper right): WHAT FAILURE TAKES
  {
    id: 'failure',
    name: 'Gallery 3: What Failure Takes',
    attach: { to: 'rotunda', angle: 45 },
    w: 11, d: 16,
    floor: 'wood', floorColor: '#c29a6b', wallColor: '#ebe5da', accent: '#1f9d6b', featureWall: 'north', ceiling: 'wood',
    exhibits: [
      {
        type: 'panel', wall: 'south', at: -3.8, width: 2.6, height: 2,
        title: 'What Failure Takes',
        text: 'Same setback. What it takes from you depends on who can catch you.',
        description: [
          'Lacking support, debt leads to severe effects. Micawber, William Dorrit and Arthur Clennam are all jailed for debt, and none recovers through his own efforts.',
          'Source: David Destroyers, "What Trying Costs" (2026).',
        ],
      },
      {
        type: 'painting', wall: 'south', at: 4.3, width: 1.6, height: 1.02, image: img('phiz-dc-penitents'),
        title: 'I Am Shown Two Interesting Penitents', subtitle: 'David Copperfield, ch. 61',
        description: [
          'Uriah Heep exploited Micawber\'s lack of funds to control him. His exposure is what finally brings Micawber a backer.',
          DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: -4, width: 1.6, height: 2.2, image: img('phiz-little-mother'),
        title: 'Little Mother', subtitle: 'Little Dorrit, bk. 1, ch. 9',
        description: [
          'Amy Dorrit was born in the Marshalsea; it was her only childhood home. William\'s children grow up in the prison\'s shadow and support him, with money and with care.',
          'Debt can dominate a whole family\'s life.',
          'Source: Dickens, Little Dorrit, bk. 1. ' + PHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: 3.5, width: 1.6, height: 2.2, image: img('g3-arrested'),
        title: 'Micawber Is Arrested', subtitle: 'David Copperfield, ch. 11',
        description: [
          'Micawber is "arrested early one morning and carried over to the King\'s Bench Prison" (ch. 11). With no one to help, he is released only through the Insolvent Debtors\' Act (ch. 12).',
          'Source: Dickens, David Copperfield, chs. 11–12. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'east', at: -4, width: 1.6, height: 2.2, image: img('phiz-chivery-tea-table'),
        title: 'At Mr. John Chivery\'s Tea-Table', subtitle: 'Little Dorrit, bk. 2, ch. 27',
        description: [
          'Arthur Clennam put his engineering firm\'s money into Merdle\'s projects. "I have ruined Doyce!" he cries, and soon he is in the Marshalsea himself (bk. 2, ch. 26).',
          'He is freed only when his partner Doyce, now thriving overseas, returns with Mr. Meagles to set his affairs right (bk. 2, ch. 34).',
          'Source: Dickens, Little Dorrit, bk. 2, chs. 26, 34. ' + PHIZ,
        ],
      },
      {
        type: 'painting', wall: 'east', at: 3.5, width: 1.6, height: 2.2, image: img('g3-forgery'),
        title: 'Mr. Merdle\'s Complaint', subtitle: 'Little Dorrit, bk. 2, ch. 25',
        description: [
          'After Merdle\'s suicide, it emerges that his "complaint" had simply been "Forgery and Robbery" (bk. 2, ch. 25).',
          'When credit rests on a good name, the bill falls on people like Clennam.',
          'Source: Dickens, Little Dorrit, bk. 2, chs. 25–26. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'north', at: 0, width: 3.7, height: 2.4, image: img('phiz-marshalsea-orphan'),
        title: 'The Marshalsea Becomes an Orphan', subtitle: 'Little Dorrit, bk. 1, ch. 36',
        description: [
          'William Dorrit is freed only when an unclaimed inheritance turns out to be his. In farewell he "exhorted them to follow his example," and the prisoners would gladly have done so "in so far as coming into a great property was concerned" (bk. 1, ch. 36).',
          'His "example" is an inheritance, just like the one that freed John Dickens.',
          'Source: Dickens, Little Dorrit, bk. 1, ch. 36. ' + PHIZ,
        ],
      },
      {
        type: 'case', x: 0, z: -3, rotation: 0, image: img('case-who-caught-them'),
        prop: 'scales',
        title: 'Who Caught Them?', subtitle: 'Same setback, different support',
        description: [
          'David: Betsey\'s safety net. Micawber: Betsey\'s capital. John Dickens: a £450 inheritance, after fourteen weeks. William Dorrit: an inheritance, after over two decades. Clennam: Doyce and Meagles. Merdle: no one.',
          'Sources: Dickens, David Copperfield; Little Dorrit; Allingham. ' + GRAPHIC,
        ],
      },
    ],
    decor: [{ type: 'bench', x: 0, z: 2 }],
  },

  // ---------------------------------------- GALLERY 4 (lower right): SAME PRICE, DIFFERENT WEIGHT
  {
    id: 'weight',
    name: 'Gallery 4: Same Price, Different Weight',
    attach: { to: 'rotunda', angle: 135 },
    w: 11, d: 16,
    floor: 'wood', floorColor: '#c29a6b', wallColor: '#ebe5da', accent: '#7b5cf0', featureWall: 'north', ceiling: 'wood',
    exhibits: [
      {
        type: 'panel', wall: 'south', at: -3.8, width: 2.6, height: 2.2,
        title: 'Same Price, Different Weight',
        text: 'Same loan. Same interest rate. Very different outcomes.',
        description: [
          'Today\'s entry cost is usually university, and family shapes whether it is paid in cash or with loans. When something goes wrong, the gap shows.',
          'Source: David Destroyers, "What Trying Costs" (2026), sec. 5.',
        ],
      },
      {
        type: 'panel', wall: 'south', at: 3.8, width: 2.6, height: 2.2,
        title: 'Who Can Afford to Err?',
        text: 'With family money, a missed payment passes unnoticed.\nWithout it: default, collections, a bad credit record, even a night in jail.',
        description: [
          'Micawber\'s limit was the King\'s Bench. Today it can be defaults, debt collection and adverse credit records, and occasionally a night in jail.',
          'Someone with family money behind them can miss a payment and still recover, without attracting attention.',
          'Source: David Destroyers, "What Trying Costs" (2026), sec. 5.',
        ],
      },
      {
        type: 'painting', wall: 'west', at: -4, image: img('g4-paid-in-full'),
        title: 'Who Paid the Full Student-Loan Bill?', subtitle: 'Federal Reserve, 2025 data',
        description: [
          'Of borrowers required to repay, 41% recently had difficulty. Fewer than half with family incomes under $50,000 paid the full amount owed, against 92% of those at $100,000 or more. For 76% of those struggling, the problem was affordability.',
          'Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025 (May 2026). ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'west', at: 3.5, image: img('g4-wisconsin-grant'),
        title: 'A $3,500-a-Year Backer', subtitle: 'Goldrick-Rab et al., 2016',
        description: [
          'An extra $3,500-a-year grant for low-income students at Wisconsin\'s public universities: about 21% of those offered it graduated within four years, against about 16% of those not offered it. That is 4.7 percentage points, or roughly 29%.',
          'Like Betsey\'s money, the grant didn\'t make anyone smarter. It gave them room to graduate.',
          'Source: Goldrick-Rab et al., American Journal of Sociology 121.6 (2016). ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'east', at: -4, image: img('g4-400'),
        title: 'An Unexpected $400 Bill', subtitle: 'Federal Reserve, 2025 data',
        description: [
          '12% of adults said they could not cover an unexpected $400 expense in any way.',
          'This is Micawber: neither lazy nor dishonest, just short of funds. Most struggling borrowers are not unwilling to repay; they are unable to.',
          'Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'east', at: 3.5, image: img('g4-utah'),
        title: 'A Night in Jail Over Debt', subtitle: 'Debtors\' prison today?',
        description: [
          'In Utah, courts can issue bench warrants for debtors who miss debt-collection hearings. In Washington County, bail is $250 to $500.',
          'People jailed over debt report worry, insomnia and even panic attacks.',
          'Source: Bishop, "Do Debtors Prisons Still Exist?" (MGT 3900 lecture, 27 Oct. 2026). ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'north', at: 0, width: 3.5, height: 2.4, image: img('g4-savings'),
        title: 'Three Months of Living Expenses Saved', subtitle: 'Federal Reserve, 2025 data',
        description: [
          'Only 21% of adults with family incomes under $25,000 had three months of living expenses put away, against 75% of those with $100,000 or more.',
          'Savings decide whether a setback is an inconvenience or a catastrophe.',
          'Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025. ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 0, z: -3, rotation: 0, image: img('case-families-28'),
        prop: 'mortarboard',
        title: 'Families Become the Support', subtitle: 'Federal Reserve, 2025 data',
        description: [
          'About 28% of adults with student loans are in debt for a child\'s or grandchild\'s education.',
          'The mistake can be identical for anyone. What it costs depends on your support.',
          'Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025. ' + GRAPHIC,
        ],
      },
    ],
    decor: [{ type: 'bench', x: 0, z: 2 }],
  },
];
