/* ---------- cars ---------- */
// Cars drive along the road, one lane each way. Drivers are careful: they slow down and stop for anyone on the road ahead,
// and they stop at the zebra crossing when someone is waiting there. If you stand in the way they wait, then honk.
const ST=WORLD.street,ZEBRA=[1.9-3.3,1.9+3.3],CAR_SPEED=7;
const onRoad=z=>z>ST.z0&&z<ST.z1;
const cars=[];
// A wheel: a tyre lying on its side so its axle runs across the car, with a pale hub and a bar across it so you can see it turn.
// It sits in a little holder (w.hold) so front wheels can also turn left and right for steering.
// Spinning must go around the axle (the tyre's own middle line), which is its local y, not z. Turning z made the wheels tumble.
const hubMat=new THREE.MeshStandardMaterial({color:0xc9c9cf,roughness:.35,metalness:.8});
// fuse(): everything in a temporary group that shares a material becomes ONE mesh. A car made of forty little parts then costs only a handful of draw calls.
function fuse(tmp,into){const by=new Map();
  for(const m of tmp.children.slice()){if(!m.isMesh)continue;m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(q);m.geometry.dispose();}
  by.forEach((list,mat)=>{let n=0;list.forEach(q=>n+=q.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3);let at=0;
    list.forEach(q=>{P.set(q.attributes.position.array,at*3);N.set(q.attributes.normal.array,at*3);at+=q.attributes.position.count;q.dispose();});
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));
    const me=new THREE.Mesh(geo,mat);me.castShadow=!mat.isMeshBasicMaterial;me.receiveShadow=true;into.add(me);});}
const carTrim=new THREE.MeshStandardMaterial({color:0x1b1c20,roughness:.75}),carChrome=new THREE.MeshStandardMaterial({color:0xd4d7dc,roughness:.22,metalness:.9}),carPlate=new THREE.MeshStandardMaterial({color:0xf2f0e6,roughness:.6});
function wheel(r,wide,x,z){
  const hold=new THREE.Group();hold.position.set(x,r,z);cur.add(hold);
  const w=new THREE.Group();w.rotation.x=Math.PI/2;hold.add(w);const tmp=new THREE.Group(),put=(geo,mat,y)=>{const m=new THREE.Mesh(geo,mat);m.position.y=y||0;tmp.add(m);return m;};
  if(wide<.08){const ty=new THREE.TorusGeometry(r-.022,.022,6,26);ty.rotateX(Math.PI/2);put(ty,carTyre);const rm=new THREE.TorusGeometry(r-.05,.008,4,26);rm.rotateX(Math.PI/2);put(rm,hubMat);   // a bicycle wheel: thin tyre, rim, wire spokes
    for(let k=0;k<8;k++){const sp=put(new THREE.BoxGeometry((r-.05)*2,.004,.004),hubMat);sp.rotation.y=k*Math.PI/8;}put(new THREE.CylinderGeometry(.025,.025,.07,8),hubMat);fuse(tmp,w);w.hold=hold;w.r=r;return w;}
  const pr=[[r*.62,-wide/2],[r*.9,-wide/2],[r,-wide*.32],[r,wide*.32],[r*.9,wide/2],[r*.62,wide/2]].map(q=>new THREE.Vector2(q[0],q[1]));
  put(new THREE.LatheGeometry(pr,20),carTyre);                                                    // a tyre with rounded shoulders
  put(new THREE.CylinderGeometry(r*.64,r*.64,wide*.86,18),hubMat);                              // the alloy rim
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5,sp=put(new THREE.BoxGeometry(r*.34,wide*.9,r*.2),carTyre);sp.position.set(Math.cos(a)*r*.4,0,Math.sin(a)*r*.4);sp.rotation.y=-a;}   // five dark gaps between the spokes
  put(new THREE.CylinderGeometry(r*.16,r*.16,wide*.94,10),carChrome);
  fuse(tmp,w);w.hold=hold;w.r=r;return w;
}
function spinWheels(c,v,dt,steer){for(const w of c.wheels){w.rotation.y-=v*dt/w.r;if(w.front)w.hold.rotation.y+=((steer||0)*.45-w.hold.rotation.y)*Math.min(1,dt*10);}}
const carGlass=new THREE.MeshStandardMaterial({color:0x1a2230,roughness:.15,metalness:.6}),carWin=new THREE.MeshStandardMaterial({color:0x18222c,roughness:.06,metalness:.25,transparent:true,opacity:.6}),carSeat=new THREE.MeshStandardMaterial({color:0x34312f,roughness:.9}),
  drvSkin=[0xe8b996,0xc9966e,0xd2a27c].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.85})),drvTop=[0x2f6f8a,0xc4553b,0x4a6b3a,0x7a4fd0,0xd9a441,0x3a3f4a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.85})),drvHairs=[0x2a1c14,0x15110f,0x6a4a2c,0x8d8d90].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9})),drvEyeW=new THREE.MeshStandardMaterial({color:0xf2efe8,roughness:.5}),drvHair=new THREE.MeshStandardMaterial({color:0x2a1c14,roughness:.9});let drvN=0,carTyre=new THREE.MeshStandardMaterial({color:0x111114,roughness:.9});
// Four body styles share one recipe. Each is described by where its cabin starts and ends and how tall it is.
const CAR_KIND={sedan:{f0:1.0,f1:.36,r1:-.98,r0:-1.56,roof:1.4},hatch:{f0:1.0,f1:.4,r1:-1.5,r0:-1.9,roof:1.42},pickup:{f0:1.0,f1:.4,r1:-.36,r0:-.5,roof:1.44,bed:true},van:{f0:1.72,f1:1.34,r1:-1.9,r0:-1.98,roof:1.86,van:true},sport:{f0:.82,f1:.2,r1:-.82,r0:-1.66,roof:1.35,wing:true}};   // sport: low roof, cabin set back, a long sloping tail and a wing
// a number plate pair (front and back) as one small mesh with its own little picture: two letters and four digits, different on every car
const wipeGeo=new THREE.BoxGeometry(.014,.46,.022),wipeM=new THREE.Matrix4(),wipeV=new THREE.Vector3();let plateN=0;
function plateMesh(xf,yf,xr,yr,w,h){const c=document.createElement('canvas');c.width=128;c.height=32;const q=c.getContext('2d'),n=plateN++,A='ABCDEFGHJKLMNPRSTUVWXYZ',r=k=>Math.abs(Math.sin(n*12.9898+k*78.233)*43758.5453)%1;
  const txt=A[Math.floor(r(1)*23)]+A[Math.floor(r(2)*23)]+'-'+String(Math.floor(r(3)*9000)+1000);
  q.fillStyle='#f4f2e8';q.fillRect(0,0,128,32);q.strokeStyle='#1c1c20';q.lineWidth=2;q.strokeRect(2,2,124,28);q.fillStyle='#16161a';q.font='bold 23px monospace';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,64,17);
  const t=new THREE.CanvasTexture(c);if('colorSpace' in t)t.colorSpace='srgb';else t.encoding=THREE.sRGBEncoding;const g=new THREE.BufferGeometry(),hw=w/2,hh=h/2;
  g.setAttribute('position',new THREE.Float32BufferAttribute([xf,yf-hh,hw, xf,yf-hh,-hw, xf,yf+hh,-hw, xf,yf+hh,hw,  xr,yr-hh,-hw, xr,yr-hh,hw, xr,yr+hh,hw, xr,yr+hh,-hw],3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute([1,0,0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.5}));m.userData.plate=txt;return m;}
// wipers: they sweep while it rains, on any car that is being driven
function carWipe(c,on){if(!c.wip)return;const go=on&&rain>.15;if(!go){if(c.wip[0].hold.visible)for(const w of c.wip)w.hold.visible=false;return;}
  const k=(1-Math.cos(performance.now()/1000*(rain>.6?5.2:3.4)))/2,a=1.5-k*1.75;for(const w of c.wip){w.hold.visible=true;w.arm.rotation.x=a;}}
function carMesh(col,kind){                                              // a car facing +x, built around its own middle
  const K=CAR_KIND[kind]||CAR_KIND.sedan,belt=K.van?.98:.93,sx=K.f1-.68;   // sx: where the front seats are
  const g=new THREE.Group();scene.add(g);const tmp=new THREE.Group();cur=tmp;
  const paint=new THREE.MeshStandardMaterial({color:col,roughness:.35,metalness:.4});
  const ext=(sh,depth,bv,mat)=>{const geo=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.8,bevelSegments:2,curveSegments:8});geo.translate(0,0,-depth/2);const m=new THREE.Mesh(geo,mat);tmp.add(m);return m;};
  // the lower body: its side outline (bonnet, boot, rounded nose and tail, two wheel arches) pushed across the width of the car
  const b=new THREE.Shape();b.moveTo(-2.0,.36);b.lineTo(-1.81,.36);b.absarc(-1.35,.36,.46,Math.PI,0,true);b.lineTo(.89,.36);b.absarc(1.35,.36,.46,Math.PI,0,true);b.lineTo(1.96,.36);
  b.quadraticCurveTo(2.04,.38,2.04,.5);
  if(K.van){b.lineTo(2.03,.8);b.quadraticCurveTo(2.02,.95,1.88,.97);b.lineTo(K.f0-.05,belt);}else{b.lineTo(2.02,.72);b.quadraticCurveTo(2.0,.82,1.84,.84);b.lineTo(K.f0-.05,belt);}
  b.lineTo(-1.5,belt+.02);b.lineTo(-1.92,belt-.01);b.quadraticCurveTo(-2.04,belt-.03,-2.04,.78);b.lineTo(-2.04,.5);b.quadraticCurveTo(-2.04,.38,-2.0,.36);
  ext(b,1.6,.09,paint);
  // the cabin: glass all round, with a painted roof and pillars on top of it
  const c=new THREE.Shape();c.moveTo(K.f0,belt-.03);c.lineTo(K.f1,K.roof);c.lineTo(K.r1,K.roof);c.lineTo(K.r0,belt-.01);c.lineTo(K.f0,belt-.03);const win=ext(c,1.42,.04,carWin);tmp.remove(win);win.renderOrder=2;g.add(win);   // see-through, so it is drawn after what is inside
  // inside: seats with headrests, a dashboard and a steering wheel on the left
  for(const z of[-.36,.36]){box(.13,.5,.44,carSeat,sx,1.03,z,{r:.04,rz:-.12});box(.1,.14,.24,carSeat,sx-.04,1.32,z,{r:.03});}
  for(let bx=sx-.8;bx>K.r1+.1;bx-=.85)box(.13,.46,1.2,carSeat,bx,1.0,0,{r:.04,rz:-.15});                 // as many rows of back seats as fit
  box(.5,.08,1.36,carTrim,sx+1.04,belt,0,{r:.03});
  for(const z of[-.71,.71])box(K.f1-K.r1+.55,belt-.4,.03,carTrim,(K.f1+K.r1)/2+.18,(belt+.4)/2,z);box(K.f1-K.r1+.55,.03,1.42,carTrim,(K.f1+K.r1)/2+.18,.4,0);   // door linings and a floor, so the cabin has an inside when you look around from the driver's seat
  {const sw=new THREE.Mesh(new THREE.TorusGeometry(.15,.018,6,14),carTrim);sw.position.set(sx+.74,1.02,-.36);sw.rotation.y=Math.PI/2;sw.rotation.order='YXZ';sw.rotation.x=-.35;tmp.add(sw);}
  box(K.f1-K.r1+.08,.06,1.52,paint,(K.f1+K.r1)/2,K.roof+.035,0,{r:.025});
  const pil=(x0,y0,x1,y1,z)=>box(Math.hypot(x1-x0,y1-y0)+.04,.075,.06,paint,(x0+x1)/2,(y0+y1)/2,z,{rz:Math.atan2(y1-y0,x1-x0)});
  for(const z of[-.755,.755]){pil(K.f0,belt,K.f1,K.roof,z);pil(K.r0,belt,K.r1,K.roof,z);for(let px=sx+.04;px>K.r1+.5;px-=.95)box(.08,K.roof-belt,.05,paint,px,(K.roof+belt)/2,z);
    box(.11,.085,.17,paint,K.f0-.14,belt+.09,z*1.27,{r:.03});                                           // door mirror
    [K.f0-.07,sx+.04,Math.max(K.r0+.34,sx-.95)].forEach(x=>box(.014,.5,.012,carTrim,x,.66,z*1.181));    // the gaps round the doors
    [sx+.52,sx-.68].forEach(x=>{if(x>K.r0+.2)box(.15,.03,.02,carChrome,x,.84,z*1.183);});               // door handles
    if(K.bed){box(1.52,.13,.07,paint,-1.27,belt+.07,z*1.1,{r:.02});}}
  if(K.wing){box(.34,.035,1.56,paint,-1.9,belt+.3,0,{r:.012});for(const z of[-.6,.6])box(.06,.26,.05,carTrim,-1.9,belt+.16,z);box(.5,.02,.3,carTrim,1.3,belt-.005,0);}   // a sports car: a wing on two posts, and a dark air scoop on the bonnet
  if(K.bed){box(1.46,.02,1.5,carTrim,-1.27,belt+.03,0);box(.07,.13,1.74,paint,-2.0,belt+.07,0,{r:.02});}    // a pickup's load bed: dark floor, low sides and a tailgate
  box(3.7,.22,1.5,carTrim,0,.3,0);                                                                    // the dark underside you glimpse through the arches
  box(.1,.15,1.72,carTrim,2.09,.42,0,{r:.04});box(.1,.15,1.72,carTrim,-2.09,.42,0,{r:.04});           // bumper strips
  box(.05,.15,.86,carTrim,2.115,.63,0,{r:.02});for(let k=0;k<3;k++)box(.012,.016,.8,carChrome,2.142,.59+k*.04,0);   // grille and its bright bars
  box(.02,.11,.44,carPlate,2.142,.47,0);box(.02,.11,.44,carPlate,-2.142,.56,0);
  const ex=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.14,8),carChrome);ex.rotation.z=Math.PI/2;ex.position.set(-2.1,.3,-.55);tmp.add(ex);
  const headMat=new THREE.MeshBasicMaterial({color:0x222222}),tailMat=new THREE.MeshBasicMaterial({color:0x330000});
  [-.62,.62].forEach(z=>{box(.09,.13,.36,headMat,2.07,.74,z,{r:.04});box(.07,.12,.42,tailMat,-2.105,.8,z,{r:.03});});
  const revMat=new THREE.MeshBasicMaterial({color:0x2a2a2a});[-.3,.3].forEach(z=>box(.07,.1,.14,revMat,-2.1,.8,z,{r:.02}));   // white reversing lamps beside the tail lamps
  const blL=new THREE.MeshBasicMaterial({color:0x4a2c06}),blR=new THREE.MeshBasicMaterial({color:0x4a2c06});                 // turn signals: an amber lamp at each corner, the left pair and the right pair each with a material of their own
  [[-1,blL],[1,blR]].forEach(q=>{box(.07,.1,.09,q[1],2.055,.74,q[0]*.845,{r:.03});box(.06,.1,.08,q[1],-2.1,.8,q[0]*.875,{r:.025});});
  cur=g;fuse(tmp,g);
  // the driver: head, shoulders and two arms on the wheel. Hidden until someone is actually driving.
  const rider=new THREE.Group();g.add(rider);{const t2=new THREE.Group();cur=t2;const k=drvN++,sk=drvSkin[k%3],tp=drvTop[k%6];
    box(.22,.42,.4,tp,sx+.15,1.02,-.36,{r:.07});
    {const hx=sx+.19,hy=1.185,hz=-.36,hm=drvHairs[k%4],put=(geo,mat,lx,ly,lz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(hx+lz,hy+ly,hz-lx);m.rotation.y=Math.PI/2;t2.add(m);return m;};   // a proper head facing forwards: lx,ly,lz are in the head's own space (z out of the face)
      put(headGeo(1).clone(),sk,0,0,0);put(new THREE.CylinderGeometry(.04,.046,.1,8),sk,0,-.04,-.005);put(new THREE.SphereGeometry(.013,6,5),sk,0,.086,.1).scale.set(1,1.5,1);
      [-1,1].forEach(q=>{put(new THREE.SphereGeometry(.011,6,5),drvEyeW,q*.035,.113,.0855).scale.set(1.3,.72,.7);put(new THREE.SphereGeometry(.0065,6,5),carTrim,q*.035,.113,.093).scale.set(1,1,.5);});
      const cap=put(new THREE.SphereGeometry(.108,12,8,0,Math.PI*2,0,k%3===2?1.22:1.38),hm,0,.112,-.012);cap.rotateX(k%3===1?-.55:-.42);cap.scale.set(.96,1.1,1.04);
      if(k%3===1){put(new THREE.SphereGeometry(1,10,8),hm,0,.02,-.07).scale.set(.1,.2,.062);[-1,1].forEach(q=>put(new THREE.SphereGeometry(1,8,6),hm,q*.086,.06,-.012).scale.set(.028,.105,.06));}   // every third driver has long hair
      else if(k%3===0)put(new THREE.SphereGeometry(1,8,6),hm,0,.176,.07).scale.set(.082,.026,.04);}                                                      // or a fringe
    for(const z of[-.5,-.22]){box(.4,.07,.07,tp,sx+.4,1.07,z,{r:.03,rz:-.12});box(.07,.06,.07,sk,sx+.62,1.05,z+(z<-.4?.04:-.04),{r:.025});}
    cur=g;fuse(t2,rider);}rider.visible=false;
  g.add(plateMesh(2.154,.47,-2.154,.56,.42,.1));                                                    // number plates, front and back
  const wip=[-.52,.06].map(z0=>{const ux=K.f1-K.f0,uy=K.roof-belt,L=Math.hypot(ux,uy),hold=new THREE.Group(),arm=new THREE.Group(),bl=new THREE.Mesh(wipeGeo,carTrim);   // two wipers lying along the foot of the windscreen
    wipeM.makeBasis(wipeV.set(uy/L,-ux/L,0),new THREE.Vector3(ux/L,uy/L,0),new THREE.Vector3(0,0,1));hold.quaternion.setFromRotationMatrix(wipeM);hold.position.set(K.f0+ux/L*.06+uy/L*.045,belt+uy/L*.06-ux/L*.045,z0);
    bl.position.y=.23;arm.add(bl);arm.rotation.x=1.5;hold.add(arm);hold.visible=false;g.add(hold);return{hold,arm};});
  const wheels=[[-1.35,-.82],[-1.35,.82],[1.35,-.82],[1.35,.82]].map(p=>{const w=wheel(.33,.22,p[0],p[1]);w.front=p[0]>0;return w;});
  const beam=new THREE.Mesh(new THREE.PlaneGeometry(9,5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glowC),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:0xffe2b0,opacity:0}));
  beam.rotation.x=-Math.PI/2;beam.position.set(5.6,.02,0);g.add(beam);                       // pool of light on the road at night
  cur=scene;return{g,wheels,headMat,tailMat,revMat,blL,blR,beam,paint,rider,wip,seatX:sx,roofY:K.roof+.065,roofX:(K.f1+K.r1)/2};
}
// which way a car is indicating: -1 left, 1 right, 2 both (hazards), 0 off. The lamps flash together about three times in two seconds.
// the car you sit in (driving, or riding in the taxi or bus) clicks softly each time its indicator lamp goes on and off
let blTickN=0;
function carBlink(c,dir){if(!c.blL)return;const on=dir&&Math.floor(performance.now()/340)%2===0,L=on&&(dir===-1||dir===2),R=on&&(dir===1||dir===2);
  if(c.blOn!==(L?1:0)+(R?2:0)){c.blOn=(L?1:0)+(R?2:0);c.blL.color.setRGB(L?5:.29,L?2.1:.17,L?.1:.02);c.blR.color.setRGB(R?5:.29,R?2.1:.17,R?.1:.02);
    if(dir&&(c===ride||c===onBus)){blTickN++;tone(on?1850:1400,.02,.045,'square');}}}
// your full beam in an oncoming driver's eyes: they flash their own lamps at you twice (the polite way to say "dip your lights"), at most once every 20 seconds per car
let toldFlash=false;
function beamFlash(c,fx,fz,dt){if(c.flashT>0){c.flashT-=dt;if(Math.floor(c.flashT*5)%2===0)c.headMat.color.setRGB(10,9.4,7.6);}
  if(!highBeam||!ride||dark<=.25||!hasLamp(ride)||!c.g.visible||performance.now()<(c.flashCd||0))return;
  const rx=Math.cos(ride.h),rz=-Math.sin(ride.h),dx=c.X-ride.x,dz=c.Z-ride.z,f=dx*rx+dz*rz;if(f<4||f>28||Math.abs(dx*rz-dz*rx)>f*.3+1)return;   // inside your beam
  if(fx*rx+fz*rz>-.5)return;                                                                                                  // and facing you
  c.flashCd=performance.now()+2e4;c.flashT=1.1;stats.beamFlash=(stats.beamFlash||0)+1;
  if(!toldFlash){toldFlash=true;say('🚗 對面的車對你閃了幾下大燈，意思是「你的遠光燈太亮了，我看不到路」。按 L 切回近光燈。',true);}}
function carLights(c,braking,off){const kd=off?0:Math.max(0,Math.min(1,(dark-.2)/.4)),k=off?kd:Math.max(kd,Math.min(.6,Math.max(rain,mist)*.7));   // off: a parked car with nobody in it; in rain or fog drivers put their lamps on even by day
  c.headMat.color.setRGB(.82+k*5.4,.84+k*4.8,.86+k*3.4);c.tailMat.color.setRGB(.35+k*3+(braking?3:0),.02,.02);if(c.revMat){const rv=c===ride?c.v<-.05:!!c.revOn;c.revMat.color.setRGB(rv?4:.16+k*.1,rv?4:.16+k*.1,rv?3.6:.16+k*.1);}c.beam.material.opacity=kd*.55;carWipe(c,c.route?c.on:c===ride||c===pcar&&pcar.on);}
[0xc4553b,0x1f6a6e,0xe9e2d6,0x3b4a7a,0x7a2c5a,0x2a2c32].forEach((col,i)=>{
  const m=carMesh(col,['sedan','hatch','sedan','pickup','van','hatch'][i]);m.g.visible=false;m.rider.visible=true;const dir=0;
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;tag.textContent='叭叭！';$('tags').appendChild(tag);
  cars.push(Object.assign(m,{dir,z:0,x:0,h:0,v:0,on:false,t:rnd(1,8)+i*3,wait:0,honk:0,tag,box:[0,0,0,0],hl:2.1,hw:.92}));
});
// two buses, one each way. People going to work wait at the stop and get on; people coming home get off.
// bus windows are little pictures: dark glass with the heads and shoulders of whoever is sitting by that window (or an empty seat)
let busN=0;const busWin=[0,1,2,1,0,2,1].map((n,v)=>{const c=document.createElement('canvas');c.width=128;c.height=100;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,100);gr.addColorStop(0,'#3d5263');gr.addColorStop(1,'#1c2630');g.fillStyle=gr;g.fillRect(0,0,128,100);
  g.fillStyle='#2a323b';g.fillRect(0,70,128,30);                                                                               // seat backs along the bottom
  const skin=['#d9a67e','#c08a62','#e6b894'],top=['#b5533a','#2f6f8a','#6a8f4a','#7a4fd0','#d9a441'],hair=['#2a1c14','#4a3524','#8a8a8a'];
  for(let k=0;k<n;k++){const x=n===1?64+(v%2?12:-14):36+k*56,sk=skin[(v+k)%3];g.fillStyle=top[(v*2+k)%5];g.beginPath();g.ellipse(x,96,26,30,0,0,7);g.fill();g.fillStyle=sk;g.beginPath();g.ellipse(x,48,13,16,0,0,7);g.fill();
    g.fillStyle=hair[(v+k*2)%3];g.beginPath();g.ellipse(x,40,14,12,0,Math.PI,0);g.fill();}
  g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(0,0);g.lineTo(46,0);g.lineTo(8,100);g.lineTo(0,100);g.fill();     // a streak of reflection
  const t=new THREE.CanvasTexture(c);if('colorSpace' in t)t.colorSpace='srgb';else t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:.25,metalness:.2});});
function busMesh(col){const g=new THREE.Group();scene.add(g);const tmp=new THREE.Group();cur=tmp;busN+=2;
  const paint=new THREE.MeshStandardMaterial({color:col,roughness:.4,metalness:.3}),white=new THREE.MeshStandardMaterial({color:0xf1eee6,roughness:.5,metalness:.2});
  box(7,1.15,2.3,paint,0,.98,0,{r:.1});box(7,1.2,2.3,white,0,2.0,0,{r:.14});box(6.7,.1,2.1,white,0,2.62,0,{r:.04});             // coloured skirt, pale upper half, roof hump
  for(const z of[-1.156,1.156]){for(let k=0;k<6;k++){const w=new THREE.Mesh(new THREE.PlaneGeometry(.92,.72),busWin[(k*3+(z>0?1:0)+busN)%busWin.length]);w.position.set(-2.75+k*1.06,1.98,z*1.004);w.rotation.y=z>0?0:Math.PI;g.add(w);}   // a row of side windows; through each you see who is sitting there
    [-2.3,2.3].forEach(x=>box(1.2,.5,.03,carTrim,x,.62,z*.998,{r:.01}));                                                       // dark wheel arches
    box(6.9,.05,.02,carTrim,0,1.52,z);}                                                                                          // a dark line under the windows
  box(.9,1.5,.02,carGlass,2.75,1.3,1.158,{r:.008});box(.03,1.5,.025,carTrim,2.75,1.3,1.162);                                     // the folding door on the kerb side
  box(.02,1.0,2.06,carGlass,3.505,1.95,0,{r:.008});box(.02,.8,1.9,carGlass,-3.505,2.0,0,{r:.008});                               // windscreen and rear window
  box(.03,.2,1.3,carTrim,3.51,2.52,0);box(.12,.2,2.26,carTrim,3.47,.5,0,{r:.04});box(.12,.2,2.26,carTrim,-3.47,.5,0,{r:.04});     // destination board and bumpers
  box(.02,.12,.46,carPlate,3.53,.72,0);box(.02,.12,.46,carPlate,-3.53,.72,0);g.add(plateMesh(3.542,.72,-3.542,.72,.44,.105));
  [-1,1].forEach(z=>box(.1,.22,.08,carTrim,3.4,2.2,z*1.24));                                                                    // mirrors on stalks
  const headMat=new THREE.MeshBasicMaterial({color:0x222222}),tailMat=new THREE.MeshBasicMaterial({color:0x330000});
  [-.8,.8].forEach(z=>{box(.06,.16,.4,headMat,3.52,.95,z,{r:.03});box(.06,.14,.4,tailMat,-3.52,.98,z,{r:.03});});
  const blL=new THREE.MeshBasicMaterial({color:0x4a2c06}),blR=new THREE.MeshBasicMaterial({color:0x4a2c06});[[-1,blL],[1,blR]].forEach(q=>{box(.06,.14,.12,q[1],3.52,.95,q[0]*1.08,{r:.03});box(.06,.14,.12,q[1],-3.52,.98,q[0]*1.08,{r:.03});});   // the bus has turn signals too
  cur=g;fuse(tmp,g);
  const wheels=[[-2.3,-1.05],[-2.3,1.05],[2.3,-1.05],[2.3,1.05]].map(p=>{const w=wheel(.45,.28,p[0],p[1]);w.front=p[0]>0;return w;});
  const beam=new THREE.Mesh(new THREE.PlaneGeometry(9,5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glowC),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:0xffe2b0,opacity:0}));
  beam.rotation.x=-Math.PI/2;beam.position.set(7,.02,0);g.add(beam);cur=scene;return{g,wheels,headMat,tailMat,blL,blR,beam};}
const BUS_STOP={'-1':-25.3,'1':18.5};   // where the front of each bus ends up, so its middle is level with the stop                                         // where each direction's bus stops (x along the street)
[-1,1].forEach((dir,i)=>{const m=busMesh(0xe8a23a);m.g.visible=false;
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;tag.textContent='叭叭！';$('tags').appendChild(tag);
  cars.push(Object.assign(m,{dir,busDir:dir,z:0,x:0,h:0,v:0,on:false,t:6+i*9,wait:0,honk:0,tag,box:[0,0,0,0],hl:3.5,hw:1.17,bus:true,home:dir,stopX:BUS_STOP[dir],dwell:0,served:false}));});
// cars that belong to neighbours: parked at home, gone while their owner is at work
const parked=marks.parking.map(m=>{const c=carMesh(m.col||0x5b86c9,'hatch');c.g.position.set(m.x,0,m.z);c.g.rotation.y=m.side?0:m.south?Math.PI/2:-Math.PI/2;const col=m.side?[m.x-2.2,m.x+2.2,m.z-1,m.z+1]:[m.x-1,m.x+1,m.z-2.2,m.z+2.2];colliders.push(col);
  return{m,c,col,home:col.slice(),away:false,t:9,owner:null};});
parked.forEach(P=>{P.col.P=P;});   // so a bump into this box knows whose car it was
function shooAside(P,G,ppl,ax,away,dt){P.shooT=(P.shooT||0)+dt;   // a neighbour in the way: after a moment a light toot, they say sorry and step aside
  if(P.shooT>1.5&&!P.shooed){P.shooed=true;sfxHonk(G.position.x,G.position.z);for(const m of ppl)if(!m.react)react(m,m.o.kid?'啊，有車車！我讓開～':'喔，抱歉抱歉！我讓一下。',1.6,null);stats.npcShoo=(stats.npcShoo||0)+1;}
  // five seconds of stepping back, then five of waiting: somebody on the way across would step out again at once, be sent back again, and hold the car (and the whole street behind it) there for good
  if(P.shooed&&P.shooT%10<6.5)for(const m of ppl)m.pos[ax]+=away(m)*1.6*dt;}
const DT_BUY=[['一杯熱咖啡',.06],['一瓶冰紅茶',.05],['兩顆茶葉蛋',.05],['一個微波便當',.08]];
function driveThruNpc(n,P){const b=DT_BUY[Math.floor(Math.random()*DT_BUY.length)];n.mood=Math.min(1,n.mood+b[1]);P.dtBuy=b[0];stats.npcDtBuy=b[0];stats.npcDtWho=n.o.name;stats.npcDriveThru=(stats.npcDriveThru||0)+1;sfxHonk(P.c.g.position.x,P.c.g.position.z);
  if(Math.hypot(KIOSK.x-pos.x,KIOSK.z-pos.z)<28)say('🚗 '+n.o.name+'回家路上，在便利亭的得來速停一下，買了'+b[0]+'。小林從窗口探出頭：「'+(n.like>=2?'回來啦！':'謝謝光臨，')+'開車小心喔～」',true);}
// the drive-thru on the way home (after dtIn below has brought it to the window): stop at the kiosk window, then a U-turn across the street and left into the side street (T counts down from 12.5 s)
function dtPath(T,lane,ra){const zc=ST.z1-1.1,K=KIOSK.x;
  if(T>4)return[K,zc,0,0];
  const u=Math.min(1,1-T/4),e=u*u*(3-2*u),q=1-e,P0=[K,zc],P1=[K+7,zc],P2=[lane,ST.z0],P3=[lane,ra],B=i=>q*q*q*P0[i]+3*q*q*e*P1[i]+3*q*e*e*P2[i]+e*e*e*P3[i],D=i=>3*q*q*(P1[i]-P0[i])+6*q*e*(P2[i]-P1[i])+3*e*e*(P3[i]-P2[i]);
  const dx=D(0),dz=D(1);return[B(0),B(1),Math.atan2(-dz,dx),Math.min(8,Math.hypot(dx,dz)*6*u*(1-u)/4+1)];}
// the drive in: from the far west end of the main street (where all eastbound traffic comes from) along the kerb lane, stopping for red lights, the car in front and you, easing to a stop at the window
function dtIn(P,dt){const zc=ST.z1-1.1,K=KIOSK.x;if(P.dtX==null){P.dtX=-105;P.dtV=9;P.dtStuck=0;}const x=P.dtX;let gap=K-x,gL=1e9;
  for(const q of[[loopE.p[0],loopE.st()],[ZEBRA[0]-.7,sigCars],[JX0-2.6,jE]]){const d=q[0]-x-2.1;if(d<-.3)continue;if(q[1]==='r'||q[1]==='y'&&d>P.dtV*P.dtV/5)gL=Math.min(gL,Math.max(0,d));}gap=Math.min(gap,gL);
  for(const c of cars)if(c.on&&Math.abs(c.z-zc)<2.4&&c.x>x)gap=Math.min(gap,c.x-x-5.5);
  if(dtBlocked(x+3.2,zc))gap=0;
  const vt=Math.min(10,Math.sqrt(5*Math.max(0,gap)));P.dtV=Math.max(0,Math.min(vt,P.dtV+3*dt));P.dtX=Math.min(K,x+P.dtV*dt);P.dtStuck=P.dtV<.2&&gL>.5?P.dtStuck+dt:0;   // a red light is not being stuck
  if(K-P.dtX<.12){P.dtX=K;P.dtV=0;P.dtHold=9.5;}return[P.dtX,zc,0,P.dtV];}
function dtBlocked(x,z){return rides.some(r=>r!==ride&&!r.away&&!(r.S&&r.S.water)&&Math.hypot(r.x-x,r.z-z)<3.4)||!!ride&&Math.hypot(ride.x-x,ride.z-z)<3.6||!ride&&onAnyRoad(pos.x,pos.z)&&Math.hypot(pos.x-x,pos.z-z)<2.6;}   // you (or a car you left) in its path: it waits
function carOut(n,P){n.inCar=null;P.inT=0;const A=Object.values(ACT).find(A=>A.car&&A.only===n.o.name);if(A){n.pos.set(A.ap[0],0,A.ap[1]);n.root.position.copy(n.pos);}n.hidden=false;n.root.visible=true;begin(n);carHome(n,P);}   // steps out by the driver's door
// parked in its own space: the neighbour locks it with the key (two beeps you hear if you are close, the indicators blink once)
function carLockNpc(P){P.lockT=.9;stats.npcLock=(stats.npcLock||0)+1;const v=.08*hear(P.m.x,P.m.z,30);if(v>.004){setTimeout(()=>tone(1500,.05,v,'square'),500);setTimeout(()=>tone(1500,.05,v,'square'),660);}}
function carUnlockNpc(P){P.lockT=.5;stats.npcUnlock=(stats.npcUnlock||0)+1;const v=.08*hear(P.m.x,P.m.z,30);if(v>.004)tone(1100,.05,v,'square');}   // heading out: one beep as it unlocks
function carHome(n,P){sfxDoor(P.m.x,P.m.z);const d=Math.hypot(P.m.x-pos.x,P.m.z-pos.z);if(d>=30)return;   // the car door shuts, and if you are close by they say hello
  if(d<9&&!ride&&n.like>=2&&!n.o.kid){stats.carHomeHi=(stats.carHomeHi||0)+1;n.yaw=Math.atan2(pos.x-n.pos.x,pos.z-n.pos.z);say(n.o.name+'關上車門，看到你就揮揮手：「'+(P.why==='drive'?'我兜風回來啦！海邊風好舒服～':P.dtBuy&&P.dtDay===day?'我回來了！剛剛順路買了'+P.dtBuy+'～':'我下班回來了！今天好累喔～')+'」');return;}
  say(P.why==='drive'?n.o.name+'兜風回來了，把車停好下車，心情很好的樣子。':n.o.name+'開車回來了，把車停回自己的車位、下了車。',true);}
// is one of your vehicles standing between a neighbour's parking space and the lane they back out into?
function driveBlocked(P){const S=!!P.m.side,mA=S?P.m.z:P.m.x,mB=S?P.m.x:P.m.z,lane=S?LN.s:P.m.south?LN.e:LN.w,sd=Math.sign(lane-mB),b0=mB-sd,b1=lane+sd;
  return rides.some(r=>!r.away&&!(r.S&&r.S.water)&&!(r===ride&&Math.abs(r.v)>.6)&&Math.abs((S?r.z:r.x)-mA)<2.6&&((S?r.x:r.z)-b0)*sd>0&&((S?r.x:r.z)-b1)*sd<0);}
function updateParked(dt){for(const P of parked){if(!P.owner)P.owner=people.find(n=>n.o.name===P.m.owner);const n=P.owner;if(!n)continue;
    {const g=P.c.g,x=g.position.x,z=g.position.z,fw=(x-(P.lpx??x))*Math.cos(g.rotation.y)-(z-(P.lpz??z))*Math.sin(g.rotation.y);P.c.revOn=g.visible&&fw<-.002;P.lpx=x;P.lpz=z;}   // rolling backwards (in or out of the space): the reversing lamps come on
    let away=n.hidden&&!!ACT[n.act]&&!!ACT[n.act].car;
    if(away&&!P.away&&n.goal&&n.goal.id==='drive'&&driveBlocked(P)){away=false;n.droveDay=day;n.hidden=false;n.root.visible=true;n.react=null;stats.driveOff=(stats.driveOff||0)+1;endGoal(n,false);react(n,'車道被車擋住了，今天不去兜風了。',2.4,null);}   // only a weekend spin: no car, no outing (going on foot, they set off again and again all day)
    if(!away)P.onFoot=false;else if(!P.away&&(P.onFoot||driveBlocked(P))){away=false;   // one of your vehicles is across their way out: the car stays at home and they go on foot
      if(!P.onFoot){P.onFoot=true;stats.spotWalked=(stats.spotWalked||0)+1;sfxDoor(P.m.x,P.m.z);if(Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<30)say('🚶 '+n.o.name+'看到車道被你的車擋住了，今天只好走路出門。',true);}}
    if(away&&!P.away){P.away=true;P.flashGo=false;carUnlockNpc(P);P.t=0;P.ls=0;P.lv=0;P.youGo=0;P.honkGo=false;P.yel=P.ystop=null;P.atRed=false;P.wait=0;P.walkWait=0;P.youWait=0;P.asked=false;P.shooT=0;P.shooed=false;P.tooted=false;P.why=n.goal&&n.goal.id==='drive'?'drive':'work';P.dtHold=null;P.dtSaid=false;P.dtQ=false;P.dtX=null;P.leftOut=false;P.loGo=false;if(P.why==='drive'){n.droveDay=day;stats.npcDrives=(stats.npcDrives||0)+1;}sfxDoor(P.m.x,P.m.z);
      if(P.dent){P.dent=false;setTimeout(()=>dentShow(P,false),4000);n.mood=Math.max(0,n.mood-.1);if(Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<30)say(n.o.name+'走到車子旁邊：「咦，我的車怎麼凹了一塊？是誰撞的啦……」',true);}
      if(Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<30)say(P.why==='drive'?n.o.name+'開車出去兜風了，週末去海邊繞一圈。':n.o.name+'開車去上班了。有自己的車，不用等公車。',true);}
    if(!ride&&P.away&&P.hintDay!==day){const r=rides.find(r=>!r.away&&!(r.S&&r.S.water)&&Math.hypot(r.x-P.m.x,r.z-P.m.z)<2.8&&Math.hypot(r.x-pos.x,r.z-pos.z)<4.5);   // you have just left a vehicle in a neighbour's empty space: a gentle word
      if(r){P.hintDay=day;stats.spotHint=(stats.spotHint||0)+1;say('🅿️ 這裡是'+n.o.name+'家的車位喔。'+n.o.name+'開車回來時，可能會需要停進來。',true);}}
    const spotFree=()=>!rides.some(r=>!r.away&&!(r.S&&r.S.water)&&Math.hypot(r.x-P.m.x,r.z-P.m.z)<3.5);
    if(n.loCar===P){const C=P.c.g.position,cd=Math.hypot(C.x-n.pos.x,C.z-n.pos.z);P.lwT=(P.lwT||0)+dt;   // walking back out to the car they left in the road
      if(!P.leftOut||P.away||n.inCar||n.hidden||!spotFree()){n.loCar=null;P.lwT=0;}
      else if(!P.lwMet&&!ride&&!n.react&&cd>=3.2&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<4){P.lwMet=true;stats.spotMet=(stats.spotMet||0)+1;   // you are standing by as they head out to the car: a word in passing
        const f=n.like>=2&&!n.o.kid;if(f)n.like=Math.min(5,n.like+.05);
        react(n,f?'啊，車位空出來了，謝謝你！下次要停車，停我家旁邊的路邊就好～':n.like<0?'哼，下次別再停我家車位了。':'車位終於空出來了……下次別停我家車位喔。',2.6,f?'wave':null);}   // the space was taken again (or something else happened): stays put for now
      else if(cd<3.2||P.lwT>45){n.loCar=null;P.lwT=0;P.leftOut=false;P.loGo=false;P.back=5;P.backWait=0;n.hidden=true;n.root.visible=false;n.tag.hidden=true;n.inCar=P;P.inT=0;n.path=[];sfxDoor(C.x,C.z);stats.spotWalkBack=(stats.spotWalkBack||0)+1;
        if(Math.hypot(C.x-pos.x,C.z-pos.z)<30)say(n.o.name+'走回車子旁邊，開門坐進去，把車倒進車位。',true);}}
    else if(P.leftOut&&!P.away&&!n.inCar&&spotFree()){   // the space is free again: they come back out and park properly
      if(!n.hidden&&!n.lie&&!(n.sick>0)){n.loCar=P;P.lwT=0;P.lwMet=false;n.repath=0;if((n.phase==='in'||n.phase==='at')&&ACT[n.act]&&ACT[n.act].ap&&Math.hypot(ACT[n.act].ap[0]-n.pos.x,ACT[n.act].ap[1]-n.pos.z)<1.5){n.phase='exit';n.from=ACT[n.act];}else if(n.phase!=='exit'){n.phase='go';n.path=[];}   // sitting down: gets up first, then walks out
        if(Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<30||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<30)say(n.o.name+'看到車位空出來了：「太好了！」走出去要把車停好。',true);}
      else{P.leftOut=false;P.loGo=false;P.back=5;P.backWait=0;if(!n.hidden){n.hidden=true;n.root.visible=false;n.tag.hidden=true;n.inCar=P;P.inT=0;}
        if(Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<30)say(n.o.name+'看到車位空出來了，回到車上把車倒進車位。',true);}}
    if(n.inCar===P&&(P.back==null&&!P.away||(P.inT=(P.inT||0)+dt)>90))carOut(n,P);   // parked (or something went odd): the driver gets out
    if(!away&&P.away){P.away=false;if(!n.hidden){n.hidden=true;n.root.visible=false;n.tag.hidden=true;n.inCar=P;P.inT=0;}   // the drive home: they are still at the wheel until the car is parked
      P.t=9;P.back=0;P.ra=null;P.rv=9;P.yel=P.ystop=null;P.atRed=false;P.backWait=0;P.youBack=0;P.askedBack=false;P.ycW=0;P.ycSaid=false;P.shooT=0;P.shooed=false;P.tooted=false;P.lpThx=false;P.c.g.visible=true;if(!n.inCar)carHome(n,P);}
    // everything below works in the street's own frame: a runs along the road, b across it (the side street is the main street with x and z swapped)
    const S=!!P.m.side,L=(x,z)=>S?[z,x]:[x,z],G=P.c.g,setP=(a,b)=>{if(S){G.position.x=b;G.position.z=a;}else{G.position.x=a;G.position.z=b;}},setY=y=>{G.rotation.y=S?-Math.PI/2-y:y;},fA=h=>S?-Math.sin(h):Math.cos(h);
    const mA=S?P.m.z:P.m.x,mB=S?P.m.x:P.m.z,lane=S?LN.s:P.m.south?LN.e:LN.w,sd=S?Math.sign(lane-mB):P.m.south?-1:1,dir=S?1:P.m.south?1:-1,base=P.m.south?Math.PI/2:-Math.PI/2,sg=sd*dir,axA=S?'z':'x',axB=S?'x':'z';   // the near lane: north-side cars head west, south-side ones east, side-street ones south out of town
    const gl=L(G.position.x,G.position.z),gA=gl[0],gB=gl[1];
    // the same red lights as everyone else: the stop lines this car meets on its way out and home (the side street's lane south has none)
    const LINES=S?[[loopS.p[1],loopS.st]]:mainLines(dir);
    const gapAt=(a,v)=>{let g=1e9,red=false;for(const q of LINES){const d=(q[0]-a)*dir-2.1;if(d<-.3){if(P.yel===q[0])P.yel=null;if(P.oPass===q[0])P.oPass=null;if(P.ystop===q[0])P.ystop=null;continue;}const st=q[1]();if(st==='g'){if(P.ystop===q[0])P.ystop=null;continue;}
        if(st==='o'){if(P.oPass===q[0])continue;if(d<g){g=d;red=true;}if(d<1.2&&P.lv<.2&&(P.oW=(P.oW||0)+dt)>1.4){P.oPass=q[0];P.oW=0;}continue;}   // dark lights: a short stop, then on
        if(st==='y'&&P.ystop!==q[0]){if(P.yel===q[0]||d<v*v/7+.4){P.yel=q[0];continue;}P.ystop=q[0];}   // yellow: decided once, when it first shows: stop if there is room to stop gently, otherwise carry on through
        if(P.yel===q[0])continue;if(d<g){g=d;red=true;}}
      for(const o of cars){if(!o.on)continue;const l=L(o.x,o.z),d=(l[0]-a)*dir;if(d>0&&Math.abs(l[1]-lane)<1.7&&d-6<g){g=d-6;red=false;}}   // and stays behind a car in front
      P.blockYou=false;P.blockPpl=[];const walk=(x,z,me,len,who)=>{const l=L(x,z),d=(l[0]-a)*dir;if(d>0&&d<25&&Math.abs(l[1]-lane)<1.8){if(who&&d<9)P.blockPpl.push(who);if(d-len<g){g=d-len;red=false;if(me)P.blockYou=true;}}};   // and for anyone on foot in the lane ahead: you, a neighbour, the dog or the cat
      if(ride){if(!ride.S.water&&!ride.away)walk(ride.x,ride.z,true,6);}else if(!onRoofTop)walk(pos.x,pos.z,true,3.4);
      for(const m of people)if(!m.hidden&&m!==n)walk(m.pos.x,m.pos.z,false,3.4,m);for(const q of pets)walk(q.x,q.z,false,3.4);if(cat)walk(cat.x,cat.z,false,3.4);
      P.atLine=red&&g<1.2;return g;};
    if(P.away&&P.t<.05&&(P.wait||0)<20){const near=o=>{const l=L(o.x,o.z);return Math.abs(l[1]-lane)<2.4&&Math.abs(l[0]-mA)<20&&(l[0]-mA)*fA(o.h)<1;};   // look both ways before backing out: a car (or you) coming along the near lane goes first
      const meNear=ride&&!ride.S.water&&near({z:ride.z,x:ride.x,h:ride.h}),busy=cars.some(o=>o.on&&o.v>.5&&near(o));
      if(meNear&&!P.flashGo&&!busy&&hasLamp(ride)&&Math.abs(ride.v)<1&&performance.now()-flashAt<2500&&Math.abs(L(ride.x,ride.z)[0]-mA)>4.5){P.flashGo=true;stats.flashGo=(stats.flashGo||0)+1;stats.flashGoDay=day;stats.flashGoWho=n.o.name;   // you stopped and flashed your lamps: "after you"
        if(n.like>=0)n.like=Math.min(5,n.like+.05);say('🚗 '+n.o.name+'看到你停下來閃大燈，從車窗揮揮手：「'+(n.like>=2?'謝啦～那我先出去囉！':'謝謝讓我先出去！')+'」');}
      if(busy||meNear&&!P.flashGo){if(!P.wait){P.waits=(P.waits||0)+1;stats.carYield=(stats.carYield||0)+1;}P.wait=(P.wait||0)+dt;spinWheels(P.c,0,dt,0);P.c.rider.visible=true;carLights(P.c,true,false);continue;}}
    if(P.away&&P.t<2.1){const z0=gB+sd*1.8,z1=lane+sd*2,zl=Math.min(z0,z1),zh=Math.max(z0,z1),inWay=(x,z)=>{const l=L(x,z);return Math.abs(l[0]-mA)<1.7&&l[1]>zl&&l[1]<zh;};   // someone walking behind the car: the driver stops and waits for them, however long it takes
      const you=!ride&&!onRoofTop&&inWay(pos.x,pos.z),ppl=people.filter(m=>!m.hidden&&m!==n&&inWay(m.pos.x,m.pos.z)),them=ppl.length||pets.some(d=>inWay(d.x,d.z))||(cat&&inWay(cat.x,cat.z));if(ppl.length&&!you)shooAside(P,G,ppl,axA,m=>L(m.pos.x,m.pos.z)[0]>=mA?1:-1,dt);
      if(you||them){P.walkWait=(P.walkWait||0)+dt;if(you)P.youWait=(P.youWait||0)+dt;spinWheels(P.c,0,dt,0);P.c.rider.visible=true;carLights(P.c,true,false);
        if(you&&!P.asked&&P.youWait>2.5){P.asked=true;sfxHonk(G.position.x,G.position.z);stats.carWaitYou=(stats.carWaitYou||0)+1;say(n.o.name+'從車窗探出頭：「'+(n.like>=2?'嘿，借過一下，我要倒車囉～':'不好意思，可以讓我倒個車嗎？')+'」',true);}
        continue;}}
    if(P.away&&P.t<9){P.t=Math.min(8.9,P.t+dt);if(!(P.alarmT>0)&&!(P.lockT>0))carBlink(P.c,P.t>.6&&P.t<3.9?(sg>0?-1:1):0);   // indicating the way it will turn into the lane, from backing out until it is straight
   // backs out to the road, turns into the near lane and drives off along the street, then it is gone
      if(P.t<2.1){const d=Math.min(Math.abs(lane-mB),P.t*P.t*1.6);setP(mA,mB+sd*d);spinWheels(P.c,3,dt,0);}
      else{const u=P.t-2.1,k=Math.min(1,u/.8);if(!P.tooted&&u>.8){P.tooted=true;const dd=Math.hypot(G.position.x-pos.x,G.position.z-pos.z);   // a friend waves you goodbye from the wheel
          if(dd<16&&!ride&&n.like>=2){sfxHonk(G.position.x,G.position.z);setTimeout(()=>sfxHonk(G.position.x,G.position.z),220);say(n.o.name+'從車窗跟你揮揮手，按了兩下喇叭：「叭叭！我出門囉～」',true);stats.carWaves=(stats.carWaves||0)+1;}}P.col[0]=P.col[1]=1e9;setY(base+sg*k*Math.PI/2);
        const g=gapAt(mA+dir*P.ls,P.lv),vt=Math.min(S&&szHours()&&inSchoolZone(lane,mA+dir*P.ls)?SZ_V:9,Math.sqrt(7*Math.max(0,g-.3)));   // the school zone: 20 km/h at drop-off and pick-up
        P.lv=Math.max(0,Math.min(vt,P.lv+3.2*dt));P.ls+=P.lv*dt;P.braking=vt<8&&P.lv<8.5;   // speeds up along the lane, and brakes for a red light or a car ahead
        if(P.atLine&&P.lv<.2&&!P.atRed){P.atRed=true;stats.carRedStop=(stats.carRedStop||0)+1;}if(P.lv>2)P.atRed=false;
        if(P.blockYou&&P.lv<.2){P.youGo=(P.youGo||0)+dt;if(P.youGo>2.5&&!P.honkGo){P.honkGo=true;sfxHonk(G.position.x,G.position.z);stats.carWaitYou=(stats.carWaitYou||0)+1;say(n.o.name+'按了一下喇叭，從車窗探出頭：「'+(n.like>=2?'嘿，擋到我囉～讓我過一下好嗎？':'不好意思，可以讓我過嗎？')+'」',true);}}else if(P.lv>2)P.youGo=0;
        if(P.lv<.2&&P.blockPpl.length&&!P.blockYou)shooAside(P,G,P.blockPpl,axB,()=>Math.sign(mB-lane)||1,dt);else if(P.lv>2){P.shooT=0;P.shooed=false;}   // a neighbour standing in the lane: a light toot, a sorry, and they step back onto the pavement
        // in the road in front of them: after a moment a toot and a word
        setP(mA+dir*P.ls,gB+(lane-gB)*Math.min(1,dt*6));spinWheels(P.c,P.lv+(P.lv>.1?.5:0),dt,k<1?-1:0);if(P.ls>(S?45:62)){G.visible=false;P.t=9;P.braking=false;}}}
    if(!P.away&&P.back!=null&&S){if(P.dtHold==null)P.dtHold=P.dtDay!==day&&clock>=7&&clock<22&&!rainOn&&!dtBlocked(KIOSK.x,ST.z1-1.1)&&Math.random()<.6?12.5:0;   // on the way home a neighbour may stop by the kiosk's drive-thru first
      if(P.dtHold>0){if(P.ra==null)P.ra=mA-dir*Math.min(40,mA-16);const T=P.dtHold,w=T>9.5?dtIn(P,dt):dtPath(T,lane,P.ra);G.position.set(w[0],0,w[1]);G.rotation.y=w[2];G.visible=true;spinWheels(P.c,w[3],dt,0);P.c.rider.visible=true;carLights(P.c,w[3]<2,false);P.rv=0;P.dtAt=T>9.5?'in':T>4?'win':'out';
        P.col[0]=w[0]-2.2;P.col[1]=w[0]+2.2;P.col[2]=w[1]-2.2;P.col[3]=w[1]+2.2;P.col.mv=true;   // solid where it is, so you bump into it rather than through it
        if(T<=9.5&&!P.dtSaid){P.dtSaid=true;P.dtDay=day;driveThruNpc(n,P);}
        if(T>4&&T<=9.5&&!P.dtQ&&ride&&ride.kind==='car'&&Math.abs(ride.v)<1.5&&ride.x>w[0]-13&&ride.x<w[0]-3.5&&Math.abs(ride.z-w[1])<2.4)dtQueue(n,P);
        if(T>4&&T<=9.5&&!P.dtQ&&!ride&&Math.hypot(pos.x-KIOSK.x,pos.z-(KIOSK.z-1))<4)dtWalkUp(n,P);   // you are on foot at the kiosk while they are at the window   // you queue behind them in your car
        if(T>9.5){if(P.dtStuck>25)P.dtHold=0;}   // stuck for a long while (you parked in the road?): it gives up on the kiosk and just goes home
        else{const nx=dtPath(T-dt,lane,P.ra);if(T>4||!dtBlocked(nx[0],nx[1])){P.dtHold-=dt;P.dtWait=0;}else P.dtWait=(P.dtWait||0)+dt;   // in your way: it waits (and after a while gives up and slips past)
        if(P.dtWait>6){P.dtHold-=dt;}}
        if(P.dtHold<=0)setY(base+sg*Math.PI/2);continue;}}
    if(!P.away&&P.back===0&&P.ra==null){const a0=mA-dir*(S?Math.min(40,mA-16):40),taken=(x,z)=>{const l=L(x,z);return Math.abs(l[0]-a0)<7.5&&Math.abs(l[1]-lane)<2.2;};   // it comes into the street down the road from home: not on top of a car already standing there (the two would wait for each other for good)
      if(cars.some(o=>o.on&&taken(o.x,o.z))||rides.some(r=>!r.away&&!r.S.water&&taken(r.x,r.z))){G.visible=false;P.col[0]=P.col[1]=1e9;P.col.mv=false;P.backWait=0;continue;}
      setP(a0,lane);G.visible=true;}
    if(!P.away&&P.back!=null){const u0=P.back;let stop=false,you=false;   // on the way home it stops for whatever is in front of it, and for anyone walking behind it while it backs in
      if(u0<5){const inFront=(x,z)=>{const l=L(x,z),a=(l[0]-gA)*dir;return a>0&&a<7&&Math.abs(l[1]-lane)<1.7;};
        you=!!ride&&!ride.S.water&&inFront(ride.x,ride.z)||!ride&&inFront(pos.x,pos.z);const ppl=people.filter(m=>!m.hidden&&m!==n&&inFront(m.pos.x,m.pos.z));stop=you||cars.some(o=>o.on&&inFront(o.x,o.z))||ppl.length>0;if(ppl.length&&!you)shooAside(P,G,ppl,axB,()=>Math.sign(mB-lane)||1,dt);}
      else if(u0<7){const z0=gB-sd*1.8,zl=Math.min(z0,mB-sd*2.6),zh=Math.max(z0,mB-sd*2.6),inWay=(x,z)=>{const l=L(x,z);return Math.abs(l[0]-mA)<1.7&&l[1]>zl&&l[1]<zh;};
        you=!ride&&!onRoofTop&&inWay(pos.x,pos.z);const ppl=people.filter(m=>!m.hidden&&m!==n&&inWay(m.pos.x,m.pos.z));const yc=rides.some(r=>!r.away&&!(r.S&&r.S.water)&&(Math.hypot(r.x-P.m.x,r.z-P.m.z)<2.8||inWay(r.x,r.z)));P.yourCar=yc&&!you;   // one of your vehicles left in their space (or in the way of it)
        stop=you||yc||ppl.length>0||pets.some(d=>inWay(d.x,d.z))||inWay(cat.x,cat.z);if(ppl.length&&!you)shooAside(P,G,ppl,axA,m=>L(m.pos.x,m.pos.z)[0]>=mA?1:-1,dt);}
      if(stop&&P.yourCar){P.ycW=(P.ycW||0)+dt;const near=Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<25;
        if(!P.ycSaid&&P.ycW>2.5){P.ycSaid=true;sfxHonk(G.position.x,G.position.z);stats.spotTaken=(stats.spotTaken||0)+1;say(near?n.o.name+'按了一下喇叭，從車窗探出頭：「'+(n.like>=2?'欸～是你的車停在我家車位上嗎？幫我移一下好不好？':'不好意思，這是你的車嗎？那是我家的車位，可以麻煩移一下嗎？')+'」':'🚗 '+n.o.name+'開車回家，發現有人把車停在對方的車位上，只好在路上等。');}
        if(P.ycW>35){P.ycW=0;P.ycSaid=false;P.back=null;P.yourCar=false;P.leftOut=true;n.like=Math.max(-2,n.like-.3);n.mood=Math.max(0,n.mood-.15);stats.spotGaveUp=(stats.spotGaveUp||0)+1;stats.spotDay=day;stats.spotWho=n.o.name;stats.spotHow='gave';spinWheels(P.c,0,dt,0);carLights(P.c,false,true);   // gives up: leaves the car in the road and gets out
          if(near)say(n.o.name+'嘆了一口氣，把車停在路邊下車：「算了，先停這裡好了……下次別停我家車位啦。」');continue;}}
      else if(P.ycSaid&&!stop){P.ycSaid=false;P.ycW=0;n.like=Math.min(5,n.like+.1);stats.spotMoved=(stats.spotMoved||0)+1;stats.spotDay=day;stats.spotWho=n.o.name;stats.spotHow='moved';if(Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<30)say(n.o.name+'從車窗跟你點點頭：「謝謝你幫我移車！」',true);}   // you moved it: thanks
      if(stop){P.rv=0;P.backWait=(P.backWait||0)+dt;if(you)P.youBack=(P.youBack||0)+dt;spinWheels(P.c,0,dt,0);P.c.rider.visible=true;carLights(P.c,true,false);
        if(you&&!P.askedBack&&P.youBack>2.5){P.askedBack=true;sfxHonk(G.position.x,G.position.z);stats.carWaitYou=(stats.carWaitYou||0)+1;say(n.o.name+'從車窗探出頭：「'+(u0<5?(n.like>=2?'嘿，我要停回家門口，讓我過一下～':'不好意思，可以讓我過去嗎？'):(n.like>=2?'嘿，借過一下，我要停車囉～':'不好意思，我要倒車停進去。'))+'」',true);}
        continue;}
      if(P.back<5)P.back=Math.min(4.9,P.back+dt);else P.back+=dt;const u=P.back;
      if(!P.tooted&&u>3.6){P.tooted=true;if(Math.hypot(G.position.x-pos.x,G.position.z-pos.z)<16&&!ride&&n.like>=2){sfxHonk(G.position.x,G.position.z);say(n.o.name+'開車回來，看到你按了一下喇叭：「叭！我回來了～」',true);stats.carWaves=(stats.carWaves||0)+1;}}   // and says hello on the way home too
      if(u<5){const D=S?Math.min(40,mA-16):40;if(P.ra==null)P.ra=mA-dir*D;const rem=(mA-P.ra)*dir,gl2=gapAt(P.ra,P.rv),g=Math.min(rem+.3,gl2),vt=Math.min(9,Math.sqrt(5*Math.max(0,g-.3))+(gl2>rem?.4:0));   // coming home: up the near lane, stopping at red lights, slowing down to its space
        P.rv=Math.max(0,Math.min(vt,P.rv+3.2*dt));P.ra+=dir*Math.min(P.rv*dt,rem);P.braking=vt<8;if(P.atLine&&P.rv<.2&&!P.atRed){P.atRed=true;stats.carRedStop=(stats.carRedStop||0)+1;}if(P.rv>2)P.atRed=false;
        setP(P.ra,lane);G.position.y=0;setY(base+sg*Math.PI/2);spinWheels(P.c,P.rv+.5,dt,0);
        {const h=base+sg*Math.PI/2,sx=P.m.x-G.position.x,sz=P.m.z-G.position.z;P.blS=sx*-Math.sin(h)+sz*-Math.cos(h)>0?-1:1;carBlink(P.c,(mA-P.ra)*dir<14?P.blS:0);}   // nearly home: indicating towards its space
if((mA-P.ra)*dir<.05){P.back=5;P.braking=false;}}   // then it turns and backs into its space   // coming home: up the near lane, slowing down, then it turns and backs into its space
      else{const k=Math.min(1,(u-5)/2);carBlink(P.c,k<1?P.blS||0:0);
        if(!P.lpThx&&k<.6&&ride&&!(ride.S&&ride.S.water)&&Math.abs(ride.v)<1){const h=base+sg*Math.PI/2,dx=ride.x-G.position.x,dz=ride.z-G.position.z,al=dx*Math.cos(h)-dz*Math.sin(h),la=Math.abs(dx*Math.sin(h)+dz*Math.cos(h));   // you have stopped behind them in the lane while they back in: a wave of thanks
          if(al<-4&&al>-20&&la<2.6){P.lpThx=true;stats.letPark=(stats.letPark||0)+1;stats.letParkDay=day;stats.letParkWho=n.o.name;if(n.like>=0&&!n.o.kid)n.like=Math.min(5,n.like+.05);say(n.o.name+(n.like>=2?'從車窗對你揮揮手：「謝謝你等我停好～改天請你喝飲料！」':n.like<0?'從後照鏡看了你一眼，點了一下頭。':'從車窗對你揮揮手：「謝謝你等我一下！」'),true);}}setY(base+sg*Math.PI/2*(1-k));setP(mA,lane+(mB-lane)*k);spinWheels(P.c,-2,dt,1);
        if(k>=1){setP(mA,mB);G.position.y=0;setY(base);for(let i=0;i<4;i++)P.col[i]=P.home[i];P.back=null;carLockNpc(P);}}}
    const moving=(P.away&&P.t<9)||(!P.away&&P.back!=null);P.c.rider.visible=moving;
    if(moving&&G.visible&&P.col[0]>1e8||moving&&P.col.mv){const x=G.position.x,z=G.position.z,cx=Math.abs(Math.cos(G.rotation.y)),hx=cx>.7?2.2:cx<.3?1:1.6,hz=cx>.7?1:cx<.3?2.2:1.6;P.col[0]=x-hx;P.col[1]=x+hx;P.col[2]=z-hz;P.col[3]=z+hz;P.col.mv=true;}   // a car on the move is solid where it is now
    if(!G.visible&&P.col.mv){P.col[0]=P.col[1]=1e9;P.col.mv=false;}if(!moving&&P.col.mv)P.col.mv=false;   // someone at the wheel only while it is on the move
    if(P.c.g.visible)carLights(P.c,!P.away&&P.back>5||moving&&!!P.braking,!moving);}}
// a freshly washed car twinkles for a few seconds: little stars that flash on and off over the paint
const SPARK=[],sparkTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(200,235,255,.85)');gr.addColorStop(1,'rgba(160,215,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);g.fillStyle='#fff';g.fillRect(15,1,2,30);g.fillRect(1,15,30,2);return new THREE.CanvasTexture(c);})();
function sparkle(x,z,h){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=h||0;const m=new THREE.SpriteMaterial({map:sparkTex,transparent:true,depthWrite:false,depthTest:false});
  for(let i=0;i<14;i++){const sp=new THREE.Sprite(m);sp.position.set(-1.9+3.8*Math.random(),.7+.8*Math.random(),(Math.random()<.5?-1:1)*(.7+.35*Math.random()));sp.userData.ph=Math.random()*6.3;sp.scale.setScalar(0);g.add(sp);}
  scene.add(g);SPARK.push({g,m,t:0});}
function sparkStep(dt,t){for(let i=SPARK.length-1;i>=0;i--){const S=SPARK[i];S.t+=dt;const fade=Math.min(1,(5-S.t)/1.2);
    S.g.children.forEach(sp=>{const k=Math.max(0,Math.sin(t*5+sp.userData.ph));sp.scale.setScalar(.6*k*k*Math.max(0,fade));});
    if(S.t>5){scene.remove(S.g);S.m.dispose();SPARK.splice(i,1);}}}
// washing the car at home: a bucket by the wheel and foam on the paint while the owner scrubs, a shine for a while after
const foamMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,transparent:true,opacity:.9});
function washStep(dt,t){for(const P of parked){const n=P.owner;if(!n||!n.o)continue;
    const on=!n.hidden&&n.phase==='at'&&ACT[n.act]&&ACT[n.act].type==='washcar';
    if(on&&!P.bucket){const A=ACT[n.act],g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(.17,.13,.3,14),new THREE.MeshStandardMaterial({color:0x3b7fd6,roughness:.5}));b.position.y=.15;b.castShadow=true;g.add(b);
      const w=new THREE.Mesh(new THREE.CircleGeometry(.15,14),foamMat);w.rotation.x=-Math.PI/2;w.position.y=.29;g.add(w);g.position.set(A.ap[0]+.5,0,A.ap[1]+.5);scene.add(g);P.bucket=g;
      P.foam=[];for(let i=0;i<10;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.05+.04*((i*7)%3),8,6),foamMat);f.position.set(-1.3+2.6*((i*.37)%1),1.02+.25*((i*.61)%1),-.6+1.2*((i*.83)%1));f.visible=false;P.c.g.add(f);P.foam.push(f);}}
    if(!P.bucket)continue;P.bucket.visible=on;P.foamK=Math.max(0,Math.min(1,(P.foamK||0)+(on?dt*.5:-dt*.25)));
    P.foam.forEach((f,i)=>{f.visible=P.foamK>.05&&!P.away;f.scale.setScalar(P.foamK*(.8+.3*Math.sin(t*3+i)));});
    if(on){P.splashT=(P.splashT||0)-dt;if(P.splashT<=0&&Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<12){P.splashT=1.4;noise(.35,1800,1.2,.03);}}}}
// a simple passenger (body, head, hair) on the right-hand seat at px along the car; hidden until someone gets in, then coloured like them
function paxMesh(m,px){const pax=new THREE.Group(),mk=(geo,col,x,y,z)=>{const q=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:.8}));q.position.set(x,y,z);pax.add(q);return q;};
  pax.userData.top=mk(new THREE.BoxGeometry(.22,.4,.38),0x888888,px,1.0,.36).material;
  pax.userData.skin=mk(new THREE.SphereGeometry(.1,12,9),0xd9a77c,px+.03,1.17,.36).material;
  const hair=mk(new THREE.SphereGeometry(.108,12,8,0,Math.PI*2,0,1.3),0x2a1a14,px+.015,1.19,.36);hair.rotation.z=.35;pax.userData.hair=hair.material;
  pax.userData.long=mk(new THREE.BoxGeometry(.06,.22,.2),0x2a1a14,px-.08,1.08,.36);pax.userData.long.material=hair.material;
  pax.visible=false;m.g.add(pax);m.pax=pax;return pax;}
// one taxi: it only comes when you wave for it, stops beside you, and takes you along the main street
{const m=carMesh(0x2fb89a);m.g.visible=false;m.rider.visible=true;const sign=new THREE.Mesh(new THREE.BoxGeometry(.4,.3,.95),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,.85,.05)}));sign.position.set(-.15,1.62,0);m.g.add(sign);
  paxMesh(m,m.seatX-.62);   // a neighbour riding in the back, behind the empty front seat (coloured like them when they get in)
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;tag.textContent='叭叭！';$('tags').appendChild(tag);
  cars.push(Object.assign(m,{sign,dir:0,z:0,x:0,h:0,v:0,on:false,t:1e9,wait:0,honk:0,tag,box:[0,0,0,0],hl:2.1,hw:.92,taxi:true,busDir:1,stopX:0,served:true,dwell:0,dest:null}));}
const taxi=cars[cars.length-1];
// the garage's delivery driver: when you phone for your car, a copy of it drives up the main street and pulls up beside you; then your real car takes its place
{const m=carMesh(0xf2c23d);m.g.visible=false;m.rider.visible=true;const tag=document.createElement('div');tag.className='tag';tag.hidden=true;tag.textContent='叭叭！';$('tags').appendChild(tag);
  cars.push(Object.assign(m,{dir:0,z:0,x:0,h:0,v:0,on:false,t:1e9,wait:0,honk:0,tag,box:[0,0,0,0],hl:2.1,hw:.92,valet:true,busDir:1,stopX:0,served:true,dwell:0,swap:false}));}
const valet=cars[cars.length-1];
// the ice-cream van: by day, when it is dry, it comes along now and then, parks by the park for a bit and plays its tune
{const m=carMesh(0xffb7d5,'van');m.g.visible=false;m.rider.visible=true;const cone=new THREE.Mesh(new THREE.ConeGeometry(.22,.5,10),new THREE.MeshStandardMaterial({color:0xe2b06a,roughness:.8}));cone.rotation.x=Math.PI;cone.position.set(m.roofX,m.roofY+.25,0);m.g.add(cone);
  const sc=new THREE.Mesh(new THREE.SphereGeometry(.26,12,10),new THREE.MeshStandardMaterial({color:0xfff4f8,roughness:.6}));sc.position.set(m.roofX,m.roofY+.65,0);m.g.add(sc);
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;tag.textContent='叭叭！';$('tags').appendChild(tag);
  cars.push(Object.assign(m,{dir:0,z:0,x:0,h:0,v:0,on:false,t:70,wait:0,honk:0,tag,box:[0,0,0,0],hl:2.1,hw:.92,van:true,busDir:1,stopX:21.5+2.1,served:false,dwell:0,sold:0,jing:0}));}
const iceVan=cars[cars.length-1];
// --- the rubbish truck: every evening at half past six it plays its tune and crawls along the street, once each way. People at home carry a bag out to the kerb, wait for it, and go back in. ---
{const m=carMesh(0xf2c23d,'pickup');m.g.visible=false;m.rider.visible=true;const wm=new THREE.MeshStandardMaterial({color:0xf3efe2,roughness:.6}),dk=new THREE.MeshStandardMaterial({color:0x3a3d42,roughness:.7});
  const add3=(w,h,d,mat,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(x,y,z);b.castShadow=true;m.g.add(b);};
  add3(1.5,1.0,1.74,wm,-1.2,1.5,0);add3(1.52,.16,1.76,m.paint,-1.2,1.25,0);add3(.42,.8,1.6,dk,-2.12,1.15,0);add3(.3,.1,.5,new THREE.MeshBasicMaterial({color:0xffc24a}),-.1,1.56,0);   // the white body, a yellow band, the dark hopper at the back, an amber light
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;tag.textContent='叭叭！';$('tags').appendChild(tag);
  cars.push(Object.assign(m,{dir:0,z:0,x:0,h:0,v:0,on:false,t:1e9,wait:0,honk:0,tag,box:[0,0,0,0],hl:2.3,hw:.92,truck:true,busDir:1,pass:0,dwell:0,jing:0}));}
const trashTruck=cars[cars.length-1];let trashDay=-1,trashCall=false,trashMine=-1;
function trashTune(x,z){const v=.11*hear(x,z,55);[523,659,784,659,880,784,659,523].forEach((f,i)=>setTimeout(()=>tone(f,.3,v,'sine'),i*260));}
function trashStep(){const c=trashTruck;if(!trashCall&&trashDay!==day&&clock>=18.5&&clock<19.2){trashDay=day;trashCall=true;c.busDir=1;c.pass=0;c.t=14;if(inWorld(pos.x,pos.z,0))say('♪ 遠遠傳來垃圾車的音樂。在家的鄰居會提垃圾到路邊等。你也可以站到大馬路的路邊等它來。',true);}
  if(trashCall&&!c.on&&c.t>1e8)trashCall=false;}
function truckTurn(c){const nd=-c.busDir,R2=ROUTES[nd>0?'east':'west'],sx=-nd*76,sz=R2[0][1];if(cars.some(o=>o!==c&&o.on&&Math.abs(o.z-sz)<1.6&&Math.abs(o.x-sx)<16)){c.v=0;return;}
  c.busDir=nd;c.route=R2;c.stops=STOPS[nd>0?'east':'west'];c.wi=1;c.x=sx;c.z=sz;c.h=nd>0?0:Math.PI;c.v=2.8;c.dwell=0;c.dir=nd;c.pass=1;}

// the south line: a teal bus that stops by the park, turns down the side street and stops there, then goes on round the block and stops on the south road
const SIDE_STOP=38.2,SOUTH_STOP=4;   // where its middle stops: a z on the side street, an x on the south road
{const m=busMesh(0x2f9fb0);m.g.visible=false;const tag=document.createElement('div');tag.className='tag';tag.hidden=true;tag.textContent='叭叭！';$('tags').appendChild(tag);
  cars.push(Object.assign(m,{dir:1,busDir:1,z:0,x:0,h:0,v:0,on:false,t:24,wait:0,honk:0,tag,box:[0,0,0,0],hl:3.5,hw:1.17,bus:true,line:'south',home:1,stopX:BUS_STOP[1],dwell:0,served:false,served2:false,served3:false}));}
const kerbX=(x,dir)=>x>ZEBRA[0]-3&&x<ZEBRA[1]+3?(dir>0?ZEBRA[1]+3.5:ZEBRA[0]-3.5):x>LP.west.x0-3&&x<LP.zebraMain+3?(dir>0?LP.zebraMain+3.5:LP.west.x0-3.5):x;      // never pull up on the zebra crossing: go just past it
const busAt=dir=>dir===2?cars.some(c=>c.line==='south'&&c.on&&c.dwell>0&&c.served2&&!c.served3):cars.some(c=>c.bus&&c.busDir===dir&&c.on&&c.dwell>0&&!c.served2);
// --- the traffic light at the zebra crossing ---
// One clock runs it: cars get green, then yellow, then red while the walkers get their green figure.
let sigCars='g',sigWalk=false;const SIG={r:new THREE.MeshBasicMaterial(),y:new THREE.MeshBasicMaterial(),g:new THREE.MeshBasicMaterial(),walk:new THREE.MeshBasicMaterial(),stop:new THREE.MeshBasicMaterial()};
(function(){cur=scene;
  [[ZEBRA[0]-.5,ST.z0-.2],[ZEBRA[1]+.5,ST.z1+.2]].forEach(p=>{
    cyl(.06,.08,3.4,M.steel,p[0],1.7,p[1],10);box(.3,.95,.3,M.black,p[0],3.6,p[1]);
    [['r',3.9],['y',3.6],['g',3.3]].forEach(q=>[-1,1].forEach(k=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.1,16),SIG[q[0]]);m.position.set(p[0]+k*.152,q[1],p[1]);m.rotation.y=k*Math.PI/2;scene.add(m);}));   // lamps for the cars, facing both ways
    box(.22,.5,.16,M.black,p[0],2.3,p[1]);
    [['stop',2.42],['walk',2.18]].forEach(q=>[-1,1].forEach(k=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.14,.18),SIG[q[0]]);m.position.set(p[0],q[1],p[1]+k*.082);m.rotation.y=k>0?0:Math.PI;scene.add(m);}));   // red and green figure for walkers
    colliders.push([p[0]-.1,p[0]+.1,p[1]-.1,p[1]+.1]);});
})();
// after a sudden stop the driver leans on the horn and says what made them stop: you on foot, you cutting in, the dog, or something else
let missSaid=-1e9;
function nearMiss(c,fx,fz){const ah=(x,z)=>{const dx=x-c.x,dz=z-c.z,d=dx*fx+dz*fz;return d>0&&d<11&&Math.abs(-dx*fz+dz*fx)<2.2;};
  const P=[['嚇死我了！走路要看車啦！','哇！小心！這裡是馬路耶！','差一點就撞到了，過馬路要走斑馬線喔！'],['你怎麼突然切到我前面啦！','開車不要突然停在我前面！'],['小狗！快回人行道上去！'],['哇！好險！']];
  const who=!ride&&ah(pos.x,pos.z)?0:ride&&ah(ride.x,ride.z)?1:pets.some(d=>ah(d.x,d.z))?2:3;
  c.honk=2.4;c.yellT=2.4;c.yellTxt=P[who][Math.floor(Math.random()*P[who].length)];sfxHonk(c.x,c.z);
  if(who===1&&ride===rides[0])safeBreak('害別的車急煞');
  {const W=[['好險！差一點就撞到了……','哇，嚇我一跳！'],['你沒事吧？走路要看車喔！','好險！你要小心一點啦！']];   // someone on the pavement nearby saw it
    for(const n of people){if(n.hidden||n.lie||n.react||n.sit||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-c.x,n.pos.z-c.z)>16)continue;const L=W[who===0&&n.like>=1?1:0];react(n,L[Math.floor(Math.random()*L.length)],2.2,null);stats.missSeen=(stats.missSeen||0)+1;break;}}
  if(who<2){stats.nearMiss=(stats.nearMiss||0)+1;const t=performance.now()/1000;if(t-missSaid>30){missSaid=t;say(who?'那台車為了不撞到你急煞車了！變換車道前要先看後面、打方向燈。':'差一點被車撞到！過馬路要走斑馬線，綠燈的時候再走。');}}}
let sigHold=null;   // tests can pin the light to one colour
function updateSignal(t){const u=t%36;
  sigCars=sigHold||(u<19?'g':u<22?'y':'r');sigWalk=u>22.6&&u<32.5;
  if(power.out){sigCars='o';sigWalk=false;for(const k in SIG)SIG[k].color.setRGB(.06,.06,.06);return;}   // a blackout: every lamp dark ('o' = off). Drivers treat the crossing like a stop sign, walkers wait for a gap
  SIG.r.color.setRGB(sigCars==='r'?6:.12,.02,.02);SIG.y.color.setRGB(sigCars==='y'?5:.1,sigCars==='y'?3.6:.08,.02);SIG.g.color.setRGB(.02,sigCars==='g'?5:.1,sigCars==='g'?1.6:.04);
  const blink=u>30&&Math.floor(u*3)%2;SIG.walk.color.setRGB(.02,sigWalk&&!blink?4:.08,sigWalk&&!blink?1.4:.03);SIG.stop.color.setRGB(sigWalk?.1:5,.02,.02);}
// should this walker hold back at the kerb? At the zebra they obey the light; anywhere else they wait for a gap in the cars.
function carDanger(n,q){
  if(onAnyRoad(n.pos.x,n.pos.z))return false;                                             // already crossing
  const dx=q[0]-n.pos.x,dz=q[1]-n.pos.z,L=Math.hypot(dx,dz)||1,sx=n.pos.x+dx/L*.45,sz=n.pos.z+dz/L*.45;
  if(!onAnyRoad(sx,sz))return false;                                                      // the next half step is not onto a road
  if(sigCars!=='o'&&onRoad(sz)&&n.pos.x>ZEBRA[0]&&n.pos.x<ZEBRA[1]){n.waitWhy='等紅綠燈';return!sigWalk;}
  n.waitWhy=sigCars==='o'&&onRoad(sz)&&n.pos.x>ZEBRA[0]&&n.pos.x<ZEBRA[1]?'紅綠燈沒電，等車子過':'等車子過';
  for(const c of cars){if(!c.on||c.v<1)continue;const fx=Math.cos(c.h),fz=-Math.sin(c.h),rx=n.pos.x-c.x,rz=n.pos.z-c.z,ahead=rx*fx+rz*fz;   // works for cars on either street
    if(ahead>-2.5&&ahead<c.v*4+4&&Math.abs(-rx*fz+rz*fx)<6)return true;}
  for(const P of parked){if(!P.c.g.visible)continue;const v=P.away?(P.t>2.1&&P.t<9?P.lv||0:0):(P.back!=null&&P.back<5?P.rv||0:0);if(v<1)continue;   // a neighbour driving out or home counts as traffic too
    const S=!!P.m.side,dir=S?1:P.m.south?1:-1,fx=S?0:dir,fz=S?dir:0,G=P.c.g.position,rx=n.pos.x-G.x,rz=n.pos.z-G.z,ahead=rx*fx+rz*fz;
    if(ahead>-2.5&&ahead<v*4+4&&Math.abs(-rx*fz+rz*fx)<6)return true;}
  if(ride&&!ride.S.water&&!ride.away&&Math.abs(ride.v)>1.5){const v=Math.abs(ride.v),sg=Math.sign(ride.v),fx=Math.cos(ride.h)*sg,fz=-Math.sin(ride.h)*sg,rx=n.pos.x-ride.x,rz=n.pos.z-ride.z,ahead=rx*fx+rz*fz;   // and so do you, driving or riding towards them
    if(ahead>-2.5&&ahead<v*3+4&&Math.abs(-rx*fz+rz*fx)<5){if(!n.waitYou){n.waitYou=true;stats.npcWaitYou=(stats.npcWaitYou||0)+1;}return true;}}
  if(ride&&!ride.S.water&&!ride.away&&ride.kind!=='bike'&&Math.abs(ride.v)<.5&&!n.react&&performance.now()-(n.yieldAt||-1e9)>30000){const fx=Math.cos(ride.h),fz=-Math.sin(ride.h),rx=n.pos.x-ride.x,rz=n.pos.z-ride.z,ahead=rx*fx+rz*fz;   // you have stopped your car just short of where they cross: a wave of thanks as they step out
    if(ahead>2.5&&ahead<14&&Math.abs(-rx*fz+rz*fx)<4){n.yieldAt=performance.now();stats.yieldPed=(stats.yieldPed||0)+1;if(n.like>=0){n.like=Math.min(5,n.like+.03);if(!n.o.kid){stats.yieldPedDay=day;stats.yieldPedWho=n.o.name;}}
      react(n,n.o.kid?'謝謝叔叔阿姨停車讓我過！':n.like<0?'……（點了一下頭，快步走過去）':'謝謝你停下來讓我過～',2.2,n.like<0?null:'wave');
      if(!toldYieldPed){toldYieldPed=true;say('🚶 你把車停下來讓'+n.o.name+'先過馬路，對方揮手跟你說謝謝。',true);}}}
  n.waitYou=false;return false;
}
let toldYieldPed=false;
// --- routes: every car follows a list of points. Some go straight along the main street, some turn at the junction. ---
// The side street joins the main street from the south between x = JX0 and JX1 (a T-junction).
const LN={e:ST.z1-1.75,w:ST.z0+1.75,n:JX1-1.75,s:JX0+1.75};   // lane middles: east/west-bound (a z), north/south-bound (an x)
const ROUTES={
  east:[[-105,LN.e],[105,LN.e]],
  west:[[105,LN.w],[-105,LN.w]],
  northLeft:[[LN.n,110],[LN.n,16],[53.4,11.2],[50.6,8.7],[46,LN.w],[-105,LN.w]],      // up the side street, left onto the main street
  northRight:[[LN.n,110],[LN.n,15.6],[55.1,12.3],[58.8,LN.e],[105,LN.e]],
  eastSouth:[[-105,LN.e],[46.4,LN.e],[49.9,12.3],[LN.s,15.6],[LN.s,110]],            // along the main street, right into the side street
  westSouth:[[105,LN.w],[58.6,LN.w],[54.2,8.8],[51.7,11.6],[LN.s,16],[LN.s,110]]
};
// --- round the block: the lanes of the two new roads (keep to the right, like everywhere else), and two routes that use them ---
const BL={ws:LP.west.x0+1.75,wn:LP.west.x1-1.75,se:LP.south.z1-1.75,sw:LP.south.z0+1.75};   // south/north-bound on the west road (an x), east/west-bound on the south road (a z)
// a smooth corner: heading (ax,az) along one lane until (x,z), where it crosses the next one, then heading (bx,bz)
const bend=(x,z,ax,az,bx,bz)=>[0,1/3,2/3,1].map(t=>{const R=4.8,a=(1-t)*(1-t),b=t*t;return[x-ax*R*a+bx*R*b,z-az*R*a+bz*R*b];});
ROUTES.westBlock=[[105,LN.w],...bend(BL.ws,LN.w,-1,0,0,1),...bend(BL.ws,BL.se,0,1,1,0),...bend(LN.n,BL.se,1,0,0,-1),...ROUTES.northRight.slice(1)];   // left into the west road, round the block, out to the east
ROUTES.eastBlock=[...ROUTES.eastSouth.slice(0,4),...bend(LN.s,BL.sw,0,1,-1,0),...bend(BL.wn,BL.sw,-1,0,0,-1),...bend(BL.wn,LN.w,0,-1,-1,0),[-105,LN.w]];   // right into the side street, round the block the other way, out to the west
// the junction lights. Four turns take the junction one after another, with everything red for a moment in between
// so the middle can empty: eastbound and westbound together, then westbound plus its left turn, then the side street.
let jE='g',jW='g',jWL='r',jS='r';
const JS={};for(const k of['e','w','s'])for(const c of['r','y','g'])JS[k+c]=new THREE.MeshBasicMaterial();
(function(){cur=scene;
  const head=(x,z,pre,ry)=>{cyl(.06,.08,3.4,M.steel,x,1.7,z,10);box(.3,.95,.3,M.black,x,3.6,z);
    [['r',3.9],['y',3.6],['g',3.3]].forEach(q=>[0,Math.PI].forEach(a=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.1,16),JS[pre+q[0]]);m.rotation.y=ry+a;m.position.set(x+Math.sin(ry+a)*.152,q[1],z+Math.cos(ry+a)*.152);scene.add(m);}));
    colliders.push([x-.1,x+.1,z-.1,z+.1]);};
  head(JX0-2.2,ST.z1+.4,'e',Math.PI/2);head(JX1+1.2,ST.z0-.4,'w',Math.PI/2);head(JX1+.5,ST.z1+2.4,'s',0);   // (the eastbound one stands level with the stop line, clear of the inside of the right turn)
})();
function updateJunction(t){const u=(t+11)%52,ph=(a,g,y)=>u>=a&&u<g?'g':u>=g&&u<y?'y':'r';
  jE=ph(0,17,20);jW=ph(0,31,34);jWL=ph(22.5,31,34);jS=ph(36.5,47,50);                // gaps (20-22.5, 34-36.5, 50-52) are all-red
  if(power.out){jE=jW=jWL=jS='o';for(const k in JS)JS[k].color.setRGB(.06,.06,.06);return;}
  const lamp=(m,on,r,g,b)=>m.color.setRGB(on?r:.1,on?g:.04,on?b:.03);
  for(const q of[['e',jE],['w',jW],['s',jS]]){lamp(JS[q[0]+'r'],q[1]==='r',6,.02,.02);lamp(JS[q[0]+'y'],q[1]==='y',5,3.6,.02);lamp(JS[q[0]+'g'],q[1]==='g',.02,5,1.6);}}
// --- the lights where the two new roads meet the old ones (the main street by the west road, the side street by the south road) ---
// At each, the old road ("a") has green most of the time, then the new road ("b"), with everything red in between.
const LJ=[{off:7,a:'g',b:'r'},{off:27,a:'g',b:'r'}];for(const J of LJ)for(const k of['a','b'])J['m'+k]={r:new THREE.MeshBasicMaterial(),y:new THREE.MeshBasicMaterial(),g:new THREE.MeshBasicMaterial(),walk:new THREE.MeshBasicMaterial(),stop:new THREE.MeshBasicMaterial()};
(function(){cur=scene;const W=LP.west,R=LP.south;
  const pole=(x,z)=>{cyl(.06,.08,3.4,M.steel,x,1.7,z,10);colliders.push([x-.1,x+.1,z-.1,z+.1]);};
  const lamps=(x,z,m,ry)=>{box(.3,.95,.3,M.black,x,3.6,z);[['r',3.9],['y',3.6],['g',3.3]].forEach(q=>[0,Math.PI].forEach(a=>{const o=new THREE.Mesh(new THREE.CircleGeometry(.1,16),m[q[0]]);o.rotation.y=ry+a;o.position.set(x+Math.sin(ry+a)*.152,q[1],z+Math.cos(ry+a)*.152);scene.add(o);}));};
  const man=(x,z,m,ry)=>{box(.22,.5,.22,M.black,x,2.3,z);[['stop',2.42],['walk',2.18]].forEach(q=>[0,Math.PI].forEach(a=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(.14,.18),m[q[0]]);o.rotation.y=ry+a;o.position.set(x+Math.sin(ry+a)*.112,q[1],z+Math.cos(ry+a)*.112);scene.add(o);}));};
  const[A,B]=LJ,head=(x,z,m,ry)=>{pole(x,z);lamps(x,z,m,ry);};
  // main street x west road. A walk figure shows the light of the road you are about to cross.
  head(W.x0-2.2,ST.z1+.4,A.ma,Math.PI/2);head(LP.zebraMain+1.9,ST.z0-.4,A.ma,Math.PI/2);man(LP.zebraMain+1.9,ST.z0-.4,A.ma,0);
  head(W.x1+.5,LP.zebraWest+2.1,A.mb,0);man(W.x1+.5,LP.zebraWest+2.1,A.mb,Math.PI/2);
  pole(LP.zebraMain-1.2,ST.z1+1.7);man(LP.zebraMain-1.2,ST.z1+1.7,A.ma,0);pole(W.x0-.5,LP.zebraWest);man(W.x0-.5,LP.zebraWest,A.mb,Math.PI/2);
  // side street x south road
  head(JX0-1.2,LP.zebraSide-2.1,B.ma,0);man(JX0-1.2,LP.zebraSide-2.1,B.ma,Math.PI/2);head(JX1+1.2,R.z1+2.4,B.ma,0);
  head(LP.zebraSouth-2.2,R.z1+.4,B.mb,Math.PI/2);man(LP.zebraSouth-2.2,R.z1+.4,B.mb,0);
  pole(JX1+.6,LP.zebraSide);man(JX1+.6,LP.zebraSide,B.ma,Math.PI/2);pole(LP.zebraSouth+2.2,R.z0-1);man(LP.zebraSouth+2.2,R.z0-1,B.mb,0);   // set back a metre: this is the inside of a right turn, and a car cutting it a little used to stop dead on the post
})();
function updateLoopLights(t){const lit=(m,on,r,g,b)=>m.color.setRGB(on?r:.1,on?g:.04,on?b:.03);
  for(const J of LJ){const u=(t+J.off)%40;
    J.a=u<20?'g':u<23?'y':'r';J.b=u>=25&&u<35?'g':u>=35&&u<38?'y':'r';
    for(const k of['a','b']){const m=J['m'+k];
      if(power.out){J[k]='o';for(const c in m)m[c].color.setRGB(.06,.06,.06);continue;}
      const walk=k==='a'?u>=24&&u<35:u>=1&&u<18;   // walk across a road only while its cars are held
      lit(m.r,J[k]==='r',6,.02,.02);lit(m.y,J[k]==='y',5,3.6,.02);lit(m.g,J[k]==='g',.02,5,1.6);lit(m.walk,walk,.02,4,1.4);lit(m.stop,!walk,5,.02,.02);}}}
// the stop lines of the new lights, for each way of travelling
const loopE={p:[LP.west.x0-2.6,LN.e],st:()=>LJ[0].a,j:[LP.west.x1,ST.z1]},loopW={p:[LP.zebraMain+2.6,LN.w],st:()=>LJ[0].a,j:[LP.west.x1,ST.z1]},
  loopS={p:[LN.s,LP.zebraSide-2.6],st:()=>LJ[1].a,j:[JX0,LP.south.z0]},loopN={p:[LN.n,LP.south.z1+2.8],st:()=>LJ[1].a,j:[JX0,LP.south.z1]};
const mainLines=dir=>dir>0?[[loopE.p[0],loopE.st],[ZEBRA[0]-.7,()=>sigCars],[JX0-2.6,()=>jE]]:[[JX1+2.6,()=>jW],[ZEBRA[1]+.7,()=>sigCars],[loopW.p[0],loopW.st]];
// where each route has to stop, and which light it watches
const JC=[(JX0+JX1)/2,ST.z1];
const zebraE={p:[ZEBRA[0]-.7,LN.e],st:()=>sigCars},zebraW={p:[ZEBRA[1]+.7,LN.w],st:()=>sigCars};
const STOPS={east:[loopE,zebraE,{p:[JX0-2.6,LN.e],st:()=>jE,j:JC}],eastSouth:[loopE,zebraE,{p:[JX0-2.6,LN.e],st:()=>jE,j:JC},loopS],
  west:[{p:[JX1+2.6,LN.w],st:()=>jW,j:JC},zebraW,loopW],westSouth:[{p:[JX1+2.6,LN.w],st:()=>jWL,j:JC},loopS],
  northLeft:[loopN,{p:[LN.n,ST.z1+2.6],st:()=>jS,j:JC},zebraW,loopW],northRight:[loopN,{p:[LN.n,ST.z1+2.6],st:()=>jS,j:JC}]};
// the block routes: the new roads' own stop lines, and turning left off the main street gives way to whoever is coming the other way
const comingEast=()=>cars.some(o=>o.on&&o.v>1.5&&Math.cos(o.h)>.9&&Math.abs(o.z-LN.e)<1.5&&o.x>LP.west.x0-22&&o.x<LP.west.x1-.5);
const turnW={p:loopW.p,st:()=>LJ[0].a==='g'&&comingEast()?'r':LJ[0].a,j:loopW.j},
  blockS={p:[LP.zebraSouth-2.6,BL.se],st:()=>LJ[1].b,j:[JX0,(LP.south.z0+LP.south.z1)/2]},blockN={p:[BL.wn,LP.zebraWest+2.1],st:()=>LJ[0].b,j:[(LP.west.x0+LP.west.x1)/2,ST.z1]};
STOPS.westBlock=[STOPS.west[0],zebraW,turnW,blockS,STOPS.northRight[1]];
STOPS.eastBlock=[...STOPS.eastSouth,blockN];
const onAnyRoad=(x,z)=>onRoad(z)||(x>JX0&&x<JX1&&z>=ST.z1)||(x>LP.west.x0&&x<LP.west.x1&&z>=ST.z1&&z<=LP.south.z1)||(z>LP.south.z0&&z<LP.south.z1&&x>LP.west.x0&&x<JX1);
// rush hour: on weekday mornings (7 to 9) and evenings (5 to 7) the cars come round far more often
const rushK=()=>!isWeekend()&&((clock>=7&&clock<9)||(clock>=17&&clock<19))?.38:1;
function startCar(c){
  if(c.van&&(dark>.45||rainOn))return false;                                          // no ice cream at night or in the rain
  if(typeof typhoonNow==='function'&&typhoonNow()&&(c.bus||c.line||c.taxi||c.van||(!c.truck&&!c.valet&&Math.random()<.75)))return false;   // a typhoon day: buses and taxis are off the road, and only a few cars go out
  const name=c.taxi&&c.sidePick?'eastSouth':c.van?'east':c.line==='south'?'eastBlock':c.bus||c.taxi||c.valet||c.truck?(c.busDir>0?'east':'west'):['east','west','east','west','northLeft','northRight','eastSouth','westSouth','westBlock','eastBlock','westBlock','eastBlock'][Math.floor(Math.random()*12)];
  const R=ROUTES[name];if(cars.some(o=>o!==c&&o.on&&Math.hypot(o.x-R[0][0],o.z-R[0][1])<24))return false;
  c.parkX=null;c.parkDone=false;c.dwellP=0;c.orderCar=false;c.courier=null;                                                     // now and then an ordinary car is only going as far as a house on the street: it pulls up, hazards on, and waits a while
  if(!c.bus&&!c.taxi&&!c.van&&!c.valet&&!c.truck&&!c.line&&(name==='east'||name==='west')&&Math.random()<.3){for(let k=0;k<6;k++){const x=rnd(-30,38);if(x>-4&&x<8)continue;c.parkX=x;break;}}
  if(!c.bus&&!c.taxi&&!c.van&&!c.valet&&!c.truck&&!c.line)orderCarPick(c,name);
  c.route=R;c.stops=STOPS[name];c.wi=1;c.x=R[0][0];c.z=R[0][1];c.h=Math.atan2(-(R[1][1]-c.z),R[1][0]-c.x);c.v=CAR_SPEED;c.on=true;c.g.visible=true;c.off=0;c.passing=false;c.X=c.Z=null;c.rideWait=0;c.blockT=0;c.slipT=c.slipN=0;c.slipBy=c.blk=null;c.still=0;c.broke=false;c.hold=0;c.served=!!(c.taxi||c.valet)&&c.served;if(c.taxi&&!onBus&&!c.sidePick){c.sideZ=null;c.sideN=false;}c.uturn=null;c.served2=c.served3=false;c.dwell=0;return true;
}
// you are aboard: the bus goes round the block off the end of the street and comes back the other way
function busTurn(c){const nd=-c.busDir,R2=ROUTES[nd>0?'east':'west'],sx=-nd*76,sz=R2[0][1];
  if(cars.some(o=>o!==c&&o.on&&Math.abs(o.z-sz)<1.6&&Math.abs(o.x-sx)<16)){c.v=0;return;}          // wait for a gap in the other lane
  c.busDir=nd;if(c.bus)c.stopX=BUS_STOP[nd];c.served2=false;c.route=R2;c.stops=STOPS[nd>0?'east':'west'];c.wi=1;c.x=sx;c.z=sz;c.h=nd>0?0:Math.PI;c.v=CAR_SPEED;c.served=false;c.dwell=0;c.dir=nd;
  if(c.taxi&&c.sideZ!=null){c.served=true;if(nd>0)taxiSideRoute(c);}                     // a taxi taking you down the side street: no stop on the main street, turn right at the junction
  camera.position.set(c.x-nd*9,4.6,c.z);say(c.taxi?'計程車在街尾掉頭，往回開。':'公車在街尾繞了一圈，現在往回開，下一站是對面的公車站。');}
// you are still aboard when the south line leaves town to the west: it comes round again from that end and starts its loop over
function southAgain(c){const R=ROUTES.eastBlock,sx=R[0][0],sz=R[0][1];if(cars.some(o=>o!==c&&o.on&&Math.abs(o.z-sz)<1.6&&Math.abs(o.x+76)<16)){c.v=0;return;}
  c.busDir=1;c.stopX=BUS_STOP[1];c.served=c.served2=c.served3=false;c.route=R;c.stops=STOPS.eastBlock;c.wi=1;c.x=-76;c.z=sz;c.h=0;c.v=CAR_SPEED;c.dwell=0;c.dir=1;
  camera.position.set(c.x-9,4.6,c.z);say('南線公車繞回街的西邊，又從頭開一圈。');}
let carClock=0;
for(const H of houses){const f=H.front;if(!f||H.lot.tpl==='shop')continue;const side=Math.abs(f.dz)<.5;                 // a place at the kerb for each house, on whichever street it faces, where its people wait with their rubbish
  ACT['trash'+H.id]={type:'trash',ap:side?[f.dx>0?JX0-.55:JX1+.55,f.z]:[f.x,f.dz>0?ST.z0-.55:ST.z1+.55],yaw:side?(f.dx>0?Math.PI/2:-Math.PI/2):(f.dz>0?0:Math.PI),pose:'idle',label:'提著垃圾等垃圾車',shared:true,house:H.id,owner:-1,room:null};}
function trashDone(n){n.need.care=Math.min(1,n.need.care+.25);endGoal(n,true);react(n,n.o.playful>.5?'丟進去囉！咻～':'好，垃圾丟好了。',1.8,null);}
const cv3=new THREE.Vector3();
// cars standing in a ring, each waiting for the next (a bus caught in the junction when the lights changed and a car turning in front of it, say): none of them would ever move
// again. Follow who waits for whom from c; if it comes back round to c, the one whose blocker is furthest off to its side goes first, or the next one if that got it nowhere (c.slipN: tries since it last moved; c.blk: the car it has stopped for, null at a red light)
function standoff(c){const side=q=>{const o=q.blk;return Math.abs(-(o.x-q.x)*Math.sin(-q.h)+(o.z-q.z)*Math.cos(q.h))-20*(q.slipN||0);};let best=c,bs=side(c),p=c.blk;
  for(let n=0;p!==c;n++){if(n>12||!p.on||!p.blk||p.v>.1||p.slipT>0)return false;const s=side(p);if(s>bs+.01||s>bs-.01&&cars.indexOf(p)<cars.indexOf(best)){best=p;bs=s;}p=p.blk;}
  return best===c;}
function updateCars(dt){
  trashStep();
  carClock+=dt;const now=carClock;updateSignal(now);updateJunction(now);updateLoopLights(now);          // the lights run on game time, so they pause when the game does
  for(const c of cars){
    if(!c.on){c.t-=dt;if(c.t<=0&&!startCar(c))c.t=2;continue;}
    if(c.giveT>0)c.giveT-=dt;
    if(c.towing){c.v=0;continue;}
    if(c.uturn){taxiTurnStep(c,dt);continue;}                                                          // the taxi turning round in the side street                                                                   // on the tow truck's hook: the tow moves it, but other cars still see it
    // steer toward the next point on the route
    if(c===onBus&&c.dir!==0&&c.x*c.busDir>76){busTurn(c);continue;}                    // with you aboard the bus turns back just outside town
    if(c.truck&&c.pass===0&&c.dir!==0&&c.x*c.busDir>76){truckTurn(c);continue;}               // the rubbish truck comes back down the other side
    let tp=c.route[c.wi],dist=Math.hypot(tp[0]-c.x,tp[1]-c.z);
    if(dist<1.6+c.v*.12){c.wi++;if(c.wi>=c.route.length){
      if(c===onBus){c.wi--;if(c.line==='south')southAgain(c);else busTurn(c);continue;}     // (wi-- keeps a valid point to aim at if the turn has to wait for a gap)
      if(c.bus){c.busDir=c.home;c.stopX=BUS_STOP[c.home];}
      if(c.truck&&c.pass<3){const name=c.pass===1?'eastSouth':'northLeft',R2=ROUTES[name];c.pass=c.pass===1?2:3;c.route=R2;c.stops=STOPS[name];c.wi=1;c.x=R2[0][0];c.z=R2[0][1];c.h=Math.atan2(-(R2[1][1]-c.z),R2[1][0]-c.x);c.v=2.8;c.dwell=0;continue;}   // the rubbish truck's round: east along the main street, back west, then down the side street and back up it
      c.on=false;c.g.visible=false;c.tag.hidden=true;c.t=c.taxi||c.truck||c.valet?1e9:c.van?rnd(150,260):c.line?rnd(45,75):c.bus?rnd(14,26):rnd(4,14)*(1+dark*1.5)*rushK();continue;}tp=c.route[c.wi];}
    const turn=angDiff(Math.atan2(-(tp[1]-c.z),tp[0]-c.x),c.h),maxT=(c.v/3.3+.05)*dt;c.h+=Math.max(-maxT,Math.min(maxT,turn));
    const fx=Math.cos(c.h),fz=-Math.sin(c.h),px0=c.x+fx*c.hl,pz0=c.z+fz*c.hl;c.dir=Math.abs(fx)>.9&&onRoad(c.z)?Math.sign(fx):0;   // dir: +1/-1 while running along the main street, 0 otherwise
    let gap=1e9;
    const off=c.off||0,see=(x,z,half)=>{const dx=x-px0,dz=z-pz0,d=dx*fx+dz*fz;if(d>-.6&&d<gap&&Math.abs(-dx*fz+dz*fx+off)<half)gap=d;};   // something ahead, within `half` metres either side of my line (my line moves over with me while I am overtaking)
    // your own vehicles count too: the one you are driving, and any you have left standing in the road. A car stops behind one, and if nothing is coming it pulls out and goes round
    let nearRd=1e9,rideGap=1e9;{const g0=gap;gap=1e9;const ghost=c.rideWait>28;
      for(const rd of rides){if(rd.away||rd.S.water)continue;const mine=rd===ride;if(!mine&&!onAnyRoad(rd.x,rd.z))continue;nearRd=Math.min(nearRd,Math.hypot(rd.x-c.x,rd.z-c.z));if(!mine&&ghost||mine&&(c.giveT>0||rd.S.pts.some(k=>{const x=rd.x+Math.cos(rd.h)*k,z=rd.z-Math.sin(rd.h)*k,dx=Math.max(c.box[0]-x,0,x-c.box[1]),dz=Math.max(c.box[2]-z,0,z-c.box[3]);return Math.hypot(dx,dz)<rd.S.R-.25;})))continue;   // (the car you are in, once this one has swung into it on a corner: it drives on, the way you may drive on (rideHit), or both would stand there)
       
        const rx=Math.cos(rd.h),rz=-Math.sin(rd.h);for(const k of[-1,0,1])see(rd.x+rx*k*rd.S.len,rd.z+rz*k*rd.S.len,1.6);}
      rideGap=gap;gap=Math.min(g0,gap);}
    if(towA.on&&towTruck&&towTruck.g.visible){const T=towTruck.g.position,o=towA.obj;for(const k of[-2.4,0,2.4])see(T.x+towA.dx*k,T.z+towA.dz*k,1.7);   // the tow truck and the car on its hook are in the road too
      if(o&&o!==c&&o.g)for(const k of[-2,0,2])see(o.g.position.x+towA.dx*k,o.g.position.z+towA.dz*k,1.7);}
    if(!ride&&onAnyRoad(pos.x,pos.z))see(pos.x,pos.z,3.3);                              // you, on foot on the road
    for(const d of pets)if(onAnyRoad(d.x,d.z))see(d.x,d.z,3.3);
    if(spill)for(const o of spill.o)if(!o.got&&onAnyRoad(o.x,o.z))see(o.x,o.z,1.6);         // and for an orange that has rolled into the road                        // drivers stop for the dog too
    for(const P of parked){const G=P.c.g;if(!G.visible||!((P.away&&P.t<9)||(!P.away&&P.back!=null)))continue;const gx=G.position.x,gz=G.position.z;const wx=Math.cos(G.rotation.y)*1.7,wz=-Math.sin(G.rotation.y)*1.7,inLane=P.away&&P.ls>7;   // under way in its lane it takes up its own length and no more: seen a lane wide, it stopped a car finishing its left turn at the junction while it waited itself for the next one turning, and the whole street stood still for good
      for(const q of inLane?[[0,0],[wx,wz],[-wx,-wz]]:[[0,0],[1.7,0],[-1.7,0],[0,1.7],[0,-1.7]])see(gx+q[0],gz+q[1],1.7);}   // a neighbour's car pulling out of (or into) its space is in the way too (1.7, not more: once it drives in its own lane, the lane beside it, 3.5 m over, must not see it, or three cars at the junction can wait for each other for good)
    for(const n of people){if(n.hidden||!onAnyRoad(n.pos.x,n.pos.z))continue;const A=ACT[n.act];if(n.phase==='at'&&A&&(A.type==='exit'||A.type==='trash'))continue;   // someone standing at a bus stop or waiting at the kerb is not crossing: drive on (or a queue at the stop jams the street for good)
      see(n.pos.x,n.pos.z,3.3);}
    c.still=c.v<.1?(c.still||0)+dt:0;if(c.v>1.5)c.slipN=0;let holdGap=1e9,blk=null,blkGap=1e9;if(c.slipT>0)c.slipT-=dt;                                  // the nearest thing ahead that is a car stopped by a bump or a breakdown: worth pulling out round, like one of yours
    for(const P of parked){if(!P.leftOut||!P.c.g.visible)continue;if((c.loWait||0)>20||P.loGo){P.loGo=true;if(Math.hypot(c.x-P.c.g.position.x,c.z-P.c.g.position.z)>25)c.loWait=0;continue;}const g0=gap,X=P.c.g.position.x,Z=P.c.g.position.z;gap=1e9;for(const q of[[0,0],[1.8,0],[-1.8,0]])see(X+q[0],Z+q[1],1.7);holdGap=Math.min(holdGap,gap);c.loWait=gap<8&&c.v<.3?(c.loWait||0)+dt:gap>20?0:(c.loWait||0);gap=Math.min(g0,gap);}   // stuck behind it for 20 s with no way round: like a jam behind your own car, the driver squeezes past (drives through it)   // a neighbour's car left in the road (you took their space): drive round it like a breakdown
    for(let k=0;k<cars.length;k++){const o=cars[k];if(o===c||!o.on)continue;
      if(c.slipT>0&&(o===c.slipBy||c.slipN>1&&o.v<.3&&Math.hypot(o.x-c.x,o.z-c.z)<8))continue;   // the one it was in a standoff with (standoff, above): it slips past, and on a second try past the others standing in the same knot too
      const ox=Math.cos(o.h),oz=-Math.sin(o.h),oX=o.X==null?o.x:o.X,oZ=o.Z==null?o.z:o.Z;const g1=gap;for(const q of[-1,0,1])see(oX+ox*o.hl*q,oZ+oz*o.hl*q,1.7);if(gap<g1&&(o.hold>1.5||o.dwellP>1))holdGap=gap;
      if(gap<g1&&(o.off||0)>1&&ox*fx+oz*fz<-.5)gap=Math.max(0,gap-14);if(gap<g1){blk=o;blkGap=gap;}}                 // someone overtaking is coming towards me in my lane: stop well short, so they have room to finish and pull back in
    for(const sp of c.stops){const st=sp.st();if(st==='g')continue;
      if(st==='o'){const dx=sp.p[0]-px0,dz=sp.p[1]-pz0,d=dx*fx+dz*fz;if(Math.abs(-dx*fz+dz*fx)>=2)continue;   // dark lights: stop at the line, wait a moment (and, at the junction, until nobody is driving across it), then go
        c.oDone=c.oDone||new Set();if(d<-.6){c.oDone.delete(sp);continue;}if(c.oDone.has(sp))continue;if(d<gap)gap=d;
        if(c.v<.2&&d<1.6){c.oWait=(c.oWait||0)+dt;const busy=sp.j&&cars.some(o=>o!==c&&o.on&&o.v>.8&&Math.hypot(o.x-sp.j[0],o.z-sp.j[1])<9);
          if(c.oWait>1.4&&!busy){c.oDone.add(sp);c.oWait=0;stats.darkStops=(stats.darkStops||0)+1;}}continue;}                     // red or yellow light: stop at the line (on yellow only if there is room to stop gently)
      const dx=sp.p[0]-px0,dz=sp.p[1]-pz0,d=dx*fx+dz*fz;if(d>(st==='y'?5:-.6)&&d<gap&&Math.abs(-dx*fz+dz*fx)<2)gap=d;}
    if(c.hold>0){c.hold-=dt;gap=0;}                                                                   // someone ran into it: the driver has stopped to sort it out
    if(c.bus||c.taxi||c.van||c.valet){const d=(c.stopX-px0)*c.busDir;                                          // a bus pulls up at its stop, waits with the doors open, then goes on
      if(c.dwell>0){c.dwell-=dt;gap=0;}
      else if(!c.served){if(d>-1&&d+1.3<gap)gap=d+1.3;if(c.v<.15&&Math.abs(d)<1.2){c.dwell=c.van?22:c.taxi?(onBus===c?3:25):6;c.served=true;sfxDoor(c.x,c.z);if(c.taxi)taxiStopped(c);if(c.van)vanArrived(c);if(c.valet)c.swap=true;}}
      if(c.van&&c.dwell>0){c.jing-=dt;if(c.jing<=0){c.jing=3.2;sfxJingle(c.x,c.z);}}}
    if(c.parkX!=null&&!c.parkDone&&c.dir){const d=(c.parkX-px0)*c.dir;
      if(c.dwellP>0){c.dwellP-=dt;gap=0;if(c.dwellP<=0){c.parkDone=true;stats.carsParked=(stats.carsParked||0)+1;}}
      else{if(d>-1&&d+1.3<gap)gap=d+1.3;if(c.v<.2&&Math.abs(d)<1.8)c.dwellP=rnd(12,30);}}
    if(c.truck){c.jing-=dt;if(c.jing<=0){c.jing=4.2;trashTune(c.x,c.z);}                                 // it never stops playing its tune
      const along=(x,z)=>(x-c.x)*fx+(z-c.z)*fz,beside=(x,z)=>Math.abs(-(x-c.x)*fz+(z-c.z)*fx)<3.4;
      if(!(c.dwell>0)&&trashMine!==day&&!ride&&!onBus&&!aloft&&beside(pos.x,pos.z)&&!myRoom()){const d=along(pos.x,pos.z);        // you, waiting at the kerb like everyone else
        if(d>-1&&d<9&&d+.3<gap)gap=Math.max(1.3,d+.3);
        if(c.v<.25&&d<1.6&&d>-2.4){trashMine=day;c.dwell=2.4;sfxDoor(c.x,c.z);stats.trash=(stats.trash||0)+1;addRep(1);sfxCoin();say('你把垃圾丟上垃圾車了。清潔隊員跟你點點頭：「謝謝配合！」名聲 +1。（一天一次）');}}
      if(c.dwell>0){c.dwell-=dt;gap=0;}else for(const n of people){if(n.hidden||!n.goal||n.goal.id!=='trash'||n.phase!=='at'||!beside(n.pos.x,n.pos.z))continue;
        const d=along(n.pos.x,n.pos.z);if(d>-1&&d<9&&d+.3<gap)gap=Math.max(1.3,d+.3);                    // someone is waiting at the kerb ahead: draw up beside them
        if(c.v<.25&&d<1.6&&d>-2.4){c.dwell=2.4;sfxDoor(c.x,c.z);for(const m2 of people)if(!m2.hidden&&m2.goal&&m2.goal.id==='trash'&&m2.phase==='at'&&beside(m2.pos.x,m2.pos.z)&&Math.abs(along(m2.pos.x,m2.pos.z))<3.2)trashDone(m2);break;}}}
    if(c.line==='south'&&c.served&&!c.served2&&!(c.dwell>0)&&fz>.9&&Math.abs(c.x-LN.s)<1.5){const d=SIDE_STOP+c.hl-pz0;      // its second stop, on the side street
      if(d>-1&&d+1.3<gap)gap=d+1.3;if(c.v<.15&&Math.abs(d)<1.4){c.dwell=7;c.served2=true;c.tookYou=c===onBus;sfxDoor(c.x,c.z);if(c===onBus)say('第二條馬路站到了。要下車請按「下車」。');}}
    if(c.line==='south'&&c.served2&&!c.served3&&!(c.dwell>0)&&fx<-.9&&Math.abs(c.z-BL.sw)<1.5){const d=px0-(SOUTH_STOP-c.hl);   // its third stop, westbound on the south road
      if(d>-1&&d+1.3<gap)gap=d+1.3;if(c.v<.15&&Math.abs(d)<1.4){c.dwell=7;c.served3=true;sfxDoor(c.x,c.z);if(c===onBus)say('南路站到了。要下車請按「下車」。');}}
    if(c.taxi){const g=taxiSideStep(c,fz,pz0);if(g<gap)gap=g;taxiPax(c);taxiChat(c,dt);taxiTipStep(c,dt);const busy=onBus===c||!!c.npcIn;if(c.sign.userData.busy!==busy){c.sign.userData.busy=busy;c.sign.material.color.setRGB(busy?.22:1.5,busy?.16:.85,busy?.06:.05);}}   // the roof sign is lit while it is free, dark with someone aboard
    if(c===onBus&&busBell&&!(c.dwell>0)&&c.dir!==0&&(c.x<JX0-8||c.x>JX1+8)&&(c.x<ZEBRA[0]-6||c.x>ZEBRA[1]+6)&&(c.x<LP.west.x0-6||c.x>LP.zebraMain+6)){gap=0;   // you rang the bell: pull up at the next safe bit of kerb
      if(c.v<.15){c.dwell=4;busBell=false;sfxDoor(c.x,c.z);leaveBus();}}
    c.blk=blk&&gap>=blkGap&&!(c.hold>0||c.dwell>0||c.dwellP>0)?blk:null;if(c.still>4&&c.blk&&!(c.slipT>0)&&standoff(c)){c.slipT=4;c.slipBy=c.blk;c.slipN=(c.slipN||0)+1;stats.standoffs=(stats.standoffs||0)+1;}
    const wk=Math.min(1,wet);   // a wet road: drivers keep their speed down (up to 15% slower) and leave more room to stop (they count on 30% less braking)
    let want=gap<1.3?0:Math.min(CAR_SPEED*(1-.15*wk),Math.sqrt(2*5*(1-.3*wk)*(gap-1.3)));const wantGap=want;                             // the fastest speed that can still stop in time
    if(c.truck)want=Math.min(want,2.8);
    if(c.letT>0){c.letT-=dt;want=0;}   // letting you pull out from the kerb (you are parked with the left indicator on)
    if(Math.abs(turn)>.2)want=Math.min(want,3.6);
    if(szHours()&&(inSchoolZone(c.x,c.z)||inSchoolZone(c.x+fx*5,c.z+fz*5)))want=Math.min(want,SZ_V);   // the school zone: everyone keeps to 20 km/h while children are about (slowing just before the sign)                                      // slow down for corners
    c.yo=c.parkX!=null&&!c.parkDone&&c.dir&&(c.dwellP>0||(c.parkX-px0)*c.dir<14)?-Math.min(.85,Math.max(.1,1.7-c.hw)):0;   // stopping at a house: draw in to the kerb first, so the lane is not blocked
    if(c.yieldT>0){c.yieldT-=dt;if(!c.passing&&Math.abs(fx)>.97){c.yo=-Math.min(.85,Math.max(.1,1.7-c.hw));want=Math.min(want,(c.off||0)<c.yo*.8?0:1.8);}else want=Math.min(want,2.2);}   // an ambulance is coming: indicate, pull over to the kerb and stop until it has gone by
    const hardC=!(c.yieldT>0)&&!(c.hold>0)&&(c.v>4.5&&wantGap<c.v-2||(c.skidCur&&c.skidCur.length&&c.v>2&&wantGap<c.v-.5));   // something jumped out in front: a sudden stop, the tyres squeal and leave rubber on the road
    if(hardC&&!(c.skidCur&&c.skidCur.length)){stats.carSkids=(stats.carSkids||0)+1;const k=hear(c.x,c.z,45);if(k>.02)noise(.4,1500+Math.random()*400,3,.12*k);}
    if(hardC&&!(c.skidCur&&c.skidCur.length))nearMiss(c,fx,fz);
    c.v=Math.max(0,c.v+Math.max(-16*dt,Math.min(3*dt,want-c.v)));c.x+=fx*c.v*dt;c.z+=fz*c.v*dt;
    skidMark(c,hardC,c.x,c.z,Math.atan2(-fz,fx),-c.hl*.6,[c.hw*.78,-c.hw*.78],.24);
    if(c.v<.2&&gap<4&&!(c.dwell>0)&&!(c.dwellP>0)&&!(holdGap<8&&holdGap<=gap+.01)&&!c.stops.some(sp=>sp.st()!=='g')){c.wait+=dt;if(c.wait>3.5&&c.honk<=0){c.honk=1.4;sfxHonk(c.x,c.z);c.wait=1.2;if(Math.hypot(c.x-pos.x,c.z-pos.z)<32)say('叭叭！車子在等前面的人讓路。',true);}}else c.wait=0;
    c.honk-=dt;if(c.yellT>0)c.yellT-=dt;
    {const str8=c.dir!==0||(Math.abs(fz)>.97&&c.z>20&&c.x>JX0&&c.x<JX1)||(Math.abs(fz)>.97&&c.z>24&&c.z<68&&c.x<LP.west.x1)||(Math.abs(fx)>.97&&c.z>LP.south.z0&&c.x>LP.west.x1+8&&c.x<LP.zebraSouth-8),byRide=(rideGap<8&&rideGap<=gap+.01)||(holdGap<8&&holdGap<=gap+.01),stuck=byRide&&c.v<.3;   // str8: on a straight stretch of any road, where there is another lane to pull out into
     c.rideWait=nearRd>14?0:stuck&&!c.passing?(c.rideWait||0)+dt:(c.rideWait||0);      // overtaking a vehicle standing in my lane
      if(!c.passing){c.blockT=stuck?(c.blockT||0)+dt:0;
        if(c.blockT>2.5&&str8&&!(c.dwell>0)&&!(c.yieldT>0)){let clear=true;const chk=(x,z)=>{const dx=x-c.x,dz=z-c.z,d=dx*fx+dz*fz,L=dx*fz-dz*fx;if(L>1.6&&L<5.6&&d>-9&&d<62)clear=false;};   // is the other lane empty far enough ahead?
          for(const o of cars)if(o!==c&&o.on)chk(o.X==null?o.x:o.X,o.Z==null?o.z:o.Z);if(pcar.on)chk(pcar.x,pcar.z);
          // and is there room to pull back in? If what I am behind is itself waiting in a queue or at a red light, I would end up inside the car in front of it: wait my turn (a car broken down or pulled up at a house is one to go round, not a queue)
          const room=(x,z)=>{const dx=x-px0,dz=z-pz0,d=dx*fx+dz*fz;if(d>0&&d<gap+18&&Math.abs(-dx*fz+dz*fx)<1.7)clear=false;};
          for(const o of cars)if(o!==c&&o.on&&o.v<2&&!(o.hold>1.5||o.dwellP>1))room(o.X==null?o.x:o.X,o.Z==null?o.z:o.Z);for(const sp of c.stops)if(sp.st()!=='g')room(sp.p[0],sp.p[1]);
          if(clear){c.passing=true;c.passT=0;c.blockT=0;}}}
      else{c.passT+=dt;let beside=false;for(const rd of rides){if(rd.away||rd.S.water)continue;const dx=rd.x-c.x,dz=rd.z-c.z,d=dx*fx+dz*fz;if(Math.abs(-dx*fz+dz*fx)<1.9&&d>-(c.hl+rd.S.len+3)&&d<16)beside=true;}
        for(const o of cars){if(o===c||!o.on)continue;const dx=(o.X==null?o.x:o.X)-c.x,dz=(o.Z==null?o.z:o.Z)-c.z,d=dx*fx+dz*fz;if(Math.abs(-dx*fz+dz*fx)<1.9&&d>-(c.hl+o.hl+2)&&d<c.hl+o.hl+5)beside=true;}   // and do not pull back in on top of a bus standing at its stop
        if(!beside||!str8){c.passing=false;}}
      const o0=c.off||0,tg=c.passing?3.4:c.yo||0,rate=!c.passing&&(tg<0||o0<0)?2.4*Math.min(1,c.v/1.5):1.5;c.off=o0+(tg-o0)*(1-Math.exp(-dt*rate));if(Math.abs(c.off)<.01)c.off=0;c.slew=(c.off-o0)/Math.max(dt,1e-3);}
    c.X=c.x+fz*(c.off||0);c.Z=c.z-fx*(c.off||0);                                                                                       // where the car really is: its place on the route, plus how far it has pulled out to the left
    c.g.position.set(c.X,0,c.Z);c.g.rotation.y=c.h+Math.max(-.45,Math.min(.45,(c.slew||0)*.16))*(c.v>.3?1:.4);spinWheels(c,c.v,dt,Math.max(-1,Math.min(1,turn*2)));
    const hx=Math.abs(fx)*c.hl+Math.abs(fz)*c.hw+.05,hz=Math.abs(fz)*c.hl+Math.abs(fx)*c.hw;
    c.box[0]=c.X-hx;c.box[1]=c.X+hx;c.box[2]=c.Z-hz;c.box[3]=c.Z+hz;
    carLights(c,want<c.v-.5);beamFlash(c,fx,fz,dt);
    {let bd=0;const nx=c.route[c.wi+1];                                                                                         // indicate before and through a bend, when pulling in to stop, and flash both after a bump
      if(c.hold>0)bd=2;else if(c.passing&&(c.off||0)<3)bd=-1;else if(!c.passing&&(c.off||0)>.4)bd=1;else if(c.yo<0)bd=1;else if((c.off||0)<-.2)bd=-1;else if(c.truck&&c.dwell>0)bd=2;else if(c.dwellP>0)bd=2;else if((c.bus||c.taxi||c.van||c.valet)&&(c.dwell>0||(!c.served&&(c.stopX-c.x)*c.busDir<14&&(c.stopX-c.x)*c.busDir>-1)))bd=1;
      else if(nx&&tp){const sx2=nx[0]-tp[0],sz2=nx[1]-tp[1],L2=Math.hypot(sx2,sz2)||1,cr=(sx2*fz-sz2*fx)/L2;if(Math.abs(cr)>.2&&Math.hypot(tp[0]-c.x,tp[1]-c.z)<16)bd=cr>0?-1:1;}
      carBlink(c,bd);}
    if(c.broke&&!(c.hold>0))c.broke=false;
    const stopd=(((c.bus||c.van)&&c.dwell>0||c.truck)||c.broke)&&Math.hypot(c.x-pos.x,c.z-pos.z)<28;                     // a bus at its stop shows which line it is
    c.tag.hidden=c.honk<=0&&!stopd;
    {const txt=c.broke?'車子發不動了… 可以幫我推一下嗎？':c.honk>0?(c.yellT>0?c.yellTxt:'叭叭！'):c.truck?'♪ 垃圾車 · 請把垃圾拿出來':c.van?'🍦 冰淇淋車 · 一支 $10':c.line?(c.served3?'南線 · 南路站':c.served2?(c.dwell>0?'南線 · 第二條馬路站':'南線 · 往南路 →'):'南線 · 往第二條馬路 →'):c.busDir>0?'公車 · 往東 →':'公車 · ← 往西';if(!c.tag.hidden&&c.tag.textContent!==txt)c.tag.textContent=txt;}
    if(c.honk>0||stopd){cv3.set(c.x,2,c.z).project(camera);if(cv3.z<1){c.tag.style.left=((cv3.x+1)/2*canvas.clientWidth)+'px';c.tag.style.top=((1-cv3.y)/2*canvas.clientHeight)+'px';}else c.tag.hidden=true;}
  }
}
