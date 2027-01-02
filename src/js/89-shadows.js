/* ---------- shadows drawn in bunches (NEXT.md 9f-1) ---------- */
// The shadow pass drew every little box by itself (a third to nearly half of all draws). Meshes that stand still are welded,
// by 20 m square, into shape-only copies that only the shadow pass sees (layer SHADOW); the parts of a person or car are
// welded per joint, so they still move with it. Nothing about the originals changes: while a shadow pass runs, a welded
// original has castShadow switched off and the copy casts for it, then it is switched back. Before every pass each copy is
// checked against its originals; if one was hidden, moved or reshaped the copy is not used and the originals cast as before.
const SHADOW=4,SHADOW_CELL=20,shadowRoot=new THREE.Group(),shadowBatches=new Set(),shadowStats={off:false,used:0,saved:0,builds:0,drops:0};
scene.add(shadowRoot);
const shadowMats=[THREE.FrontSide,THREE.BackSide,THREE.DoubleSide].map(side=>new THREE.MeshBasicMaterial({side}));
let shadowQueue=[],shadowWait=0;
const SHADOW_SEES=1|1<<5|1<<6;                          // layer 5: drawn as part of a bunch (89-weld.js); 6: too small to draw (89-tiny.js). Both still cast
const shadowOk=q=>{const m=q.material,g=q.geometry;
  return q.isMesh&&!q.isInstancedMesh&&!q.isSkinnedMesh&&q.castShadow&&(q.layers.mask&SHADOW_SEES)&&!q.customDepthMaterial&&!Array.isArray(m)&&m.visible&&!m.alphaTest&&!m.alphaMap&&!m.displacementMap&&m.shadowSide==null&&
    g.attributes.position&&g.drawRange.count===Infinity&&!g.morphAttributes.position&&!(q.userData.shStrike>3);};
const shadowSame=(a,b)=>{for(let i=0;i<15;i++)if(a[i]!==b[i])return false;return true;};   // rotation, size and place
// look over the whole scene for casters that are not in a bunch yet, and queue up the bunches worth making
function shadowScan(){
  const moving=new Set([camera,dyn,me.root,...people.map(n=>n.root),...cars.map(c=>c.g),...rides.map(r=>r.mesh||r.g),...pets.map(q=>q.g||q.root||q.mesh),...bodies.map(b=>b.mesh)]);
  const own=new Set();for(const H of houses){own.add(H.shell);own.add(H.inner);}
  const taken=new Set(),attached=q=>{while(q&&q!==scene)q=q.parent;return !!q;};
  for(const B of shadowBatches){if(B.src.some(S=>!attached(S.q)))shadowDrop(B);else for(const S of B.src)taken.add(S.q);}   // thrown away since: free the copy
  const want=new Map(),v=new THREE.Vector3();
  for(const top of scene.children){if(top===shadowRoot||!top.visible)continue;const mv=moving.has(top);
    (function walk(q){if(!q.visible)return;
      if(!taken.has(q)&&shadowOk(q)){const anchor=mv?q.parent:scene;let key;
        if(mv)key=anchor.id+'/'+q.material.side;
        else{v.setFromMatrixPosition(q.matrixWorld);key=(own.has(top)?top.id:'')+':'+Math.floor(v.x/SHADOW_CELL)+','+Math.floor(v.z/SHADOW_CELL)+'/'+q.material.side;}
        let w=want.get(key);if(!w)want.set(key,w={anchor,side:q.material.side,list:[]});w.list.push(q);}
      for(const c of q.children)walk(c);})(top);}
  shadowQueue=[...want.values()].filter(w=>w.list.length>1);}
function shadowBuild(w){
  const still=w.anchor===scene,list=w.list.filter(q=>shadowOk(q)&&(still||q.parent===w.anchor));if(list.length<2)return;
  let nv=0,ni=0;for(const q of list){const g=q.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
  const P=new Float32Array(nv*3),I=new Uint32Array(ni),src=[],v=new THREE.Vector3();let ov=0,oi=0;
  for(const q of list){const g=q.geometry,A=g.attributes.position,mt=still?q.matrixWorld:q.matrix,X=g.index,n=X?X.count:A.count,flip=mt.determinant()<0&&w.side!==THREE.DoubleSide;
    for(let k=0;k<A.count;k++){v.fromBufferAttribute(A,k).applyMatrix4(mt);P[(ov+k)*3]=v.x;P[(ov+k)*3+1]=v.y;P[(ov+k)*3+2]=v.z;}
    for(let k=0;k<n;k++){const j=flip&&k%3?k-k%3+3-k%3:k;I[oi+k]=ov+(X?X.getX(j):j);}   // mirrored: turn the triangles back
    ov+=A.count;oi+=n;src.push({q,g,ver:A.version,m:mt.elements.slice()});}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setIndex(new THREE.BufferAttribute(I,1));G.computeBoundingSphere();
  const mesh=new THREE.Mesh(G,shadowMats[w.side]);mesh.layers.set(SHADOW);mesh.castShadow=true;mesh.visible=false;mesh.matrixAutoUpdate=false;mesh.raycast=()=>{};
  shadowRoot.add(mesh);shadowBatches.add({anchor:w.anchor,src,mesh});shadowStats.builds++;}
// a few milliseconds of welding per frame, so nothing stutters; look again about once a second
function shadowStep(){
  if(!shadowQueue.length){if(--shadowWait>0)return;shadowWait=40;shadowScan();}
  const t0=performance.now();while(shadowQueue.length&&performance.now()-t0<3)shadowBuild(shadowQueue.pop());}
function shadowDrop(B){shadowBatches.delete(B);shadowRoot.remove(B.mesh);B.mesh.geometry.dispose();shadowStats.drops++;shadowWait=Math.min(shadowWait,5);}
const shadowShown=q=>{for(;q;q=q.parent){if(q===scene)return true;if(!q.visible)return false;}return false;};
const shadowSphere=new THREE.Sphere(),shadowFlipped=[];
function shadowSwapIn(){
  for(const B of shadowBatches){const still=B.anchor===scene;
    if(!still&&!shadowShown(B.anchor))continue;
    shadowSphere.copy(B.mesh.geometry.boundingSphere);if(!still)shadowSphere.applyMatrix4(B.anchor.matrixWorld);shadowSphere.radius+=3;
    if(!sun.shadow.getFrustum().intersectsSphere(shadowSphere))continue;         // out of the sun's box: three leaves the originals out by itself
    let good=0,bad=null;
    for(const S of B.src){const q=S.q,seen=still?shadowShown(q):q.visible&&q.parent===B.anchor;
      const changed=q.geometry!==S.g||S.g.attributes.position.version!==S.ver||!shadowSame((still?q.matrixWorld:q.matrix).elements,S.m);
      if(seen&&!changed&&q.castShadow&&(q.layers.mask&SHADOW_SEES)&&q.material.visible&&q.material.side===B.mesh.material.side)good++;
      else(bad||(bad=[])).push({q,changed,hid:!seen});}
    if(bad){if(!good&&!bad.some(b=>b.changed))continue;                           // all of it hidden: keep the copy for when it comes back
      for(const b of bad)if(b.changed||(b.hid&&good))b.q.userData.shStrike=(b.q.userData.shStrike||0)+1;   // keeps changing: leave it alone after a few times
      shadowDrop(B);continue;}
    for(const S of B.src){S.q.castShadow=false;shadowFlipped.push(S.q);}
    if(!still)B.mesh.matrixWorld.copy(B.anchor.matrixWorld);else B.mesh.matrixWorld.identity();
    B.mesh.visible=true;shadowStats.used++;shadowStats.saved+=B.src.length-1;}}
{const draw=renderer.shadowMap.render;
  renderer.shadowMap.render=function(lights,sc,cam){
    cam.layers.enable(WELD);cam.layers.enable(TINY);                             // welded originals (89-weld.js) and tiny things (89-tiny.js) cast their own shadows
    const p=scene.position;                                                      // the reflection photo slides the whole scene: draw that the plain way
    if(shadowStats.off||!this.enabled||sc!==scene||p.x||p.y||p.z){try{return draw.call(this,lights,sc,cam);}finally{cam.layers.disable(WELD);cam.layers.disable(TINY);}}
    shadowStats.used=shadowStats.saved=0;sun.shadow.updateMatrices(sun);shadowSwapIn();cam.layers.enable(SHADOW);
    try{draw.call(this,lights,sc,cam);}
    finally{cam.layers.disable(SHADOW);cam.layers.disable(WELD);cam.layers.disable(TINY);for(const q of shadowFlipped)q.castShadow=true;shadowFlipped.length=0;for(const B of shadowBatches)B.mesh.visible=false;}};}
