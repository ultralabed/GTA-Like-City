/* ---------- the moving things drawn joint by joint (NEXT.md 9f-3) ---------- */
// A stool was ten draws, a car thirty. Plain meshes (no picture, not see-through) that hang on the same joint of something
// that can move (people, pets, knock-about props, cars, bikes, boats) are welded into one mesh that hangs on that same joint,
// so it moves, turns and hides with it. Colour, roughness and metalness are painted on the corners and painted again the
// moment the original's material changes (lamps, clothes, paint). As in 89-weld.js the originals only move to layer WELD:
// click and sight rays and the shadow pass still use them. A piece that is hidden by itself, moved against its joint or
// reshaped sends the joint back to the originals.
const jointBatches=new Set(),jointStats={off:false,on:0,saved:0,builds:0,drops:0};
let jointQueue=[],jointWait=2;
const jointOk=q=>{const m=q.material,g=q.geometry;
  return q.isMesh&&!q.isInstancedMesh&&!q.isSkinnedMesh&&q.visible&&q.layers.mask===1&&!(q.userData.jointStrike>2)&&!Array.isArray(m)&&WELD_TYPES.includes(m.type)&&
    !m.transparent&&m.visible&&m.colorWrite&&m.color&&!weldTextured(m)&&!Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')&&
    g.attributes.position&&g.attributes.normal&&!g.morphAttributes.position&&g.drawRange.count===Infinity;};
const jointPose=q=>{const p=q.position,r=q.quaternion,s=q.scale;return[p.x,p.y,p.z,r.x,r.y,r.z,r.w,s.x,s.y,s.z];};
const jointPosed=(q,a)=>{const p=q.position,r=q.quaternion,s=q.scale;
  return p.x===a[0]&&p.y===a[1]&&p.z===a[2]&&r.x===a[3]&&r.y===a[4]&&r.z===a[5]&&r.w===a[6]&&s.x===a[7]&&s.y===a[8]&&s.z===a[9];};
// the parts of a material that cannot be painted on: if one changes, the joint is welded again
const jointFixed=m=>(m.emissive?m.emissive.getHex():0)+','+m.emissiveIntensity+','+m.envMapIntensity+','+m.side+','+m.transparent+','+m.visible+','+m.wireframe+','+!!m.map+','+!!m.emissiveMap;
const jointRoots=()=>[dyn,...cars.map(c=>c.g),...rides.map(r=>r.mesh||r.g)];
// NEXT.md 9f-4: the rest of the town has turning and swaying groups too (the wheel in the park, things that spin or bob), too
// restless for 89-weld.js. A group out there that has moved since an earlier look gets its parts welded the same way, but the
// welded mesh hangs apart and copies the group's place: game code that walks a group's children must not meet a stranger.
const jointApart=new THREE.Group();scene.add(jointApart);
function jointMovers(){const out=[],skip=new Set([camera,weldRoot,shadowRoot,jointApart,...jointRoots(),...Object.values(decorG)]);
  for(const H of houses){skip.add(H.shell);skip.add(H.inner);}
  for(const top of scene.children){if(skip.has(top)||!top.visible)continue;
    top.traverse(n=>{if(n.isMesh||n.children.length<2)return;const e=n.matrixWorld.elements,was=n.userData.jointAt;
      if(!was)n.userData.jointAt=e.slice();else if(was.some((x,i)=>x!==e[i]))n.userData.jointMoves=true;
      if(n.userData.jointMoves)out.push(n);});}
  return out;}
function jointScan(){weldSeen.clear();jointQueue=[];
  const attached=o=>{while(o&&o!==scene)o=o.parent;return !!o;};
  for(const B of [...jointBatches])if(!attached(B.node))jointDrop(B);
  const look=(node,apart)=>{if(node.children.length<2)return;const want=new Map();
    for(const q of node.children){if(q.userData.joint||!jointOk(q))continue;
      const still=q.userData.jointWas&&jointPosed(q,q.userData.jointWas);q.userData.jointWas=jointPose(q);if(!still)continue;   // only what has not moved on its joint since the last look
      const key=weldLook(q.material).s+'|'+ +q.receiveShadow+','+q.renderOrder;let w=want.get(key);if(!w)want.set(key,w=[]);w.push(q);}
    for(const list of want.values())if(list.length>1)jointQueue.push({node,list,apart});};
  for(const root of jointRoots())root.traverse(n=>look(n,false));
  for(const n of jointMovers())look(n,true);}
function jointPaint(B,S){const m=S.mat,C=B.mesh.geometry.attributes.color,col=m.vertexColors&&S.g.attributes.color,n=S.n;
  for(let k=0;k<n;k++){const j=S.ge?S.ge[k]:k;let r=m.color.r,g=m.color.g,b=m.color.b;if(col){r*=col.getX(j);g*=col.getY(j);b*=col.getZ(j);}C.setXYZ(S.at+k,r,g,b);}
  C.needsUpdate=true;const A=B.mesh.geometry.attributes.weldRM;
  if(A){for(let k=0;k<n;k++)A.setXY(S.at+k,m.roughness,m.metalness);A.needsUpdate=true;}
  S.paint=[m.color.r,m.color.g,m.color.b,m.roughness,m.metalness];}
function jointBuild({node,list,apart}){
  list=list.filter(q=>q.parent===node&&jointOk(q)&&!q.userData.joint);if(list.length<2)return;
  list.sort((a,b)=>a.material.id-b.material.id);
  const first=list[0].material,src=[];let tot=0;
  for(const q of list){const g=q.geometry,n=g.index?g.index.count:g.attributes.position.count;q.updateMatrix();
    src.push({q,g,n,at:tot,ge:g.index?g.index.array:null,ver:g.attributes.position.version,pose:jointPose(q),mat:q.material,fixed:jointFixed(q.material)});tot+=n;}
  const P=new Float32Array(tot*3),N=new Float32Array(tot*3),v=new THREE.Vector3(),nm=new THREE.Matrix3();
  for(const S of src){const A=S.g.attributes,mt=S.q.matrix,flip=mt.determinant()<0;nm.getNormalMatrix(mt);
    for(let k=0;k<S.n;k++){const i=flip&&k%3?k-k%3+3-k%3:k,j=S.ge?S.ge[i]:i;   // mirrored: put the triangles back the right way round
      v.fromBufferAttribute(A.position,j).applyMatrix4(mt).toArray(P,(S.at+k)*3);v.fromBufferAttribute(A.normal,j).applyMatrix3(nm).normalize().toArray(N,(S.at+k)*3);}
    if(flip||S.ge){const o=new Uint32Array(S.n);for(let k=0;k<S.n;k++){const i=flip&&k%3?k-k%3+3-k%3:k;o[k]=S.ge?S.ge[i]:i;}S.ge=o;}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(tot*3),3));
  if(weldRM(first))G.setAttribute('weldRM',new THREE.BufferAttribute(new Float32Array(tot*2),2));
  G.computeBoundingSphere();
  const k='joint'+weldLook(first).s;let mat=weldMats.get(k);if(!mat)weldMats.set(k,mat=weldPaint(first));
  const mesh=new THREE.Mesh(G,mat);mesh.castShadow=false;mesh.receiveShadow=list[0].receiveShadow;mesh.renderOrder=list[0].renderOrder;mesh.raycast=()=>{};mesh.visible=false;
  mesh.userData.jointBunch=true;mesh.userData.weldAs=first.id;mesh.matrixAutoUpdate=false;(apart?jointApart:node).add(mesh);
  const B={node,mesh,mat,src,apart};for(const S of src){jointPaint(B,S);S.q.userData.joint=B;}
  jointBatches.add(B);jointStats.builds++;}
function jointDrop(B){for(const S of B.src){S.q.userData.joint=null;if(S.q.layers.mask===1<<WELD)S.q.layers.mask=1;}
  jointBatches.delete(B);B.mesh.parent.remove(B.mesh);B.mesh.geometry.dispose();jointStats.drops++;jointWait=Math.min(jointWait,20);}
function jointCheck(B){let shown=0,bad=null;
  for(const S of B.src){const q=S.q,m=q.material,mask=q.layers.mask;
    if(q.parent!==B.node||q.geometry!==S.g||S.g.attributes.position.version!==S.ver||!jointPosed(q,S.pose)||(mask!==1&&mask!==1<<WELD)){bad=q;break;}
    if(m!==S.mat){if(!m.color||!WELD_TYPES.includes(m.type)||m.type!==S.mat.type||weldTextured(m)||m.vertexColors!==S.mat.vertexColors){bad=q;break;}S.mat=m;S.paint[0]=-1;}
    if(jointFixed(m)!==S.fixed){bad=q;break;}
    if(q.visible)shown++;
    const c=m.color,p=S.paint;if(c.r!==p[0]||c.g!==p[1]||c.b!==p[2]||m.roughness!==p[3]||m.metalness!==p[4])jointPaint(B,S);}
  if(!bad&&shown&&shown<B.src.length)bad=B.src.find(S=>!S.q.visible).q;
  if(bad){bad.userData.jointStrike=(bad.userData.jointStrike||0)+1;jointDrop(B);return;}
  B.mesh.visible=!!shown;B.mesh.material=B.mat;                 // some code paints every child of a group: not this one
  if(B.apart){B.node.updateWorldMatrix(true,false);B.mesh.matrix.copy(B.node.matrixWorld);B.mesh.matrixWorldNeedsUpdate=true;}
  if(shown){for(const S of B.src)S.q.layers.mask=1<<WELD;jointStats.on++;jointStats.saved+=B.src.length-1;}}
// Two things that were drawn without showing anything: a lamp's pool of light while the lamp is off, and the stand-in shape
// that only casts a far person's shadow (it goes on layer WELD, which the shadow pass sees and the camera does not).
function jointIdle(on){for(const c of [...cars,...rides])if(c.beam)c.beam.visible=!on||c.beam.material.opacity>0;
  for(const n of people)if(n.blob)n.blob.layers.mask=on?1<<WELD:1;}
// called right before the frame is drawn, after everything that moves, hides or repaints things
function jointStep(){jointIdle(!jointStats.off);
  if(jointStats.off){for(const B of [...jointBatches])jointDrop(B);jointQueue=[];return;}
  if(!jointQueue.length&&--jointWait<=0){jointWait=40;jointScan();}
  const t0=performance.now();while(jointQueue.length&&performance.now()-t0<3)jointBuild(jointQueue.pop());
  jointStats.on=jointStats.saved=0;
  for(const B of [...jointBatches]){let o=B.node;while(o&&o!==scene&&o.visible)o=o.parent;if(o===scene)jointCheck(B);else if(B.apart)B.mesh.visible=false;}}   // not showing: look again when it is
