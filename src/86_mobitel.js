/* ===================== phones: memory, a second chance after a crash, and a quiet village =====================
   · Once a picture is on the graphics chip its canvas is emptied (the browser otherwise keeps both).
   · If the tab was closed by the phone while playing (no goodbye was written), the next start is lighter by itself:
     half-size ground, no small details far from the centre, lower resolution. Postavke → Grafika brings it back.
   · No sound that never stops: crickets chirp now and then instead of one endless high tone, rain is a soft patter. */
const MOB={freed:0,done:false,keep:new Set(['waterN','winM'])};
try{ if(GAME.touch){ if(localStorage.getItem('tuhelj_radi')==='1'){ localStorage.setItem('tuhelj_lagano','1'); MOB.crash=true; } localStorage.removeItem('tuhelj_radi'); GAME.lite=localStorage.getItem('tuhelj_lagano')==='1'; } }catch(e){}
function mobFlag(on){ try{ if(!GAME.touch) return; if(on) localStorage.setItem('tuhelj_radi','1'); else localStorage.removeItem('tuhelj_radi'); }catch(e){} }
addEventListener('pagehide',()=>mobFlag(false)); document.addEventListener('visibilitychange',()=>mobFlag(!document.hidden&&!!GAME.mainP));
{ const _mg=mainGo; mainGo=function(){ if(!GAME.mainP&&!document.hidden) mobFlag(true); return _mg(); }; }
{ const _dq=detectQuality; detectQuality=function(){ return GAME.lite&&GAME.qPref===undefined?0:_dq(); }; }
{ const _pg=paintGround; paintGround=function(w){ _pg(GAME.lite?1024:w); }; }
/* light mode: fences, sills and hedges only near the centre */
{ const _g=ChunkSet.prototype.get, far=new Set(['metal','trim','cloth','soffit','hedge','gutter']), bin=new GB(); bin._v=function(){}; ChunkSet.prototype.get=function(k,x,z){ if(GAME.lite&&far.has(k)&&Math.hypot(x-CENTER[0],z-CENTER[1])>650) return bin; return _g.call(this,k,x,z); }; }
function mobFree(){ if(MOB.done||!GAME.touch) return; MOB.done=true; const R=GAME.renderer, busy=new Set(), up=[]; for(const k in TEX){ const t=TEX[k]; if(!t||!t.isTexture||!(t.image instanceof HTMLCanvasElement)) continue; const p=R.properties.get(t); if(MOB.keep.has(k)||!p.__webglTexture||p.__version!==t.version) busy.add(t.image); else up.push(t); }
  if(GROUND.alb&&R.properties.get(GROUND.alb).__webglTexture) up.push(GROUND.alb); for(const t of up){ const c=t.image; if(busy.has(c)||!c.width||c===(MAP&&MAP.c)) continue; MOB.freed+=c.width*c.height*4; c.width=c.height=0; } }
{ const _pt=perfTick; perfTick=function(dt){ _pt(dt); if(!MOB.done&&GAME.started&&DET.done){ MOB.t=(MOB.t||0)+dt; if(MOB.t>5) try{ mobFree(); }catch(e){ MOB.done=true; console.warn('čišćenje',e); } } if(MOB.crash&&GAME.started&&GAME.time>6){ MOB.crash=false; UI.toast('Igra se prošli put zatvorila sama, pa je uključen lakši prikaz. Vraća se u Postavkama.'); } }; }
/* the graphics chip was taken away and given back: the copies are gone, so start again from the save */
{ const _m=main; main=async function(){ const r=await _m(); if(GAME.touch&&GAME.renderer) GAME.renderer.domElement.addEventListener('webglcontextrestored',()=>{ try{ owSave(); }catch(e){} mobFlag(false); location.reload(); }); return r; }; }

/* ---- sound ---- */
cricketsInit=function(){ SND.cricket={out:{gain:{value:0,setTargetAtTime(){}}},o:{frequency:{setTargetAtTime(){}}},t:4}; };
function chirp(v){ const C=AUD.ctx; let t=C.currentTime+0.03; const f=3600+Math.random()*700, n=3+Math.floor(Math.random()*3); const o=C.createOscillator(), g=C.createGain(); o.type='sine'; o.frequency.value=f; g.gain.setValueAtTime(0,t); for(let i=0;i<n;i++){ g.gain.linearRampToValueAtTime(v,t+0.012); g.gain.linearRampToValueAtTime(0,t+0.04); t+=0.055; g.gain.setValueAtTime(0,t); } o.connect(g); g.connect(sndOut()); o.start(); o.stop(t+0.05); }
{ const _am=ambientTick; ambientTick=function(dt){ _am(dt); const K=SND.cricket; if(!K||!sndOk()||!GAME.started) return; const h=GAME.hour; if((h>20.8||h<4.8)&&!INSIDE&&!PLAYER.driving&&!PLAYER.heli&&OW.rain<0.2){ K.t-=dt; if(K.t<=0){ K.t=5+Math.random()*11; chirp(0.006); } } }; }
/* choosing the quality yourself ends the light mode */
{ const _sq=setQuality; setQuality=function(q){ if(GAME.lite&&q>0&&GAME.started){ GAME.lite=false; try{ localStorage.removeItem('tuhelj_lagano'); }catch(e){} UI.toast('Puna grafika vraća se kod idućeg pokretanja igre'); } return _sq(q); }; }
