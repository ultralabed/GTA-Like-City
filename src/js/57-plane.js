/* ---------- paper planes ---------- */
// A pad of coloured paper from the kiosk folds into 10 paper planes. Throw one outdoors and it glides the way you are facing: it slows down, sinks,
// drifts with the wind, and stops dead if it flies into a wall. Throwing it from a jump (or with the wind behind you) carries it further.
// The game tells you how far it went and remembers your best throw. One plane in the air at a time; a landed plane lies there until the next throw.
const PLANE_COLS=[0xfafafa,0xffe08a,0xa8dcff,0xffb3c7,0xb9f0b0];
let paperPl=null,planeGeo=null,planeAt=-99;
function planeOk(){return (stats.planeLeft||0)>0&&!ride&&!onBus&&!seat&&!glide.on&&!drone.on&&!(waterDepth()>.8)&&!roomAt(pos.x,pos.z)&&!(paperPl&&!paperPl.land);}
function throwPlane(){const now=performance.now()/1000;if(!planeOk()||now-planeAt<.6)return false;planeAt=now;stats.planeLeft--;stats.planeThrow=(stats.planeThrow||0)+1;
  if(!planeGeo){planeGeo=new THREE.BufferGeometry();   // a folded dart: two wings and a keel, nose toward -z
    planeGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.17, -.1,.012,.11, 0,0,.11,  0,0,-.17, 0,0,.11, .1,.012,.11,  0,0,-.17, 0,0,.11, 0,-.045,.11],3));planeGeo.computeVertexNormals();}
  if(paperPl){scene.remove(paperPl.m);paperPl.m.material.dispose();}
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),m=new THREE.Mesh(planeGeo,new THREE.MeshStandardMaterial({color:PLANE_COLS[(stats.planeThrow-1)%PLANE_COLS.length],side:THREE.DoubleSide,roughness:.9}));
  m.rotation.order='YXZ';m.scale.setScalar(1.7);m.position.set(pos.x+fx*.4,1.5+(jumpY||0)-(crouch?.5:0),pos.z+fz*.4);scene.add(m);
  const wet=rainOn,sp=wet?3.2:6.4;
  paperPl={m,x0:pos.x,z0:pos.z,vx:fx*sp,vz:fz*sp,vy:wet?0:.9,t:0,wet,land:false,hit:false,ph:rnd(0,6)};
  tone(900,.05,.05,'triangle');tone(1250,.08,.04,'triangle');actKey='';return true;}
function planeLand(P,why){P.land=true;P.t=0;const m=m0=>Math.round(m0*10)/10,d=m(Math.hypot(P.m.position.x-P.x0,P.m.position.z-P.z0)),sea=P.m.position.z<WORLD.shore-.5;
  P.m.position.y=sea?-.02:.03;P.m.rotation.x=0;P.m.rotation.z=sea?.5:.12;
  const best=d>(stats.planeBest||0);if(best)stats.planeBest=d;
  let kid=null;if(d>=8&&!sea)for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.react||roomAt(n.pos.x,n.pos.z))continue;if(Math.min(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z),Math.hypot(n.pos.x-P.m.position.x,n.pos.z-P.m.position.z))<10){kid=n;break;}}
  if(kid){react(kid,['哇，飛好遠！','好厲害的紙飛機！'][stats.planeThrow%2],1.8,'wave');kid.mood=Math.min(1,kid.mood+.05);stats.planeKid=(stats.planeKid||0)+1;}
  const left='（還剩 '+(stats.planeLeft||0)+' 架）';
  say(why==='wall'?'✈️ 紙飛機撞到東西掉下來了，飛了 '+d+' 公尺。'+left:sea?'✈️ 紙飛機飛了 '+d+' 公尺，掉進海裡了。'+left:P.wet?'✈️ 下雨，紙飛機濕掉了，只飛了 '+d+' 公尺。'+left:best&&d>=3?'✈️ 紙飛機飛了 '+d+' 公尺，是你最遠的一次！'+left:'✈️ 紙飛機飛了 '+d+' 公尺。'+left,true);
  tone(500,.04,.04,'triangle');saveGame();}
function planeStep(dt){const P=paperPl;if(!P)return;dt=Math.min(dt,.1);P.t+=dt;
  if(P.land){if(P.t>40){scene.remove(P.m);P.m.material.dispose();paperPl=null;}return;}   // a landed plane lies there for a while
  const p=P.m.position,k=Math.exp(-dt*.42);P.vx*=k;P.vz*=k;
  if(windS>.5){P.vx+=(windX*.45-P.vx)*dt*.25;P.vz+=(windZ*.45-P.vz)*dt*.25;}        // the wind carries it along (or holds it back)
  P.vy+=((P.wet?-2.2:-.8)-P.vy)*dt*1.3;                                                 // it settles into a steady sink; a wet one just drops
  const nx=p.x+P.vx*dt,nz=p.z+P.vz*dt;
  if(p.y<3&&(roomAt(nx,nz)||colliders.some(c=>nx>c[0]&&nx<c[1]&&nz>c[2]&&nz<c[3]))){P.vx=P.vz=0;P.hit=true;P.vy=Math.min(P.vy,-1.5);}   // into a wall: it stops and drops
  else{p.x=nx;p.z=nz;}
  p.y+=P.vy*dt;
  const sp=Math.hypot(P.vx,P.vz);if(sp>.2)P.m.rotation.y=Math.atan2(-P.vx,-P.vz);P.m.rotation.x=P.hit?-1.1:Math.atan2(P.vy,Math.max(sp,.5))*.8;P.m.rotation.z=Math.sin(P.ph+P.t*3.1)*.16;
  if(p.y<=.03||P.t>14)planeLand(P,P.hit?'wall':'');}
ACTS.plane=[()=>'✈️ 丟紙飛機（還剩 '+(stats.planeLeft||0)+' 架）',()=>throwPlane()];
