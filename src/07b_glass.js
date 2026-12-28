/* ===================== windows with depth, glass that mirrors the sky and hills, car paint and number plates =====================
   The window atlas gets a mask of its panes (TEX.winM). In the shader the picture behind a pane slides with the view, so curtains
   sit behind the glass and the frame shades them; the pane mirrors the surroundings, and at night only some windows are lit. */
const PANES={frames:[]};
function winRand(x,z){ const s=Math.sin(x*12.9898+z*78.233)*43758.5453; const a=s-Math.floor(s), b=(a*97.13)%1, c=(a*31.7+0.37)%1; return new THREE.Color(a,b,c); }
const FRAMED=/^(roller|modern|old4|attic|shut_|school)/;
function winFrame(si,f,cx,cz,yb,W,H,name,rnd){ if(!FRAMED.test(name)||GAME.touch) return; const p=f(cx,0,cz); if(Math.hypot(p[0]-CENTER[0],p[2]-CENTER[1])>420&&Math.hypot(p[0]+460,p[2]+140)>160) return; const r=f(cx+si.r[0],0,cz+si.r[1]), n=f(cx+si.n[0],0,cz+si.n[1]); PANES.frames.push({p,r:[r[0]-p[0],r[2]-p[2]],n:[n[0]-p[0],n[2]-p[2]],y:yb,W:name.startsWith('shut_')?W*0.54:W,H,c:rnd.r}); }
function glassFlush(scene){ if(!PANES.frames.length) return; const gb=new GB(), C=[lin('#f3f0e8'),lin('#e6ddca'),lin('#d9d5cc')]; for(const o of PANES.frames){ const T=(x,y,z)=>[o.p[0]+o.r[0]*x+o.n[0]*z,y,o.p[2]+o.r[1]*x+o.n[1]*z]; const c=C[Math.floor(o.c*3)%3], w=o.W/2, b=0.085, z0=-0.05, z1=0.06;
    gb.box(T,-w-b,-w+0.02,o.y,o.y+o.H+b,z0,z1,c,1); gb.box(T,w-0.02,w+b,o.y,o.y+o.H+b,z0,z1,c,1); gb.box(T,-w-b-0.03,w+b+0.03,o.y+o.H-0.02,o.y+o.H+b+0.02,z0,z1+0.02,c,1); }
  const m=new THREE.Mesh(gb.geometry(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.85,side:THREE.DoubleSide})); m.castShadow=m.receiveShadow=true; m.matrixAutoUpdate=false; m.__pf=true; scene.add(m); PANES.n=PANES.frames.length; PANES.frames.length=0; }
function glassWindows(m){ if(!m||!TEX.winM) return; m.roughness=0.62; m.onBeforeCompile=sh=>{ sh.uniforms.uGM={value:TEX.winM};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 color; varying vec3 vWc,vWpos,vWn;').replace('#include <fog_vertex>','#include <fog_vertex>\nvWc=color; vWpos=(modelMatrix*vec4(transformed,1.0)).xyz; vWn=mat3(modelMatrix)*normal;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uGM; varying vec3 vWc,vWpos,vWn;')
      .replace('#include <map_fragment>',`vec4 wS=texture2D(map,vMapUv); float wG=smoothstep(0.3,0.7,texture2D(uGM,vMapUv).r);
{ vec3 V=normalize(cameraPosition-vWpos), N=normalize(vWn), T=normalize(vec3(N.z,0.0001,-N.x)); vec3 px=dFdx(vWpos), py=dFdy(vWpos); vec2 ux=dFdx(vMapUv), uy=dFdy(vMapUv); float dt=ux.x*uy.y-uy.x*ux.y; vec3 dPu=(px*uy.y-py*ux.y)*sign(dt); float sg=dot(dPu,T)<0.0?-1.0:1.0;
  float vn=max(dot(V,N),0.28); vec2 o=-vec2(dot(V,T)*sg,V.y)/vn*0.085*0.0537; float g2=smoothstep(0.3,0.7,texture2D(uGM,vMapUv+o).r); vec3 ins=texture2D(map,vMapUv+o).rgb; wS.rgb=mix(wS.rgb,ins*mix(0.22,0.78,g2),wG); }
diffuseColor*=wS;`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.08,wG);')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=wG*(0.45+1.5*wS.rgb)*step(0.52,vWc.y)*(0.45+0.9*vWc.z)*vec3(1.0,0.8+0.25*vWc.x,0.55+0.6*vWc.x*vWc.x);')
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV)
{ vec3 gN=normalize(normal+vec3((vWc.x-0.5)*0.07,(vWc.z-0.5)*0.05,0.0)); float fr=0.14+0.8*pow(1.0-saturate(dot(gN,geometryViewDir)),3.0); reflectedLight.indirectSpecular+=wG*fr*getIBLRadiance(geometryViewDir,gN,0.07); }
#endif`); }; m.customProgramCacheKey=()=>'winglass'; m.needsUpdate=true; }
/* what glass and car paint mirror: the sky plus the ring of wooded hills and the meadow, not sky all round */
function envLandscape(es,day,warm){ if(!NAT.ok) return; if(!PANES.env){ const r=mulberry32(5), hill=new THREE.CylinderGeometry(60,60,1,72,1,true); hill.translate(0,0.5,0); const p=hill.attributes.position; for(let i=0;i<p.count;i++) if(p.getY(i)>0.5){ const a=Math.atan2(p.getZ(i),p.getX(i)); p.setY(i,6.5+3.2*Math.sin(a*2+0.7)+1.7*Math.sin(a*5+2)+0.9*Math.sin(a*11)); }
    const gr=new THREE.CircleGeometry(62,40); gr.rotateX(-Math.PI/2); PANES.env={h:new THREE.Mesh(hill,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false,toneMapped:false})),g:new THREE.Mesh(gr,new THREE.MeshBasicMaterial({fog:false,toneMapped:false}))}; PANES.env.g.position.y=-1.2; PANES.env.h.position.y=-1.3; }
  const k=0.06+0.94*day; PANES.env.h.material.color.setRGB(0.27*k,0.33*k,0.24*k); PANES.env.g.material.color.setRGB((0.56+0.12*warm)*k,0.57*k,0.43*k); es.add(PANES.env.h,PANES.env.g); }
/* lacquer over the colour coat (computers; phones keep the cheaper material) */
function carPaintMat(o){ return NAT.ok&&!GAME.touch?new THREE.MeshPhysicalMaterial(Object.assign({clearcoat:1,clearcoatRoughness:0.04},o)):new THREE.MeshStandardMaterial(o); }
function plateMat(){ if(PANES.pm) return PANES.pm; const c=cvs(512,512), g=c.getContext('2d'), R=mulberry32(77), L='ABCDEFGHIJKLMNOPRSTUVZ'; for(let i=0;i<8;i++){ const y=i*64; g.fillStyle='#f4f4f0'; g.fillRect(0,y,512,64); g.strokeStyle='#15171a'; g.lineWidth=4; g.strokeRect(3,y+3,506,58); g.fillStyle='#1d3f99'; g.fillRect(5,y+5,40,54); g.fillStyle='#fff'; g.font='700 22px Arial'; g.textAlign='center'; g.fillText('HR',25,y+52); g.fillStyle='#111'; g.font='700 50px Arial'; const town=R()<0.75?'KR':R()<0.7?'ZG':'VŽ'; g.fillText(town+'  '+(100+Math.floor(R()*899))+'-'+L[Math.floor(R()*22)]+L[Math.floor(R()*22)],282,y+50); }
  return PANES.pm=new THREE.MeshStandardMaterial({map:mkTex(c,{repeat:false}),roughness:0.45,metalness:0}); }
function plateGeo(len,i){ const P=[],N=[],U=[]; const v0=1-(i+1)/8, v1=1-i/8; for(const s of [1,-1]){ const x=s*(len/2+0.006), y0=0.4, y1=0.51, w=0.26; const q=[[-w,y0,0,v0],[w,y0,1,v0],[w,y1,1,v1],[-w,y1,0,v1]]; for(const k of [0,1,2,0,2,3]){ const [t,y,u,v]=q[k]; P.push(x,y,-s*t); N.push(s,0,0); U.push(u,v); } } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); return g; }
/* rounded bodywork from the low-poly cars: faces that meet at less than `deg` share one smooth normal, real edges stay sharp */
function smoothBody(geo,deg){ const g=geo.index?geo.toNonIndexed():geo, p=g.attributes.position, n=p.count; const F=[], K=new Map(), key=new Int32Array(n), a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3();
  for(let i=0;i<n;i+=3){ a.fromBufferAttribute(p,i); b.fromBufferAttribute(p,i+1); c.fromBufferAttribute(p,i+2); const f=b.clone().sub(a).cross(c.clone().sub(a)); const l=f.length(); F.push({n:f.clone().divideScalar(l||1),w:l}); }
  const at=[]; for(let i=0;i<n;i++){ const k=Math.round(p.getX(i)*500)+'|'+Math.round(p.getY(i)*500)+'|'+Math.round(p.getZ(i)*500); let id=K.get(k); if(id===undefined){ id=at.length; K.set(k,id); at.push([]); } key[i]=id; at[id].push(Math.floor(i/3)); }
  const cs=Math.cos(deg*Math.PI/180), N=new Float32Array(n*3); for(let i=0;i<n;i++){ const me=F[Math.floor(i/3)].n; a.set(0,0,0); for(const f of new Set(at[key[i]])) if(F[f].n.dot(me)>cs) a.addScaledVector(F[f].n,F[f].w); a.lengthSq()>0?a.normalize():a.copy(me); N[i*3]=a.x; N[i*3+1]=a.y; N[i*3+2]=a.z; }
  g.setAttribute('normal',new THREE.BufferAttribute(N,3)); return g; }
