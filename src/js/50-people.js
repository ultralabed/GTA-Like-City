/* ---------- people who live here ---------- */
// Finding a way: the whole world is cut into 10 cm squares. Each square is either blocked or has a cost
// (sidewalks and floors are cheap, grass costs a bit more, the road costs a lot, so people keep off it unless they must cross).
const NR=.2,GC=.1,GW=Math.round((BB.x1-BB.x0)/GC),GH=Math.round((BB.z1-BB.z0)/GC),NC=GW*GH,grid=new Uint8Array(NC),cost=new Float32Array(NC);
function nBlocked(x,z){if(!inWorld(x,z,NR))return true;
  for(const d of doors){const c=d.openC;if(x>c[0]-NR&&x<c[1]+NR&&z>c[2]-NR&&z<c[3]+NR)return true;}   // people plan around where an open door will be
  for(const c of colliders)if(x>c[0]-NR&&x<c[1]+NR&&z>c[2]-NR&&z<c[3]+NR)return true;return false;}
(function(){const S=WORLD.street;
  for(const c of colliders.concat(doors.map(d=>d.openC))){                    // mark blocked squares box by box (much faster than asking every square)
    const i0=Math.max(0,Math.floor((c[0]-NR-BB.x0)/GC)),i1=Math.min(GW-1,Math.ceil((c[1]+NR-BB.x0)/GC)),j0=Math.max(0,Math.floor((c[2]-NR-BB.z0)/GC)),j1=Math.min(GH-1,Math.ceil((c[3]+NR-BB.z0)/GC));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=BB.x0+(i+.5)*GC,z=BB.z0+(j+.5)*GC;if(x>c[0]-NR&&x<c[1]+NR&&z>c[2]-NR&&z<c[3]+NR)grid[j*GW+i]=1;}}
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=BB.x0+(i+.5)*GC,z=BB.z0+(j+.5)*GC,k=j*GW+i;
    if(!inWorld(x,z,NR)||(z<WORLD.shore+.6&&!onPier(x,z,NR+.15))){grid[k]=1;continue;}             // nobody but you walks into the sea
    const side=x>JX0-S.walk&&x<JX1+S.walk&&z>=S.z1;                         // the side street and its sidewalks
    cost[k]=z>S.z0&&z<S.z1?(Math.abs(x-1.9)<3.2?1.3:5):side?(x>JX0&&x<JX1?(Math.abs(z-WORLD.zebra2)<1.6?1.3:5):1):(z>S.z0-S.walk&&z<S.z1+S.walk)||roomAt(x,z)?1:1.5;}   // the zebra crossing is the cheap way over
})();
const cellX=x=>Math.max(0,Math.min(GW-1,Math.floor((x-BB.x0)/GC))),cellZ=z=>Math.max(0,Math.min(GH-1,Math.floor((z-BB.z0)/GC)));
function nearestFree(i,j){if(!grid[j*GW+i])return j*GW+i;
  for(let r=1;r<16;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;
    const a=i+di,b=j+dj;if(a<0||b<0||a>=GW||b>=GH)continue;if(!grid[b*GW+a])return b*GW+a;}
  return -1;}
function lineFree(x0,z0,x1,z1){const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.06);
  for(let k=1;k<n;k++){const u=k/n,i=cellX(x0+(x1-x0)*u),j=cellZ(z0+(z1-z0)*u);if(grid[j*GW+i]||cost[j*GW+i]>2)return false;}return true;}
// A* with a heap. The score arrays are reused between searches; `mark` says which search wrote a square.
const gs=new Float32Array(NC),from=new Int32Array(NC),mark=new Uint32Array(NC),shut=new Uint32Array(NC),hf=[],hi=[];let searchNo=0;
function hpush(f,i){let k=hf.length;hf.push(f);hi.push(i);while(k>0){const p=(k-1)>>1;if(hf[p]<=f)break;hf[k]=hf[p];hi[k]=hi[p];k=p;}hf[k]=f;hi[k]=i;}
function hpop(){const top=hi[0],f=hf.pop(),i=hi.pop(),n=hf.length;
  if(n){let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&hf[c+1]<hf[c])c++;if(hf[c]>=f)break;hf[k]=hf[c];hi[k]=hi[c];k=c;}hf[k]=f;hi[k]=i;}
  return top;}
// Long walks (say from home to the shopping street) are too big to search square by square, so they are planned on a 4x coarser set of
// points first: one free square out of every 40 cm block, joined only where the straight line between two of them is clear.
const FAR_WALK=50,CK=4,CW=Math.ceil(GW/CK),CH=Math.ceil(GH/CK);let reps=null;
function segFree(a,b){const ax=a%GW,az=a/GW|0,dx=b%GW-ax,dz=(b/GW|0)-az,n=Math.ceil(Math.hypot(dx,dz)/.6);
  for(let k=1;k<n;k++){if(grid[Math.round(az+dz*k/n)*GW+Math.round(ax+dx*k/n)])return false;}return true;}
function coarsePath(si,ei){
  if(!reps){reps=new Int32Array(CW*CH).fill(-1);const best=new Float32Array(CW*CH).fill(1e9);
    for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=j*GW+i;if(grid[k])continue;const c=(j/CK|0)*CW+(i/CK|0),v=cost[k]*10+Math.abs(i%CK-1.5)+Math.abs(j%CK-1.5);if(v<best[c]){best[c]=v;reps[c]=k;}}}
  const block=k=>((k/GW|0)/CK|0)*CW+((k%GW)/CK|0),around=k=>{const c=block(k),out=[];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const i=c%CW+di,j=(c/CW|0)+dj;if(i<0||j<0||i>=CW||j>=CH)continue;const r=reps[j*CW+i];if(r>=0&&segFree(k,r))out.push(j*CW+i);}return out;};
  const goal=new Set(around(ei)),ex=ei%GW,ez=ei/GW|0,no=++searchNo,far=(i,j)=>{const a=Math.abs(i-ex),b=Math.abs(j-ez);return Math.max(a,b)+.41*Math.min(a,b);};hf.length=0;hi.length=0;
  for(const c of around(si)){const r=reps[c];gs[c]=Math.hypot(r%GW-si%GW,(r/GW|0)-(si/GW|0));mark[c]=no;from[c]=-1;hpush(gs[c]+far(r%GW,r/GW|0),c);}
  while(hf.length){const cur=hpop();if(shut[cur]===no)continue;shut[cur]=no;
    if(goal.has(cur)){const out=[];for(let c=cur;c>=0;c=from[c])out.push(reps[c]);return out;}   // from the far end back to the start
    const a=reps[cur];
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const i=cur%CW+di,j=(cur/CW|0)+dj;if(i<0||j<0||i>=CW||j>=CH)continue;
      const n=j*CW+i,b=reps[n];if(b<0||shut[n]===no||!segFree(a,b))continue;
      const ng=gs[cur]+Math.hypot(b%GW-a%GW,(b/GW|0)-(a/GW|0))*(cost[a]+cost[b])/2;
      if(mark[n]!==no||ng<gs[n]){gs[n]=ng;mark[n]=no;from[n]=cur;hpush(ng+far(b%GW,b/GW|0),n);}}}
  return null;}
function findPath(x0,z0,x1,z1){
  const si=nearestFree(cellX(x0),cellZ(z0)),ei=nearestFree(cellX(x1),cellZ(z1));if(si<0||ei<0)return null;
  const long=Math.hypot(x1-x0,z1-z0)>FAR_WALK;let way=long?coarsePath(si,ei):null;   // squares from the end back to the start
  if(!way){
  const ex=ei%GW,ez=ei/GW|0,no=++searchNo;hf.length=0;hi.length=0;
  gs[si]=0;mark[si]=no;from[si]=-1;hpush(0,si);let found=si===ei,guard=0;
  while(hf.length&&guard++<600000){const cur=hpop();if(cur===ei){found=true;break;}if(shut[cur]===no)continue;shut[cur]=no;
    const ci=cur%GW,cj=cur/GW|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=GW||nj>=GH)continue;
      const n=nj*GW+ni;if(grid[n]||shut[n]===no)continue;if(di&&dj&&(grid[cj*GW+ni]||grid[nj*GW+ci]))continue;
      const ng=gs[cur]+(di&&dj?1.414:1)*cost[n];
      if(mark[n]!==no||ng<gs[n]){gs[n]=ng;mark[n]=no;from[n]=cur;const a=Math.abs(ni-ex),b=Math.abs(nj-ez);hpush(ng+Math.max(a,b)+.41*Math.min(a,b),n);}}}
  if(found){way=[];for(let c=ei;c!==si&&c>=0;c=from[c])way.push(c);}else if(!long)way=coarsePath(si,ei);}
  if(!way)return null;
  const pts=[nBlocked(x1,z1)?[BB.x0+(ei%GW+.5)*GC,BB.z0+((ei/GW|0)+.5)*GC]:[x1,z1]];
  for(const c of way)pts.push([BB.x0+(c%GW+.5)*GC,BB.z0+((c/GW|0)+.5)*GC]);pts.reverse();
  const out=[];let cx=x0,cz=z0,i=0;                                        // straighten: skip ahead while the straight line is clear and cheap
  while(i<pts.length){let k=i;while(k+1<pts.length&&k-i<90&&lineFree(cx,cz,pts[k+1][0],pts[k+1][1]))k++;out.push(pts[k]);cx=pts[k][0];cz=pts[k][1];i=k+1;}
  return out;
}
const JK=['sx','sz','nx','ny','alx','alz','arx','arz','elx','erx','hlx','hrx','klx','krx','yo'];
// A body is built from about 45 small shapes. Drawing each one separately is slow when there are many people,
// so the shapes that move together (everything on the head, a forearm and its hand, a shin and its shoe ...)
// are welded into one piece each, with the colours stored on the points. A person is then about 14 pieces.
const bodyMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});
function weld(g){const parts=g.userData.parts;if(!parts)return;let n=0;
  const geos=parts.map(m=>{m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);n+=q.attributes.position.count;return q;});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let at=0;
  geos.forEach((q,i)=>{const cnt=q.attributes.position.count,c=parts[i].material.color;P.set(q.attributes.position.array,at*3);N.set(q.attributes.normal.array,at*3);
    for(let k=0;k<cnt;k++){C[(at+k)*3]=c.r;C[(at+k)*3+1]=c.g;C[(at+k)*3+2]=c.b;}at+=cnt;q.dispose();});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));geo.setAttribute('color',new THREE.BufferAttribute(C,3));
  const me=new THREE.Mesh(geo,bodyMat);me.castShadow=true;me.receiveShadow=true;g.add(me);delete g.userData.parts;}
const trashBagMat=new THREE.MeshStandardMaterial({color:0x3f86b8,roughness:.5});
const blobGeo=new THREE.CapsuleGeometry(.17,1.2,3,8),blobMat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
const phoneMat=new THREE.MeshStandardMaterial({color:0x15171c,roughness:.3,emissive:0x8fb4ff,emissiveIntensity:.12});
function makePerson(o){
  const s=o.h/1.75,root=new THREE.Group(),body=new THREE.Group();body.scale.setScalar(s);root.add(body);dyn.add(root);
  const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
  const sm=o.mats||{},skin=sm.skin||mat(o.skin),top=sm.top||mat(o.top),bot=sm.bot||mat(o.bottom),shoe=sm.shoe||mat(o.shoe),hair=sm.hair||mat(o.hair),eye=mat(0x1a1210);const mats={skin,top,bot,shoe,hair};   // o.mats: share someone else's clothes (the you that sits on a bike wears what you wear)
  // every person is a little different: the name decides build, hairstyle, sleeves and eye colour, so it is the same each time you play
  let hsh=7;for(const ch of o.name)hsh=(hsh*31+ch.charCodeAt(0))>>>0;const rv=k=>{let h=(hsh^Math.imul(k+1,0x9e3779b1))>>>0;h=Math.imul(h^(h>>>15),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return((h^(h>>>16))>>>0)/4294967296;};   // a different, well-mixed number for each k (the old way ran out of bits after k=5, so everybody got glasses)
  const skirt=!!o.long&&!o.sep&&rv(15)<.55;                                // about half the women wear a skirt, with bare legs under it
  const fem=!!o.long,wide=(fem?.9:1.03)*(.95+rv(1)*.12),hipW=fem?1.1:.97,longSl=rv(3)>.55,hc0=new THREE.Color(o.hair),old=hc0.r+hc0.g+hc0.b>1.5;
  const eyeW=mat(0xf3efe8),glint=mat(0xffffff),blush=mat(skin.color.clone().lerp(new THREE.Color(0xe0707a),.15).getHex()),iris=mat([0x3a2616,0x2a1c12,0x4a3524,0x35423a][Math.floor(rv(4)*3.99)]),sole=mat(0x1b1b1e),belt=mat(0x2a2320);
  const lip=mat(new THREE.Color(o.skin).lerp(new THREE.Color(fem?0xb03a48:0x8a4a44),fem?.72:.62).getHex()),brow=mat(new THREE.Color(o.hair).multiplyScalar(old?.6:.55).getHex());
  const mk=(geo,m,par,x,y,z)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;
    if(o.sep)par.add(me);else(par.userData.parts=par.userData.parts||[]).push(me);return me;};   // sep: keep the shapes separate (your own character, so its clothes can change colour)
  const jt=(par,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g;};
  const cyl=(a,b,l,sg)=>new THREE.CylinderGeometry(a,b,l,sg||10,1),sph=(r,w,h)=>new THREE.SphereGeometry(r,w||12,h||8),bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),J={};
  // hips and a torso with a real outline: waist, chest, shoulders, turned on a lathe and then flattened front to back
  mk(sph(.13,14,10),bot,body,0,-.07,0).scale.set(1.02*hipW,.8,.7);
  J.spine=jt(body,0,0,0);
  const prof=fem?[[.136,-.085],[.132,-.02],[.124,.06],[.11,.16],[.127,.27],[.149,.36],[.141,.44],[.1,.5],[.05,.535]]:[[.139,-.085],[.136,-.02],[.13,.06],[.123,.16],[.142,.27],[.165,.37],[.158,.45],[.108,.505],[.052,.535]];   // the shirt hangs a little below the waist, over the top of the trousers
  mk(new THREE.LatheGeometry(prof.map(q=>new THREE.Vector2(q[0]*wide,q[1])),16),top,J.spine,0,0,0).scale.set(1.12,1,.72);
  // what they wear on top. The name picks it, so each person always dresses their own way; the patrolman and the shopkeeper wear what the job needs.
  const zf=y=>{let k=0;while(k<prof.length-2&&prof[k+1][1]<y)k++;const A=prof[k],B=prof[k+1],u=Math.max(0,Math.min(1,(y-A[1])/(B[1]-A[1])));return(A[0]+(B[0]-A[0])*u)*wide*.72;};   // how far forward the chest is at height y
  const tcol=new THREE.Color(o.top),pale=sm.pale||mat(tcol.clone().lerp(new THREE.Color(0xffffff),.55).getHex()),deep=sm.deep||mat(tcol.clone().multiplyScalar(.62).getHex()),dark=mat(0x26272c),gold=mat(0xd9b24a);
  const style=o.sep?'tee':/巡邏/.test(o.name)?'uniform':o.job?'apron':['tee','shirt','hoodie','jacket','shirt','tee'][Math.floor(rv(5)*5.99)];
  const dress=(st,par)=>{
    if(st==='shirt'){[-1,1].forEach(k=>{mk(bx(.075,.03,.03),pale,par,k*.04,.512,.06).rotation.z=k*.55;});for(const y of[.14,.22,.3,.38,.45])mk(sph(.008,6,4),pale,par,0,y,zf(y)+.004);mk(bx(.07,.06,.008),deep,par,.075*wide,.36,zf(.36)-.004);}   // collar, buttons, a breast pocket
    else if(st==='hoodie'){mk(sph(1,10,8),top,par,0,.5,-.075).scale.set(.115,.075,.075);mk(bx(.19,.085,.012),deep,par,0,.11,zf(.11)+.002);[-1,1].forEach(k=>mk(cyl(.004,.004,.13,5),pale,par,k*.03,.43,zf(.43)+.006));}   // hood, pouch pocket, drawstrings
    else if(st==='jacket'){for(const y of[.1,.19,.28,.37,.45])mk(bx(.075-.02*(y>.4?1:0),.1,.01),pale,par,0,y,zf(y)+.001);[-1,1].forEach(k=>{mk(bx(.05,.12,.012),deep,par,k*.055,.43,zf(.43)+.004).rotation.z=k*-.3;});mk(cyl(.128*wide,.13*wide,.03,16),deep,par,0,.03,0).scale.set(1.14,1,.75);}   // an open jacket over a pale shirt, with lapels and a hem
    else if(st==='apron'){const cream=mat(0xf1e6cf);for(const y of[-.02,.08,.18,.28,.36])mk(bx(.25,.11,.012),cream,par,0,y,zf(Math.max(0,y))+.006);[-1,1].forEach(k=>mk(bx(.02,.18,.01),cream,par,k*.07,.46,zf(.46)+.004).rotation.z=k*.35);mk(bx(.11,.07,.008),mat(0xd9c9a8),par,0,.12,zf(.12)+.014);}   // a shop apron with a pocket
    else if(st==='uniform'){mk(bx(.035,.04,.008),gold,par,.075*wide,.39,zf(.39)+.002);[-1,1].forEach(k=>{mk(bx(.075,.03,.03),top,par,k*.04,.512,.06).rotation.z=k*.55;mk(bx(.07,.014,.05),dark,par,k*.15*wide,.492,0);});for(const y of[.16,.26,.36,.45])mk(sph(.008,6,4),gold,par,0,y,zf(y)+.004);}   // badge, collar, shoulder tabs, brass buttons
  };
  const styleG={};if(o.sep){for(const st of['shirt','hoodie','jacket']){const g=jt(J.spine,0,0,0);dress(st,g);g.visible=false;styleG[st]=g;}}else dress(style,J.spine);   // your own character carries all three, and the wardrobe shows one
  if(!o.sep&&rv(8)<.2&&style!=='apron'&&style!=='uniform'){const pk=mat([0x3a6ea5,0xb5533a,0x4a7a4a,0x6a4a8a][Math.floor(rv(9)*3.99)]);mk(bx(.2,.27,.1),pk,J.spine,0,.3,-.165);mk(bx(.14,.1,.03),deep,J.spine,0,.24,-.225);[-1,1].forEach(k=>{for(const y of[.2,.32,.44])mk(bx(.028,.13,.008),pk,J.spine,k*.085*wide,y,zf(y)+.003);});}   // a backpack and its straps
  J.neck=jt(J.spine,0,.52,0);mk(cyl(.042,.05,.11,10),skin,J.neck,0,.035,0);
  // a scarf, only worn out of doors in winter: a ring round the neck and one end hanging down the front
  const scarf=jt(J.neck,0,0,0);{const sc=mat([0xc4553b,0x2f6f8a,0xe0a030,0x6a4a8a,0x3f8a5a,0xd9d3c8][Math.floor(rv(11)*5.99)]);const r=mk(new THREE.TorusGeometry(.058,.026,6,12),sc,scarf,0,.035,.004);r.rotation.x=Math.PI/2;r.scale.set(1.05,1,.95);
    mk(bx(.055,.2,.022),sc,scarf,.035,-.07,.075).rotation.z=.1;if(!o.sep)weld(scarf);scarf.visible=false;}
  // the head: skull and jaw, ears, a nose, eyes with whites and coloured irises, eyebrows, lips
  const head=jt(J.neck,0,.07,0);if(o.kid)head.scale.setScalar(1.24);   // children: the same body made small, with a head that is big for it
  mk(headGeo(fem?.9:1),skin,head,0,0,0);   // one smooth skull-and-jaw shape (two overlapping balls left a wavy seam across the cheeks)
  [-1,1].forEach(k=>{mk(sph(.022,8,6),skin,head,k*.092,.098,-.008).scale.set(.45,1,.7);
    mk(sph(.0148,12,8),eyeW,head,k*.035,.113,.0858).scale.set(1.28,.8,.68);   // eyes about a third bigger than before: small eyes in a big plain face read as blank
    mk(sph(.0094,10,8),iris,head,k*.035,.113,.0925).scale.set(1,1,.5);
    mk(sph(.0042,8,6),eye,head,k*.035,.113,.0955).scale.set(1,1,.5);
    mk(sph(.0019,6,4),glint,head,k*.035+.0035,.1165,.097).scale.set(1,1,.5);   // a tiny white glint, so the eyes look wet and alive
    const ck=mk(sph(.017,10,6),blush,head,k*.0521,.077,.0703);ck.scale.set(1,.62,.3);ck.rotation.y=k*.68;   // a soft patch of colour on each cheek, lying along the face
});
  mk(sph(.011,8,6),skin,head,0,.095,.0975).scale.set(.62,1.7,.85);mk(sph(.0105,8,6),skin,head,0,.0795,.1025).scale.set(.98,.8,.9);   // a smaller nose: the old round tip stood out like a clown's
  // four faces, one shown at a time: neutral, happy (a smile), upset (a frown and lowered brows), and mouth open for talking
  const faces={};{const dark=mat(0x3a1a1c),arc=Math.PI*.62,bw=fem?.0028:.004;
    const brows=(g,tilt,dy)=>[-1,1].forEach(k=>{const b=mk(sph(1,8,5),brow,g,k*.036,.1335+dy,.091);b.scale.set(.0175,bw,.0052);b.rotation.set(0,k*.42,k*tilt);});
    const curve=(g,up)=>{const m=mk(new THREE.TorusGeometry(.021,.0048,5,10,arc),lip,g,0,up?.0605:.0275,.0862);m.rotation.z=(up?-Math.PI/2:Math.PI/2)-arc/2;m.scale.z=.6;};
    let g=faces.n=jt(head,0,0,0);brows(g,0,0);mk(sph(.021,10,6),lip,g,0,.0445,.0838).scale.set(1,.34,.5);
    g=faces.h=jt(head,0,0,0);brows(g,-.06,.002);curve(g,true);
    g=faces.u=jt(head,0,0,0);brows(g,.3,-.003);curve(g,false);
    g=faces.o=jt(head,0,0,0);brows(g,-.05,.002);mk(sph(.021,10,6),lip,g,0,.044,.0835).scale.set(.85,.5,.5);mk(sph(.015,8,6),dark,g,0,.044,.0905).scale.set(.85,.5,.3);
    for(const k in faces){if(!o.sep)weld(faces[k]);faces[k].visible=k==='n';}}
  if(!o.sep&&rv(6)<.26){const fr=mat(0x1c1c20);[-1,1].forEach(k=>{const r=mk(new THREE.TorusGeometry(.0205,.0028,4,14),fr,head,k*.035,.113,.0985);mk(bx(.003,.003,.085),fr,head,k*.059,.115,.056);});mk(bx(.03,.003,.003),fr,head,0,.115,.099);}   // glasses
  if(!o.sep&&!fem&&old&&rv(9)>.55){mk(sph(1,10,8),hair,head,0,.03,.058).scale.set(.062,.04,.04);mk(sph(1,8,6),hair,head,0,.062,.092).scale.set(.03,.008,.012);}   // a grey beard and moustache
  // eyelids: a separate piece so the eyes can blink (and stay shut while asleep)
  const lids=jt(head,0,0,0);[-1,1].forEach(k=>{mk(sph(.016,10,8),skin,lids,k*.035,.1132,.0862).scale.set(1.3,.84,.8);mk(sph(1,8,4),eye,lids,k*.035,.1112,.0982).scale.set(.0175,.0015,.0035);});if(!o.sep)weld(lids);lids.visible=false;   // the lid, and a dark line of lashes along it so shut eyes read as shut
  // hair: a cap over the skull plus a style
  const hairDo=(k,par)=>{const cap=(th,x)=>{const hc=mk(new THREE.SphereGeometry(.108,16,10,0,Math.PI*2,0,th),hair,par,0,.112,-.012);hc.rotation.x=x;hc.scale.set(.96,1.1,1.04);},side=()=>[-1,1].forEach(q=>mk(sph(1,8,8),hair,par,q*.086,.06,-.012).scale.set(.028,.105,.06));
    if(k===0)cap(1.25,-.42);                                                                                         // cropped short
    else if(k===1||k===2){cap(1.38,-.42);const f=mk(sph(1,10,8),hair,par,k===2?.022:0,.176,.07);f.scale.set(k===2?.07:.082,.026,.04);f.rotation.x=.55;f.rotation.z=k===2?-.28:0;}       // short with a fringe, straight or swept to one side
    else if(k===3){cap(1.4,-.55);side();mk(sph(1,12,10),hair,par,0,.02,-.07).scale.set(.1,.2,.062);}                       // long and straight
    else if(k===4){cap(1.4,-.55);side();mk(sph(.045,10,8),hair,par,0,.15,-.112);mk(cyl(.03,.012,.2,8),hair,par,0,.04,-.135).rotation.x=.25;}   // ponytail
    else if(k===5){cap(1.4,-.55);side();mk(sph(1,12,10),hair,par,0,.075,-.04).scale.set(.108,.1,.09);mk(sph(.05,10,8),hair,par,0,.21,-.06);}   // bob with a bun
    else{cap(.85,-.95);[-1,1].forEach(q=>mk(sph(1,8,8),hair,par,q*.083,.1,-.035).scale.set(.016,.05,.065));}};             // thinning on top
  const hs=rv(2),hk=fem?(hs<.4?3:hs<.7?4:5):old&&hs>.5?6:hs<.3?0:hs>.75?2:1,hairG=[];
  if(o.sep){for(let k=0;k<6;k++){const g=jt(head,0,0,0);hairDo(k,g);g.visible=k===1;hairG.push(g);}}else hairDo(hk,head);     // your own character carries six cuts; the wardrobe mirror shows one
  if(/巡邏/.test(o.name)||(!o.sep&&!fem&&rv(7)<.24)){const cm=/巡邏/.test(o.name)?mat(0x1f2a44):mat(new THREE.Color(o.bottom).lerp(new THREE.Color(0x888888),.25).getHex());   // a cap: the patrolman's is navy with a badge
    const dm=mk(new THREE.SphereGeometry(.113,14,7,0,Math.PI*2,0,1.25),cm,head,0,.128,-.006);dm.scale.set(.98,1,1.04);mk(bx(.13,.012,.09),cm,head,0,.172,.118).rotation.x=.18;if(/巡邏/.test(o.name))mk(bx(.03,.03,.008),mat(0xd9b24a),head,0,.2,.105);}
  ['l','r'].forEach((n,i)=>{const k=i?-1:1;
    const sh=J['a'+n]=jt(J.spine,k*(.17*wide+.008),.455,0);mk(sph(.05,10,8),top,sh,0,-.004,0);
    if(longSl)mk(cyl(.049,.041,.27),top,sh,0,-.145,0);else{mk(cyl(.05,.048,.12),top,sh,0,-.07,0);mk(cyl(.044,.038,.27),skin,sh,0,-.145,0);}
    const el=J['e'+n]=jt(sh,0,-.28,0);mk(sph(.039,8,6),longSl?top:skin,el,0,0,0);mk(cyl(.038,.029,.24),longSl?top:skin,el,0,-.125,0);
    if(i===0&&!o.sep&&rv(10)<.45)mk(cyl(.033,.033,.022,10),mat(rv(10)<.2?0xd9b24a:0x26272c),el,0,-.235,0);   // a watch
    mk(sph(.034,8,6),skin,el,0,-.272,.002).scale.set(.55,1.15,1);mk(sph(.03,8,6),skin,el,0,-.318,.006).scale.set(.45,1.1,.9);mk(sph(.014,6,5),skin,el,k*-.008,-.283,.034).scale.set(.9,1.8,.9);
    const hip=J['h'+n]=jt(body,k*.09*hipW,-.04,0);mk(sph(.078,10,8),bot,hip,0,-.01,0);
    if(o.shorts){mk(cyl(.082,.07,.24,12),bot,hip,0,-.125,0);mk(cyl(.074,.056,.42,12),skin,hip,0,-.215,0);}else if(skirt)mk(cyl(.072,.054,.42,12),skin,hip,0,-.215,0);else mk(cyl(.078,.058,.42,12),bot,hip,0,-.215,0);
    const bare=o.shorts||skirt,kn=J['k'+n]=jt(hip,0,-.44,0);mk(sph(.057,10,8),bare?skin:bot,kn,0,0,0);mk(cyl(.056,.038,.36),bare?skin:bot,kn,0,-.185,0);
    mk(sph(.05,10,8),shoe,kn,0,-.393,.005).scale.set(.9,.78,1.1);mk(sph(.05,10,8),shoe,kn,0,-.408,.085).scale.set(.85,.56,1.5);mk(bx(.085,.02,.25),sole,kn,0,-.437,.055);});
  if(!o.sep)[body,J.spine,J.neck,head,J.al,J.ar,J.el,J.er,J.hl,J.hr,J.kl,J.kr].forEach(weld);
  let skirtM=null;if(skirt){const pts=[[.118,.075],[.15,.0],[.19,-.14],[.226,-.3],[.246,-.43]].map(q=>new THREE.Vector2(q[0]*hipW,q[1])),sm=bot.clone();sm.side=THREE.DoubleSide;
    skirtM=new THREE.Mesh(new THREE.LatheGeometry(pts,18),sm);skirtM.position.set(0,-.04,0);skirtM.scale.z=.86;skirtM.castShadow=true;body.add(skirtM);}   // hangs from the hips; liveBody swings it forward over the thighs when she sits
  // far away, one plain person-shaped blob casts the shadow instead of a dozen separate limbs (nobody can tell at that distance, and it is a dozen fewer things to draw)
  const casters=[];root.traverse(m=>{if(m.isMesh&&m.castShadow)casters.push(m);});let blob=null;if(!o.sep){blob=new THREE.Mesh(blobGeo,blobMat);blob.position.y=-.2*s;blob.scale.setScalar(s);blob.castShadow=false;blob.frustumCulled=false;root.add(blob);}
  const phone=new THREE.Mesh(new THREE.BoxGeometry(.038,.075,.009),phoneMat);phone.position.set(0,-.335,.034);phone.rotation.x=-.35;phone.visible=false;J.er.add(phone);   // a phone in the right hand, shown only while they are looking at it
  const book=new THREE.Mesh(new THREE.BoxGeometry(.2,.03,.15),mat(o.top===0x1f6a6e?0xb5533a:0x1f5a5e));book.position.set(-.1,-.29,.02);book.castShadow=true;J.el.add(book);book.rotation.x=.4;book.visible=false;
  const tbag=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),trashBagMat);tbag.scale.set(1,1.3,1);tbag.position.set(0,-.46,.03);tbag.castShadow=true;tbag.visible=false;J.er.add(tbag);   // the blue rubbish bag carried out to the truck
  const hit=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,1.75,8),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=-.02;body.add(hit);
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;$('tags').appendChild(tag);
  mats.pale=pale;mats.deep=deep;
  const n={casters,blob,shadowFar:false,skirt:skirtM,phone,hasPhone:rv(13)<.6&&!/巡邏/.test(o.name)&&!o.kid,o,root,J,head,body,lids,faces,face:'n',tbag,styleG,hairG,scarf,blinkT:1+Math.random()*4,lookC:0,book,tag,stand:.92*s,pos:new THREE.Vector3(),y:.92*s,yaw:0,vx:0,vz:0,path:[],act:null,phase:'at',from:null,
    hidden:false,lie:false,sit:false,ph:0,wait:0,kickCd:0,repath:0,settle:9,cur:{},tagText:'',
    need:{energy:.6,fun:.3,fit:.5,calm:.55,care:.6,food:.6},cool:{},mood:.75,goal:null,resume:null,want:null,react:null,calmAt:0,
    poked:0,pokeAt:-99,hits:0,hitAt:-99,tvOffs:0,tvOffAt:-99,said:false};
  JK.forEach(k=>n.cur[k]=0);
  hit.userData={npc:n,tip:'點一下：跟'+o.name+'說話',act:()=>talk(n)};interact.push(hit);
  // some people carry an umbrella: it only shows when they are out in the rain
  n.brolly=Math.round(o.h*50)%2===0;n.like=0;n.mats=mats;                             // like: what this person thinks of you, from -5 to 5
  const um=new THREE.Group(),cloth=new THREE.MeshStandardMaterial({color:o.top,roughness:.8,side:THREE.DoubleSide});
  const canopy=new THREE.Mesh(new THREE.ConeGeometry(.62,.2,10,1,true),cloth);canopy.position.set(.12,1.2,.05);canopy.castShadow=true;
  const stick=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.8,6),eye);stick.position.set(.12,.8,.05);um.add(canopy,stick);um.visible=false;body.add(um);n.um=um;
  // an umbrella they borrowed from you, rolled up and carried at their side once the rain is over (your teal one, so you can tell who has it)
  const umS=new THREE.Group(),teal=new THREE.MeshStandardMaterial({color:0x1f6a6e,roughness:.8});
  const roll=new THREE.Mesh(new THREE.ConeGeometry(.038,.56,8),teal);roll.rotation.x=Math.PI;roll.position.y=-.34;
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.14,6),eye);grip.position.y=.01;const tip=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.08,5),eye);tip.position.y=-.65;
  umS.add(roll,grip,tip);umS.position.set(.27,-.04,.05);umS.rotation.x=.22;umS.visible=false;body.add(umS);n.umS=umS;n.umCloth=cloth;n.umCol=o.top;
  return n;
}
// --- the little things that make a body look alive: breathing, blinking, hips and shoulders turning as you walk, eyes following someone close by ---
function liveBody(n,t,dt,walk,look,asleep,face){const J=n.J,br=Math.sin(t*1.5+n.stand*7),kk=1-Math.exp(-dt*6);
  if(n.skirt){const a=(J.hl.rotation.x+J.hr.rotation.x)/2;n.skirt.rotation.x+=(a*.82-n.skirt.rotation.x)*kk;n.skirt.scale.y=1-Math.min(.25,Math.abs(a)*.16);n.skirt.scale.z=.86+Math.min(.2,Math.abs(J.hl.rotation.x-J.hr.rotation.x)*.19);}   // the hem opens out with a long stride
  J.spine.scale.set(1,1+br*.006,1+br*.02);
  const tw=walk?Math.sin(n.ph)*.12:0,sw=walk?Math.cos(n.ph)*.035:0;J.spine.rotation.y+=(tw-J.spine.rotation.y)*kk;n.body.rotation.z+=(sw-n.body.rotation.z)*kk;
  n.lookC+=((look||0)-n.lookC)*(1-Math.exp(-dt*4));J.neck.rotation.y+=n.lookC*.75;
  n.blinkT-=dt;if(n.blinkT<-.12)n.blinkT=2.2+Math.random()*4;n.lids.visible=!!asleep||n.blinkT<0;
  face=asleep?'n':face||'n';if(face!==n.face){n.faces[n.face].visible=false;n.faces[face].visible=true;n.face=face;}}
const up3=new THREE.Vector3(0,1,0);
const people=houses.flatMap(H=>H.lot.people.map(o=>{const n=makePerson(o);n.home=H.id;return n;}))
  .concat(WORLD.visitors.map((o,i)=>{const n=makePerson(o);n.home=-1;n.visitor=true;n.stay=0;
    n.o.shift=[(clock+23)%24,(clock+.15+i*.45)%24];return n;}))
  .concat([WORLD.guard].map(o=>{const n=makePerson(o);n.home=-1;n.guard=true;return n;}));   // the patrol officer              // for a visitor, 'shift' is the time spent away from this street
