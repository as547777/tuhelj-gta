/* ===================== two shadow maps: what stands still / what moves =====================
   The whole village used to be redrawn into the shadow map every frame. (Redrawing it every second frame was tried
   before and felt jerky.) Now houses, trees, fences and parked cars are drawn only when you have moved a few metres,
   the sun has moved, or one of them changed; people, driven cars and other moving things have a small map of their
   own round you, drawn every frame. The second light is black: it only carries that map, and the shader below
   uses its shadow on the light of the real sun. */
const SHC={S:[],D:[],n:0,off:false,dirty:true,c:new THREE.Vector3(1e9,0,0),dir:new THREE.Vector3(),t:0,R:30};
{ const C=THREE.ShaderChunk, a=C.lights_fragment_begin.indexOf('\t#pragma unroll_loop_start',C.lights_fragment_begin.indexOf('NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )')), e='#pragma unroll_loop_end', b=C.lights_fragment_begin.indexOf(e,a)+e.length;
  C.lights_fragment_begin=C.lights_fragment_begin.slice(0,a)+`
	directionalLight = directionalLights[ 0 ];
	getDirectionalLightInfo( directionalLight, directLight );
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	if ( directLight.visible && receiveShadow ) {
		directionalLightShadow = directionalLightShadows[ 0 ];
		float shE = directionalLightShadow.shadowRadius, shF = smoothstep( shE * 0.72, shE, length( vViewPosition ) ); /* the far edge fades; the soft filter does not use the radius, so it carries that distance */
		float shS = getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );
		shS = mix( shS, 1.0, shF );
		#if NUM_DIR_LIGHT_SHADOWS > 1
		directionalLightShadow = directionalLightShadows[ 1 ];
		shS = min( shS, getShadow( directionalShadowMap[ 1 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 1 ] ) );
		#endif
		directLight.color *= shS;
	}
	#endif
	RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
`+C.lights_fragment_begin.slice(b); }
function shcInit(){ const sun=SKY.sun; if(!sun||SHC.light) return; const l=new THREE.DirectionalLight(0x000000,0); l.castShadow=true; l.name='sjena ljudi'; const r=SHC.R, c=l.shadow.camera; c.left=c.bottom=-r; c.right=c.top=r; c.near=1; c.far=160; c.updateProjectionMatrix(); const s=GAME.touch?1024:2048; l.shadow.mapSize.set(s,s); l.shadow.bias=-0.0006; l.shadow.normalBias=0.03; GAME.scene.add(l); GAME.scene.add(l.target); SHC.light=l;
  const flip=(L,on)=>{ for(const e of L) e.o.castShadow=on; };
  const us=sun.shadow.updateMatrices.bind(sun.shadow), ud=l.shadow.updateMatrices.bind(l.shadow);
  sun.shadow.updateMatrices=function(a,b){ if(!SHC.off){ flip(SHC.S,true); flip(SHC.D,false); for(const e of SHC.S) e.pend=false; SHC.n++; } us(a,b); };
  l.shadow.updateMatrices=function(a,b){ if(!SHC.off){ for(const e of SHC.S) e.o.castShadow=!!e.pend; flip(SHC.D,true); } ud(a,b); }; }
/* the still map is drawn a slice per frame into a second picture, which takes over when it is finished.
   Drawn at once it took 10-50 ms, and in a fast car that happened every half second: that was the stutter. */
const SHB={on:false,next:0,q:[],k:0,g:new THREE.Group(),n:0};
function shbStart(){ const sun=SKY.sun, sh=sun.shadow; let l=SHB.l; if(!l){ l=SHB.l=new THREE.DirectionalLight(0xffffff,1); l.name='sjena u dijelovima'; l.shadow.autoUpdate=false; const sm=GAME.renderer.shadowMap, r0=sm.render.bind(sm); SHB.r=r0; sm.render=function(L,sc,cam){ r0(L,sc,cam); if(SHB.on&&L.includes(SKY.sun)) shbSlice(cam); }; }
  const s=l.shadow, a=s.camera, b=sh.camera; if(s.map&&(s.map.width!==sh.map.width)){ s.map.dispose(); s.map=null; } s.mapSize.copy(sh.mapSize); s.bias=sh.bias; s.normalBias=sh.normalBias; a.left=b.left; a.right=b.right; a.top=b.top; a.bottom=b.bottom; a.near=b.near; a.far=b.far; a.updateProjectionMatrix();
  l.position.copy(sun.position); l.target.position.copy(sun.target.position); l.updateMatrixWorld(); l.target.updateMatrixWorld(); s.updateMatrices(l); const F=s.getFrustum(); const L=[]; let w=0; for(const e of SHC.S){ const o=e.o; e.inMap=true; if(!(o.layers.mask&1)||!shcSeen(o)||(o.isInstancedMesh&&!o.count)||(o.frustumCulled&&!F.intersectsObject(o))) continue; const g=o.geometry, n=Math.min(g.index?g.index.count:g.attributes.position.count,g.drawRange.count)/3*(o.isInstancedMesh?o.count:1), c=1+n/3000; L.push([o,c]); w+=c; }
  const N=8, q=[[]]; let c=0; for(const [o,k] of L){ if(c>w/N&&q.length<N){ q.push([]); c=0; } q[q.length-1].push(o); c+=k; } SHB.q=q; SHB.k=0; SHB.on=true; }
function shbSlice(cam){ const R=GAME.renderer, L=SHB.q[SHB.k], s=SHB.l.shadow, clear=R.clear; for(const o of L) o.castShadow=true; SHB.g.children=L; R.shadowMap.needsUpdate=true; /* without this the renderer skips the whole call */ if(SHB.k) R.clear=()=>{}; s.needsUpdate=true; try{ SHB.r([SHB.l],SHB.g,cam); }finally{ R.clear=clear; SHB.g.children=[]; for(const o of L) if(o.__shc&&!o.__shc.pend&&!SHC.D.includes(o.__shc)) o.castShadow=false; }
  if(++SHB.k<SHB.q.length) return; const sh=SKY.sun.shadow, m=sh.map; sh.map=s.map; s.map=m; sh.matrix.copy(s.matrix); SHB.on=false; SHB.n++; SHB.next=performance.now()+300; for(const e of SHC.S) if(e.inMap){ e.inMap=false; if(e.pend){ e.pend=false; e.o.castShadow=false; } } }
const shcSame=(e,m)=>{ const a=m.elements, b=e.m; return Math.abs(a[12]-b[0])<0.004&&Math.abs(a[13]-b[1])<0.004&&Math.abs(a[14]-b[2])<0.004&&Math.abs(a[0]-b[3])<0.002&&Math.abs(a[2]-b[4])<0.002&&Math.abs(a[5]-b[5])<0.002; };
const shcPut=e=>{ const a=e.o.matrixWorld.elements; e.m=[a[12],a[13],a[14],a[0],a[2],a[5]]; e.v=e.o.isInstancedMesh?e.o.instanceMatrix.version:0; };
const shcSeen=o=>{ for(let p=o;p;p=p.parent){ if(!p.visible) return false; if(p===GAME.scene) return true; } return false; };
function shcScan(){ /* anything new that casts a shadow starts as "moving"; two seconds without a move and it joins the still ones */
  GAME.scene.traverse(o=>{ if(!o.isMesh||o.__shc||!o.castShadow) return; const e={o,moves:0,skin:!!o.isSkinnedMesh}; o.__shc=e; shcPut(e); if(o.userData.treeCell){ e.cell=true; e.pend=true; SHC.S.push(e); SHC.dirty=true; } else SHC.D.push(e); });
  const D=[]; for(const e of SHC.D){ if(!shcSeen(e.o)){ if(shcRoot(e.o)) D.push(e); else e.o.__shc=null; continue; } if(!e.skin&&e.moves<4&&e.seen&&shcSame(e,e.o.matrixWorld)&&(!e.o.isInstancedMesh||e.o.instanceMatrix.version===e.v)){ SHC.S.push(e); e.pend=true; SHC.dirty=true; } else { e.seen=true; shcPut(e); D.push(e); } } SHC.D=D; }
const shcRoot=o=>{ for(let p=o;p;p=p.parent) if(p===GAME.scene) return true; return false; };
function shcWatch(){ const S=SHC.S; let out=false; const k0=SHC.i=((SHC.i||0)+1)%12; for(let i=0;i<S.length;i++){ const e=S[i]; if(e.cell) continue; if(e.o.isInstancedMesh){ if(e.o.instanceMatrix.version!==e.v){ e.v=e.o.instanceMatrix.version; SHC.dirty=true; } } if(!shcSame(e,e.o.matrixWorld)||(i%12===k0&&!shcSeen(e.o))){ e.moves++; e.out=true; e.seen=false; out=true; } }
  if(out){ SHC.S=S.filter(e=>{ if(!e.out) return true; e.out=false; e.o.castShadow=true; shcPut(e); SHC.D.push(e); return false; }); SHC.dirty=true; } }
{ const _us=updateSun, v=new THREE.Vector3();
  updateSun=function(p){ const sun=SKY.sun; if(!GAME.scene) return _us(p); shcInit(); const l=SHC.light, sh=sun.shadow;
    if(SHC.off){ if(SHC.S.length||SHC.D.length){ for(const e of SHC.S.concat(SHC.D)){ e.o.castShadow=true; e.o.__shc=null; } SHC.S=[]; SHC.D=[]; } sh.autoUpdate=true; l.shadow.autoUpdate=false; l.shadow.needsUpdate=!l.shadow.map; SHC.dirty=true; SHC.t=0; return _us(p); }
    const now=performance.now(); if(now>SHC.t){ SHC.t=now+2000; shcScan(); } shcWatch(); sh.autoUpdate=false; l.shadow.autoUpdate=true;
    const sd=sunDirFor(GAME.hour), R0=SKY.shadowR; if(!SHB.on&&sd.dot(SHC.dir)<0.9999985) SKY.dir=sd; const sp=PLAYER.driving?Math.abs(PLAYER.driving.st.v||0):0, M=R0*0.09+Math.min(R0*0.07,sp*0.3), far=SHC.c.distanceToSquared(p); sh.radius=R0*0.84-4; if(!sh.map||SHC.dir.lengthSq()<0.5||far>1600){ SHC.dirty=false; SHC.c.copy(p); SHC.dir.copy(SKY.dir); SHB.on=false; _us(p); sh.needsUpdate=true; } else if(!SHB.on&&((SHC.dirty&&now>SHB.next)||far>M*M||SHC.dir.dot(SKY.dir)<0.9999985)){ SHC.dirty=false; SHC.c.copy(p); SHC.dir.copy(SKY.dir); _us(p); shbStart(); }
    /* the small map sits a little ahead of you, where you look */ GAME.camera.getWorldDirection(v); v.y=0; v.normalize().multiplyScalar(SHC.R*0.55).add(p); const tex=2*SHC.R/l.shadow.mapSize.x, d=SKY.dir;
    _sr.set(0,1,0).cross(_sv.copy(d).negate()).normalize(); _su.copy(_sv).cross(_sr).normalize(); const a=Math.round(v.dot(_sr)/tex)*tex, b=Math.round(v.dot(_su)/tex)*tex, c=v.dot(_sv); l.target.position.set(0,0,0).addScaledVector(_sr,a).addScaledVector(_su,b).addScaledVector(_sv,c); l.position.copy(l.target.position).addScaledVector(d,80); l.target.updateMatrixWorld(); }; }
{ const _rn=rebuildNearTrees; rebuildNearTrees=function(x,z){ const n=VEG.cells?VEG.cells.size:0, a=VEG.onCells; _rn(x,z); if(VEG.cells.size!==n) SHC.t=0; /* new fields join the still map at once */ if(!a||a.size!==VEG.onCells.size||[...VEG.onCells].some(k=>!a.has(k))) SHC.dirty=true; }; }
