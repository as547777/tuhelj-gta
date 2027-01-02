# Tuhelj GTA 🏡🚗

### 🎮 [▶ PLAY NOW](https://as547777.github.io/tuhelj-gta/)
### 📱 [⬇ ANDROID APK](https://github.com/as547777/tuhelj-gta/releases/download/android/Tuhelj.apk)

An open-world 3D game in the browser, set in the village of **Tuhelj** in Hrvatsko zagorje, Croatia, built from real OpenStreetMap data. It has driving, missions, police, firefighters, poker at the local pub, shops you can walk into, and multiplayer with friends.

> 🚧 Work in progress, new features are being added regularly.

## Play
- **Online:** [https://as547777.github.io/tuhelj-gta/](https://as547777.github.io/tuhelj-gta/)
- **On a computer:** double-click `docs/index.html` (Chrome or Edge).
- **On a phone:** open the online address; the game adapts to touch controls automatically.
- **Android app:** download [Tuhelj.apk](https://github.com/as547777/tuhelj-gta/releases/download/android/Tuhelj.apk), open it on the phone and allow installing from this source. The game is inside the app, so it also runs offline. Built automatically by GitHub Actions (`android/`, `.github/workflows/android.yml`) after every change to `docs/`.
- **iPhone:** open the online address in Safari → Share → *Add to Home Screen*.

Basic controls: **WASD** + mouse (third-person camera, **V** switches to first person), **E** to interact (talk, start a mission, enter a car or building, wardrobe), **mouse wheel** or **1–6** to switch weapons, left click to shoot, right click to aim, **M** map, **P** phone.

The story *Povratak u Tuhelj* has 7 chapters: follow the orange ★ on the map. Your flat Kod Ruže has a wardrobe, a bed that saves the game, and furniture you can buy. Put your own photos of Tuhelj in `photos/` and they play on the start screen and hang on the wall at home.

**Tractor:** `G` lowers and raises the plough, `B` hitches and unhitches the plough or the hay trailer (buttons on the phone). Ploughed fields pay by the metre.

**Start:** you begin on the village square without a house; the family house opposite the church is for sale (12 000 €). In the parish church a spiral stair leads up to the choir loft, and the Way of the Cross climbs from the church to the parish house.

**Helicopter:** `Space` up, `C` or `Ctrl` down, `E` lands and gets out (▲ ▼ on the phone). **Shop:** aim at a product and press `E` to put it in the basket, then pay at the till. Mouse and touch sensitivity are in the menu.

## Development
- The game code is in `src/`: each module is a separate `.js` file, and all modules are described in `PREDAJA.md`.
- Build for Netlify and GitHub Pages: `python3 build_netlify.py` → `dist/tuhelj-3d/` and `dist/tuhelj-3d.zip` (for Netlify) and `docs/` (for GitHub Pages).
- Quick test build: `python3 build.py test/index.html`. A `models/` folder is created next to the HTML.
- 3D models (GLB) are in `assets/`, and tools for converting new characters are in `tools/model_pipeline/`.
- Static web files (three.js, MQTT, PeerJS, icons, instructions) are in `web/`.

## Project structure
| folder | contents |
|---|---|
| `src/` | game modules (terrain, roads, buildings, cars, people, missions, interiors…) |
| `assets/` | characters (Rocketbox), animations, cars, tractor, weapons + `LICENSES/` |
| `tools/model_pipeline/` | FBX → GLB conversion, texture downscaling, mobile version |
| `web/` | static files shipped with the game |
| `docs/` | the built game (for GitHub Pages) |
| `data.json` | map data (OpenStreetMap; buildings in Tuhelj from the Croatian cadastre, `tools/katastar.py`, `tools/katastar_istok.py`) |

## Credits and licenses
- Buildings in the cadastral municipalities of Tuhelj, Črešnjevec and Sveti Križ: State Geodetic Administration of Croatia (DGU), cadastral data of 28 and 30 Dec 2026 and orthophotos 2022/23 and 2024, [Open Licence](https://data.gov.hr/otvorena-dozvola), modified; no endorsement implied
- Light, tone curve and shadow approach learned from [Projet Obélisque](https://github.com/guillim/projet-obelisque) (MIT, © 2026 Guillim and the Projet Obélisque contributors)
- Map: © OpenStreetMap contributors (ODbL); reference images: Mapillary (CC BY-SA 4.0)
- People and mocap animations: Microsoft Rocketbox (MIT), see `assets/LICENSES/Rocketbox_MIT_LICENSE.md`
- Terrain heights: Državna geodetska uprava, INSPIRE "Visine" (open licence)
- Boxing motion: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu (free for all uses; created with funding from NSF EIA-0196217)
- Real cars (CC BY 4.0, Sketchfab): Fiat Punto by Karol Miklas / Lionsharp Studios, Skoda Octavia by tonielpro520 (after Mihai Candrea), Audi A4 by Tomaso, Yugo Koral 45 by Tomislav Tomljenovic, Dacia Duster by razor24; simplified and recoloured, links in `assets/LICENSES/Sketchfab_CC-BY.txt`
- Other cars and weapons: Quaternius (CC0); tractor: Kenney Car Kit (CC0)
- three.js (MIT), MQTT.js (MIT), PeerJS (MIT), licenses in `web/`
- "Realistic soldier" character: Soldier.glb from the three.js examples (character and animations: Adobe Mixamo)

## Reporting a mistake

Press **J** (on a phone: the gear, then "Javi grešku"), touch the spot that is wrong, write what should be different and save the picture. The exact place is printed on it. The game itself sends nothing.

## Forklift

In the yard of the hardware store. Hold **G** to raise the forks and **B** to lower them (on a phone: Digni / Spusti). Push the lowered forks under a pallet, raise, carry it, stack it or put it in the yellow frame for 10 €.
