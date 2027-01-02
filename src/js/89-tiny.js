/* ---------- too small to see, not drawn: the moving things (NEXT.md 9g-2) ---------- */
// A number plate or a cone down the street covers less than a dot or two but still costs a draw. A mesh on something that
// moves (props, cars, bikes, pets, people, the welded parts) whose bounding ball is under a dot across on screen (tinyStats.px) is put
// on layer TINY only while the main view is drawn and put straight back: clicks, mirrors, shadows and the other bunching
// never notice. Anything that shines or is see-through is always drawn, so night lamps never go missing.
const TINY=6,TINY_SLICE=8,tinyStats={off:false,on:0,px:1};   // at 2 dots, whole frames differed by up to 32 dots; at 1, by 4
// (hidden again only past px, shown again at 1.1 × px, so nothing blinks on the line)
const tinyHidden=new Set(),tinyBall=new THREE.Sphere(),tinyEye=new THREE.Vector3(),tinyLast=new THREE.Vector3(),tinySize=new THREE.Vector2();
let tinyList=[],tinyWait=0,tinyAt=0,tinyScale=0;
const tinyPlain=m=>!!m&&m.visible&&!m.transparent&&!m.isMeshBasicMaterial&&!m.isShaderMaterial&&!(m.emissive&&m.emissive.getHex());
function tinyScan(){tinyList=[];
  for(const root of [dyn,jointApart,...cars.map(c=>c.g),...rides.map(r=>r.mesh||r.g),...pets.map(q=>q.g||q.root||q.mesh),...people.map(n=>n.root)])
    root.traverseVisible(q=>{if(!q.isMesh||q.isInstancedMesh||q.isSkinnedMesh||!q.frustumCulled||q.geometry.morphAttributes.position)return;
      const p=q.geometry.attributes.position;if(p&&p.usage===THREE.StaticDrawUsage&&!p.version)tinyList.push(q);});}   // a shape that changes has no ball to trust
// how many dots across the ball is from where the camera is now (tinyScale: dots per metre of size at one metre away)
function tinyPx(q){const g=q.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
  tinyBall.copy(g.boundingSphere).applyMatrix4(q.matrixWorld);return tinyBall.radius*tinyScale/Math.max(.01,tinyBall.center.distanceTo(tinyEye));}
const tinyWants=(q,limit)=>tinyPlain(q.material)&&tinyPx(q)<limit;
// Looking for new pieces to hide is spread over TINY_SLICE frames (all at once after a jump: travel, another view). The
// hidden ones are all looked at again by the draw below, so none is ever late coming back.
function tinyStep(){
  tinyEye.setFromMatrixPosition(camera.matrixWorld);
  const scale=camera.projectionMatrix.elements[5]*renderer.getDrawingBufferSize(tinySize).y;
  const jump=tinyEye.distanceToSquared(tinyLast)>9||Math.abs(scale-tinyScale)>tinyScale*.1;tinyScale=scale;tinyLast.copy(tinyEye);
  if(--tinyWait<=0){tinyWait=60;tinyScan();}
  const n=jump?tinyList.length:Math.ceil(tinyList.length/TINY_SLICE);
  for(let i=0;i<n&&tinyList.length;i++){const q=tinyList[tinyAt++%tinyList.length];if(q.layers.mask===1&&tinyWants(q,tinyStats.px))tinyHidden.add(q);}}
{const draw=renderer.render;const put=[];
  renderer.render=function(sc,cam){
    if(sc!==scene||cam!==camera||tinyStats.off)return draw.call(this,sc,cam);
    tinyEye.setFromMatrixPosition(camera.matrixWorld);
    for(const q of tinyHidden){                                                   // mask not 1: now in a bunch or put away by someone else
      if(q.layers.mask!==1||!q.parent||!tinyWants(q,tinyStats.px*1.1)){tinyHidden.delete(q);continue;}q.layers.mask=1<<TINY;put.push(q);}
    tinyStats.on=put.length;
    try{return draw.call(this,sc,cam);}finally{for(const q of put)q.layers.mask=1;put.length=0;}};}
