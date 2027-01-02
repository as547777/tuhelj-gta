/* ===================== kindergarten, its yard and road, goals with nets =====================
   Outlines, the yard, the road and the playground from the DGU aerial photo of 2024. Called from 38_school.js and 38a. */
// the lane from the main road past the stone yard to the kindergarten and on to the car park (missing in OpenStreetMap)
function kinderRoad(roads){ const o=roads.find(r=>r.t==='service'); if(!o||roads.some(r=>r.n==='Put do vrtića')) return; const P=[[-256.6,-124.3],[-246,-124.9],[-220,-123.8],[-195,-122.3],[-172,-120.9],[-162.4,-120.9],[-158.9,-123.2],[-158.1,-128],[-157.9,-145],[-157.2,-158],[-153,-167]];
  roads.push({...o,t:'service',w:3.7,n:'Put do vrtića',p:P.flat()}); }
// goal: round posts in two colours, a sloping net with a deeper foot; f has the goal line on z, the net goes toward dir on x
let GOALNET=null;
function goalFrame(scene,G,f,dir,W,H,A,B){ const w=W/2, r=0.05, dt=0.9*dir, db=1.25*dir, n=Math.round(H/0.25), m=Math.round(W/0.25);
  for(const s of [-1,1]){ for(let i=0;i<n;i++) skinTube(G,[f(0,H*i/n,s*w),f(0,H*(i+1)/n,s*w)],r,i%2?A:B,8); const S=lin('#c9ced2'); skinTube(G,[f(0,H,s*w),f(dt*0.55,H-0.02,s*w),f(dt,H-0.25,s*w),f(db,0.03,s*w)],0.022,S,6); skinTube(G,[f(0,0.03,s*w),f(db,0.03,s*w)],0.022,S,6); }
  for(let i=0;i<m;i++) skinTube(G,[f(0,H,-w+W*i/m),f(0,H,-w+W*(i+1)/m)],r,i%2?A:B,8); skinTube(G,[f(db,0.03,-w),f(db,0.03,w)],0.022,lin('#c9ced2'),6);
  if(!GOALNET){ GOALNET=new THREE.MeshStandardMaterial({map:ballNetTex(),color:0xffffff,transparent:true,alphaTest:0.04,depthWrite:false,side:THREE.DoubleSide,roughness:0.9}); GOALNET.map.wrapS=GOALNET.map.wrapT=THREE.RepeatWrapping; }
  const g=new GB(), q=(a,b,c,d,u,v)=>g.quad(f(...a),f(...b),f(...c),f(...d),[0,0],[u,0],[u,v],[0,v],WHITE,[0,1,0]); const sag=0.1*dir, k=1/0.9;
  q([0,H,-w],[0,H,w],[dt,H-0.25,w],[dt,H-0.25,-w],W*k,1); q([dt,H-0.25,-w],[dt,H-0.25,w],[(dt+db)/2+sag,H*0.45,w],[(dt+db)/2+sag,H*0.45,-w],W*k,H*0.45*k); q([(dt+db)/2+sag,H*0.45,-w],[(dt+db)/2+sag,H*0.45,w],[db,0.02,w],[db,0.02,-w],W*k,H*0.45*k);
  for(const s of [-w,w]){ q([0,0,s],[db,0,s],[dt,H-0.25,s],[0,H,s],1.25*k,H*k); }
  const M=new THREE.Mesh(g.geometry(),GOALNET); M.castShadow=false; M.receiveShadow=true; scene.add(M);
  const c=f(0,0,0), e=f(1,0,0), a=Math.atan2(e[2]-c[2],e[0]-c[0]); for(const s of [-1,1]) localCollider(f,a,Math.min(0,db),Math.max(0,db),s*w-0.06,s*w+0.06,c[1]-1,c[1]+H); localCollider(f,a,db-0.06,db+0.06,-w,w,c[1]-1,c[1]+H*0.7); }

// glazed double door with a wooden or metal frame, handles and a step
function glassDoor(H,m,h,col,yb){ const s0=h[0][0], s1=h[1][0], y0=h[0][1], y1=h[2][1], sm=(s0+s1)/2, d=0.24, hd=y1-0.5; reveal(H.wall,m,h,0,d+0.05,lin('#e9e6de')); frameRing(H.trim,m,h,0.09,d-0.03,0.07,col); pane(H.glass,m,insetPoly(h,0.08),d+0.03,WHITE,GLASSV.plain);
  bar(H.trim,m,s0,hd,s1,hd,0.08,d-0.03,0.06,col); bar(H.trim,m,sm,y0,sm,hd,0.13,d-0.03,0.06,col); for(const s of [s0+0.11,s1-0.11]) bar(H.trim,m,s,y0,s,hd,0.12,d-0.03,0.06,col); bar(H.trim,m,s0,y0+0.12,s1,y0+0.12,0.22,d-0.03,0.06,col);
  for(const s of [-1,1]) H.metal.box(m.T,sm+s*0.16-0.015,sm+s*0.16+0.015,y0+0.85,y0+1.45,-d+0.06,-d+0.1,lin('#c8ccd0')); H.trim.box(m.T,s0-0.15,s1+0.15,yb,y0,-0.05,1.1,lin('#b7b2a8')); H.trim.box(m.T,sm-0.7,sm+0.7,y0,y0+0.02,0.2,0.95,lin('#3b3f42')); }

function kinderBuild(cs,scene){ const y=SCH_LV.low+0.12, WH=lin('#f5f3ee'), FR=lin('#a8713e'), CAP=lin('#8f9498'), PL=lin('#a9a59b'), RF=lin('#b3b0a8'), TOP=y+3.9, yb=y-1.3;
  const H=heroGroups(cs,SCH.kinder[0],SCH.kinder[1]); const T=H.trim, Mt=cs.get('metal',SCH.kinder[0],SCH.kinder[1]), Wd=cs.get('wood',SCH.kinder[0],SCH.kinder[1]), Cl=cs.get('cloth',SCH.kinder[0],SCH.kinder[1]), Hd=cs.get('hedge',SCH.kinder[0],SCH.kinder[1]);
  const part=(r,HO,DO)=>{ const [cx,cz,a,L,W]=r, f=frame(cx,cz,a), hl=L/2, hw=W/2; const ms=boxWalls(f,a,hl,hw);
    ms.forEach((m,k)=>{ const hs=(HO[k]||[]).map(h=>holeRect(h[0],h[1],y+h[2],y+h[3])), ds=(DO[k]||[]).map(h=>holeRect(h[0],h[1],y+0.02,y+h[2])); facadeSeg(H.wall,m,[[0,yb],[m.L,yb],[m.L,TOP],[0,TOP]],hs.concat(ds),WH);
      hs.forEach((h,i)=>{ const w=h[1][0]-h[0][0]; rectWindow(H,m,h,{cols:Math.max(2,Math.round(w/1.0)),dep:0.2,fw:0.08,mw:0.07,fc:FR,wc:WH,rc:WH,gv:i%2?'sheer':'plain',sc:CAP,sill:h[0][1]>y+0.5}); }); ds.forEach(h=>glassDoor(H,m,h,FR,yb));
      plinthSeg(H.plinth,m,yb,y+0.28,ds.map(h=>[h[0][0],h[1][0]]),PL); T.box(m.T,-0.06,m.L+0.06,TOP,TOP+0.07,-0.3,0.06,CAP); H.wall.box(m.T,0,m.L,y+3.5,TOP,-0.26,-0.24,WH);
      for(const s of [0.35,m.L-0.35]) if(k%2===0) beam(Mt,m.T(s,y+0.05,0.09),m.T(s,TOP-0.3,0.09),0.045,CAP); });
    H.wall.box(f,-hl+0.1,hl-0.1,y+3.45,y+3.52,-hw+0.1,hw-0.1,RF,0.4); localCollider(f,a,-hl,hl,-hw,hw,y-1,TOP); return {f,a,hl,hw,ms}; };
  const A=part(SCH.kinder,{0:[[1.1,4.3,0.12,2.6],[5.2,8.4,0.12,2.6],[13.1,16.3,0.12,2.6],[17.2,20.4,0.12,2.6]],1:[[1.6,4.0,0.9,2.5],[5.4,7.8,0.9,2.5],[9.2,11.6,0.9,2.5]],2:[[12.4,14.8,0.9,2.5],[16.9,19.3,0.9,2.5]],3:[[1.6,4.0,0.9,2.5],[5.4,7.8,0.9,2.5],[9.2,11.6,0.9,2.5]]},{0:[[9.6,11.9,2.6]]});
  const B=part(SCH.kinder2,{0:[[1.3,3.7,0.9,2.5],[5.0,7.4,0.9,2.5],[8.7,11.1,0.9,2.5],[12.4,14.8,0.9,2.5]],2:[[3.5,5.9,0.9,2.5],[7.4,9.8,0.9,2.5],[11.3,13.7,0.9,2.5],[15.2,17.6,0.9,2.5],[19.1,21.5,0.9,2.5]],3:[[1.6,3.6,0.9,2.5],[9.2,11.2,0.9,2.5]]},{0:[[17.2,20.2,2.75]]});
  // roof lights and vents (aerial photo)
  for(const [x,z] of [[-9,-3],[-9,1.5],[-5,-3.5],[2,1],[6,-2]]){ H.wall.box(B.f,x-0.5,x+0.5,y+3.5,y+4.15,z-0.5,z+0.5,lin('#dcdad4')); } H.wall.box(A.f,-0.6,0.6,y+3.5,y+4.15,-0.6,0.6,lin('#dcdad4'));
  // main entrance from the yard: slab canopy on two posts, lettering, bench, bicycle stand
  { const m=B.ms[0], s=18.7; T.box(m.T,s-2.6,s+2.6,y+2.95,y+3.2,0,2.6,lin('#f0eee8')); T.box(m.T,s-2.65,s+2.65,y+3.2,y+3.26,0,2.65,CAP); for(const q of [-2.3,2.3]){ skinTube(Mt,[m.T(s+q,yb+1,2.3),m.T(s+q,y+2.95,2.3)],0.06,lin('#6b7074'),10); const p=m.T(s+q,0,2.3); addCollider(p[0],p[2],0,0.16,0.16,y-1,y+3); }
    cs.get('glow',SCH.kinder2[0],SCH.kinder2[1]).box(m.T,s-0.25,s+0.25,y+2.92,y+2.95,1.0,1.3,lin('#ffe9bd'));
    const p=m.T(s,y+3.55,0.05), q=m.W(0,0,1); signMesh(scene,signTex(['DJEČJI VRTIĆ'],{w:1024,h:160,bg:'#f5f3ee',fg:'#8a5527',border:null,size:104}),3.9,0.6,p[0],y+3.56,p[2],Math.atan2(q[0],q[2]));
    Wd.box(m.T,14.9,16.5,y+0.42,y+0.48,0.25,0.7,FR); for(const x of [15.1,16.3]) Mt.box(m.T,x-0.03,x+0.03,y-0.1,y+0.42,0.3,0.65,lin('#55595c')); { const c=m.T(15.7,0,0.48); addCollider(c[0],c[2],B.a,1.6,0.5,y-1,y+0.5); }
    LANDMARKS.kinder={x:m.T(s,0,3.4)[0],z:m.T(s,0,3.4)[2],look:[p[0],p[2]]}; }
  // terrace to the garden with the wooden pergola
  { const m=A.ms[0]; paveArea(scene,[[0.4,0],[21.1,0],[21.1,4.2],[0.4,4.2]].map(q=>{ const p=m.T(q[0],0,q[1]); return [p[0],p[2]]; }),'setts',{tile:2.2,roads:true,lift:0.05}); for(const s of [7.2,9.6,11.9,14.3]){ Wd.box(m.T,s-0.07,s+0.07,y-0.2,y+2.75,3.2,3.34,FR); const p=m.T(s,0,3.27); addCollider(p[0],p[2],A.a,0.16,0.16,y-1,y+2.8); } Wd.box(m.T,6.9,14.6,y+2.75,y+2.93,3.2,3.34,FR); Wd.box(m.T,6.9,14.6,y+2.75,y+2.93,0,0.1,FR); for(let s=7;s<14.6;s+=0.5) Wd.box(m.T,s-0.03,s+0.03,y+2.93,y+3.07,-0.02,3.7,FR); }
  kinderYard(cs,scene,{A,B,y,Mt,Wd,Cl,Hd,T}); }

function kinderYard(cs,scene,K){ const {Mt,Wd,Cl,Hd,T}=K, gy=(x,z)=>getHeight(x,z), GR=lin('#2f6b45');
  // the paved yard with parking bays beside the building and the footpath up to the big car park
  paveArea(scene,[[-156.1,-152.5],[-138,-152.5],[-138,-123.4],[-156.1,-123.4]],'asphalt',{tile:4,roads:true,lift:0.04,skip:(x,z)=>{ const q=SCH.kinder2, dx=x-q[0], dz=z-q[1], c=Math.cos(q[2]), s=Math.sin(q[2]); return Math.abs(dx*c+dz*s)<q[3]/2-0.2&&Math.abs(-dx*s+dz*c)<q[4]/2-0.2; }});
  paveArea(scene,[[-141.4,-157.6],[-139.6,-157.6],[-139.6,-152.4],[-141.4,-152.4]],'setts',{tile:2.2,roads:true,lift:0.06});
  const LM=new THREE.MeshStandardMaterial({color:0xeeeeea,roughness:0.7,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}); for(let k=0;k<=5;k++) groundLine(scene,LM,-147.6,-151.6+k*2.7,-142.6,-151.6+k*2.7,0.1); for(const k of [0,2,3]) EXTRA_PARK.push([-145,-150.25+k*2.7,0,'']);
  { const x=-148.4,z=-137.2,yy=gy(x,z); Mt.cyl(frame(x,z,0,yy),0.03,0.03,0,2.4,8,lin('#a8adb0'),1,false); const ps=signTex(['P'],{w:256,h:256,bg:'#1f5fbf',fg:'#ffffff',border:'#ffffff',bw:14,size:190}); for(const s of [0.04,-0.04]) signMesh(scene,ps,0.55,0.55,x+s,yy+2.15,z,s>0?Math.PI/2:-Math.PI/2); addCollider(x,z,0,0.12,0.12,yy-1,yy+2.4); }
  // fence round the garden; the gate stands open beside the yard
  const P=[[-150.8,-123.0],[-155.2,-123.0],[-155.2,-91.6],[-121.4,-91.6],[-121.4,-147.2],[-125.0,-147.0]], g0=[-153.9,-123.0], g1=[-152.1,-123.0];
  slopeRail(Mt,P[0],g1,GR,1.35,0.1); slopeRail(Mt,g0,P[1],GR,1.35,0.1); for(let i=1;i<P.length-1;i++) slopeRail(Mt,P[i],P[i+1],GR,1.35,0.1);
  for(const q of [g0,g1]){ const yy=gy(...q); Mt.box(frame(q[0],q[1],0,yy),-0.05,0.05,-0.1,1.6,-0.05,0.05,GR); addCollider(q[0],q[1],0,0.14,0.14,yy-1,yy+1.6); }
  { const yy=gy(g1[0],g1[1]+0.8), lf=frame(g1[0],g1[1],Math.PI/2-0.15,yy); for(const h of [0.15,1.3]) Mt.box(lf,0.05,1.65,h-0.025,h+0.025,-0.02,0.02,GR); for(let s=0.1;s<=1.66;s+=0.11) Mt.box(lf,s-0.009,s+0.009,0.15,1.3,-0.009,0.009,GR); Mt.box(lf,1.45,1.6,0.75,0.8,0.02,0.08,lin('#c8ccd0')); localCollider(lf,Math.PI/2-0.15,0.05,1.65,-0.04,0.04,yy-1,yy+1.35); }
  paveArea(scene,[[-154.1,-123.5],[-151.9,-123.5],[-151.9,-106.6],[-154.1,-106.6]],'setts',{tile:2.2,roads:true,lift:0.05}); paveArea(scene,[[-154.1,-108.6],[-130,-108.6],[-130,-106.6],[-154.1,-106.6]],'setts',{tile:2.2,roads:true,lift:0.055});
  // the garden: climbing tower with a slide, swings, sand pit, seesaw, spring animals, a red-roofed play house
  const C={r:lin('#c9382c'),y:lin('#eab81f'),b:lin('#2e6fb7'),g:lin('#3f8f3f'),w:lin('#a8713e'),k:lin('#3a3d40')}; const at=(x,z,a)=>{ const f=frame(x,z,a,gy(x,z)); f.a=a; f.y=gy(x,z); return f; }; const col=(f,x0,x1,z0,z1,h)=>localCollider(f,f.a,x0,x1,z0,z1,f.y-1,f.y+h);
  const soft=(x,z,rx,rz)=>{ const q=[]; for(let k=0;k<26;k++){ const a=k/26*TAU; q.push([x+Math.cos(a)*rx,z+Math.sin(a)*rz]); } paveArea(scene,q,'gravel',{tile:2.4,roads:true,lift:0.035}); };
  soft(-145.5,-99,7.6,5.2); soft(-129,-99.5,5.6,5.6);
  { const f=at(-147.5,-99.5,0.1); for(const x of [-0.75,0.75]) for(const z of [-0.75,0.75]) skinTube(Wd,[f(x,-0.2,z),f(x,2.9,z)],0.06,C.w,8); Wd.box(f,-0.8,0.8,1.35,1.43,-0.8,0.8,C.w); emitRoof(cs,f,f.a,0.9,0.9,f.y+2.9,'hip',38,0.15,0.15,C.r,C.w,'roofMetal'); for(const z of [-0.76,0.76]) Cl.box(f,-0.75,0.75,1.5,2.05,z-0.02,z+0.02,z<0?C.y:C.b);
    for(let k=0;k<5;k++) skinTube(Wd,[f(-1.5+k*0.15,0.25+k*0.26,-0.4),f(-1.5+k*0.15,0.25+k*0.26,0.4)],0.03,C.w,6); for(const z of [-0.42,0.42]) skinTube(Mt,[f(-1.65,0,z),f(-0.8,1.45,z),f(-0.78,2.1,z)],0.025,C.b,8);
    const pr=(t)=>[0.8+t*2.7,1.42-1.25*smooth(0,0.95,t)]; for(let i=0;i<12;i++){ const [x0,h0]=pr(i/12),[x1,h1]=pr((i+1)/12); for(const [za,ya,zb,yb] of [[-0.3,0,0.3,0],[-0.36,0.2,-0.3,0],[0.3,0,0.36,0.2]]) for(const s of [1,-1]) Cl.quad(f(x0,h0+ya,za),f(x0,h0+yb,zb),f(x1,h1+yb,zb),f(x1,h1+ya,za),[0,0],[1,0],[1,1],[0,1],C.y,[0.3,s,0]); } for(const z of [-0.36,0.36]) skinTube(Mt,Array.from({length:13},(_,i)=>{ const q=pr(i/12); return f(q[0],q[1]+0.2,z); }),0.03,C.y,8);
    col(f,-0.85,0.85,-0.85,0.85,3); col(f,0.85,3.3,-0.36,0.36,0.9); }
  { const f=at(-141.3,-100.5,1.45); for(const x of [-1.9,1.9]) for(const z of [-0.95,0.95]) skinTube(Mt,[f(x,0,z),f(x,2.25,0)],0.045,C.b,8); skinTube(Mt,[f(-2,2.25,0),f(2,2.25,0)],0.05,C.r,8); for(const x of [-0.85,0.85]){ for(const z of [-0.2,0.2]) skinTube(Mt,[f(x+z,2.22,0),f(x+z,0.5,0.05)],0.01,C.k,5); Cl.box(f,x-0.24,x+0.24,0.45,0.5,-0.05,0.17,C.k); } for(const x of [-1.9,1.9]) col(f,x-0.1,x+0.1,-0.95,0.95,2.2); }
  { const f=at(-129,-99.5,0.2); for(const [x0,x1,z0,z1] of [[-2,2,-2,-1.82],[-2,2,1.82,2],[-2,-1.82,-2,2],[1.82,2,-2,2]]) Wd.box(f,x0,x1,-0.1,0.32,z0,z1,C.w); Cl.box(f,-1.82,1.82,0,0.2,-1.82,1.82,lin('#dccb96')); for(const [x,z,c] of [[-0.6,0.4,C.r],[0.8,-0.5,C.b],[0.3,0.9,C.y]]) lathe(Cl,frame(...(()=>{ const p=f(x,0,z); return [p[0],p[2]]; })(),0,f.y+0.2),[[0.1,0],[0.13,0.2],[0,0.2]],10,c); for(const [x0,x1,z0,z1] of [[-2,2,-2,-1.82],[-2,2,1.82,2],[-2,-1.82,-2,2],[1.82,2,-2,2]]) col(f,x0,x1,z0,z1,0.32); }
  { const f=at(-136,-103.3,0.5); Mt.box(f,-0.1,0.1,0,0.45,-0.12,0.12,C.k); const t=(x)=>0.47+x*0.14; for(let i=0;i<8;i++){ const x0=-1.6+i*0.4; Wd.box((x,y,z)=>f(x,y+t(x),z),x0,x0+0.4,0,0.06,-0.13,0.13,i<4?C.r:C.y); } for(const x of [-1.25,1.25]) skinTube(Mt,[f(x,t(x),0),f(x,t(x)+0.35,-0.18),f(x,t(x)+0.35,0.18),f(x,t(x),0)],0.018,C.k,6); col(f,-1.6,1.6,-0.15,0.15,0.6); }
  for(const [x,z,c] of [[-125.6,-104.5,C.b],[-127.8,-105,C.g]]){ const f=at(x,z,0.7); skinTube(Mt,Array.from({length:25},(_,i)=>f(Math.cos(i*0.9)*0.1,i/24*0.42,Math.sin(i*0.9)*0.1)),0.016,C.k,5); skinRows(Cl,[-0.5,-0.42,-0.15,0.2,0.42,0.5].map((q,i)=>Array.from({length:10},(_,k)=>{ const r=[0.02,0.16,0.2,0.19,0.13,0.02][i]; return f(q,0.62+Math.sin(k/10*TAU)*r,Math.cos(k/10*TAU)*r*0.7); })),c); skinRows(Cl,[0.3,0.38,0.52,0.66,0.72].map((q,i)=>Array.from({length:10},(_,k)=>{ const r=[0.05,0.12,0.14,0.09,0.02][i]; return f(q,0.92+Math.sin(k/10*TAU)*r,Math.cos(k/10*TAU)*r*0.8); })),c); skinTube(Mt,[f(0.3,0.95,-0.28),f(0.3,0.95,0.28)],0.018,C.k,6); col(f,-0.5,0.7,-0.2,0.2,1); }
  { const f=at(-139.3,-94.6,0), h=1.9; for(const [x0,x1,z0,z1] of [[-1.7,1.7,-1.4,-1.34],[-1.7,-1.64,-1.4,1.4],[1.64,1.7,-1.4,1.4],[-1.7,-0.45,1.34,1.4],[0.45,1.7,1.34,1.4]]) Wd.box(f,x0,x1,-0.2,h,z0,z1,C.w,0.9); Wd.box(f,-0.45,0.45,1.55,h,1.34,1.4,C.w); for(const x of [-1.05,1.05]){ T.box(f,x-0.3,x+0.3,0.85,1.45,1.4,1.43,WHITE); K.T.box(f,x-0.24,x+0.24,0.91,1.39,1.43,1.44,lin('#54687a')); } emitRoof(cs,f,0,1.7,1.4,f.y+h,'gable',36,0.25,0.25,lin('#a8392c'),C.w); col(f,-1.7,1.7,-1.4,1.4,2.6); }
  for(const [x,z,a] of [[-151,-104.9,0],[-134,-110.1,Math.PI]]){ const f=at(x,z,a); for(const q of [0,0.16,0.32]) Wd.box(f,-0.85,0.85,0.42,0.46,-0.2+q,-0.07+q,C.w); for(const q of [0.6,0.78]) Wd.box(f,-0.85,0.85,q,q+0.12,-0.28,-0.24,C.w); for(const q of [-0.7,0.7]) Mt.box(f,q-0.03,q+0.03,0,0.9,-0.28,0.24,C.k); col(f,-0.85,0.85,-0.3,0.26,0.9); }
  for(const [x,z] of [[-152.5,-94.5],[-133,-93.8],[-123.8,-95],[-123.6,-112]]) addTree(x,z,5.5,5.2,new THREE.Color(0x5f8a3c),0);
  for(let x=-153.5;x<-123;x+=2) Hd.box(frame(x,-92.6,0,gy(x,-92.6)),-1,1,-0.1,1.15,-0.4,0.4,lin('#4f7a35')); }
