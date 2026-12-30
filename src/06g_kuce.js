/* ===================== what makes a house look lived in =====================
   Every ordinary house gets: half-round gutters on the eaves with downpipes to the ground, ridge and hip tiles, walls that
   darken towards the wet ground and under the eaves, and real fired brick instead of big orange blocks.
   Wraps emitWalls / emitRoof / emitHouse, so the look of every house (its random numbers) stays what it was. */
const HOUSE_X={on:false,yb:0,wall:null};
const GUTCOL=['#6d5b4c','#8b8d8c','#a9653f','#5b4335','#c9c8c2'];
{ const walls0=emitWalls, roof0=emitRoof, house0=emitHouse;
  /* the wall quads are cut into rows, and the vertex colours of the lowest and the highest row are darkened */
  const shadeRows=(g,from,y0,e)=>{ const n=g.p.length/3; for(let i=from;i<n;i++){ const y=g.p[i*3+1]; const lo=clamp((y0+1.5-y)/1.5,0,1), hi=clamp((y-(e-0.55))/0.55,0,1); const k=(1-0.3*lo*lo)*(y>e+0.02?1:1-0.26*hi*hi); g.c[i*3]*=k; g.c[i*3+1]*=k*(1-0.015*lo); g.c[i*3+2]*=k*(1-0.05*lo); } };
  emitWalls=function(cs,f,ang,hl,hw,yb,e,roof,pitch,C,mat,ext=15,k=0.5,gs){
    if((mat!=='wall'&&mat!=='brick')||e-yb<2) return walls0(cs,f,ang,hl,hw,yb,e,roof,pitch,C,mat,ext,k,gs);
    const p=f(0,0,0), g=cs.get(mat,p[0],p[2]); const y0=HOUSE_X.on?HOUSE_X.y0:yb+0.9; const from=g.p.length/3;
    const uvS=mat==='wall'?3:2; const rows=[yb,y0+0.05,y0+0.75,y0+1.5,e-0.55,e].filter((y,i,a)=>i===0||i===a.length-1||(y>yb+0.05&&y<e-0.05)).sort((a,b)=>a-b);
    for(let sk=0;sk<4;sk++){ const si=sideInfo(sk,hl,hw), N=worldN(ang,si.n); const L=[si.n[0]*si.d-si.r[0]*si.e, si.n[1]*si.d-si.r[1]*si.e], R=[si.n[0]*si.d+si.r[0]*si.e, si.n[1]*si.d+si.r[1]*si.e];
      for(let i=0;i<rows.length-1;i++){ const a=rows[i], b=rows[i+1]; g.quad(f(L[0],a,L[1]),f(R[0],a,R[1]),f(R[0],b,R[1]),f(L[0],b,L[1]),[0,a/uvS],[si.len/uvS,a/uvS],[si.len/uvS,b/uvS],[0,b/uvS],C,N); } }
    shadeRows(g,from,y0,e);
    if(roof==='gable'||roof==='halfhip'||roof==='shed') walls0(cs,f,ang,hl,hw,e-0.001,e,roof,pitch,C,mat,ext,k,gs); // only the gables above the eaves
  };
  /* a rounded cap along a ridge or a hip */
  const cap=(g,f,a,b,C)=>{ const dx=b[0]-a[0], dz=b[2]-a[2], l=Math.hypot(dx,dz)||1, px=-dz/l, pz=dx/l; const len=Math.hypot(l,b[1]-a[1])/1.25; const W=0.15, up=0.075, dn=0.05;
    const P=(q,s,h)=>f(q[0]+px*s,q[1]+h,q[2]+pz*s); const A=f(...a), O=f(a[0]+px,a[1],a[2]+pz), n=[O[0]-A[0],0,O[2]-A[2]];
    for(const s of [1,-1]){ const N=[n[0]*s,0.6,n[2]*s]; g.quad(P(a,W*s,-dn),P(b,W*s,-dn),P(b,W*0.55*s,up*0.7),P(a,W*0.55*s,up*0.7),[0,0],[len,0],[len,0.1],[0,0.1],C,N); g.quad(P(a,W*0.55*s,up*0.7),P(b,W*0.55*s,up*0.7),P(b,0,up),P(a,0,up),[0,0.1],[len,0.1],[len,0.2],[0,0.2],C,[n[0]*s*0.2,1,n[2]*s*0.2]); } };
  emitRoof=function(cs,f,ang,hl,hw,e,type,pitch,ov,ovg,Croof,Csof,mat='roof',ext=15,k=0.5){
    const rt=roof0(cs,f,ang,hl,hw,e,type,pitch,ov,ovg,Croof,Csof,mat,ext,k); if(type==='flat'||type==='shed'||mat!=='roof') return rt;
    const o=f(0,0,0), g=cs.get('roof',o[0],o[2]), tan=Math.tan(pitch*Math.PI/180); const Cr=Croof.clone().multiplyScalar(0.86);
    const E1=hw+((ext&4)?ov:0.05), E2=hw+((ext&8)?ov:0.05), X=type==='hip'?hl+ov:hl+ovg, e1=e-(E1-hw)*tan, e2=e-(E2-hw)*tan;
    if(type==='gable') cap(g,f,[-X,rt,0],[X,rt,0],Cr);
    if(type==='hip'){ const rl=Math.max(0,hl-hw); if(rl>0.05) cap(g,f,[-rl,rt,0],[rl,rt,0],Cr); for(const s of [1,-1]){ cap(g,f,[s*X,e1,E1],[s*rl,rt,0],Cr); cap(g,f,[s*X,e2,-E2],[s*rl,rt,0],Cr); } }
    if(type==='halfhip'){ const ek=e+k*(rt-e), zk=E1-(ek-e1)/tan, rl=X-zk; if(rl>0.05) cap(g,f,[-rl,rt,0],[rl,rt,0],Cr); for(const s of [1,-1]) for(const z of [1,-1]) cap(g,f,[s*X,ek,z*zk],[s*rl,rt,0],Cr); }
    if(!HOUSE_X.on) return rt;
    const M=cs.get('metal',o[0],o[2]), G=lin(GUTCOL[Math.floor(hash2(Math.round(o[0]*7),Math.round(o[2]*7))*GUTCOL.length)]);
    const run=(ax,az,bx,bz,y)=>{ const l=Math.hypot(bx-ax,bz-az), dx=(bx-ax)/l, dz=(bz-az)/l, nx=dz, nz=-dx; /* outwards */ const sec=[[0.0,0.0],[0.025,-0.075],[0.09,-0.1],[0.14,-0.06],[0.15,0.01]];
      for(let i=0;i<sec.length-1;i++){ const [a,h]=sec[i],[b,j]=sec[i+1]; const P=(qx,qz,s,v)=>f(qx+nx*s,y+v,qz+nz*s); const w=worldN(ang,[nx*(i>1?1:-0.2),nz*(i>1?1:-0.2)]); M.quad(P(ax,az,a,h),P(bx,bz,a,h),P(bx,bz,b,j),P(ax,az,b,j),[0,0],[l,0],[l,0.1],[0,0.1],G,[w[0],i<2?-2:-0.4,w[2]]); } };
    run(X,E1,-X,E1,e1-0.02); run(-X,-E2,X,-E2,e2-0.02); if(type==='hip'){ run(X,-E2,X,E1,e1-0.02); run(-X,E1,-X,-E2,e1-0.02); }
    const pipe=(sx,sz,ez,ey)=>{ const x=sx*(hl-0.14), z=sz*(hw+0.075), q=f(x,0,z); const yg=getHeight(q[0],q[2]); const T=0.045; const fr=frame(q[0],q[2],ang,0); M.box(fr,-T,T,yg+0.02,ey-0.42,-T,T,G,1,0x33);
      const A=[x,ey-0.42,z], B=[x,ey-0.09,sz*(ez+0.06)]; for(const [u,v] of [[T,0],[-T,0]]) M.quad(f(A[0]+u,A[1]-T,A[2]),f(B[0]+u,B[1]-T,B[2]),f(B[0]+u,B[1]+T,B[2]),f(A[0]+u,A[1]+T,A[2]),[0,0],[1,0],[1,1],[0,1],G,worldN(ang,[u,0])); M.quad(f(A[0]-T,A[1]-T,A[2]),f(A[0]+T,A[1]-T,A[2]),f(B[0]+T,B[1]-T,B[2]),f(B[0]-T,B[1]-T,B[2]),[0,0],[1,0],[1,1],[0,1],G,[0,-1,0]); };
    pipe(1,1,E1,e1); pipe(-1,-1,E2,e2); return rt; };
  emitHouse=function(cs,b,opt){ HOUSE_X.on=true; HOUSE_X.y0=b.hmax+0.15; try{ return house0(cs,b,opt); } finally{ HOUSE_X.on=false; } };
}
/* fired brick: 25 x 7 cm courses in lime mortar, no two bricks alike, some darker from the kiln (own random numbers) */
function brickTexture(S){ const R=mulberry32(4242), c=cvs(S,S), g=c.getContext('2d'); g.fillStyle='#a9a094'; g.fillRect(0,0,S,S); const n=8, m=26, bw=S/n, bh=S/m, j=S/210;
  for(let y=0;y<m;y++) for(let x=-1;x<n+1;x++){ const id=((x+n)%n)+y*n, r2=mulberry32(id*7919+3); const dark=r2()<0.14?0.74:1, t=(0.86+r2()*0.24)*dark, w=r2()*16; const X=x*bw+(y%2)*bw/2; g.fillStyle=`rgb(${(168+w)*t|0},${(100+w)*t|0},${(76+w*0.8)*t|0})`; g.fillRect(X+j/2,y*bh+j/2,bw-j,bh-j); g.fillStyle='rgba(40,20,12,0.22)'; g.fillRect(X+j/2,(y+1)*bh-j*1.1,bw-j,j*0.6); g.fillStyle='rgba(255,230,205,0.13)'; g.fillRect(X+j/2,y*bh+j/2,bw-j,j*0.5); }
  const im=g.getImageData(0,0,S,S), D8=im.data; for(let i=0;i<D8.length;i+=4){ const v=(R()-0.5)*22; D8[i]+=v; D8[i+1]+=v; D8[i+2]+=v; } g.putImageData(im,0,0); return mkTex(c); }
{ const nt0=natureTextures; natureTextures=function(){ nt0(); if(NAT.ok) TEX.brick=brickTexture(GAME.touch?512:1024); }; }
/* old clay: less paint, soot and moss in broad patches, single tiles lighter or darker */
{ const nh0=natureHouses; natureHouses=function(m){ nh0(m); if(!NAT.ok||!m.roof) return; m.roof.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{ vec3 q=diffuseColor.rgb; float l=dot(q,vec3(0.3,0.59,0.11)); q=mix(vec3(l),q,0.7)*1.06;
  float a=texture2D(map,vMapUv*0.071+0.31).g, b=texture2D(map,vMapUv*vec2(0.19,0.043)+0.67).g; float w=smoothstep(0.66,0.84,a*0.5+b*0.5);
  vec2 t=floor(vMapUv*vec2(4.0,3.2)); float h=fract(sin(dot(t,vec2(12.9898,78.233)))*43758.5453); float fw=max(fwidth(vMapUv.x)*4.0,fwidth(vMapUv.y)*3.2); q*=1.0+(h-0.5)*0.2*(1.0-smoothstep(0.25,0.7,fw));
  q=mix(q*vec3(0.74,0.78,0.74)+vec3(0.006,0.01,0.002),q,w); diffuseColor.rgb=q; }`); }; m.roof.customProgramCacheKey=()=>'rooftile2'; m.roof.color.setRGB(0.86,0.82,0.76); m.roof.needsUpdate=true; }; }
