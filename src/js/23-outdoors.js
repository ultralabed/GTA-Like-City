/* ---------- the street outside ---------- */
(function(){
  const S=WORLD.street,LEN=400,mid=(S.z0+S.z1)/2;
  const g=new THREE.Mesh(new THREE.CircleGeometry(320,48),M.grass);g.rotation.x=-Math.PI/2;g.position.y=-.03;g.receiveShadow=true;scene.add(g);
  M.grass.map.repeat.set(160,160);
  flat(LEN,S.z1-S.z0,M.asphalt,0,-.02,mid,4);                                                  // the road
  flat(LEN,S.walk,M.concrete,0,-.012,S.z0-S.walk/2,1.5);flat(LEN,S.walk,M.concrete,0,-.012,S.z1+S.walk/2,1.5);   // sidewalks
  for(let x=-110;x<=110;x+=4)flat(1.7,.14,M.paint,x,-.008,mid);                                  // centre dashes
  {const lane=new THREE.MeshStandardMaterial({color:0x3f8f5a,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2.5,polygonOffsetUnits:-2.5});                     // bike lanes: a green strip along each kerb, with a white bike painted on it every so often
    const cuts=[[1.9-3.3-.6,1.9+3.3+.6],[WORLD.loop.zebraMain-2.1,WORLD.loop.zebraMain+2.1]],segs=(z,side)=>{let x=-110;const ends=cuts.concat(side?[[WORLD.side.x0-.3,WORLD.side.x1+.3]]:[]).sort((a,b)=>a[0]-b[0]);for(const c of ends){if(c[0]>x)flat(c[0]-x,.9,lane,(x+c[0])/2,-.011,z);x=c[1];}flat(110-x,.9,lane,(x+110)/2,-.011,z);};
    segs(S.z0+.55,0);segs(S.z1-.55,1);
    const cv2=cv(64,64),g2=cv2.getContext('2d');g2.strokeStyle='#fff';g2.lineWidth=4;g2.beginPath();g2.arc(16,40,10,0,7);g2.stroke();g2.beginPath();g2.arc(48,40,10,0,7);g2.stroke();
    g2.beginPath();g2.moveTo(16,40);g2.lineTo(28,22);g2.lineTo(44,22);g2.lineTo(48,40);g2.moveTo(28,22);g2.lineTo(34,40);g2.lineTo(44,22);g2.moveTo(26,16);g2.lineTo(32,16);g2.stroke();
    const tex=new THREE.CanvasTexture(cv2),im=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,color:0xf2f2f2}),geo=new THREE.PlaneGeometry(.75,.75);geo.rotateX(-Math.PI/2);
    const xs=[];for(let x=-100;x<=100;x+=16)if(!(x>-3&&x<7)&&!(x>WORLD.side.x0-2&&x<WORLD.side.x1+2))xs.push(x);const ins=new THREE.InstancedMesh(geo,im,xs.length*2),d=new THREE.Object3D();let i=0;
    for(const x of xs.filter(x=>Math.abs(x-WORLD.loop.zebraMain)>2.5))for(const [z,r] of [[S.z0+.55,Math.PI/2],[S.z1-.55,-Math.PI/2]]){d.position.set(x,-.006,z);d.rotation.set(0,r,0);d.updateMatrix();ins.setMatrixAt(i++,d.matrix);}
    ins.receiveShadow=true;scene.add(ins);}
  [S.z0+.25,S.z1-.25].forEach(z=>flat(LEN,.1,M.paint,0,-.008,z));                              // edge lines
  for(let i=0;i<7;i++)flat(.5,S.z1-S.z0-.9,M.paint,1.9-3+i,-.008,mid);
  for(let x=JX0+.55;x<JX1-.2;x+=1)flat(.5,3,M.paint,x,-.006,WORLD.zebra2);                      // and one across the side street                         // zebra crossing in front of number 1
  {const Z=WORLD.loop,W=Z.west,R=Z.south;                                                          // the crossings and stop lines at the two new junctions
    for(let x=Z.zebraMain-1.3;x<Z.zebraMain+1.5;x+=.9)flat(.45,S.z1-S.z0-.9,M.paint,x,-.005,mid);    // across the main street, by the west road
    for(let x=W.x0+.55;x<W.x1-.2;x+=1)flat(.5,3,M.paint,x,-.003,Z.zebraWest);                        // across the mouth of the west road
    for(let x=JX0+.55;x<JX1-.2;x+=1)flat(.5,3,M.paint,x,-.005,Z.zebraSide);                          // across the side street, by the south road
    for(let z=R.z0+.55;z<R.z1-.2;z+=1)flat(3,.5,M.paint,Z.zebraSouth,-.003,z);                       // across the end of the south road
    const hw=(S.z1-S.z0)/2,rw=(R.z1-R.z0)/2,ww=(W.x1-W.x0)/2,sw=(JX1-JX0)/2;
    flat(.3,hw,M.paint,W.x0-2.3,-.003,S.z1-hw/2);flat(.3,hw,M.paint,Z.zebraMain+2.1,-.003,S.z0+hw/2);
    flat(ww,.3,M.paint,W.x1-ww/2,-.003,Z.zebraWest+2.1);
    flat(sw,.3,M.paint,JX0+sw/2,-.003,Z.zebraSide-2.1);flat(sw,.3,M.paint,JX1-sw/2,-.003,R.z1+2.3);
    flat(.3,rw,M.paint,Z.zebraSouth-2.1,-.003,R.z1-rw/2);}
  for(const H of houses)if(H.front&&Math.abs(H.front.dx)>.5){const f=H.front,edge=f.dx>0?JX0-S.walk:JX1+S.walk;flat(Math.abs(edge-f.x),1.2,M.concrete,(f.x+edge)/2,-.012,f.z,1.2);}   // houses on the side street
  for(const H of houses)if(H.front&&Math.abs(H.front.dx)<=.5){const f=H.front,edge=f.dz>0?S.z0-S.walk:S.z1+S.walk,len=Math.abs(edge-f.z);   // garden path from each front door
    flat(1.2,len,M.concrete,f.x,-.012,(f.z+edge)/2,1.2);}
  // the beach behind the north houses, and the sea beyond it
  flat(LEN,7,M.sand,0,-.018,-9.5,3);
  flat(900,400,M.water,0,-.014,WORLD.shore-200);
  {const I=WORLD.isle,ig=new THREE.Group(),pv=cur,pr=root;ig.position.set(I.x,0,I.z);scene.add(ig);cur=ig;        // the lighthouse island
    const disc=(r,mat,y)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,28),mat);m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;ig.add(m);};
    {const sm=M.sand.clone(),gm=M.grass.clone();sm.polygonOffset=gm.polygonOffset=true;sm.polygonOffsetFactor=sm.polygonOffsetUnits=-9;gm.polygonOffsetFactor=gm.polygonOffsetUnits=-10;disc(I.r+1.2,sm,.03);disc(I.r-3,gm,.045);}   // pushed well in front of the sea, or from far away the water shows through the island
    const white=new THREE.MeshStandardMaterial({color:0xf2efe8,roughness:.7}),red=new THREE.MeshStandardMaterial({color:0xc8402f,roughness:.6});
    cyl(1.05,1.5,8,white,0,4,0,16);cyl(1.25,1.32,1.1,red,0,2.6,0,16);cyl(1.12,1.18,1.1,red,0,6,0,16);cyl(1.5,1.5,.14,M.steel,0,8.05,0,16);
    cyl(.75,.75,1.2,M.glass,0,8.7,0,12);cyl(.05,.95,.9,red,0,9.75,0,12);box(.7,1.5,.08,M.walnut,0,.75,1.5);
    box(1.6,.07,.45,M.walnut,3.4,.45,3.2);[2.7,4.1].forEach(x=>box(.07,.45,.4,M.steel,x,.225,3.2));                  // a bench facing the town
    for(const y of[8.62,9.08]){const m=new THREE.Mesh(new THREE.TorusGeometry(1.47,.022,6,28),M.steel);m.rotation.x=Math.PI/2;m.position.y=y;add(m);}          // a rail round the walkway at the top
    for(let k=0;k<10;k++)cyl(.02,.02,.98,M.steel,Math.cos(k*.628)*1.47,8.6,Math.sin(k*.628)*1.47,6);box(.5,.9,.06,M.walnut,0,8.57,.78);
    cyl(.03,.04,1.1,M.steel,0,8.65,1.42,8);{const t=cyl(.06,.075,.42,M.brass,0,9.25,1.42,10);t.rotation.x=Math.PI/2-.12;}                        // a coin telescope on the rail, pointing at the town
    cur=pv;weldStatic(ig);colliders.push([I.x-1.5,I.x+1.5,I.z-1.5,I.z+1.5],[I.x+2.6,I.x+4.2,I.z+3,I.z+3.45]);
    isleLamp=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),new THREE.MeshBasicMaterial({color:0x554a30}));isleLamp.position.set(I.x,8.7,I.z);scene.add(isleLamp);
    isleBeam=new THREE.Group();isleBeam.position.copy(isleLamp.position);scene.add(isleBeam);
    {const bc=document.createElement('canvas');bc.width=256;bc.height=32;const bg=bc.getContext('2d'),im=bg.createImageData(256,32);                 // a soft beam: bright by the lamp, fading along its length and toward its edges
      for(let y=0;y<32;y++)for(let x=0;x<256;x++){const a=Math.pow(1-x/255,1.6)*Math.exp(-Math.pow((y-15.5)/(3+x*.035),2)),k=(y*256+x)*4;im.data[k]=255;im.data[k+1]=240;im.data[k+2]=200;im.data[k+3]=Math.round(255*a);}
      bg.putImageData(im,0,0);const bt=new THREE.CanvasTexture(bc),bm=new THREE.MeshBasicMaterial({map:bt,color:0x3a3524,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
      for(const s2 of[1,-1])for(const flat2 of[0,1]){const geo=new THREE.PlaneGeometry(40,5);geo.translate(20,0,0);const b=new THREE.Mesh(geo,bm);b.rotation.y=s2>0?0:Math.PI;if(flat2)b.rotation.x=Math.PI/2;isleBeam.add(b);}}
    root=scene;place({type:'tree',x:I.x-4.5,z:I.z+1.5,s:.9},null);place({type:'tree',x:I.x+3,z:I.z-4.5,s:1.1},null);root=pr;}
  {const P=WORLD.pier,cx=(P.x0+P.x1)/2,pg=new THREE.Group(),pv=cur;scene.add(pg);cur=pg;                // the pier: planks on posts
    for(let z=P.z0+.3;z<P.z1+.6;z+=.62)box(P.x1-P.x0,.07,.56,M.walnut,cx,.05,z);
    for(let z=P.z0+.5;z<P.z1;z+=3){cyl(.11,.11,1.5,M.bark,P.x0+.12,-.5,z,8);cyl(.11,.11,1.5,M.bark,P.x1-.12,-.5,z,8);}
    [P.x0+.1,P.x1-.1].forEach(x=>{cyl(.09,.09,.9,M.bark,x,.5,P.z0+.15,8);});box(P.x1-P.x0,.08,.1,M.bark,cx,.9,P.z0+.15);cur=pv;weldStatic(pg);}
  for(const q of WORLD.rafts){const rg=new THREE.Group(),pv=cur,h=q[2];rg.position.set(q[0],0,q[1]);scene.add(rg);cur=rg;                     // a swimming raft: planks on four floats, a ladder and a little flag
    for(let z=-h+.3;z<h;z+=.62)box(h*2,.07,.56,M.walnut,0,.05,z);box(h*2+.08,.1,.08,M.bark,0,.02,-h);box(h*2+.08,.1,.08,M.bark,0,.02,h);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(e=>{const f=cyl(.3,.3,1.1,M.steel,e[0]*(h-.45),-.3,e[1]*(h-.75),12);f.rotation.x=Math.PI/2;});
    [-.22,.22].forEach(x=>cyl(.025,.025,.9,M.steel,x,.05,h+.06,8));[-.25,.05].forEach(y=>box(.44,.03,.03,M.steel,0,y,h+.06));
    cyl(.02,.02,1.5,M.steel,h-.2,.8,-h+.2,8);box(.34,.2,.012,M.coral,h-.38,1.42,-h+.2);cur=pv;weldStatic(rg);}
  // the side street: runs south from the main street
  const SZ=S.z1,SL=130;flat(JX1-JX0,SL,M.asphalt,(JX0+JX1)/2,-.02,SZ+SL/2,4);
  flat(JX1-JX0,S.walk+.3,M.asphalt,(JX0+JX1)/2,-.006,SZ+S.walk/2,4);                               // the mouth of the junction, over the sidewalk
  flat(S.walk,SL-S.walk,M.concrete,JX0-S.walk/2,-.012,SZ+S.walk+(SL-S.walk)/2,1.5);flat(S.walk,SL-S.walk,M.concrete,JX1+S.walk/2,-.012,SZ+S.walk+(SL-S.walk)/2,1.5);
  for(let z=SZ+5;z<SZ+SL;z+=4)if(z<LP.zebraSide-2.5||z>LP.south.z1+3)flat(.14,1.7,M.paint,(JX0+JX1)/2,-.004,z);
  flat(3,.3,M.paint,JX1-1.75,-.004,SZ+2.3);flat(.3,3,M.paint,JX0-2.3,-.008,S.z1-1.75);flat(.3,3,M.paint,JX1+2.3,-.008,S.z0+1.75);   // stop lines
  {const W=LP.west,R=LP.south,w=W.x1-W.x0,d=R.z1-R.z0,wx=(W.x0+W.x1)/2,rz=(R.z0+R.z1)/2,z0=S.z1+S.walk,z1=R.z0-S.walk;   // the other two sides of the block
    flat(w,R.z1-S.z1,M.asphalt,wx,-.007,(S.z1+R.z1)/2,4);                                        // the west road (it covers the main street's far sidewalk where they meet)
    flat(JX0-W.x1,d,M.asphalt,(JX0+W.x1)/2,-.007,rz,4);flat(S.walk,d,M.asphalt,JX1+S.walk/2,-.02,rz,4);   // the south road, up to the side street
    flat(S.walk,R.z1+S.walk-z0,M.concrete,W.x0-S.walk/2,-.012,(z0+R.z1+S.walk)/2,1.5);flat(S.walk,z1-z0,M.concrete,W.x1+S.walk/2,-.012,(z0+z1)/2,1.5);
    const a=W.x1,b=JX0-S.walk;flat(b-a,S.walk,M.concrete,(a+b)/2,-.012,R.z0-S.walk/2,1.5);flat(b-W.x0,S.walk,M.concrete,(W.x0+b)/2,-.012,R.z1+S.walk/2,1.5);
    for(let z=S.z1+8;z<R.z0-1;z+=4)flat(.14,1.7,M.paint,wx,-.004,z);
    for(let x=W.x1+2;x<LP.zebraSouth-3;x+=4)flat(1.7,.14,M.paint,x,-.004,rz);}
  const outG=new THREE.Group();scene.add(outG);root=outG;WORLD.outdoor.forEach(it=>place(it,null));root=scene;weldStatic(outG);   // trees, lamps, benches, big buildings: welded too
})();
// three real lights that jump to whichever street lamps are nearest to you, so the street can have any number of lamps
const streetGlow=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffc88a,0,15,2);scene.add(l);return l;});
function updateStreetLamps(){
  const b=Math.max(0,Math.min(1,(dark-.25)/.5)),k=power.out?0:b;                  // in a blackout every lamp on the street is dark
  const kOf=m=>power.out&&main9Lit(m)?Math.max(b,.6):k;   // ...except on the roads already switched back on in mission 9 (lit even by day, so you see it)
  const near=marks.streetLamp.map(m=>[Math.hypot(m.x-pos.x,m.z-pos.z),m]).sort((a,b)=>a[0]-b[0]);
  for(const m of marks.streetLamp){const k=kOf(m);m.mat.color.setRGB(.07+k*5,.07+k*3.6,.07+k*2);}
  streetGlow.forEach((l,i)=>{const m=near[i]&&near[i][1];if(m){l.position.set(m.x,m.y-.15,m.z);l.intensity=kOf(m)*1.1;}else l.intensity=0;});
}

/* ---------- the sea moves: ripples drift across it and a line of foam washes up and down the sand ---------- */
const seaFx=(function(){const N=128,c=cv(N,N),g=c.getContext('2d'),img=g.createImageData(N,N),h=(x,y)=>{const u=x/N*6.2832,v=y/N*6.2832;return Math.sin(u*3+v*2)*.5+Math.sin(u*5-v*4+1.3)*.3+Math.sin(u*9+v*7+.6)*.2+Math.sin(u*2-v*11+2.1)*.15;};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=h(x+1,y)-h(x-1,y),dy=h(x,y+1)-h(x,y-1),i=(y*N+x)*4;img.data[i]=128-dx*260;img.data[i+1]=128-dy*260;img.data[i+2]=255;img.data[i+3]=255;}
  g.putImageData(img,0,0);const nm=new THREE.CanvasTexture(c);nm.wrapS=nm.wrapT=THREE.RepeatWrapping;nm.repeat.set(210,93);nm.rotation=.55;M.water.normalMap=nm;M.water.normalScale=new THREE.Vector2(.32,.32);M.water.needsUpdate=true;
  const fc=cv(256,64),fg=fc.getContext('2d');for(let x=0;x<256;x++){const e=30+Math.sin(x/256*6.2832*3)*7+Math.sin(x/256*6.2832*7+1)*4;const gr=fg.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(Math.max(.05,(e-16)/64),'rgba(255,255,255,.25)');gr.addColorStop(e/64,'rgba(255,255,255,.95)');gr.addColorStop(Math.min(1,(e+5)/64),'rgba(255,255,255,0)');fg.fillStyle=gr;fg.fillRect(x,0,1,64);}
  const ft=new THREE.CanvasTexture(fc);ft.wrapS=THREE.RepeatWrapping;ft.repeat.set(60,1);
  const foam=new THREE.Mesh(new THREE.PlaneGeometry(400,2.2),new THREE.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));
  foam.rotation.x=-Math.PI/2;foam.position.set(0,-.004,WORLD.shore);foam.renderOrder=1;scene.add(foam);
  // a ring of foam round the lighthouse island, and a trail of white water behind the boat
  const I=WORLD.isle,rings=[0,1].map(k=>{const m=new THREE.Mesh(new THREE.RingGeometry(I.r+1.0+k*.5,I.r+1.45+k*.5,56),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));m.rotation.x=-Math.PI/2;m.position.set(I.x,-.004,I.z);m.renderOrder=1;scene.add(m);return m;});
  const wg=new THREE.CircleGeometry(.5,10),wake=[];for(let k=0;k<18;k++){const m=new THREE.Mesh(wg,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-7}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=1;scene.add(m);wake.push({m,t:9});}
  return{nm,foam,ft,rings,wake,wt:0,boat:null};})();
function seaStep(dt,t){seaFx.nm.offset.x+=dt*.035;seaFx.nm.offset.y+=dt*.022;const w=Math.sin(t*.7);seaFx.foam.position.z=WORLD.shore+.55+w*.45;seaFx.foam.material.opacity=.55+.4*Math.sin(t*.7+1.2);seaFx.ft.offset.x=Math.sin(t*.23)*.02;
  seaFx.rings.forEach((m,k)=>{const q=1+Math.sin(t*.7+k*1.6)*.022;m.scale.set(q,q,1);m.material.opacity=.3+.28*Math.sin(t*.7+k*1.6+1.2);});
  const b=ride&&ride.S&&ride.S.water?ride:null;                              // the boat churns the water white behind it, more the faster it goes
  if(b&&Math.abs(b.v)>1.2&&ride===b){seaFx.wt-=dt;if(seaFx.wt<=0){seaFx.wt=.11;const w=seaFx.wake.find(q=>q.t>1.7);if(w){const fx=Math.cos(b.h),fz=-Math.sin(b.h),sd=(Math.random()-.5)*.5;w.t=0;w.k=Math.min(1,Math.abs(b.v)/7);{const L=b.S.len+.2;w.m.position.set(b.x-fx*L*Math.sign(b.v)-fz*sd,-.003,b.z-fz*L*Math.sign(b.v)+fx*sd);}w.m.visible=true;}}}
  for(const w of seaFx.wake){if(w.t>1.7)continue;w.t+=dt;const k=w.t/1.7;w.m.scale.setScalar(.7+k*2.2);w.m.material.opacity=.75*w.k*(1-k);if(w.t>1.7)w.m.visible=false;}}

/* ---------- the small things that make ground look like ground ---------- */
let groundFx=null;
// Tufts of grass and little flowers on the lawns (drawn in two batches, however many there are), a kerb line, manhole covers, drain grates and a few stains on the road.
(function(){
  const S=WORLD.street,SD=WORLD.side;let seed=12345;const rr=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},r2=(a,b)=>a+(b-a)*rr();
  const onLawn=(x,z)=>{
    if(z>S.z0-S.walk-.3&&z<S.z1+S.walk+.3)return false;                                    // road and sidewalks
    if(z>S.z1&&x>SD.x0-S.walk-.3&&x<SD.x1+S.walk+.3)return false;                         // the side street
    if(z<-5.6||!inWorld(x,z,.6)||roomAt(x,z)||(x>TOWN_AREA.x0&&x<TOWN_AREA.x1&&z>TOWN_AREA.z0&&z<74.4))return false;                                 // sand, the edge of the map, indoors
    for(const H of houses){const f=H.front;if(!f)continue;                                 // the paved path from each front door
      if(Math.abs(f.dz)>.5){if(Math.abs(x-f.x)<.85&&(z-f.z)*f.dz>-.3&&Math.abs(z-f.z)<4)return false;}else if(Math.abs(z-f.z)<.85&&(x-f.x)*f.dx>-.3&&Math.abs(x-f.x)<7)return false;}
    for(const c of colliders)if(x>c[0]-.25&&x<c[1]+.25&&z>c[2]-.25&&z<c[3]+.25)return false;
    for(const o of WORLD.outdoor)if((o.type==='blanket'&&Math.hypot(x-o.x,z-o.z)<1.7)||(o.type==='spot'&&o.x!=null&&Math.hypot(x-o.x,z-o.z)<.5))return false;   // picnic blankets and the places people stand
    for(const b of[[16.6,22.6],[26.3,19.9],[17.5,17.5]])if(Math.hypot(x-b[0],z-b[1])<1)return false;                                              // the flower beds
    return true;};
  // one tuft = five thin blades fanned out
  const P=[],N=[];for(let k=0;k<5;k++){const a=k*1.26,h=.07+.07*((k*7)%5)/5,w=.02,lean=.05,cx=Math.cos(a),cz=Math.sin(a);
    P.push(-cz*w,0,cx*w, cz*w,0,-cx*w, cx*lean,h,cz*lean);for(let q=0;q<3;q++)N.push(0,1,0);}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));tg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N),3));
  const pts=[],fl=[];for(let i=0;i<22000&&pts.length<6500;i++){const east=rr()<.22,x=east?r2(40.5,67):r2(-38,45),z=east?r2(15.2,74):(rr()<.5?r2(-5.5,3.8):r2(15.2,26));if(onLawn(x,z)){pts.push([x,z]);if(rr()<.05)fl.push([x+r2(-.2,.2),z+r2(-.2,.2)]);}}
  const tufts=new THREE.InstancedMesh(tg,new THREE.MeshStandardMaterial({roughness:1,side:THREE.DoubleSide}),pts.length),d=new THREE.Object3D(),col=new THREE.Color();
  pts.forEach((q,i)=>{d.position.set(q[0],-.03,q[1]);d.rotation.y=rr()*6.28;const s=r2(.8,1.5);d.scale.set(s,s*r2(.8,1.5),s);d.updateMatrix();tufts.setMatrixAt(i,d.matrix);col.setHSL(r2(.25,.32),r2(.42,.6),r2(.42,.58));tufts.setColorAt(i,col);});
  tufts.receiveShadow=true;tufts.frustumCulled=false;sway(tufts.material,true);scene.add(tufts);
  const fg=new THREE.SphereGeometry(.035,6,4),flowers=new THREE.InstancedMesh(fg,new THREE.MeshStandardMaterial({roughness:.7}),fl.length),FC=[0xffffff,0xffe066,0xff9ec4,0xb7a3ff];
  fl.forEach((q,i)=>{d.position.set(q[0],r2(.06,.12),q[1]);d.rotation.set(0,0,0);d.scale.set(1,.6,1);d.updateMatrix();flowers.setMatrixAt(i,d.matrix);col.setHex(FC[Math.floor(rr()*4)]);flowers.setColorAt(i,col);});
  flowers.frustumCulled=false;sway(flowers.material,true);scene.add(flowers);groundFx={tufts,flowers,nT:pts.length,nF:fl.length};
  // the road: a kerb line each side, manhole covers, drain grates, darker patches where it was mended
  const prev=cur;cur=scene;
  const kerb=new THREE.MeshStandardMaterial({color:0x8d8a84,roughness:.9,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  flat(400,.16,kerb,0,-.006,S.z0-.08);flat(LP.west.x0+200,.16,kerb,(LP.west.x0-200)/2,-.006,S.z1+.08);flat(SD.x0-LP.west.x1,.16,kerb,(SD.x0+LP.west.x1)/2,-.006,S.z1+.08);flat(200-SD.x1,.16,kerb,(SD.x1+200)/2,-.006,S.z1+.08);
  const cover=cardMat(1,1,(g,W,H)=>{g.fillStyle='#3a3c40';g.beginPath();g.arc(W/2,H/2,W/2-2,0,7);g.fill();g.strokeStyle='#23252a';g.lineWidth=7;g.beginPath();g.arc(W/2,H/2,W/2-12,0,7);g.stroke();g.lineWidth=5;
    for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(W/2+k*26,34);g.lineTo(W/2+k*26,H-34);g.stroke();g.beginPath();g.moveTo(34,H/2+k*26);g.lineTo(W-34,H/2+k*26);g.stroke();}},{px:128});
  cover.alphaTest=.5;cover.polygonOffset=true;cover.polygonOffsetFactor=-5;cover.polygonOffsetUnits=-5;cover.roughness=.6;cover.metalness=.5;
  [[-28,8],[-9,11],[12,7.8],[31,11.2],[52.5,24],[52.5,47]].forEach(q=>flat(.75,.75,cover,q[0],-.004,q[1]));
  const grate=cardMat(.6,.36,(g,W,H)=>{g.fillStyle='#2b2d31';g.fillRect(0,0,W,H);g.fillStyle='#0c0c0e';for(let k=0;k<7;k++)g.fillRect(14+k*34,10,16,H-20);},{px:256});grate.polygonOffset=true;grate.polygonOffsetFactor=-5;grate.polygonOffsetUnits=-5;
  for(let x=-34;x<=40;x+=18.5){flat(.6,.36,grate,x,-.004,S.z0+.36);flat(.6,.36,grate,x+7,-.004,S.z1-.36);}
  const patch=new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:.95,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  [[-22,8.2,3.2,1.4],[-3,11.3,2.2,1.8],[16.5,8.8,4.5,1.1],[35,10.6,2.6,2.2],[52.4,34,2,3.6]].forEach(q=>flat(q[2],q[3],patch,q[0],-.005,q[1]));
  cur=prev;
})();
// the apartment block's front door: not open yet, but there is a notice on it
for(const o of WORLD.outdoor)if(o.type==='apartment'){const m=new THREE.Mesh(new THREE.BoxGeometry(.12,2.2,1.4),new THREE.MeshBasicMaterial({visible:false}));m.position.set(o.x+o.w/2+.1,1.1,o.z);scene.add(m);
  m.userData={tip:'點一下：看'+(o.sign||'公寓')+'門口的公告',act:()=>{stats.aptNotice=(stats.aptNotice||0)+1;say('門上貼著一張公告：「'+(o.sign||'公寓')+' 內部整修中，整修完就開放租屋，敬請期待！」從玻璃看進去，裡面有樓梯和信箱。');}};interact.push(m);}
// the back alley: a narrow concrete lane behind the south row of houses, a low wooden fence with a gate behind each back yard, and a tall wall with a painted sunset on it
(function(){const A=WORLD.alley,prev=cur;cur=scene;
  flat(A.x1-A.x0,A.z1-A.z0,M.concrete,(A.x0+A.x1)/2,-.011,(A.z0+A.z1)/2,1.2);
  const wood=new THREE.MeshStandardMaterial({color:0x8a6a4a,roughness:.85}),z=A.fence;let x=A.x0;
  const cuts=A.gates.map(g=>[g-.8,g+.8]).concat([[A.x1,A.x1]]);
  for(const c of cuts){const L=c[0]-x;if(L>.3){const m=(x+c[0])/2;box(L,.07,.05,wood,m,.45,z);box(L,.07,.05,wood,m,.85,z);lowWall([x,c[0],z-.1,z+.1],1.05);
      for(let px=x;px<=c[0]+.01;px+=Math.min(2,L))box(.09,1.05,.09,wood,Math.min(px,c[0]),.52,z);}
    x=c[1];}
  const wm=new THREE.MeshStandardMaterial({color:0xb9b0a2,roughness:.92});box(A.x1-A.x0+12,2.3,.25,wm,(A.x0+A.x1)/2+6,1.15,A.z1+1.2);box(A.x1-A.x0+12,.08,.32,M.trim,(A.x0+A.x1)/2+6,2.32,A.z1+1.2);   // the tall back wall
  {const c=cv(256,96),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,96);gr.addColorStop(0,'#ffb46a');gr.addColorStop(.55,'#ff7a6a');gr.addColorStop(1,'#5a4a8a');g.fillStyle=gr;g.fillRect(0,0,256,96);   // a mural: the sun going down over the sea
    g.fillStyle='#ffe9a8';g.beginPath();g.arc(128,62,24,Math.PI,0);g.fill();g.fillStyle='#2f5a8a';g.fillRect(0,62,256,34);g.strokeStyle='#9cc8ec';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(40+i*40,72+i%2*8);g.lineTo(70+i*40,72+i%2*8);g.stroke();}
    g.fillStyle='#fff';g.font='bold 18px sans-serif';g.fillText('夕陽街',12,24);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(6,2.1),new THREE.MeshStandardMaterial({map:t,roughness:.9}));m.position.set(-10,1.15,A.z1+1.05);m.rotation.y=Math.PI;scene.add(m);}
  cur=prev;})();
// low brick walls and rows of wooden crates across the gaps between buildings: nothing you must cross (you can always walk round), but the short way is over the top
(function(){const prev=cur,g=new THREE.Group();scene.add(g);cur=g;
  const std=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
  const bc=cv(256,128),q=bc.getContext('2d');q.fillStyle='#cdbfae';q.fillRect(0,0,256,128);   // one metre of brickwork: offset courses with pale mortar
  for(let r=0;r<6;r++)for(let i=-1;i<4;i++){q.fillStyle=['#a9503a','#b45a40','#9c4834'][(i+r*2+6)%3];q.fillRect(i*64+(r%2)*32+3,r*128/6+3,58,128/6-5);}
  const brick=new THREE.MeshStandardMaterial({map:tex(bc,true),roughness:.92}),cap=std(0xb9b0a2,.9),wood=std(0xb98a52,.85),slat=std(0x7a5430,.85);
  const gap=(a,b)=>[townAt[a].H.x1,townAt[b].H.x0];   // wall to wall between two shops
  const solid=(x0,x1,z,d,h)=>{lowWall([x0,x1,z-d/2,z+d/2],h);pboxes.push([x0,x1,0,h,z-d/2,z+d/2]);};
  const wall=([x0,x1],z)=>{const w=x1-x0,x=(x0+x1)/2;box(w,.84,.24,brick,x,.42,z);box(w,.07,.32,cap,x,.875,z);solid(x0,x1,z,.3,.91);};
  const crates=([x0,x1],z)=>{const n=Math.max(1,Math.round((x1-x0)/.95)),w=(x1-x0)/n;
    for(let i=0;i<n;i++){const x=x0+w*(i+.5),s=w-.04;box(s,.86,.78,wood,x,.43,z);box(s+.02,.08,.82,slat,x,.86,z);box(s+.02,.08,.82,slat,x,.04,z);
      for(const f of[-1,1]){for(const k of[-1,1])box(.08,.82,.03,slat,x+k*(s/2-.05),.43,z+f*.4);box(.07,Math.hypot(s,.7)-.16,.025,slat,x,.43,z+f*.397,{rz:(i%2?1:-1)*Math.atan2(s-.14,.66)});}}   // corner posts and a diagonal brace
    solid(x0,x1,z,.8,.9);};
  crates(gap('garage','diner'),64.6);crates(gap('diner','boutique'),65.2);
  wall(gap('boutique','clinicB'),64.8);                     // (the gap east of the clinic branch is the studio flat now)
  wall([-6.18,-3.16],-1.8);                                  // between number 5 and number 1: the short cut from your door to the beach side (north of the washing line in that gap)
  // a low height bar across the gap between number 3 and number 9: too low to walk under, so crouch
  const sc=cv(256,32),s=sc.getContext('2d');s.fillStyle='#f2c23d';s.fillRect(0,0,256,32);s.fillStyle='#232328';
  for(let i=-1;i<9;i++){s.beginPath();s.moveTo(i*32,32);s.lineTo(i*32+16,32);s.lineTo(i*32+32,0);s.lineTo(i*32+16,0);s.fill();}
  const stripes=new THREE.MeshStandardMaterial({map:tex(sc,true),roughness:.6}),steel=std(0x6a7078,.5);
  const[x0,x1]=[houses.find(H=>H.no===3).x1,houses.find(H=>H.no===9).x0],z=-1.9,x=(x0+x1)/2,w=x1-x0;                  // (north of the washing line that hangs in that gap)
  box(w,.2,.08,stripes,x,1.27,z);box(w,.05,.05,steel,x,1.62,z);
  for(const px of[x0+.06,x,x1-.06])box(.08,.5,.08,steel,px,1.4,z);      // the middle post hangs from the top tube: nothing under the bar to bump into
  for(const px of[x0+.06,x1-.06])box(.1,1.66,.1,steel,px,.83,z);
  lowRail([x0,x1,z-.08,z+.08]);pboxes.push([x0,x1,1.17,1.65,z-.08,z+.08]);
  weldStatic(g);cur=prev;})();
