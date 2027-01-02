/* ---------- you, seen from outside ---------- */
// Press V to step back and see your own character. The camera circles behind you and moves closer when a wall is in the way.
const me=makePerson({name:'你',h:1.72,skin:0xe8b996,hair:0x3a2a1c,top:0xf2c23d,bottom:0x2b3a67,shoe:0xffffff,long:false,sep:true});
interact.pop();me.tag.remove();me.root.visible=false;
me.root.traverse(m=>{if(m.isMesh&&m.castShadow){if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();const sc=new THREE.Vector3();m.getWorldScale(sc);if(m.geometry.boundingSphere.radius*Math.max(sc.x,sc.y,sc.z)<.045)m.castShadow=false;}});   // eyes, buttons and the like are too small to show in your shadow: do not bother drawing them into it                       // not a neighbour: no name tag, nothing to click
let third=false,meYaw=0;
// things you carry on errands, held out in front in both hands: a cardboard box, a paper bag, a stack of newspapers, a cake box or a chess board
const carryG={};{const mk=(k,parts)=>{const g=new THREE.Group();for(const [w,h,d,c,x,y,z] of parts){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.85}));m.position.set(x||0,y||0,z||0);m.castShadow=true;g.add(m);}
    g.position.set(0,.3,.3);g.visible=false;me.body.add(g);carryG[k]=g;};
  mk('box',[[.34,.24,.26,0xb08850],[.35,.012,.07,0xd8c9a0,0,.122,0]]);                                   // with a strip of tape across the top
  mk('bag',[[.26,.3,.16,0xc9a36a,0,.04,0],[.27,.04,.17,0xb38d55,0,.2,0]]);                                 // a paper bag with the top folded over
  mk('papers',[[.32,.13,.24,0xe9e6dc],[.33,.018,.25,0x9a9a9a,0,.02,0],[.33,.018,.25,0x9a9a9a,0,-.04,0]]);   // newspapers, tied with string
  mk('cake',[[.28,.18,.28,0xfdfaf4],[.29,.012,.06,0xf08aa8,0,.092,0],[.06,.012,.29,0xf08aa8,0,.092,0],[.1,.05,.03,0xf08aa8,0,.115,0]]);   // a white cake box with a pink ribbon
  mk('board',[[.42,.04,.42,0x8a5a32,0,-.07,0],[.43,.006,.43,0xd9b98a,0,-.047,0]]);}   // the board is flat, so it sits lower, on the palms

// the you that sits on the bicycle, the motorbike and the boat: the same body as on foot, in the same clothes, bent into a riding pose
const RIDE_POSE={bike:{x:-.25,y:1.07,sx:.5,a:-1.05,e:-.25,h:-1.0,k:1.3,nx:-.38},moto:{x:-.37,y:.99,sx:.3,a:-1.2,e:-.15,h:-1.3,k:1.25,nx:-.22},boat:{x:-.5,y:.64,sx:.02,a:-.35,e:-.6,h:-1.5,k:1.45,nx:0},jet:{x:-.42,y:.76,sx:.32,a:-1.15,e:-.2,h:-1.35,k:1.3,nx:-.24},
  car:{x:.24,y:.56,z:-.36,sx:-.14,a:-1.11,az:-.07,e:-.75,h:-1.42,k:.85,nx:.1}};   // in the driver's seat: leaning back a little, both hands out to the wheel (x is measured from the seat back)
const myWin=carWin.clone();
// the rear-view mirror in your own car: a small picture of the road behind, drawn only while you sit in the driver's seat
const rearRT=new THREE.WebGLRenderTarget(256,80,mirrorHDR?{samples:4,stencilBuffer:true,type:THREE.HalfFloatType}:{samples:4,stencilBuffer:true});if(!mirrorHDR)rearRT.texture.encoding=THREE.sRGBEncoding;
const rearMat=new THREE.MeshBasicMaterial({map:rearRT.texture,color:0xd8dee2}),rearCam=new THREE.PerspectiveCamera(46,256/80,.3,170);let rearDraws=0;
function rearStep(){const r=rides[0];if(!(cabin&&ride===r)||frame%3)return;const K=CAR_KIND[carKind]||CAR_KIND.sedan;r.g.updateMatrixWorld(true);
  rearCam.position.copy(r.g.localToWorld(mE.set(K.r0-.35,1.25,0)));rearCam.lookAt(r.g.localToWorld(mE.set(K.r0-12,.9,0)));rearCam.updateMatrixWorld();
  const au=renderer.shadowMap.autoUpdate,o=renderer.getRenderTarget(),hv=hand.visible;renderer.shadowMap.autoUpdate=false;hand.visible=false;
  renderer.setRenderTarget(rearRT);renderer.render(scene,rearCam);renderer.setRenderTarget(o);renderer.shadowMap.autoUpdate=au;hand.visible=hv;rearDraws++;}
// the little screen behind your own steering wheel: speed and fuel, redrawn while you are looking at it from the driver's seat
const dashC=document.createElement('canvas');dashC.width=160;dashC.height=64;const dashG=dashC.getContext('2d'),dashT=new THREE.CanvasTexture(dashC),dashM=new THREE.MeshBasicMaterial({map:dashT});dashT.encoding=THREE.sRGBEncoding;
function drawDash(r){const g=dashG;g.fillStyle='#0d1014';g.fillRect(0,0,160,64);g.fillStyle='#e9f3ff';g.font='bold 40px system-ui,sans-serif';g.textAlign='right';g.textBaseline='middle';g.fillText(Math.round(Math.abs(r.v)*3.6),98,27);
  g.font='bold 14px system-ui,sans-serif';g.textAlign='left';g.fillText('km/h',104,35);g.fillStyle='#2a3038';g.fillRect(12,52,136,6);g.fillStyle=r.fuel<.15?'#ff5a4a':'#59d07a';g.fillRect(12,52,136*Math.max(0,Math.min(1,r.fuel)),6);dashT.needsUpdate=true;}
function rigRide(r){const Q=RIDE_POSE[r.pose||r.kind];if(!r.rider||!Q)return;while(r.rider.children.length)r.rider.remove(r.rider.children[0]);
  const p=makePerson({name:'你',h:1.72,skin:0xe8b996,hair:0x3a2a1c,top:0xf2c23d,bottom:0x2b3a67,shoe:0xffffff,long:false,sep:true,mats:me.mats});interact.pop();p.tag.remove();
  if(r.kind==='car')r.g.traverse(m=>{if(m.isMesh&&m.material===carWin)m.material=myWin;});
  if(r.kind==='car'){const sx=r.seatX||0,hood=new THREE.Mesh(new THREE.BoxGeometry(.16,.15,.36),carTrim),scr=new THREE.Mesh(new THREE.PlaneGeometry(.27,.108),dashM);hood.position.set(sx+.95,1.15,-.36);scr.position.set(sx+.868,1.158,-.36);scr.rotation.y=-Math.PI/2;r.g.add(hood,scr);drawDash(r);
    const mg=new THREE.PlaneGeometry(.3,.094),uv=mg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));const mir=new THREE.Mesh(mg,rearMat),back=new THREE.Mesh(new THREE.BoxGeometry(.03,.11,.32),carTrim),my=(r.roofY||1.46)-.19;   // the mirror hangs from the top of the windscreen, angled at the driver
    mir.position.set(sx+.6,my,-.02);mir.rotation.y=-Math.PI/2-.32;back.position.set(sx+.62,my,-.015);back.rotation.y=-.32;r.g.add(back,mir);}
  r.rider.add(p.root);p.root.position.set((r.seatX||0)+Q.x,Q.y+(r.roofY?Math.min(.12,Math.max(0,(r.roofY-1.465)*.3)):0),Q.z||0);p.root.rotation.y=Math.PI/2;p.ph=0;r.rig=p;r.rigQ=Q;
  const J=p.J;J.spine.rotation.x=Q.sx;J.neck.rotation.x=Q.nx;{const az=Q.az==null?.1:Q.az;J.al.rotation.set(Q.a,0,az);J.ar.rotation.set(Q.a,0,-az);}J.el.rotation.x=J.er.rotation.x=Q.e;J.hl.rotation.x=J.hr.rotation.x=Q.h;J.kl.rotation.x=J.kr.rotation.x=Q.k;}
rides.forEach(rigRide);
// the driver you see through your own car's windows is you: same skin, hair and whatever top you are wearing
function dressDriver(){const r=rides[0];if(!r.rider)return;for(const m of r.rider.children){if(!m.isMesh)continue;m.material=drvSkin.includes(m.material)||m.material===me.mats.skin?me.mats.skin:drvTop.includes(m.material)||m.material===me.mats.top?me.mats.top:me.mats.hair;}}
dressDriver();
// --- a neighbour out on her bicycle: she pedals up and down the main street by the kerb, waits at the red light, and rings her bell if you are in the way ---
// --- people out on bikes along the main street: the auntie who rides most of the day, a high-school boy on his way to and from school, and an old man who potters along slowly in the daytime ---
function mkCyclist(o,x0,dir,sp,who,doing,hours){const m=bikeMesh(false),Q=RIDE_POSE.bike;while(m.rider.children.length)m.rider.remove(m.rider.children[0]);
  const p=makePerson(o);interact.pop();p.tag.remove();
  m.rider.add(p.root);p.root.position.set(Q.x,Q.y-.05,0);p.root.rotation.y=Math.PI/2;m.rider.visible=true;
  const J=p.J;J.spine.rotation.x=Q.sx*.7;J.neck.rotation.x=Q.nx*.7;{const az=Q.az==null?.1:Q.az;J.al.rotation.set(Q.a,0,az);J.ar.rotation.set(Q.a,0,-az);}J.el.rotation.x=J.er.rotation.x=Q.e;
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;$('tags').appendChild(tag);
  return{m,p,tag,x:x0,dir,v:0,ph:0,bell:0,wait:0,ouch:0,why:'',sp,who,doing,hours};}
const cyclists=[mkCyclist({name:'騎車的阿姨',h:1.62,skin:0xd9a67e,hair:0x2a1c14,top:0xe94f37,bottom:0x35508a,shoe:0xf2f2f2,long:true},-60,1,4.2,'騎車的阿姨','騎腳踏車兜風',null),
  mkCyclist({name:'騎車的高中生',h:1.72,skin:0xe8bf9a,hair:0x161210,top:0xf4f4f4,bottom:0x23324f,shoe:0x202020,long:false},45,-1,5.2,'騎車的高中生','騎車上下學',()=>!isWeekend()&&((clock>=6.8&&clock<8.6)||(clock>=16&&clock<18.2))),
  mkCyclist({name:'騎車的阿伯',h:1.66,skin:0xc99a74,hair:0xbdbdbd,top:0x5a7a4a,bottom:0x4a4036,shoe:0x3a2a1c,long:false},5,1,3.1,'騎車的阿伯','慢慢騎車散步',()=>clock>=8.5&&clock<16.5)];
// a visitor on one of the orange hire bikes: only out on the street while a bike is missing from the park dock (see hireStep)
{const c=mkCyclist({name:'租車的遊客',h:1.7,skin:0xe2b48c,hair:0x2a1c14,top:0x3fa7a0,bottom:0xd8cfc0,shoe:0xf2f2f2,long:false},200,1,4.4,'租街角單車的遊客','騎街角單車逛逛',()=>c.out),orange=new THREE.MeshStandardMaterial({color:0xff8a1f,roughness:.4,metalness:.3});
  c.m.g.traverse(q=>{if(q.isMesh&&q.material.color&&q.material.color.getHex()===0xff5fa8)q.material=orange;});Object.assign(c,{hireRider:true,out:false,next:0,back:0});c.m.g.visible=false;cyclists.push(c);}
const cyclist=cyclists[0];
function updateCyclist(dt,t){for(const c of cyclists)stepCyclist(c,dt,t);}
function stepCyclist(c,dt,t){const S=WORLD.street,z=c.dir>0?S.z1-.5:S.z0+.5,show=dark<.75&&rain<.3&&(!c.hours||c.hours());c.bell-=dt;
  if(!show&&Math.abs(c.x-pos.x)>60){c.m.g.visible=false;c.tag.hidden=true;return;}c.m.g.visible=Math.abs(c.x-pos.x)<95;
  c.ouch-=dt;c.why='';let want=c.ouch>0?0:c.sp;const ahead=(x2,z2,r,lat)=>{const d=(x2-c.x)*c.dir;return d>0&&d<r&&Math.abs(z2-z)<(lat||1.25);};   // lat: how far to the side still counts as in her way (someone standing on the pavement is not)
  const stopX=c.dir>0?ZEBRA[0]-1.2:ZEBRA[1]+1.2,ds=(stopX-c.x)*c.dir;if((sigCars==='r'||sigCars==='y')&&ds>0&&ds<6){want=Math.min(want,Math.max(0,(ds-.5)*1.4));c.why='等紅燈';}else if(sigCars==='o'&&ds>-2&&ds<6){want=Math.min(want,2.2);c.why='紅綠燈沒電，慢慢過';}                 // red light at the crossing
  for(const n of people)if(!n.hidden&&ahead(n.pos.x,n.pos.z,3,.8)){want=0;c.why='等前面的人過';}for(const k of cars)if(k.on&&ahead(k.X==null?k.x:k.X,k.Z==null?k.z:k.Z,5.5,1.0)){want=0;c.why='等前面的車';}for(const o of cyclists)if(o!==c&&o.dir===c.dir&&o.m.g.visible&&ahead(o.x,z,4,1)){want=Math.min(want,o.v);c.why=c.why||'跟在後面騎';}   // only a car that has pulled right over to the kerb is in her way; one going by in its lane is not
  const me2=ride?[ride.x,ride.z]:[pos.x,pos.z];if(!onBus&&!aloft&&ahead(me2[0],me2[1],ride?5:3.2,ride?1.25:.8)){want=0;c.why='等你讓路';if(c.bell<=0){c.bell=3.5;tone(2093,.25,.12*hear(c.x,z,25),'sine');setTimeout(()=>tone(2093,.3,.1*hear(c.x,z,25),'sine'),170);say('叮鈴叮鈴！'+c.who+'在等你讓路。',true);}}
  if(ride&&c.ouch<=-4&&Math.abs(ride.v)>2&&Math.hypot(ride.x-c.x,ride.z-z)<1.5){c.ouch=3;c.v=0;ride.v*=-.25;sfxBump();addRep(-1);say('你差點撞倒'+c.who+'！嚇了一大跳：「開車要看路啊！」'+'★'.repeat(heat));}   // you clipped her: she stops, shaken, and you are in trouble
  if(c.ouch>0)c.why='被你嚇到了';
  c.v+=Math.max(-9*dt,Math.min(2.2*dt,want-c.v));c.x+=c.v*c.dir*dt;if(Math.abs(c.x)>82&&Math.abs(c.x-pos.x)>50){c.dir=-c.dir;c.x=Math.sign(c.x)*82;}else if(Math.abs(c.x)>98){c.dir=-c.dir;}
  const g=c.m.g;g.position.set(c.x,0,c.dir>0?S.z1-.5:S.z0+.5);g.rotation.y=c.dir>0?0:Math.PI;spinWheels(c.m,c.v,dt,0);
  c.ph+=c.v*dt*2.4;const w=Math.sin(c.ph),cs=Math.cos(c.ph),Q=RIDE_POSE.bike,J=c.p.J,st=c.v<.3?1:0;                                        // pedalling; one foot down when stopped
  J.hl.rotation.x=Q.h+w*.32+st*.75;J.kl.rotation.x=Q.k-w*.3+cs*.12-st*1.0;J.hr.rotation.x=Q.h-w*.32;J.kr.rotation.x=Q.k+w*.3-cs*.12;g.rotation.x=0;g.rotation.z=st*-.06;
  c.p.blinkT-=dt;if(c.p.blinkT<-.12)c.p.blinkT=2.2+Math.random()*4;c.p.lids.visible=c.p.blinkT<0;
  const f=c.p.faces,fc=c.ouch>0?'u':c.why?'n':'h';if(fc!==c.p.face){f[c.p.face].visible=false;f[fc].visible=true;c.p.face=fc;}
  pv3.set(c.x,1.95,g.position.z).project(camera);const near=Math.hypot(c.x-pos.x,g.position.z-pos.z)<14&&pv3.z<1&&Math.abs(pv3.x)<1.1&&Math.abs(pv3.y)<1.1&&!myRoom();c.tag.hidden=!near;
  if(near){c.tag.style.left=((pv3.x+1)/2*canvas.clientWidth)+'px';c.tag.style.top=((1-pv3.y)/2*canvas.clientHeight)+'px';const s2=c.who+' · '+(c.why||c.doing);if(c.tag.textContent!==s2)c.tag.textContent=s2;}}
function riderStep(dt,t){const r=ride;if(!r||!r.rig)return;const p=r.rig,Q=r.rigQ,J=p.J;
  if(r.kind==='bike'){p.ph+=r.v*dt*2.4;const w=Math.sin(p.ph),c=Math.cos(p.ph);J.hl.rotation.x=Q.h+w*.32;J.kl.rotation.x=Q.k-w*.3+c*.12;J.hr.rotation.x=Q.h-w*.32;J.kr.rotation.x=Q.k+w*.3-c*.12;}   // pedalling
  J.neck.rotation.set(Q.nx,0,0);const lean=r.kind==='boat'?0:(r.g.rotation.x||0);J.spine.rotation.set(Q.sx,0,0);
  if(cabin&&r.kind==='car'&&frame%5===0)drawDash(r);
  p.head.visible=!cabin;                                    // from the driver's seat your own head would be in the way
  if(r.kind==='car'){const k=Math.abs(r.v)>.3?(r.st||0):0;p.stS=(p.stS||0)+(k-(p.stS||0))*(1-Math.exp(-dt*7));const w=p.stS;       // turning the wheel: one hand goes up, the other down, and you look into the bend
    J.al.rotation.x=Q.a+w*.2;J.ar.rotation.x=Q.a-w*.2;J.el.rotation.x=Q.e-w*.12;J.er.rotation.x=Q.e+w*.12;J.neck.rotation.y=w*.4;}
  p.blinkT-=dt;if(p.blinkT<-.12)p.blinkT=2.2+Math.random()*4;p.lids.visible=p.blinkT<0;}

const meQ=new THREE.Quaternion(),swimQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),1.3);
function camBlocked(x,z){if(!inWorld(x,z,.2)&&!inSea(x,z))return true;
  for(const c of colliders)if(x>c[0]-.15&&x<c[1]+.15&&z>c[2]-.15&&z<c[3]+.15)return true;
  for(const d of doors){const c=doorArea(d);if(x>c[0]-.1&&x<c[1]+.1&&z>c[2]-.1&&z<c[3]+.1)return true;}
  return false;}
function setView(on){third=on;ray.far=on?8:4.5;$('bView').textContent='視角：'+(on?'第三人稱':'第一人稱');}
$('bView').onclick=toggleView;
function toggleView(){if(ride&&ride.rig){cabin=!cabin;const car=ride.kind==='car';say(cabin?(car?'車內視角：你坐在駕駛座上往前看，看得到方向盤和自己的手。':'第一人稱視角：你坐在'+ride.S.name+'上往前看，看得到自己的手。')+'移動滑鼠可以轉頭，再按 V 換回外面。':(car?'車外視角：鏡頭回到車子後面。':'鏡頭回到後面了。'));}else setView(!third);}
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat)toggleView();});
const deck=new THREE.Group();deck.visible=false;scene.add(deck);
{const d=new THREE.Mesh(new THREE.BoxGeometry(.8,.03,.22),new THREE.MeshStandardMaterial({color:0xd9623f,roughness:.6}));d.position.y=.09;d.castShadow=true;deck.add(d);
 for(const x of[-.27,.27])for(const z of[-.08,.08]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.04,10),M.black);w.rotation.x=Math.PI/2;w.position.set(x,.04,z);deck.add(w);}}
function thirdCam(dt,t){
  riderStep(dt,t);
  deck.visible=third&&boarding();if(deck.visible){deck.position.set(pos.x,jumpY,pos.z);deck.rotation.y=meYaw-Math.PI/2;}
  const on=third&&!ride&&!onBus&&aloft!==true&&!ferris.on&&!bump.on,fp=!third&&!ride&&!onBus&&aloft!==true&&!ferris.on&&!bump.on&&!seat&&waterDepth()<=1&&qIdx<2;   // fp: in first person you still have a body — look down and there are your legs, and you cast a shadow
  me.root.visible=on||(fp&&!vault);hand.visible=!on&&!vault;
  if(!on&&!fp&&!(mirrorOn&&!ride&&!onBus&&!aloft))return;
  const RY=onRoofTop?aloft.y:0;                                                  // up on the shop roof your feet are on the roof, not on the street                        // otherwise (sitting, swimming) the body is only worked out while a mirror can see it
  if(!third)meYaw=yaw+Math.PI;
  const sp=Math.hypot(vel.x,vel.z),moving=sp>.3&&!seat;
  if(moving&&third)meYaw+=angDiff(Math.atan2(vel.x,vel.z),meYaw)*(1-Math.exp(-dt*10));      // turn to face the way you walk
  const wd=waterDepth();
  let name='idle',y=me.stand+jumpY-wd+RY,lieQ2=null,hy=1.55+jumpY-wd*.75+RY;
  if(seat){const A=seat.A;name=A.pose;y=A.an[1];meYaw=A.yaw||0;hy=A.an[1]+.55;if(seat.lie)lieQ2=A.q;}
  else if(emote==='dance'&&!moving){name='dance';}
  else if(moving&&boarding()){name='idle';y+=.1;}                              // gliding: stand still on the deck
  else if(moving){name='walk';me.ph+=dt*sp*3.9;}
  pose(P,name,me,t);
  if(climb){const k=Math.sin(climb.h/.3*Math.PI),g=climb.moving?1:.25;meYaw=climb.R.ls>0?Math.PI:0;   // on a ladder: both arms up on the rails, hands and feet taking it in turns rung by rung
    P.alx=-2.55-k*.35*g;P.arx=-2.55+k*.35*g;P.elx=P.erx=-.55;P.alz=.12;P.arz=-.12;P.hlx=-.55-Math.max(0,k)*.6*g;P.hrx=-.55-Math.max(0,-k)*.6*g;P.klx=.7+Math.max(0,k)*.7*g;P.krx=.7+Math.max(0,-k)*.7*g;P.sx=.05;}
  if(vault){const k=Math.sin(Math.PI*Math.min(1,vault.t/VAULT_T));meYaw=Math.atan2(vault.dx,vault.dz);P.alx=P.arx=-.95;P.elx=P.erx=-.15;P.alz=.15;P.arz=-.15;P.hlx=-1.5*k;P.hrx=-1.15*k;P.klx=1.7*k;P.krx=1.2*k;P.sx=.45*k;}   // vaulting: hands down on the top, knees tucked up
  if(crouchK>.02&&!seat){const k=crouchK;P.hlx-=1.25*k;P.hrx-=1.25*k;P.klx+=2.0*k;P.krx+=2.0*k;P.sx=(P.sx||0)+.28*k;y-=.4*k;hy-=.55*k;}
  const swim=wd>1&&!seat&&!lieQ2;                                              // out of your depth: stretch out flat on the water and swim breaststroke
  if(swim){const s=Math.sin(t*4.2),go=sp>.2?1:0,o=Math.max(0,s)*go;y=-.15+Math.sin(t*2.2)*.03;hy=Math.max(hy,.7);P.sx=0;P.nx=-1.0;P.alx=P.arx=-2.75+s*.4*go;P.alz=.2+o*.75+(go?0:.5);P.arz=-.2-o*.75-(go?0:.5);P.elx=P.erx=-.15;
    P.hlx=s*.28*go;P.hrx=-s*.28*go;P.klx=.2+Math.max(0,-s)*.5*go;P.krx=.2+o*.5;P.yo=0;}
  if(emote==='yawn'){const k=Math.sin(Math.min(1,Math.max(0,(2.2-emoteT)/2.2))*Math.PI);P.alx=P.arx=-2.85*k;P.alz=.35*k;P.arz=-.35*k;P.elx=P.erx=-.7*k;P.nx=-.45*k;P.sx=(P.sx||0)-.1*k;}   // your own big yawn and stretch, seen in third person
  if(emote==='wave'){P.arx=-2.7;P.arz=-.25+Math.sin(t*11)*.35;P.erx=-.35;}
  if(emote==='five'){const q=Math.min(1,(1.1-emoteT)/.22);P.arx=fiveArm-.8+q*.8;P.arz=.16;P.erx=-.12;}   // your hand swings forward for the high five (fiveArm is where it ends up: level for an adult, a little lower for a child, down low for the dog's paw)
  if(me.cone){const eat=myIceT>0&&!swim&&!climb;me.cone.visible=eat;if(eat){const lk=Math.sin(t*2.2);me.coneScoop.scale.setScalar(Math.max(.3,Math.min(1,myIceT/20)));   // your ice cream: up to the mouth in third person; lower, in front of the chest, when you look through your own eyes
      if(fp){P.alx=-.8+lk*.06;P.elx=-1.3;P.alz=-.12;}else{P.alx=-1.15+lk*.2;P.elx=-1.8+lk*.25;P.alz=-.1;}}}
  if(me.juiceCup){if(juiceLend>0)juiceLend-=dt;const dr=myJuiceT>0&&!swim&&!climb&&!ride&&!(juiceLend>0);me.juiceCup.visible=dr;if(myJuiceT>0&&!(juiceLend>0))myJuiceT=ride?0:myJuiceT-dt;   // the juice the neighbour gave you: sip, lower, sip, until it is gone
    if(dr){const sip=Math.sin(t*1.7)>.35;if(fp){P.alx=-.8;P.elx=-1.3;P.alz=-.12;}else if(sip){P.alx=-1.15;P.elx=-1.85;P.alz=-.1;P.nx=.12;}else{P.alx=-.85;P.elx=-.75;P.alz=-.12;}
      me.juiceCup.rotation.x=-(me.J.al.rotation.x+me.J.el.rotation.x)+(sip&&!fp?.5:0);me.juiceCup.children[0].scale.y=Math.max(.12,Math.min(1,myJuiceT/JUICE_T));}}
  if(me.toy){const hug=myPlushOut&&!swim&&!climb&&!ride;me.toy.visible=hug&&!fp;if(hug&&!fp){P.arx=-.75;P.erx=-1.75;}}   // a toy bear from the claw machine held in the right arm
  const ck=held||fp||!on?null:carryKind();for(const k in carryG)carryG[k].visible=k===ck;
  if(carrying()){P.alx=P.arx=-.5;P.elx=P.erx=-1.05;P.alz=.07;P.arz=-.07;}                                       // a crate: elbows by your sides, forearms forward, a hand on each side of it
  else if(held){P.alx=P.arx=-1.15;P.elx=P.erx=-.7;}else if(ck){P.alx=P.arx=-.75;P.elx=P.erx=-.75;P.alz=-.2;P.arz=.2;}else if(use.umbrella){P.arx=-1.5;P.erx=-1.1;}else if(use.flashlight){P.arx=-1.2;P.erx=-.3;}
  const kp=1-Math.exp(-dt*(name==='walk'?20:9));JK.forEach(k=>me.cur[k]+=(P[k]-me.cur[k])*kp);
  const c=me.cur,J=me.J;
  J.spine.rotation.set(c.sx,0,c.sz);J.neck.rotation.set(c.nx,c.ny,0);
  J.al.rotation.set(c.alx,0,c.alz);J.ar.rotation.set(c.arx,0,c.arz);J.el.rotation.x=c.elx;J.er.rotation.x=c.erx;J.al.visible=J.ar.visible=!(fp&&carrying()&&!mirrorOn);   // carrying a crate in first person: the hands on the crate are yours
  
  J.hl.rotation.x=c.hlx;J.hr.rotation.x=c.hrx;J.kl.rotation.x=c.klx;J.kr.rotation.x=c.krx;
  liveBody(me,t,dt,name==='walk',0,!!lieQ2,emote?'h':heat?'u':'n');me.scarf.visible=seasonIdx===3&&!myRoom();
  me.root.position.set(pos.x,y+c.yo,pos.z);meQ.setFromAxisAngle(up3,meYaw);if(swim)meQ.multiply(swimQ);me.root.quaternion.slerp(lieQ2||meQ,1-Math.exp(-dt*8));
  me.um.visible=use.umbrella&&!fp;
  if(!third){const k=.2+.26*crouchK;me.root.position.x-=Math.sin(meYaw)*k;me.root.position.z-=Math.cos(meYaw)*k;return;}   // the body stands a little behind your eyes, so your own head never gets in the way of the view
  // the camera sits behind and a little above, as far back as it can get without going through a wall
  const cp=Math.cos(pitch),bx=Math.sin(yaw)*cp,by=-Math.sin(pitch),bz=Math.cos(yaw)*cp,far=3.4,indoors=!!myRoom();
  let dist=far;
  for(let i=1;i<=10;i++){const d=far*i/10,yy=hy+by*d+.25;if((!RY&&camBlocked(pos.x+bx*d,pos.z+bz*d))||yy<RY+.3||(indoors&&yy>RH-.12)){dist=far*(i-1)/10;break;}}
  dist=Math.max(.45,dist-.12);const lift=seat?.55:.25;
  if(seat)dist=Math.max(dist,1.9);                                           // the seat itself would count as a wall: stay back and look over it
  camera.position.set(pos.x+bx*dist,Math.min(hy+by*dist+lift,indoors?RH-.15:99),pos.z+bz*dist);camera.rotation.set(pitch,yaw,0);camera.updateMatrixWorld();
  if(held){held.p.set(pos.x+Math.sin(meYaw)*.42,y+.18,pos.z+Math.cos(meYaw)*.42);held.v.set(vel.x,0,vel.z);held.mesh.position.copy(held.p);if(carrying())held.mesh.rotation.y=meYaw;}   // the ball goes in your hands, not in front of the camera
}
// --- the wardrobe mirror: a second little camera sits where your eye would be on the other side of the glass and looks back into the room through the mirror's outline ---
const mirCam=new THREE.PerspectiveCamera();mirCam.matrixAutoUpdate=false;mirCam.matrixWorldAutoUpdate=false;let mirrorOn=false,mirrorInit=false,mirrorDraws=0;
const mE=new THREE.Vector3(),mX=new THREE.Vector3(),mZ=new THREE.Vector3(),mF=new THREE.Vector3();
function mirrorStep(){
  if(!mirrorInit){mirrorInit=true;const o=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();renderer.setRenderTarget(mirrorRT);renderer.setClearColor(0x8f9ba6,1);renderer.clear();renderer.setClearColor(cc,ca);renderer.setRenderTarget(o);}
  mirrorOn=false;const E=camera.position;let best=null,bd=49;
  for(const m of mirrors){if(!m.c){if(frame<3)return;m.mesh.updateWorldMatrix(true,false);m.c=m.mesh.getWorldPosition(new THREE.Vector3());m.n=new THREE.Vector3(0,0,1).transformDirection(m.mesh.matrixWorld);}
    const dx=m.c.x-E.x,dz=m.c.z-E.z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=m;}}
  if(!best)return;
  const c=best.c,n=best.n,d=(E.x-c.x)*n.x+(E.y-c.y)*n.y+(E.z-c.z)*n.z;if(d<.1)return;                        // behind it, or with your nose on the glass
  camera.getWorldDirection(mF);if(mF.x*(c.x-E.x)+mF.y*(c.y-E.y)+mF.z*(c.z-E.z)<0)return;                      // it is behind you
  mirrorOn=true;if(frame%2)return;
  mE.copy(E).addScaledVector(n,-2*d);mZ.copy(n).negate();mX.crossVectors(up3,mZ).normalize();
  mirCam.matrixWorld.makeBasis(mX,up3,mZ).setPosition(mE);mirCam.matrix.copy(mirCam.matrixWorld);mirCam.matrixWorldInverse.copy(mirCam.matrixWorld).invert();
  const vx=(c.x-mE.x)*mX.x+(c.z-mE.z)*mX.z,vy=c.y-mE.y,nr=d+.01,k=nr/d;                                      // the window to look through is the mirror itself; nothing nearer than the glass is drawn
  mirCam.projectionMatrix.makePerspective((vx-best.hw)*k,(vx+best.hw)*k,(vy+best.hh)*k,(vy-best.hh)*k,nr,80);mirCam.projectionMatrixInverse.copy(mirCam.projectionMatrix).invert();
  const rv=me.root.visible,hv=hand.visible,au=renderer.shadowMap.autoUpdate,o=renderer.getRenderTarget();
  me.root.visible=!ride&&!onBus&&!aloft;hand.visible=false;best.mesh.visible=false;renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(mirrorRT);renderer.render(scene,mirCam);renderer.setRenderTarget(o);
  me.root.visible=rv;hand.visible=hv;best.mesh.visible=true;renderer.shadowMap.autoUpdate=au;mirrorDraws++;
}
// --- clothes: click any wardrobe to change ---
const OUTFITS=[['黃色 T 恤、藍褲子',0xf2c23d,0x2b3a67,0xffffff,'tee'],['紅外套、黑褲子',0xc4553b,0x1c1c22,0x202024,'jacket'],['綠 T 恤、卡其褲',0x3f8a5a,0xc9b48a,0x5a3a26,'tee'],['白襯衫、灰褲子',0xf2efe8,0x6a6a72,0x2a2420,'shirt'],['紫色帽 T 運動服',0x7a4ab0,0x7a4ab0,0xf4f0e8,'hoodie'],['藍格子襯衫、牛仔褲',0x4f7fb8,0x34486a,0x8a5a34,'shirt'],['灰色帽 T、黑褲子',0x8d9098,0x232328,0xf2f2f2,'hoodie'],['卡其外套、深藍褲子',0xb89a66,0x2a3350,0x3a2a1c,'jacket']].concat(SHOP_WEAR.concat(TOWN_WEAR).map(W=>W.slice(0,5)));   // the bought ones come last: the shop's five, then the boutique's
const WEAR_FREE=OUTFITS.length-SHOP_WEAR.length-TOWN_WEAR.length;let wearOwned=[];    // which bought outfits are yours (0..4 the shop's, 5 and up the boutique's)
function railSync(){for(const r of wearRail)r.g.position.y=wearOwned.includes(r.i)?-9:0;}
let outfit=0;
function wear(i){outfit=i%OUTFITS.length;const O=OUTFITS[outfit],Q=me.mats;Q.top.color.set(O[1]);Q.bot.color.set(O[2]);Q.shoe.color.set(O[3]);Q.pale.color.set(O[1]).lerp(wearWhite,.55);Q.deep.color.set(O[1]).multiplyScalar(.62);
  for(const q of[me].concat(rides.map(r=>r.rig).filter(Boolean)))for(const k in q.styleG)q.styleG[k].visible=k===O[4];}   // collar and buttons, hood, or open jacket: whichever goes with this outfit, on foot and on a bike alike
const wearWhite=new THREE.Color(0xffffff);
const HAIRS=['短短的平頭','短髮齊瀏海','短髮旁分','長直髮','馬尾','包頭'],HAIRCOL=[[0x3a2a1c,'深棕色'],[0x16120f,'黑色'],[0x8a5a2c,'淺棕色'],[0xc9a24a,'金色'],[0x9a3b2a,'紅棕色'],[0x9aa0a8,'灰色']];let hairIdx=1,hairCol=0;
function setHair(i,c){hairIdx=((i%6)+6)%6;hairCol=((c%6)+6)%6;me.mats.hair.color.setHex(HAIRCOL[hairCol][0]);for(const q of[me].concat(rides.map(r=>r.rig).filter(Boolean)))q.hairG.forEach((g,k)=>{g.visible=k===hairIdx;});}
function nextHair(){if(Math.hypot(camera.position.x-pos.x,camera.position.z-pos.z)>9)return;stats.hair=(stats.hair||0)+1;let i=hairIdx+1,c=hairCol;if(i>=6){i=0;c++;}setHair(i,c);say('你換了髮型：'+HAIRCOL[hairCol][1]+'的'+HAIRS[hairIdx]+'。'+(third?'':'按 V 可以看看自己。')+'（六種髮型輪完會換下一種髮色）');}
function nextOutfit(){if(Math.hypot(camera.position.x-pos.x,camera.position.z-pos.z)>9)return;let k=outfit;do{k=(k+1)%OUTFITS.length;}while(k>=WEAR_FREE&&!wearOwned.includes(k-WEAR_FREE));wear(k);say('你換上了：'+OUTFITS[outfit][0]+'。'+(third?'':'按 V 可以看看自己。'));}
