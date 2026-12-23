/* ---------- physics: gravity, attraction, and pushes that always come in pairs ---------- */
const GMODES=[[9.8,'地球'],[1.62,'月球'],[0,'無重力']];let gIdx=0;
const BIG_G=.025,PH=1/240,PLAYER_M=70;
$('bGrav').onclick=()=>{gIdx=(gIdx+1)%3;$('bGrav').textContent='重力：'+GMODES[gIdx][1];
  say(['地球重力：每秒往下加快 9.8 公尺。','月球重力：只有地球的六分之一，球跳得又高又慢。','沒有重力：踢一下，球就一直飄。'][gIdx]);};
let sayAt=0;
let sayTimer=0;
function say(txt,soft){const now=performance.now();if(soft&&now-sayAt<400)return;sayAt=now;           // a note that shows for a few seconds, then goes away
  const el=$('phys');el.textContent=txt;el.hidden=false;readAloud(txt,soft);clearTimeout(sayTimer);sayTimer=setTimeout(()=>{el.hidden=true;},7000);}
function ballTex(kind){const c=cv(256,128),g=c.getContext('2d');
  if(kind==='basket'){g.fillStyle='#c8591c';g.fillRect(0,0,256,128);g.strokeStyle='#1a0f0a';g.lineWidth=3;
    g.beginPath();g.moveTo(0,64);g.lineTo(256,64);for(const x of[1,128,255]){g.moveTo(x,0);g.lineTo(x,128);}g.stroke();
    for(const x of[64,192]){g.beginPath();g.ellipse(x,64,34,64,0,0,7);g.stroke();}}
  else if(kind==='beach'){['#ff4f6a','#fff6e8','#2aa7c9','#fff6e8','#ffc23d','#fff6e8'].forEach((col,i)=>{g.fillStyle=col;g.fillRect(i*256/6,0,256/6+1,128);});}
  else if(kind==='tennis'){g.fillStyle='#c9e03a';g.fillRect(0,0,256,128);g.strokeStyle='#f7f7ee';g.lineWidth=5;g.beginPath();
    for(let x=0;x<=256;x+=4){const y=64+Math.sin(x/256*Math.PI*4)*34;x?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
  else if(kind==='bowl'){g.fillStyle='#151a3a';g.fillRect(0,0,256,128);for(let i=0;i<60;i++){g.strokeStyle=`rgba(120,150,255,${rnd(.05,.25)})`;g.lineWidth=rnd(1,4);
    const x=rnd(0,256),y=rnd(0,128);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rnd(-60,60),y+rnd(-30,30),x+rnd(-60,60),y+rnd(-30,30),x+rnd(-80,80),y+rnd(-40,40));g.stroke();}}
  else{g.fillStyle='#2a0f4a';g.fillRect(0,0,256,128);for(let i=0;i<40;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,120,220':'120,220,255'},${rnd(.1,.4)})`;
    g.beginPath();g.arc(rnd(0,256),rnd(0,128),rnd(3,14),0,7);g.fill();}}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
const bodies=[];
function addBall(name,r,m,e,drag,mat,x,y,z){
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,28,18),mat);mesh.castShadow=true;mesh.receiveShadow=true;dyn.add(mesh);
  const b={name,r,m,e,drag,p:new THREE.Vector3(x,y,z),v:new THREE.Vector3(),mesh,ground:false,ax:new THREE.Vector3(1,0,0),w:0};
  mesh.position.copy(b.p);mesh.rotation.set(rnd(0,6),rnd(0,6),0);
  mesh.userData={tip:'點一下：踢'+name+'（'+m+' 公斤）',act:()=>kick(b)};interact.push(mesh);bodies.push(b);return b;}
const orbTex=ballTex('orb');
const orbMat=new THREE.MeshStandardMaterial({map:orbTex,emissiveMap:orbTex,emissive:0xffffff,emissiveIntensity:.15,roughness:.25,metalness:.3});
const std=(kind,o)=>new THREE.MeshStandardMaterial(Object.assign({map:ballTex(kind)},o));
const BALLS={                                            // name, radius (m), mass (kg), bounciness, air drag, material
  basket:['籃球',.12,.6,.78,.05,()=>std('basket',{roughness:.75})],
  beach:['海灘球',.18,.1,.7,1.1,()=>std('beach',{roughness:.35})],
  bowl:['保齡球',.11,6,.2,.01,()=>std('bowl',{roughness:.08,metalness:.2})],
  tennis:['網球',.033,.058,.74,.12,()=>std('tennis',{roughness:.95})],
  orb:['引力球',.14,30,.3,.02,()=>orbMat]
};
for(const H of houses)H.balls.forEach(q=>{const B=BALLS[q.kind],b=addBall(B[0],B[1],B[2],B[3],B[4],B[5](),q.x,q.y||B[1],q.z);b.kind=q.kind;if(q.kind==='basket')H.basket=b;});
for(const q of WORLD.balls){const B=BALLS[q.kind],b=addBall(B[0],B[1],B[2],B[3],B[4],B[5](),q.x,q.y||B[1],q.z);b.kind=q.kind;}
const orbs=bodies.filter(b=>b.kind==='orb');
// --- street clutter you can knock about: traffic cones, wheelie bins and cardboard boxes. To the physics each is a ball like any other
//     (so cars, bikes, kicks and the wind all work on it); what you see is a cone, bin or box that tumbles as it rolls and comes to rest
//     either upright or on its side ---
function addProp(name,kind,r,m,e,drag,build,lift,x,z){const g=new THREE.Group(),inner=new THREE.Group();inner.position.y=lift;g.add(inner);build(inner);inner.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});dyn.add(g);
  const b={name,kind,prop:true,r,m,e,drag,p:new THREE.Vector3(x,r,z),v:new THREE.Vector3(),mesh:g,ground:false,ax:new THREE.Vector3(1,0,0),w:0};g.position.copy(b.p);g.rotation.y=rnd(0,6.28);
  inner.children.forEach(o=>{if(o.isMesh){o.userData={tip:'點一下：踢'+name+'（'+m+' 公斤）',act:()=>kick(b)};interact.push(o);}});bodies.push(b);return b;}
{const orange=new THREE.MeshStandardMaterial({color:0xf2671f,roughness:.6}),white=new THREE.MeshStandardMaterial({color:0xf4f1ea,roughness:.6}),rubber=new THREE.MeshStandardMaterial({color:0x232326,roughness:.9}),
  green=new THREE.MeshStandardMaterial({color:0x2f6b4a,roughness:.55}),card=new THREE.MeshStandardMaterial({color:0xb98f5c,roughness:.95}),tape=new THREE.MeshStandardMaterial({color:0x8a6a3e,roughness:.8});
  const M3=(geo,mat,y,par)=>{const m=new THREE.Mesh(geo,mat);m.position.y=y;par.add(m);return m;};
  const cone=g=>{M3(new THREE.BoxGeometry(.3,.03,.3),rubber,-.235,g);M3(new THREE.CylinderGeometry(.025,.12,.46,12),orange,0,g);M3(new THREE.CylinderGeometry(.063,.086,.1,12),white,.04,g);};
  const bin=g=>{M3(new THREE.CylinderGeometry(.21,.17,.66,14),green,0,g);M3(new THREE.CylinderGeometry(.225,.225,.05,14),rubber,.35,g);M3(new THREE.BoxGeometry(.12,.03,.03),rubber,.39,g);};
  const box=g=>{M3(new THREE.BoxGeometry(.4,.34,.4),card,0,g);M3(new THREE.BoxGeometry(.405,.345,.06),tape,0,g);};
  const wood=new THREE.MeshStandardMaterial({color:0xa8774a,roughness:.7}),seatW=new THREE.MeshStandardMaterial({color:0xc4935e,roughness:.6});
  const stool=g=>{M3(new THREE.BoxGeometry(.36,.04,.36),seatW,.205,g);for(const [lx,lz] of [[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]]){const l=M3(new THREE.BoxGeometry(.035,.41,.035),wood,-.02,g);l.position.x=lx;l.position.z=lz;}
    for(const k of [-1,1]){const r=M3(new THREE.BoxGeometry(.3,.025,.025),wood,-.1,g);r.position.z=k*.14;}};   // four legs and two rungs
  for(const H of houses)for(const q of H.stools||[]){const b=addProp('小板凳','stool',.2,1.5,.3,.3,stool,.025,q.x,q.z);b.house=H.id;
    ACT['stool'+H.id]={type:'stoolSeat',ap:[q.x+.6,q.z],an:[q.x,.47,q.z],yaw:0,pose:'sit',label:'坐在小板凳上看電視',house:H.id,owner:-1700-H.id,room:null,decorOff:true,stool:b,pref:-1,tvYaw:(Object.values(ACT).find(T=>T.type==='tv'&&T.house===H.id)||{yaw:0}).yaw};
    ACT['hunt'+H.id]={type:'stoolHunt',ap:[q.x,q.z],yaw:0,pose:'pickup',label:'找到小板凳了',house:H.id,owner:-1900-H.id,room:null,hunt:b};}   // where someone goes to fetch it when it has been left out (moved to the stool each time)   // a seat that follows the stool around: only there while it stands still on its legs
  const chair=g=>{M3(new THREE.BoxGeometry(.4,.04,.4),seatW,.2,g);for(const [lx,lz] of [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]]){const l=M3(new THREE.BoxGeometry(.04,.44,.04),wood,-.02,g);l.position.x=lx;l.position.z=lz;}
    for(const lx of [-.17,.17]){const p=M3(new THREE.BoxGeometry(.04,.46,.04),wood,.45,g);p.position.x=lx;p.position.z=-.17;}const bk=M3(new THREE.BoxGeometry(.38,.16,.03),seatW,.58,g);bk.position.z=-.17;
    for(const k of [-1,1]){const r=M3(new THREE.BoxGeometry(.025,.025,.34),wood,-.12,g);r.position.x=k*.17;}};   // four legs, two rungs and a back
  for(const H of houses)for(const q of H.chairs||[]){const b=addProp('木頭椅子','chair',.24,3.5,.25,.35,chair,0,q.x,q.z);b.house=H.id;b.home={x:q.x,z:q.z};
    ACT['chair'+H.id]={type:'chairSeat',ap:[q.x,q.z+.55],an:[q.x,.48,q.z],yaw:0,pose:'sit',label:'坐在木頭椅子上看電視',house:H.id,owner:-2100-H.id,room:null,decorOff:true,seatBody:b,pref:-2,tvYaw:(Object.values(ACT).find(T=>T.type==='tv'&&T.house===H.id)||{yaw:0}).yaw};
    ACT['huntc'+H.id]={type:'stoolHunt',ap:[q.x,q.z],yaw:0,pose:'pickup',label:'找到椅子了',house:H.id,owner:-2200-H.id,room:null,hunt:b};}   // where a grown-up goes to fetch the chair when it has been left outside   // a seat that follows the chair: you sit facing away from its back, and only while it stands still on its legs
  for(const q of WORLD.props||[]){const P=q.kind==='cone'?['三角錐',.17,1.2,.35,.25,cone,.08]:q.kind==='bin'?['垃圾桶',.24,7,.2,.12,bin,.09]:['紙箱',.2,.9,.3,.5,box,-.03];addProp(P[0],q.kind,P[1],P[2],P[3],P[4],P[5],P[6],q.x,q.z);}}
const qUp=new THREE.Quaternion(),vUp=new THREE.Vector3(),vTo=new THREE.Vector3();
const n_at=(n,k)=>n.act===k&&(n.phase==='at'||n.phase==='in');
function stoolStep(){for(const k in ACT){const A=ACT[k],b=A.stool;if(!b)continue;
  {const H=houses[A.house],rb=roomAt(b.p.x,b.p.z),home=!!rb&&rb.house===H;   // the stool belongs to a house: carry it off and the family notices; bring it back and they thank you
    if(H.no!==1&&!H.lot.forSale){const fam=d=>people.find(m=>houses[m.home]===H&&!m.hidden&&!m.lie&&!m.react&&inHouse(m,H)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<d);
      if(!home&&!b.away){b.away=true;b.awayAt=performance.now();b.awayBy=b.held?1:0;stats.stoolOut=(stats.stoolOut||0)+1;const n=b.held&&fam(9);if(n){b.missDay=day;react(n,n.o.kid?'你要把我的小板凳拿去哪裡？':n.like>=2?'要借小板凳喔？用完記得拿回來就好。':'欸！那是我們家的小板凳，記得拿回來喔！',2.4,null);n.react.at={pos};}}
      else if(home&&b.away&&!b.held){b.away=false;const n=fam(8);if(n){stats.stoolBack=(stats.stoolBack||0)+1;if(b.awayBy)n.like=Math.min(5,n.like+.1);react(n,n.o.kid?'小板凳回來了！':'謝謝你把小板凳拿回來。',2.2,'wave');n.react.at={pos};}}
      else if(b.away&&b.missDay!==day){const n=fam(12);if(n){b.missDay=day;react(n,'咦，我們家的小板凳呢？',2.2,null);}}}}
  const npc=people.find(n=>n.want===k&&!n.hidden&&n.goal);
  b.seatOn=(!!seat&&seat.k===k)||!!(npc&&n_at(npc,k));if(b.seatOn){b.v.set(0,0,0);b.w=0;continue;}   // someone is on it: it stays put, and they do not bump it
  const up=!b.held&&!b.fixing&&b.p.y<1.2&&vUp.set(0,1,0).applyQuaternion(b.mesh.quaternion).y>.9,ok=up&&b.v.length()<.25;A.decorOff=npc?!up:!ok;   // resting on the floor, a doorstep or a kerb all count
  if(npc&&(!up||b.away)){npc.resume=null;setGoal(npc,npc.goal.id);continue;}   // knocked over (or picked up) before they got to it: they find somewhere else
  if(!ok&&!npc)continue;
  if(npc){A.yaw=A.tvYaw;A.an[0]=b.p.x;A.an[1]=b.p.y+.27;A.an[2]=b.p.z;A.ap[0]=b.p.x-Math.sin(A.yaw)*.5;A.ap[1]=b.p.z-Math.cos(A.yaw)*.5;continue;}   // a neighbour heading for it: they sit facing the TV, the way the sofa faces
  const dx=pos.x-b.p.x,dz=pos.z-b.p.z,L=Math.hypot(dx,dz)||1;A.an[0]=b.p.x;A.an[1]=b.p.y+.27;A.an[2]=b.p.z;A.ap[0]=b.p.x+dx/L*.55;A.ap[1]=b.p.z+dz/L*.55;A.yaw=Math.atan2(-dx,-dz);}}   // sit facing away from where you came from
// the chair's seat follows the chair: usable while it stands still on its legs; you face out over the front edge (away from the back) and get up in front of it
function chairStep(){for(const k in ACT){const A=ACT[k],b=A.seatBody;if(!b)continue;
  const npc=people.find(n=>n.want===k&&!n.hidden&&n.goal),rb=roomAt(b.p.x,b.p.z);A.away=!(rb&&rb.house===houses[A.house]);   // carried out of the house: the family will not walk out to sit on it
  if(A.away&&!b.away){b.away=true;b.awayAt=performance.now();b.awayBy=b.held?1:0;}else if(!A.away&&b.away&&!b.held&&!b.carry){b.away=false;b.awayBy=0;}   // remember when it went out (the family goes to fetch it later)
  const q=b.mesh.quaternion,on=!!npc&&n_at(npc,k);
  if(on){if(!A.turned){A.turned=true;q.setFromAxisAngle(up3,A.tvYaw);b.mesh.position.copy(b.p);}A.an[0]=b.p.x;A.an[2]=b.p.z;}   // they turn the chair to face the TV as they sit down
  b.seatOn=(!!seat&&seat.k===k)||on;if(b.seatOn){b.v.set(0,0,0);b.w=0;continue;}A.turned=false;
  const ok=!b.held&&!b.fixing&&b.p.y<1.2&&vUp.set(0,1,0).applyQuaternion(q).y>.9&&b.v.length()<.25;A.decorOff=!ok;
  if(npc&&(!ok&&b.v.length()<.25||A.away||b.held)){npc.resume=null;setGoal(npc,npc.goal.id);continue;}   // knocked over, picked up or carried off before they sat: they find somewhere else
  if(npc&&b.v.length()<.25){A.yaw=A.tvYaw;A.an[0]=b.p.x;A.an[1]=b.p.y+.24;A.an[2]=b.p.z;A.ap[0]=b.p.x-Math.sin(A.yaw)*.5;A.ap[1]=b.p.z-Math.cos(A.yaw)*.5;continue;}   // a neighbour heading for it: they will sit facing the TV
  if(!ok)continue;
  vTo.set(0,0,1).applyQuaternion(q);const L=Math.hypot(vTo.x,vTo.z)||1,fx=vTo.x/L,fz=vTo.z/L;
  A.an[0]=b.p.x;A.an[1]=b.p.y+.24;A.an[2]=b.p.z;A.ap[0]=b.p.x+fx*.55;A.ap[1]=b.p.z+fz*.55;A.yaw=Math.atan2(fx,fz);}}
// a grown-up of the family walking past their own stool left outside picks it up, carries it home in front of them and sets it back in the living room
let huntPick=null;   // the one fetching spot setGoal may hand out right now (each family has two: stool and chair)
const propName=b=>b.kind==='chair'?'木頭椅子':'小板凳';
function stoolFetch(){const now=performance.now();for(const k in ACT){const b=ACT[k].stool||ACT[k].seatBody;if(!b)continue;const isChair=b.kind==='chair';
    if(b.fixing&&b.fixFn&&(!b.fixBy.react||b.fixBy.react.after!==b.fixFn)){b.fixing=false;b.fixBy.carryStool=null;b.fixFn=null;}   // they were interrupted while bending for it (someone talked to them, a fright): let it go, so it can be picked up later
    if(!b.away||b.held||b.carry||b.fixing||b.seatOn||now-(b.awayAt||0)<20000||b.v.length()>.3||b.p.y>1.2)continue;const H=houses[b.house];if(!H||H.no===1||H.lot.forSale)continue;
    const hk=(isChair?'huntc':'hunt')+b.house,HA=ACT[hk];HA.ap[0]=b.p.x+.55;HA.ap[1]=b.p.z;HA.yaw=-Math.PI/2;   // the fetching spot follows the stool, facing it
    const n=people.find(m=>m.home===b.house&&(!m.o.kid||(m.want===hk&&!isChair))&&!m.guard&&!m.visitor&&!m.hidden&&!m.lie&&!m.react&&!m.riding&&!m.carryStool&&!(m.sick>0)&&(m.phase==='go'||m.want===hk)&&m.pos.y<.6&&Math.hypot(m.pos.x-b.p.x,m.pos.z-b.p.z)<2.6);
    if(!n){huntSend(b,H,hk);continue;}
    b.fixing=true;n.carryStool=b;b.fixBy=n;react(n,n.o.kid?'找到了！我的小板凳！我把它抱回家。':'咦，這不是我們家的'+propName(b)+'嗎？怎麼在這裡？我拿回家。',1.8,'bend',b.fixFn=()=>{b.fixing=false;b.fixFn=null;if(b.held||n.hidden||n.riding){n.carryStool=null;return;}
      b.held=true;b.carry=n;b.v.set(0,0,0);b.w=0;n.resume=null;setGoal(n,'window');const sk=isChair?'chairFetchUp':'stoolFetchUp';stats[sk]=(stats[sk]||0)+1;});n.react.at={pos:b.p};
    if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<15)say('🪑 '+n.o.name+(n.o.kid?'找到自己的小板凳了，要把它抱回家。':'看到自己家的'+propName(b)+'在外面，要把它拿回家。'),true);}}
// you borrowed the stool and have kept it 3 minutes: a family member who meets you (within 4 m) asks for it back; ask again 3 minutes later and they are less pleased each time
function stoolNag(){const now=performance.now();for(const k in ACT){const b=ACT[k].stool||ACT[k].seatBody;if(b&&!b.away&&b.nagN){b.nagN=0;b.nagAt=0;}if(!b||!b.away||!b.awayBy||b.carry||now-b.awayAt<180000||(b.nagAt&&now-b.nagAt<180000))continue;
    const n=people.find(m=>m.home===b.house&&!m.guard&&!m.visitor&&!m.hidden&&!m.lie&&!m.react&&!m.riding&&!m.carryStool&&!m.onRoof&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<4);if(!n)continue;
    b.nagAt=now;b.nagN=(b.nagN||0)+1;{const sk=b.kind==='chair'?'chairNag':'stoolNag';stats[sk]=(stats[sk]||0)+1;}const again=b.nagN>1;
    const nm=propName(b),isChair=b.kind==='chair';   // the stool is the kid's own; the chair is the family's
    const line=n.o.kid?(isChair?(again?'那張椅子是我們家的啦！快點還回來！':'你拿走我們家的椅子還沒還耶！'):again?'我的小板凳！你到底什麼時候要還我啦！':'你借我的小板凳還沒還我耶！'):again?(n.like>=2?'那張'+nm+'……你是不是忘記還了？我們家要用耶。':nm+'到底什麼時候要還啦！'):(n.like>=2?'那張'+nm+'你還在用嗎？用完記得拿回來喔。':'欸，你借我們家的'+nm+'什麼時候要還？');
    if(again&&!n.o.kid)n.like=Math.max(-5,n.like-.15);react(n,line,2.4,again?'glare':null);n.react.at={pos};}}
// handing the stool you are holding back to someone of its family (talk menu): they take it from you, say thanks and carry it home themselves
function stoolGive(n){const b=held;if(!b||(b.kind!=='stool'&&b.kind!=='chair')||b.house!==n.home||(b.kind==='chair'&&n.o.kid))return false;held=null;const nag=b.nagN||0,isChair=b.kind==='chair',nm=propName(b);
  n.like=Math.min(5,n.like+(nag?.05:.15));{const sk=isChair?'chairGive':'stoolGive';stats[sk]=(stats[sk]||0)+1;}b.awayBy=0;b.nagN=0;b.nagAt=0;b.v.set(0,0,0);b.w=0;
  b.held=true;b.carry=n;n.carryStool=b;if(!inHouse(n,houses[b.house])){n.resume=null;setGoal(n,'window');}   // at home it goes straight back in the corner (stoolCarry)
  showTalk(n,n.o.kid?'耶！我的小板凳回來了！謝謝你！':nag?'終於還回來了……謝謝。':n.like>=2?'謝謝你特地把'+nm+'拿來還，我自己拿回家就好。':'謝謝你拿來還，我把'+nm+'拿回家放好。');return true;}
// left out a long while (90 s): a grown-up at home who is not busy goes out on purpose to fetch it, in the daytime
function huntSend(b,H,hk){const now=performance.now();if(now-b.awayAt<90000||(b.huntAt&&now-b.huntAt<45000)||clock<7||clock>=21||people.some(m=>m.want===hk))return;
  const ok=m=>m.home===b.house&&!m.guard&&!m.visitor&&!m.hidden&&!m.lie&&!m.react&&!m.riding&&!m.carryStool&&!(m.sick>0)&&inHouse(m,H)&&m.goal&&!onShift(m)&&!['sleep','work','party','guest','visit','powerCheck','lift','hang','catch','umbRet','fiveCome','hideSeek','seekYou','trash','parcel','stoolHunt'].includes(m.goal.id);
  const isChair=b.kind==='chair',n=people.find(m=>!m.o.kid&&ok(m))||(!isChair&&clock>=8&&clock<19?people.find(m=>m.o.kid&&ok(m)):null);   // the chair is too big for the kids   // a grown-up goes if one is free; otherwise, in the daytime, a kid goes after their own stool
  if(!n)return;b.huntAt=now;n.resume=n.goal;huntPick=hk;setGoal(n,'stoolHunt');huntPick=null;react(n,n.o.kid?'我的小板凳還在外面！我去把它找回來！':'咦，我們家的'+propName(b)+'怎麼還沒回來？我出去找找。',1.8,null);const sk=isChair?'chairHunt':'stoolHunt';stats[sk]=(stats[sk]||0)+1;
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<20||Math.hypot(b.p.x-pos.x,b.p.z-pos.z)<20)say('🪑 '+n.o.name+'出門去找自己家的'+propName(b)+'了。',true);}
// the save remembers where each family's stool was left outside (in your hands: where you stand), so a reload does not magic them all home
function stoolSave(){const out=[];for(const k in ACT){const b=ACT[k].stool;if(!b||!b.away||b.carry)continue;const P=held===b?pos:b.p;out.push([b.house,+P.x.toFixed(2),+P.z.toFixed(2),held!==b&&vUp.set(0,1,0).applyQuaternion(b.mesh.quaternion).y<.5?1:0]);}return out;}
function stoolLoad(arr){for(const e of arr){if(!Array.isArray(e)||!isFinite(e[1])||!isFinite(e[2]))continue;const A=ACT['stool'+e[0]],b=A&&A.stool;if(!b)continue;
  b.p.set(e[1],b.r,e[2]);b.v.set(0,0,0);b.w=0;b.mesh.position.copy(b.p);if(e[3]===1)b.mesh.quaternion.setFromAxisAngle(vUp.set(1,0,0),Math.PI/2);b.away=true;b.awayAt=performance.now();b.awayBy=1;}}
// the save remembers each wooden chair that is not where it started (moved, or knocked over): place, which way it faces, and whether it lies on its side
function chairSave(){const out=[];for(const b of bodies){if(b.kind!=='chair')continue;const P=held===b?pos:b.p,q=b.mesh.quaternion,lying=held!==b&&vUp.set(0,1,0).applyQuaternion(q).y<.5;
    if(!lying&&Math.hypot(P.x-b.home.x,P.z-b.home.z)<.3)continue;vTo.set(0,0,1).applyQuaternion(q);out.push([b.house,+P.x.toFixed(2),+P.z.toFixed(2),+Math.atan2(vTo.x,vTo.z).toFixed(2),lying?1:0]);}return out;}
function chairLoad(arr){for(const e of arr){if(!Array.isArray(e)||!isFinite(e[1])||!isFinite(e[2]))continue;const b=bodies.find(c=>c.kind==='chair'&&c.house===e[0]);if(!b)continue;
  b.p.set(e[1],b.r,e[2]);b.v.set(0,0,0);b.w=0;b.mesh.position.copy(b.p);b.mesh.quaternion.setFromAxisAngle(up3,isFinite(e[3])?e[3]:0);if(e[4]===1)b.mesh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(vUp.set(1,0,0),Math.PI/2));}}
// every frame: the stool rides in front of whoever is carrying it; at home it goes back to its corner; if they get on a bus, a ride or lie down, it is set down where they are
function stoolCarry(){for(const k in ACT){const b=ACT[k].stool||ACT[k].seatBody;if(!b||!b.carry)continue;const isChair=b.kind==='chair';const n=b.carry,H=houses[b.house];
    if(n.hidden||n.riding||n.lie||held===b){b.carry=null;n.carryStool=null;if(held!==b){b.held=false;b.p.set(n.pos.x,b.r,n.pos.z);b.v.set(0,0,0);}continue;}
    if(inHouse(n,H)){const q=isChair?b.home:H.stools[0];b.carry=null;n.carryStool=null;b.held=false;b.away=false;b.awayBy=0;b.p.set(q.x,b.r,q.z);b.v.set(0,0,0);b.w=0;b.mesh.quaternion.setFromAxisAngle(up3,isChair?0:rnd(0,6.28));b.mesh.position.copy(b.p);
      const sk=isChair?'chairFetch':'stoolFetch';stats[sk]=(stats[sk]||0)+1;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<12)say('🪑 '+n.o.name+(isChair?'把木頭椅子搬回客廳放好了。':'把小板凳放回客廳的牆角了。'),true);continue;}
    b.p.set(n.pos.x+Math.sin(n.yaw)*.38,(n.y||.92)-.12,n.pos.z+Math.cos(n.yaw)*.38);b.v.set(0,0,0);b.w=0;b.mesh.position.copy(b.p);b.mesh.quaternion.setFromAxisAngle(up3,n.yaw);}}
// kicking the stool over in somebody else's living room: whoever is in the room has something to say about it
function stoolKicked(b){const r=roomAt(b.p.x,b.p.z),H=houses[b.house];if(!r||(H&&H.lot.forSale&&homeOwned))return;const now=performance.now()/1000;if(b.toldAt&&now-b.toldAt<20)return;
  const n=people.find(m=>!m.hidden&&!m.lie&&!m.react&&roomAt(m.pos.x,m.pos.z)===r&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<6);if(!n)return;b.toldAt=now;stats.stoolScold=(stats.stoolScold||0)+1;
  const mine=n.home===b.house,line=n.o.kid?'哈哈，小板凳飛起來了！再一次！':!mine?'欸，這是別人家的小板凳耶……':n.o.patience<.5?'別在屋子裡踢東西啦！':'小心一點，別踢壞了喔。';
  if(!n.o.kid&&mine)n.like=Math.max(-5,n.like-.2);react(n,line,2.2,n.o.kid?'wave':n.o.patience<.5?'glare':null);n.react.at={pos};}
let baskets=0;
const fwd=new THREE.Vector3();
function kick(b){if(b.carry){say(b.carry.o.name+'正拿著'+b.name+'走回家，不要踢啦。');return;}
  camera.getWorldDirection(fwd);
  if(Math.hypot(b.p.x-pos.x,b.p.z-pos.z)>2.6){say('太遠了，走近一點再踢。');return;}
  fwd.y+=.35;fwd.normalize();
  const J=Math.min(4,b.m*9);                              // the push, in newton-seconds
  b.v.addScaledVector(fwd,J/b.m);vel.x-=fwd.x*J/PLAYER_M;vel.z-=fwd.z*J/PLAYER_M;   // same push, opposite way, on you
  b.kickBy='你';b.kickAt=performance.now()/1000;
  if(b.kind==='stool')stoolKicked(b);
  say('你踢了'+b.name+'：'+(b.prop?b.name:'球')+'被往前推 '+J.toFixed(1)+' 牛頓·秒，你也被往後推一樣多。你比較重，所以幾乎沒動。');
}
// push a ball out of something it touches, bounce it, and return how hard the push was
function contact(b,nx,ny,nz,pen,svx,svz,M){
  b.p.x+=nx*pen;b.p.y+=ny*pen;b.p.z+=nz*pen;
  const rx=b.v.x-svx,ry=b.v.y,rz=b.v.z-svz,vn=rx*nx+ry*ny+rz*nz;
  if(ny>.6)b.ground=true;
  if(vn>=0)return 0;
  const bounce=vn<-.4,invM=1/b.m+(M?1/M:0),J=-(1+(bounce?b.e:0))*vn/invM;
  b.v.x+=nx*J/b.m;b.v.y+=ny*J/b.m;b.v.z+=nz*J/b.m;
  if(bounce){const tx=rx-vn*nx,ty=ry-vn*ny,tz=rz-vn*nz,tl=Math.hypot(tx,ty,tz);
    if(tl>1e-4){const Jt=Math.min(.25*J,tl/invM)/b.m/tl;b.v.x-=tx*Jt;b.v.y-=ty*Jt;b.v.z-=tz*Jt;}}
  if(J/b.m>1.3)sfxBounce(b,J);
  return J;
}
function hitPerson(b,px,pz,rad,top,svx,svz,M,who){
  if(b.p.y-b.r>top)return 0;
  const dx=b.p.x-px,dz=b.p.z-pz,d=Math.hypot(dx,dz),min=b.r+rad;
  if(d>=min||d<1e-5)return 0;
  const J=contact(b,dx/d,0,dz/d,min-d,svx,svz,M);
  if(J/b.m>.6)say(who+' ⇄ '+b.name+'：兩邊各被推 '+J.toFixed(1)+' 牛頓·秒，方向相反。',true);
  return J?[J,dx/d,dz/d]:0;
}
function physStep(dt){
  const g=GMODES[gIdx][0];
  for(const b of bodies){if(b.held)continue;b.v.y-=g*dt;b.v.multiplyScalar(Math.exp(-b.drag*dt));
    if(windS>.5&&!(b.roofLost&&b.ground)&&!roomAt(b.p.x,b.p.z)){const rx=windX-b.v.x,rz=windZ-b.v.z,rel=Math.hypot(rx,rz);          // wind: the push grows with the ball's size and with speed squared, and matters most to light balls (a ball stuck on the school roof stays put: otherwise it creeps to the edge and falls off by itself)
      if(rel>.01){const a=Math.min(.22*b.r*b.r/b.m*rel*rel*dt,rel*.5)/rel;b.v.x+=rx*a;b.v.z+=rz*a;}}}
  if(G.orb)for(const orb of orbs)for(const b of bodies){if(b===orb)continue;            // attraction: F = G·m1·m2 / r², on both, opposite ways
    const dx=orb.p.x-b.p.x,dy=orb.p.y-b.p.y,dz=orb.p.z-b.p.z,min=orb.r+b.r,r2=Math.max(dx*dx+dy*dy+dz*dz,min*min),r=Math.sqrt(r2);
    const F=BIG_G*orb.m*b.m/r2,k=F*dt/r;
    b.v.x+=dx*k/b.m;b.v.y+=dy*k/b.m;b.v.z+=dz*k/b.m;orb.v.x-=dx*k/orb.m;orb.v.y-=dy*k/orb.m;orb.v.z-=dz*k/orb.m;}
  for(const b of bodies){if(b.held)continue;const y0=b.p.y;b.p.addScaledVector(b.v,dt);b.ground=false;
    for(const h of marks.hoop)if(y0>=h.y&&b.p.y<h.y&&b.r<.2&&Math.hypot(b.p.x-h.x,b.p.z-h.z)<.27-b.r*.4){baskets++;sfxCoin();   // dropped down through the ring
      const mine=b.kickBy==='你';if(mine)cash+=5;say('進球！'+b.name+'穿過籃框了。'+(mine?'你投進第 '+baskets+' 球，得到 $5。':''));}}
  for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){   // ball against ball
    const a=bodies[i],b=bodies[j],dx=b.p.x-a.p.x,dy=b.p.y-a.p.y,dz=b.p.z-a.p.z,min=a.r+b.r,d2=dx*dx+dy*dy+dz*dz;
    if(d2>=min*min||d2<1e-10||a.held||b.held)continue;
    const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,nz=dz/d,pen=min-d,im=1/a.m+1/b.m;
    a.p.x-=nx*pen/a.m/im;a.p.y-=ny*pen/a.m/im;a.p.z-=nz*pen/a.m/im;b.p.x+=nx*pen/b.m/im;b.p.y+=ny*pen/b.m/im;b.p.z+=nz*pen/b.m/im;
    const vn=(b.v.x-a.v.x)*nx+(b.v.y-a.v.y)*ny+(b.v.z-a.v.z)*nz;if(vn>=0)continue;
    const J=-(1+(vn<-.4?Math.min(a.e,b.e):0))*vn/im;                    // one push J ...
    a.v.x-=nx*J/a.m;a.v.y-=ny*J/a.m;a.v.z-=nz*J/a.m;                    // ... goes this way on one ball
    b.v.x+=nx*J/b.m;b.v.y+=ny*J/b.m;b.v.z+=nz*J/b.m;                    // ... and the other way on the other
    if(J/Math.min(a.m,b.m)>.8)say(a.name+' ⇄ '+b.name+'：兩顆球各被推 '+J.toFixed(2)+' 牛頓·秒，方向相反。輕的那顆跑比較快。',true);
  }
  for(const b of bodies){
    if(b.held)continue;const r=b.r;
    if(b.p.y<r)contact(b,0,1,0,r-b.p.y,0,0,0);
    if(b.p.x<BB.x0+r)contact(b,1,0,0,BB.x0+r-b.p.x,0,0,0);            // the edge of the world
    if(b.p.x>BB.x1-r)contact(b,-1,0,0,b.p.x-(BB.x1-r),0,0,0);
    if(b.p.z<BB.z0+r)contact(b,0,0,1,BB.z0+r-b.p.z,0,0,0);
    if(b.p.z>BB.z1-r)contact(b,0,0,-1,b.p.z-(BB.z1-r),0,0,0);
    for(const q of pboxes){
      if(b.p.x<q[0]-r||b.p.x>q[1]+r||b.p.z<q[4]-r||b.p.z>q[5]+r)continue;
      const cx=Math.max(q[0],Math.min(q[1],b.p.x)),cy=Math.max(q[2],Math.min(q[3],b.p.y)),cz=Math.max(q[4],Math.min(q[5],b.p.z));
      const dx=b.p.x-cx,dy=b.p.y-cy,dz=b.p.z-cz,d2=dx*dx+dy*dy+dz*dz;
      if(d2>=r*r)continue;
      if(d2>1e-10){const d=Math.sqrt(d2);contact(b,dx/d,dy/d,dz/d,r-d,0,0,0);}
      else{const o=[b.p.x-q[0],q[1]-b.p.x,b.p.y-q[2],q[3]-b.p.y,b.p.z-q[4],q[5]-b.p.z];let m=0;for(let i=1;i<6;i++)if(o[i]<o[m])m=i;
        contact(b,m===0?-1:m===1?1:0,m===2?-1:m===3?1:0,m===4?-1:m===5?1:0,o[m]+r,0,0,0);}
    }
    for(const c of cars){if(!c.on||b.p.y-r>1.55)continue;                  // a car is a big moving box: it knocks balls away, and the ball pushes back on the car just as hard
      const q=c.box,cx=Math.max(q[0],Math.min(q[1],b.p.x)),cy=Math.max(.2,Math.min(1.55,b.p.y)),cz=Math.max(q[2],Math.min(q[3],b.p.z));
      const dx=b.p.x-cx,dy=b.p.y-cy,dz=b.p.z-cz,d2=dx*dx+dy*dy+dz*dz;if(d2>=r*r||d2<1e-10)continue;
      const d=Math.sqrt(d2),J=contact(b,dx/d,dy/d,dz/d,r-d,c.dir*c.v,0,1200);
      if(J/b.m>1)say('車子 ⇄ '+b.name+'：兩邊各被推 '+J.toFixed(1)+' 牛頓·秒。車子有 1200 公斤，所以幾乎沒變慢。',true);}
    for(const rd of rides){const fx=Math.cos(rd.h),fz=-Math.sin(rd.h),mv=rd===ride?rd.v:0;                   // your car and bike, parked or moving
      for(const k of rd.S.pts)hitPerson(b,rd.x+fx*k,rd.z+fz*k,rd.S.R,1.5,fx*mv,fz*mv,rd.S.mass,'你的'+rd.S.name);}
    for(const d of pets)hitPerson(b,d.x,d.z,.28,.6,d.vx,d.vz,0,d.name);
    const hp=ride||onBus||b.seatOn?0:hitPerson(b,pos.x,pos.z,.3,1.7,vel.x,vel.z,PLAYER_M,'你');
    if(hp){vel.x-=hp[1]*hp[0]/PLAYER_M;vel.z-=hp[2]*hp[0]/PLAYER_M;}       // the ball pushes back on you
    for(const n of people){if(n.hidden||(b.roofKick&&b.roofKick.k===n)||(n.rw&&n.onRoof)||(n.want&&ACT[n.want]&&(ACT[n.want].stool===b||ACT[n.want].seatBody===b)))continue;const spd=b.v.length();   // a fast ball that hits someone is an interruption
      if((b.kind==='chair'||b.kind==='stool')&&spd<.5)continue;   // walking about the living room they step round the furniture (it used to get shoved over all evening); one that is flying still hits them
      if(hitPerson(b,n.pos.x,n.pos.z,n.lie?.45:.2,n.lie?.85:n.sit?1.2:n.o.h,n.vx,n.vz,0,n.o.name)&&spd>1.5)notify(n,'hit',b);}
    if(b.ground){const k=Math.exp(-.7*dt);b.v.x*=k;b.v.z*=k;}              // rolling slows down
  }
}
const qSpin=new THREE.Quaternion();
function syncBalls(dt){for(const b of bodies){
  const sp=Math.hypot(b.v.x,b.v.z);
  if(b.ground&&sp>.01){b.ax.set(b.v.z/sp,0,-b.v.x/sp);b.w=sp/b.r;}else b.w*=Math.exp(-.3*dt);
  if(b.w>.01){qSpin.setFromAxisAngle(b.ax,b.w*dt);b.mesh.quaternion.premultiply(qSpin);}
  if(b.prop&&b.ground&&sp<.35){vUp.set(0,1,0).applyQuaternion(b.mesh.quaternion);                    // coming to rest: settle upright if nearly so, otherwise flat on its side
    if(vUp.y>.8)vTo.set(0,1,0);else{vTo.set(vUp.x,0,vUp.z);if(vTo.lengthSq()<1e-4)vTo.set(1,0,0);vTo.normalize();}
    qUp.setFromUnitVectors(vUp,vTo);b.mesh.quaternion.premultiply(qSpin.identity().slerp(qUp,1-Math.exp(-dt*8)));}
  b.mesh.position.copy(b.p);}}
