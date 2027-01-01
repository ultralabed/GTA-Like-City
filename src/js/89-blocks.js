/* ---------- blocks: the town cut into 40 m squares (NEXT.md 9b) ---------- */
// A list on top of the finished world, nothing is moved or hidden here: the houses and the things that never move are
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
  blocksStep();
}
// measured from the camera, not the feet: the drone and the outside view look from somewhere else
// Anything listed that has since moved or left the scene was not a fixed thing after all, so it is crossed off for good.
function blocksStep(){const x=camera.position.x,z=camera.position.z;
  for(const c of blocks.values()){c.dist=Math.hypot(Math.max(c.x0-x,0,x-c.x1),Math.max(c.z0-z,0,z-c.z1));
    for(let i=c.things.length-1;i>=0;i--){const o=c.things[i];if(o.parent!==scene||o.position.distanceToSquared(o.userData.blockAt)>.01)c.things.splice(i,1);}}}
