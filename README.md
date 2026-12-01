# What Trying Costs: A David Destroyers Digital Exhibit

A 3D walk-through museum that runs in the web browser, built with [Three.js](https://threejs.org/).

**Visit it:** https://tltunney.github.io/DavidDestroyersExhibit.V3/

**Thesis (short version):** Debt doesn't decide who succeeds. It decides what trying costs, how you have to pay,
and what failing takes from you. The full thesis hangs in the domed Rotunda, behind a full-length marble statue of David Copperfield.

```
       2. Ways to Pay           3. What Failure Takes
               \                       /
                \    ┌───────────┐    /
                 ╲──┤  ROTUNDA  ├──╱
                    │  statue   │
                    │ under dome│
                 ╱──┤           ├──╲
                /    └─────┬─────┘    \
               /           │           \
   1. The Price Up Front   │    4. Same Price, Different Weight
                         Lobby
```

Each gallery has an intro panel with its part of the thesis, framed exhibits on every wall and a display case.
Click any of them for the full text and sources. The museum pairs *David Copperfield* with *Little Dorrit* and
modern data on student debt and emergency savings:

| Room | What's in it |
| --- | --- |
| Lobby | The pitch, the team, Dickens's own family debt (1824), Phiz's *Little Dorrit Leaving the Marshalsea*, and double doors to the Rotunda that open with E, a click or a tap |
| Rotunda | The statue, the thesis as a diagram (click it for the full text), and cases holding a model of the Marshalsea, the Marshalsea key, a ledger ("Equal on Paper") and Micawber's sovereigns |
| 1. The Price Up Front | *I Make Myself Known to My Aunt*, *The Momentous Interview*, *My Aunt Astonishes Me*, Betsey's £1,000 premium, Dickens at twelve, the middle-income squeeze, and Betsey's fortune in a case |
| 2. Ways to Pay | Three ways to pay, *The Emigrants*, *Somebody Turns Up*, *Mr. Micawber Delivers Some Valedictory Remarks*, *Mr. Merdle a Borrower*, Traddles co-signs, and Merdle's top hat in a case |
| 3. What Failure Takes | *The Marshalsea Becomes an Orphan*, *Little Mother*, Micawber's arrest, Clennam in prison, Merdle's "complaint", Heep among *Two Interesting Penitents*, and a tipped balance: who caught them? |
| 4. Same Price, Different Weight | Federal Reserve 2025 data on savings, student-loan repayment and the $400 emergency; the Wisconsin grant experiment; a night in jail over debt in Utah; a graduation cap on a stack of bills |

The glass cases hold small objects modeled in code (`js/props.js`): choose one with `prop: 'ledger'` on a case
in `js/config.js` (also `key`, `sewing`, `coins`, `fortune`, `tophat`, `scales`, `mortarboard`, `marshalsea`). The case's photo
then shows only in the pop-up that opens when you click it.

Every fact, figure and quotation matches the team essay, "What Trying Costs: Dickens and the Price of Entry"
(final version, 30 Nov. 2026). Wall text is a line or two; clicking shows a few sentences and the sources.

Exhibit images are in `assets/images/`. To change a placard or chart's wording, edit `tools/graphics/make_graphics.py`
and run it (it needs Python with Playwright, and the Cardo and Crimson Text fonts); exhibit descriptions live in `js/config.js`.

## Running it

Browsers block JavaScript modules opened straight from a file (`file://`), so start a tiny local web server:

```bash
# from the project folder
python3 -m http.server 8000
```

Then open <http://localhost:8000>. (VS Code's **Live Server** extension also works.)

Three.js is included in `lib/three/`, so the museum works with no internet connection.

### Controls

| Key | Action |
| --- | --- |
| W A S D / arrow keys | Walk |
| Mouse | Look around |
| Shift | Walk faster |
| E or click | Open the exhibit you're looking at |
| 1–6 | Jump to a room (numbers match the minimap: 1 Lobby, 2 Rotunda, 3–6 Galleries 1–4) |
| M | Show or hide the minimap |
| N | Music on/off |
| Space | Jump (phones and tablets have a Jump button) |
| Esc | Pause |

**Phone or tablet:** tap **Enter on phone / tablet**. Use the left thumb stick to walk, drag anywhere else to look,
and tap an exhibit to open it. Buttons in the top-right corner toggle music and the map and open the menu.

**Music:** soft ambient music is generated live in the browser, so there are no audio files or licenses to worry about.
To play your own royalty-free track instead, set `music.file` in `js/config.js`.

## Adding your content

**Everything you need to change is in [`js/config.js`](js/config.js).** You shouldn't need to touch the other files.

- **Images**: put files in `assets/images/`, then add `image: 'assets/images/your-file.jpg'` to a painting.
  Set `width`/`height` to match the picture's shape (for example, a 3:2 photo could be `width: 3, height: 2`).
- **Text**: edit `title`, `subtitle`, and `description` (one string or a list of paragraphs). Add `link` for a "Learn more" link.
- **3D models**: put a `.glb` file in `assets/models/` and add `model: 'assets/models/thing.glb'` to a pedestal.
  Free models are available on [Sketchfab](https://sketchfab.com) (check the license) or you can export them from Blender.
- **New rooms**: copy a room block and give it new `x`, `z` values so it sits next to an existing room.
  Add a door on the shared wall, and the room on the other side gets the matching opening automatically.
- **Colors and floors**: `wallColor`, `floorColor`, `accent`, and `floor` (`concrete`, `wood`, `marble`, `tile`, `carpet`).
  `featureWall: 'north'` paints one wall in the room's accent color, `woodWall: 'north'` covers a wall in light wood slats,
  `ceiling: 'wood'` gives a wood-slat ceiling, and `skylight: true` adds a glowing ceiling skylight.
- **The statue**: the Rotunda centerpiece is `assets/models/copperfield.glb`, a full-length David in a frock coat
  holding a book and his top hat, shown 8 m tall (`scale` in the config). The body, clothes and hair are sculpted
  in code and the face is a 3D scan of a real head. To change the pose or costume, edit
  `tools/statue/make-statue.mjs`, run `cd tools/statue && npm install && node make-statue.mjs`, and check the
  result in `tools/statue/preview.html`.

Remember to cite your image sources in each exhibit's description.

## Admin mode (edit exhibits from inside the museum)

Open the menu (Esc, or ☰ on a phone) and choose **🔒 Admin mode**. In admin mode, clicking or tapping a
painting, wall panel, case or plinth opens an editor for its title, subtitle, text and photo. **Apply**
shows the change right away; **Publish** (red bar at the top) saves every change for all visitors.
GitHub Pages republishes the site in about a minute.

**First-time setup (once for the whole team):**

1. Sign in to GitHub as the repository's owner. In the museum, choose **Admin mode**: the setup box has
   a button that opens GitHub's new-token page. (By hand: your **profile picture → Settings →
   Developer settings** at the bottom of the left menu **→ Personal access tokens → Fine-grained tokens →
   Generate new token**. It's in your *account* settings; the repository's own Settings page has no
   Developer settings.)
2. **Repository access:** *Only select repositories* → this repository.
3. **Permissions → Repository permissions → Contents:** *Read and write*. Give it an expiration date
   after the class ends, then **Generate token** and copy it.
4. In the museum, choose **Admin mode**, paste the token, and choose a team password (10+ characters;
   a few random words work well).

The token is saved in `content/admin.json`, encrypted with the team password, so teammates only need
the password. Anyone with the password can change the exhibits. To change the password or swap the
token, use *Set up admin mode again* in the password box.

Edits are stored in `content/exhibits.json` (one entry per exhibit) and photos in `content/images/`.
They are laid over `js/config.js` when the museum loads, so they win over what config.js says.
Each exhibit's entry is named after where it hangs, e.g. `price/painting/north/0`.

## Always the newest version

`index.html` fetches `version.json` fresh and adds its number to every script it loads, so a browser
never runs an old cached copy. **Run `node tools/release.mjs` whenever the code changes** (it writes a new version number).
If the museum is updated while someone has it open, a banner offers them a reload.

## Publishing (GitHub Pages)

1. Push to GitHub.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`.
3. After a minute your museum will be live at `https://<username>.github.io/DavidDestroyersExhibit.V3/`.

## Project structure

```
index.html        page layout, start screen, exhibit pop-up; loads the newest code (version.json)
css/style.css     on-screen styling
js/config.js      ← museum content: rooms, exhibits, decor
js/app.js         starts everything and runs the frame loop
js/engine.js      renderer, scene, camera          js/world.js     walls, colliders, placing rooms
js/rooms.js       lobby, passage, galleries        js/rotunda.js   the domed hall
js/exhibits.js    paintings, panels, cases, statue js/furniture.js desk, clock, plants, rugs...
js/art.js         drawn signs, posters, labels     js/textures.js  wood, marble, plaster, fabric
js/materials.js   shared materials                 js/ao.js        baked soft shadows
js/reflections.js room reflections                 js/batching.js  merges meshes for speed
js/player.js      walking, jumping, collisions     js/ui.js        menus, HUD, keyboard, touch
js/music.js       ambient music                    js/admin.js     admin mode (edit and publish)
js/props.js       small models in the display cases js/doors.js     the doors that open
content/          text and photos saved from admin mode
assets/           the statue model and photo textures
tools/            release.mjs (run before publishing code) and the statue builder
lib/three/        Three.js library (MIT license)
```

## Credits

- Statue face: "Infinite, 3D Head Scan" by Lee Perry-Smith (www.triplegangers.com / www.ir-ltd.net),
  licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), from the three.js examples.
- Wood floor textures and the Three.js library: three.js authors (MIT license).
- *Little Dorrit* illustrations: Hablot K. Browne ("Phiz"), 1855–57, public domain; scanned from the Everyman's
  Library edition (Alfred A. Knopf, 1992) via the Internet Archive.
- *David Copperfield* illustrations: after Hablot K. Browne ("Phiz"), 1849–50, wood engravings by J. W. Orr
  (New York), public domain; from Project Gutenberg's illustrated *David Copperfield* (eBook #766).
- Placards and charts: the David Destroyers. Data from the Federal Reserve Board's *Economic Well-Being of U.S.
  Households in 2025*, Goldrick-Rab et al. (2016) and Houle (2014); quotations from *David Copperfield*,
  *Little Dorrit* and Forster's *Life of Charles Dickens*. Full sources are listed in each exhibit's text.
