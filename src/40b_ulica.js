/* the main road between the square and the school, after the free street photos on Mapillary (slavicek and mik007, 2018, CC BY-SA 4.0),
   checked against the DGU aerial photo 2024: things that are gone by 2024 (turquoise fence, small outbuilding) are left out */
function plazaLoggia(cs,b){ const [cx,cz,ang,L,W]=b.rect; const f=frame(cx,cz,ang), si=sideInfo(b.f,L/2,W/2), T=cs.get('trim',cx,cz), Mt=cs.get('metal',cx,cz); const a=ang+(b.f<2?Math.PI/2:0), WH=lin('#f3f1ea'); const y=b.y0+2.55;
  const at=(t,o)=>{ const p=wallPoint(f,si,t,o); return frame(p[0],p[2],a,0); }; const t=si.e*0.42;
  T.box(at(t,0.05),-2.7,2.7,y,y+2.35,-0.06,0.06,WH); T.box(at(t,0.6),-2.8,2.8,y-0.18,y,-0.62,0.62,lin('#cfcabf')); T.box(at(t,1.18),-2.8,2.8,y,y+0.9,-0.05,0.05,WH);
  Mt.box(at(t,0.13),-0.45,0.45,y+0.02,y+2.05,-0.02,0.02,lin('#6d7680')); }
function roundVents(cs,scene,b){ const [cx,cz,ang,L,W]=b.rect; const f=frame(cx,cz,ang); const m=new THREE.MeshStandardMaterial({color:0x2a2622,roughness:0.9}), g=new THREE.CircleGeometry(0.24,20);
  for(const k of [0,1]) { const si=sideInfo(k,L/2,W/2); for(const t of [-0.75,0.75]){ const p=wallPoint(f,si,t,0.03); const o=new THREE.Mesh(g,m); o.position.set(p[0],b.top+1.15,p[2]); const n=wallPoint(f,si,t,1); o.lookAt(n[0],o.position.y,n[2]); scene.add(o); } } }
function roadSide(z,side,off){ const n=nearestRoad(-245,z,25,q=>q.t==='secondary'); if(!n) return null; const s=n.s; let nx=-s.tz, nz=s.tx; if(nx*side<0){ nx=-nx; nz=-nz; } const d=s.w/2+off; return [s.x+nx*d,s.z+nz*d,Math.atan2(s.tz,s.tx)]; }
function streetGreen(cs){ const H=(z0,z1,side,off,h)=>{ for(let z=z0;z<z1;z+=1.5){ const p=roadSide(z+0.75,side,off); if(!p||inYardGate(p)||BHASH.hit(p[0],p[1],0.5)||creekDist(p[0],p[1])<3.5) continue; const y=getHeight(p[0],p[1]); cs.get('hedge',p[0],p[1]).box(frame(p[0],p[1],p[2],y),-0.8,0.8,-0.3,h,-0.4,0.4,lin('#5d7a3c')); addCollider(p[0],p[1],p[2],1.6,0.8,y-2,y+h); } };
  H(-246,-236.5,1,2.9,1.35); H(-198,-172,1,2.9,1.25); H(-166,-140,1,2.9,1.1); H(-88,-79,1,2.5,1.5); H(-82,-69,-1,2.9,1.35); H(-196,-176,-1,2.3,1.5); }
function streetTrees(){ const R=mulberry32(248); for(let z=-229;z<-158;z+=7.5){ const p=roadSide(z,-1,7+R()*4); if(!p||BHASH.hit(p[0],p[1],3.2)||!roadClear(p[0],p[1],3)) continue; const h=11+R()*4; addTree(p[0],p[1],h,h*0.78,colJ(new THREE.Color(0x4f6a30),0.12),0); }
  for(const [x,z,h,w] of [[-344,-8,11,7],[-336,-13.5,12,7],[-333,-2,11,8],[-346,-1,9,7],[-418,-3,13,12.5],[-474,30,7,6],[-493,38,8,6.5],[-492,20,8,6],[-487,-2,7,6],[-485,-15,7,6],[22,-14,10,8],[-62,-24,5,4]]) if(!BHASH.hit(x,z,2)&&roadClear(x,z,1.5)) addTree(x,z,h,w,colJ(new THREE.Color(0x587436),0.14),0);
  for(const [x,z] of [[-233,-222],[-228,-228]]) if(!BHASH.hit(x,z,2.5)) addTree(x,z,8,6.4,colJ(new THREE.Color(0x5b7a34),0.12),0); }
/* the road past the municipal office and the road past the fire station (Mapillary 172646331408157, 511164663395496, 1175829632862303 and their neighbours) */
const NOWALK=[[[-317,-36],[-328,-26.5],[-342,-17],[-357,-6.5],[-355,2],[-330,-8],[-310,-28]],[[-361,-5],[-361,-16],[-400,-8],[-445,12],[-445,26],[-438,22],[-414,9],[-391,4.5]],[[-98,-4],[-84,-5],[-84,4],[-98,4]]]; // no pavement on these sides
function hedgeLine(cs,pts,off,h){ for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], L=Math.hypot(b[0]-a[0],b[1]-a[1]); for(let s=0.75;s<L;s+=1.5){ let x=a[0]+(b[0]-a[0])*s/L, z=a[1]+(b[1]-a[1])*s/L, an=Math.atan2(b[1]-a[1],b[0]-a[0]);
    if(off){ const n=nearestRoad(x,z,14,q=>q.t==='secondary'); if(!n) continue; const q=n.s; const nx=-q.tz, nz=q.tx, sd=((x-q.x)*nx+(z-q.z)*nz)>0?1:-1, d=q.w/2+off; x=q.x+nx*sd*d; z=q.z+nz*sd*d; an=Math.atan2(q.tz,q.tx); }
    if(BHASH.hit(x,z,0.4)||!roadClear(x,z,0.4)) continue; const y=getHeight(x,z); cs.get('hedge',x,z).box(frame(x,z,an,y),-0.82,0.82,-0.3,h,-0.42,0.42,lin('#5d7a3c')); addCollider(x,z,an,1.6,0.8,y-2,y+h); } } }
function streetRest(cs,scene){
  hedgeLine(cs,[[-319,-29.5],[-338,-14.8],[-355,-3.6]],1.3,1.2);
  // roofed notice board at the end of the thuja row
  { const x=-328.2, z=-38.2, y=getHeight(x,z), a=Math.atan2(-0.585,0.81), f=frame(x,z,a,y), Wd=cs.get('wood',x,z), T=cs.get('trim',x,z), Rf=cs.get('roof',x,z), BR=lin('#6b3a26'), TL=lin('#9a4a34');
    for(const u of [-0.85,0.85]) Wd.box(f,u-0.08,u+0.08,0,2.35,-0.08,0.08,BR); Wd.box(f,-0.8,0.8,0.85,2.1,-0.06,0.06,BR); T.box(f,-0.7,0.7,0.95,2.0,-0.075,0.075,lin('#e9e4d8'));
    for(const s of [1,-1]){ const A=f(-1.25,2.3,0.75*s), B=f(1.25,2.3,0.75*s), C=f(1.25,2.95,0), E=f(-1.25,2.95,0); Rf.quad(A,B,C,E,[0,0],[1.2,0],[1.2,0.5],[0,0.5],TL,[0,1,0]); Rf.quad(B,A,E,C,[0,0],[1.2,0],[1.2,0.5],[0,0.5],TL,[0,1,0]); } addCollider(x,z,a,1.9,0.3,y-1,y+2.6); }
  // steel lattice pylon with the transformer in front of the fire station
  { const x=-120, z=-15.8, y=getHeight(x,z), M=cs.get('metal',x,z), C=lin('#6f7a70'), H=10.5, w=(h)=>0.62-0.42*h/H; const P=(i,h)=>{ const s=[[1,1],[1,-1],[-1,-1],[-1,1]][i%4]; return [x+s[0]*w(h),y+h,z+s[1]*w(h)]; };
    for(let i=0;i<4;i++){ beam(M,P(i,-0.3),P(i,H),0.045,C); for(let k=0;k<10;k++){ const a=k*H/10, b=(k+1)*H/10; beam(M,P(i+(k%2),a),P(i+1-(k%2),b),0.025,C); } }
    for(const h of [9.2,10.2]) M.box(frame(x,z,0.1,y),-0.07,0.07,h,h+0.12,-1.5,1.5,C); M.box(frame(x,z,0.1,y),-0.55,0.55,5.4,6.6,-1.25,-0.45,lin('#8b938d')); M.box(frame(x,z,0.1,y),-0.3,0.3,0.3,1.6,0.75,1.15,lin('#c9ccc6')); addCollider(x,z,0,1.4,1.4,y-1,y+11); }
  // yellow direction board for drivers coming from the east
  { const x=-62, z=-14.6, y=getHeight(x,z), M=cs.get('metal',x,z), f=frame(x,z,Math.PI/2,y); for(const u of [-1,1]) M.cyl(frame(x,z+u,0,y),0.05,0.05,-0.2,2.9,8,lin('#8d9396'),1,true); M.box(f,-1.3,1.3,1.75,2.9,-0.02,0.02,lin('#8d9396'));
    signMesh(scene,signTex(['\u2196 Kumrovec','Desini\u0107 \u2197'],{w:512,h:226,bg:'#f3c21b',fg:'#111',border:'#111',bw:8,size:66}),2.6,1.15,x+0.04,y+2.32,z,Math.PI/2); addCollider(x,z,Math.PI/2,2.4,0.2,y-1,y+3); }
  // pale gravel beside the fire station and the lane to the houses behind the field
  { const mat=paveMat('gravel').clone(); mat.color.setHex(0xf0e6cc); paveArea(scene,[[-120,-29.6],[-107.9,-26.5],[-88.5,-25.3],[-76.3,-21.1],[-70.2,-16.2],[-73.9,-11.4],[-88.5,-15],[-101.8,-14.4],[-107.9,-10.2],[-111.5,-10.2],[-112.7,-17.4],[-121.2,-19.3]],'gravel',{tile:6,step:2,mat});
    const L=[[-71,-13],[-66.5,-16.8],[-60.5,-21],[-52,-24.7],[-35,-27]]; const S=[1,-1].map(s=>L.map((p,i)=>{ const a=L[Math.max(0,i-1)], b=L[Math.min(L.length-1,i+1)], l=Math.hypot(b[0]-a[0],b[1]-a[1]); return [p[0]-(b[1]-a[1])/l*1.5*s,p[1]+(b[0]-a[0])/l*1.5*s]; })); paveArea(scene,[...S[0],...S[1].reverse()],'gravel',{tile:6,step:1.5,lift:0.055,mat}); } }
