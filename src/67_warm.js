/* ===================== nothing is prepared in the middle of the game =====================
   A material that first appears (or changes its textures) during play makes the graphics chip translate a new shader:
   the picture stood still for 0.3–0.6 s each time (measured in the browser's graphics process). Everything that used to
   be created on first need is created here, while the title is still on, and every shader is drawn once out of sight. */
function prewarmMake(){ for(const f of [()=>nightLights(),()=>waterInit(),()=>intTick(0),()=>lifeTick(0),()=>giverMarks(),()=>heliInit(),()=>lookTick(0),()=>rainTick(0)]) try{ f(); }catch(e){} }
/* one mesh per shader is drawn once into the target of the game, wherever it is in the village */
function prewarmDraw(){ const R=GAME.renderer, sc=GAME.scene, cam=GAME.camera, seen=new Set(), rep=[], hid=[], lay=[]; const c2=cam.clone(); c2.layers.set(6);
  sc.traverse(o=>{ if(o.isLight){ lay.push([o,o.layers.mask]); o.layers.enable(6); return; } if(!o.material||!(o.isMesh||o.isPoints||o.isLine||o.isSprite)) return; if(o.isInstancedMesh&&!o.count) return; let nw=false; for(const m of [].concat(o.material)){ const p=R.properties.get(m).currentProgram, k=p?p.id+'|'+(o.isSkinnedMesh?1:0)+(m.side)+(m.transparent?1:0):null; if(!k||seen.has(k)) continue; seen.add(k); nw=true; } if(nw) rep.push(o); });
  for(const o of rep){ lay.push([o,o.layers.mask]); o.layers.enable(6); hid.push([o,'frustumCulled',o.frustumCulled]); o.frustumCulled=false; for(let p=o;p&&p!==sc;p=p.parent) if(!p.visible){ hid.push([p,'visible',false]); p.visible=true; } }
  const rt=R.getRenderTarget(), up=R.shadowMap.needsUpdate; try{ R.shadowMap.needsUpdate=false; R.setRenderTarget(POST.enabled?POST.rt:null); R.render(sc,c2); }finally{ R.shadowMap.needsUpdate=up; R.setRenderTarget(rt); for(const [o,m] of lay) o.layers.mask=m; for(const [o,k,v] of hid.reverse()) o[k]=v; } SHC.warm=(SHC.warm||0)+rep.length; return rep.length; }
{ const _tw=ttWarm; ttWarm=function(){ prewarmMake(); _tw(); try{ prewarmDraw(); }catch(e){ console.warn('priprema slike',e); } }; }
