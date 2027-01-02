/* ---------- furniture prefabs ---------- */
// Every number in here is measured from the furniture's own middle (or from the wall it hangs on).
PREFAB.spot=o=>{const sp=Object.assign({},o,{type:o.kind,ap:[0,0]});delete sp.kind;delete sp.x;delete sp.z;delete sp.rot;return{spots:[sp]};};   // every flag on the item carries over to the spot (so a new kind of spot cannot silently lose its settings)

PREFAB.rug=o=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(o.w||2.5,o.d||3.1),M.rug);m.rotation.x=-Math.PI/2;m.position.y=.008;m.receiveShadow=true;cur.add(m);};

// low cabinet with a TV above it. Stands against a wall; the screen faces +x.
PREFAB.tvConsole=()=>{
  box(.45,.42,1.9,M.walnut,.28,.33,0,{r:.015});
  [-.75,.75].forEach(z=>box(.35,.12,.05,M.black,.28,.06,z));
  [-.62,0,.62].forEach((z,i)=>{box(.014,.34,.6,M.walnut,.512,.33,z,{r:.006,shadow:false});box(.02,.018,.16,M.brass,.524,i===1?.45:.33,z+(i===1?0:i?-.2:.2));});   // three fronts: a drop-down flap in the middle, a cupboard door either side
  [-.31,.31].forEach(z=>box(.01,.36,.012,M.black,.513,.33,z,{shadow:false}));box(.01,.012,1.86,M.black,.513,.155,0,{shadow:false});   // dark shadow gaps between the fronts and under them
  box(.04,.78,1.36,M.black,.1,1.25,0,{r:.012});box(.05,.03,1.37,M.steel,.1,.875,0,{shadow:false});                 // the screen, with a thin brushed strip along its bottom edge
  box(.06,.3,.08,M.black,.14,.7,0);box(.24,.02,.42,M.black,.24,.56,0,{r:.01});                                      // the stand holding it up off the cabinet
  box(.07,.06,.9,M.black,.43,.58,0,{r:.02});                                                                         // a soundbar in front of the stand
  box(.22,.05,.3,M.black,.3,.575,-.38,{r:.01});{const led=box(.005,.012,.012,new THREE.MeshBasicMaterial({color:0x33ff77}),.412,.58,-.3);led.castShadow=false;}   // a set-top box with a little green light
  const c=cv(256,144),tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshBasicMaterial({map:tex});
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.72),mat);scr.rotation.y=Math.PI/2;scr.position.set(.124,1.25,0);cur.add(scr);
  const H=bH;scr.userData={label:'電視',get tip(){return!H.S.tv?'點一下：開電視':(H.S.ch||0)>=3?'點一下：關電視（現在是'+TVCH[3]+'）':'點一下：換台（現在是'+TVCH[H.S.ch||0]+'）';},act:()=>tvClick(H)};interact.push(scr);
  const light=new THREE.PointLight(0x9f8cff,0,5,2);light.position.set(.7,1.2,0);cur.add(light);
  dev.tvs.push({mat,tex,g:c.getContext('2d'),light});
  box(.12,.2,.12,M.ceramic,.28,.64,-.75,{r:.03});                     // vase
  cyl(.05,.05,.02,M.black,.28,.55,.7,24);                             // little speaker puck
  box(.2,.03,.28,M.coral,.3,.555,.45);box(.19,.03,.27,M.teal,.3,.585,.45,{ry:.15});
  return{solid:[[0,.52,-.98,.98]],boxes:[[.05,.51,0,.54,-.95,.95],[.07,.13,.86,1.64,-.68,.68]]};
};

// three-seat sofa. You sit facing -x. Two people can sit, or one can lie down.
PREFAB.sofa=()=>{
  box(.95,.3,2.1,M.sofa,0,.25,0,{r:.07});
  box(.28,.62,2.1,M.sofa,.41,.6,0,{r:.09});
  [-1,1].forEach(s=>box(.95,.5,.22,M.sofa,0,.38,s*1.08,{r:.08}));
  [-.48,.48].forEach(z=>box(.72,.16,.92,M.sofa,-.09,.46,z,{r:.07}));
  [-.48,.48].forEach(z=>box(.2,.46,.93,M.sofa,.2,.75,z,{r:.085,rz:-.14}));          // two fat back cushions leaning on the backrest
  box(.13,.36,.38,M.coral,.06,.7,-.8,{r:.06,rz:-.3});box(.13,.36,.38,M.teal,.06,.7,.8,{r:.06,rz:-.3});   // a throw pillow in each corner
  box(.9,.05,2.04,M.walnut,0,.105,0);                                                   // a dark wooden plinth under the upholstery
  box(.56,.03,.25,M.teal,-.05,.645,1.08,{r:.012});box(.56,.22,.025,M.teal,-.05,.53,1.2,{r:.01});   // a blanket folded over one arm
  [[-.4,-1],[-.4,1],[.45,-1],[.45,1]].forEach(p=>cyl(.02,.015,.1,M.brass,p[0],.05,p[1],12));
  const sit=z=>({type:'tv',ap:[-.8,z],an:[-.03,.62,z],yaw:-Math.PI/2,pose:'sit',label:'看電視',tv:true});
  return{solid:[[-.5,.57,-1.2,1.2]],
    boxes:[[-.48,.3,0,.54,-1.05,1.05],[.27,.55,0,.91,-1.05,1.05],[-.48,.48,0,.63,-1.19,-.97],[-.48,.48,0,.63,.97,1.19]],
    spots:[sit(-.48),sit(.48),{type:'sleep',ap:[-.8,0],an:[-.07,.66,0],lie:true,solo:true,pose:'lie',label:'在沙發睡覺 💤'}]};
};

// glass top on brass legs, with a wooden shelf underneath
// a single armchair you can buy for your own home (same fabric as the sofa; back on +x, so you sit facing -x)
PREFAB.armchair=()=>{
  box(.8,.28,.8,M.sofa,0,.24,0,{r:.07});
  box(.24,.6,.8,M.sofa,.3,.58,0,{r:.09});
  [-1,1].forEach(s=>box(.8,.46,.16,M.sofa,0,.36,s*.44,{r:.07}));
  box(.6,.14,.68,M.sofa,-.08,.45,0,{r:.06});
  box(.18,.42,.66,M.sofa,.14,.74,0,{r:.08,rz:-.14});
  box(.12,.32,.34,M.coral,.03,.68,0,{r:.05,rz:-.3});                                     // one throw pillow
  box(.76,.05,.84,M.walnut,0,.1,0);
  [[-.34,-.4],[-.34,.4],[.36,-.4],[.36,.4]].forEach(p=>cyl(.02,.015,.08,M.brass,p[0],.04,p[1],12));
  return{solid:[[-.42,.43,-.53,.53]],boxes:[[-.4,.42,0,.52,-.4,.4],[.18,.42,0,.88,-.4,.4],[-.4,.4,0,.59,-.52,-.36],[-.4,.4,0,.59,.36,.52]],
    spots:[{type:'guest',ap:[-.78,0],an:[-.05,.6,0],yaw:-Math.PI/2,pose:'sit',pub:true,label:'坐單人沙發'}]};   // you can sit in it, and so can a friend who drops in
};
PREFAB.coffeeTable=()=>{
  box(.62,.02,1.15,new THREE.MeshPhysicalMaterial({color:0xbfe8e4,roughness:.04,transparent:true,opacity:.28}),0,.4,0,{shadow:false});
  box(.56,.03,1.09,M.walnut,0,.16,0);
  [[-.27,-.52],[.27,-.52],[-.27,.52],[.27,.52]].forEach(p=>cyl(.014,.014,.4,M.brass,p[0],.2,p[1],12));
  cyl(.045,.036,.09,M.ceramic,.1,.455,-.25,24);                        // mug
  box(.2,.025,.27,M.teal,-.08,.423,.25,{ry:.3});box(.19,.02,.26,M.coral,-.08,.446,.25,{ry:.1});
  cyl(.1,.07,.05,M.brass,0,.435,-.1,28);                              // bowl
  box(.2,.02,.2,M.ceramic,-.12,.42,-.42);box(.1,.05,.1,M.coral,-.12,.45,-.42,{r:.02});                  // a plate with a snack
  box(.05,.016,.17,M.black,.18,.418,.06,{r:.008,ry:.25});                                              // the TV remote
  cyl(.03,.04,.13,M.ceramic,.17,.475,.42,14);[[0,0],[.025,.02],[-.02,.025]].forEach((q,i)=>{cyl(.003,.003,.12,M.leaf,.17+q[0]*.5,.58,.42+q[1]*.5,4);const f=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),i===1?M.ceramic:M.coral);f.position.set(.17+q[0],.645+i*.012,.42+q[1]);add(f);});   // a small vase with three flowers
  return{solid:[[-.33,.33,-.6,.6]],boxes:[[-.31,.31,.39,.41,-.575,.575],[-.28,.28,.145,.175,-.545,.545]],
    spots:[{type:'snack',ap:[-.75,-.3],an:[-.72,.3,-.3],yaw:Math.PI/2,pose:'eat',label:'坐在地毯上吃點心'}]};
};

// tall shelf full of books. Stands against a wall; the books face -x.
const bookCols=[0xb5533a,0x1f5a5e,0xe0a45c,0x3b2a3f,0xe8d9c0,0x7a2c5a,0x2b3a67,0xd9783f];
PREFAB.bookshelf=()=>{
  const bx=-.2;
  box(.34,2.0,.03,M.walnut,bx,1.0,-.62);box(.34,2.0,.03,M.walnut,bx,1.0,.62);
  for(let i=0;i<5;i++)box(.34,.03,1.24,M.walnut,bx,.03+i*.49,0);
  box(.02,2.0,1.24,M.trim,-.04,1.0,0);                                                     // a pale back panel, so the books stand out
  box(.38,.05,1.32,M.walnut,bx,2.02,0,{r:.01});box(.36,.09,1.26,M.walnut,bx-.005,.045,0);      // a cornice on top and a kick board at the foot
  const books=[];
  for(let s=0;s<4;s++){let z=-.58;const y0=.045+s*.49;
    while(z<.5){const w=rnd(.025,.06),hh=rnd(.24,.38),d=rnd(.18,.26);
      if(Math.random()<.14){const g=rnd(.16,.24),c=z+g/2,k=Math.floor(rnd(0,3));                    // a gap on the shelf, with something in it
        if(k===0)for(let j=0;j<3;j++)books.push([rnd(.18,.22),.035,rnd(.13,.17),bx-.03,y0+.018+j*.036,c,bookCols[Math.floor(rnd(0,8))],0]);   // a few books lying flat in a pile
        else if(k===1){cyl(.045,.035,.1,M.terracotta,bx-.04,y0+.05,c,14);cyl(.05,.03,.07,M.leaf||M.teal,bx-.04,y0+.13,c,10);}             // a small pot plant
        else{box(.02,.16,.12,M.brass,bx-.05,y0+.08,c,{rz:-.12});box(.004,.12,.09,M.ceramic,bx-.062,y0+.08,c,{rz:-.12});}               // a framed photo leaning back
        z+=g;continue;}
      books.push([d,hh,w,bx-.02,y0+hh/2,z+w/2,bookCols[Math.floor(rnd(0,8))],Math.random()<.1?.12:0]);
      z+=w+.004;}}
  boxBatch(books);
  cyl(.09,.06,.16,M.terracotta,bx-.02,2.125,-.3,20);cyl(.07,.07,.2,M.brass,bx-.02,2.145,.3,20);
  return{solid:[[-.42,0,-.7,.7]],boxes:[[-.38,-.03,0,2.0,-.64,.64]],
    spots:[{type:'read',ap:[-.85,0],yaw:Math.PI/2,pose:'read',label:'看書'}]};
};

// framed picture. Hangs on a wall; faces -z.
PREFAB.art=o=>{
  box(.78,1.02,.03,M.black,0,1.55,-.02);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(.7,.94),new THREE.MeshStandardMaterial({map:artTexture(o.seed||0),roughness:.6}));
  p.rotation.y=Math.PI;p.position.set(0,1.55,-.037);p.receiveShadow=true;cur.add(p);
  if(bH&&!o.decor)(bH.arts=bH.arts||[]).push(cur);   // a photo you give the family can be tucked into this frame later
};

const leafG=new THREE.SphereGeometry(1,14,8);
PREFAB.plant=()=>{
  cyl(.2,.15,.36,M.terracotta,0,.18,0,28);
  cyl(.185,.185,.02,new THREE.MeshStandardMaterial({color:0x2a1c12,roughness:1}),0,.35,0,28);
  for(let i=0;i<16;i++){const p=new THREE.Group();p.position.set(0,.36,0);p.rotation.y=i*2.4+rnd(-.2,.2);
    const tilt=rnd(.25,1.05),L=rnd(.55,1.05);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.006,.01,L,6),M.leaf);stem.position.set(0,Math.cos(tilt)*L/2,Math.sin(tilt)*L/2);stem.rotation.x=tilt;
    const lf=new THREE.Mesh(leafG,M.leaf);lf.scale.set(rnd(.09,.14),.008,rnd(.17,.26));lf.position.set(0,Math.cos(tilt)*L,Math.sin(tilt)*L);lf.rotation.x=tilt-.5;
    [stem,lf].forEach(m=>{m.castShadow=true;m.receiveShadow=true;p.add(m);});cur.add(p);}
  return{solid:[[-.35,.35,-.35,.35]],boxes:[[-.18,.18,0,.36,-.18,.18]],
    spots:[{type:'plant',ap:[.6,.15],yaw:-Math.PI/2,pose:'water',label:'照顧盆栽'}]};
};

// little round table with a floor lamp next to it
PREFAB.lampCorner=()=>{
  cyl(.24,.24,.025,M.walnut,0,.5,0,32);cyl(.02,.02,.5,M.black,0,.25,0,12);cyl(.16,.16,.015,M.black,0,.008,0,28);
  const LX=.5,LZ=.15;
  cyl(.16,.17,.02,M.brass,LX,.01,LZ,32);cyl(.012,.012,1.5,M.brass,LX,.76,LZ,12);
  const shade=new THREE.MeshStandardMaterial({color:0xf3e3c8,roughness:.9,side:THREE.DoubleSide,emissive:0xffa050,emissiveIntensity:0});
  const sh=cyl(.15,.22,.3,shade,LX,1.6,LZ,32,true);sh.castShadow=false;
  const H=bH;sh.userData={label:'立燈',act:()=>userLamp(H)};interact.push(sh);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.04,12,8),new THREE.MeshBasicMaterial({color:0x000000}));bulb.position.set(LX,1.58,LZ);cur.add(bulb);
  const light=new THREE.PointLight(0xffab66,0,7,2);light.position.set(LX,1.5,LZ);cur.add(light);
  dev.lamps.push({light,shade,bulb:bulb.material.color});
  return{solid:[[-.3,.7,-.25,.55]],boxes:[[-.2,.2,.48,.515,-.2,.2]]};
};

// neon sign: a sun setting into the sea. Hangs on a wall; faces -x.
PREFAB.neon=()=>{
  const pink=new THREE.MeshBasicMaterial({color:0xffffff}),cyan=new THREE.MeshBasicMaterial({color:0xffffff});
  const tube=(pts,mat)=>cur.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length*6,.011,8,false),mat));
  const X=-.03,cy=1.72,r=.36,a=[];
  for(let i=0;i<=20;i++){const t=Math.PI*i/20;a.push(new THREE.Vector3(X,cy+Math.sin(t)*r,Math.cos(t)*r));}
  tube(a,pink);
  [[.03,.29],[.13,.22]].forEach(l=>tube([new THREE.Vector3(X,cy+l[0]+.08,-l[1]),new THREE.Vector3(X,cy+l[0]+.08,l[1])],pink));
  [[0,.5],[-.09,.38],[-.18,.26]].forEach(l=>{const p=[];for(let i=0;i<=8;i++){const u=i/8;p.push(new THREE.Vector3(X,cy-.06+l[0]+Math.sin(u*Math.PI*4)*.012,-l[1]+u*2*l[1]));}tube(p,cyan);});
  const hit=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.9),new THREE.MeshBasicMaterial({visible:false}));hit.rotation.y=-Math.PI/2;hit.position.set(X-.02,cy+.05,0);cur.add(hit);
  const H=bH;hit.userData={label:'霓虹燈',act:()=>userNeon(H)};interact.push(hit);
  const l1=new THREE.PointLight(0xff3fa0,0,5,2);l1.position.set(-.45,1.8,0);cur.add(l1);
  const l2=new THREE.PointLight(0x35e6ff,0,3.5,2);l2.position.set(-.4,1.45,0);cur.add(l2);
  dev.neons.push({pink,cyan,l1,l2});
};

// double bed. The pillows are at the +z end. Two people can sleep in it, one from each side.
PREFAB.bed=()=>{
  box(1.62,.22,2.08,M.walnut,0,.17,0,{r:.02});                          // frame
  box(1.5,.2,1.96,M.linen,0,.37,0,{r:.06});                             // mattress
  box(1.62,.95,.08,M.walnut,0,.6,1.06,{r:.02});                         // headboard
  [-.37,.37].forEach(x=>{box(.62,.15,.4,M.linen,x,.535,.72,{r:.07});box(.5,.02,.3,M.ceramic,x,.612,.72,{r:.009});});   // plump pillows, each with a smooth pillowcase panel on top
  box(1.56,.09,1.3,M.teal,0,.485,-.36,{r:.04});                          // the duvet
  box(1.56,.105,.2,M.linen,0,.492,.36,{r:.045});                         // ...with the sheet turned down over its top edge
  box(1.58,.035,.42,M.coral,0,.545,-.74,{r:.014});box(.03,.2,.42,M.coral,.795,.44,-.74,{r:.012});box(.03,.2,.42,M.coral,-.795,.44,-.74,{r:.012});   // a runner across the foot of the bed, hanging over both sides
  [-.52,0,.52].forEach(x=>box(.49,.52,.04,M.sofa,x,.8,1.005,{r:.018}));   // three padded panels on the headboard
  [[-.72,-.95],[.72,-.95],[-.72,.95],[.72,.95]].forEach(p=>cyl(.03,.025,.08,M.black,p[0],.04,p[1],12));
  const lie=x=>({type:'sleep',ap:[x<0?-1.05:1.05,0],an:[x,.6,-.12],lie:true,pref:2,pose:'lie',label:'睡覺 💤'});
  return{solid:[[-.81,.81,-1.04,1.1]],boxes:[[-.8,.8,0,.47,-1.03,1.03],[-.8,.8,0,1.07,1.02,1.1]],spots:[lie(-.36),lie(.36)]};
};

// a real mirror: one small picture of the room, drawn from behind the glass, shared by every wardrobe (only the one you stand at is kept fresh)
const mirrorHDR=renderer.capabilities.isWebGL2&&(renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float'));   // keep the bright parts bright instead of clipping them to white
const mirrors=[],mirrorRT=new THREE.WebGLRenderTarget(256,768,mirrorHDR?{samples:4,stencilBuffer:true,type:THREE.HalfFloatType}:{samples:4,stencilBuffer:true});if(!mirrorHDR)mirrorRT.texture.encoding=THREE.sRGBEncoding;
const mirrorMat=new THREE.MeshBasicMaterial({map:mirrorRT.texture,color:0xe4eaee});
// wardrobe. Stands against a wall; the doors face -z.
// a bedside table by the head of the bed: one drawer with a knob, an open shelf, a little lamp, a clock and a book. Its drawer faces -x.
PREFAB.nightstand=()=>{
  box(.4,.46,.4,M.walnut,0,.27,0,{r:.012});box(.42,.03,.42,M.walnut,0,.515,0,{r:.008});                       // the body and a slightly wider top
  box(.012,.15,.34,M.walnut,-.206,.41,0,{r:.004});cyl(.016,.016,.02,M.brass,-.218,.41,0,10).rotation.z=Math.PI/2;   // the drawer front and its knob
  box(.01,.012,.36,M.black,-.2,.33,0,{shadow:false});box(.012,.18,.34,M.black,-.198,.2,0,{shadow:false});       // the shadow under the drawer, and the dark open shelf below
  box(.16,.035,.12,M.coral,-.04,.15,0);                                                                       // a book lying on the shelf
  [[-.16,-.16],[-.16,.16],[.16,-.16],[.16,.16]].forEach(p=>box(.04,.05,.04,M.walnut,p[0],.025,p[1]));         // little feet
  cyl(.05,.06,.03,M.brass,.05,.545,.08,14);cyl(.008,.008,.2,M.brass,.05,.66,.08,6);                            // the lamp: a brass foot and stem
  const H=bH,sm=new THREE.MeshStandardMaterial({color:0xf4ecd8,roughness:.8,emissive:0xffc070,emissiveIntensity:0}),shade=cyl(.06,.1,.13,sm,.05,.79,.08,16);shade.castShadow=false;
  dev.lamps.push({light:{},shade:sm,bulb:new THREE.Color()});                                                   // glows whenever the house's lamps are on (no light of its own: too many for the graphics card)
  shade.userData={get tip(){return'點一下：'+(H.S.lamp?'關燈':'開燈');},act:()=>userLamp(H)};interact.push(shade);
  {const ck=box(.06,.06,.035,M.black,-.08,.56,-.1,{r:.01});ck.userData={get tip(){return'點一下：鬧鐘（現在設 '+alarmH+' 點）';},act:()=>alarmMenu()};interact.push(ck);}{const d=box(.002,.025,.025,new THREE.MeshBasicMaterial({color:0xff6a3a}),-.111,.565,-.1);d.castShadow=false;}   // an alarm clock with its glowing face
  return{solid:[[-.21,.21,-.21,.21]],boxes:[[-.21,.21,0,.53,-.21,.21]]};
};
PREFAB.wardrobe=()=>{
  box(1.4,2.1,.55,M.walnut,0,1.05,-.275,{r:.012});
  [-.35,.35].forEach(x=>{const dr=box(.66,1.98,.02,M.trim,x,1.06,-.56);dr.userData=x>0?{tip:'點一下：換衣服（左邊這扇門）',act:nextOutfit}:{tip:'點一下：換髮型（右邊這扇門有鏡子）',act:nextHair};interact.push(dr);if(x<0){box(.5,1.54,.006,M.steel,x,1.12,-.572,{shadow:false});const mg=new THREE.PlaneGeometry(.46,1.5),uv=mg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));const mm=new THREE.Mesh(mg,mirrorMat);mm.position.set(x,1.12,-.5756);mm.rotation.y=Math.PI;mm.userData={tip:'點一下：換髮型（鏡子裡是你自己）',act:nextHair};cur.add(mm);interact.push(mm);mirrors.push({mesh:mm,hw:.23,hh:.75});}cyl(.012,.012,.3,M.brass,x<0?x+.27:x-.27,1.05,-.585,10);});
  return{solid:[[-.72,.72,-.58,0]],boxes:[[-.7,.7,0,2.1,-.55,0]]};
};

// something small you can take and keep: a flashlight lying down, or a closed umbrella standing up
PREFAB.item=o=>{const g=new THREE.Group();g.userData.dyn=true;g.position.y=o.y||0;cur.add(g);const pv=cur;cur=g;
  if(o.kind==='flashlight'){cyl(.022,.028,.17,M.steel,0,.03,0,12).rotation.x=Math.PI/2;cyl(.036,.03,.04,M.brass,0,.03,.1,12).rotation.x=Math.PI/2;}
  else{cyl(.035,.05,.78,M.teal,0,.43,0,10);cyl(.009,.009,.96,M.black,0,.5,0,6);}
  cur=pv;return{marks:[{kind:'item',x:0,z:0,item:o.kind,mesh:g}]};
};

// shop counter with a till. The shopkeeper stands behind it (at -z) facing the customers (+z). Click the till to buy.
// a kitchenette along a wall (it faces -x): a worktop with a sink and a two-ring hob, cupboards above, and a tall fridge at one end
const steamGeo=new THREE.SphereGeometry(.045,7,5),steamMat=new THREE.MeshBasicMaterial({color:0xe9eef2});
PREFAB.kitchen=()=>{const H=bH;
  box(.6,.86,1.1,M.trim,-.3,.45,-.3,{r:.012});box(.64,.04,1.14,M.walnut,-.31,.9,-.3);box(.56,.08,1.1,M.black,-.3,.04,-.3);                       // base units, a wooden worktop, a dark plinth
  [-.575,-.025].forEach(z=>{box(.012,.62,.5,M.ceramic,-.607,.5,z,{shadow:false});box(.02,.03,.16,M.steel,-.622,.76,z);});                             // two door fronts with handles
  box(.012,.55,1.1,M.ceramic,-.006,1.2,-.3,{shadow:false});                                                                                           // a tiled splashback
  box(.4,.012,.36,M.steel,-.3,.922,-.6);box(.32,.05,.28,M.black,-.3,.9,-.6);cyl(.012,.012,.22,M.steel,-.1,1.03,-.6,8);box(.12,.014,.014,M.steel,-.16,1.14,-.6);   // the sink and its tap
  const hob=box(.42,.01,.5,M.black,-.3,.925,-.05);[-.17,.07].forEach(z=>cyl(.075,.075,.006,M.steel,-.3,.932,z,16));                                             // the hob
  const pan=cyl(.085,.075,.09,M.steel,-.3,.98,.07,16);[hob,pan].forEach(m=>{m.userData={tip:'點一下：用爐子煮東西',act:()=>cookMenu(H)};interact.push(m);});box(.03,.02,.13,M.black,-.3,1.0,.2);                                                                      // a pan on the back ring
  box(.32,.55,1.1,M.trim,-.16,1.78,-.3,{r:.012});[-.575,-.025].forEach(z=>box(.02,.03,.14,M.steel,-.33,1.56,z));                                      // wall cupboards
  const fr=box(.6,1.72,.6,M.ceramic,-.3,.86,.55,{r:.02});box(.012,.02,.58,M.steel,-.604,1.12,.55,{shadow:false});[1.3,.9].forEach(y=>box(.025,.3,.025,M.steel,-.62,y,.33));   // the fridge: a freezer door over a bigger one
  fr.userData={tip:'點一下：打開冰箱',act:()=>fridge(H)};interact.push(fr);
  const puffs=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(steamGeo,steamMat);m.visible=false;m.userData.dyn=true;cur.add(m);puffs.push(m);}   // steam off the pan, shown only while someone is cooking
  return{solid:[[-.62,0,-.87,.87]],boxes:[[-.6,0,0,.92,-.85,.25],[-.6,0,0,1.72,.25,.85]],
    spots:[{type:'cook',ap:[-.98,-.15],yaw:Math.PI/2,pose:'cook',label:'在廚房煮東西',puffs}]};
};
PREFAB.counter=()=>{
  box(2.4,.95,.6,M.walnut,0,.475,0,{r:.02});box(2.5,.05,.7,M.ceramic,0,.975,0);
  const till=box(.42,.3,.36,M.black,-.6,1.15,0,{r:.03});box(.3,.16,.02,M.teal,-.6,1.36,.1,{rz:0});
  till.userData={tip:'點一下：買東西',act:shopMenu};interact.push(till);
  [.2,.55,.9].forEach((x,i)=>cyl(.05,.05,.16,[M.teal,M.brass,M.coral][i],x,1.08,.05,10));
  return{solid:[[-1.25,1.25,-.35,.35]],boxes:[[-1.2,1.2,0,1,-.3,.3]],
    spots:[{type:'serve',ap:[0,-.8],yaw:0,pose:'window',label:'顧店'}]};
};
// a low double-sided shelf of goods. People stand in front of it to look.
// clothes for sale in the shop: a rail of outfits on hangers. Each is one you do not own yet; bought ones leave the rail. [name, top, trousers, shoes, cut, price]
const SHOP_WEAR=[['薄荷綠 T 恤、黑褲子',0x8fd6b8,0x232328,0xffffff,'tee',45],['橘色花襯衫、白褲子',0xf08a3c,0xf2efe8,0x8a5a34,'shirt',70],['粉紅帽 T、白褲子',0xf2a0b8,0xf4f0e8,0xffffff,'hoodie',80],['黑色皮外套、牛仔褲',0x1c1c20,0x34486a,0x1a1a1a,'jacket',120],['海軍藍西裝外套、灰褲子',0x1f2a44,0x8a8d94,0x2a2420,'jacket',150]],wearRail=[];
PREFAB.clothesRail=()=>{                                                    // stands against a wall; the clothes face -x
  [-.95,.95].forEach(z=>{cyl(.02,.02,1.7,M.steel,0,.85,z,10);box(.36,.03,.06,M.steel,0,.015,z);});cyl(.014,.014,1.9,M.steel,0,1.68,0,10).rotation.x=Math.PI/2;
  cardAt(.9,.2,cardMat(.9,.2,(g,W,H)=>{g.fillStyle='#1c4a50';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold '+(H*.56)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('衣服區 · 點衣服看價錢',W/2,H/2,W*.92);},{px:512}),-.02,1.9,0,-Math.PI/2);
  SHOP_WEAR.forEach((W,i)=>{const g=new THREE.Group();g.userData.dyn=true;g.position.set(0,0,-.68+i*.34);cur.add(g);
    const top=new THREE.MeshStandardMaterial({color:W[1],roughness:.85}),bot=new THREE.MeshStandardMaterial({color:W[2],roughness:.85}),ud={tip:'點一下：看看這套衣服（'+W[0]+'）',act:()=>clothesMenu()};
    const part=(w,h,d,m,x,y,z,rx)=>{const q=new THREE.Mesh(THREE.RoundedBoxGeometry?new THREE.RoundedBoxGeometry(w,h,d,1,.012):new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.x=rx||0;q.castShadow=true;q.userData=ud;g.add(q);interact.push(q);return q;};
    part(.05,.5,.27,top,0,1.3,0);part(.045,.4,.085,top,0,1.33,-.165,.22);part(.045,.4,.085,top,0,1.33,.165,-.22);        // body and two sleeves
    if(W[4]==='hoodie')part(.07,.14,.2,top,.015,1.5,0);else if(W[4]!=='tee')part(.056,.06,.16,W[4]==='jacket'?bot:top,-.003,1.53,0);   // a hood, or a collar
    part(.045,.66,.115,bot,0,.7,-.062);part(.045,.66,.115,bot,0,.7,.062);part(.047,.07,.25,bot,0,1.04,0);                  // trousers under it
    const hk=new THREE.Mesh(new THREE.TorusGeometry(.03,.005,5,10,Math.PI*1.4),M.steel);hk.position.set(0,1.645,0);hk.rotation.y=Math.PI/2;hk.rotation.z=-.6;g.add(hk);
    wearRail.push({i,g});});
  return{solid:[[-.2,.2,-1,1]],boxes:[[-.18,.18,0,1.7,-.98,.98]]};
};
PREFAB.rack=()=>{
  box(1.6,1.2,.5,M.trim,0,.6,0);
  const goods=[];for(let s=0;s<3;s++)for(let i=0;i<7;i++)[-1,1].forEach(k=>goods.push([.16,rnd(.14,.24),.14,-.66+i*.22,.2+s*.4,k*.2,bookCols[Math.floor(rnd(0,8))]]));boxBatch(goods);
  const look=(x,z,yaw)=>({type:'browse',ap:[x,z],yaw,pose:'read',label:'逛商店',pub:true});
  return{solid:[[-.82,.82,-.27,.27]],boxes:[[-.8,.8,0,1.2,-.25,.25]],spots:[look(-.3,.75,Math.PI),look(.3,-.75,0)]};
};

/* ----- things that stand outside ----- */
const icoG=new THREE.IcosahedronGeometry(1,1);
// Foliage: lumpy balls (a sphere pushed in and out by a little noise) with a mottled leaf texture, in three greens.
const lumpG=[2,2,2].map((det,v)=>{const g=new THREE.IcosahedronGeometry(1,det),P=g.attributes.position,N=g.attributes.normal;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+.13*Math.sin(x*4.1+v*2)*Math.cos(y*3.3+v)+.1*Math.sin(z*5.2+x*3+v*4)+.05*Math.cos(y*8+z*6);P.setXYZ(i,x*k,y*k,z*k);N.setXYZ(i,x,y,z);}
  return g;});
// wind: grass and leaves lean downwind and rock back and forth, worked out on the graphics card. One clock, one strength and one direction shared by everything that sways.
const windU={t:{value:0},amp:{value:1},dir:{value:new THREE.Vector2(1,0)}};
function sway(mat,grass){mat.onBeforeCompile=sh=>{sh.uniforms.uWindT=windU.t;sh.uniforms.uWindA=windU.amp;sh.uniforms.uWindD=windU.dir;
  const move=grass?'float wy=max(wP.y,0.);float wk=wy*wy*22.0*min(uWindA,2.2)/max(uWindA,.01);float ws=.45+sin(uWindT*1.9+wP.x*.8+wP.z*1.1)+.5*sin(uWindT*4.3+wP.x*2.7+wP.z*1.9);wP.xz+=uWindD*ws*.02*uWindA*wk;'
    :'float wk=clamp(wP.y*.22,0.,1.);float ws=.4+sin(uWindT*1.2+wP.x*.31+wP.z*.23),wf=sin(uWindT*3.7+wP.x*2.3+wP.y*3.1+wP.z*1.7);wP.xz+=uWindD*(ws*.045+wf*.012)*uWindA*wk;wP.y+=wf*.008*uWindA*wk;';
  sh.vertexShader='uniform float uWindT;uniform float uWindA;uniform vec2 uWindD;\n'+sh.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nmvPosition=instanceMatrix*mvPosition;\n#endif\nvec4 wP=modelMatrix*mvPosition;'+move+'mvPosition=viewMatrix*wP;gl_Position=projectionMatrix*mvPosition;');};
  mat.customProgramCacheKey=()=>'sway'+(grass?'G':'L');return mat;}
const leafTex=speckle('#c4c4c4',2600,.3),leafM=[0x55a04c,0x6cb354,0x458a43].map(c=>new THREE.MeshStandardMaterial({color:c,map:leafTex,roughness:.95}));   // a grey mottled texture; the green (or autumn orange, or blossom pink) comes from the colour, which the seasons change
leafM.forEach(m=>sway(m,false));
PREFAB.tree=o=>{const s=o.s||1,seed=treeTops.length;
  cyl(.13*s,.19*s,2.5*s,M.bark,0,1.25*s,0,10);cyl(.2*s,.36*s,.32*s,M.bark,0,.16*s,0,10);                         // a trunk that widens at the roots
  [[.9,.5],[2.9,.55],[4.9,.45]].forEach((b,i)=>{const m=cyl(.05*s,.09*s,1.3*s,M.bark,Math.cos(b[0]+seed)*.38*s,2.55*s,Math.sin(b[0]+seed)*.38*s,6);m.rotation.set(Math.sin(b[0]+seed)*b[1],0,-Math.cos(b[0]+seed)*b[1]);});   // three boughs reaching up into the leaves
  const top=new THREE.Group();top.position.y=2.2*s;cur.add(top);const pv=cur;cur=top;                       // the leafy part hangs on its own pivot at the top of the trunk, so the wind can rock it
  const blob=(x,y,z,r,v,mi)=>{const m=new THREE.Mesh(lumpG[v],leafM[mi]);m.position.set(x*s,(y-2.2)*s,z*s);m.scale.set(r*s,r*s*.82,r*s);m.rotation.set(seed+x*3,seed*2+z*5,y);add(m);};
  blob(0,3.25,0,1.3,0,0);blob(.1,4.05,-.1,.9,0,1);
  for(let k=0;k<6;k++){const a=k*1.047+seed*.7,rr=.95+.2*Math.sin(k*2.3+seed);blob(Math.cos(a)*rr,2.85+.3*Math.sin(k*1.9+seed),Math.sin(a)*rr,.78+.14*Math.cos(k+seed),1+k%2,k%3);}
  cur=pv;weldStatic(top);top.userData.dyn=true;treeTops.push({g:top,ph:treeTops.length*1.7,k:.8+.4*Math.random(),s});
  return{solid:[[-.24,.24,-.24,.24]],boxes:[[-.17,.17,0,2.3*s,-.17,.17]],
    spots:[{type:'shade',ap:[0,.85],yaw:Math.PI,pose:'idle',label:'在樹蔭下乘涼'}]};   // a summer noon: one neighbour at a time stands in the shade on the south side of the trunk
};
// street lamp: the arm reaches toward +z
// a speed camera on the main road: a grey box on a pole looking along the road, a round 40 sign under it. Over 40 km/h past it and it flashes.
const camFlashes=[];
PREFAB.speedCam=()=>{
  cyl(.06,.08,3.4,M.steel,0,1.7,0,10);box(.34,.3,.5,M.steel,0,3.3,.12,{r:.03});box(.36,.04,.56,M.black,0,3.47,.12);                     // pole, the camera box and its little roof
  const lens=box(.2,.14,.02,new THREE.MeshBasicMaterial({color:0x223344}),0,3.3,.38);lens.castShadow=false;
  const c=cv(128,128),g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.lineWidth=14;g.strokeStyle='#d02a2a';g.beginPath();g.arc(64,64,52,0,7);g.stroke();
  g.fillStyle='#111';g.font='bold 58px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('40',64,68);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  const sign=new THREE.Mesh(new THREE.CircleGeometry(.3,24),new THREE.MeshBasicMaterial({map:t}));sign.position.set(0,2.4,.07);add(sign);
  const back=new THREE.Mesh(new THREE.CircleGeometry(.3,24),M.steel);back.position.set(0,2.4,.06);back.rotation.y=Math.PI;add(back);
  const fl=new THREE.PointLight(0xffffff,0,14,2);fl.position.set(0,3.3,.6);add(fl,false);   // no shadows: a shadow-casting lamp redraws everything round it six times a frame, even while dark
  camFlashes.push({fl,lens});
  return{solid:[[-.08,.08,-.08,.08]],boxes:[[-.06,.06,0,3.2,-.06,.06]]};
};
PREFAB.streetLamp=()=>{
  cyl(.1,.14,.3,M.steel,0,.15,0,10);cyl(.045,.075,3.75,M.steel,0,2.15,0,10);                                    // a flanged foot and a pole that tapers
  {const g=new THREE.TorusGeometry(.5,.04,6,8,Math.PI/2);g.rotateZ(Math.PI/2);const m=new THREE.Mesh(g,M.steel);m.rotation.y=-Math.PI/2;m.position.set(0,4.0,.5);add(m);}   // the arm curves over the road
  box(.07,.07,.3,M.steel,0,4.5,.62);box(.24,.1,.56,M.steel,0,4.47,.98,{r:.04});
  const mat=new THREE.MeshBasicMaterial({color:0x111111});const head=box(.17,.03,.42,mat,0,4.41,.98);head.castShadow=false;                 // the lens underneath: dark by day, glowing at night
  return{solid:[[-.1,.1,-.1,.1]],boxes:[[-.07,.07,0,4.3,-.07,.07]],marks:[{kind:'streetLamp',x:0,z:.98,y:4.3,mat}]};
};
// park bench for two. You sit facing +z.
// a swing set: an A-frame with two seats hanging on chains. Each seat is its own little group hinged at the top bar, so it can swing; whoever sits on it is carried along
const swings=[];
PREFAB.swing=()=>{const H=2.25,L=1.8;
  [-1.25,1.25].forEach(x=>{[-1,1].forEach(k=>{const leg=cyl(.04,.04,2.42,M.steel,x,H/2,k*.45,8);leg.rotation.x=-k*.38;});});const bar=cyl(.045,.045,2.6,M.steel,0,H,0,10);bar.rotation.z=Math.PI/2;
  const seat=x=>{const pv=new THREE.Group();pv.userData.dyn=true;pv.position.set(x,H,0);cur.add(pv);
    [-.2,.2].forEach(q=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,L,5),M.steel);c.position.set(q,-L/2,0);pv.add(c);});
    const b=new THREE.Mesh(new THREE.BoxGeometry(.46,.035,.2),M.coral);b.position.set(0,-L,0);b.castShadow=true;pv.add(b);
    const sp={type:'swing',ap:[x,.85],an:[x,H-L+.1,0],yaw:0,pose:'sit',label:'盪鞦韆',pv,L,amp:0,ph:Math.random()*6};swings.push(sp);return sp;};
  return{solid:[[-1.32,-1.18,-.5,.5],[1.18,1.32,-.5,.5]],spots:[seat(-.6),seat(.6)]};
};
// a pavilion on the seaside lawn: a round stone floor, six posts and a six-sided roof. The benches inside are separate.
// the bumper-car floor at the far west of the lawn: a smooth dark floor with a red-and-white kerb all round. You board from the gate on the east side.
// the street's power box: a green cabinet on the pavement. Its little light is green, and blinks red when the power is off (see powerStep)
const POWERED=[];   // lit screens that need the mains (vending machines, the cash machine): they go dark in a blackout (47-player powerLamps)
const POWER={x:-9.2,z:4.3},powerLedMat=new THREE.MeshBasicMaterial({color:0x30c050});
PREFAB.powerBox=()=>{const g=new THREE.MeshStandardMaterial({color:0x3f6b4c,roughness:.55,metalness:.3}),y=new THREE.MeshStandardMaterial({color:0xf5c518,roughness:.6});
  box(.74,1.15,.4,g,0,.62,0,{r:.02});box(.8,.06,.46,g,0,1.23,0);box(.7,.06,.36,M.concrete,0,.03,0);box(.02,.9,.01,M.black,0,.62,.206,{shadow:false});box(.04,.12,.03,M.steel,.12,.66,.215);   // body, lid, plinth, the door gap and its handle
  const s=box(.2,.2,.01,y,-.18,.95,.206,{shadow:false});s.rotation.z=Math.PI/4;
  const led=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),powerLedMat);led.position.set(.22,1.05,.21);add(led);
  return{solid:[[-.4,.4,-.23,.23]]};};
const FUN_GLOW=[];const funGlow=(m,k)=>{m.emissive.copy(m.color);m.emissiveIntensity=0;m.userData.glow=k||1;FUN_GLOW.push(m);return m;};   // funfair paint that glows a little after dark, so the rides do not vanish at night (no extra lamps to pay for)
const BUMP={x0:-63.4,x1:-55.8,z0:-4.6,z1:4.2,r:.62,gx:-55.05,gz:-4.0,cost:5,T:60};
PREFAB.bumpArena=()=>{const hw=(BUMP.x1-BUMP.x0)/2,hd=(BUMP.z1-BUMP.z0)/2,floor=funGlow(new THREE.MeshStandardMaterial({color:0x2b2f38,roughness:.25,metalness:.5}),1.6),red=funGlow(new THREE.MeshStandardMaterial({color:0xc8463a,roughness:.6})),cream=funGlow(new THREE.MeshStandardMaterial({color:0xf0e6d2,roughness:.7}),.8);
  box(hw*2,.06,hd*2,floor,0,.03,0,{shadow:false});
  for(const s of[-1,1]){box(hw*2+.5,.34,.25,red,0,.17,s*(hd+.125));box(hw*2+.5,.08,.27,cream,0,.38,s*(hd+.125));box(.25,.34,hd*2,red,s*(hw+.125),.17,0);box(.27,.08,hd*2,cream,s*(hw+.125),.38,0);}
  box(.9,.1,1.3,M.concrete,hw+.7,.05,-hd+.6);box(.08,1.5,.08,M.steel,hw+.3,.75,-hd+1.3);box(.5,.34,.04,red,hw+.3,1.4,-hd+1.3);                          // the step and the sign by the gate
  return{solid:[[-hw-.25,hw+.25,-hd-.25,hd+.25]]};};
// the big wheel behind the skate park: only what stands still is here (legs, the boarding step, the ticket booth, the rail). The wheel and its cabins turn, so they live in 52-pets.js
const FERRIS={x:-52,z:28.3,y:7.95,R:6,N:8,T:44,bx:-52,bz:26.35,cost:3};   // middle of the wheel, its radius, cabins, seconds per turn, where you board, the fare
PREFAB.ferrisBase=()=>{const H=FERRIS.y,L=Math.hypot(3.2,H),a=Math.atan2(3.2,H),red=funGlow(new THREE.MeshStandardMaterial({color:0xc8463a,roughness:.6})),cream=funGlow(new THREE.MeshStandardMaterial({color:0xf0e6d2,roughness:.7}),.8);
  for(const z of[-1.05,1.05])for(const s of[-1,1]){const leg=box(.2,L,.2,M.steel,s*1.6,H/2,z);leg.rotation.z=s*a;box(.5,.1,.5,M.concrete,s*3.2,.05,z);}
  box(2.8,.14,1.25,M.concrete,0,.07,-1.55);                                                    // the step you board from
  for(const s of[-1,1]){box(2.7,.05,.05,M.steel,s*2.95,.92,-1.15);box(2.7,.05,.05,M.steel,s*2.95,.5,-1.15);[1.6,4.3].forEach(x=>box(.06,.95,.06,M.steel,s*x,.475,-1.15));}
  box(.95,2.0,.95,cream,-3.3,1.0,-2.0);box(1.15,.12,1.15,red,-3.3,2.06,-2.0);box(.6,.5,.03,M.black,-3.3,1.45,-1.52);box(.7,.06,.2,red,-3.3,1.12,-1.45);   // the ticket booth, with its little window and shelf
  return{solid:[[-4.4,4.4,-1.15,1.15],[-3.8,-2.8,-2.5,-1.5]]};};
PREFAB.gazebo=()=>{const R=2.3,solid=[];
  cyl(R+.25,R+.3,.12,M.concrete,0,.06,0,24);
  for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6,x=Math.cos(a)*R,z=Math.sin(a)*R;cyl(.08,.09,2.5,M.walnut,x,1.37,z,8);solid.push([x-.12,x+.12,z-.12,z+.12]);
    const a2=a+Math.PI/3,rail=box(R,.06,.05,M.walnut,(x+Math.cos(a2)*R)/2,2.5,(z+Math.sin(a2)*R)/2);rail.rotation.y=-(a+a2)/2-Math.PI/2;}
  const roof=add(new THREE.Mesh(new THREE.ConeGeometry(R+.75,1.25,6),M.terracotta));roof.position.set(0,3.2,0);roof.rotation.y=Math.PI/6;
  const knob=add(new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),M.brass));knob.position.set(0,3.9,0);
  return{solid};};
PREFAB.bench=()=>{
  [-.165,-.055,.055,.165].forEach(z=>box(1.5,.035,.095,M.walnut,0,.455,z,{r:.012}));[.6,.75,.9].forEach((y,k)=>box(1.5,.11,.03,M.walnut,0,y,-.215-k*.022,{r:.012}));   // four seat slats and three back slats, leaning back a little
  [-.65,.65].forEach(x=>{box(.05,.44,.05,M.steel,x,.22,.18);box(.05,.98,.05,M.steel,x,.49,-.2);box(.05,.04,.46,M.steel,x,.42,-.01);box(.05,.04,.44,M.steel,x,.68,0);box(.05,.26,.04,M.steel,x,.55,.2);});   // iron ends with armrests
  const sit=x=>({type:'bench',ap:[x,.62],an:[x,.56,.04],yaw:0,pose:'sit',label:'坐在長椅上'});
  return{solid:[[-.78,.78,-.28,.25]],boxes:[[-.75,.75,0,.48,-.23,.23],[-.75,.75,.48,.98,-.26,-.19]],spots:[sit(-.38),sit(.38)]};
};
// drinks machine. The front faces +z; click it to buy.
PREFAB.rod=()=>{                                                           // a rod holder stuck in the sand: this is a fishing place
  cyl(.03,.03,.5,M.steel,0,.25,0,8);const r=cyl(.012,.02,2.4,M.black,0,1.25,-.75,6);r.rotation.x=-.75;
  const l=cyl(.004,.004,1.9,M.ceramic,0,1.1,-1.62,4);l.castShadow=false;
};
PREFAB.tank=()=>{                                                           // a fish tank on a little stand
  box(.9,.5,.4,M.walnut,0,.25,0,{r:.02});
  const water=new THREE.Mesh(new THREE.BoxGeometry(.8,.42,.32),new THREE.MeshStandardMaterial({color:0x3aa0c8,transparent:true,opacity:.55,roughness:.1}));water.position.set(0,.73,0);cur.add(water);
  box(.84,.03,.36,M.black,0,.95,0);
  [[-.2,.7,.02,0xff8a2e],[.15,.8,-.04,0xffd23d],[.02,.62,.06,0xff5a4a]].forEach(f=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:f[3]}));m.scale.set(1.8,1,.7);m.position.set(f[0],f[1],f[2]);cur.add(m);});
  return{solid:[[-.45,.45,-.2,.2]],boxes:[[-.45,.45,0,.96,-.2,.2]]};
};
PREFAB.flag=()=>{                                                          // a pole with a chequered flag
  cyl(.04,.05,3.2,M.steel,0,1.6,0,8);
  const c=document.createElement('canvas');c.width=64;c.height=48;const g=c.getContext('2d');for(let i=0;i<4;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#111':'#f4f4f4';g.fillRect(i*16,j*16,16,16);}
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1,.75),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}));f.geometry.translate(.5,0,0);f.position.set(.02,2.8,0);cur.add(f);flagMesh=f;
  f.userData={tip:'點一下：計時賽的起點（要先坐上車、機車或腳踏車）',act:()=>startRace()};interact.push(f);
  return{solid:[[-.08,.08,-.08,.08]]};
};
PREFAB.blanket=()=>{                                                       // a picnic blanket with a basket: two can sit on it
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#e9e2d6':'#d9463b';g.fillRect(i*16,j*16,16,16);}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.9),new THREE.MeshStandardMaterial({map:t,roughness:.95}));m.rotation.x=-Math.PI/2;m.position.y=.02;m.receiveShadow=true;cur.add(m);
  box(.42,.26,.3,M.walnut,0,.15,-.55,{r:.04});cyl(.09,.09,.04,M.ceramic,-.35,.05,.1,12);cyl(.09,.09,.04,M.ceramic,.35,.05,.1,12);
  const seat=(x,yaw)=>({type:'picnic',ap:[x*1.9,.2],an:[x,.2,.25],yaw,pose:'ground',label:'在野餐'});
  return{spots:[seat(-.75,Math.PI/2),seat(.75,-Math.PI/2)]};
};
let SHOWER=null;
PREFAB.shower=()=>{                                                        // a beach shower: a steel post with a rose on an arm, on a little concrete pad with a drain
  flat(1.5,1.5,M.concrete,0,.012,0,1.2);cyl(.09,.09,.01,M.black,0,.02,.05,12);
  const post=cyl(.05,.05,2.3,M.steel,0,1.15,-.5,10);box(.04,.04,.48,M.steel,0,2.28,-.28);const rose=cyl(.11,.07,.06,M.steel,0,2.22,-.05,14);box(.06,.1,.05,M.steel,0,.95,-.44);   // the post, the arm, the rose, and the push tap
  const tip={get tip(){return'點一下：沖水（沖掉身上的沙子和海水）';},act:()=>rinseMe()};post.userData=tip;rose.userData=tip;interact.push(post,rose);
  const wm=new THREE.MeshBasicMaterial({color:0xcfeaff,transparent:true,opacity:.42,depthWrite:false}),water=new THREE.Group();
  for(let i=0;i<9;i++){const a=i*2.4,r=i?.05+.06*(i%3)/2:0,m=new THREE.Mesh(new THREE.CylinderGeometry(.007,.012,2.1,4,1,true),wm);m.position.set(Math.cos(a)*r,1.12,-.05+Math.sin(a)*r);water.add(m);}
  water.visible=false;cur.add(water);SHOWER={water,t:0};
  return{solid:[[-.1,.1,-.6,-.4]],spots:[{type:'rinse',ap:[0,.55],an:[0,0,-.02],yaw:Math.PI,pose:'idle',label:'在沖水台沖掉沙子'},{type:'rinseQ',ap:[1.5,.9],an:[1.5,0,.9],yaw:-Math.PI*.75,pose:'idle',label:'排隊等沖水'},{type:'rinseQ2',ap:[2.5,1.7],an:[2.5,0,1.7],yaw:-Math.PI*.75,pose:'idle',label:'排在後面等沖水'}],marks:[{kind:'shower',x:0,z:-.05}]};};
PREFAB.parking=o=>{const s=o.south?-1:1;flat(2.8,5.8,M.concrete,0,-.011,0,1.4);flat(1.2,1.4,M.concrete,0,-.011,3.5*s,1.2);   // south: the road is on the -z side, so the apron and the way out face that way
  return{spots:[{type:'exit',ap:o.south?[0,-3.4]:[1.75,1.4],yaw:o.south?Math.PI:-Math.PI/2,pose:'idle',hide:true,only:o.owner,car:true,label:'開車去上班'},{type:'washcar',ap:[0,2.75*s],an:[0,0,2.75*s],yaw:s>0?Math.PI:0,pose:'scrub',only:o.owner,label:'在洗車'}],marks:[{kind:'parking',x:0,z:0,owner:o.owner,south:!!o.south,side:!!o.side,col:o.col}]};};
// a picture painted on a little canvas and used as a material: signs, screens, posters, striped awnings
const FONT='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
function cardMat(w,h,draw,o){o=o||{};const c=document.createElement('canvas');c.width=o.px||256;c.height=Math.max(8,Math.round(c.width*h/w));const g=c.getContext('2d');draw(g,c.width,c.height);
  const t=new THREE.CanvasTexture(c);if('colorSpace' in t)t.colorSpace='srgb';else t.encoding=THREE.sRGBEncoding;if(o.repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;}
  return o.basic?new THREE.MeshBasicMaterial({map:t}):new THREE.MeshStandardMaterial({map:t,roughness:.7,side:o.two?THREE.DoubleSide:THREE.FrontSide});}
function cardAt(w,h,mat,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.dyn=true;cur.add(m);return m;}
const stripeMat=col=>cardMat(1,1,(g,W,H)=>{g.fillStyle='#f6f1e7';g.fillRect(0,0,W,H);g.fillStyle=col;for(let k=0;k<4;k++)g.fillRect(k*W/4,0,W/8,H);},{repeat:true,px:128}),stripes={};
PREFAB.pump=()=>{
  box(1.0,.14,.7,M.concrete,0,.07,0,{r:.02});box(.62,1.45,.42,M.ceramic,0,.86,0,{r:.04});box(.64,.3,.44,M.teal,0,.45,0,{r:.03});box(.7,.22,.48,M.teal,0,1.72,0,{r:.05});   // island, cabinet with a coloured band, a cap
  cardAt(.56,.16,cardMat(.56,.16,(g,W,H)=>{g.fillStyle='#1f6a6e';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold '+(H*.7)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('夕陽加油',W/2,H/2);}),0,1.72,.245);
  const scr=cardAt(.42,.34,cardMat(.42,.34,(g,W,H)=>{g.fillStyle='#10161a';g.fillRect(0,0,W,H);g.fillStyle='#ffd77a';g.font='bold '+(H*.3)+'px monospace';g.textAlign='right';g.fillText('$ 00.00',W-12,H*.36);g.fillText('L 00.00',W-12,H*.72);g.fillStyle='#8fd0c0';g.font=(H*.16)+'px '+FONT;g.textAlign='left';g.fillText('92 無鉛',10,H*.94);},{basic:true}),0,1.25,.215);
  [.5,.62,.74].forEach((y,k)=>box(.08,.06,.02,[M.coral,M.brass,M.steel][k],-.18,y+.25,.212));                               // three grade buttons
  box(.07,.3,.1,M.black,.36,1.0,.06,{r:.02});box(.05,.05,.22,M.black,.36,1.12,.16);                                           // the nozzle in its holster
  {const g=new THREE.TorusGeometry(.34,.022,6,12,Math.PI);g.rotateZ(Math.PI);const m=new THREE.Mesh(g,M.black);m.position.set(.36,.86,.1);m.rotation.y=Math.PI/2;add(m);}   // the hose hanging in a loop
  scr.userData={tip:'點一下：加油（要先把車停在旁邊）',act:()=>refuel()};interact.push(scr);
  return{solid:[[-.4,.4,-.28,.28]],boxes:[[-.3,.3,0,1.8,-.2,.2]]};
};
PREFAB.atm=()=>{                                                        // a cash machine: a teal cabinet with a lit screen, a keypad and a little roof
  box(.86,1.7,.56,M.teal,0,.85,0,{r:.03});box(.9,.1,.6,M.black,0,.05,0);box(1,.06,.86,M.steel,0,1.76,.12);
  const front=cardAt(.78,1.5,cardMat(.78,1.5,(g,W,H)=>{g.fillStyle='#1f7f8c';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold '+(W*.15)+'px '+FONT;g.textAlign='center';g.fillText('夕陽儲蓄機',W*.5,H*.1);
    g.fillStyle='#10141a';g.fillRect(W*.12,H*.15,W*.76,H*.3);g.fillStyle='#bfe9ff';g.fillRect(W*.15,H*.17,W*.7,H*.26);g.fillStyle='#14506a';g.font='bold '+(W*.1)+'px '+FONT;g.fillText('存錢・領錢',W*.5,H*.27);g.font=(W*.075)+'px '+FONT;g.fillText('每天利息 1%',W*.5,H*.37);
    g.fillStyle='#2a2c32';g.fillRect(W*.2,H*.5,W*.6,H*.22);for(let r=0;r<3;r++)for(let k=0;k<4;k++){g.fillStyle=k===3?(r===0?'#e94f37':r===1?'#f2c23d':'#59b85a'):'#d9dde2';g.fillRect(W*(.24+k*.135),H*(.52+r*.065),W*.1,H*.045);}
    g.fillStyle='#10141a';g.fillRect(W*.2,H*.78,W*.6,H*.035);g.fillStyle='#fff';g.font=(W*.07)+'px '+FONT;g.fillText('取鈔口',W*.5,H*.88);},{basic:true,px:320}),0,.9,.282);
  front.userData={get tip(){return bankTip();},act:()=>bankMenu()};interact.push(front);POWERED.push(front.material);
  return{solid:[[-.46,.46,-.3,.3]],boxes:[[-.43,.43,0,1.7,-.28,.28]]};
};
PREFAB.vending=()=>{
  box(1,1.9,.7,M.coral,0,.95,0,{r:.035});box(1.02,.1,.72,M.black,0,.05,0);
  const front=cardAt(.9,1.72,cardMat(.9,1.72,(g,W,H)=>{g.fillStyle='#c4553b';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold '+(W*.13)+'px '+FONT;g.textAlign='center';g.fillText('冰涼飲料',W*.38,H*.075);
    g.fillStyle='#dff3ff';g.fillRect(W*.05,H*.1,W*.66,H*.56);                                                                 // the lit window with four shelves of cans and bottles
    const cols=['#e94f37','#2f9fb0','#f2c23d','#7a4fd0','#59b85a','#f08a2e'];for(let r=0;r<4;r++){g.fillStyle='#9bb6c4';g.fillRect(W*.05,H*(.1+.14*(r+1))-4,W*.66,4);
      for(let k=0;k<5;k++){const x=W*(.08+k*.128),y=H*(.1+.14*r)+8,w=W*.09,h=H*.14-16;g.fillStyle=cols[(r*2+k)%6];g.fillRect(x,y+(r%2?h*.18:0),w,h*(r%2?.82:1));g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x,y+h*.42,w,h*.2);if(r%2){g.fillStyle='#ddd';g.fillRect(x+w*.3,y,w*.4,h*.2);}
        g.fillStyle='#fff';g.fillRect(x,H*(.1+.14*(r+1))-2,w,9);}}
    g.fillStyle='#2a2c32';g.fillRect(W*.76,H*.1,W*.19,H*.56);g.fillStyle='#ffd77a';g.font='bold '+(W*.09)+'px monospace';g.fillText('$20',W*.855,H*.17);g.fillStyle='#111';g.fillRect(W*.82,H*.24,W*.07,H*.012);     // coin slot, price, buttons
    for(let k=0;k<4;k++){g.fillStyle=k?'#888':'#59d07a';g.beginPath();g.arc(W*.855,H*(.32+k*.07),W*.035,0,7);g.fill();}
    g.fillStyle='#16181c';g.fillRect(W*.12,H*.76,W*.6,H*.12);g.fillStyle='#3a3d44';g.fillRect(W*.14,H*.775,W*.56,H*.09);g.fillStyle='#fff';g.font=(W*.07)+'px '+FONT;g.fillText('取物口',W*.42,H*.94);},{basic:true,px:384}),0,.98,.352);
  box(.94,.04,.06,M.black,0,1.86,.34);                                                                                        // a little hood over the window
  front.userData={tip:'點一下：買飲料（$20）',act:buyDrink};interact.push(front);POWERED.push(front.material);
  return{solid:[[-.52,.52,-.37,.37]],boxes:[[-.5,.5,0,1.9,-.35,.35]]};
};
// street-food stall with two stools. You eat facing -z (toward the stall). Click the counter to buy a snack.
// roofs over the pavement (a bus stop's shelter, a stall's awning): each leaves an invisible marker at its middle and the rectangle it covers, in its own frame, so we can tell whether a point is in its shade
const COVERS=[];function coverMark(x0,x1,z0,z1,what){const m=new THREE.Object3D();cur.add(m);COVERS.push({m,x0,x1,z0,z1,what});}
PREFAB.stall=o=>{const mk=o&&o.market,cafe=!!(o&&o.cafe);
  coverMark(-1.3,1.3,-1.2,.3,cafe?'咖啡攤的遮陽棚':mk?'夜市攤子的遮陽棚':'小吃攤的遮陽棚');
  box(2.2,.9,.7,cafe?M.walnut:mk?[M.teal,M.brass][mk-1]||M.coral:M.coral,0,.45,-.6,{r:.03});box(2.3,.05,.8,M.ceramic,0,.925,-.6);
  [-1.05,1.05].forEach(x=>cyl(.03,.03,2.3,M.steel,x,1.15,-.95,8));
  const sc=cafe?'#6b4a2f':mk?'#c4553b':'#1f6a6e',sm=stripes[sc]||(stripes[sc]=stripeMat(sc));
  const aw=box(2.6,.06,1.5,sm,0,2.3,-.45);aw.rotation.x=.12;box(2.6,.2,.03,sm,0,2.13,.3);                                    // a striped awning with a hanging front edge
  cardAt(1.5,.34,cardMat(1.5,.34,(g,W,H)=>{g.fillStyle='#fff7e6';g.fillRect(0,0,W,H);g.strokeStyle=sc;g.lineWidth=6;g.strokeRect(3,3,W-6,H-6);g.fillStyle=sc;g.font='bold '+(H*.66)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(cafe?'咖 啡 攤':['小 吃 攤','烤 玉 米','珍珠奶茶'][mk||0],W/2,H*.54);},{two:true}),0,2.52,.24);
  if(cafe){box(.5,.46,.36,M.steel,-.7,1.18,-.72,{r:.03});box(.3,.06,.2,M.black,-.7,.98,-.52);cyl(.05,.05,.3,M.brass,-.86,1.56,-.72,10);[0,1,2,3].forEach(k=>cyl(.04,.032,.08,M.ceramic,-.05+k*.13,.99,-.75,10));box(.4,.3,.02,M.black,.55,1.3,-.9);}   // an espresso machine with a brass pipe, a row of cups, a little menu board
  else{cyl(.2,.2,.14,M.steel,-.75,1.02,-.7,14);cyl(.22,.22,.03,M.steel,-.75,1.1,-.7,14);box(.5,.02,.36,M.walnut,.2,.96,-.72);[0,1,2].forEach(k=>cyl(.05,.05,.04,M.terracotta,.05+k*.15,.99,-.72,10));}   // a steaming pot and a board of snacks
  if(mk){for(let i=0;i<5;i++){const L=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),lanternMat);L.position.set(-1.1+i*.55,2.05,.28);L.scale.y=1.25;cur.add(L);}}   // a string of paper lanterns: lit when the night market is open
  if(!cafe)[-.5,0,.5].forEach((x,i)=>cyl(.12,.1,.1,[M.brass,M.ceramic,M.terracotta][i],x,1,-.6,14));
  const till=box(.3,.2,.25,M.black,.85,1.05,-.6,{r:.02});till.userData=cafe?{tip:'點一下：買咖啡（$12，體力全滿，90 秒內跑步不太累）',act:buyCoffee}:mk?{tip:mk===1?'點一下：夜市烤玉米（$12，開張時才賣）':'點一下：夜市珍珠奶茶（$18，開張時才賣）',act:()=>marketBuy(mk)}:{tip:'點一下：小吃攤（買點心／當老闆）',act:buySnack};interact.push(till);
  const seat=x=>{cyl(.17,.17,.05,M.walnut,x,.5,.25,16);cyl(.03,.04,.5,M.steel,x,.25,.25,8);
    return{type:'eat',ap:[x,.95],an:[x,.58,.25],yaw:Math.PI,pose:'eat',label:cafe?'在咖啡攤喝咖啡':mk?'在夜市吃東西':'在小吃攤吃東西',pub:true,market:!!mk,cafe};};
  return{solid:[[-1.15,1.15,-1,-.2],[-.7,-.3,.05,.45],[.3,.7,.05,.45]],boxes:[[-1.1,1.1,0,.95,-.95,-.25],[-1.3,1.3,2.25,2.35,-1.2,.3]],spots:[seat(-.5),seat(.5)]};
};
// bus stop: a sign, a little shelter and a bench. People wait in front of it (+z, toward the road).
PREFAB.busStop=o=>{
  coverMark(-1.3,1.3,-.7,.5,'公車亭');
  const card=(w,h,draw)=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const g=c.getContext('2d');draw(g,c.width,c.height);const t=new THREE.CanvasTexture(c);if('colorSpace' in t)t.colorSpace='srgb';else t.encoding=THREE.sRGBEncoding;
    return new THREE.MeshStandardMaterial({map:t,roughness:.6,side:THREE.DoubleSide,alphaTest:.5});},font='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const plate=(w,h,mat,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.dyn=true;m.castShadow=true;cur.add(m);};
  cyl(.04,.05,2.75,M.steel,-1.5,1.375,.3,8);                                                                                  // the stop sign on its own pole: a round bus plate and a small timetable
  plate(.56,.56,card(1,1,(g,W,H)=>{g.fillStyle='#1f6a6e';g.beginPath();g.arc(W/2,H/2,W/2-4,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=8;g.stroke();g.fillStyle='#fff';g.fillRect(70,84,116,74);g.fillStyle='#1f6a6e';g.fillRect(82,96,40,28);g.fillRect(134,96,40,28);g.fillStyle='#fff';g.beginPath();g.arc(98,166,13,0,7);g.arc(158,166,13,0,7);g.fill();g.font='bold 34px '+font;g.textAlign='center';g.fillText('公車',W/2,66);}),-1.5,2.45,.3);
  plate(.3,.42,card(.3,.42,(g,W,H)=>{g.fillStyle='#f4efe6';g.fillRect(0,0,W,H);g.fillStyle='#1f6a6e';g.fillRect(0,0,W,54);g.fillStyle='#fff';g.font='bold 36px '+font;g.textAlign='center';g.fillText('時刻表',W/2,40);g.fillStyle='#333';g.font='26px '+font;for(let k=0;k<8;k++)g.fillText((7+k*2)+':'+(k%2?'30':'00')+'　'+(8+k*2)+':'+(k%2?'00':'30'),W/2,96+k*33);}),-1.5,1.55,.3);
  [-1.2,1.2].forEach(x=>{cyl(.04,.04,2.3,M.steel,x,1.15,-.5,8);cyl(.04,.04,2.3,M.steel,x,1.15,.2,8);box(.03,1.5,.66,M.glass,x,1.3,-.15,{shadow:false});});   // four posts and glass ends
  box(2.6,.07,1.25,M.teal,0,2.33,-.1,{r:.02});box(2.66,.05,.05,M.steel,0,2.28,.52);box(2.66,.05,.05,M.steel,0,2.28,-.72);box(2.36,1.5,.03,M.glass,0,1.3,-.52,{shadow:false});
  plate(.9,1.3,card(.9,1.3,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2b2456');gr.addColorStop(.6,'#d9623f');gr.addColorStop(1,'#f2c23d');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#ffe9b8';g.beginPath();g.arc(W/2,H*.58,46,0,7);g.fill();
    g.fillStyle='#fff';g.textAlign='center';g.font='bold 46px '+font;g.fillText('夕陽夜市',W/2,70);g.font='28px '+font;g.fillText('每週五、六晚上',W/2,H-64);g.fillText('海邊見！',W/2,H-26);}),.62,1.3,-.5);                                   // a poster for the night market behind the bench
  box(1.6,.06,.4,M.walnut,-.3,.45,-.28,{r:.02});[-1.0,.4].forEach(x=>box(.06,.45,.36,M.steel,x,.225,-.28));
  return{solid:[[-1.05,1.05,-.6,-.1],[-1.6,-1.4,.2,.4]],boxes:[[-.95,.95,0,.5,-.5,-.1],[-1.3,1.3,2.28,2.36,-.7,.5]],
    spots:[...(o.dir===3?[]:[{type:'exit',ap:[0,.55],yaw:0,pose:'idle',hide:true,shared:true,bus:o.dir,label:'搭公車'}]),
      {type:'shelter',ap:[.85,.36],yaw:0,pose:'idle',label:'在公車亭躲雨'},
      {type:'shelter',ap:[-.75,.36],an:[-.75,.585,-.24],yaw:0,pose:'sit',label:'坐在公車亭的長椅上'},{type:'shelter',ap:[.1,.36],an:[.1,.585,-.24],yaw:0,pose:'sit',label:'坐在公車亭的長椅上'}]};   // under the roof when it rains: two seats on the bench and one place to stand
};
// a big building you only see from outside: a box with rows of windows that light up at night
const blockMats=[];
PREFAB.block=o=>{
  const c=cv(128,256),g=c.getContext('2d'),e=cv(128,256),ge=e.getContext('2d');
  g.fillStyle='#'+o.col.toString(16).padStart(6,'0');g.fillRect(0,0,128,256);ge.fillStyle='#000';ge.fillRect(0,0,128,256);
  for(let y=14;y<240;y+=30)for(let x=10;x<118;x+=22){g.fillStyle='#2a3340';g.fillRect(x,y,14,18);if(Math.random()<.55){ge.fillStyle=Math.random()<.25?'#9fe0ff':'#ffd98a';ge.fillRect(x,y,14,18);}}
  const map=tex(c,true,1),em=tex(e,true,1);map.repeat.set(1/4,1/8);em.repeat.set(1/4,1/8);                     // one copy of the picture covers 4 m by 8 m of wall
  const mat=new THREE.MeshStandardMaterial({map,emissiveMap:em,emissive:0xffffff,emissiveIntensity:0,roughness:.85});blockMats.push(mat);
  box(o.w,o.h,o.d,mat,0,o.h/2,0);box(o.w+.3,.25,o.d+.3,M.steel,0,o.h+.12,0);
  return{solid:[[-o.w/2,o.w/2,-o.d/2,o.d/2]],boxes:[[-o.w/2,o.w/2,0,o.h,-o.d/2,o.d/2]]};
};
// --- 夕陽小學, the primary school at the top of the side street (east side, door facing the road). On school days the street's children walk here
//     instead of taking the bus, go in at the gate (the 'exit' spot below, children only: 51-minds freeAct) and come out again in the afternoon ---
const SCHOOL={x:62.3,z:69,gx:62.3-3.5-1.1,gz:69};
PREFAB.school=o=>{const wall=new THREE.MeshStandardMaterial({color:o.col,roughness:.85}),trim=new THREE.MeshStandardMaterial({color:0x8a3b2e,roughness:.7}),fx=-o.w/2-.012,R=-Math.PI/2;
  box(o.w,o.h,o.d,wall,0,o.h/2,0);box(o.w+.3,.25,o.d+.3,trim,0,o.h+.12,0);box(o.w+.06,.16,o.d+.06,trim,0,3.2,0);      // walls, roof edge, a band between the two floors
  const win=cardMat(1,1,(g,W,H)=>{g.fillStyle='#e8e2d2';g.fillRect(0,0,W,H);g.fillStyle='#6f93ab';g.fillRect(W*.08,H*.08,W*.84,H*.84);g.fillStyle='#e8e2d2';g.fillRect(W*.47,0,W*.06,H);g.fillRect(0,H*.5,W,H*.05);
    g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(W*.12,H*.4);g.lineTo(W*.4,H*.12);g.lineTo(W*.44,H*.12);g.lineTo(W*.16,H*.44);g.fill();},{px:64});
  for(const y of[1.75,4.75])for(const z of[-3.4,-2,2,3.4])cardAt(1.05,1.15,win,fx,y,z,R);
  const door=cardAt(1.9,2.15,cardMat(1.9,2.15,(g,W,H)=>{g.fillStyle='#3a3f46';g.fillRect(0,0,W,H);g.fillStyle='#9cc3d6';g.fillRect(W*.07,H*.06,W*.4,H*.9);g.fillRect(W*.53,H*.06,W*.4,H*.9);
    g.fillStyle='#d8d8d8';g.fillRect(W*.4,H*.5,W*.05,H*.08);g.fillRect(W*.55,H*.5,W*.05,H*.08);}),fx,1.08,0,R);                                   // a pair of glass doors
  door.userData={tip:'點一下：看夕陽小學門口的公告',act:()=>schoolInfo()};interact.push(door);
  cardAt(2.8,.62,cardMat(2.8,.62,(g,W,H)=>{g.fillStyle='#1f4f3a';g.fillRect(0,0,W,H);g.fillStyle='#fff7e0';g.font='bold '+(H*.62)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('夕陽小學',W/2,H*.54);},{px:384}),fx-.005,2.68,0,R);
  cardAt(.8,.8,cardMat(.8,.8,(g,W,H)=>{g.fillStyle='#fff';g.beginPath();g.arc(W/2,H/2,W*.46,0,7);g.fill();g.strokeStyle='#2a2a2a';g.lineWidth=W*.05;g.stroke();
    g.lineWidth=W*.04;g.beginPath();g.moveTo(W/2,H/2);g.lineTo(W/2,H*.2);g.moveTo(W/2,H/2);g.lineTo(W*.7,H*.56);g.stroke();},{px:128}),fx,5.75,0,R);   // a clock over the door
  box(1,.08,2.6,trim,-o.w/2-.5,2.34,0);box(.9,.12,2.8,M.concrete,-o.w/2-.45,.06,0);                                                               // a canopy and a step
  return{solid:[[-o.w/2-.2,o.w/2,-o.d/2,o.d/2]],boxes:[[-o.w/2,o.w/2,0,o.h+.25,-o.d/2,o.d/2]],   // the top of the box is the roof you can climb onto (the lost balls up there rest on it)

    spots:[{type:'exit',ap:[-o.w/2-1.1,0],yaw:Math.PI/2,pose:'idle',hide:true,shared:true,kidOnly:true,pref:1,label:'走進學校上課'}]};};
// --- 夕陽診所, the town clinic on the grass north of the main road, east of the junction: a two-storey building with its glass doors facing the road,
//     a green board with its name and a green plus over the door (lit at night). You cannot go in yet; the doors tell you the opening hours ---
PREFAB.clinic=o=>{CLINIC.x=o.x;CLINIC.z=o.z;CLINIC.door=[o.x,o.z+o.d/2+1.1];const wall=new THREE.MeshStandardMaterial({color:o.col,roughness:.8}),trim=new THREE.MeshStandardMaterial({color:0x3c8f6a,roughness:.6}),fz=o.d/2+.012;
  box(o.w,o.h,o.d,wall,0,o.h/2,0);box(o.w+.3,.25,o.d+.3,trim,0,o.h+.12,0);box(o.w+.06,.14,o.d+.06,trim,0,3.1,0);     // walls, a green roof edge and a band between the floors
  const win=cardMat(1,1,(g,W,H)=>{g.fillStyle='#f0f2ee';g.fillRect(0,0,W,H);g.fillStyle='#8fb4c6';g.fillRect(W*.08,H*.08,W*.84,H*.84);g.fillStyle='#f0f2ee';g.fillRect(W*.47,0,W*.06,H);
    g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.moveTo(W*.12,H*.4);g.lineTo(W*.4,H*.12);g.lineTo(W*.44,H*.12);g.lineTo(W*.16,H*.44);g.fill();},{px:64});
  for(const x of[-3,-1.7,1.7,3])cardAt(1.05,1.1,win,x,1.7,fz,0);for(const x of[-3,-1.7,0,1.7,3])cardAt(1.05,1.1,win,x,4.6,fz,0);
  const door=cardAt(1.9,2.15,cardMat(1.9,2.15,(g,W,H)=>{g.fillStyle='#4a5560';g.fillRect(0,0,W,H);g.fillStyle='#b8dbe6';g.fillRect(W*.06,H*.05,W*.42,H*.92);g.fillRect(W*.52,H*.05,W*.42,H*.92);
    g.fillStyle='#3c8f6a';g.font='bold '+(H*.07)+'px '+FONT;g.textAlign='center';g.fillText('自動門',W/2,H*.45);}),0,1.08,fz,0);
  door.userData={tip:'點一下：夕陽診所（看診時間；累了可以給醫生看）',act:()=>clinicInfo()};interact.push(door);
  cardAt(3.2,.62,cardMat(3.2,.62,(g,W,H)=>{g.fillStyle='#2f7d5a';g.fillRect(0,0,W,H);g.fillStyle='#fffdf4';g.font='bold '+(H*.6)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('夕陽診所',W/2,H*.54);},{px:384}),0,2.75,fz+.005,0);
  const plus=new THREE.MeshStandardMaterial({color:0x2fbf71,emissive:0x2fbf71,emissiveIntensity:.15,roughness:.5});CLINIC.plus=plus;   // a green plus: a clinic, not any particular organisation
  box(.8,.24,.08,plus,o.w/2-.9,4.6,o.d/2+.06);box(.24,.8,.08,plus,o.w/2-.9,4.6,o.d/2+.06);
  box(2.8,.08,1,trim,0,2.36,o.d/2+.5);box(3,.12,.9,M.concrete,0,.06,o.d/2+.45);                                                                  // a canopy and a step
  return{solid:[[-o.w/2,o.w/2,-o.d/2,o.d/2+.2]],boxes:[[-o.w/2,o.w/2,0,o.h+.25,-o.d/2,o.d/2]],
    spots:[{type:'clinic',ap:[0,o.d/2+1.1],yaw:Math.PI,pose:'idle',hide:true,shared:true,label:'在夕陽診所看醫生'}]};};   // walk up to the doors and go in (out of sight while the doctor sees them)
const CLINIC={plus:null,x:null,z:null,door:null,out:[]};   // out: people taken in by the ambulance, waiting to walk out again (game seconds left)
// an apartment building (you cannot go in yet): the same lit-window walls as a block, with balconies, a front door under a canopy and a sign on the +x face
const APT_WASH=[];   // the apartment washing line: taken in while it rains
PREFAB.apartment=o=>{const c=cv(128,256),g=c.getContext('2d'),e=cv(128,256),ge=e.getContext('2d'),px=256/7;   // its own wall picture: 4 m wide by 7 m (two 3.5 m floors) tall, three tall windows per floor
  g.fillStyle='#'+o.col.toString(16).padStart(6,'0');g.fillRect(0,0,128,256);ge.fillStyle='#000';ge.fillRect(0,0,128,256);
  for(const f of[0,1])for(const x of[10,52,94]){const y0=256-(f*3.5+2.6)*px,hh=1.6*px;g.fillStyle='#55606c';g.fillRect(x-2,y0-2,28,hh+4);g.fillStyle='#2a3340';g.fillRect(x,y0,24,hh);
    if(Math.random()<.6){ge.fillStyle=Math.random()<.25?'#9fe0ff':'#ffd98a';ge.fillRect(x,y0,24,hh);}}
  const map=tex(c,true,1),em=tex(e,true,1);map.repeat.set(1/4,1/7);em.repeat.set(1/4,1/7);
  const mat=new THREE.MeshStandardMaterial({map,emissiveMap:em,emissive:0xffffff,emissiveIntensity:0,roughness:.85});blockMats.push(mat);
  box(o.w,o.h,o.d,mat,0,o.h/2,0);box(o.w+.3,.25,o.d+.3,M.steel,0,o.h+.12,0);
  const r={solid:[[-o.w/2,o.w/2,-o.d/2,o.d/2]],boxes:[[-o.w/2,o.w/2,0,o.h,-o.d/2,o.d/2]]},fx=o.w/2,fl=o.h/o.floors,rail=new THREE.MeshStandardMaterial({color:0xdfe6ea,roughness:.2,metalness:.1,transparent:true,opacity:.45,depthWrite:false});
  for(let f=1;f<o.floors;f++)for(const z of o.cols){const y=f*fl;
    box(.95,.14,2.3,M.concrete,fx+.47,y,z);box(.05,.95,2.3,rail,fx+.92,y+.55,z,{shadow:false});box(.07,.06,2.36,M.steel,fx+.92,y+1.04,z);   // a slab, a frosted glass front and a handrail
    [-1.15,1.15].forEach(dz=>box(.95,.06,.05,M.steel,fx+.47,y+1.04,z+dz));
    r.boxes.push([fx,fx+.95,y-.07,y+.07,z-1.15,z+1.15],[fx+.89,fx+.95,y,y+1.07,z-1.15,z+1.15]);   // balls land on the slab and bounce off the glass front
    if((f+z)%2===0){cyl(.14,.11,.26,M.terracotta,fx+.3,y+.2,z+.8,10);const b=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),M.leaf);b.position.set(fx+.3,y+.5,z+.8);add(b);}}   // a pot plant on every other balcony
  box(.08,2.2,1.4,M.walnut,fx+.04,1.1,0);box(.1,.06,1.5,M.brass,fx+.1,1.1,.45);box(1.3,.1,2.2,M.steel,fx+.65,2.55,0);                          // the front door, its handle and a canopy over it
  {const c=cv(256,64),g=c.getContext('2d');g.fillStyle='#1c4a50';g.fillRect(0,0,256,64);g.fillStyle='#ffe2b0';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText(o.sign||'夕陽公寓',128,45);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:0x332211}));m.position.set(fx+.03,3.05,0);m.rotation.y=Math.PI/2;add(m);}
  {const y=o.h/o.floors*2,z=o.cols[0],lg=new THREE.Group();lg.userData.dyn=true;add(lg);APT_WASH.push(lg);const prevC=cur;cur=lg;box(.02,.02,2.3,M.steel,fx+.75,y+1.75,z);   // washing hung out on a line above the top-floor balcony
    lg.userData.cloth=[];[[0xf2efe8,-.72,.66],[0x6fa8dc,-.12,.8],[0xe06a5a,.45,.6],[0xf2d27a,.88,.5]].forEach((q,i)=>{const pv=new THREE.Group();pv.position.set(fx+.75,y+1.75,z+q[1]);pv.userData.ph=i*1.7;lg.add(pv);lg.userData.cloth.push(pv);   // each piece hangs from a pivot on the line so the wind can swing it
      const m=new THREE.Mesh(new THREE.PlaneGeometry(.5,q[2]),new THREE.MeshStandardMaterial({color:q[0],roughness:.9,side:THREE.DoubleSide}));m.position.set(0,-q[2]/2,0);m.rotation.y=Math.PI/2;m.castShadow=true;pv.add(m);});cur=prevC;}
  box(.7,.24,2,M.concrete,fx+.35,.12,0);r.solid.push([fx,fx+.7,-1,1]);   // a wide concrete front step to sit on
  r.spots=[{type:'bench',ap:[fx+1.15,-.45],an:[fx+.42,.26,-.45],yaw:Math.PI/2,pose:'sit',label:'坐在公寓門口的台階上'},{type:'bench',ap:[fx+1.15,.5],an:[fx+.42,.26,.5],yaw:Math.PI/2,pose:'sit',label:'坐在公寓門口的台階上'}];
  return r;};
// basketball hoop. The board faces +z. Get a ball down through the ring to score.
const hoops=[];
PREFAB.hoop=()=>{
  cyl(.07,.09,2.9,M.steel,0,1.45,-.35,10);box(.08,.08,.5,M.steel,0,2.85,-.12);
  box(1.3,.9,.05,M.trim,0,3.0,.1);box(.5,.36,.055,M.coral,0,2.82,.1);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.26,.02,8,24),M.coral);ring.rotation.x=Math.PI/2;ring.position.set(0,2.62,.42);ring.castShadow=true;cur.add(ring);
  return{solid:[[-.15,.15,-.5,-.2]],boxes:[[-.65,.65,2.55,3.45,.07,.13],[-.1,.1,0,2.9,-.45,-.25]],marks:[{kind:'hoop',x:0,z:.42,y:2.62}]};
};
// a head as one skin: rings from chin to crown, each with its own half-width, how far the face comes forward and how far the back of the skull goes
const HEAD_RINGS=[[-.024,0,.012,-.012],[-.02,.028,.045,.02],[-.008,.05,.07,.045],[.012,.064,.084,.06],[.04,.074,.09,.085],[.07,.083,.093,.1],[.1,.092,.097,.106],[.13,.093,.096,.106],[.16,.086,.088,.098],[.188,.068,.068,.08],[.206,.042,.04,.05],[.216,0,-.005,.005]],headGeos={};
function headGeo(jaw){if(headGeos[jaw])return headGeos[jaw];const seg=20,pos=[],idx=[],R=HEAD_RINGS;
  R.forEach((r,i)=>{const w=r[1]*(i<5?jaw:1);for(let s=0;s<=seg;s++){const a=Math.PI+s/seg*Math.PI*2,cs=Math.cos(a);pos.push(w*Math.sin(a),r[0],w?(cs>0?r[2]:r[3])*cs:r[2]);}});
  for(let i=0;i<R.length-1;i++)for(let s=0;s<seg;s++){const a=i*(seg+1)+s,b=a+seg+1;idx.push(a,a+1,b,b,a+1,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const nm=g.attributes.normal;for(let i=0;i<R.length;i++){const a=i*(seg+1),b=a+seg,x=(nm.getX(a)+nm.getX(b))/2,y=(nm.getY(a)+nm.getY(b))/2,z=(nm.getZ(a)+nm.getZ(b))/2,l=Math.hypot(x,y,z)||1;nm.setXYZ(a,x/l,y/l,z/l);nm.setXYZ(b,x/l,y/l,z/l);}   // no crease where the ring closes at the back
  return headGeos[jaw]=g;}
