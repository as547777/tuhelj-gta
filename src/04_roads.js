/* ===================== roads ===================== */
const CENTER=[-258,-46];
function smoothCorners(P,r=6,it=2){ let Q=P.map(p=>[p[0],p[1]]);
  for(let k=0;k<it;k++){ if(Q.length<3) return Q; const R=[Q[0]];
    for(let i=1;i<Q.length-1;i++){ const a=Q[i-1], b=Q[i], c=Q[i+1]; const l1=Math.hypot(b[0]-a[0],b[1]-a[1]), l2=Math.hypot(c[0]-b[0],c[1]-b[1]); if(l1<0.01||l2<0.01){ R.push(b); continue; }
      const d1=Math.min(r,0.3*l1), d2=Math.min(r,0.3*l2); R.push([b[0]-(b[0]-a[0])/l1*d1, b[1]-(b[1]-a[1])/l1*d1],[b[0]+(c[0]-b[0])/l2*d2, b[1]+(c[1]-b[1])/l2*d2]); }
    R.push(Q[Q.length-1]); Q=R; r*=0.5; }
  return Q; }
function resample(P,step){ const out=[[P[0][0],P[0][1],0]]; let s=0, carry=0;
  for(let i=0;i<P.length-1;i++){ const a=P[i], b=P[i+1]; const L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<1e-6) continue; let d=step-carry;
    while(d<=L){ const t=d/L; out.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, s+d]); d+=step; }
    carry=L-(d-step); s+=L; }
  const last=P[P.length-1]; const lp=out[out.length-1]; if(Math.hypot(last[0]-lp[0],last[1]-lp[1])>0.3) out.push([last[0],last[1],s]);
  return out; }
function tangents(S){ const T=[]; for(let i=0;i<S.length;i++){ const a=S[Math.max(0,i-1)], b=S[Math.min(S.length-1,i+1)]; let tx=b[0]-a[0], tz=b[1]-a[1]; const l=Math.hypot(tx,tz)||1; T.push([tx/l,tz/l]); } return T; }
// spatial index of road samples
const RIDX={cell:10,map:new Map(),samples:[]};
function ridxAdd(s){ const k=Math.floor(s.x/10)+'|'+Math.floor(s.z/10); let a=RIDX.map.get(k); if(!a){a=[];RIDX.map.set(k,a);} a.push(s); RIDX.samples.push(s); }
function nearestRoad(x,z,maxd=20,filter){ let best=null, bd=maxd; const r=Math.ceil(maxd/10); const cx=Math.floor(x/10), cz=Math.floor(z/10);
  for(let i=-r;i<=r;i++) for(let j=-r;j<=r;j++){ const a=RIDX.map.get((cx+i)+'|'+(cz+j)); if(!a) continue; for(const s of a){ if(filter && !filter(s)) continue; const d=Math.hypot(s.x-x,s.z-z)-s.w/2; if(d<bd){ bd=d; best=s; } } }
  return best? {s:best,d:bd}:null; }
function roadClear(x,z,margin){ const n=nearestRoad(x,z,margin+8); return !n || n.d>margin; }
// Road grading: the 6 m height grid makes roads climb every bump and lean sideways. Like real roads,
// smooth each road's long profile, limit its grade, then cut/fill the terrain so the road is level across.
// Runs after flattenSites() and before anything else reads getHeight(), so buildings, props and cars all sit on the graded ground.
function gradeRoads(){
  const acc=new Float32Array(NX*NZ), ws=new Float32Array(NX*NZ), wm=new Float32Array(NX*NZ);
  const step=1.5;
  for(const r of ROADS){ if(r.t==='path'||r.b) continue;
    const main=r.t==='primary'||r.t==='secondary'||r.t==='tertiary';
    const track=r.t==='track';
    const S=resample(smoothCorners(r.P,8,2),step); if(S.length<3) continue;
    const H0=S.map(p=>getHeight(p[0],p[1]));
    // low-pass the long profile (two box passes ≈ gaussian)
    const win=main?20:track?6:8; let H=H0.slice();
    for(let pass=0;pass<2;pass++){ const o=H.slice(); for(let i=0;i<H.length;i++){ let s=0,n=0; for(let k=-win;k<=win;k++){ const j=i+k; if(j<0||j>=H.length) continue; s+=o[j]; n++; } H[i]=s/n; } }
    // keep the ends on the original ground so junctions meet, never cut/fill more than a few metres
    const maxCut=main?6:3.5;
    for(let i=0;i<H.length;i++){ const e=Math.min(1,Math.min(i,H.length-1-i)/6); H[i]=H0[i]+(H[i]-H0[i])*e; H[i]=clamp(H[i],H0[i]-maxCut,H0[i]+maxCut); }
    // grade limit (forward + backward pass)
    const g=(main?0.11:track?0.2:0.15)*step;
    for(let i=1;i<H.length;i++) H[i]=clamp(H[i],H[i-1]-g,H[i-1]+g);
    for(let i=H.length-2;i>=0;i--) H[i]=clamp(H[i],H[i+1]-g,H[i+1]+g);
    // the grade limit must not drag a hill down into the valley (or build a dam): never move the road far from the ground
    for(let i=0;i<H.length;i++) H[i]=clamp(H[i],H0[i]-maxCut,H0[i]+(main?4:1.5));
    const hw=r.w/2, IN=hw+(track?2.5:4.5), OUT=hw+(track?9:15), pri=main?3:track?0.6:1.5;
    for(let i=0;i<S.length;i++){ const x=S[i][0], z=S[i][1];
      const ix0=Math.max(0,Math.floor((x-OUT-X0)/CELL)), ix1=Math.min(NX-1,Math.ceil((x+OUT-X0)/CELL)), iz0=Math.max(0,Math.floor((z-OUT-Z0)/CELL)), iz1=Math.min(NZ-1,Math.ceil((z+OUT-Z0)/CELL));
      for(let iz=iz0;iz<=iz1;iz++) for(let ix=ix0;ix<=ix1;ix++){ const d=Math.hypot(X0+ix*CELL-x,Z0+iz*CELL-z); if(d>=OUT) continue;
        const w=d<=IN?1:1-smooth(IN,OUT,d); const k=iz*NX+ix; const kw=pri*Math.exp(-(d*d)/(2*36)); acc[k]+=kw*H[i]; ws[k]+=kw; if(w>wm[k]) wm[k]=w;
        const c=d<=hw+3?1:1-smooth(hw+3,hw+8,d); if(c>ROADMASK[k]) ROADMASK[k]=c; } } }
  for(let k=0;k<NX*NZ;k++){ if(ws[k]>0) HEI[k]+=(acc[k]/ws[k]-HEI[k])*wm[k]; }
}
// the small streams run downhill in a shallow bed; without it the relief would swallow the water in places
function carveStreams(){ for(const w of WATER){ if(/Pristav/.test(w.n||'')) continue; const S=resample(w.P,3); if(S.length<3) continue; let h=S.map(p=>getHeight(p[0],p[1])); const rev=h[0]<h[h.length-1]; if(rev){ S.reverse(); h.reverse(); w.P.reverse(); }
    for(let i=1;i<h.length;i++) h[i]=Math.max(Math.min(h[i],h[i-1]),h[i]-3);
    for(let i=0;i<S.length;i++){ const [x,z]=S[i]; const i0=Math.round((x-X0)/CELL), j0=Math.round((z-Z0)/CELL); for(let j=Math.max(0,j0-1);j<=Math.min(NZ-1,j0+1);j++) for(let q=Math.max(0,i0-1);q<=Math.min(NX-1,i0+1);q++){ if(Math.hypot(X0+q*CELL-x,Z0+j*CELL-z)>7) continue; const k=j*NX+q; if(ROADMASK[k]<0.3) HEI[k]=Math.min(HEI[k],h[i]-0.15); } } } }
const ROADMASK=new Float32Array(NX*NZ); // 1 on/next to a graded road; flattenSites leaves those nodes alone
const ROADMESH={};
/* ---- junctions: one road has the right of way, its surface and lines run through; the other one ends at its edge ---- */
const ROADRANK={primary:6,secondary:5,tertiary:4,unclassified:3,residential:2,service:1.5,track:1,path:0.5};
const rrank=r=>(ROADRANK[r.t]||1)-(r.gravel?0.4:0)+r.w*0.01;
const rend=(r,i)=>Math.min(i,r.S.length-1-i)*1.5;
function roadWins(o,io,r,ir){ const a=rrank(o), b=rrank(r); if(Math.abs(a-b)>0.02) return a>b; const ea=rend(o,io), eb=rend(r,ir); if(Math.abs(ea-eb)>2) return ea>eb; return o.rid<r.rid; }
/* how deep a point of road r lies inside a road that has priority over it (metres from that road's edge; negative = outside) */
function roadOver(r,x,z,i,out){ let best=-99; const cx=Math.floor(x/10), cz=Math.floor(z/10); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const L=RIDX.map.get((cx+a)+'|'+(cz+b)); if(!L) continue; for(const s of L){ if(s.rid===r.rid) continue; const dx=x-s.x, dz=z-s.z, al=dx*s.tx+dz*s.tz; if(Math.abs(al)>0.85) continue; const d=s.w/2-Math.abs(dz*s.tx-dx*s.tz); if(d<=best||d<-9) continue; if(r.joins&&r.joins.has(s.rid)) continue; if(!roadWins(s.road,s.i,r,i)) continue; best=d; if(out) out.s=s; } } return best; }
function sinkUnder(r,q,i){ const o={}; if(roadOver(r,q[0],q[2],i,o)>0.02&&o.s){ const s=o.s, R=s.road.rows; if(R){ const A=R[s.i], la=((q[2]-s.z)*s.tx-(q[0]-s.x)*s.tz)/(s.w/2), n=A.length-1, u=clamp((la+1)/2*n,0,n-0.001), k=Math.floor(u); q[1]=Math.min(q[1],A[k][1]*(1-u+k)+A[k+1][1]*(u-k)-0.035); } } return q; }
function findJunctions(){ const JX=[], R=ROADS.filter(r=>r.S&&r.S.length>3);
  // two roads that meet end to end in one line are one road
  for(const r of R) for(const e of [0,r.S.length-1]){ const p=r.S[e]; for(const o of R){ if(o===r||Math.abs(rrank(o)-rrank(r))>1.2) continue; for(const k of [0,o.S.length-1]){ const q=o.S[k]; if(Math.hypot(p[0]-q[0],p[1]-q[1])>2) continue; const a=e?1:-1, b=k?1:-1; if((r.T[e][0]*o.T[k][0]+r.T[e][1]*o.T[k][1])*a*b<-0.7){ (r.joins=r.joins||new Set()).add(o.rid); if(!r['bent'+e]){ const u=a*b<0?1:-1, tx=r.T[e][0]+o.T[k][0]*u, tz=r.T[e][1]+o.T[k][1]*u, l=Math.hypot(tx,tz)||1; r.T[e]=[tx/l,tz/l]; o.T[k]=[tx/l*u,tz/l*u]; r['bent'+e]=o['bent'+k]=1; } /* one shared cross-section, no wedge between them */ } } } }
  for(const r of R){ if(r.t==='path') continue; const n=r.S.length; for(const e of [0,n-1]){ const o={}; const p=r.S[e]; const d0=roadOver(r,p[0],p[1],e,o); if(d0<-1.6||!o.s) continue; const m=o.s.road, dir=e?-1:1;
      // walk away from the junction until the middle of this road has left the other one
      let k=e, c=0; while(k>0-1&&k<n&&c<14&&roadOver(r,r.S[k][0],r.S[k][1],k)>0){ k+=dir; c++; } if(k<1||k>n-2||c>=14) continue;
      const J={r,m,k,dir,sides:[]}; const both=r.w>=3&&m.w>=3&&r.t!=='track'&&m.t!=='track'; const Rm=!both?1.6:(rrank(r)>=4&&rrank(m)>=4)?5:rrank(r)>=2?4:3;
      for(const sd of [1,-1]){ let A=null; for(const Rr of [Rm,Rm*0.6,Rm*0.35]){ const hw=r.w/2; let prev=null; for(let j=k-2*dir,q=0;q<16&&j>=0&&j<n;j+=dir,q++){ const nx=-r.T[j][1]*sd, nz=r.T[j][0]*sd; const x=r.S[j][0]+nx*(hw+Rr), z=r.S[j][1]+nz*(hw+Rr); const w=edgeOf(m,x,z); if(!w) { prev=null; continue; } const g=w.d-Rr; if(prev&&prev.g<0&&g>=0){ const u=-prev.g/(g-prev.g), L=(a,b)=>a+(b-a)*u; const C=[L(prev.x,x),L(prev.z,z)], N=[L(prev.nx,nx),L(prev.nz,nz)], w2=edgeOf(m,C[0],C[1]); if(!w2) break; const Ts=[C[0]-N[0]*Rr,C[1]-N[1]*Rr], Tm=[C[0]-w2.nx*Rr,C[1]-w2.nz*Rr]; A={R:Rr,C,Ts,Tm,sR:L(prev.s,r.S[j][2]),sM:w2.s,mside:w2.side,N,Nm:[w2.nx,w2.nz],sd}; break; } prev={g,x,z,nx,nz,s:r.S[j][2]}; } if(A) break; }
        if(A){ A.arc=arcOf(A); J.sides.push(A); } }
      if(!J.sides.length) continue; J.both=both; J.walkable=/secondary|primary/.test(r.t)&&/secondary|primary/.test(m.t);
      const end=r.S[e][2]; for(const A of J.sides){ (r.cuts=r.cuts||[]).push({side:A.sd,a:Math.min(end,A.sR)-(e?0:9),b:Math.max(end,A.sR)+(e?9:0),rid:m.rid,arc:J.walkable}); if(J.walkable) A.walk=A.arc.map(q=>({p:[q[0],q[1],q[2]],t:[q[4],-q[3]]})); }
      if(both&&J.sides.length===2&&J.sides[0].mside===J.sides[1].mside){ const a=Math.min(J.sides[0].sM,J.sides[1].sM), b=Math.max(J.sides[0].sM,J.sides[1].sM); if(b-a<40) (m.cuts=m.cuts||[]).push({side:J.sides[0].mside,a,b,rid:r.rid,arc:J.walkable}); }
      JX.push(J); } }
  return JX; }
/* distance of a point from the edge of a road, with the side, the place along it and the direction outwards */
function edgeOf(m,x,z){ let b=1e9,w=null; for(let i=0;i<m.S.length-1;i++){ const a=m.S[i], c=m.S[i+1], dx=c[0]-a[0], dz=c[1]-a[1], l2=dx*dx+dz*dz||1e-6, t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1), px=a[0]+dx*t, pz=a[1]+dz*t, d=Math.hypot(x-px,z-pz); if(d<b){ b=d; w={d:d-m.w/2,s:a[2]+(c[2]-a[2])*t,nx:(x-px)/(d||1),nz:(z-pz)/(d||1),side:Math.sign((z-pz)*dx-(x-px)*dz)||1}; } } return w; }
function arcOf(A){ let a0=Math.atan2(A.Tm[1]-A.C[1],A.Tm[0]-A.C[0]), a1=Math.atan2(A.Ts[1]-A.C[1],A.Ts[0]-A.C[0]); let d=a1-a0; while(d>Math.PI) d-=TAU; while(d<-Math.PI) d+=TAU; const n=Math.max(4,Math.ceil(Math.abs(d)*A.R/0.8)), L=[]; for(let i=0;i<=n;i++){ const a=a0+d*i/n, c=Math.cos(a), s=Math.sin(a); L.push([A.C[0]+c*A.R,A.C[1]+s*A.R,Math.abs(d)*A.R*i/n,-c,-s]); } return L; } // x, z, length, direction away from the asphalt
function junctionMesh(JX,cs,surfY,white){ const Y=(J,x,z)=>Math.max(surfY(x,z,1,0,1.5),surfY(x,z,0,1,1.5)); ROADMESH.fill=[];
  for(const J of JX){ const {r,m}=J; const kind=J.both?(r.kind==='main'&&m.kind==='main'?'main':r.kind==='gravel'?'gravel':'local'):r.kind; const paint=q=>/primary|secondary|tertiary/.test(q.t);
    for(const A of J.sides){ const g=cs.get(kind,A.C[0],A.C[1]); // corner point where the two edges would meet
      const X=[A.Tm[0],A.Tm[1]]; { const ax=-A.Nm[1], az=A.Nm[0], bx=-A.N[1], bz=A.N[0], dt=ax*bz-az*bx; if(Math.abs(dt)>0.15){ const t=((A.Ts[0]-A.Tm[0])*bz-(A.Ts[1]-A.Tm[1])*bx)/dt; X[0]+=ax*t; X[1]+=az*t; } else { X[0]=(A.Tm[0]+A.Ts[0])/2; X[1]=(A.Tm[1]+A.Ts[1])/2; } }
      const P=(q,u)=>{ const x=X[0]+(q[0]-X[0])*u, z=X[1]+(q[1]-X[1])*u; return sinkUnder(r,[x,Y(J,x,z),z],J.k); }, uv=p=>kind==='track'?[0.5,p[2]/5]:[p[0]/4,p[2]/4]; for(let i=0;i<A.arc.length-1;i++) for(let k=0;k<3;k++){ const a=P(A.arc[i],k/3), b=P(A.arc[i+1],k/3), c=P(A.arc[i+1],(k+1)/3), d=P(A.arc[i],(k+1)/3); g.quad(a,b,c,d,uv(a),uv(b),uv(c),uv(d),white,[0,1,0]); } ROADMESH.fill.push({C:A.C,R:A.R,X});
      if(paint(r)&&paint(m)&&r.t!=='tertiary'&&m.t!=='tertiary'){ const pg=cs.get('paint',A.C[0],A.C[1]); const q=(a,o)=>{ const x=a[0]-a[3]*o, z=a[1]-a[4]*o; return [x,Y(J,x,z)+0.012,z]; }; for(let i=0;i<A.arc.length-1;i++) pg.quad(q(A.arc[i],0.25),q(A.arc[i],0.39),q(A.arc[i+1],0.39),q(A.arc[i+1],0.25),[0,0],[1,0],[1,1],[0,1],white,[0,1,0]); } }
    // give-way line for the traffic that has to wait (right-hand lane)
    if(J.both&&rrank(r)>=4){ const k=J.k, p=r.S[k], t=r.T[k], rx=-t[1]*-J.dir*1, rz=t[0]*-J.dir*1; const pg=cs.get('paint',p[0],p[1]); for(let o=0.25;o<r.w/2-0.5;o+=0.75){ const q=(a,b)=>{ const x=p[0]+rx*a+t[0]*b, z=p[1]+rz*a+t[1]*b; return [x,Y(J,x,z)+0.014,z]; }; pg.quad(q(o,-0.2),q(o+0.45,-0.2),q(o+0.45,0.2),q(o,0.2),[0,0],[1,0],[1,1],[0,1],white,[0,1,0]); } } } }
/* the height of the asphalt itself, so wheels and feet stand on it and not in it */
function roadY(x,z){ const cx=Math.floor(x/10), cz=Math.floor(z/10); let y=-1e9; for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const L=RIDX.map.get((cx+a)+'|'+(cz+b)); if(!L) continue; for(const s of L){ const dx=x-s.x, dz=z-s.z, al=dx*s.tx+dz*s.tz; if(al<-0.05||al>1.6) continue; const la=dz*s.tx-dx*s.tz, hw=s.w/2; if(Math.abs(la)>hw+0.05) continue; const R=s.road.rows; if(!R) continue; const A=R[s.i], B=R[Math.min(R.length-1,s.i+1)], n=A.length-1, u=clamp((la/hw+1)/2*n,0,n-0.001), k=Math.floor(u), f=u-k, v=clamp(al/1.5,0,1); const h=(A[k][1]*(1-f)+A[k+1][1]*f)*(1-v)+(B[k][1]*(1-f)+B[k+1][1]*f)*v; if(h>y) y=h; } } return y; }
function buildRoads(scene){
  const matMain=new THREE.MeshStandardMaterial({map:TEX.asphalt,roughness:0.88,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const matLocal=new THREE.MeshStandardMaterial({map:TEX.asphaltOld,roughness:0.9,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const matTrack=new THREE.MeshStandardMaterial({map:TEX.track,roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const matPaint=new THREE.MeshStandardMaterial({color:0xe9e8e0,roughness:0.65,metalness:0,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});
  const matCurb=new THREE.MeshStandardMaterial({map:TEX.concrete,roughness:0.9,vertexColors:true}); window.ROADMATS=[matMain,matLocal,matPaint,matCurb]; if(NAT.ok) for(const m of [matMain,matLocal]){ m.normalMap=TEX.asphaltN; m.normalScale=new THREE.Vector2(0.8,0.8); m.color.setRGB(1.12,1.04,0.92); m.roughness=0.95; } // rain makes these wet (60_look.js)
  const cs=new ChunkSet(500);
  const LIFT=0.07;
  const surfY=(x,z,tx,tz,st)=> Math.max(getHeight(x,z), getHeight(x+tx*st*0.5,z+tz*st*0.5), getHeight(x-tx*st*0.5,z-tz*st*0.5))+LIFT;
  const white=new THREE.Color(1,1,1);
  let rid=0;
  for(const r of ROADS){ rid++;
    const main=(r.t==='primary'||r.t==='secondary'||r.t==='tertiary'||r.t==='unclassified');
    const kind=r.gravel?'gravel':(r.t==='track'||r.t==='path')?'track':(main && r.t!=='unclassified'?'main':'local');
    const step=1.5; const P=smoothCorners(r.P,8,2); const S=resample(P,step); if(S.length<2) continue; const T=tangents(S);
    r.S=S; r.T=T; r.rid=rid;
    for(let i=0;i<S.length;i++) ridxAdd({x:S[i][0],z:S[i][1],tx:T[i][0],tz:T[i][1],w:r.w,t:r.t,n:r.n,ref:r.ref,rid,i,road:r});
    r.kind=kind; }
  const JX=findJunctions();
  for(const r of ROADS){ if(!r.S) continue; const S=r.S, T=r.T, kind=r.kind, step=1.5;
    const hw=r.w/2; const across=kind==='track'?[-1,0,1]:[-1,-0.5,0,0.5,1];
    const rows=S.map((p,i)=>{ const nx=-T[i][1], nz=T[i][0]; return across.map(k=>{ const x=p[0]+nx*k*hw, z=p[1]+nz*k*hw; return [x, surfY(x,z,T[i][0],T[i][1],step), z]; }); });
    r.rows=rows; r.across=across; }
  // where a side road runs under the main one it lies a little lower, so nothing sticks out through the asphalt
  for(const r of ROADS) if(r.rows) for(let i=0;i<r.rows.length;i++) for(const q of r.rows[i]) sinkUnder(r,q,i);
  for(const r of ROADS){ if(!r.rows) continue; const S=r.S, T=r.T, kind=r.kind, step=1.5, hw=r.w/2, across=r.across, rows=r.rows;
    const g=cs.get(kind,S[0][0],S[0][1]);
    for(let i=0;i<S.length-1;i++){ const A=rows[i], B=rows[i+1];
      for(let k=0;k<across.length-1;k++){ if([A[k],A[k+1],B[k],B[k+1]].every(p=>roadOver(r,p[0],p[2],i)>0.5)) continue; /* the road with priority is already there */
        let u0,u1,v0,v1; if(kind==='track'){ u0=(across[k]+1)/2; u1=(across[k+1]+1)/2; v0=S[i][2]/5; v1=S[i+1][2]/5; } else { u0=across[k]*hw/4; u1=across[k+1]*hw/4; v0=S[i][2]/4; v1=S[i+1][2]/4; }
        g.quad(A[k],A[k+1],B[k+1],B[k],[u0,v0],[u1,v0],[u1,v1],[u0,v1],white,[0,1,0]);
      }
    }
    // markings on main roads
    if(r.t==='primary'||r.t==='secondary'||r.t==='tertiary'){
      const pg=cs.get('paint',S[0][0],S[0][1]);
      const strip=(off,width,dash,gap)=>{ let on=true, acc=0;
        for(let i=0;i<S.length-1;i++){ const segL=S[i+1][2]-S[i][2]; acc+=segL; if(dash){ if(on && acc>dash){ on=false; acc=0; } else if(!on && acc>gap){ on=true; acc=0; } if(!on) continue; }
          const q=(j,o)=>{ const nx=-T[j][1], nz=T[j][0]; const x=S[j][0]+nx*o, z=S[j][1]+nz*o; return [x, surfY(x,z,T[j][0],T[j][1],step)+0.012, z]; };
          const mx=(S[i][0]+S[i+1][0])/2-T[i][1]*off, mz=(S[i][1]+S[i+1][1])/2+T[i][0]*off, sm=(S[i][2]+S[i+1][2])/2; if(roadOver(r,mx,mz,i)>(off?-0.1:-1.2)||(off&&r.cuts&&r.cuts.some(c=>c.side===Math.sign(off)&&sm>c.a&&sm<c.b))) continue;
          const a0=q(i,off-width/2), a1=q(i,off+width/2), b1=q(i+1,off+width/2), b0=q(i+1,off-width/2);
          pg.quad(a0,a1,b1,b0,[0,0],[1,0],[1,1],[0,1],white,[0,1,0]); } };
      if(r.t!=='tertiary'){ strip(hw-0.32,0.14,0,0); strip(-(hw-0.32),0.14,0,0); }
      strip(0,0.12,3,5);
    }
  }
  // sidewalks near centre
  const sideR=175;
  for(const r of ROADS){ if(!r.S || !(r.t==='secondary'||r.t==='primary')) continue;
    for(const side of [1,-1]){
      let run=[];
      let head=null; const at=(s)=>{ let i=0; while(i<r.S.length-2&&r.S[i+1][2]<s) i++; const a=r.S[i], b=r.S[i+1], u=clamp((s-a[2])/((b[2]-a[2])||1),0,1); return {p:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,s],t:r.T[i]}; };
      const flush=(tail)=>{ if(run.length>3){ const L=run.map(i=>({p:r.S[i],t:r.T[i]})); if(head!=null) L.unshift(at(head)); if(tail!=null) L.push(at(tail)); const on=i=>r.joins&&(i<2||i>r.S.length-3); sidewalk(L,side,r,head==null&&!on(run[0]),tail==null&&!on(run[run.length-1])); } run=[]; head=null; };
      for(let i=0;i<r.S.length;i++){ const p=r.S[i]; const inR=Math.hypot(p[0]-CENTER[0],p[1]-CENTER[1])<sideR;
        const nx=-r.T[i][1]*side, nz=r.T[i][0]*side; const ox=p[0]+nx*(r.w/2+0.9), oz=p[1]+nz*(r.w/2+0.9);
        const cut=r.cuts&&r.cuts.find(c=>c.side===side&&p[2]>c.a-0.05&&p[2]<c.b+0.05); if(cut){ flush(cut.arc&&run.length?cut.a:null); head=null; if(cut.arc) r._h=cut.b; else r._h=null; continue; }
        if(!run.length&&r._h!=null){ head=p[2]-r._h<1.7?r._h:null; } r._h=null; const other=nearestRoad(ox,oz,12,s=>s.rid!==r.rid&&!(r.joins&&r.joins.has(s.rid))&&!(r.cuts&&r.cuts.some(c=>c.rid===s.rid)));
        const blocked=(other && other.d<2.2) || BHASH.hit(ox,oz,1.2) || NOWALK.some(P=>pointInPoly(ox,oz,P));
        if(inR && !blocked) run.push(i); else flush(); }
      flush();
    }
  }
  function sidewalk(L,side,r,d0,d1){ const g=cs.get('curb',L[0].p[0],L[0].p[1]); const hw=r.w/2; const W=1.7, H=0.14; const c=new THREE.Color(0.95,0.95,0.93), cdark=new THREE.Color(0.8,0.8,0.78);
    const pts=L.map(({p,t},i)=>{ const low=(d0&&i===0)||(d1&&i===L.length-1); const nx=-t[1]*side, nz=t[0]*side; const ix=p[0]+nx*hw, iz=p[1]+nz*hw; const ox=p[0]+nx*(hw+W), oz=p[1]+nz*(hw+W); const y0=surfY(ix,iz,t[0],t[1],1.5); const yt=Math.max(y0, getHeight(ox,oz)+0.02)+(low?0.015:H); return {i:[ix,y0-0.05,iz], it:[ix,yt,iz], ot:[ox,yt,oz], o:[ox,Math.min(getHeight(ox,oz)-0.1,yt-0.2),oz], s:p[2], n:[nx,nz]}; });
    for(let k=0;k<pts.length-1;k++){ const A=pts[k], B=pts[k+1]; const u0=A.s/2, u1=B.s/2;
      g.quad(A.it,A.ot,B.ot,B.it,[u0,0],[u0,W/2],[u1,W/2],[u1,0],c,[0,1,0]);
      g.quad(A.i,A.it,B.it,B.i,[u0,0],[u0,0.1],[u1,0.1],[u1,0],cdark,[-A.n[0],0,-A.n[1]]);
      g.quad(A.ot,A.o,B.o,B.ot,[u0,0],[u0,0.1],[u1,0.1],[u1,0],cdark,[A.n[0],0,A.n[1]]); }
    SIDEWALKS.push(pts); for(let k=0;k<pts.length-1;k++){ const A=pts[k], B=pts[k+1]; const seg={ax:A.it[0],az:A.it[2],bx:B.it[0],bz:B.it[2],ya:A.it[1],yb:B.it[1],nx:A.n[0],nz:A.n[1],W}; const key=Math.floor(A.it[0]/8)+'|'+Math.floor(A.it[2]/8); for(let u=-1;u<=1;u++) for(let v=-1;v<=1;v++){ const kk=(Math.floor(A.it[0]/8)+u)+'|'+(Math.floor(A.it[2]/8)+v); let L=SWHASH.get(kk); if(!L){ L=[]; SWHASH.set(kk,L); } L.push(seg); } }
  }
  for(const J of JX) for(const A of J.sides) if(A.walk) sidewalk(A.walk,1,{w:0},false,false);
  junctionMesh(JX,cs,surfY,white);
  // crosswalks
  const zebra=[[-255,-65],[-357.5,-9.5],[-107.5,-5],[-243,-252.5]]; /* read off the DGU aerial photo 2024 */
  const pg0=cs.get('paint',CENTER[0],CENTER[1]);
  for(const [x,z] of zebra){ const n=nearestRoad(x,z,15,s=>s.t==='secondary'||s.t==='primary'); if(!n) continue; const s=n.s; const hw=s.w/2-0.4; const nx=-s.tz, nz=s.tx;
    for(let k=-hw;k<hw-0.3;k+=1.0){ const q=(o,a)=>{ const X=s.x+nx*o+s.tx*a, Z=s.z+nz*o+s.tz*a; return [X,getHeight(X,Z)+LIFT+0.02,Z]; }; pg0.quad(q(k,-1.6),q(k+0.5,-1.6),q(k+0.5,1.6),q(k,1.6),[0,0],[1,0],[1,1],[0,1],white,[0,1,0]); }
    CROSSINGS.push([s.x,s.z,s.tx,s.tz,s.w]); }
  // bridge rails
  const railG=cs.get('rail',0,0); const railC=new THREE.Color(0.72,0.74,0.76);
  for(const r of ROADS){ if(!r.b || !r.S) continue; for(const side of [1,-1]){ for(let i=0;i<r.S.length-1;i++){ const p=r.S[i], t=r.T[i]; const nx=-t[1]*side, nz=t[0]*side; const x=p[0]+nx*(r.w/2+0.25), z=p[1]+nz*(r.w/2+0.25); const y=getHeight(x,z); const f=frame(x,z,Math.atan2(t[1],t[0]),y);
      if(i%2==0) railG.box(f,-0.05,0.05,0,0.95,-0.05,0.05,railC); railG.box(f,-0.78,0.78,0.72,0.9,-0.03,0.03,railC); } } }
  const mats={gravel:new THREE.MeshStandardMaterial({map:TEX.gravel||TEX.track,...(NAT.ok?{color:0xcabda4,normalMap:TEX.dirtN,normalScale:new THREE.Vector2(1.3,1.3)}:{}),roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),main:matMain,local:matLocal,track:matTrack,paint:matPaint,curb:matCurb,rail:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:0.6,roughness:0.4})};
  const meshes=cs.meshes(mats,{cast:k=>k==='curb'||k==='rail'});
  for(const m of meshes){ if(m.material!==matCurb && m.material!==mats.rail){ m.castShadow=false; } scene.add(m); }
  ROADMESH.mats=mats;
}
const SIDEWALKS=[], CROSSINGS=[];
const SWHASH=new Map(); // sidewalk top surfaces, so you walk ON the pavement instead of sinking into it
function sidewalkAt(x,z){ const L=SWHASH.get(Math.floor(x/8)+'|'+Math.floor(z/8)); if(!L) return -1e9; let best=-1e9; for(const s of L){ const dx=s.bx-s.ax, dz=s.bz-s.az, l2=dx*dx+dz*dz||1e-6; const t=((x-s.ax)*dx+(z-s.az)*dz)/l2; if(t<-0.05||t>1.05) continue; const px=s.ax+dx*t, pz=s.az+dz*t; const o=(x-px)*s.nx+(z-pz)*s.nz; if(o<-0.05||o>s.W+0.05) continue; const y=s.ya+(s.yb-s.ya)*clamp(t,0,1); if(y>best) best=y; } return best; }
