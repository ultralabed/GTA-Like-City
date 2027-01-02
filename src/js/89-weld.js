/* ---------- the street's fixed pieces drawn in bunches (NEXT.md 9f-2) ---------- */
// Big groups and small street things were drawn box by box. Meshes that have stood still for a while are welded, by 40 m
// square and by look, into one mesh each. One material shared: the bunch wears that very material. Several that differ only
// in colour, roughness or metalness: one copy of it with those painted on the corners. The originals move to layer WELD, which the camera does
// not draw but click and sight rays and the shadow pass still see. Before every frame each bunch is checked: all its
// pieces put away = the bunch is put away too; anything moved, reshaped, repainted or partly hidden = back to the originals.
const WELD=5,WELD_CELL=40,weldRoot=new THREE.Group(),weldBatches=new Set(),weldStats={off:false,on:0,saved:0,builds:0,drops:0};
scene.add(weldRoot);
const weldMats=new Map(),weldSeen=new Map();let weldQueue=[],weldWait=100,weldTick=0;
const WELD_TYPES=['MeshStandardMaterial','MeshBasicMaterial','MeshLambertMaterial','MeshPhongMaterial'];
const WELD_PROPS=['side','envMapIntensity','emissiveIntensity','shininess','bumpScale','alphaTest','flatShading','wireframe','fog','toneMapped','depthTest','depthWrite','polygonOffset','polygonOffsetFactor','polygonOffsetUnits','blending','dithering','vertexColors','lightMapIntensity','aoMapIntensity'];
const WELD_TEX=['map','emissiveMap','normalMap','bumpMap','roughnessMap','metalnessMap','alphaMap','envMap','lightMap','aoMap'];
// everything about a material except what can be painted on (colour, and roughness / metalness where no texture sets them);
// worked out once per material per step
const weldRM=m=>m.type==='MeshStandardMaterial'&&!m.roughnessMap&&!m.metalnessMap;
function weldLook(m){let w=weldSeen.get(m);if(w)return w;
  let s=m.type+(m.transparent?'T':'')+(m.visible?'':'H')+(m.emissive?m.emissive.getHex():'')+','+(m.specular?m.specular.getHex():'');
  for(const k of WELD_PROPS)s+=','+m[k];for(const k of WELD_TEX)s+=','+(m[k]?m[k].id:'');
  const rm=weldRM(m);if(!rm)s+=','+m.roughness+','+m.metalness;
  weldSeen.set(m,w={s,p:(m.color?m.color.getHex():0)+(rm?','+m.roughness+','+m.metalness:'')});return w;}
// a standard material that reads roughness and metalness from the corners instead of from one setting for the whole mesh
function weldPaint(first){const mat=first.clone();mat.color.setRGB(1,1,1);mat.vertexColors=true;
  if(weldRM(first)){mat.customProgramCacheKey=()=>'weld';
    mat.onBeforeCompile=sh=>{
      sh.vertexShader='attribute vec2 weldRM;varying vec2 vWeldRM;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWeldRM=weldRM;');
      sh.fragmentShader='varying vec2 vWeldRM;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vWeldRM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vWeldRM.y;');};}
  return mat;}
const weldTextured=m=>WELD_TEX.some(k=>k!=='envMap'&&m[k]);
const weldOk=q=>{const m=q.material,g=q.geometry;
  return q.isMesh&&!q.isInstancedMesh&&!q.isSkinnedMesh&&q.layers.mask===1&&!(q.userData.weldStrike>2)&&!(q.userData.weldAfter>weldTick)&&!Array.isArray(m)&&WELD_TYPES.includes(m.type)&&
    !m.transparent&&m.visible&&m.color&&!Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')&&g.attributes.position&&!g.morphAttributes.position&&g.drawRange.count===Infinity;};
const weldShown=q=>{for(;q;q=q.parent){if(q===scene)return true;if(!q.visible)return false;}return false;};
// The picture's depth is coarse far away (a window 12 mm off its wall is "the same place"), so what is drawn later shows.
// three draws in the order the materials were made; a painted copy is the newest of all, so it is sorted as the oldest of
// the materials it stands in for.
renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(a.object.userData.weldAs||a.material.id)-(b.object.userData.weldAs||b.material.id)||a.z-b.z||a.id-b.id);
// look over the scene for fixed meshes that are not in a bunch yet, and queue up the bunches worth making
function weldScan(){weldSeen.clear();
  const moving=new Set([camera,dyn,weldRoot,shadowRoot,jointApart,me.root,...people.map(n=>n.root),...cars.map(c=>c.g),...rides.map(r=>r.mesh||r.g),...pets.map(q=>q.g||q.root||q.mesh),...bodies.map(b=>b.mesh),...Object.values(decorG)]);
  const own=new Set();for(const H of houses){own.add(H.shell);own.add(H.inner);}
  const inBlock=new Map();for(const c of blocks.values())for(const o of c.things)if(o.userData.farAt)inBlock.set(o,c.i+'.'+c.j);   // 9c hides these a square at a time
  const want=new Map(),v=new THREE.Vector3();
  for(const top of scene.children){if(moving.has(top)||!top.visible||top.userData.blockBake)continue;
    const unit=own.has(top)?'h'+top.id:inBlock.has(top)?'b'+inBlock.get(top)+':'+top.userData.farAt:'';
    (function walk(q){if(!q.visible)return;
      if(weldOk(q)){const e=q.matrixWorld.elements,was=q.userData.weldWas,still=was&&was.every((x,i)=>x===e[i]);
        if(!still)q.userData.weldWas=e.slice();                                  // only what has not moved since the last look
        else{v.setFromMatrixPosition(q.matrixWorld);const g=q.geometry,A=g.attributes;
          const key=unit+'|'+Math.floor(v.x/WELD_CELL)+','+Math.floor(v.z/WELD_CELL)+'|'+weldLook(q.material).s+'|'+ +q.receiveShadow+ +!!blockGlows(q)+','+q.renderOrder+','+ +weldTextured(q.material)+ +!!A.normal;
          let w=want.get(key);if(!w)want.set(key,w=[]);w.push(q);}}
      for(const c of q.children)walk(c);})(top);}
  weldQueue=[...want.values()].filter(l=>l.length>1);}
function weldBuild(list){weldSeen.clear();
  list=list.filter(q=>weldOk(q)&&weldShown(q));if(list.length<2)return;
  list.sort((a,b)=>a.material.id-b.material.id);                                // as three would have drawn them
  const first=list[0].material,same=list.every(q=>q.material===first),paint=!same,vc=paint||first.vertexColors;
  const gs=list.map(q=>{const ge=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();ge.applyMatrix4(q.matrixWorld);
    if(q.matrixWorld.determinant()<0)for(const k in ge.attributes){const A=ge.attributes[k],a=A.array,n=A.itemSize;   // mirrored: put the triangles back the right way round
      for(let i=0;i+3*n<=a.length;i+=3*n)for(let j=0;j<n;j++){const t=a[i+n+j];a[i+n+j]=a[i+2*n+j];a[i+2*n+j]=t;}}return ge;});
  const tot=gs.reduce((n,ge)=>n+ge.attributes.position.count,0),G=new THREE.BufferGeometry();
  const tex=weldTextured(first);
  for(const [name,size] of [['position',3],['normal',3],['uv',2],['uv2',2]]){if(size<3&&!tex||!gs.every(ge=>ge.attributes[name]))continue;const a=new Float32Array(tot*size);let o=0;
    for(const ge of gs){const A=ge.attributes[name];for(let k=0;k<A.count;k++){a[o++]=A.getX(k);a[o++]=A.getY(k);if(size>2)a[o++]=A.getZ(k);}}G.setAttribute(name,new THREE.BufferAttribute(a,size));}
  if(vc){const C=new Float32Array(tot*3);let o=0;gs.forEach((ge,i)=>{const m=list[i].material,col=m.vertexColors&&ge.attributes.color,n=ge.attributes.position.count;
      for(let k=0;k<n;k++){let r=1,g=1,b=1;if(col){r=col.getX(k);g=col.getY(k);b=col.getZ(k);}if(paint){r*=m.color.r;g*=m.color.g;b*=m.color.b;}C[o++]=r;C[o++]=g;C[o++]=b;}});
    G.setAttribute('color',new THREE.BufferAttribute(C,3));}
  if(paint&&weldRM(first)){const a=new Float32Array(tot*2);let o=0;gs.forEach((ge,i)=>{const m=list[i].material;for(let k=ge.attributes.position.count;k>0;k--){a[o++]=m.roughness;a[o++]=m.metalness;}});
    G.setAttribute('weldRM',new THREE.BufferAttribute(a,2));}
  gs.forEach(ge=>ge.dispose());G.computeBoundingSphere();
  let mat=first;
  if(paint){const k=weldLook(first).s;mat=weldMats.get(k);if(!mat)weldMats.set(k,mat=weldPaint(first));}
  const mesh=new THREE.Mesh(G,mat);mesh.castShadow=false;mesh.receiveShadow=list[0].receiveShadow;mesh.renderOrder=list[0].renderOrder;mesh.matrixAutoUpdate=false;mesh.raycast=()=>{};mesh.visible=false;
  if(paint)mesh.userData.weldAs=first.id;weldRoot.add(mesh);
  const B={mesh,paint,src:list.map(q=>({q,g:q.geometry,ver:q.geometry.attributes.position.version,m:q.matrixWorld.elements.slice(),mat:q.material,look:weldLook(q.material).s,p:weldLook(q.material).p}))};
  for(const q of list)q.userData.weld=B;
  weldBatches.add(B);weldStats.builds++;}
function weldDrop(B){for(const S of B.src){S.q.userData.weld=null;if(S.q.layers.mask===1<<WELD)S.q.layers.mask=1;}
  weldBatches.delete(B);weldRoot.remove(B.mesh);B.mesh.geometry.dispose();weldStats.drops++;weldWait=Math.min(weldWait,20);}
function weldCheck(B){let good=0,away=0,moved=null,repainted=null;
  for(const S of B.src){const q=S.q,e=q.matrixWorld.elements,mask=q.layers.mask;
    let same=q.geometry===S.g&&S.g.attributes.position.version===S.ver;for(let i=0;same&&i<15;i++)if(e[i]!==S.m[i])same=false;
    if(!same){(moved||(moved=[])).push(q);continue;}
    if(q.material!==S.mat||(B.paint?weldLook(S.mat).s!==S.look||weldLook(S.mat).p!==S.p:S.mat.transparent||!S.mat.visible)){(repainted||(repainted=[])).push(q);continue;}
    if(!mask||!weldShown(q))away++;else if(mask===1||mask===1<<WELD)good++;else(moved||(moved=[])).push(q);}
  if(moved||repainted||(good&&away)){
    for(const q of moved||[])q.userData.weldStrike=(q.userData.weldStrike||0)+1;       // keeps moving: leave it alone after a few times
    for(const q of repainted||[])q.userData.weldAfter=weldTick+600;                    // repainted or lit up: wait before bunching it again
    if(good&&away)for(const S of B.src)if(!S.q.layers.mask||!weldShown(S.q))S.q.userData.weldStrike=(S.q.userData.weldStrike||0)+1;
    weldDrop(B);const bad=new Set([...(moved||[]),...(repainted||[])]),rest=B.src.map(S=>S.q).filter(q=>!bad.has(q));
    if(rest.length>1)weldQueue.unshift(rest);                                          // the innocent ones are bunched again soon
    return;}
  B.mesh.visible=!!good;
  if(good){for(const S of B.src)S.q.layers.mask=1<<WELD;weldStats.on++;weldStats.saved+=B.src.length-1;}}
// called right before the frame is drawn, after everything that moves or hides things
function weldStep(){weldTick++;
  if(weldStats.off){if(weldBatches.size)for(const B of [...weldBatches])weldDrop(B);weldQueue=[];return;}
  if(!weldQueue.length&&--weldWait<=0){weldWait=40;weldScan();}
  const t0=performance.now();while(weldQueue.length&&performance.now()-t0<3)weldBuild(weldQueue.pop());
  weldSeen.clear();weldStats.on=weldStats.saved=0;for(const B of [...weldBatches])weldCheck(B);}
