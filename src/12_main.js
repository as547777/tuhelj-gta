/* ===================== main ===================== */
const GAME={perf:{ema:16,t:0},basePR:1,started:false,paused:false,time:0,hour:17.1,q:1,touch:('ontouchstart' in window)&&matchMedia('(pointer:coarse)').matches,dragLook:false};
/* real size of the game view (iPhone home-screen apps report a stale innerWidth/innerHeight for a while) */
function VW(){ const v=document.getElementById('view'); const w=v?v.clientWidth:0; return w>0?w:innerWidth; }
function VH(){ const v=document.getElementById('view'); const h=v?v.clientHeight:0; return h>0?h:innerHeight; }
const START={x:-395,z:6,look:[-300,-2]};
const GRASSN=[5000,10000,20000];
function detectQuality(){ if(GAME.qPref!==undefined) return GAME.qPref; if(!GAME.touch) return 2;  const mem=navigator.deviceMemory||4, cores=navigator.hardwareConcurrency||4; if(/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel') return 1; /* Apple hides the real number of cores, so an iPhone always looked weak and got the lowest picture */ return (mem<=3||cores<=4)?0:1; } // phones: medium (or low on weak ones); the frame-time governor in the loop trims resolution further
function setQuality(q){ GAME.q=q; const r=GAME.renderer; r.setPixelRatio(q===0?(GAME.touch?Math.min(devicePixelRatio,1.3):Math.min(devicePixelRatio,1)*0.85):q===1?Math.min(devicePixelRatio,GAME.touch?1.7:1.25):Math.min(devicePixelRatio,GAME.touch?2:1.75)); r.setSize(VW(),VH());
  GAME.basePR=r.getPixelRatio(); SKY.setShadowQuality(q); { const mts=Math.min(r.capabilities.maxTextureSize||4096,GAME.ios?2048:8192); if(SKY.sun.shadow.mapSize.x>mts){ SKY.sun.shadow.mapSize.set(mts,mts); } } if(q>=1&&!GAME.touch) setupPost(r); else { disposePost(); POST.enabled=false; } /* phones: draw straight to the screen with hardware anti-aliasing (smooth edges, faster than the post chain) */ if(VEG.grass) VEG.grass.geometry.instanceCount=GRASSN[q]; for(const m of VEG.far){ m.count=Math.max(1,Math.floor(m.userData.full*(NAT.ok?[1,1,1]:GAME.touch?[0.35,0.5,0.6]:[0.55,0.75,0.85])[q])); } VEG.uniforms.uLodR.value=(NAT.ok?[50,65,95]:[80,110,145])[q]; VEG.lastRebuild.set(1e9,0,1e9); }
async function main(){
  setTimeout(()=>{ try{ startModelPacks(); if(typeof loadRealCars==='function') loadRealCars(); }catch(e){ console.warn('modeli',e); } },0);
  const step=async(f,l)=>{ UI.progress(f,l); await yieldFrame(); await yieldFrame(); };
  try{ await Promise.race([Promise.all([document.fonts.load('700 64px Arial'),document.fonts.load('600 32px Arial'),document.fonts.load('400 64px "Instrument Serif"')]),new Promise(r=>setTimeout(r,2500))]); }catch(e){}
  if(GAME.touch) document.body.classList.add('touch');
  GAME.ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false}); document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
  { const el=document.documentElement; const canFS=!!(el.requestFullscreen||el.webkitRequestFullscreen); if(!canFS){ const tf=document.getElementById('tfs'); if(tf) tf.style.display='none'; const fb=document.getElementById('fsbtn'); if(fb) fb.style.display='none'; }
    if(GAME.ios && !navigator.standalone){ const th=document.querySelector('.touchhelp'); if(th) th.innerHTML='<b>iPhone:</b> za cijeli zaslon dodirni Podijeli → „Dodaj na početni zaslon” i pokreni ikonu. '+th.innerHTML; } }
  const q=detectQuality(); GAME.q=q;
  document.querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('sel',+x.dataset.q===q));
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:GAME.touch?'default':'high-performance',stencil:false});
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.CustomToneMapping; renderer.toneMappingExposure=0.92;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.25)); renderer.setSize(VW(),VH()); $('view').appendChild(renderer.domElement); renderer.domElement.addEventListener('webglcontextlost',e=>e.preventDefault(),false); /* let the browser give the context back (iOS drops it when the tab is in the background) */
  renderer.debug.checkShaderErrors=/[?&]dev/.test(location.search); /* the check waits for every shader one by one */ ANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy()); GAME.renderer=renderer;
  const scene=new THREE.Scene(); GAME.scene=scene; const camera=new THREE.PerspectiveCamera(72,VW()/VH(),0.15,7000); GAME.camera=camera;
  await step(0.03,'Učitavam teren…'); decodeHeights();
  { const cb=D.bld.find(b=>b.k==='cafe'); if(cb&&cb.r.length===1){ const r=cb.r[0]; const c=Math.cos(r[2]), sn=Math.sin(r[2]); const lx=7.0, lz=-5.1; cb.r.push([r[0]+c*lx-sn*lz, r[1]+sn*lx+c*lz, r[2], 7.4, 2.6, r[5]]); } }
  photoTerrain(); photoLand(); gradeRoads(); try{ schoolTerrain(); }catch(e){ console.warn('škola',e); } flattenSites(); carveStreams(); try{ creekBuild(); }catch(e){ console.warn('potok',e); }
  await step(0.08,'Izrađujem teksture…'); await natureLoad(); buildTextures(); natureTextures(); photoTextures(); buildWindowAtlas();
  await step(0.16,'Crtam polja i livade…'); paintGround(GAME.touch?2048:(q>=2?4096:3072));
  await step(0.26,'Postavljam kuće…'); prepBuildings();
  await step(0.30,'Asfaltiram ceste…'); buildRoads(scene);
  await step(0.38,'Gradim crkvu i kuće…');
  const cs=new ChunkSet(420); const HM=Object.assign(heroMaterials(),pubMaterials()); emitLandmarks(cs,scene); try{ photoHouse(cs,scene); }catch(e){ console.warn('kuća',e); } try{ photoCentre(cs,scene); }catch(e){ console.warn('centar',e); }  try{ photoPaving(cs,scene); }catch(e){ console.warn("pločnik",e); } try{ photoHedges(cs); }catch(e){ console.warn('živice',e); } RNG=mulberry32(90210);
  const special=new Set(['church','fire','townhall','chapel','school','shrine','tank','shop','cafe','parish','apt']);
  let i=0; for(const b of BLD){ if(special.has(b.k)||b.st) continue; if(b.k==='garage'||b.k==='shed'||b.k==='barn') emitOutbuilding(cs,b); else emitHouse(cs,b); if(++i%120===0){ UI.progress(0.38+0.14*i/BLD.length); await yieldFrame(); } }
  const pm=propMats(); const bm=Object.assign({},pm,HM,{inwall:new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.95,color:0xd6d4ce,emissive:0x0c0b09,shadowSide:THREE.DoubleSide}),brick:new THREE.MeshStandardMaterial({map:TEX.brick,vertexColors:true,roughness:0.95}),plinth:new THREE.MeshStandardMaterial({map:TEX.stone,vertexColors:true,roughness:0.95}),gold:new THREE.MeshStandardMaterial({vertexColors:true,metalness:0.9,roughness:0.3}),metal:new THREE.MeshStandardMaterial({vertexColors:true,metalness:0.55,roughness:0.4})}); addNormalMaps(bm);
  GAME.bm=bm; if(bm.hedge){ bm.hedge.color.setRGB(1.35,1.45,1.3); try{ foliageFill(bm.hedge); }catch(e){} } /* hedges were near-black in shade */ for(const m of cs.meshes(bm,{cast:k=>k!=='win'&&k!=='glassW'&&k!=='leaded'&&k!=='stain'&&k!=='glow'&&k!=='mural'&&k!=='floorT'})) scene.add(m);
  try{ glassFlush(scene); }catch(e){ console.warn('prozori',e); }
  await step(0.54,'Uređujem dvorišta…'); paintYards(BLD); paintAprons(BLD); 
  await step(0.58,'Postavljam stupove i ograde…'); buildProps(scene,q); try{ await waitPack('vehicles',7000); prepVehicles(); if(typeof loadRealCars==='function') await Promise.race([loadRealCars(),new Promise(r=>setTimeout(r,12000))]); }catch(e){ console.warn('vozila',e); } buildCars(scene); buildCourts(scene);
  finishGround();
  await step(0.66,'Oblikujem brežuljke…'); const tmat=makeTerrainMaterial({cut:true}); for(const m of buildTerrainMeshes(tmat)) scene.add(m); try{ creekMeshes(scene); }catch(e){ console.warn('potok-mesh',e); }
  await step(0.72,'Sadim šume i voćnjake…'); placeTrees(); try{ photoTrees(); photoHillWoods(); creekTreeFilter(); pristavaTrees(); }catch(e){ console.warn(e); }
  await step(0.8,'Sadim stabla…'); buildTrees(scene,q); buildCorn(scene); try{ photoWillows(scene); natureFlush(scene); }catch(e){ console.warn(e); }
  await step(0.88,'Kosim travu…'); try{ maskPaved(); }catch(e){ console.warn('trava',e); } buildGrass(scene,GRASSN[2],GAME.touch?17:20); VEG.grass.geometry.instanceCount=GRASSN[q];
  await step(0.92,'Palim sunce…'); buildSky(scene); SKY.setShadowQuality(q); setTimeOfDay(renderer,scene,GAME.hour); buildWater(scene); try{ lightsInit(scene); }catch(e){ console.warn('svjetla',e); }
  await step(0.96,'Crtam kartu…'); buildMapCanvas(); setupMap(); setupMenus();
  setupInput(renderer.domElement,onLock); scene.add(camera); buildViewModels(); buildDrinkMenu(); pkSetup(); renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true;
  renderer.domElement.addEventListener('mousedown',e=>{ if(GAME.started && !document.pointerLockElement && !GAME.touch && !GAME.dragLook && !UI.mapOpen && !GAME.paused) renderer.domElement.requestPointerLock(); });
  document.addEventListener('pointerlockerror',()=>{ GAME.dragLook=true; PLAYER.enabled=true; $('pause').classList.remove('on'); GAME.paused=false; UI.toast('Drži lijevu tipku miša i povuci za pogled'); });
  let drag=null; renderer.domElement.addEventListener('pointerdown',e=>{ if((GAME.dragLook||PKC.sit) && e.pointerType==='mouse') drag={x:e.clientX,y:e.clientY}; });
  addEventListener('pointerup',()=>drag=null);
  addEventListener('pointermove',e=>{ if(!drag) return; if(PKC.sit){ PKC.lookY=clamp((PKC.lookY||0)-(e.clientX-drag.x)*0.004,-2.7,2.7); PKC.lookP=clamp((PKC.lookP||0)-(e.clientY-drag.y)*0.003,-0.5,0.7); } else if(PLAYER.driving||PLAYER.heli){ carLook((e.clientX-drag.x)*0.003*MOUSE.k,(e.clientY-drag.y)*0.002*MOUSE.k,4); } else { PLAYER.yaw-=(e.clientX-drag.x)*0.004; PLAYER.pitch=clamp(PLAYER.pitch-(e.clientY-drag.y)*0.004,-1.45,1.45); } drag.x=e.clientX; drag.y=e.clientY; });
  addEventListener('keydown',e=>{ if(e.code==='Escape' && GAME.dragLook && GAME.started){ togglePause(!GAME.paused); } });
  const onResize=()=>{ camera.aspect=VW()/VH(); camera.updateProjectionMatrix(); renderer.setSize(VW(),VH()); if(POST.enabled) setupPost(renderer); updateRotate(); };
  addEventListener('resize',onResize); addEventListener('orientationchange',()=>setTimeout(onResize,300)); document.addEventListener('fullscreenchange',()=>{ setTimeout(onResize,150); updateFsLabel(); }); document.addEventListener('webkitfullscreenchange',()=>{ setTimeout(onResize,150); updateFsLabel(); });
  setQuality(q);
  teleport(START.x,START.z,START.look[0],START.look[1]);
  // warm up shaders in the background, for the target we really draw to (compiling for the screen while the game draws into
  // POST.rt was wasted work: everything was compiled again in the first frame and the game stood still for ~13 s)
  await step(0.97,'Palim svjetla u selu…'); try{ fxInit(); buildWeaponModels(); }catch(e){ console.warn('oružje',e); } /* the muzzle-flash light must exist before the materials are prepared */ { renderer.setRenderTarget(POST.enabled?POST.rt:null); let done=null; try{ prewarmMake(); { const q=squareSpot(); updateSun(new THREE.Vector3(q[0],getHeight(q[0],q[1]),q[1])); } done=renderer.compileAsync(scene,camera); }catch(e){ console.warn('priprema',e); } renderer.setRenderTarget(null); if(done) await Promise.race([done.catch(()=>{}),new Promise(r=>setTimeout(r,GAME.touch?12000:20000))]); }
  await step(0.99,'Još malo…'); try{ { const q=squareSpot(); rebuildNearTrees(q[0],q[1]); } renderer.shadowMap.needsUpdate=true; renderFrame(renderer,scene,camera); }catch(e){ console.warn('prvi kadar',e); }
  UI.progress(1,'Spremno'); $('go').disabled=false; $('go').textContent=goLabel(); $('start').classList.add('ready'); try{ lookInit(); }catch(e){ console.warn(e); }
  let last=performance.now(), fr=0;
  GAME.frame=(t)=>{ const dt=Math.max(0,Math.min(0.05,(t-last)/1000)); last=Math.max(last,t); GAME.time+=dt; fr++;
    // a page loaded in a hidden tab/pane starts with a 0x0 window -> aspect NaN and a black screen; fix it as soon as the window has a size
    if(innerHeight>0 && !(Math.abs(camera.aspect-VW()/VH())<1e-3)) onResize();
    if(GAME.started){ if(!GAME.paused){ if(PLAYER.heli) heliTick(dt); else if(PLAYER.driving) updateDriving(dt); else if(PLAYER.riding) updateRiding(dt); else updatePlayer(dt); } if(PLAYER.heli) heliCamera(camera,dt); else if(PLAYER.driving||PLAYER.riding) carCamera(camera,dt); else if(PKC.sit) pkCamera(camera); else applyCamera(camera);
      if(fr%6===0){ const inCar=PLAYER.driving||PLAYER.riding; const nv=(!inCar&&!GAME.paused)?(nearestVehicle(PLAYER.pos.x,PLAYER.pos.z,3.4,true)||((g)=>g?g.T.v:null)(grabbableCar(PLAYER.pos.x,PLAYER.pos.z,3.4))):null; GAME.nearCar=nv; const cb=document.getElementById('carbtn'); if(cb){ cb.classList.toggle('on',!!nv); const sp=cb.querySelector('span'); if(sp) sp.textContent=nv&&nv.remote?'Sjedni':'Vozi'; } const pr=document.getElementById('prompt'); if(pr){ const gg=giverNear(); const txt=GTA.dlg?'':PLAYER.heli?'E — izađi iz helikoptera (na tlu)':gg?'E — misija: '+gg.title:nearHeli()?'E — uđi u helikopter':intPrompt()?'E — '+intPrompt():(!PLAYER.driving&&nearPt(HOME_POS(),4))?(GTA.home?'E — odmori se kod kuće':'E — kupi stan Kod Ruže (800 €)'):PLAYER.driving?'E — izađi iz auta · V — pogled iz auta':PLAYER.riding?'E — izađi (suvozač) · V — pogled':(nv?(nv.remote?'E — sjedni kao suvozač':(nv.truck?'E — uđi u vatrogasno vozilo':nv.bike?'E — sjedni na bicikl':nv.label?'E — uđi u '+nv.label:'E — uđi u auto')):(nearValentina()?'E — naruči kod Valentine':nearBar()?'E — naruči piće na šanku':(nearPoker()?'E — sjedni za poker':(LANDMARKS.churchDoor&&Math.hypot(PLAYER.pos.x-LANDMARKS.churchDoor.x,PLAYER.pos.z-LANDMARKS.churchDoor.z)<7?'Crkva je otvorena — samo uđi ⛪':'')))); if(pr.dataset.t!==txt){ pr.dataset.t=txt; pr.innerHTML=promptHTML(txt); } pr.classList.toggle('on',!!txt); } }
      netTick(dt); occupantTick(); npcTick(dt); lifeTick(dt); gtaTick(dt); gta2Tick(dt); owTick(dt); modelsTick(); combatTick(dt); weaponTick(dt); tpsTick(dt); pokerTick(dt); try{ intTick(dt); }catch(e){ console.warn(e); } try{ tractorTick(dt); fire2Tick(dt); }catch(e){} try{ creekTick(dt); lightsTick(); radioTick(dt); try{ perfTick(dt); }catch(e){} }catch(e){} try{ parkedTick(); }catch(e){ console.warn("parked",e); } try{ lawTick(dt); }catch(e){ console.warn('law',e); } try{ homeTick(dt); storyTick(dt); voicesTick(dt); }catch(e){ console.warn('story',e); } humansTick(dt); tpsLate(); try{ lawLate(); }catch(e){ console.warn('lawLate',e); } if(COMBAT.hold&&COMBAT.armed) fireGun(); }
    else { startCam(camera,dt); lookTick(dt); }
    const cp=GAME.started?PLAYER.pos:camera.position; VEG.uniforms.uPlayer.value.set(cp.x,cp.y,cp.z); VEG.uniforms.uTime.value=GAME.time; SKY.uni.uTime.value=GAME.time;
    if(Math.hypot(cp.x-VEG.lastRebuild.x,cp.z-VEG.lastRebuild.z)>((PLAYER.driving||PLAYER.riding)?38:14)) rebuildNearTrees(cp.x,cp.z);
    if(true){ updateSun(new THREE.Vector3(cp.x,getHeight(cp.x,cp.z),cp.z)); renderer.shadowMap.needsUpdate=true; } SKY.mesh.position.copy(camera.position);
    TEX.waterN.offset.set(GAME.time*0.012,GAME.time*0.03);
    renderFrame(renderer,scene,camera);
    if(GAME.started){ UI.updateHUD(dt); if(fr%4===0) UI.drawMini(); if(UI.mapOpen && fr%6===0) drawMap(); }
    { const P2=GAME.perf; const ft=dt*1000; P2.ema=P2.ema*0.94+ft*0.06; P2.t+=dt; if(GAME.started && P2.t>3.0){ P2.t=0; const cur=renderer.getPixelRatio(); const minPR=GAME.touch?0.7:0.8; /* resolution only moves after a sustained change (not during a quick spin), and never more than once every 12 s, so the picture does not flicker between sizes */ P2.hi=P2.ema>34?(P2.hi||0)+1:0; /* a 60 Hz screen never shows less than 16.7 ms, so steady frames just above that already mean there is room; a step up that fails is not tried again for two minutes */ P2.lo=P2.ema<(cur<GAME.basePR-0.01?18.4:15)?(P2.lo||0)+1:0; P2.hold=(P2.hold||0)-3; P2.cool=(P2.cool||0)-3; let np=cur; if(P2.cool<=0&&P2.hi>=2 && cur>minPR+0.01) { np=Math.max(minPR,cur-(GAME.touch?0.2:0.1)); if(P2.up) P2.hold=120; P2.up=false; } else if(P2.cool<=0&&P2.hold<=0&&P2.lo>=2 && cur<GAME.basePR-0.01) np=Math.min(GAME.basePR,cur+0.1); if(np!==cur){ if(np>cur) P2.up=true; P2.cool=np>cur?6:12; P2.hi=P2.lo=0; } if(Math.abs(np-cur)>0.01){ renderer.setPixelRatio(np); renderer.setSize(VW(),VH()); if(POST.enabled) setupPost(renderer); } } }
  };
  const loop=(t)=>{ requestAnimationFrame(loop); GAME.frame(t); };
  if(!window.__NOLOOP) requestAnimationFrame(loop);
}
/* free spot on the square next to the column, looking over it toward the village */
function squareSpot(){ const c=LANDMARKS.column; if(!c) return [START.x,START.z,START.look[0],START.look[1]]; const k=c.look; for(const [dx,dz] of [[0,0],[1,0],[0,1],[-1,0],[0,-1],[2,2],[-2,2],[2,-2]]){ const x=c.x+dx, z=c.z+dz; if(!BHASH.hit(x,z,0.6)) return [x,z,k[0],k[1]]; } return [c.x,c.z,k[0],k[1]]; }
function fsElement(){ return document.fullscreenElement||document.webkitFullscreenElement||null; }
function goFullscreen(){ const el=document.documentElement; const req=el.requestFullscreen||el.webkitRequestFullscreen; if(!req||fsElement()) return Promise.resolve(); try{ const p=req.call(el,{navigationUI:'hide'}); return (p&&p.then?p:Promise.resolve()).then(()=>{ if(GAME.touch && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape').catch(()=>{}); }).catch(()=>{}); }catch(e){ return Promise.resolve(); } }
function exitFullscreen(){ const ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex&&fsElement()) try{ ex.call(document); }catch(e){} }
function toggleFullscreen(){ if(fsElement()){ GAME.wantFS=false; exitFullscreen(); } else { GAME.wantFS=true; goFullscreen(); } }
function updateFsLabel(){ const b=document.getElementById('fsbtn'); if(b) b.textContent=fsElement()?'Izađi iz cijelog zaslona':'Cijeli zaslon'; }
function updateRotate(){ const el=document.getElementById('rotate'); if(!el) return; el.classList.toggle('on',!!(GAME.touch && GAME.started && innerHeight>innerWidth*1.05 && !GAME.allowPortrait)); }
function startGame(){ GAME.started=true; GAME.wantFS=true; { const pn=document.getElementById('pname'); const nm=pn?pn.value:''; try{ localStorage.setItem('tuhelj_name',nm); }catch(e){} if(pn) pn.blur(); netStart(nm); } $('start').classList.add('gone'); $('hud').classList.add('on'); { const q=squareSpot(); teleport(q[0],q[1],q[2],q[3]); } /* the story begins on the square */ PLAYER.enabled=true;
  if(GAME.touch){ $('touchui').classList.add('on'); goFullscreen(); setTimeout(updateRotate,400); } else { try{ const p=GAME.renderer.domElement.requestPointerLock(); if(p&&p.catch) p.catch(()=>{ GAME.dragLook=true; UI.toast('Drži lijevu tipku miša i povuci za pogled'); }); }catch(e){ GAME.dragLook=true; } }
  if(!GAME.touch) goFullscreen(); updateRotate();
  UI.toast(GAME.touch?'Krug lijevo — hodanje · čovječuljak — trčanje':'WASD hodanje · Shift trčanje · M karta'); }
function resumeGame(){ GAME.paused=false; $('pause').classList.remove('on'); PLAYER.enabled=true; if(GAME.wantFS && !fsElement()) goFullscreen(); if(!GAME.touch && !GAME.dragLook){ try{ const p=GAME.renderer.domElement.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} } }
function togglePause(on){ GAME.paused=on; PLAYER.enabled=!on; $('pause').classList.toggle('on',on); }
function onLock(locked){ if(locked){ GAME.paused=false; if(!COMBAT.menuOpen) PLAYER.enabled=true; $('pause').classList.remove('on'); } else if(GAME.started && !UI.mapOpen && !GAME.dragLook && !COMBAT.menuOpen){ togglePause(true); } }
/* the world is built only when the player picks NOVA PRIČA on the title screen (light title, less memory on iPhone) */
function mainGo(){ if(GAME.mainP) return GAME.mainP; GAME.mainP=main().catch(e=>{ console.error(e); UI.progress(1,'Greška: '+e.message); }); return GAME.mainP; }
if(/[?&]dev/.test(location.search)||window.__AUTOLOAD) mainGo();
