/* ---------- paper planes ---------- */
// A pad of coloured paper from the kiosk folds into 10 paper planes. Throw one outdoors and it glides the way you are facing: it slows down, sinks,
// drifts with the wind, and stops dead if it flies into a wall. Throwing it from a jump (or with the wind behind you) carries it further.
// The game tells you how far it went and remembers your best throw. One plane in the air at a time; a landed plane lies there until the next throw.
// Walk over a landed plane to pick it up again. A child close by may run to fetch it and throw it back: walk into its path to catch it.
const PLANE_COLS=[0xfafafa,0xffe08a,0xa8dcff,0xffb3c7,0xb9f0b0];
let paperPl=null,planeGeo=null,planeAt=-99;
function planeOk(){return (stats.planeLeft||0)>0&&!ride&&!onBus&&!seat&&!glide.on&&!drone.on&&!(waterDepth()>.8)&&!roomAt(pos.x,pos.z)&&!(paperPl&&!paperPl.land);}
function throwPlane(){const now=performance.now()/1000;if(!planeOk()||now-planeAt<.6)return false;planeAt=now;stats.planeLeft--;stats.planeThrow=(stats.planeThrow||0)+1;
  if(!planeGeo){planeGeo=new THREE.BufferGeometry();   // a folded dart: two wings and a keel, nose toward -z
    planeGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.17, -.1,.012,.11, 0,0,.11,  0,0,-.17, 0,0,.11, .1,.012,.11,  0,0,-.17, 0,0,.11, 0,-.045,.11],3));planeGeo.computeVertexNormals();}
  planeGone();
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),m=new THREE.Mesh(planeGeo,new THREE.MeshStandardMaterial({color:PLANE_COLS[(stats.planeThrow-1)%PLANE_COLS.length],side:THREE.DoubleSide,roughness:.9}));
  m.rotation.order='YXZ';m.scale.setScalar(1.7);m.position.set(pos.x+fx*.4,1.5+(jumpY||0)-(crouch?.5:0),pos.z+fz*.4);scene.add(m);
  const wet=rainOn,sp=wet?3.2:6.4;
  paperPl={m,x0:pos.x,z0:pos.z,vx:fx*sp,vz:fz*sp,vy:wet?0:.9,t:0,wet,land:false,hit:false,ph:rnd(0,6)};
  tone(900,.05,.05,'triangle');tone(1250,.08,.04,'triangle');actKey='';return true;}
// a child fetching your plane (walking to it, or holding it ready to throw it back)
function planeWants(n){const P=paperPl;return !!P&&P.kid===n&&performance.now()/1000-P.kidAt<25;}
function planeFree(P){if(P&&P.kid){P.kid.planeGo=null;P.kid=null;}}
// the dog lets go of the plane (or gives up going for it): it stays where it is
function planeDogDrop(d){d.planeT=0;const P=paperPl;if(P&&P.dog===d){P.dog=null;P.m.position.y=.03;P.m.rotation.set(0,P.m.rotation.y,.12);P.t=0;}}
function planeGone(){const P=paperPl;if(!P)return;planeFree(P);if(P.dog){P.dog.planeT=0;P.dog=null;}scene.remove(P.m);P.m.material.dispose();paperPl=null;}
function planeLand(P,why){P.land=true;P.t=0;const m=m0=>Math.round(m0*10)/10,p=P.m.position,sea=p.z<WORLD.shore-.5;P.sea=sea;
  p.y=sea?-.02:.03;P.m.rotation.x=0;P.m.rotation.z=sea?.5:.12;tone(500,.04,.04,'triangle');
  if(P.back){P.back=false;say('✈️ '+P.by+'把紙飛機丟回來了，掉在離你 '+m(Math.hypot(p.x-pos.x,p.z-pos.z))+' 公尺的地方。走過去就可以撿起來。',true);return;}   // thrown back by a child and not caught
  const d=m(Math.hypot(p.x-P.x0,p.z-P.z0)),best=d>(stats.planeBest||0);if(best)stats.planeBest=d;
  let kid=null;if(!sea)for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.react||n.riding||roomAt(n.pos.x,n.pos.z))continue;if(Math.min(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z),Math.hypot(n.pos.x-p.x,n.pos.z-p.z))<10){kid=n;break;}}
  let kidGo=false;if(kid){if(kid.planeDay!==day){kid.planeDay=day;kid.planeN=0;}
    const fetch=d>=4&&!P.wet&&kid.planeN<4&&kid.goal&&!UMB_BUSY.includes(kid.goal.id);   // far enough to be worth a walk, dry, and the child is free (and not worn out: four fetches a day)
    kidGo=fetch;if(fetch||d>=8){react(kid,fetch?(d>=8?'哇，飛好遠！我幫你撿！':'我幫你撿！'):['哇，飛好遠！','好厲害的紙飛機！'][stats.planeThrow%2],fetch?1.2:1.8,'wave',fetch?()=>{if(paperPl!==P||!P.land||kid.hidden||kid.lie||kid.riding||!kid.goal||UMB_BUSY.includes(kid.goal.id))return;
        P.kid=kid;P.kidAt=performance.now()/1000;P.st='fetch';kid.planeGo={x:p.x,z:p.z};kid.resume=kid.goal;setGoal(kid,'fiveCome');if(!kid.goal||kid.goal.id!=='fiveCome'){planeFree(P);return;}kid.planeN++;stats.planeFetch=(stats.planeFetch||0)+1;}:undefined);
      kid.mood=Math.min(1,kid.mood+.05);if(d>=8)stats.planeKid=(stats.planeKid||0)+1;}}
  const dg=pets[0];   // no child going for it: the dog may fetch it instead
  if(!kidGo&&dg&&d>=4&&!sea&&!P.wet&&dark<.8&&!dg.lost&&!dg.inCar&&!dg.carry&&!dg.lead&&!dg.walk&&!(dg.pawT>0)&&!(dg.rest>0)&&!roomAt(dg.x,dg.z)&&Math.min(Math.hypot(dg.x-pos.x,dg.z-pos.z),Math.hypot(dg.x-p.x,dg.z-p.z))<12){dg.planeT=18;dg.think=0;dg.happy=Math.max(dg.happy||0,1.2);bark(dg);}
  const left='（還剩 '+(stats.planeLeft||0)+' 架）';
  say(why==='wall'?'✈️ 紙飛機撞到東西掉下來了，飛了 '+d+' 公尺。'+left:sea?'✈️ 紙飛機飛了 '+d+' 公尺，掉進海裡了。'+left:P.wet?'✈️ 下雨，紙飛機濕掉了，只飛了 '+d+' 公尺。'+left:best&&d>=3?'✈️ 紙飛機飛了 '+d+' 公尺，是你最遠的一次！'+left:'✈️ 紙飛機飛了 '+d+' 公尺。'+left,true);
  saveGame();}
function planeStep(dt){const P=paperPl;if(!P)return;dt=Math.min(dt,.1);P.t+=dt;const p=P.m.position;
  if(P.land){const n=P.kid;
    if(n&&(!planeWants(n)||n.hidden||n.lie||!n.goal||n.goal.id!=='fiveCome'))planeFree(P);                  // the child gave up or was called away
    else if(n&&P.st==='fetch'&&Math.hypot(n.pos.x-p.x,n.pos.z-p.z)<.75){P.st='hold';P.holdT=1.3;n.planeGo={x:n.pos.x,z:n.pos.z};react(n,'撿到了！接好喔！',1.6,'wave');}   // picked it up
    else if(n&&P.st==='hold'){const dx=pos.x-n.pos.x,dz=pos.z-n.pos.z,dd=Math.hypot(dx,dz)||1;n.yaw=Math.atan2(dx,dz);p.set(n.pos.x+dx/dd*.14,1.47,n.pos.z+dz/dd*.14);P.m.rotation.set(.35,Math.atan2(-dx,-dz),0);   // held up in the raised hand (the 'wave' pose), nose toward you
      if((P.holdT-=dt)<=0){const sp=Math.max(2.6,Math.min(9,dd*.78+1));P.st='';P.land=false;P.back=true;P.by=n.o.name;P.hit=false;P.t=0;P.vx=dx/dd*sp;P.vz=dz/dd*sp;P.vy=.9;planeFree(P);stats.planeBack=(stats.planeBack||0)+1;tone(900,.05,.04,'triangle');}}   // and throws it back to you
    const dg=pets[0];
    if(P.dog){const g=P.dog;p.set(g.x+Math.cos(g.h)*.47,.5,g.z-Math.sin(g.h)*.47);P.m.rotation.set(0,g.h,.5);   // carried in the dog's mouth
      if(!ride&&!onBus&&Math.hypot(pos.x-g.x,pos.z-g.z)<1.8){planeGone();g.happy=2.5;g.rest=Math.max(g.rest||0,3);g.mood='把紙飛機撿回來了，好得意';bark(g);stats.planeLeft=(stats.planeLeft||0)+1;stats.planeDog=(stats.planeDog||0)+1;actKey='';say('🐕 '+g.name+'把紙飛機叼回來給你了，上面有一點口水。（還剩 '+stats.planeLeft+' 架）',true);saveGame();return;}}
    else if(dg&&dg.planeT>0&&!P.kid&&Math.hypot(dg.x-p.x,dg.z-p.z)<.6){P.dog=dg;dg.think=0;bark(dg);}   // the dog picks it up
    if(paperPl===P&&P.land&&!P.dog&&P.st!=='hold'&&!P.sea&&!P.wet&&!ride&&!onBus&&P.t>.6&&Math.hypot(pos.x-p.x,pos.z-p.z)<.8){planeGone();stats.planeLeft=(stats.planeLeft||0)+1;stats.planePick=(stats.planePick||0)+1;actKey='';say('✈️ 你把紙飛機撿回來了。（還剩 '+stats.planeLeft+' 架）',true);tone(1100,.05,.04,'triangle');return;}   // walk over it to pick it up again
    if(paperPl===P&&P.land&&!P.kid&&!P.dog&&P.t>40)planeGone();return;}   // a landed plane lies there for a while
  if(P.back&&p.y<2.2&&!ride&&!onBus&&Math.hypot(pos.x-p.x,pos.z-p.z)<.9){const by=P.by;planeGone();stats.planeLeft=(stats.planeLeft||0)+1;stats.planeCatch=(stats.planeCatch||0)+1;actKey='';say('✈️ '+by+'把紙飛機丟回來，你接住了！（還剩 '+stats.planeLeft+' 架）',true);tone(1100,.05,.05,'triangle');tone(1500,.07,.04,'triangle');saveGame();return;}   // caught it
  const k=Math.exp(-dt*.42);P.vx*=k;P.vz*=k;
  if(windS>.5){P.vx+=(windX*.45-P.vx)*dt*.25;P.vz+=(windZ*.45-P.vz)*dt*.25;}        // the wind carries it along (or holds it back)
  P.vy+=((P.wet?-2.2:-.8)-P.vy)*dt*1.3;                                                 // it settles into a steady sink; a wet one just drops
  const nx=p.x+P.vx*dt,nz=p.z+P.vz*dt;
  if(p.y<3&&(roomAt(nx,nz)||colliders.some(c=>nx>c[0]&&nx<c[1]&&nz>c[2]&&nz<c[3]))){P.vx=P.vz=0;P.hit=true;P.vy=Math.min(P.vy,-1.5);}   // into a wall: it stops and drops
  else{p.x=nx;p.z=nz;}
  p.y+=P.vy*dt;
  const sp=Math.hypot(P.vx,P.vz);if(sp>.2)P.m.rotation.y=Math.atan2(-P.vx,-P.vz);P.m.rotation.x=P.hit?-1.1:Math.atan2(P.vy,Math.max(sp,.5))*.8;P.m.rotation.z=Math.sin(P.ph+P.t*3.1)*.16;
  if(p.y<=.03||P.t>14)planeLand(P,P.hit?'wall':'');}
ACTS.plane=[()=>'✈️ 丟紙飛機（還剩 '+(stats.planeLeft||0)+' 架）',()=>throwPlane()];
