# Tuhelj Open World — izvorni kod (predaja za novi razgovor)

Web igra u three.js r159 (bez bundlera). Svi moduli iz `src/` spajaju se u JEDAN HTML.

## Gradnja
- Claude/pregledniča verzija: `python3 build.py izlaz.html`
- Netlify verzija + zip: `python3 build_netlify.py` → `dist/tuhelj-3d.zip` (povući u Netlify)
- Provjera sintakse: izvući glavni `<script>` i `node --check`.
- Test snimke (headless Chromium/Playwright): `shot.py` (primjer).

## Moduli (src/)
01_util (matematika, GB geometrija, ChunkSet) · 02_textures (proceduralne teksture) · 03_terrain · 04_roads (ceste, `nearestRoad`)
05_buildings (BLD, BHASH kolizije) · 06_landmarks + 06a_facade + 06b_church + 06c_fire_cafe + 06d_pub (brtija + poker stol) + 06e_apartment (Kod Ruže)
07_veg · 08_props · 09_sky (dan/noć `setTimeOfDay`) · 09b_post (SSAO, ACES, FXAA) · 10_player (kontrole, mobitel dodir) · 11_ui (karte, izbornik)
12_main (glavna petlja) · 13_cars (vožnja, kokpit, formula, T-Roc, kamion) · 14_net (multiplayer: claude room / MQTT / PeerJS, avatari `makeAvatar`)
15_combat (zdravlje, piće, šank) · 16_poker (multiplayer Texas Hold'em) · 17_people (NPC-i, putnici u autu, igralište)
18_weapons (puška, SMG, snajper, bazuka) · 19_life (Kenka/Jovo, Valentina, mještani, požari, vodeni top)
20_gta (novac, misije, policija, hitna, promet, helikopter) · 21_gta2 (zdravlje NPC-a, trgovina iznutra, bicikli, mini-karta)
22_open (HUD, stamina, inventar, mobitel P, spremanje, kiša, zvuk, policijska AI, F3) · 23_humans (realistični ljudi) · 24_models (paketi modela, auti, traktor, puške)

## 3D modeli (23_humans.js + 24_models.js)
- Modeli su u `assets/` (GLB, meshopt komprimirani). `build.py` ih pakira u `models/*.js` (TUHELJ_PACK(...)) pokraj izlaznog HTML-a — radi na Netlifyju i dvoklikom (file://). Bez mape `models/` igra radi s jednostavnim likovima i autima.
- `assets/people/` 19 Microsoft Rocketbox likova (MIT), `assets/anims/anim_m.glb`, `anim_f.glb` Rocketbox mocap (idle, look, walk, stroll, run, drunkwalk, drunk, sitchair, sittable, drink, wave, talk, phone, dance).
- `assets/vehicles/` Quaternius Realistic Car Pack (CC0): NormalCar1 (sedan), NormalCar2 (hatch), SUV (suv, troc), SportsCar (sport, banda), SportsCar2 (sport2), Taxi, Cop (policija, prebojana plavo-bijelo) + Kenney `tractor.glb` (CC0).
- `assets/weapons/` Quaternius Animated FPS Guns (CC0): Rifle (Puška), P90 (SMG), SniperRifle (Snajper); Shotgun i Pistol spremni za nova oružja. Bazuka je i dalje proceduralna.
- `23_humans.js`: `humansTick` daje najbližima (26 na računalu / 12 na mobitelu, do 105/70 m) pravi model; ostali ostaju proceduralni. Uloge: `RB_ROLE` (ime → lik), izgled igrača `SKINS` (mobitel → Postavke → Izgled lika), `OW.realPeople` prekidač u postavkama. Sjedenje: `A.seatT` + `A.pose` ('sit' → sittable, inače sitchair).
- `24_models.js`: `loadModelPack`, `makeQCar` (isti oblik objekta kao `makeCarGroup`, + `roofY`, `seatY`), `appendQCarStatic` (parkirani auti spojeni u velike meshe), `makeTractor`/`placeTractors` (4 traktora, uvijek isti broj zbog multiplayer indeksa DRIVE), `upgradeGuns` (`GUNFIT` pomaci).
- Novi likovi: `tools/model_pipeline/` (dl_rb.py → prep_tex.py → conv.py u headless Chromiumu → repack_glb.py → `npx gltf-transform optimize --compress meshopt --texture-compress false`). Auti: NE koristiti `optimize` (palette briše imena materijala) nego `weld` + `meshopt`.

## Ulazak u zgrade (25_interiors.js)
- Prostorije su odvojene sobe daleko izvan karte (x ≈ -1450…-1270, z = -1450, y = 260), kao interijeri u GTA-u: tipka E / gumb na mobitelu teleportira unutra i natrag.
- Vrata su na stvarnim zgradama s OSM karte: `LANDMARKS.shopDoors` (Trgovina PZ Tuhelj, Strahinjčica — 06_landmarks centreBuilding), `LANDMARKS.fireDoor` (06c, vatrogasni dom), `LANDMARKS.townhallDoor` (06_landmarks townhall). Ispred vrata je zeleni krug.
- `INTS` = popis prostorija {door, room, spawn, spots[{x,z,r,t,fn}], build}; `intUse()` (E), `intPrompt()` (tekst na ekranu i gumbu), `INT_PEOPLE` (osoblje dobiva realistične likove). Stara trgovina PZ (SHOPIN iz 21_gta2) je prva u popisu.
- Strahinjčica: police, hladnjaci, pekarnica, voće i povrće, blagajna (isti izbornik kupnje). DVD: ormarići s opremom, kacige, cijevi, pehari, stol; "Obuci vatrogasnu opremu" mijenja izgled lika. Općina: šalter (ako te traži policija — plati kaznu 50 €), čekaonica, oglasna ploča, zastave HR i EU.
- Spremanje igre unutra sprema položaj ispred vrata.

## Likovi — dorade
- Kenka: `Kenka_Mandura` (Gardener_Male_01 s plavom radnom odjećom, `tools/model_pipeline/recolor_mandura.py`).
- Biciklisti (igrač, drugi igrači, Šemso) su realistični: `bikePose()` u 23_humans.js poza nogu/ruku po fazi pedala (`A.bikePh`).
- Igrač bez odabranog izgleda automatski dobije realističnog lika (po imenu); `OW.skinSet` pamti ručni odabir.
- Animacije: histereza + minimalno 0,4 s po animaciji (nema trzanja), nema T-poze pri pojavljivanju, likovi izvan kadra se ne animiraju; `humansTick` se zove zadnji u petlji (poker više ne prikazuje dvostruka tijela).
- Mobitel: `assets/people_m` (pojednostavljeni likovi ~4,9k trokuta, teksture 256 px, bez normal mapa, 3,5 MB), najviše 10 realističnih do 60 m, sjene samo do 12 m, rjeđe animacije.

## GTA nadogradnja (listopad 2026)
- **26_tps.js — treće lice**: kamera iza desnog ramena (V mijenja treće/prvo lice), sudari kamere sa zidovima (niske ograde se ignoriraju), igračev lik (`ME_AV`) je vidljiv i drži oružje u rukama. `holdGun(A,wi,dir,gun)` postavlja pušku na rame / pištolj u ispružene ruke preko IK-a ruku (`armIK`, kosti Bip01_*), isti kod koriste policajci i Vukovi. Snajper s nišanom prelazi u prvo lice.
- **18_weapons.js — oružje**: dodani Pištolj (4) i Sačmarica (5, 9 sačmi); indeksi 0-3 nepromijenjeni zbog multiplayera. Kotačić miša / 1-6 / GTA traka oružja (`showWeaponWheel`). `ARMORY` = posjedovana oružja (pištolj, puška, SMG od početka; sačmarica, snajper, bazuka kroz priču, `armUnlock`). Prave rakete (`rocketMesh`: tijelo, krilca, plamen, gust trag dima), eksplozije s vatrenom kuglom, svjetlom, udarnim valom, krhotinama i opeklinom na tlu. Meci i rakete oštećuju aute (`damageVehicle`) — auto gori pa eksplodira i ostaje crna olupina (`WRECKS`). Jedno dijeljeno svjetlo `FX.light` (dodavanje svjetala bi rekompajliralo sve shadere).
- **27_law.js — policija i hitna koje se vide**: svaki policijski auto vozi dvojicu policajaca (Police_Male_01). U potjeri auto stane, policajci izađu i trče za tobom: 1 zvjezdica → uhićenje, od 2 → pucaju (pogodak ovisi o udaljenosti i brzini). Pobjegneš li autom, vrate se u auto. Hitna dovozi dva bolničara koji kleknu kraj žrtve, rade masažu srca s kutijom prve pomoći i ožive je. Graf cesta + A* (`roadRoute`, `routeTo`): policija, banda i hitna voze po cestama. Crni Vukovi pješice (`spawnThug`) za misije.
- **28_home.js — stan Kod Ruže**: ormar (odjeća na tvom liku, kamera s prednje strane), krevet (spavanje do jutra/popodne/večeri, sprema igru), tuš (trijeznost), Zagorje TV (vijesti prate priču), „Uredi stan” — namještaj koji ostaje (localStorage `tuhelj_decor`). `gMenu()` je opći izbornik.
- **29_story.js — priča „Povratak u Tuhelj”**: 7 poglavlja (★ na karti i iznad lika), `STORY.ch` u localStorage `tuhelj_story`. Sporedne misije (!) ostaju. Filmske trake tijekom razgovora, putnik Kenka vidljiv u autu, natuknica sljedećeg poglavlja u HUD-u.
- **30_look.js + build.py — početni ekran**: GTA naslov, filmski kadrovi sela, savjeti, napredak po poglavljima, „Nova igra”. **Tvoje slike**: stavi .jpg/.png/.webp u mapu `photos/` — vrte se na početnom ekranu, a prva visi uokvirena u stanu.
- **Ceste** (`gradeRoads` u 04_roads.js): uzdužni profil se izgladi i ograniči nagib, teren se usiječe/nasipa, ceste su ravne poprijeko; `ROADMASK` sprječava da placevi kuća iskrive cestu.
- **09b_post.js**: bloom (sunce, eksplozije, svjetla noću) i GTA V gradiranje boja (mirnija zelena, topla svjetla, hladne sjene).
- Popravak: igra otvorena u skrivenoj kartici imala je crni ekran (aspect NaN) — sad se samo popravi.
- `build.py` čita/piše UTF-8 (radi na Windowsima bez `PYTHONUTF8`), `--dev` dodaje 99_dev.js (`?dev` u adresi: `devStart()`, `CAM()`, `SNAP()`).

## Tuhelj po fotografijama (31_photo.js, 32_voices.js)
- Igračev dom = OSM „Obiteljska kuća Slaviček” (-457,-148), nasuprot crkve. `photoTerrain` spušta dolinu (kuća je bila 28 m previsoko na brdu), `photoLand` pretvara oranice u livadu između kuće i crkve, šljunčani put (`r.gravel`, `TEX.gravel`). Kuća po fotografijama: žuta žbuka, crvene trake, zabat s trokutastim prozorom, nadstrešnica, polukružni balkon s drvenom ogradom, natkrivena terasa; susjedna niska zgrada s crijepom, stup s košem i vinovom lozom, kante, astre, vrbe. Unutrašnjost `kuca` (ormar, krevet, tuš, TV, namještaj); početak i buđenje ispred kuće.
- Popravak: sobe interijera bile su izvan granica karte (igrača je vraćalo) i neke ispod terena — sad `groundAt` unutra koristi pod sobe, a kamera ostaje u sobi (`INT_BOX`).
- `gradeRoads` više ne nasipa dolinu prema brdu. Niža (pokošena) trava, plavije nebo s cirusima i tragovima aviona.
- Titlovi teku sami (E preskače), priča kreće kad priđeš ★, ljudi pozdravljaju i reagiraju (oblačići, govor ako preglednik ima hrvatski glas), policajci viču, vozači i suvozači u autima (prozirna stakla), smrt „UMRO SI” → buđenje doma, mirnija policija.

## Dorade (listopad 2026, 3. krug)
- Hodanje/trčanje: root motion uklonjen iz Rocketbox ciklusa (`REAL.spd` = brzina koraka), IK stopala, čučanj/šuljanje (C), poza pri skoku, bliža kamera.
- Glasovi: nema robotskog TTS-a ni oblačića; sve `bubble()` rečenice su titlovi dolje, a snimke iz `voices/` (vidi voices/PROCITAJ.txt) se puštaju same.
- Minimapa dolje lijevo na računalu, GTA kotačić oružja (kotačić miša / Tab), kamera s haube u autu, prilagodba oka u zgradama.
- Dvorište obiteljske kuće: samo popločano (izmišljena pomoćna zgrada i garaža maknute, bez parkiranih auta), bijela vrata, vidljiva ograda balkona.
- Svjetlo: jače raspršeno (hemi) svjetlo pa sjene nisu crne; bez sivo-crnih krovova i plavih zidova; trgovina = ULTRA.

## Otvoreno
- vatrogasni kamion i hitna su još proceduralni (nema dobrog besplatnog realističnog modela); bazuka proceduralna
- puške u rukama igrača s realističnim izgledom (vezati na kost Bip01_R_Hand)
- boje fasada iz Mapillary fotografija; bolja stabla
- skretanje prometa/policije na raskrižjima (graf cesta)
- unutrašnjost DVD-a i škole

## Runda: centar po Street Viewu (listopad 2026)
- kuća uz crkvu maknuta → asfaltno parkiralište s linijama (PHOTO.churchPark, 33_centre.js)
- oko crkve crveni popločani trg (paveArea + paverTex 'red'), kameni rubnjak
- autobusna stanica na strani brtije, ispred šljunčanog parkirališta istočno od arkade
- dvorište brtije: bijeli zid s crvenim crijepom i kapijom uz cestu, betonsko dvorište, crna mrežasta ograda,
  apartman Kod Ruže premješten u dvorište (bijel, drveni balkon na zabatu), drva, sivo-bijeli T-Roc, putokaz Desinić/Zagreb
- Ultra: vijenci, gornji prozori, viša kuća straga, žuti Ožujsko suncobrani
- živice više nisu crne (tekstura je sad samo svjetlina), NOHEDGE zone drže stanicu/parkirališta/dvorište čistima
- SVI parkirani auti se mogu voziti (wakeParked: statični model se zamijeni pravim autom kad priđeš),
  auti iz prometa i zaustavljena policija/hitna se mogu oteti (carjack)
- kotač oružja: nove detaljne ikone (WDRAW) — Glock, MP5, pumparica, M4, snajper s optikom, RPG-7
- učitavanje radi i u pozadinskoj kartici (yieldFrame s timeoutom)

## Runda: potok, škola, HUD, radio, rasvjeta (listopad 2026)
- Pristavčica (34_creek.js): točno po igračevoj liniji — preko livade, ispod mosta s plavom ogradom kod stanice/workout parka,
  između kuće i duge štale, pa dalje u Horvatsku. Vlastito fino korito (ravno → kosina → voda → kosina → ravno),
  getHeight() prati korito, grubi teren se ispod reže maskom (CREEK.tex), trava se ne crta u koritu, voda teče (animirana normal mapa).
  Mostovi: betonska ploča, krila, plava ograda na svakom prijelazu ceste.
- obiteljska kuća: primaknuta putu (photoMoveHouse), jedan krov u istoj razini, deblji zaobljeni balkon; ispred sivi Golf V i crni Passat
- brtija (cafeFit): zabat na pločniku ceste od sjevera, pročelje uz glavnu cestu; zid/kapija u ravnini zabata; aneks sa staklenom terasom i nadstrešnicom
- trg sa stupom asfaltiran + kamena gredica s cvijećem; parkiralište kod crkve samo na parceli kuće, ne preko popločenja
- škola (38_school.js): stara zgrada uz cestu, bijela krila s crvenim krovovima, sportska dvorana, igralište s mrežama i tribinom;
  parkiralište i vrtić na NIŽOJ razini (schoolTerrain), helikopter na parkiralištu
- GTA HUD (35_hud.js): radar dolje lijevo + zelena/plava traka, novac gore desno, velike zvjezdice samo kad te traže; maknuti Požar, lokacija, tipke, autorska prava u igri
- rasvjeta (36_lights.js): lampe svijetle noću, točkasta svjetla oko kamere, farovi na autu
- radio (37_radio.js): sintetizirane stanice (Radio Kaj, Hit FM Tuhelj, Noćna vožnja, Lounge Krapina), R ili kotačić u autu
- kamera auta bliže (4.7 m), parkirani auti nikad na kolniku

## Runda: dotjerivanje centra (listopad 2026, 2)
- kocke na stupu s košem → jedan stup bršljana (lathe)
- obiteljska kuća paralelna s putem, pročelje ~7 m od puta; drvena garaža desno (PHOTO.garage)
- brtija: zabat paralelan s cestom od sjevera (veća težina WN u cafeFit), zid dvorišta ide uz pločnik (onWall), apartman uz zid
- trg: paveArea sada triangulira obris (ravni rubovi), asfalt do cesta; crvena kuća s bijelim balkonom iza stupa (st 'salmonPlaza')
- potok zaobilazi oranice (kazna u DP), bez kukuruza u koritu, drvored uz potok kroz polja (creekRiparian)
- škola: dvorana okrenuta (zabat s bijelim pločama prema prilaznoj cesti), tribina uz staru zgradu, narančasti stubišni blok

## Runda: mobitel + škola oko igrališta (listopad 2026, 3)
- mobitel (39_mobile.js): automatska kvaliteta (1, slabiji uređaji 0), manje AO uzoraka, 3 točkasta svjetla, HUD za palčeve
  (radar gore desno + trake, novac i zvjezdice gore lijevo), gumb 📻 za radio u autu, zvuk se otključava na dodir (iOS),
  roundRect polyfill za stariji Safari. Provjereno u emulaciji Android Chrome (pejzaž): učitava, HUD, ulazak u auto, radio.
- VAŽNO: shader stringovi u Python editima — koristiti chr(92)+'n', nikad pravi prijelom reda (srušilo bi cijelu skriptu)
- škola: stara zgrada uz zapadnu stranu igrališta, krila na sjeveru, dvorana na istoku — sve oko igrališta
- brtija: pročelje i arkada uz glavnu cestu (cafeFit težine), zid dvorišta sam prati sporednu cestu
- krošnje: blago "svjetlo kroz lišće" (TREEFILL), noću slabi; garaža = otvorena drvena nadstrešnica
- zid dvorišta brtije: stražnji zid brtije produžen ravno do pločnika (PUBYARD.corner), pa zid uz cestu — čisti pravi kut
- drveće: daleke krošnje imaju deblo (nema lebdećih lopti); stabla čija krošnja ulazi u zgradu/garažu se uklanjaju (bigHit)

## Runda: brtija po "38 Tuhelj", ulaz na E, kokpit (listopad 2026, 4)
- vrata zgrada opet na E (doorWalkTick isključen, intPrompt pokazuje "uđi — ime")
- V u autu = pogled iznutra (buildCockpit: volan, ruke, ploča, stupovi, retrovizor) umjesto haube
- most/potok ~12 m dalje od stanice, između "bijele kuće s balkonom" (OSM barn -231,-120) i duge kuće (-239,-100)
- brtija: zabat paralelan sa sporednom cestom na pločniku (cafeFit: WN×3, WS×1.5), zid u ravnini zabata;
  ispred kuće arkada (pubFrontArcade) koja seže do pločnika glavne ceste i prati zavoj
- krošnje svjetlije (TREEFILL 0.36)

## Runda: brtija iz Mapillary 296128785453428 / 924510798093512 (listopad 2026, 5)
- brtija fiksno: rect [-241.35,-54.7,π/2] — duga strana uz cestu sa sjevera, S zabat na raskrižje, aneks s lukovima produžen na istok (local z do -15.6)
- dvorište sjeverno od kuće (photoPubYard, okvir kafića), zid na pločniku, kapija, plava vrtna vrata, apartman [-233.2,-73.2] balkonom na zapad
- kodRuzeRow: duga niska zgrada "Kod Ruže" iza stanice
- parking kod crkve: travnjak između popločenja crkve i Ultre, ulaz s crkvene ceste (traka + kocke + ograda + lampe)

## Runda: mobitel memorija, početni ekran, traktor (listopad 2026, 6)
- iOS Safari "problem se ponovio" = OOM. Mjereno u emulaciji: JS heap 670 MB → 226 MB:
  GB.geometry() oslobađa JS nizove; na touch uređajima ChunkSet meshevi oslobađaju CPU kopiju nakon uploada (onUpload);
  parkirani auti na touchu samo do 340 m od centra (spojeni mesh auta bio je 1,5 M vrhova), na desktopu prorijeđeni dalje od 650 m;
  ground albedo 2048 na touchu, creek maska 1 m/px, iOS kvaliteta 0 (bez posta, PR 1.0)
- početni ekran (42_title.js): stripovski paneli iz photos/, veliki logo, učitavanje, "pritisni tipku", izbornik (priča, kontrole, nova igra, kvaliteta, ime)
- traktor: seatY 0.72, sjedalo i volan u liniji vozača

## Runda: vozila, sudari, noć, dućan, pucanje (listopad 2026, 7)
- 43_vehicles.js: policija = realistična limuzina + livreja POLICIJA + rotirka; hitna = visoki kombi (HITNA POMOĆ 194, kockice);
  vatrogasci = kamion s kabinom za posadu, roletama, ljestvama; helikopter EC135 stil. makeCarGroup('police') / ('van','#f7f7f7') vraćaju nove.
- sudari: vehicleCollide gura i od prometa/policije/hitne (aiCars), carBump: zvuk, promet stane, policija = zvjezdica
- noć: exposure ×(1+0.6·noć), hemi ≥0.3+0.3·noć vani, unutra 1.05 + toplo svjetlo koje prati igrača (NL.room); lampe po svim seoskim cestama (villageLamps)
- dućan (44_shop.js): police s pakiranjima iz atlasa (mlijeko, kruh, kava...), 15 artikala, svaka polica je mjesto za kupnju (E)
- pucanje: krv prema smjeru metka, lokva krvi, pad unazad od pogotka (knock), puška u ramenu u visini oka
- DVD: stepenica ispred ulaza → asfaltna rampa; živice svjetlije; daleke krošnje grudaste (5 blobova)

## Runda: policija, hitna, bijeg ljudi, vatra (listopad 2026, 8)
- policija: 1 auto (1-2★), 2 (3-4★), 3 (5★); dolaze tek nakon 14 s (6 s kod 3★+) s 260 m, jedan po jedan svakih 10 s;
  dok te ne vide samo pretražuju zadnje mjesto (INVESTIGATE → SEARCH); pucaju tek kod 2★ i ako si naoružan (ili 3★+), rjeđe i slabije
- hitna: najviše jedna, dolazi nakon 18-30 s s 240 m
- AI auti se razmiču jedni od drugih i od parkiranih (aiSeparate), promet koči iza drugih
- ljudi: pogođeni i oni u 35 m oko pucnjave bježe trčeći (fleeFrom/fleeStep, spdOv=5.6), nakon bijega se vrate kad su daleko
- vatra (45_fire.js): 70 plamenih čestica, stup crnog dima, iskre, treperavo svjetlo (desktop), čađavi krov

## Runda: pištolj, pločnik, panika, zvuk (listopad 2026, 9)
- pištolj: lijeva ruka obuhvaća dršku (kvaternion desne ruke zrcaljen oko cijevi), ruke ispružene u visini prsa
- pločnici: SWHASH + sidewalkAt() — groundAt uzima visinu pločnika (više se ne propada u nj)
- panika samo na stvarni pucanj (ne na nišanjenje); dealer = Female_Adult_17; sirena tiša, trokutasti zavijajući ton
- laneFlares: šljunčani putovi se na spoju s cestom zaobljeno šire; borovi svjetliji (needleMat ×1.7)
- početni ekran: glazba (Noćna vožnja) od prve tipke/dodira + zvukovi izbornika (uiSnd)

## Runda: početak, brtija, izbornik (listopad 2026, 10)
- stara kartica "Povratak u Zagorje" više ne bljesne: CSS u build.py skriva .card odmah, crni ekran s logom dok 42_title ne preuzme (#start.ttready)
- brtija: zid s drvenom oplatom (lamperijom), krem žbukom i uokvirenim slikama Tuhlja (muralTex); 14 stolova do kraja duge prostorije
- izbornik pauze (46_menu.js): GTA stil — TUHELJ, sat, novac, kartice IGRA/KARTA/POSTAVKE/KONTROLE; postavke: doba dana (0–24), grafika, glasnoća, letenje
- brtija: VRAĆEN izvorni zid s velikim bijelim krugovima (bio je po igračevim slikama — ne mijenjati!); stolovi do kraja ostaju; stup na spoju kuće i duge prostorije zatvara procijep
- ljudi koji hodaju guraju se iz zidova (BHASH.collide samo dok se kreću); policajci ne bježe; policija pucanje rjeđe (cd 2.6–4.2 s), pHit 0.15, najviše 2 auta
- PERFORMANSE: grudaste daleke krošnje (5 blobova detail 1 = 410 tri × ~100k stabala) dizale su kadar na 14,8 M trokuta → 3 bloba detail 0 + deblo s 4 strane; udio dalekih stabala 0.55/0.75/0.85 (mobitel 0.35/0.5/0.6). Mjereno: 47 ms → ~18 ms po kadru u testnom pregledniku.
- brtija: maknuto platno projektora (PUB QUIZ) i stolić s laptopom
- putokazi se nikad ne postavljaju u zgradu: sgInside() ih premjesti na rub ceste (plavi putokaz je bio u brtiji)

## Mobitel (iPhone početni zaslon)
- HUD poštuje safe-area (notch, zaobljeni rubovi): radar, novac, joystick, gumbi, kartica misije kompaktno lijevo.
- Animacija likova blizu kamere svaki frame na dodiru (nema trzanja pri hodu).
- Hardverski antialiasing (MSAA) umjesto post-obrade na mobitelu: glatki rubovi i brže.


## Naslovni zaslon čeka sve modele
- SPREMNO tek kad su učitani ljudi, animacije, auti i oružje (najviše 45 s), plus zagrijavanje shadera; traka ide do 85 % za svijet, ostatak za modele.
- Prvi gumb NOVA PRIČA ▶ žut i pulsira, s uputom 'Dodirni za početak'.


## Učitavanje na klik, glatko okretanje, policija, radio
- Naslovni zaslon odmah pokazuje izbornik; svijet se gradi tek na NOVA PRIČA (mainGo u 12_main.js; ?dev učitava odmah). Kad je sve spremno: 'DODIRNI ZA POČETAK'.
- 47_perf.js: sitni dijelovi (polumjer < 0.6 m) ne bacaju sjenu, sitni (< 0.3 m) daleko od kamere se ne crtaju (layer 1); sjene se crtaju svaki kadar (prije svaki drugi: kadrovi 16/25 ms naizmjence).
- Policijski natpisi i rotacija postavljeni raycastom na pravu karoseriju.
- Radio: zadana stanica Lounge Krapina; nova Zagorje Country.


## Ekrani smrti i uhićenja, policija izlazi iz auta
- 48_wasted.js: UBIJEN / UHIĆEN + pravi uzrok (policija, Crni Vukovi, eksplozija, pad, igrač), 'MISIJA NIJE USPJELA' kao red ispod (bez bannera preko). Uhićenje: 4 s ekran pa postaja.
- 27_law.js: auto staje i policajci izlaze i kad stignu na mjesto prijave (ISTRAGA/TRAŽE TE), pješke pretražuju okolicu; ako te vide → potjera. Nenaoružanom prilaze i uhite ga.
- Kill feed samo za ubojstva od drugih igrača.


## Glazba naslova i glatko brzo okretanje
- Naslovni zaslon svira Lounge Krapina; na NOVA PRIČA se utiša (TTM.stop).
- Kamera iz trećeg lica: dok se pogled brzo okreće ostaje na najkraćoj udaljenosti i polako se vraća (nema pumpanja uz zidove).
- Miš: sirovi unos (unadjustedMovement) i ignoriranje Chromeovih lažnih skokova (>400 px).
- Rezolucija se mijenja tek nakon duljeg pada/rasta brzine i najviše jednom u 12 s.


## Nišan na iPhoneu, misije s oznakama, likovi šetaju
- 12_main.js VW()/VH(): veličina platna iz #view (iPhone početni zaslon javlja staru veličinu) + 47_perf.js pfFit svakih 400 ms: slika uvijek preko cijelog zaslona, sredina točno ispod nišana.
- 50_missions.js: missionWhere() daje cilj i koracima bez mjesta (požar, kamion, auto, Vukovi, općina…); požar bez misije također označen. Duže misije: Gori u selu!, Dostava za Putnika (+ sir s Pristave), Taksi za Martina (čekanje mise, pa doma), Banda Crni Vukovi.
- 49_routines.js: A* po mreži 0.5 m oko BHASH zidova; Kenka i Jovo povremeno izlaze (trgovina, trg, crkva, općina, terasa), Lidija poslužuje po brtiji, Prgac i Tuljulju šetaju zajedno.


## Mobitel: karta, ⚙, krug oružja, nišanjenje palcem
- 51_touch2.js: karta na dodiru s MAP.scale 0.4 (Safari ima budžet memorije za canvas; karta je bila prazna), provjera i ponovna izrada ako je prazna; crveni ✕ na velikoj karti; HUD skriven ispod karte.
- Gornja traka maknuta: ⚙ (Karta, Let, Kamera, Cijeli zaslon, Izbornik), dodir radara otvara kartu, 📱 lijevo, okrugli gumb oružja lijevo od skoka otvara krug za izbor (dodir ili klizanje).
- Gumb za pucanje: drži i kliži palcem — pogled/nišan prati palac.
- 02_textures.js: ?cvlog bilježi veličine canvasa (dev).


## Karta rano na mobitelu, jedna puška, meci na gumbu
- 51_touch2.js: na dodiru karta se crta odmah nakon cesta (buildRoads omot) dok Safari još ima budžeta za canvas; nazivi se crtaju uživo na veliku kartu (bez druge pune slike).
- SMG maknut s igrača (owned/selectWeapon) — ostaje Puška; NPC-ovi i dalje imaju SMG.
- Na mobitelu nema natpisa #ammo; meci su na okruglom gumbu oružja.


## Gumb oružja bez treperenja
- 51_touch2.js: premješteni gumb dobiva id #twpn (stari kod upisuje naziv u #tgun pa je natpis skakao); jedan crtač: ikona + broj metaka, mijenja se samo broj.


## Šake i rezervirana karta
- 52_fists.js: bez oružja lijevi klik / ✊ gumb = udarac (lijeva-desna), udarac u prazno ili u osobu ispred (1.7 m, 22 štete, odbacivanje, 'Au!'), zvuk, poza ruku preko animacije; ponekad zvijezda traženosti.
- 51_touch2.js: platno karte za mobitel rezervira se odmah pri otvaranju stranice (MAP.reserve), prije nego ostalo potroši Safarijev budžet.


## Faza 1: zvuk, šake, novac
- 53_sound.js: motor s 5 brzina (okretaji, 3 sloja + usis, filtar se otvara pri gasu; traktor sporije), škripa guma (bočno, kočenje, ručna); zvona u 7/12/19 h (glasnija kraj crkve), psi, kokoši, traktor u daljini, cvrčci noću.
- 52_fists.js: gard (šake kod lica), zamah unatrag, udarac s okretom tijela; kutovi izmjereni na Rocketbox kosturu; FPZ čuva pozu iz animacije da se zakreti ne zbrajaju.
- 54_cash.js: tko padne ispusti novac (mještani 5–50, policija 25–85, Vukovi 40–150), pokupi se prolaskom, nestane za 60 s.


## Faza 2: meci i lovački pult
- 55_guns.js: zaliha metaka po oružju (localStorage tuhelj_ammo; početno pištolj 60, puška 120…), punjenje uzima iz zalihe (15_combat.js ammoTake), prazno → poruka. U trgovini na dnu 'LOVAČKI PULT': oružje koje nemaš i kutije metaka. Gumb oružja: spremnik / zaliha.


## Faza 3: lik napreduje, park za vježbanje
- 56_stats.js: KONDICIJA (brži sprint, 10_player statRun), SNAGA (jači udarac), GAĐANJE (manje rasipanje), VOŽNJA (jače ubrzanje); rastu sprintom, udarcima, pogocima, brzom vožnjom; spremaju se (tuhelj_stats); prikaz u izborniku (IGRA).
- Park kraj stanice (31_photo.js izvozi GYM): E kod sprave = serija od 10 (zgibovi/propadanja → snaga, step/trbušnjaci → kondicija), +3, odmor 20 s, posebna kamera sa strane.


## Faza 4: auti, nekretnine, garaža
- 57_property.js: mobitel → Autokuća (7 auta, 9 boja, dostava pred kuću, spremljeno u tuhelj_own; 2 mjesta, s garažom 5) i Nekretnine (garaža 1500, vikendica Pristava 82 +70/dan, udio u trgovini +110/dan, brtija +240/dan; isplata u 8 h). Garaža kod kuće (E u autu ispred kuće): boja 250, felge 400, motor 3 stupnja, popravak 60.


## Faza 5a: priča 8–10 i filmski uvodi
- 58_story2.js: 8 Gost iz Stuttgarta (praćenje crnog auta 15–120 m do Terma), 9 Dug iz Njemačke (kapelica, Draganovi ljudi, uništi auto, mobitel Kikiju), 10 Pravi šef (Horvat bježi u službenom autu, njegovi ljudi, izgubi policiju, slavlje). STORY_LAST=10 (29_story, 30_look, 42_title, 46_menu).
- Filmski uvod: prije svakog poglavlja kamera polako kruži oko dvoje koji razgovaraju (CINE), uz trake.


## Faza 5b: poslovi koji se ponavljaju
- 59_jobs.js: mobitel → Poslovi: Taksi (putnik kraj ceste, cijena po duljini + napojnica za brzinu), Dostava pizze (iz brtije, 3 kuće po turi, na vrijeme), Hitna pomoć (pacijent kraj ceste → ambulanta kod općine), Vatrogasac (svaki požar 120 €). Kartica posla lijevo (✕ za kraj), žuti stup na cilju.


## Faza 6a: zalazak, mokra cesta, sjaj lampi
- 09_sky.js: zlatni sat (sunce < ~12° nad obzorom): breskvasto-narančast obzor, ljubičasto nebo, narančasto sunce (SKY.gold).
- 60_look.js: kiša smoči asfalt (04_roads ROADMATS: tamnije, sjajnije, više refleksije; polako se suši), noćni sjaj svih uličnih lampi u jednom pozivu crtanja (THREE.Points).


## Hodaj i pričaj
- 61_talk.js: za vrijeme razgovora igrač se slobodno kreće (29_story više ne okreće lika prema govorniku dok se krećeš; filmska kamera se ugasi kad kreneš). Sugovornik s rutom (npr. Poljanec Martin) stane ispred tebe, a kad hodaš hoda uz tebe; nakon razgovora se vrati na svoju rutu.


## Razgovor kao misija + glasovi
- 61_talk.js: tko govori maše rukama i kima (TGZ, preko animacije); kad hodate zajedno kamera vas prati sa strane; uz cestu projuri auto i zatrubi, a sugovornik to komentira (umetne se kao sljedeća rečenica razgovora).
- 62_voice.js: bez snimke rečenicu izgovara hrvatski glas uređaja (najbolji dostupan: Edge Natural, iPhone Lana, Google, Windows Matej), visina/brzina po liku; razgovor čeka kraj rečenice; POSTAVKE → GLASOVI za isključivanje. Snimke u voices/ uvijek imaju prednost.

## Runda: prava priroda (prosinac 2026)
- 07a_nature.js + assets/nature (paket models/nature.js, radi ga `tools/make_nature.py`): krošnje od grana s fotografiranim lišćem (Poly Haven CC0), jele, vrbe, astre, bršljan; daleka stabla su jedna karta sa slikom pravog stabla (bakeImpostors) umjesto 3 kugle
- teren i ceste imaju normal mape; trava (GPU vlati) se nije vidjela od listopada jer ju je 47_perf.js skrivao — popravljeno; maskPaved() miče travu s popločenog
- `?stari` u adresi = stari izgled; `tools/usporedi.py` slika prije/poslije i mjeri brzinu, `tools/mobitel.py` provjera mobitela
- kuće: žbuka, crijep i cokl su fotografske teksture s reljefom (natureHouses), šljunak i beton toplije boje, sunce toplije, cvijeće na trgu
- STARA GREŠKA popravljena: setTimeOfDay je klonirao nebo zajedno s pomakom na igrača, pa je nakon prvih 8 s igre svjetlo s neba (scene.environment) bilo crno
- 47_perf.js skriva i srednje dijelove kad su daleko (pola manje crtanja); `tools/drzi.py` drži otvoren testni preglednik za brza mjerenja

### Runda 4: brtija, škola i crkva po slikama (28. 12. 2026.)
- `06f_detail.js`: zajednički dijelovi (boxWalls, stoneTiles, geraniums, awningPlain, bracketSign, wheelieBin, hoodWindow, seamRoof).
- Brtija (`06c_fire_cafe.js`): balkon je na zabatu iznad terase (nije na cesti), 3 osi prozora, crvenkaste rolete, tende, pelargonije, kamene pločice, rombovi u zabatima, rogovi, tanjuri; tamnija terasa; crveni bicikl, bala slame. Tlocrt i vrata nisu mijenjani.
- Škola (`38_school.js` + `38a_schoolwalls.js`): stara zgrada, novo krilo i dvorana s pravim prozorima, spojni dio s krovom, tanja mreža, plavi stupovi koša, reflektori.
- Crkva (`06b_church.js`): smeđi krov, siva kupola, veći prozori zvonika, nizak svijetli sokl, mirniji ugaoni kamen.
- Svugdje: žbuka bez jakih mrlja, topliji asfalt, svjetlije drvo, metal bez plavog odsjaja (`07a_nature.js`, `04_roads.js`, `33_centre.js`).
- `06d_pub.js`: bicikl, greda i zvučnik više ne vire kroz krov terase.
- Provjera: prohodnost (ulica-terasa-šank, dvorište, crkva, škola) kao prije; brzina jednaka objavljenoj verziji unutar rasipanja.

### Runda 3: prozori i auti (28. 12. 2026.)
- `src/07b_glass.js`: 3D okviri prozora (`winFrame`, samo racunalo), staklo s dubinom i odsjajem, nasumicno upaljeni prozori nocu, brda i livada u odsjaju (`envLandscape`), lak (`carPaintMat`, samo racunalo), HR tablice, `smoothBody` = glatka karoserija.
- `57_property.js` prepoznaje lak po metalness .55 / roughness .3 / env 1.2: te brojke ne mijenjati.
- Zastoj na pocetku igre: SVA svjetla moraju postojati prije pripreme materijala (`lightsInit`, `fxInit`), a priprema (`12_main.js`, `ttWarm`) mora ici za `POST.rt`, inace se sve slaze ponovno u prvom kadru.
- Mjerenje: uvijek samo JEDAN testni preglednik (`tools/drzi.py stop`, pa provjeri da je port 9333 slobodan). Nakupljeni preglednici su jednom pokvarili sva mjerenja.

### Runda 5: potok i mehanika (28. 12. 2026.)
- `34a_creekwater.js`: voda Pristavčice i Horvatske (tok, odsjaj obale, dubina, pjena na brzacima), šljunak, šaš, trska, kamenje, zvuk po udaljenosti.
- `63_solid.js`: igrač se odbija od svih vozila (kutija `vehBox`) i ljudi (krug; nakon ~1,2 s guranja može se provući), auto u pokretu ga ruši; kamera se digne iznad krova auta umjesto da ide kroz njega (kamion: `tpsFree`).
- `13_cars.js` (`vehicleCollide`): auto staje na lampama i stupovima, na cijeloj dužini drugog auta i na ljudima (ispod 7 m/s; brže i dalje gazi).
- `64_aim.js`: `shootRay` po točnim kutijama, `holdGun` (kundak u ramenu, obraz uz kundak, prsti oko drške; bez ciljanja puška je spuštena), cijev gleda u točku pod nišanom (`AIM.pt`), zoom `AIM.mag` / `AIM.lim`: kotačić, + i −, na mobitelu gumbi `.zbtn`; snajper 2,5-16×, daljina u metrima, disanje (Shift ili čučanj smiruje).
- `26_tps.js`: pištolj je bio okrenut naopako, ispravljeno.
- Provjera pogodaka: mora biti čista linija do mete (inače metak staje na zidu ili brdu i test lažno kaže 0/8).
- `tools/drzi.py` se sad sam ugasi kad se zatvori preglednik (prije su ostajali procesi).

### Runda 6: čučanj i zaklon, bez glasa (29. 12. 2026.)
- `65_cover.js`: X (mobitel: gumb lijevo od čučnja) = zaklon uz zid, auto, ogradu ili stablo. `coverFace` traži plohu, `coverEdge` rub, `coverMove` kretanje i skretanje oko ugla. Nisko (< 1,52 m) = čučanj i ustajanje pri ciljanju, visoko = naginjanje na rubu. Pucanje bez ciljanja = naslijepo (`coverGunOff`, raspršenje 0.055).
- Neprijatelji (`27_law.js`): `coverSeen` = koliki dio tijela stvarno vide (glava, prsa, kukovi), množi šansu za pogodak; `coverHold` = kad te izgube, 4-9 s pucaju po zaklonu pa kreću obići.
- Stabla zaustavljaju metke (`trunkRay`). Čučanj (C / gumb): dublji, leđa pognuta.
- Glas (`62_voice.js`, govor uređaja) izbačen na želju korisnika: ostaju samo titlovi. Ne vraćati.

### Runda 7: prava karta (29. 12. 2026.)
- Kuće u k.o. Tuhelj su iz službenog katastra (DGU, `https://oss.uredjenazemlja.hr/oss/public/atom/ko-313734.zip`, Otvorena dozvola): `tools/katastar_gml.py` pretvara zip u koordinate igre, `tools/katastar.py` slaže `D.bld` u `data.json`. Ulaz mora biti `data.json` od prije runde 7 (commit fda9fbb), ne već obrađen. 263 nagađane kuće van, 433 stvarne unutra. Izvan k.o. (istok: Lipnica, Terme) kuće su i dalje nagađane.
- Čega u katastru nema ili je staro (EXTRA, FIX, PLACE u `katastar.py`) uzeto je sa zračne snimke DGU 2022/23 i provjereno na najnovijoj, 2024. (WMS `orthophoto_lidar_2022_2023`, `orthophoto_2024`, sloj `OI.OrthoimageCoverage`; snimka 2025/26. ne pokriva Tuhelj).
- Brtija fiksno [-234.6,-51.1, 1.05 rad] (`31_photo.js`, nema više pretrage `cafeFit`); Kod Ruže = katastar 179, dvorište između nje i štale; trgovina PZ, Strahinjčica, župni dvor i kuća Slaviček na pravim tlocrtima.
- Škola (`SCH` u `38_school.js`): sve po snimci, igralište sjever-jug (kod je u vlastitom okviru, okreće ga `SCQ`), vrtić je L.
- Pristavčica (`CREEK_FIX`) ucrtana po snimci od Pristave do Horvatske; prije je kod brtije bila 15-20 m predaleko na sjever.
- Navod izvora (DGU, dozvola, datum, "prerađeno") mora ostati u igri i README-u. Google Street View / Earth se ne smije koristiti za crtanje.
- Nesigurno, pitati korisnika: koja je zgrada župni dvor (katastar 314 ili vila 42), koja je Pristava 82, je li duga zgrada iza brtije (582) štala.

Istraživanje sličnih igara, mjerenja i plan dalje: `ISTRAZIVANJE.md`.

### Runda 8: bez štekanja, svjetlo kao Projet Obélisque (29. 12. 2026.)
- Uzroci zastoja od 0,3-1 s, izmjereni praćenjem grafičkog procesa: (1) `rebuildNearTrees` je svakih 14 m prepisivao spremnik koji grafička upravo koristi → drveće je sad u stalnim poljima od 120 m (`VEG.cells`) koja se samo pale i gase; (2) three.js-ov `PMREM.Background` shader se svakih 8 s brisao i ponovno prevodio → `SKY.envBox` ga drži živim, svjetlo neba se osvježava svakih ~24 s; (3) materijali stvoreni ili promijenjeni usred igre → `67_warm.js` (`prewarmMake`, `prewarmDraw`). Novo što se stvara "na prvu potrebu" dodati u `prewarmMake`.
- `66_shadow.js`: dvije karte sjena (mirno / pokretno). Nešto se miče → samo prijeđe u pokretne. Crtanje svaki drugi kadar je već jednom probano i trzalo je.
- `09a_tone.js`: jedna krivulja boja za računalo i mobitel (recept Projet Obélisque, MIT; navod je u datoteci). Igra počinje u 17,1 h.
- Ista vožnja kroz selo, objavljeno → novo: prosjek 27,6 → 20,2 ms, najgori kadar 1037 → 73 ms (PC, integrirana grafika).

### Runda 9: ceste, zavoji i potok na pravom mjestu (29. 12. 2026.)
- `tools/ceste_snimka.py`: središnjice cesta iz OSM-a pomaknute na asfalt sa snimke DGU 2024 (do 6 m, najviše u centru); spojevi se miču zajedno, rezultat je u `data.json`. Pretrage ceste po starom čvoru u `33_centre.js` i `40_pristava.js` prilagođene.
- Potok zapadno od Pristave ide granicom čestica iz katastra (`CREEK_FIX`), pogađanje toka (`creekDP`) izbačeno.
- Zebre samo tamo gdje se vide na snimci. `40a_dvorista.js`: klesarsko dvorište i dva šljunčana platoa.
- Pristava 82 nestala je pri zamjeni kuća katastrom (tražila se po staroj koordinati); vraćena na pravo mjesto, zakrenuta prema cesti.
- Ulica između trga i škole po slikama s Mapillaryja (`40b_ulica.js`; slavicek i mik007, 2018., CC BY-SA 4.0), uspoređeno sa snimkom iz 2024. (tirkizna ograda i mala zgrada kod brtije više ne postoje, zato ih nema). Slike: `mapillary.com/app/?pKey=` 980021782752580, 904597130097521, 1121030591697034, 809325326629876, 833010870649470, 757368098271579, 511164663395496.
- `styleFor` sada ima stalno sjeme po kući: promjena jedne kuće više ne mijenja boje ostalih.
- Isto za cestu kraj općine i kraj DVD-a (`streetRest`): stara bijela kuća, bijela kuća s tujama i zastavama, oglasna ploča, živice, pločnici samo gdje ih ima (`NOWALK`), rešetkasti stup, šljunčani plato, ploča Kumrovec/Desinić; groblja imaju živicu umjesto zida.

## Prave visine (29. 12. 2026.)
- Visine terena su iz službenog DGU modela (`tools/dgu_visine.json`, `tools/visine.py`): 40 m mreža za cijelu kartu, 18 m za centar i Pristavu. Prije toga brda su bila izmišljena (do 100 m krivo). Visina u igri = stvarna + 15 m.
- Točnost na 420 neovisnih točaka: ravno 0,3 m, strme padine 2–3 m.
- `photoTerrain` više ne oblikuje tlo; škola ima dvije razine (`SCH_LV.old` uz cestu, `SCH_LV.top` dvorište); `carveStreams` spušta male potoke; `gradeRoads` jače gladi glavne ceste.
- Zna se: bezimeni potok kod (435,-360) na istoku ide kroz brežuljak – tlocrt istoka još nije iz katastra.

## Istok po katastru i snimci (30. 12. 2026.)
- 380 nagađanih kuća izvan k.o. Tuhelj zamijenjeno je stvarnima: `tools/katastar_istok.py` (katastar k.o. Črešnjevec 313629 i Sveti Križ 313653, tlocrti iz OSM-a, krovovi sa snimke DGU 2024). Katastar tamo ima i zgrade kojih više nema i nema novijih, zato su KEEP/DROP/ADD pregledani okom na snimci. Ulaz mora biti `data.json` od prije (commit 5869e48).
- Ceste izvan središnjeg dijela pomaknute na asfalt (`tools/ceste_snimka.py … x0,x1,z0,z1` čuva već sređeni dio).
- Zavoj kod brtije bio je ~4 m preblizu kući; čvorovi ceste i brtija (`31_photo.js`, [1.063,-233.4,-49.9]) sad leže na snimci, između je pločnik (1,6 m).

## Lik i kabina (prosinac 2026.)
- `68_cockpit.js`: nova unutrašnjost auta (`buildCockpit`), spojena po materijalima u desetak crtanja; mjesto volana daje `wheelSpot(v)`. Prva kabina gradi se iza naslova (`prewarmMake` u `69_body.js`).
- `69_body.js`: za volanom sjedi pravo tijelo igrača. U prvom licu glava se skriva, a oči su na mjestu kamere. Ruke drže obruč i prehvaćaju u zavoju (`driveBody`, `DRH`). Ne vrijedi za motore, formulu i traktor.
- Hod: `locoStep` pušta stroll/walk/run u istom koraku (`REAL.loco` = izmjerena faza i duljina koraka) i miješa ih po brzini. Kad lik stoji nijedan korak nema težinu, pa se računa sa `stroll`: bez toga dijeljenje s nulom pokvari kameru zauvijek.
- Kukovi idu u smjeru kretanja, prsa ostaju na meti (`BD.hip`), trzaj je opruga (`BD.kick`).
- Svi pomaci kostiju idu između `bzBase` (početak kadra) i `bzDone` (kraj): tako se ne mogu zbrojiti iz kadra u kadar.
- Šake: `punch` ima četiri udarca (`BD.n`: direkt, križni, kroše, aperkat), poza je u `fistPose`, palac u `BD.th`.
- Karta: i istok je sad po katastru i snimci (vidi odjeljak o karti).

## Pravi auti, osjećaj i kuće (30. 12. 2026.)
- `70_realcars.js` + `tools/auti/`: pet pravih modela (A4, Octavia, Duster, Punto, Yugo), dvije razine detalja i zajednička slika boje. `rcPick` bira model za tip; Golf je Punto, Passat A4, T-Roc Duster (nema slobodnih modela), policija Octavia. VW Passat sa Sketchfaba NE smije u repo (licenca zabranjuje dijeljenje).
- `71_feel.js`: raskorak pri nišanjenju, dizanje nišana (`CLIMB`), bljesak, čahure, rupe u zidu, trzaj pogođenog (`hitPose`), okret i zakorak prije udarca (`fistTarget`).
- `06g_kuce.js`: žljebovi i cijevi, sljemenjaci, zid tamniji uz tlo i pod strehom, prava cigla, stari crijep. Ne troši `RNG`, pa kuće ostaju iste.
- Provjera gađanja je `gadj3` (traži čist pogled); stara gađa s fiksnog mjesta gdje je sad brežuljak.

## Boks po snimci (2. 1. 2027.)
- `tools/boks/izvoz.py <mapa s 14_01.bvh>` piše `src/72a_boks_podaci.js`: direkt, križni, kroše, aperkat i gard (CMU, osoba 14), 252 sličice u 34 KB. Izvorne `.bvh` nisu u repou; 13_17 je skinut, ali se ne koristi.
- `72b_boks.js` zamjenjuje ručnu pozu: trup, kukovi i glava po zakretu, ruke i noge po smjeru kostiju, niže stopalo na tlu. U hodu noge ostaju hodu. Trenutak pogotka je `FIST.hitAt`.
- Provjera `link2` ovisi o opterećenju računala; uspoređivati uvijek s verzijom bez promjene, istog trena.

## Križanja, razine detalja, oranje i formula (2. 1. 2027.)
- `04_roads.js`: prvo se pripreme sve ceste, pa `findJunctions` nađe spojeve. Cesta s prednošću (`roadWins`) ide kroz križanje, druga staje na njezinu rubu: bez crta i nogostupa preko, zaobljeni kut (`junctionMesh`), isprekidana crta za davanje prednosti. Dvije ceste koje se nastavljaju jedna na drugu (`joins`) su jedna.
- `roadY(x,z)` = visina nacrtanog asfalta; `groundAt` je koristi preko `walkLift`, pa auti i ljudi više nisu upali u cestu.
- `66_shadow.js` (`SHB`): mirna karta sjena crta se u 8 dijelova kroz 8 sličica u drugu sliku, pa se zamijene. Prije se crtala odjednom i to je bilo štekanje u brzoj vožnji.
- `74_detalji.js`: 6 razina detalja. `detBuild` pri učitavanju poreda dijelove svakog bloka po veličini; što je blok dalje, crta se kraći dio istog spremnika (`DET.D`, `DET.K`, `DET.far`). Stabla: puna krošnja, rjeđa krošnja, slika. `weld` spaja traktor, kamion, bicikl i formulu u jedan komad po materijalu. `DET.off=true` gasi radi usporedbe.
- `75_oranje.js`: G spušta/diže plug, B kopča/otkopčava plug ili prikolicu (na telefonu gumbi `#trk`). Kukuruz padne (`cornFlat`), brazde su `soilAdd`, plaća se samo njiva.
- `76_formula.js`: školjka kroz presjeke (`frmLoft`), halo, volan s ekranom, ruke; `frmTick`.
- `77_djelitelj.js`: dealer za poker je pravi lik (ide kroz `humansTick`), ruka poseže za kartom.
- Pod terase u Brtiji pokriva cijelu dogradnju (`06d_pub.js`).

## Mirne sjene i pravi traktor (2. 1. 2027., popodne)
- `66_shadow.js`: crtanje u dijelovima prvi put nije crtalo ništa (`shadowMap.needsUpdate` je bio false pa je three.js preskočio poziv), pa su se izmjenjivale dvije stare karte i sjene su skakale. Sad `shbSlice` sam pali zastavicu. Stvar koja stane zadržava pokretnu sjenu dok je ne dobije gotova mirna karta (`pend`). Sunce klizi (`sunDirFor` pri svakoj karti), rub karte se pretapa.
- Provjera: kamera na trgu stoji, lik hoda; broj točaka promijenjenih pri zamjeni karte mora biti kao u običnoj sličici (bilo ~42.000, sad do ~230 od 230.400).
- Mjerenja glatkoće s prve objave 2. 1. nisu vrijedila jer se karta nije crtala.
- `78_traktor.js`: cijeli traktor nanovo (`trkTyre`, `trkMats`, `trkDust`), vozač u sredini (`seatZ`, `seatP`), ruke na volanu preko `wheelSpot`, dim iz auspuha. `makeTractor` iz `41_tractor.js` i omotač iz `75` se više ne koriste.

## Andrijina lista grešaka i crkva po fotografijama (2. 1. 2027., navečer)
- Početak na trgu (`squareSpot` u 12_main), kuće nema dok se ne kupi (`OWN.props.kuca`, 57_property); slike po zidovima maknute.
- `79_ljudi.js`: hodanje oko zidova (A*), bježanje, padanje tijela (`rag…`), gosti brtije ustanu prije hoda, dvoje na istom cilju staju jedno kraj drugog. `80_heli.js` helikopter, `81_dvd.js` kamion DVD-a, `82_vatra.js` vatra i dim (shaderi), `83_steta.js` udubljenja na autu i popravak, `84_ducan.js` roba na policama, košara, čaše i boce u ruci.
- `85_crkva.js`: unutrašnjost crkve (`churchFurnish`) i cijela Kapela sv. Josipa (18×9,8 m, `chapel=…`, ulaz kroz bočna vrata) po fotografijama župne stranice (samo gledane, ništa nije preuzeto). Kipovi `carvedSaint`, glatka koža `skinRows`/`skinTube`. Unutarnji zidovi imaju svoj materijal `inwall`.
- Živice: svaka kutija u `hedge` ide kroz `hedgeBox` (zaobljeno, prati teren). `slopeRail` = ograda po kosini; školska staje na rubu ceste. Igralište i teren škole su ravni (`schoolTerrain`, zadnje dvije zone).
- Stup oznake misije blijedi prema gore, kraj požara se ne crta.
- Zamka: u istom testnom pregledniku znaju biti otvorene dvije stranice; prije slikanja ponovno učitati stranicu.

## Mjesta po stvarnom Tuhlju (2. 1. 2027., noć)
- `90_vrtic.js`: vrtić s ulazom i natpisom, cesta "Put do vrtića" (`kinderRoad`, zove se iz `03_terrain.js`), parking, ograda s otvorenim vratima, igralište; `goalFrame` = golovi.
- `91_mjesta.js`: farof (`farof`), križni put (`krizniPut`, staza `KPUT`, 14 postaja), spremište iza DVD-a (`dvdStore`), groblja (`graveyard`, šest modela grobova, kvadrati od 45 m s tri razine detalja), ulaz obiteljske kuće u niši (`photoNiche`, `houseCut` otvara sudarač).
- `92_kor.js`: stube crkve (`churchSteps`), zavojite stube i kor (`churchExtra`). `addHigh` su podovi iznad drugih podova: vrijede samo za igrača koji je već na toj visini. Obični `addFloor` uvijek uzima najviši pod, pa ga ne koristiti za katove.
- Garaža u Pristavi stoji na najvišem kutu terena (prije na najnižem, pa je bila u zemlji).
- Obrisi su s državnog ortofota 2024.; fotografije su samo gledane.

## Ulazak u auto, željezara, Brtija, gumb za greške (2. 1. 2027., druga runda)
- `93_pokret.js`: hod bez njihanja (`GAIT` oko `bodyLate`), ulazak i izlazak po koracima (`entKeys`, `entPose`): kuk, stopala i ruke idu po zadanim točkama, kraj je ista poza kao u vožnji. Vatrogasni kamion ima izrezana vrata (`truckDoor`). Dok je otvoren razgovor iz priče, E prvo zatvara njega pa tek onda vodi van iz auta.
- `94_zeljezara.js`: željezara prije vrtića s halom i dvorištem (`hardware`, `hardwareHall`, `hardwareYard`), okolica farofa (stabla, oranica, bez staje koje nema), dulja kuća iza Brtije. Obrisi su s ortofota 2024.; pročelje željezare i natpis su pretpostavka dok ne stigne fotografija.
- Terasa Brtije je kraća (dogradnja do z = -7,8 umjesto -15,6): `06c`, `06d`, `33`.
- `95_javi.js`: "Javi grešku" (tipka J ili izbornik): označi se mjesto, upiše tekst i dobije slika s koordinatama. Igra ništa ne šalje. Slika javlja `mjesto x, z`, najbližu zgradu i položaj igrača.
- Slova: Manrope je maknut, natpisi i sučelje su Arial/Helvetica; emoji su maknuti iz poruka i gumba (`NOEMO`, `ICO`).
- `96_crkva2.js`: četiri različita vitraja (`stainTex`, atlas 4 u redu), 14 naslikanih postaja (`stationTex`), konzole pod rebrima, okviri prozora, sitnice.

## Auti izdaleka, oštrina i viličar (2. 1. 2027., treća runda)
- `70_realcars.js`: tri razine auta. Puni do 30 m (mobitel 17), srednji (`mid`, oko 8000 trokuta) do 75 m (mobitel 46), laki dalje. Laki model ima rupe na karoseriji i ne smije se vidjeti izbliza. Srednje modele radi `tools/auti/pretvori.py`.
- Oštrina slike (`12_main.js`): na ekranu od 60 Hz se spuštena rezolucija prije nikad nije vratila (tražilo se ispod 15 ms). iPhone skriva broj jezgri pa je uvijek dobivao nisku kvalitetu; sad dobiva srednju. Mobitel: 1,7 piksela umjesto 1,25.
- `97_vilicar.js`: viličar (`makeForklift`, oznaka `lift`) i pomične palete (`LFT.P`, `palAdd`). G diže, B spušta, na mobitelu gumbi `#lft`. Najviše dvije palete odjednom; žuti okvir `LFT.bay` plaća 10 € po paleti, nakon četiri ih odveze kamion. Položaj paleta se ne šalje drugim igračima.
