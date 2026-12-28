/* ===================== real foliage and photo ground =====================
   Leaves cut out of photo scans (Poly Haven, CC0) arranged into branch sprites by tools/make_nature.py.
   Near trees are crowns of ~150 leafy cards with round normals; far trees are one camera-facing card each with a
   picture of the near tree (baked at start), so the ~100k distant trees cost 2 triangles instead of ~70.
   Everything degrades to the old look when models/nature.js is missing. */
const NAT={ok:false,img:{},cards:[]};
async function natureLoad(){ if(/[?&]stari\b/.test(location.search)) return; /* ?stari: the old look, for before/after pictures */ try{
    const P=await Promise.race([loadPackScript('nature'),new Promise(r=>setTimeout(()=>r(null),15000))]); if(!P) return;
    await Promise.all(Object.keys(P.files).map(async k=>{ const im=new Image(); im.src='data:image/webp;base64,'+P.files[k]; await im.decode(); NAT.img[k]=im; })); NAT.ok=!!(NAT.img.leaves&&NAT.img.grass);
  }catch(e){ console.warn('priroda',e); } }
function natCanvas(k,max,wash){ const im=NAT.img[k]; const s=Math.min(1,max/im.width); const c=cvs(Math.round(im.width*s),Math.round(im.height*s)), g=c.getContext('2d'); g.drawImage(im,0,0,c.width,c.height); if(wash){ g.fillStyle=wash; g.fillRect(0,0,c.width,c.height); } return c; }
function natureTextures(){ if(!NAT.ok) return; const S=GAME.touch?512:1024;
  { const t=new THREE.Texture(NAT.img.leaves); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=Math.min(4,ANISO); t.premultiplyAlpha=false; t.needsUpdate=true; TEX.leafAtlas=t; } // straight from the image: a canvas would lose the colour under transparent pixels
  TEX.hedge=mkTex(natCanvas('leafwall',512));
  TEX.grass=mkTex(natCanvas('grass',S),{srgb:false}); TEX.dirt=mkTex(natCanvas('dirt',S),{srgb:false});
  TEX.grassN=mkTex(natCanvas('grass_n',512),{srgb:false}); TEX.dirtN=mkTex(natCanvas('dirt_n',512),{srgb:false});
  for(const [k,n,rep] of [['plaster','plaster',1],['tiles','rooftile',0.56],['plinth','plinth',1]]){ if(!NAT.img[n]) continue; TEX[k]=mkTex(natCanvas(n,S)); TEX[k+'N']=mkTex(natCanvas(n+'_n',512),{srgb:false}); for(const t of [TEX[k],TEX[k+'N']]) t.repeat.set(rep,rep); }
  TEX.asphalt=mkTex(natCanvas('asphalt',S)); TEX.asphaltOld=mkTex(natCanvas('asphalt',S,'rgba(176,172,164,0.2)')); TEX.asphaltN=mkTex(natCanvas('asphalt_n',512),{srgb:false});
}
/* photo relief on the house materials; walls also get broad weather stains so big facades are not one flat colour */
function natureHouses(m){ if(!NAT.ok) return; const set=(mt,map,n,sc,ro)=>{ if(!mt||!map||!n) return; mt.map=map; mt.normalMap=n; mt.normalScale=new THREE.Vector2(sc,sc); if(ro) mt.roughness=ro; mt.needsUpdate=true; };
  set(m.wall,TEX.plaster,TEX.plasterN,0.9,0.95); set(m.roof,TEX.tiles,TEX.tilesN,1.3,0.88); set(m.plinth,TEX.plinth,TEX.plinthN,1.0,0.95);
  glassWindows(m.win); if(m.wood) m.wood.color.setRGB(2.3,2.3,2.3); if(m.soffit) m.soffit.color.setRGB(1.8,1.8,1.8); if(m.metal){ m.metal.metalness=0.25; m.metal.roughness=0.55; m.metal.envMapIntensity=0.8; } // wood was near black, painted metal mirrored the blue sky
  if(m.roof) m.roof.color.setRGB(0.74,0.8,0.86); // fired clay, not orange plastic
  if(m.wall){ m.wall.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','{ vec4 wT=texture2D(map,vMapUv); vec3 wA=textureLod(map,vMapUv,12.0).rgb; diffuseColor.rgb*=mix(wA,wT.rgb,0.42); }\n{ float st=texture2D(map,vMapUv*0.13+0.37).g*0.5+texture2D(map,vMapUv*vec2(0.9,0.06)).g*0.5; diffuseColor.rgb*=clamp(1.0+(st/0.74-1.0)*0.2,0.9,1.04); }'); }; m.wall.customProgramCacheKey=()=>'wallstain'; } }
/* ---- cards: textured quads with a chosen normal direction ---- */
const CELL_UV=[[0,0.5],[0.5,0.5],[0,0],[0.5,0]]; // atlas cells: 0 broadleaf, 1 fir bough, 2 willow strands, 3 asters
function cardGeo(cards){ const n=cards.length; const P=new Float32Array(n*12), N=new Float32Array(n*12), U=new Float32Array(n*8), C=new Float32Array(n*12), I=new Uint32Array(n*6); const v=new THREE.Vector3();
  cards.forEach((c,i)=>{ const [px,py]=c.pivot||[0.5,0.5]; const uv=CELL_UV[c.cell||0], e=0.004;
    [[0,0],[1,0],[1,1],[0,1]].forEach(([a,b],k)=>{ v.set((a-px)*c.w,(b-py)*c.h,0).applyQuaternion(c.q).add(c.p); const o=(i*4+k)*3; P[o]=v.x; P[o+1]=v.y; P[o+2]=v.z;
      const nn=c.center?v.clone().sub(c.center).normalize():c.n; N[o]=nn.x; N[o+1]=nn.y; N[o+2]=nn.z; const s=c.shade===undefined?1:c.shade, q=c.col; C[o]=s*(q?q.r:1); C[o+1]=s*(q?q.g:1); C[o+2]=s*(q?q.b:1);
      const f=c.flip?1-a:a; U[(i*4+k)*2]=uv[0]+e+f*(0.5-2*e); U[(i*4+k)*2+1]=uv[1]+e+b*(0.5-2*e); });
    I.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6); });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeBoundingSphere(); return g; }
const _ZA=new THREE.Vector3(0,0,1);
function faceQ(n,roll){ return new THREE.Quaternion().setFromUnitVectors(_ZA,n).multiply(new THREE.Quaternion().setFromAxisAngle(_ZA,roll)); }
/* leafy shell over a set of round lumps [x,y,z,r] */
function leafShell(lumps,count,size,seed,center,y0,y1,flat=0.9){ const r=mulberry32(seed), out=[]; const area=lumps.reduce((s,l)=>s+l[3]*l[3],0);
  for(const [lx,ly,lz,lr] of lumps){ const n=Math.round(count*lr*lr/area); for(let i=0;i<n;i++){ const u=1-2*(i+0.5)/n, a=i*2.39996+r()*0.7, s=Math.sqrt(1-u*u); const d=new THREE.Vector3(Math.cos(a)*s,u,Math.sin(a)*s); const k=lr*(0.72+0.3*r());
      const p=new THREE.Vector3(lx+d.x*k,ly+d.y*k*flat,lz+d.z*k); if(lumps.some(L=>L[0]!==lx&&Math.hypot(p.x-L[0],(p.y-L[1])/flat,p.z-L[2])<L[3]*0.6)) continue;
      const nn=d.clone().add(new THREE.Vector3(r()-0.5,r()-0.5,r()-0.5).multiplyScalar(1.3)).normalize(); const sz=size*(0.8+0.5*r()); const h=clamp((p.y-y0)/(y1-y0),0,1); const depth=clamp((k/lr-0.72)/0.3,0,1);
      out.push({p,q:faceQ(nn,r()*TAU),w:sz,h:sz,cell:0,center,flip:r()<0.5,shade:lerp(0.5,1.12,h*0.7+depth*0.3)*(0.9+0.2*r())}); } }
  return out; }
function natureTemplates(T){
  T.broadCrown=cardGeo(leafShell([[0,0.6,0,0.25],[0.16,0.5,0.07,0.18],[-0.15,0.54,-0.09,0.19],[0.04,0.76,-0.07,0.17],[-0.06,0.43,0.15,0.17],[0.08,0.47,-0.17,0.16],[-0.1,0.7,0.09,0.15]],GAME.touch?105:165,GAME.touch?0.235:0.195,5,new THREE.Vector3(0,0.5,0),0.28,0.92));
  { const r=mulberry32(21), c=[]; const L=13; for(let l=0;l<L;l++){ const t=l/(L-1), y=0.11+0.83*t, len=0.205*Math.pow(1-t,0.85)+0.03, n=t>0.85?4:6; for(let k=0;k<n;k++){ const a=l*2.4+k/n*TAU+(r()-0.5)*0.35; const dir=new THREE.Vector3(Math.cos(a),-0.28+0.5*t,Math.sin(a)).normalize(); const side=new THREE.Vector3(-Math.sin(a),0,Math.cos(a)); const up=new THREE.Vector3().crossVectors(side,dir).normalize(); if(up.y<0) up.negate(); const roll=(k%2?1:-1)*(0.55+0.4*r()); const Y=up.clone().multiplyScalar(Math.cos(roll)).add(side.clone().multiplyScalar(Math.sin(roll))); const Z=new THREE.Vector3().crossVectors(dir,Y);
        const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir,Y,Z)); const ln=len*(0.85+0.3*r()); c.push({p:new THREE.Vector3(0,y+(r()-0.5)*0.03,0),q,w:ln*1.08,h:ln*1.05,pivot:[0.02,0.64],cell:1,n:new THREE.Vector3(dir.x,0.55,dir.z).normalize(),shade:lerp(0.8,1.25,t)*(0.88+0.24*r())}); } }
    T.conCrown=cardGeo(c); }
  T.bush=cardGeo(leafShell([[0,0.42,0,0.4],[0.26,0.33,0.1,0.28],[-0.24,0.36,-0.12,0.3],[0.05,0.6,-0.12,0.26]],GAME.touch?44:64,0.42,9,new THREE.Vector3(0,0.2,0),0,0.9));
  const plane=(w,col)=>{ const g=new THREE.PlaneGeometry(w,1); g.translate(0,0.5,0); const uv=g.attributes.uv; for(let i=0;i<4;i++) uv.setXY(i,(col+0.5+(uv.getX(i)-0.5)*w)/3,uv.getY(i)*0.5); const c=new Float32Array(12).fill(1); g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; };
  T.broadFar=plane(1,0); T.conFar=plane(0.56,1); T.bushFar=plane(1,2);
}
/* leaves keep their round normal on both faces, and do not thin out with distance (alpha grows with the mip level) */
function leafShader(m,size){ const prev=m.onBeforeCompile, key=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null; m.onBeforeCompile=(sh,r)=>{ if(prev) prev(sh,r); sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=0.08; reflectedLight.indirectSpecular*=0.25; /* leaves are not plastic */').replace('#include <map_fragment>',`#include <map_fragment>
{ vec2 lx=dFdx(vMapUv*${size.toFixed(1)}), ly=dFdy(vMapUv*${size.toFixed(1)}); diffuseColor.a*=1.0+max(0.0,0.5*log2(max(dot(lx,lx),dot(ly,ly))))*0.3; }`); }; m.customProgramCacheKey=()=>(key?key():'')+'|leaf'+size; return m; }
/* picture of each near tree (2 views) -> texture for the far cards */
function bakeImpostors(T){ const R=GAME.renderer, S=GAME.touch?192:256, W=S*3, H=S*2; const rt=new THREE.WebGLRenderTarget(W,H,{depthBuffer:true}); const sc=new THREE.Scene(); const cam=new THREE.OrthographicCamera(-0.5,0.5,1,0,0.1,10); cam.position.set(0,0,5); cam.updateMatrixWorld();
  const gam=m=>{ m.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor=vec4(pow(gl_FragColor.rgb,vec3(1.0/2.2)),1.0);'); }; return m; };
  const leaf=gam(new THREE.MeshBasicMaterial({map:TEX.leafAtlas,vertexColors:true,alphaTest:0.4,side:THREE.DoubleSide})), bark=gam(new THREE.MeshBasicMaterial({color:0x6d5b4a}));
  const old=R.getRenderTarget(), oc=R.getClearColor(new THREE.Color()).clone(), oa=R.getClearAlpha(), ac=R.autoClear; R.setRenderTarget(rt); R.setClearColor(0x000000,0); R.autoClear=false; R.clear(); rt.scissorTest=true;
  [[T.broadCrown,T.broadTrunk],[T.conCrown,T.conTrunk],[T.bush,null]].forEach(([crown,trunk],c)=>{ for(let v=0;v<2;v++){ sc.clear(); const g=new THREE.Group(); g.rotation.y=v*1.9; g.add(new THREE.Mesh(crown,leaf)); if(trunk) g.add(new THREE.Mesh(trunk,bark)); sc.add(g); rt.viewport.set(c*S,v*S,S,S); rt.scissor.set(c*S,v*S,S,S); R.setRenderTarget(rt); R.render(sc,cam); } });
  const px=new Uint8Array(W*H*4); R.readRenderTargetPixels(rt,0,0,W,H,px); R.setRenderTarget(old); R.setClearColor(oc,oa); R.autoClear=ac; rt.dispose(); leaf.dispose(); bark.dispose();
  for(let c=0;c<3;c++) for(let v=0;v<2;v++){ let r=0,g=0,b=0,n=0; const each=f=>{ for(let y=v*S;y<(v+1)*S;y++) for(let x=c*S;x<(c+1)*S;x++) f((y*W+x)*4); }; each(k=>{ if(px[k+3]>127){ r+=px[k]; g+=px[k+1]; b+=px[k+2]; n++; } }); if(n) each(k=>{ if(px[k+3]<=127){ px[k]=r/n; px[k+1]=g/n; px[k+2]=b/n; px[k+3]=0; } }); }
  const t=new THREE.DataTexture(px,W,H,THREE.RGBAFormat); t.colorSpace=THREE.SRGBColorSpace; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=2; t.needsUpdate=true; return t; }
function impostorMaterial(tex){ const m=new THREE.MeshStandardMaterial({map:tex,vertexColors:true,alphaTest:0.4,roughness:0.92,metalness:0,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{ sh.uniforms.uPlayer=VEG.uniforms.uPlayer; sh.uniforms.uLodR=VEG.uniforms.uLodR;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uPlayer; uniform float uLodR;\nvec3 iC(){ return (instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz; } vec3 iD(){ vec2 d=cameraPosition.xz-iC().xz; float l=max(length(d),0.001); return vec3(d.x/l,0.0,d.y/l); }')
      .replace('#include <uv_vertex>','#include <uv_vertex>\n{ vec3 c0=iC(); vMapUv.y+=step(0.5,fract(c0.x*0.371+c0.z*0.173))*0.5; }')
      .replace('#include <beginnormal_vertex>','vec3 fD=iD(); vec3 fR=vec3(fD.z,0.0,-fD.x); vec3 objectNormal=normalize(fR*position.x*2.2+vec3(0.0,(position.y-0.35)*1.5+0.35,0.0)+fD*0.55);\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(1.0,0.0,0.0);\n#endif')
      .replace('#include <begin_vertex>','vec3 transformed=iD(); transformed=vec3(transformed.z,0.0,-transformed.x)*position.x*(fract(iC().x*1.7)<0.5?-1.0:1.0)+vec3(0.0,position.y,0.0); if(distance(iC().xz,uPlayer.xz)<uLodR) transformed=vec3(0.0);'); };
  m.customProgramCacheKey=()=>'impostor'; return leafShader(m,GAME.touch?576:768); }

/* no grass through paved yards. Done after the trees are placed, so nobody's trees move */
function maskPaved(){ const g=GROUND.painter; if(!g||typeof PAVED==='undefined') return; g.m.fillStyle='rgb(0,255,0)'; g.m.strokeStyle='rgb(0,255,0)'; g.m.lineWidth=0.8*g.sm; for(const P of PAVED){ g.poly(g.m,P,g.pm); g.m.fill(); g.m.stroke(); } GROUND.mix.needsUpdate=true; }

/* ---- single plants placed by hand (ivy, asters, willows, planted trees) ---- */
function plantCard(o){ NAT.cards.push(o); }
function plantLeafBall(x,y,z,R,n,hex,seed,size,flat=0.9){ const col=new THREE.Color(hex); const c=new THREE.Vector3(x,y-R*0.4,z); for(const k of leafShell([[0,0,0,1]],n,size/R,seed,new THREE.Vector3(),-1,1,flat)){ k.p.multiplyScalar(R).add(new THREE.Vector3(x,y,z)); k.w*=R; k.h*=R; k.center=c; k.col=col; NAT.cards.push(k); } }
function plantAster(x,y,z,s,seed,col){ const r=mulberry32(seed); for(let k=0;k<2;k++){ const a=r()*TAU+k*1.57; plantCard({p:new THREE.Vector3(x,y-0.03,z),q:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a),w:s*1.1,h:s,pivot:[0.5,0],cell:3,n:new THREE.Vector3(0,1,0),col,flip:r()<0.5,shade:0.85+0.3*r()}); } }
function plantIvy(x,y,z,h,R,seed){ const r=mulberry32(seed), n=Math.round(h*22), col=new THREE.Color('#5f8a3c'); for(let i=0;i<n;i++){ const t=(i+0.5)/n, a=i*2.4, rr=R*(0.75+0.45*Math.sin(t*9+1)*0.5+0.3*r()); const d=new THREE.Vector3(Math.cos(a),0.15,Math.sin(a)).normalize(); const s=0.34+0.22*r(); plantCard({p:new THREE.Vector3(x+Math.cos(a)*rr,y+t*h,z+Math.sin(a)*rr),q:faceQ(d.clone().add(new THREE.Vector3((r()-0.5)*0.9,(r()-0.5)*0.9,(r()-0.5)*0.9)).normalize(),r()*TAU),w:s,h:s,cell:0,n:d,col,shade:0.6+0.5*r()}); } }
function plantWillow(x,y,z,H,seed){ const r=mulberry32(seed), col=new THREE.Color('#76873f'), up=new THREE.Vector3(0,1,0); const R=H*0.42;
  for(let i=0;i<150;i++){ const a=i*2.39996, k=Math.sqrt((i+0.5)/150), rad=R*k; const top=H*(0.98-0.3*k*k)+(r()-0.5)*0.5; const len=(k<0.55?H*0.3:H*(0.46+0.2*r())); const d=new THREE.Vector3(Math.cos(a),0,Math.sin(a)); const q=new THREE.Quaternion().setFromAxisAngle(up,Math.atan2(d.x,d.z)+(r()-0.5)*1.1); plantCard({p:new THREE.Vector3(x+d.x*rad,y+top,z+d.z*rad),q,w:1.5+0.7*r(),h:Math.min(len,top-0.5),pivot:[0.5,1],cell:2,n:new THREE.Vector3(d.x*k,0.6,d.z*k).normalize(),col,flip:r()<0.5,shade:lerp(0.62,1.12,k)*(0.88+0.24*r())}); }
  plantLeafBall(x,y+H*0.82,z,R*0.72,46,'#728339',seed+3,1.7,0.5); }
function natureFlush(scene){ if(!NAT.ok||!NAT.cards.length) return; const by=new Map(); for(const c of NAT.cards){ const k=Math.floor(c.p.x/90)+'|'+Math.floor(c.p.z/90); let a=by.get(k); if(!a) by.set(k,a=[]); a.push(c); }
  const m=leafShader(new THREE.MeshStandardMaterial({map:TEX.leafAtlas,alphaTest:0.42,side:THREE.DoubleSide,vertexColors:true,roughness:0.85,metalness:0}),1024); foliageFill(m); for(const a of by.values()){ const o=new THREE.Mesh(cardGeo(a),m); o.castShadow=true; o.receiveShadow=true; o.matrixAutoUpdate=false; o.__pf=true; scene.add(o); } NAT.cards.length=0; }
