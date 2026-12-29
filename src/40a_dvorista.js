/* Pristava: the stonecutter's yard and the two pale gravel lots by the cemetery road, outlines read off the DGU aerial photo 2024 */
const LOTS=[[[-929.8,-100.0],[-895.0,-102.4],[-870.4,-85.0],[-889.6,-58.0],[-892.9,-37.0],[-918.4,-32.8],[-922.0,-49.6],[-916.6,-65.5],[-925.6,-85.0]],[[-864.4,-80.2],[-821.2,-58.6],[-824.8,-53.2],[-838.6,-31.6],[-850.0,-31.0],[-875.5,-43.0],[-888.4,-58.0],[-880.0,-74.2]],[[-815.8,-55.6],[-772.0,-36.4],[-730.0,-25.0],[-676.0,-17.2],[-667.0,-10.6],[-668.8,-5.8],[-748.0,-4.6],[-806.0,-9.0],[-817.0,-21.4]]];
function lotsBuild(cs,scene){ const mat=paveMat('gravel').clone(); mat.color.setHex(0xf6ecd2); for(const P of LOTS) paveArea(scene,P,'gravel',{tile:6,step:3,lift:0.05,mat});
  // slabs and blocks of stone stacked along the east side of the yard
  const G=cs.get('wall',-885,-60), R=mulberry32(4711); const pale=['#d9d4c8','#c9c4ba','#e4ddcc','#a9a6a0'].map(c=>new THREE.Color(c));
  const row=[[-893,-93],[-889,-90],[-885,-86.5],[-881,-83],[-878.5,-79],[-882,-75],[-886,-71],[-889.5,-67],[-891.5,-62],[-893,-55],[-894,-49],[-906,-42],[-912,-41]];
  for(const [x,z] of row){ if(BHASH.hit(x,z,1.8)) continue; const a=R()*0.7-0.35+(z<-80?0.7:0), l=0.8+R()*0.6, w=0.45+R()*0.3, h=0.55+R()*0.75, y=getHeight(x,z); G.box(frame(x,z,a,y),-l,l,-0.1,h,-w,w,pale[Math.floor(R()*4)]); addCollider(x,z,a,l*2,w*2,-1e4,y+h); } }
