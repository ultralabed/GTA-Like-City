// --- jobs you can take any time. 8b-1: drive the bus. A bus of its own (green), so the South Line and the two street buses keep running. ---
SPEC.bus={name:'公車',verb:'開車',max:10,acc:3.6,rev:3,turn:1.35,pts:[2.6,1.3,0,-1.3,-2.6],R:1.08,back:11.5,up:5.4,mass:4000,len:3.5,exit:2};
const workBus=(function(){const m=busMesh(0x4f9a57);m.g.visible=false;m.g.rotation.order='YXZ';m.g.position.set(0,0,400);m.blL=m.blR=undefined;
  const r=Object.assign(m,{kind:'bus',work:true,S:SPEC.bus,x:0,z:400,h:0,v:0,bumped:0,away:true});rides.push(r);return r;})();
// dir = the way the bus faces at that stop (1 = east)
const WORK_STOPS=[
  {x:-21.8,z:4.7,dir:-1,name:'西邊的公車站',start:'🚌 上工了！你坐進公車的駕駛座。下一站：東邊的公車站（往東開，地圖上有紫色記號）。想下班就停好車按「下班」。',next:'🚌 到站了。下一站：西邊的公車站（往西開）。',todo:'▶ 開公車上工中：下一站是西邊的公車站（停下來按「下班」可以收工）'},
  {x:15,z:14.3,dir:1,name:'東邊的公車站',start:'🚌 上工了！你坐進公車的駕駛座。下一站：西邊的公車站（往西開，地圖上有紫色記號）。想下班就停好車按「下班」。',next:'🚌 到站了。下一站：東邊的公車站（往東開）。',todo:'▶ 開公車上工中：下一站是東邊的公車站（停下來按「下班」可以收工）'}];
let busJob=null;   // {at: index of the next stop} while you are on duty
const workLane=S=>S.dir>0?LN.e:LN.w;
const workStopNear=()=>busJob||ride||onBus||seat||aloft||carrying()?null:WORK_STOPS.find(S=>Math.hypot(S.x-pos.x,S.z-pos.z)<5)||null;
function busWorkGo(){const S=WORK_STOPS[busJob.at];setWaypoint(S.x,workLane(S),S.name);}
function busWorkStart(){const S=workStopNear();if(!S)return;
  if(typhoonNow()){say('颱風天公車停駛，今天不用上工。');return;}
  if(quest&&quest.type!=='main'){say('你現在有別的任務，先做完。');return;}
  const h=S.dir>0?0:Math.PI,z=workLane(S),dx=[0,-6,6,-12,12,-18,18].find(d=>rideSpotFree(workBus,S.x+d,z,h));
  if(dx===undefined){say('站牌前面現在有車，等車子開走再上工。');return;}
  putDown();standUp();const r=workBus;r.x=S.x+dx;r.z=z;r.h=h;r.v=0;r.bumped=0;r.away=false;r.g.visible=true;r.g.position.set(r.x,0,z);r.g.rotation.set(0,h,0);
  ride=r;vel.x=vel.z=0;jumpY=jumpV=0;pos.x=r.x;pos.z=r.z;showItems();sfxDoor(r.x,r.z);
  busJob={at:WORK_STOPS.findIndex(q=>q!==S)};stats.busShift=(stats.busShift||0)+1;busWorkGo();say(S.start);actKey='';}
// every frame. You may leave the driver's seat in more than one way (the button, F, getting unstuck): any of them ends the shift
function busWorkStep(){if(!busJob)return;const r=workBus;
  if(ride!==r){busJob=null;r.away=true;r.v=0;r.g.visible=false;r.x=0;r.z=400;r.g.position.set(0,0,400);if(waypoint&&WORK_STOPS.some(S=>S.name===waypoint.name)){waypoint=null;wpBeam.visible=false;}say('🚌 下班了。公車開回車庫。');actKey='';return;}
  const k=Math.max(0,Math.min(1,(dark-.2)/.4));r.headMat.color.setRGB(.82+k*5.4,.84+k*4.8,.86+k*3.4);r.tailMat.color.setRGB(.35+k*3,.02,.02);r.beam.material.opacity=k*.55;
  const S=WORK_STOPS[busJob.at];
  if(Math.abs(r.v)<.4&&Math.hypot(r.x-S.x,r.z-workLane(S))<6&&Math.cos(r.h)*S.dir>.7){busJob.at=(busJob.at+1)%WORK_STOPS.length;sfxBell();stats.busStops=(stats.busStops||0)+1;busWorkGo();say(S.next);}}
