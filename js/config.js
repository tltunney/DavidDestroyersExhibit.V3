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
//              { type:'case', x, z, rotation, title, subtitle, description, image }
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
  subtitle: 'Debt, backing, and the price of entry in Dickens\'s David Copperfield and Little Dorrit, and today',
  credits: 'A digital exhibit by the David Destroyers · MGT 3900: Debt and Dickens · University of Utah · Fall 2026',
  spawn: { x: 0, z: 5, facing: 'north' },
  // Ambient music is generated in the browser. To use your own royalty-free track instead,
  // put it in assets/audio/ and set file: 'assets/audio/your-track.mp3'.
  music: { enabled: true, volume: 0.3, file: '' },
  // Admin mode (settings menu) saves edited text and photos to this GitHub repository and branch,
  // which republishes the site. See "Admin mode" in README.md.
  admin: { repo: 'tltunney/DavidDestroyersExhibit.V3', branch: 'main' },
};

// The passage text on the wall panels. Set this to false to hide it ("Text coming soon").
const SHOW_PASSAGES = true;
const passage = (text) => (SHOW_PASSAGES ? text : '');

// Full thesis, shown in the Rotunda: word for word the thesis of the team essay (David_Destroyers_Final_Essay_Master).
const THESIS =
  'Dickens illustrates that debt is a level playing field but results in highly unequal outcomes. Although the initial ' +
  'adverse event is the same for all, the extent to which people are affected differs greatly according to the nature of ' +
  'their support. Within both David Copperfield and Little Dorrit, establishing an adult self – through a profession, ' +
  'business and/or home – requires significant funds, and for almost nobody is this wholly self-funded. As such, people use ' +
  'familial funds, good social reputation or borrowing to finance their establishment. Support enables an individual to ' +
  'recover from adverse events. For example, David is able to overcome what appears to be a loss of his aunt’s wealth. ' +
  'Conversely, lacking support, debt leads to severe negative effects. Micawber, William Dorrit and Arthur Clennam are all ' +
  'incarcerated in debtors’ prisons. None is able to recover through their own endeavours. Whilst a good social reputation ' +
  'can generate substantial credit (as illustrated by Merdle), it provides no support if this is lost. Today’s student loan ' +
  'provision mirrors this. Family affluence and social status are key determinants of who borrows, their ability to ' +
  'continue repayment and also their capacity to recover from adverse events.';

const PITCH = 'Debt doesn\'t decide who succeeds. It decides what trying costs, how you have to pay, and what failing takes from you.';

// Image paths and the credit line for the Phiz illustrations.
const img = (name) => `assets/images/${name}.jpg`;
const PHIZ = 'Illustration: Hablot K. Browne ("Phiz"), 1855–57, public domain. Scanned from the Everyman\'s Library edition of Little Dorrit (Knopf, 1992), Internet Archive.';
const GRAPHIC = 'Exhibit graphic by the David Destroyers.';
const DCPHIZ = 'Illustration: after Hablot K. Browne ("Phiz"), 1849–50, wood engraving by J. W. Orr (New York), public domain. From Project Gutenberg\'s illustrated David Copperfield (eBook #766).';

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
      { type: 'panel', wall: 'west', at: 0, width: 3.4, height: 2.2, title: 'What Trying Costs', text: passage(PITCH + '\n\nDickens shows that the difference is who stands behind you.') },
      {
        type: 'panel', wall: 'east', at: 0, width: 3.4, height: 2.2,
        title: 'About This Project',
        text:
          'A digital exhibit by the David Destroyers: Artur Scherer Stelzer, Dylan Meneses, Jake Humphries, Jake Lee, Joey Wareham and Thurstan Tunney.\n\n' +
          'MGT 3900: Debt and Dickens · Dr. Sarah Bishop · University of Utah · Fall 2026\n\n' +
          'Start in the Rotunda, then walk Galleries 1–4. Click any frame, panel or case to read more; every exhibit lists its sources.',
      },
      {
        type: 'painting', wall: 'south', at: -5, width: 2.2, height: 1.5,
        image: img('lobby-dickens-1824'),
        title: 'Dickens\'s Own Debt, 1824', subtitle: 'Before the novels',
        description: [
          'In 1824, when Charles Dickens was twelve, his father John was imprisoned in the Marshalsea for a debt of £40 10s. owed to a baker. His mother and the younger children moved into the prison; Charles lodged nearby and pasted labels on pots of shoe blacking in a warehouse.',
          'John Dickens did not earn his way out. He was released on 28 May 1824, after about fourteen weeks, because his mother\'s death left him a £450 inheritance. Freedom arrived from outside the walls, a pattern that runs through both of the novels in this museum.',
          'Dickens kept this secret all his life. The public learned it in 1872, two years after his death, from John Forster\'s biography.',
          'Sources: Bishop, "Debtors Prisons: Then and Now" (MGT 3900 lecture, 22 Oct. 2026); Allingham, "Debtors in Charles Dickens\'s Life and Work," The Victorian Web; Forster, The Life of Charles Dickens. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'south', at: 5, width: 1.15, height: 2.1,
        image: img('phiz-leaving-marshalsea'),
        title: 'Little Dorrit Leaving the Marshalsea', subtitle: 'Phiz, Little Dorrit (1855–57)',
        description: [
          'Dickens returned to his father\'s prison in Little Dorrit. Amy Dorrit is born inside the Marshalsea, where her father, William, is held for more than twenty years.',
          'Our museum pairs that novel with David Copperfield (1849–50): two books about who gets out of debt, and why it is so rarely a matter of effort.',
          PHIZ,
        ],
      },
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
      { type: 'monstera', x: -3.6, z: -6.2 },
      { type: 'monstera', x: 3.6, z: -6.2 },
      { type: 'monstera', x: 7.1, z: 6.1 },
      { type: 'coatstand', x: -7.2, z: 5.6 },
      { type: 'guide', x: 2.3, z: 0.5, rotation: -25 }, // just past the rug, facing the way in
      { type: 'donations', x: 6.9, z: 3 },
      { type: 'settee', x: -4.5, z: 3.5, rotation: 90 },
      { type: 'settee', x: 4.5, z: 3.5, rotation: 90 },
      { type: 'rug', x: 0, z: 3.3, w: 6.4, d: 3.8 },
      // exhibition banners hanging either side of the way into the rotunda
      { type: 'banner', x: -5.6, z: -6.45, title: 'What Trying Costs', subtitle: 'Debt and its price in David Copperfield and Little Dorrit' },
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
        title: 'David Copperfield', subtitle: 'Narrator and hero of Charles Dickens\'s David Copperfield (1849–50)',
        description: [
          'Dickens called David Copperfield, of all his books, his "favourite child" (1867 Preface). In this museum its hero stands for the backed borrower: a young man whose mistakes can be undone because someone stands behind him.',
          'When David needs £1,000 to enter a profession, his aunt Betsey pays it outright (ch. 23). When she appears to lose her fortune (ch. 34), he works harder, but on top of the education, profession and connections her money has already bought.',
          'As you walk the galleries, ask: would David\'s story have ended the same way if he had been Micawber, or William Dorrit?',
          'Statue made for this exhibit; the face is "Infinite, 3D Head Scan" by Lee Perry-Smith (CC BY 3.0).',
        ],
      },
      { type: 'panel', face: 0, at: 0, width: 7, height: 3.8, y: 3.7, title: 'Thesis', text: passage(THESIS) },
      { type: 'panel', face: 90, at: 0, width: 3.4, height: 2.4, y: 2.6, title: 'The Big Idea', text: passage(PITCH + '\n\nThe price is the same. The terms are not.') },
      {
        type: 'panel', face: -90, at: 0, width: 3.4, height: 2.4, y: 2.6,
        title: 'The Galleries',
        text:
          'Lower left: 1. The Price Up Front\n' +
          'Upper left: 2. Ways to Pay\n' +
          'Upper right: 3. What Failure Takes\n' +
          'Lower right: 4. Same Price, Different Weight',
      },
      // glass display cases between the gallery doorways
      {
        type: 'case', x: -4, z: -9.5, rotation: 23,
        image: img('case-micawber-formula'),
        prop: 'ledger',
        title: 'Micawber\'s Formula', subtitle: 'David Copperfield, ch. 12',
        description: [
          '"Annual income twenty pounds, annual expenditure nineteen nineteen six, result happiness. Annual income twenty pounds, annual expenditure twenty pounds ought and six, result misery." (ch. 12)',
          'Micawber gives David this advice on the eve of leaving London, fresh from the King\'s Bench Prison. The formula is famous because it is true, and because Micawber cannot follow it: a sixpence short, with no one behind him, is enough to floor a family.',
          'Source: Dickens, David Copperfield, ch. 12. ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 4, z: -9.5, rotation: -23,
        image: img('phiz-pensioner-entertainment'),
        prop: 'key',
        title: 'The Father of the Marshalsea', subtitle: 'Little Dorrit, bk. 1, ch. 31',
        description: [
          'After more than twenty years inside, William Dorrit becomes "the Father of the Marshalsea" (bk. 1, ch. 6), accepting small gifts from departing prisoners as tributes. In this scene he patronizes Old Nandy, a workhouse pensioner, while his family looks on.',
          'Debt has rewritten Dorrit\'s identity: his status inside the prison is all he has left to borrow against.',
          'Source: Dickens, Little Dorrit, bk. 1, chs. 6, 31. ' + PHIZ,
        ],
      },
      {
        type: 'case', x: -9.5, z: 3.5, rotation: 110,
        image: img('phiz-little-dorrits-party'),
        prop: 'sewing',
        title: 'Little Dorrit\'s Needlework', subtitle: 'Little Dorrit, bk. 1, chs. 5, 7, 14',
        description: [
          'Amy Dorrit was born in the Marshalsea. As a child she asks a milliner to teach her needlework, and as a young woman she "let herself out to do needlework" by the day, which is how she first enters the Clennam house (bk. 1, ch. 5).',
          'Debt does not stay with the debtor. Phiz\'s illustration, Little Dorrit\'s Party, shows Amy and the childlike Maggy locked out of the prison after the gates close, spending the night outside.',
          PHIZ,
        ],
      },
      {
        type: 'case', x: 9.5, z: 3.5, rotation: -110,
        image: img('case-five-per-cent'),
        prop: 'coins',
        title: 'Five Per Cent', subtitle: 'In both novels',
        description: [
          'When Betsey offers to "find the capital" for the Micawbers to emigrate, Micawber refuses a gift: "I could not receive it as a gift … but if a sufficient sum could be advanced, say at five per cent interest, per annum" (David Copperfield, ch. 52).',
          'In Little Dorrit, the newly rich Tip Dorrit repays a small loan from Arthur Clennam "at the rate of five per cent. per annum" (bk. 1, ch. 36). In both books, a borrower insists on the dignity of a contract, but only once someone with money has made the contract possible.',
          'Sources: Dickens, David Copperfield, ch. 52; Little Dorrit, bk. 1, ch. 36. ' + GRAPHIC,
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
        text:
          passage(
            'What you pay before you know whether it will work, usually with no refund.\n\n' +
            'In Dickens: Betsey pays David\'s £1,000 premium. At twelve, Dickens himself was sent to work instead.\n' +
            'Today: tuition, fees, and the lean years before the first paycheck.',
          ),
      },
      {
        type: 'painting', wall: 'south', at: 4.2, width: 1.15, height: 1.63, image: img('phiz-dc-known-to-aunt'),
        title: 'I Make Myself Known to My Aunt', subtitle: 'David Copperfield, ch. 13',
        description: [
          'Having run away from Murdstone and Grinby\'s warehouse, David walks from London to Dover, ragged and penniless, and introduces himself to the aunt he has never met.',
          'It is the moment David\'s life acquires a backer. Dickens, who at the same age had been put to work in a blacking warehouse, gives his hero the rescue he never had.',
          'Source: Dickens, David Copperfield, ch. 13; Forster, The Life of Charles Dickens. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: -4, width: 1.55, height: 2.05, image: img('phiz-dc-momentous-interview'),
        title: 'The Momentous Interview', subtitle: 'David Copperfield, ch. 14',
        description: [
          'Betsey Trotwood faces down the Murdstones and keeps the runaway David. From this scene on, David has a backer.',
          'Years later she pays his £1,000 premium without asking to be repaid: "I have no other claim upon my means … and you are my adopted child" (ch. 23). David never has to wonder whether he can afford a future; he only has to choose one.',
          'Today: Jason Houle finds that students whose parents are wealthier and college-educated are the least likely to borrow for college at all.',
          'Sources: Dickens, David Copperfield, chs. 14, 23; Houle, Sociology of Education 87.1 (2014). ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: 3.5, image: img('phiz-dc-aunt-astonishes'),
        title: 'My Aunt Astonishes Me', subtitle: 'David Copperfield, ch. 34',
        description: [
          'Betsey arrives at David\'s rooms with her luggage, her cat and her birds, and announces that she is ruined.',
          'David asks Spenlow and Jorkins to cancel his articles and return part of the premium. Each partner blames the other, and he concludes that "the recovery of my aunt\'s thousand pounds was out of the question" (ch. 35). The entry price is nonrefundable.',
          'Today: tuition is paid before anyone knows whether the degree will pay off, and student loans are much harder to discharge in bankruptcy than most debts (11 U.S.C. § 523(a)(8)).',
          'Source: Dickens, David Copperfield, chs. 34–35. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'east', at: -4, image: img('g1-cambridge'),
        title: 'The Entry Price He Never Got', subtitle: 'Forster, Life of Charles Dickens',
        description: [
          'Writing about the blacking warehouse years later, Dickens said his parents were entirely content with the arrangement: "They could hardly have been more so if I had been twenty years of age, distinguished at a grammar-school, and going to Cambridge."',
          'The bitterness is about the price of entry. Other boys were being prepared for a profession; Charles was sent to work because his family had nothing left to invest in him.',
          'Source: Forster, The Life of Charles Dickens, vol. 1, ch. 2. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'east', at: 3.5, image: img('g1-squeeze'),
        title: 'Who Borrows to Pay for College?', subtitle: 'Today\'s entry price',
        description: [
          'Houle\'s study of young adults finds that parents\' socioeconomic status strongly predicts entry into student debt, most of all at private and high-cost schools.',
          'The hardest hit are often in the middle: families that earn too much to qualify for the most aid but not enough to write the check. They have David\'s ambition but no Betsey, so they borrow the difference.',
          'Source: Houle, "Disparities in Debt: Parents\' Socioeconomic Resources and Young Adult Student Loan Debt," Sociology of Education 87.1 (2014): 53–69. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'north', at: 0, width: 3.2, height: 2.2, image: img('g1-premium'),
        title: 'The Price of a Profession', subtitle: 'David Copperfield, ch. 23',
        description: [
          'To be articled as a proctor at Spenlow and Jorkins, David needs a premium of a thousand pounds, "stamp included," paid before he has earned anything (ch. 23). Spenlow even claims his partner thinks it "too little."',
          'Betsey pays it. Later, when David tries to recover it, he cannot (ch. 35). The entry price is high, it comes first, and it is gone whether or not the career works out.',
          'Source: Dickens, David Copperfield, chs. 23, 35. ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 0, z: -3.5, rotation: 0, image: img('case-betsey-consols'),
        prop: 'fortune',
        title: 'Betsey\'s "Ruin"', subtitle: 'David Copperfield, ch. 54',
        description: [
          'Betsey\'s fortune was £8,000 in Consols. She sold £3,000 herself: £1,000 paid for David\'s articles, and £2,000 she kept "secretly for a rainy day." The other £5,000 was taken through Uriah Heep\'s fraud, and Traddles and Micawber recover "the whole money" (ch. 54).',
          'David\'s setback was real, but there was a floor beneath it. Even Betsey\'s ruin left a cushion.',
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
        text:
          passage(
            'The route open to you, and what each one costs.\n\n' +
            '• A backer pays (Betsey, Doyce; parents today)\n• A good name stands in for cash (Merdle\'s status; a credit score)\n' +
            '• Borrow (Micawber\'s I.O.U.s; student loans)\n• Borrow on someone else\'s name (Traddles; a co-signer)\n\n' +
            'Same price, different terms.',
          ),
      },
      {
        type: 'painting', wall: 'south', at: 4.3, width: 1.6, height: 1.13, image: img('g2-traddles'),
        title: 'Traddles Co-signs', subtitle: 'David Copperfield, ch. 34',
        description: [
          'Traddles puts his name to two of Micawber\'s bills (ch. 36) and lodges in the Micawbers\' house. When creditors break up the household, "the broker carried off my little round table with the marble top, and Sophy\'s flower-pot and stand" (ch. 34), the first furniture of a couple saving to marry.',
          'Goodwill without capital simply spreads the loss. Today a co-signer is liable for a loan the borrower cannot pay.',
          'Source: Dickens, David Copperfield, chs. 27, 34, 36. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'west', at: -4, image: img('phiz-dc-emigrants'),
        title: 'The Emigrants', subtitle: 'David Copperfield, ch. 57',
        description: [
          'The Micawbers sail for Australia, on Betsey\'s money. After Heep is exposed she offers to "find the capital": "Could be? Can be and shall be, on your own terms" (ch. 52).',
          'When Traddles warns that Heep\'s claims will get Micawber "constantly arrested," Betsey answers that "he must be constantly set free again" (ch. 54). He is arrested once more at the suit of Heep on the eve of sailing, and the debt is paid for him (ch. 57).',
          'Micawber was never unwilling to pay; he lacked a backer. In Australia he becomes a district magistrate and sends small sums home toward his old debts (chs. 60, 63).',
          'Source: Dickens, David Copperfield. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: 3.5, image: img('phiz-merdle-borrower'),
        title: 'Mr. Merdle a Borrower', subtitle: 'Little Dorrit, bk. 2, ch. 24',
        description: [
          'Mr. Merdle is the great financier of Little Dorrit. He raises money on his name alone: society treats him with such awe that "people were already posted on the lower stairs, that his shadow might fall upon them when he came down" (bk. 2, ch. 16).',
          'Phiz\'s title is a dark joke. The man trusted with the nation\'s savings is shown borrowing a tortoiseshell penknife from Fanny Dorrit. The next morning he is found dead, and it emerges that "Mr. Merdle\'s complaint had been, simply, Forgery and Robbery" (bk. 2, ch. 25).',
          'Source: Dickens, Little Dorrit, bk. 2, chs. 16, 24, 25. ' + PHIZ,
        ],
      },
      {
        type: 'painting', wall: 'east', at: -4, image: img('phiz-dc-somebody-turns-up'),
        title: 'Somebody Turns Up', subtitle: 'David Copperfield, ch. 17',
        description: [
          'Micawber, always waiting for "something to turn up," meets Uriah Heep at the Heeps\' house. It is the start of a dangerous connection.',
          'Later, working as Heep\'s clerk, Micawber has to ask his employer for advances, which were "secured by I O U\'s and other similar acknowledgments, known to the legal institutions of this country" (ch. 52). A borrower with no backer hands the lender leverage, and Heep uses it to keep him silent.',
          'Sources: Dickens, David Copperfield, chs. 17, 52. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'east', at: 3.5, image: img('phiz-dc-valedictory-remarks'),
        title: 'Mr. Micawber Delivers Some Valedictory Remarks', subtitle: 'David Copperfield, ch. 36',
        description: [
          'Leaving London, Micawber settles his debt to Traddles, who had put his name to two of his bills, by handing him a new I.O.U. "for forty-one, ten, eleven and a half." He is "happy to recover my moral dignity" (ch. 36).',
          'David observes that this "was quite the same to Mr. Micawber as paying the money." Gill Ballinger reads Micawber\'s debts as part of a "moral economy" of trust and obligation. The scene shows its limit: goodwill without capital only moves the debt around.',
          'Sources: Dickens, David Copperfield, ch. 36; Ballinger, Dickens Studies Annual 46 (2015). ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'north', at: 0, width: 3.2, height: 2.2, image: img('g2-three-ways'),
        title: 'Three Ways to Pay the Entry Price', subtitle: 'A backer, status, or debt',
        description: [
          'A backer: Betsey pays David\'s premium; Doyce and Meagles free Clennam. Today: parents, family savings, grants.',
          'Status: Merdle raises money on his name alone. Today: credit scores, credentials, a co-signer\'s good name.',
          'Debt: Micawber\'s bills and I.O.U.s; William Dorrit\'s twenty-plus years in the Marshalsea. Today: student loans, credit cards, parents borrowing for a child.',
          'The price is the same. The terms are not. ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 0, z: -3.5, rotation: 0, image: img('case-shadow'),
        prop: 'tophat',
        title: 'His Shadow', subtitle: 'Little Dorrit, bk. 2, ch. 16',
        description: [
          'When Merdle visits Mr. Dorrit, "people were already posted on the lower stairs, that his shadow might fall upon them when he came down" (bk. 2, ch. 16). Dickens compares them to the sick laid in the path of an apostle.',
          'This is status working as collateral. Investors of every class hand Merdle their savings because his reputation seems like security enough.',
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
        text:
          passage(
            'What a mistake takes from you depends on who catches you.\n\n' +
            'In Dickens: Betsey catches David and Micawber. William Dorrit waits twenty-plus years for an inheritance. No one catches Merdle.\n' +
            'Today: the same missed payment, with or without savings or family behind it.',
          ),
      },
      {
        type: 'painting', wall: 'south', at: 4.3, width: 1.6, height: 1.02, image: img('phiz-dc-penitents'),
        title: 'I Am Shown Two Interesting Penitents', subtitle: 'David Copperfield, ch. 61',
        description: [
          'Near the end of the novel David tours a model prison and finds Uriah Heep there, convicted of fraud and forgery on the Bank of England, performing humility for the visitors.',
          'Heep rose with no money or status behind him, by leverage over other people\'s debts. When his schemes failed, no one caught him. Poverty does not excuse him, but it narrowed his routes and removed his safety net.',
          'Source: Dickens, David Copperfield, ch. 61. ' + DCPHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: -4, width: 1.6, height: 2.2, image: img('phiz-little-mother'),
        title: 'Little Mother', subtitle: 'Little Dorrit, bk. 1, ch. 9',
        description: [
          'Amy Dorrit was born in the Marshalsea and has cared for her family since childhood. She works as a seamstress to help support her imprisoned father.',
          'Debt is never only the debtor\'s. In Little Dorrit a father\'s debt shapes a whole family\'s life: his children grow up in the shadow of the prison.',
          PHIZ,
        ],
      },
      {
        type: 'painting', wall: 'west', at: 3.5, width: 1.6, height: 2.2, image: img('g3-arrested'),
        title: 'Micawber Is Arrested', subtitle: 'David Copperfield, ch. 11',
        description: [
          '"At last Mr. Micawber\'s difficulties came to a crisis, and he was arrested early one morning, and carried over to the King\'s Bench Prison in the Borough" (ch. 11).',
          'There is no one to call on and no one to cover the shortfall. Mrs. Micawber and the children move into the prison with him, and release comes only through the Insolvent Debtors\' Act. Years later, only Betsey\'s money frees him for good.',
          'Source: Dickens, David Copperfield, chs. 11–12, 52–54. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'east', at: -4, width: 1.6, height: 2.2, image: img('phiz-chivery-tea-table'),
        title: 'At Mr. John Chivery\'s Tea-Table', subtitle: 'Little Dorrit, bk. 2, ch. 27',
        description: [
          'Arthur Clennam, a hardworking partner in a small engineering firm, put the firm\'s money into Merdle\'s ventures. When Merdle collapses he cries, "I have ruined Doyce!" (bk. 2, ch. 26), and soon he is a prisoner in the Marshalsea himself (bk. 2, ch. 26).',
          'His way out follows the same pattern as everyone else\'s: he is freed only after his partner Doyce, now prospering abroad, returns with Mr. Meagles to set his affairs right (bk. 2, ch. 34).',
          'Source: Dickens, Little Dorrit, bk. 2, chs. 26, 27, 34. ' + PHIZ,
        ],
      },
      {
        type: 'painting', wall: 'east', at: 3.5, width: 1.6, height: 2.2, image: img('g3-forgery'),
        title: 'Mr. Merdle\'s Complaint', subtitle: 'Little Dorrit, bk. 2, ch. 25',
        description: [
          'For much of the novel, society wonders what illness troubles the great Mr. Merdle. After his suicide the answer arrives: "the late Mr. Merdle\'s complaint had been, simply, Forgery and Robbery" (bk. 2, ch. 25).',
          'Credit built on status alone can stretch a long way, but when it fails the losses fall on people with no cushion of their own.',
          'Source: Dickens, Little Dorrit, bk. 2, ch. 25. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'north', at: 0, width: 3.7, height: 2.4, image: img('phiz-marshalsea-orphan'),
        title: 'The Marshalsea Becomes an Orphan', subtitle: 'Little Dorrit, bk. 1, ch. 36',
        description: [
          'After more than twenty years, William Dorrit leaves the Marshalsea, not because he paid his way out but because an unclaimed inheritance was traced to him.',
          'Dickens\'s irony is pointed. In his farewell reply to the other prisoners, Dorrit "exhorted them to follow his example," and the prisoners would gladly have done so "in so far as coming into a great property was concerned" (bk. 1, ch. 36). His "example" is the same kind of rescue that freed John Dickens in 1824.',
          'Source: Dickens, Little Dorrit, bk. 1, ch. 36. ' + PHIZ,
        ],
      },
      {
        type: 'case', x: 0, z: -3, rotation: 0, image: img('case-who-caught-them'),
        prop: 'scales',
        title: 'Who Caught Them?', subtitle: 'Same mistake, different cushion',
        description: [
          'David: Betsey\'s hidden £2,000 and recovered fortune. Recovers.',
          'Micawber: Betsey\'s capital to emigrate. Recovers, and becomes a magistrate.',
          'John Dickens: a £450 inheritance. Out in about fourteen weeks.',
          'William Dorrit: an inheritance, after more than twenty years.',
          'Arthur Clennam: Doyce and Meagles return to free him.',
          'Mr. Merdle: no one. Suicide.',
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
        text:
          passage(
            '• The price can look fair on paper, since everyone faces the same number.\n' +
            '• For David it is one cost among many, covered by a backer. For someone without a cushion it means ' +
            'borrowing, years of work, or a risky route.\n' +
            '• The price comes before you know whether it will pay off, so the buyer carries all the risk.',
          ),
      },
      {
        type: 'panel', wall: 'south', at: 3.8, width: 2.6, height: 2.2,
        title: 'Objections',
        text:
          passage(
            '"A fixed price is neutral." The price is equal, but its weight isn\'t.\n' +
            '"Plenty of people make it on their own." They do, but more slowly and at greater risk, like Traddles.\n' +
            '"Heep is guilty." Yes. Poverty doesn\'t excuse him; it narrows his routes and removes his safety net.\n' +
            '"Debtors\' prisons are gone." The Marshalsea is; arrest warrants over unpaid debts are not.',
          ),
      },
      {
        type: 'painting', wall: 'west', at: -4, image: img('g4-paid-in-full'),
        title: 'Paid the Full Student-Loan Bill', subtitle: 'Federal Reserve, 2025 data',
        description: [
          'Among borrowers required to make payments, 41 percent reported recent difficulty. Fewer than half of borrowers with incomes under $50,000 paid the full amount due last month, compared with 92 percent of those earning $100,000 or more.',
          '76 percent of borrowers who struggled to repay had an affordability problem. Like Micawber, they are not refusing to pay; they are short.',
          'Source: Board of Governors of the Federal Reserve System, Economic Well-Being of U.S. Households in 2025 (May 2026). ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'west', at: 3.5, image: img('g4-wisconsin-grant'),
        title: 'A $3,500-a-Year Backer', subtitle: 'Goldrick-Rab et al., 2016',
        description: [
          'A private program in Wisconsin offered an extra $3,500 grant each year to low-income students, chosen by lottery. About 21 percent of students offered the grant finished a bachelor\'s degree in four years, compared with about 16 percent of those who were not: 4.7 percentage points, or roughly 29 percent more.',
          'Like Betsey\'s support, the grant did not make students smarter or harder working. It bought them room to finish.',
          'Source: Goldrick-Rab et al., "Reducing Income Inequality in Educational Attainment," American Journal of Sociology 121.6 (2016). ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'east', at: -4, image: img('g4-400'),
        title: 'An Unexpected $400 Bill', subtitle: 'Federal Reserve, 2025 data',
        description: [
          '63 percent of U.S. adults said they would cover a $400 emergency with cash or its equivalent. 12 percent said they could not pay it by any means.',
          'This is the Micawber line: the point where a small shortfall becomes a crisis, because there is nothing and no one behind you.',
          'Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025. ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'east', at: 3.5, image: img('g4-utah'),
        title: 'The Debt-to-Jail Pipeline', subtitle: 'Does the debtors\' prison still exist?',
        description: [
          'Collection agencies file suits in small-claims courts, and over 95 percent end in default judgments. Debtors are summoned to answer questions about their assets; many miss the hearing because of work, childcare, illness or lack of notice; judges then issue warrants for contempt.',
          'In Utah, courts may issue bench warrants for debtors who fail to appear, with bail typically set at $250 to $500 and jailing for contempt of up to 30 days (Washington County data).',
          'Source: Bishop, "Do Debtors Prisons Still Exist?" (MGT 3900 lecture, 27 Oct. 2026). ' + GRAPHIC,
        ],
      },
      {
        type: 'painting', wall: 'north', at: 0, width: 3.5, height: 2.4, image: img('g4-savings'),
        title: 'Three Months of Emergency Savings', subtitle: 'Federal Reserve, 2025 data',
        description: [
          'In 2025, 55 percent of U.S. adults had three months of expenses set aside. By family income: 21 percent under $25,000; 39 percent at $25,000–$49,999; 55 percent at $50,000–$99,999; and 75 percent at $100,000 or more.',
          'Savings are a modern Betsey: they decide whether a setback is an inconvenience or a catastrophe.',
          'Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025. ' + GRAPHIC,
        ],
      },
      {
        type: 'case', x: 0, z: -3, rotation: 0, image: img('case-families-28'),
        prop: 'mortarboard',
        title: 'Families Become the Backer', subtitle: 'Federal Reserve, 2025 data',
        description: [
          '28 percent of adults with student loans owe money for a child\'s or grandchild\'s education.',
          'Some families become the backer by going into debt themselves. It is Dickens\'s pattern, updated: the mistake can be identical for anyone, and what it costs depends on who is standing behind you.',
          'Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025. ' + GRAPHIC,
        ],
      },
    ],
    decor: [{ type: 'bench', x: 0, z: 2 }],
  },
];
