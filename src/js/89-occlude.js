/* ---------- wholly behind a house, not drawn: the moving things (NEXT.md 9g-3) ---------- */
// A person, car or stool with a whole room between it and the camera cost its draws all the same. Each moving group gets
// a box round the meshes it shows; when the eight lines from the camera to its corners all run into one room (floor to
// ceiling), and no window or door lets the eye through that room to it, the meshes go on layer TINY (89-tiny.js) while the
// main view is drawn and come straight back: shadows, mirrors and clicks never notice. What is hidden is asked again in
// every frame drawn, so nothing is ever late coming back. Only looking for more to hide is spread over several frames.
const OCC_SLICE=8,occStats={off:false,on:0,groups:0,ms:0,ids:null};
let occRooms=null,occList=[],occWait=0,occAt=0;
const occHidden=new Set(),occEye=new THREE.Vector3(),occLast=new THREE.Vector3(),occBox=new THREE.Box3(),occOne=new THREE.Box3(),occGot=[],occPts=new Float64Array(24);
const OCC_SIDE={west:[0,0,2],east:[0,1,2],north:[2,0,0],south:[2,1,0]};   // the axis the wall faces, low or high end, the axis along it
// every room as a solid box with its holes. A hole: where it is along its wall and how high. A side with no wall of its own
// counts as one big hole, and so does every door, open or shut.
function occBuild(){occRooms=rooms.map(R=>{const T=WALL_T,min=[R.x0-T,-T,R.z0-T],max=[R.x1+T,RH+T,R.z1+T],holes=[];
  for(const side in OCC_SIDE){const [k,hi,a]=OCC_SIDE[side],W=R.walls[side],mid=a?R.cz:R.cx;
    const add=(u0,u1,v0,v1)=>holes.push({k,hi,a,at:hi?max[k]:min[k],u0:u0-.05,u1:u1+.05,v0:v0-.05,v1:v1+.05});
    if(!W)add(min[a],max[a],0,RH);
    else for(const o of W.open||[])add(mid+o.c-o.half,mid+o.c+o.half,o.y0||0,o.y1);}
  return{min,max,holes,x:(min[0]+max[0])/2,z:(min[2]+max[2])/2};});}
// is the box occPts (8 corners) wholly hidden from occEye by this room?
function occBy(R,box){const lo=R.min,hi=R.max,e=[occEye.x,occEye.y,occEye.z];
  if(e[0]>lo[0]-.3&&e[0]<hi[0]+.3&&e[1]<hi[1]+.3&&e[2]>lo[2]-.3&&e[2]<hi[2]+.3)return false;        // the camera is in it or against it
  if(box.min.x<hi[0]+.1&&box.max.x>lo[0]-.1&&box.min.y<hi[1]&&box.max.y>lo[1]&&box.min.z<hi[2]+.1&&box.max.z>lo[2]-.1)return false;   // the thing is in it or against it
  for(let i=0;i<24;i+=3){let t0=0,t1=1;
    for(let k=0;k<3;k++){const d=occPts[i+k]-e[k];
      if(!d){if(e[k]<lo[k]||e[k]>hi[k])return false;continue;}
      let a=(lo[k]-e[k])/d,b=(hi[k]-e[k])/d;if(a>b){const s=a;a=b;b=s;}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)return false;}}
  // see-through: in through a hole on a side facing us, out through a hole on a side facing away, with the thing beyond both
  for(const A of R.holes){if(A.hi?e[A.k]<=A.at:e[A.k]>=A.at)continue;
    let tu0=1e9,tu1=-1e9,tv0=1e9,tv1=-1e9;
    for(const B of R.holes){if(B===A||(B.hi?e[B.k]>B.at:e[B.k]<B.at)||(B.k===A.k&&B.hi===A.hi))continue;
      let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;                                            // hole B as seen on A's wall
      for(let c=0;c<4;c++){const p=[0,c&2?B.v1:B.v0,0];p[B.k]=B.at;p[B.a]=c&1?B.u1:B.u0;
        const t=(A.at-e[A.k])/(p[A.k]-e[A.k]),u=e[A.a]+(p[A.a]-e[A.a])*t,v=e[1]+(p[1]-e[1])*t;
        if(!(t>0)){u0=v0=-1e9;u1=v1=1e9;break;}
        if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v;}
      u0=Math.max(u0,A.u0);u1=Math.min(u1,A.u1);v0=Math.max(v0,A.v0);v1=Math.min(v1,A.v1);
      if(u0>=u1||v0>=v1)continue;
      if(tu0>tu1)for(let i=0;i<24;i+=3){const t=(A.at-e[A.k])/(occPts[i+A.k]-e[A.k]),u=e[A.a]+(occPts[i+A.a]-e[A.a])*t,v=e[1]+(occPts[i+1]-e[1])*t;   // and the thing on it
        if(u<tu0)tu0=u;if(u>tu1)tu1=u;if(v<tv0)tv0=v;if(v>tv1)tv1=v;}
      if(tu0<u1&&tu1>u0&&tv0<v1&&tv1>v0)return false;}}
  return true;}
// only shapes whose box can be trusted, and only what is hidden by something in front of it
const occPlain=m=>!!m&&m.visible&&m.depthTest&&!m.isShaderMaterial;
function occMesh(q){if(!q.visible)return;
  if(q.isMesh&&!q.isInstancedMesh&&!q.isSkinnedMesh&&q.frustumCulled&&q.layers.mask===1){const g=q.geometry,p=g.attributes.position;
    if(p&&p.usage===THREE.StaticDrawUsage&&!p.version&&!g.morphAttributes.position&&(Array.isArray(q.material)?q.material.every(occPlain):occPlain(q.material))){
      if(!g.boundingBox)g.computeBoundingBox();occBox.union(occOne.copy(g.boundingBox).applyMatrix4(q.matrixWorld));occGot.push(q);}}
  for(let i=0;i<q.children.length;i++)occMesh(q.children[i]);}
// fills occGot with the group's meshes; true if all of them are out of sight. T.by = the room that hid it last time
function occGone(T){occGot.length=0;occBox.makeEmpty();
  for(let p=T.root.parent;p!==scene;p=p.parent)if(!p||!p.visible)return false;
  occMesh(T.root);if(!occGot.length)return false;
  occBox.expandByScalar(.1);                                                     // a little to spare (leaves and cloth that sway)
  const a=occBox.min,b=occBox.max;for(let i=0;i<8;i++){occPts[i*3]=i&1?b.x:a.x;occPts[i*3+1]=i&2?b.y:a.y;occPts[i*3+2]=i&4?b.z:a.z;}
  if(T.by&&occBy(T.by,occBox))return true;
  const far=Math.hypot((a.x+b.x)/2-occEye.x,(a.z+b.z)/2-occEye.z)+4;
  for(const R of occRooms)if(R!==T.by&&Math.hypot(R.x-occEye.x,R.z-occEye.z)<far&&occBy(R,occBox)){T.by=R;return true;}
  return false;}
function occScan(){const old=new Map(occList.map(T=>[T.root,T]));
  const roots=new Set([...dyn.children,...jointApart.children,...cars.map(c=>c.g),...rides.map(r=>r.mesh||r.g),...pets.map(q=>q.g||q.root||q.mesh),...bodies.map(b=>b.mesh)]);
  roots.delete(undefined);roots.delete(me.root);
  occList=[...roots].map(root=>old.get(root)||{root,by:null});}
// called with the other steps, before the frame is drawn: look for more to hide, a slice at a time (all at once after a jump)
function occStep(){if(occStats.off){occHidden.clear();return;}
  if(!occRooms)occBuild();
  const t0=performance.now();
  occEye.setFromMatrixPosition(camera.matrixWorld);
  const jump=occEye.distanceToSquared(occLast)>9;occLast.copy(occEye);
  if(--occWait<=0){occWait=60;occScan();}
  const n=jump?occList.length:Math.ceil(occList.length/OCC_SLICE);
  for(let i=0;i<n&&occList.length;i++){const T=occList[occAt++%occList.length];if(!occHidden.has(T)&&occGone(T))occHidden.add(T);}
  occStats.ms=performance.now()-t0;}
{const draw=renderer.render;const put=[];
  renderer.render=function(sc,cam){
    if(sc!==scene||cam!==camera||occStats.off)return draw.call(this,sc,cam);
    const t0=performance.now();
    occEye.setFromMatrixPosition(camera.matrixWorld);
    for(const T of occHidden){T.root.updateWorldMatrix(true,true);                 // where it is in the frame about to be drawn
      if(!occGone(T)){occHidden.delete(T);continue;}
      for(const q of occGot){q.layers.mask=1<<TINY;put.push(q);}}
    occStats.on=put.length;occStats.groups=occHidden.size;occStats.ms+=performance.now()-t0;
    if(occStats.ids)occStats.ids=put.map(q=>q.id);
    try{return draw.call(this,sc,cam);}finally{for(const q of put)q.layers.mask=1;put.length=0;}};}
