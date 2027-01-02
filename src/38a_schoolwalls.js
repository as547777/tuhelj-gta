/* ===================== school façades with real windows (photos 103-108): called from 38_school.js ===================== */
// old school: cream render, pink plinth, tall windows with moulded hoods, white grilles on the ground floor
function oldSchool(cs,r,y0){ const ang=r[2]+Math.PI/2, f=frame(r[0],r[1],ang), hl=r[4]/2, hw=r[3]/2, e=y0+8.6, yb=SCH_LV.low-2; const H=heroGroups(cs,r[0],r[1]); const W=lin('#efe6d2'), TC=lin('#f7f1e4'), P=lin('#c79a90'), FR=lin('#4a4d50'), GR=lin('#eceae4');
  boxWalls(f,ang,hl,hw).forEach((m,k)=>{ const n=k%2?3:6, wins=[], g=[]; for(let i=0;i<n;i++){ const s=m.L*(i+0.5)/n; g.push(hoodWindow(H,m,s,y0+1.55,1.05,1.75,false,{wc:W,rc:TC,fc:TC,tc:TC,gv:i%3?'plain':'sheer'})); wins.push(hoodWindow(H,m,s,y0+5.05,1.1,2.1,true,{wc:W,rc:TC,fc:FR,tc:TC,gv:i%2?'plain':'blind'})); }
    const all=g.concat(wins); facadeSeg(H.wall,m,[[0,yb],[m.L,yb],[m.L,e],[0,e]],all.map(o=>o.hole),W); all.forEach(o=>o.draw());
    const T=H.trim; plinthSeg(H.plinth,m,yb,y0+1.2,[],P); T.box(m.T,0,m.L,y0+1.2,y0+1.3,0,0.09,TC); T.box(m.T,-0.06,m.L+0.06,y0+4.12,y0+4.26,0,0.07,TC); T.box(m.T,-0.12,m.L+0.12,y0+4.26,y0+4.42,0,0.14,TC); T.box(m.T,-0.1,m.L+0.1,e-0.5,e-0.3,0,0.1,TC); T.box(m.T,-0.22,m.L+0.22,e-0.3,e-0.02,0,0.24,TC);
    for(const s of [0.3,m.L-0.3]) T.box(m.T,s-0.3,s+0.3,y0+1.3,e-0.5,0,0.05,TC);
    if(!GAME.touch) g.forEach(o=>{ const h=o.hole, s0=h[0][0], s1=h[1][0], a=h[0][1], b=h[2][1]; for(let q=0;q<=6;q++) beam(H.metal,m.T(s0-0.08+(s1-s0+0.16)*q/6,a-0.05,0.13),m.T(s0-0.08+(s1-s0+0.16)*q/6,b+0.08,0.13),0.012,GR); for(const yy of [a+0.1,(a+b)/2,b-0.05]) beam(H.metal,m.T(s0-0.1,yy,0.13),m.T(s1+0.1,yy,0.13),0.014,GR); });
    beam(H.metal,m.T(m.L-0.75,y0+0.1,0.12),m.T(m.L-0.75,e-0.3,0.12),0.05,lin('#8f9498')); });
  emitRoof(cs,f,ang,hl,hw,e,'hip',33,0.65,0.65,lin('#9a6650'),lin('#e9e4da')); const rt=e+hw*Math.tan(33*Math.PI/180);
  for(const [x,z,h] of [[-4.5,2.2,1.4],[1.5,-2.4,1.5],[5.2,1.6,1.2]]){ const p=f(x,0,z), c=frame(p[0],p[2],ang), y=roofYat(z,hw,e,33); const yt=rt+0.45+h*0.1; H.wall.box(c,-0.38,0.38,y-0.4,yt,-0.27,0.27,lin('#b98a74'),0.5); H.trim.box(c,-0.45,0.45,yt,yt+0.09,-0.34,0.34,lin('#a39d92')); for(const q of [-0.17,0.17]){ const s=c(q,0,0); H.trim.cyl(frame(s[0],s[2],0),0.09,0.08,yt+0.09,yt+0.34,10,lin('#8c4a34')); } }
  localCollider(f,ang,-hl,hl,-hw,hw,yb-1,e+4); return {f,ang,hl,hw,e}; }
// modern wing: ribbon windows in dark frames with coloured panels under them, folded red roof
function wingWalls(cs,r,y0,two){ const [cx,cz,ang,L,Wd]=r, f=frame(cx,cz,ang), hl=L/2, hw=Wd/2, e=y0+(two?7.4:3.8), yb=SCH_LV.low-2, pt=two?17:14; const W=lin('#f3f2ed'), RED='#b04c40', DK=lin('#34373b'), DP=lin('#9c4238');
  boxWalls(f,ang,hl,hw).forEach((m,k)=>{ const H=heroGroups(cs,...(()=>{ const p=m.T(m.L/2,0,0); return [p[0],p[2]]; })()); const n=k%2?2:Math.round(m.L/4.3), bay=m.L/n, holes=[]; const ww=Math.min(3.5,bay-0.75);
    for(let i=0;i<n;i++) for(let lv=0;lv<(two?2:1);lv++){ const s=bay*(i+0.5); if(two&&k===0&&lv===0&&s<33&&s>5) continue; /* the low front part stands here */ holes.push([holeRect(s-ww/2,s+ww/2,y0+(lv?4.35:0.45),y0+(lv?6.45:2.95)),i,lv]); }
    const rt=e+hw*Math.tan(pt*Math.PI/180); facadeSeg(H.wall,m,k%2?[[0,yb],[m.L,yb],[m.L,e],[m.L/2,rt],[0,e]]:[[0,yb],[m.L,yb],[m.L,e],[0,e]],holes.map(h=>h[0]),W); plinthSeg(H.plinth,m,yb,y0+0.3,[],lin('#d0ccc2'));
    for(const [h,i,lv] of holes){ rectWindow(H,m,h,{cols:4,dep:0.22,fw:0.06,mw:0.05,fc:DK,wc:W,rc:W,gv:(i+lv)%3?'plain':'blind',sc:W,sillOut:0.1}); const s0=h[0][0]+0.06, cw=(h[1][0]-h[0][0]-0.12)/4, ph=lv?0.5:0.85; for(let q=0;q<4;q++){ const col=!lv&&(i*4+q)%11===5?'#e3b52a':(i+q)%4===1?'#9fa8a6':'#ecebe5'; H.trim.box(m.T,s0+q*cw+0.03,s0+(q+1)*cw-0.03,h[0][1]+0.06,h[0][1]+ph,-0.2,-0.17,lin(col)); } H.trim.box(m.T,h[0][0],h[1][0],h[0][1]+ph,h[0][1]+ph+0.05,-0.2,-0.14,DK);
      if(k===2&&lv===0&&i%2===0) geraniums(cs,m,h[0][0]+0.2,h[1][0]-0.2,h[0][1]+0.05,0.2); }
    if(!(k%2)) for(let i=0;i<=n;i+=3){ const s=clamp(i*bay,0.15,m.L-0.15); beam(H.metal,m.T(s,y0+0.1,0.1),m.T(s,e-0.45,0.1),0.055,DP); beam(H.metal,m.T(s,e-0.45,0.1),m.T(s,e-0.2,0.75),0.055,DP); } });
  emitRoof(cs,f,ang,hl,hw,e,'gable',pt,0.9,0.7,lin(RED),lin('#a5463b'),'metal'); seamRoof(cs,f,hl,hw,e,pt,0.9,0.7,RED,two);
  if(two){ const p=f(0,0,0), G=cs.get('cloth',p[0],p[2]), Gs=cs.get('glassW',p[0],p[2]), t=Math.tan(pt*Math.PI/180); for(const x of [-20,-7,6,19]) G.box(f,x-0.3,x+0.3,e+0.9,e+hw*t+1.0,-1.3,-0.7,lin('#a5463b')); for(let x=-22;x<4;x+=3.2) for(const s of [-1,1]){ const z0=s*2.2,z1=s*3.2,Y=z=>e+(hw-Math.abs(z))*t+0.09; Gs.quad(f(x-0.4,Y(z0),z0),f(x+0.4,Y(z0),z0),f(x+0.4,Y(z1),z1),f(x-0.4,Y(z1),z1),[0,0.5],[0.5,0.5],[0.5,1],[0,1],WHITE,[0,1,0]); } }
  localCollider(f,ang,-hl,hl,-hw,hw,yb-1,e+4); }
// sports hall: white base with orange-framed windows, grey canopy with a red strip, salmon upper wall, deep grey roof edge
function hallWalls(cs,r,y0){ const [cx,cz,ang,L,Wd]=r, f=frame(cx,cz,ang), hl=L/2, hw=Wd/2, e=y0+9.2, yb=SCH_LV.low-2, pt=9, ys=y0+4.4; const W=lin('#f2f1ec'), S=lin('#e9a985'), OR=lin('#dd6f3a'), GY=lin('#9aa0a4'), RED=lin('#9c4238'); const rt=e+hw*Math.tan(pt*Math.PI/180);
  boxWalls(f,ang,hl,hw).forEach((m,k)=>{ const H=heroGroups(cs,...(()=>{ const p=m.T(m.L/2,0,0); return [p[0],p[2]]; })()); const n=Math.round(m.L/5.3), bay=m.L/n, lo=[], hi=[];
    for(let i=0;i<n;i++){ const s=bay*(i+0.5); if(i%3!==2) lo.push(holeRect(s-1.35,s+1.35,y0+1.75,y0+3.0)); hi.push(holeRect(s-1.55,s+1.55,y0+5.7,y0+7.35)); }
    facadeSeg(H.wall,m,[[0,yb],[m.L,yb],[m.L,ys],[0,ys]],lo,W); facadeSeg(H.wall,m,k%2?[[0,ys],[m.L,ys],[m.L,e],[m.L/2,rt],[0,e]]:[[0,ys],[m.L,ys],[m.L,e],[0,e]],hi,S); plinthSeg(H.plinth,m,yb,y0+0.35,[],lin('#d0ccc2'));
    for(const h of lo) rectWindow(H,m,h,{cols:3,dep:0.2,fw:0.09,fc:OR,wc:W,rc:W,gv:'plain',sc:W}); for(const h of hi) rectWindow(H,m,h,{cols:3,rows:2,dep:0.2,fw:0.09,fc:OR,wc:S,rc:S,gv:'plain',sc:W});
    H.trim.box(m.T,0,m.L,y0+4.95,y0+5.55,0,0.06,W);
    if(k===0){ H.trim.box(m.T,0.2,m.L-0.2,y0+3.5,y0+4.25,0,1.7,GY); H.metal.quad(m.T(0.2,y0+4.25,1.75),m.T(m.L-0.2,y0+4.25,1.75),m.T(m.L-0.2,y0+4.9,0.05),m.T(0.2,y0+4.9,0.05),[0,0],[1,0],[1,1],[0,1],RED,[0,1,0]); }
    if(!(k%2)){ H.trim.box(m.T,-0.7,m.L+0.7,e-0.75,e+0.3,0.7,1.0,GY); H.trim.box(m.T,-0.7,m.L+0.7,e-0.75,e-0.68,0,0.8,lin('#c9ccce')); for(let i=1;i<n;i+=2){ const s=i*bay; beam(H.metal,m.T(s,y0+0.1,0.12),m.T(s,e-0.8,0.12),0.06,lin('#a9adb0')); } } });
  emitRoof(cs,f,ang,hl,hw,e+0.1,'gable',pt,0.7,0.7,lin('#8f4a40'),lin('#a9adb0'),'metal'); seamRoof(cs,f,hl,hw,e+0.1,pt,0.7,0.7,'#8f4a40',false);
  localCollider(f,ang,-hl,hl,-hw,hw,yb-1,e+4); return {f,hl,hw,e}; }
function ballNetTex(){ const c=cvs(256,256), g=c.getContext('2d'); g.clearRect(0,0,256,256); g.strokeStyle='rgba(214,222,210,0.8)'; g.lineWidth=2.2; for(let i=0;i<=256;i+=32){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,256); g.stroke(); g.beginPath(); g.moveTo(0,i); g.lineTo(256,i); g.stroke(); } return mkTex(c); }
