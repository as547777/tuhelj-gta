# Kako drugi rade igre od pravih mjesta (istraživanje, 29. 12. 2026.)

Oznake: **[vidio]** = sam otvorio ili izmjerio, **[pročitano]** = piše na stranici projekta, **[procjena]** = zaključak, nije izmjereno.

## Video jordan.gizmos (SoHo, New York)
- Piše "AI x Blender x Three.js" i "GPT-6.3 Astra + Opus 5.6"; u opisu još WebGPU, Codex kao voditelj više agenata. [vidio]
- Kod, demo ni opis postupka nisu nađeni. Kako je dobio kartu, ne zna se.
- Zašto izgleda dobro [procjena iz kadrova]: kratka ulica, a svaki metar je pun: pravi izlozi, stepenice, rubnjaci, kocka, sjena preko pola ulice, malo jakih boja.

## Najbolji primjeri
| Projekt | Licenca | Kako su dobili mjesto | Što uzeti |
|---|---|---|---|
| [Projet Obélisque](https://github.com/guillim/projet-obelisque) (Pariz), [igra](https://guillim.github.io/projet-obelisque/) [vidio, radi] | MIT | OSM, podaci grada, visine IGN; slobodne fotke gledali, nisu kopirali; Google zabranili | Rađeno prvo za iPhone; detaljna zgrada se učita tek kad priđeš |
| [Kudowa-Zdrój](https://kudowa-zdroj.kotrys.dev/?lang=en) (gradić u Poljskoj) [vidio, radi], [članak](https://quesma.com/blog/i-talked-my-hometown-into-a-3d-game-with-an-old-echo-dot/) | kod nije nađen | OSM, poljski katastar, LiDAR, slobodne fotke | Najsličnije Tuhlju: isti put, katastar + fotke |
| [RheineWelt](https://github.com/YoungFaithful/RheineWelt) (njemački gradić) | MIT | OSM, državni podaci, Blender po skriptama | [Vodič kako mjesto izgleda stvarno](https://github.com/YoungFaithful/RheineWelt/blob/main/docs/making-a-place-look-real.md) |
| [Empire Autumn](https://github.com/mkturkcan/empire-autumn-game) | MIT | OSM, LiDAR, Poly Haven | Priroda i drveće u WebGL2 |
| [Slop New York](https://github.com/mrdoob/slop-newyork) (autor three.js-a) | MIT | podaci grada, OSM | Upute za prijenos na drugi grad |
| [World Explorer](https://github.com/axieyangb/world-explorer) | MIT | OSM | Učitavanje svijeta po komadima, pročelja |
| [Miami Drive](https://github.com/mrdibre/miami-drive), [GTA Luxembourg](https://github.com/donmutti/city) | **nema licence** | OSM, LiDAR | Samo učiti, ne kopirati kod |

Alati: [InstancedMesh2](https://github.com/agargaro/instanced-mesh) (drveće), [ez-tree](https://github.com/dgreenheck/ez-tree), [blender-game-skills](https://github.com/majidmanzarpour/blender-game-skills), svi MIT i održavani 2026.

## Zaključci
1. Nitko ne "kopira" mjesto s Google karte. Tlocrt je iz otvorenih podataka (OSM, katastar, LiDAR), izgled iz fotografija, modeli iz Blendera. Uvjeti Googlea zabranjuju izradu modela iz njihovih slika.
2. Više smetaju obične stvari koje fale (rubnjaci, živice na međi, oluci, sokl, staza do vrata) nego zgrade koje fale. [RheineWelt, pročitano]
3. Ostati na WebGL2. Najnoviji three.js je r188 (21. 12. 2026.), ali WebGPU je u njegovom priručniku još "experimental", tražio bi prepisivanje svih naših shadera, a u nađenim testovima s puno odvojenih objekata bio je sporiji. Test za iPhone 13 nije nađen. [pročitano]

## Izmjereno kod nas (PC, integrirana grafika, medijan)
- Sjene se crtaju iznova svaki kadar (`src/12_main.js:77`): kadar 28,2 → 23,7 ms i 53,1 → 40,4 ms bez njih, dakle oko 16-24 %. [vidio]
- Slaganje drveća `rebuildNearTrees`: na procesoru samo 0,1-0,2 ms, ali slanje na grafičku **jest** bilo jedan od uzroka štekanja (ispravak ranije tvrdnje; vidi PREDAJA, Runda 8). [mjereno]
- Prvi mjereni kadar trajao je 0,2-1 s. Uzrok nije utvrđen; sumnja na prvo slanje tekstura i shadera. [vidio]
- Promjena rezolucije ponovno stvara slike za obradu (`setupPost`): mogući trzaj, nije mjereno.

## Koliko je karta svježa
- Katastar: DGU, podaci od 28. 12. 2026.
- Zračna snimka: najnovija za Tuhelj je 2024. Snimka 2025./26. pokriva samo istok i jug Hrvatske, za Tuhelj je prazna. [vidio]
- Gledan je centar na snimci 2024. Ostatak k.o. Tuhelj je po katastru, istok (Lipnica, Terme) je i dalje nagađan.

## Plan
1. **Bez štekanja**: mjerenje vožnje kroz selo (prosjek i najgori kadar), rjeđe crtanje sjena, priprema tekstura prije početka, promjena rezolucije bez trzaja.
2. **Obične stvari u centru**: rubnjaci, ograde i živice na međama, staze do vrata, oluci, sokl, zatamnjenje uz zidove i tlo.
3. **Pročelja po kući**: za svaku kuću boja, prozori, krov i istrošenost, jedan zajednički shader.
4. **10 glavnih zgrada u Blenderu** po korisnikovim fotkama; detalji se učitaju kad priđeš.
5. **Usporedba**: ista točka u igri i na fotki, popraviti razlike, ponoviti.
6. Istok sela iz susjednog katastra (treba dopuštenje za preuzimanje).

Fotke za korak 4: brtija, crkva, škola, općina, DVD, trgovina, vlastita kuća i kuće uz glavnu cestu. Sprijeda, oba ugla, vrata, krov, ograda; bez ljudi i tablica.
