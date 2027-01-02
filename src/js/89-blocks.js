/* ---------- blocks: the town cut into 40 m squares (NEXT.md 9b) ---------- */
// A list on top of the finished world, nothing is moved (far small things are left undrawn, 9c; far squares are drawn as one mesh, 9e): the houses and the things that never move are
// noted under the square they stand in, and each square knows how far it is from the camera. Call blocksBuild() once,
// after everything is built. Left out: anything that walks, drives, rolls or can be carried, things not showing at the
// start (event props), instanced batches spread over the whole town, and pieces bigger than a square (ground, roads).
const BLOCK=40;
const blocks=new Map();                  // 'i,j' -> {i,j,x0,x1,z0,z1,things:[],houses:[],dist}
function blockAt(x,z){const i=Math.floor(x/BLOCK),j=Math.floor(z/BLOCK),k=i+','+j;let c=blocks.get(k);
  if(!c)blocks.set(k,c={i,j,x0:i*BLOCK,x1:(i+1)*BLOCK,z0:j*BLOCK,z1:(j+1)*BLOCK,things:[],houses:[],dist:0});return c;}
// a square grows to cover whatever sticks out of it, so the distance is never further than the nearest thing in it
function blockGrow(c,x0,x1,z0,z1){c.x0=Math.min(c.x0,x0);c.x1=Math.max(c.x1,x1);c.z0=Math.min(c.z0,z0);c.z1=Math.max(c.z1,z1);}
function blocksBuild(){
  blocks.clear();scene.updateMatrixWorld(true);
  const moving=new Set([camera,dyn,me.root,...people.map(n=>n.root),...cars.map(c=>c.g),...rides.map(r=>r.mesh||r.g),...pets.map(q=>q.g||q.root||q.mesh),...bodies.map(b=>b.mesh),...Object.values(decorG)]);
  for(const H of houses){moving.add(H.shell);moving.add(H.inner);if(H.far&&H.far.g)moving.add(H.far.g);
    const c=blockAt((H.x0+H.x1)/2,(H.z0+H.z1)/2);c.houses.push(H);blockGrow(c,H.x0,H.x1,H.z0,H.z1);}
  const bb=new THREE.Box3();
  for(const o of scene.children){
    if(moving.has(o)||!o.visible||o.userData.dyn||o.isLight||o.isPoints||o.isLine||o.isInstancedMesh||!(o.isMesh||o.isGroup))continue;
    bb.setFromObject(o);if(bb.isEmpty()||bb.max.x-bb.min.x>BLOCK||bb.max.z-bb.min.z>BLOCK)continue;
    const c=blockAt((bb.min.x+bb.max.x)/2,(bb.min.z+bb.max.z)/2);o.userData.blockAt=o.position.clone();c.things.push(o);blockGrow(c,bb.min.x,bb.max.x,bb.min.z,bb.max.z);}
  // NEXT.md 9c: how far away each small thing may be before it is left out (0 = always drawn). Anything that shines stays, so night lights never go missing.
  const sz=new THREE.Vector3();
  for(const c of blocks.values())for(const o of c.things){bb.setFromObject(o).getSize(sz);const m=Math.max(sz.x,sz.y,sz.z);let lit=false;o.traverse(q=>{if(q.isMesh&&blockGlows(q))lit=true;});
    o.userData.farAt=lit?0:m<=.6?45:m<=1.5?90:0;}
  blockKeep=new Set([...bodies.map(b=>b.mesh),...Object.values(decorG)]);
  blocksStep();
}
// Left out by putting it on no layer at all (never by touching .visible, which the game switches itself). Lights keep
// their layer: taking one away would make every material compile again.
const blockGlows=q=>[].concat(q.material).some(m=>m&&(m.isMeshBasicMaterial||(m.emissive&&m.emissive.getHex())));
let blockKeep=new Set();
function blockHide(o,keepLit){const list=[];
  (function walk(q){if(blockKeep.has(q))return;if(!q.isLight&&q.layers.mask&&!(keepLit&&q.isMesh&&blockGlows(q))){list.push([q,q.layers.mask===1<<WELD?1:q.layers.mask]);q.layers.mask=0;}q.children.forEach(walk);})(o);
  o.userData.blockOff=list;}
function blockShow(o){const list=o.userData.blockOff;if(!list)return;for(const [q,mask] of list)if(!q.layers.mask)q.layers.mask=mask;o.userData.blockOff=null;}
// off past `at` metres, back again 5 m closer, so standing on the line does not make it blink
function blockFar(o,d,at,keepLit){if(o.userData.blockOff){if(d<at-5)blockShow(o);}else if(d>at)blockHide(o,keepLit);}
// NEXT.md 9e: a square past BAKE_ON metres draws the plain parts of its houses (the far copies from 60-render.js) and of its
// fixed things as one lit mesh (plus one for house lamps). The originals are only moved to layer BAKED, which the camera
// does not draw but the click and sight rays still test. Textured, see-through, glowing and instanced pieces stay as they are.
// The moment anything copied changes (hidden, moved, repainted, lit up) the square goes back to the originals.
const BAKE_ON=48,BAKE_OFF=43,BAKED=3,blockStats={on:0,bakes:0};
// the look of a piece that is not its colour (roughness, metalness, how much sky it takes) rides on the corners: with one
// setting for all, the lighthouse and the park changed shade when you came within BAKE_OFF metres
const blockLit=farLit.clone();blockLit.customProgramCacheKey=()=>'blockLit';
blockLit.onBeforeCompile=sh=>{
  sh.vertexShader='attribute vec3 blockRME;varying vec3 vBlockRME;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBlockRME=blockRME;');
  sh.fragmentShader='varying vec3 vBlockRME;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vBlockRME.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vBlockRME.y;')
    .replace('#include <envmap_common_pars_fragment>','#include <envmap_common_pars_fragment>\n#define envMapIntensity vBlockRME.z');};
const blockPlain=m=>m&&!m.transparent&&!WELD_TEX.some(k=>k!=='envMap'&&m[k])&&m.visible&&m.color&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)&&!(m.emissive&&m.emissive.getHex());
const blockShown=q=>{for(;q;q=q.parent){if(q===scene)return true;if(!q.visible)return false;}return false;};
const blockSig=q=>{const e=q.matrixWorld.elements,m=q.material,p=q.geometry.attributes.position;
  return [e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10],e[12],e[13],e[14],m.color.getHex(),m.emissive?m.emissive.getHex():0,+m.transparent,+m.visible,p.version].join();};
function blockUnbake(c){const B=c.bake;if(!B)return;c.bake=null;
  c.things.forEach(blockShow);                                              // first: 9c remembers layers, and must not remember BAKED
  for(const q of B.off)if(q.layers.mask===1<<BAKED)q.layers.mask=1;
  for(const g of B.meshes){scene.remove(g);g.geometry.dispose();}}
function blockStale(B){for(const S of B.src)if(!blockShown(S.q)||blockSig(S.q)!==S.sig){if(S.thing)S.q.userData.noBake=(S.q.userData.noBake||0)+1;return true;}
  for(const S of B.far)if(!S.H.far||S.H.far.g!==S.g||!S.g.visible||S.H.far.sig!==S.sig)return true;
  return false;}
function blockBake(c){const B={src:[],far:[],off:[],meshes:[]},parts=[[],[]];
  c.things.forEach(blockShow);                                              // 9c puts its hiding back on afterwards
  for(const o of c.things){
    (function walk(q){if(!q.visible||blockKeep.has(q))return;
      if(q.userData.weld&&blockPlain(q.material))weldDrop(q.userData.weld);      // the far square takes over (89-weld.js)
      if(q.isMesh&&!q.isInstancedMesh&&!q.isSkinnedMesh&&q.layers.mask===1&&!(q.userData.noBake>2)&&!Array.isArray(q.material)&&blockPlain(q.material)&&q.geometry.attributes.normal&&q.geometry.drawRange.count===Infinity){
        q.updateWorldMatrix(true,false);B.src.push({q,sig:blockSig(q),thing:true});B.off.push(q);
        parts[0].push({cast:q.castShadow,ge:q.geometry,mt:q.matrixWorld,color:q.material.color,mat:q.material,vc:q.material.vertexColors});}
      q.children.forEach(walk);})(o);}
  for(const H of c.houses){const F=H.far;if(!F||!F.g.visible)continue;B.far.push({H,g:F.g,sig:F.sig});
    for(const m of F.g.children){if(m.layers.mask!==1)continue;B.off.push(m);parts[m.material===farGlow?1:0].push({cast:m.castShadow,ge:m.geometry,vc:true});}}
  parts.forEach((list,bi)=>{if(!list.length)return;
    const gs=list.map(L=>{const ge=L.ge.index?L.ge.toNonIndexed():L.ge.clone();if(L.mt){ge.applyMatrix4(L.mt);
        if(L.mt.determinant()<0)for(const k in ge.attributes){const A=ge.attributes[k],a=A.array,n=A.itemSize;   // mirrored: put the triangles back the right way round
          for(let i=0;i+3*n<=a.length;i+=3*n)for(let j=0;j<n;j++){const t=a[i+n+j];a[i+n+j]=a[i+2*n+j];a[i+2*n+j]=t;}}}return ge;});
    const tot=gs.reduce((n,ge)=>n+ge.attributes.position.count,0),P=new Float32Array(tot*3),N=new Float32Array(tot*3),C=new Float32Array(tot*3),E=bi?null:new Float32Array(tot*3);let o=0;
    gs.forEach((ge,i)=>{const n=ge.attributes.position.count,L=list[i],col=ge.attributes.color,lm=L.mat&&L.mat.isMeshStandardMaterial?L.mat:farLit;
      if(E)for(let k=0;k<n;k++){E[(o+k)*3]=lm.roughness;E[(o+k)*3+1]=lm.metalness;E[(o+k)*3+2]=lm.envMapIntensity;}
      for(let k=0;k<n;k++,o++){P[o*3]=ge.attributes.position.getX(k);P[o*3+1]=ge.attributes.position.getY(k);P[o*3+2]=ge.attributes.position.getZ(k);
        N[o*3]=ge.attributes.normal.getX(k);N[o*3+1]=ge.attributes.normal.getY(k);N[o*3+2]=ge.attributes.normal.getZ(k);
        let r=1,g=1,b=1;if(L.vc&&col){r=col.getX(k);g=col.getY(k);b=col.getZ(k);}if(L.color){r*=L.color.r;g*=L.color.g;b*=L.color.b;}C[o*3]=r;C[o*3+1]=g;C[o*3+2]=b;}
      ge.dispose();});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));if(E)G.setAttribute('blockRME',new THREE.BufferAttribute(E,3));
    const mesh=new THREE.Mesh(G,bi?farGlow:blockLit);mesh.castShadow=!bi&&list.some(L=>L.cast);mesh.receiveShadow=!bi;mesh.matrixAutoUpdate=false;mesh.raycast=()=>{};mesh.userData.blockBake=true;scene.add(mesh);B.meshes.push(mesh);});
  for(const q of B.off)q.layers.mask=1<<BAKED;
  c.bake=B;blockStats.bakes++;}
// measured from the camera, not the feet: the drone and the outside view look from somewhere else
// Anything listed that has since moved or left the scene was not a fixed thing after all, so it is crossed off for good.
function blocksStep(){const x=camera.position.x,z=camera.position.z;
  const zoom=Math.min(1,Math.tan(camera.fov*Math.PI/360)/Math.tan(34*Math.PI/180));   // through the telescope far things are big again
  let baked=false,on=0;
  for(const c of blocks.values()){c.dist=Math.hypot(Math.max(c.x0-x,0,x-c.x1),Math.max(c.z0-z,0,z-c.z1));
    for(let i=c.things.length-1;i>=0;i--){const o=c.things[i];if(o.parent!==scene||o.position.distanceToSquared(o.userData.blockAt)>.01){blockUnbake(c);blockShow(o);c.things.splice(i,1);}}
    const d=c.dist*zoom,far=d>(c.bake?BAKE_OFF:BAKE_ON);
    if(c.bake&&(!far||blockStale(c.bake)||c.houses.some(H=>H.far&&H.far.g.visible&&!c.bake.far.some(S=>S.H===H))))blockUnbake(c);
    else if(far&&!c.bake&&!baked){blockBake(c);baked=true;}                  // at most one square is baked per step, so nothing stutters
    if(c.bake)on++;
    for(const o of c.things)if(o.userData.farAt)blockFar(o,d,o.userData.farAt);
    for(const H of c.houses)if(H.inner)blockFar(H.inner,d,55,true);}
  blockStats.on=on;}
