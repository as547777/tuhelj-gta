/* the main road between the square and the school, after the free street photos on Mapillary (slavicek and mik007, 2018, CC BY-SA 4.0),
   checked against the DGU aerial photo 2024: things that are gone by 2024 (turquoise fence, small outbuilding) are left out */
function plazaLoggia(cs,b){ const [cx,cz,ang,L,W]=b.rect; const f=frame(cx,cz,ang), si=sideInfo(b.f,L/2,W/2), T=cs.get('trim',cx,cz), Mt=cs.get('metal',cx,cz); const a=ang+(b.f<2?Math.PI/2:0), WH=lin('#f3f1ea'); const y=b.y0+2.55;
  const at=(t,o)=>{ const p=wallPoint(f,si,t,o); return frame(p[0],p[2],a,0); }; const t=si.e*0.42;
  T.box(at(t,0.05),-2.7,2.7,y,y+2.35,-0.06,0.06,WH); T.box(at(t,0.6),-2.8,2.8,y-0.18,y,-0.62,0.62,lin('#cfcabf')); T.box(at(t,1.18),-2.8,2.8,y,y+0.9,-0.05,0.05,WH);
  Mt.box(at(t,0.13),-0.45,0.45,y+0.02,y+2.05,-0.02,0.02,lin('#6d7680')); }
function roundVents(cs,scene,b){ const [cx,cz,ang,L,W]=b.rect; const f=frame(cx,cz,ang); const m=new THREE.MeshStandardMaterial({color:0x2a2622,roughness:0.9}), g=new THREE.CircleGeometry(0.24,20);
  for(const k of [0,1]) { const si=sideInfo(k,L/2,W/2); for(const t of [-0.75,0.75]){ const p=wallPoint(f,si,t,0.03); const o=new THREE.Mesh(g,m); o.position.set(p[0],b.top+1.15,p[2]); const n=wallPoint(f,si,t,1); o.lookAt(n[0],o.position.y,n[2]); scene.add(o); } } }
function roadSide(z,side,off){ const n=nearestRoad(-245,z,25,q=>q.t==='secondary'); if(!n) return null; const s=n.s; let nx=-s.tz, nz=s.tx; if(nx*side<0){ nx=-nx; nz=-nz; } const d=s.w/2+off; return [s.x+nx*d,s.z+nz*d,Math.atan2(s.tz,s.tx)]; }
function streetGreen(cs){ const H=(z0,z1,side,off,h)=>{ for(let z=z0;z<z1;z+=1.5){ const p=roadSide(z+0.75,side,off); if(!p||BHASH.hit(p[0],p[1],0.5)||creekDist(p[0],p[1])<3.5) continue; const y=getHeight(p[0],p[1]); cs.get('hedge',p[0],p[1]).box(frame(p[0],p[1],p[2],y),-0.8,0.8,-0.3,h,-0.4,0.4,lin('#5d7a3c')); addCollider(p[0],p[1],p[2],1.6,0.8,y-2,y+h); } };
  H(-246,-236.5,1,2.9,1.35); H(-198,-172,1,2.9,1.25); H(-166,-140,1,2.9,1.1); H(-88,-79,1,2.5,1.5); H(-82,-69,-1,2.9,1.35); H(-196,-176,-1,2.3,1.5); }
function streetTrees(){ const R=mulberry32(248); for(let z=-229;z<-158;z+=7.5){ const p=roadSide(z,-1,7+R()*4); if(!p||BHASH.hit(p[0],p[1],3.2)||!roadClear(p[0],p[1],3)) continue; const h=11+R()*4; addTree(p[0],p[1],h,h*0.78,colJ(new THREE.Color(0x4f6a30),0.12),0); }
  for(const [x,z] of [[-233,-222],[-228,-228]]) if(!BHASH.hit(x,z,2.5)) addTree(x,z,8,6.4,colJ(new THREE.Color(0x5b7a34),0.12),0); }
