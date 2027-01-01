// --- jobs you can take any time. Drive the bus: three stops make one trip. A bus of its own (green), so the South Line and the two street buses keep running. ---
SPEC.bus={name:'公車',verb:'開車',max:10,acc:3.6,rev:3,turn:1.35,pts:[2.6,1.3,0,-1.3,-2.6],R:1.08,back:11.5,up:5.4,mass:4000,len:3.5,exit:2};
const workBus=(function(){const m=busMesh(0x4f9a57);m.g.visible=false;m.g.rotation.order='YXZ';m.g.position.set(0,0,400);m.blL=m.blR=undefined;
  const r=Object.assign(m,{kind:'bus',work:true,S:SPEC.bus,x:0,z:400,h:0,v:0,bumped:0,away:true});rides.push(r);return r;})();
// where you can sign on (the two stops on the main street), and the three stops of one trip, in order. x,z = where the middle of the bus stands, h = heading there, sign = the bus stop post
const HIRE_STOPS=[{x:-21.8,z:4.7,back:0,name:'西邊的公車站'},{x:15,z:14.3,back:14,name:'東邊的公車站'}];
const BUS_PAY=120,BUS_NICE=16;   // base pay for one trip, and the extra for every stop you pull up to exactly (bus middle within a metre of the post)
const WORK_STOPS=[
  {x:15,z:LN.e,h:0,sign:[15,14.3],off:9,on:2,name:'東邊的公車站',next:'🚌 關門出發。下一站：支線街的公車站（前面路口右轉進支線街，地圖上有紫色記號）。',todo:'▶ 開公車上工中：下一站是東邊的公車站（停進黃色格子；按「下班」可收工）'},
  {x:LN.s,z:SIDE_STOP,h:-Math.PI/2,sign:[47.9,38.2],off:1,on:2,name:'支線街的公車站',next:'🚌 關門出發。下一站：南路的公車站（開到支線街底，右轉走南路）。',todo:'▶ 開公車上工中：下一站是支線街的公車站（停進黃色格子；按「下班」可收工）'},
  {x:SOUTH_STOP,z:BL.sw,h:Math.PI,sign:[4,74.6],off:2,on:1,name:'南路的公車站',todo:'▶ 開公車上工中：下一站是南路的公車站（停進黃色格子；按「下班」可收工）'}];
const BUS_START='🚌 上工了！照順序停三站：東邊的公車站、支線街的公車站、南路的公車站。停進黃色格子停穩就會自動開門。三站停完領底薪 $120，停得準（車身中間對齊站牌）每站加 $16，撞到扣錢。想下班就按「下班」。';
let busJob=null;   // {at: index of the next stop, aboard: riders, door: seconds since the doors opened (-1 = shut), hits & nice: knocks and exact stops on this trip} while you are on duty
// the bill at the end of a trip, worked out like a fare (fareScore): 15% off for every knock, at most three; stars for how you drove
function busScore(J){const stars=Math.max(1,5-J.hits-(J.nice<2?1:0)),bonus=J.nice*BUS_NICE,cut=Math.round(BUS_PAY*.15*Math.min(3,J.hits));return{stars,bonus,cut,pay:BUS_PAY+bonus-cut};}
function busBill(J,B){return'🧾 本趟結帳：底薪 $'+BUS_PAY+'，停得準 '+J.nice+' 站加 $'+B.bonus+'，撞到 '+J.hits+' 次扣 $'+B.cut+'，實領 $'+B.pay+'。評價 '+'★'.repeat(B.stars)+'☆'.repeat(5-B.stars)+'。要接著開就去第一站：東邊的公車站（沿西路開回大馬路再往東）。';}
// the yellow box painted on the road at the next stop, the open door, and little riders who get off and on
const workBox=(function(){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xffcf2e});for(const q of[[11,.16,0,-1.5],[11,.16,0,1.5],[.16,3,-5.5,0],[.16,3,5.5,0]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(q[0],q[1]),m);p.rotation.x=-Math.PI/2;p.position.set(q[2],.03,q[3]);g.add(p);}g.visible=false;scene.add(g);return g;})();
const workDoor=(function(){const d=new THREE.Mesh(new THREE.BoxGeometry(1,1.9,.04),new THREE.MeshBasicMaterial({color:0x101418}));d.position.set(2.45,1.35,1.18);d.visible=false;workBus.g.add(d);return d;})();
const workFolk=(function(){const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}),leg=mat(0x33384a),skin=mat(0xd9a77c),hair=mat(0x2a1a14),tops=[0xc2554b,0x3f78b5,0xd7a23c,0x7a5aa6,0x4d9a86,0xc97ba0].map(mat);
  const body=new THREE.CylinderGeometry(.17,.2,.62,10),legs=new THREE.CylinderGeometry(.14,.11,.75,8),head=new THREE.SphereGeometry(.14,12,9),cap=new THREE.SphereGeometry(.148,12,8,0,Math.PI*2,0,1.3);
  return tops.map(t=>{const g=new THREE.Group();for(const q of[[legs,leg,.38],[body,t,1.06],[head,skin,1.52],[cap,hair,1.54]]){const p=new THREE.Mesh(q[0],q[1]);p.position.y=q[2];g.add(p);}g.visible=false;scene.add(g);return g;});})();   // 0-2 wait at the stop, 3-5 get off
// a point beside stop S: f metres along the way the bus faces, s metres towards the stop post
function workAt(S,f,s){const fx=Math.cos(S.h),fz=-Math.sin(S.h),rx=-fz,rz=fx,d=(S.sign[0]-S.x)*rx+(S.sign[1]-S.z)*rz,k=Math.sign(d)||1;return[S.x+fx*f+rx*k*s,S.z+fz*f+rz*k*s,k,Math.abs(d)];}
const workStopNear=()=>busJob||ride||onBus||seat||aloft||carrying()?null:HIRE_STOPS.find(S=>Math.hypot(S.x-pos.x,S.z-pos.z)<5)||null;
function busWorkGo(){const S=WORK_STOPS[busJob.at];setWaypoint(S.x,S.z,S.name);workBox.position.set(S.x,0,S.z);workBox.rotation.y=S.h;workBox.visible=true;
  workFolk.forEach((g,i)=>{g.visible=i<S.on;if(i<S.on){const d=workAt(S,0,0)[3],p=workAt(S,1.6-i*.8,d);g.position.set(p[0],0,p[1]);}});}
function busWorkStart(){const H=workStopNear();if(!H)return;
  if(typhoonNow()){say('颱風天公車停駛，今天不用上工。');return;}
  if(quest&&quest.type!=='main'){say('你現在有別的任務，先做完。');return;}
  const h=0,z=LN.e,x0=H.x-H.back,dx=[0,-6,6,-12,12,-18,18].find(d=>rideSpotFree(workBus,x0+d,z,h));
  if(dx===undefined){say('站牌前面現在有車，等車子開走再上工。');return;}
  putDown();standUp();const r=workBus;r.x=x0+dx;r.z=z;r.h=h;r.v=0;r.bumped=0;r.away=false;r.g.visible=true;r.g.position.set(r.x,0,z);r.g.rotation.set(0,h,0);
  ride=r;vel.x=vel.z=0;jumpY=jumpV=0;pos.x=r.x;pos.z=r.z;showItems();sfxDoor(r.x,r.z);
  busJob={at:0,aboard:0,door:-1,hits:0,nice:0,hitNow:false};stats.busShift=(stats.busShift||0)+1;busWorkGo();say(BUS_START);actKey='';}
function busWorkEnd(){const r=workBus;busJob=null;r.away=true;r.v=0;r.g.visible=false;r.x=0;r.z=400;r.g.position.set(0,0,400);workBox.visible=workDoor.visible=false;for(const g of workFolk)g.visible=false;
  if(waypoint&&WORK_STOPS.some(S=>S.name===waypoint.name)){waypoint=null;wpBeam.visible=false;}say('🚌 下班了。公車開回車庫。');actKey='';}
// every frame. You may leave the driver's seat in more than one way (the button, F, getting unstuck): any of them ends the shift
function busWorkStep(dt){if(!busJob)return;const r=workBus,J=busJob;
  if(ride!==r){busWorkEnd();return;}
  const k=Math.max(0,Math.min(1,(dark-.2)/.4));r.headMat.color.setRGB(.82+k*5.4,.84+k*4.8,.86+k*3.4);r.tailMat.color.setRGB(.35+k*3,.02,.02);r.beam.material.opacity=k*.55;
  const S=WORK_STOPS[J.at],hit=r.bumped>0;
  if(hit&&!J.hitNow){J.hits++;say('😣 撞到了！這趟的薪水會扣錢。',true);}J.hitNow=hit;   // soft: never talk over the note about whose car you hit
  if(J.door<0){const fx=Math.cos(S.h),fz=-Math.sin(S.h),a=(r.x-S.x)*fx+(r.z-S.z)*fz,b=(r.x-S.x)*-fz+(r.z-S.z)*fx;
    if(Math.abs(r.v)<.4&&Math.abs(a)<2.5&&Math.abs(b)<1.4&&Math.cos(r.h-S.h)>.85){J.door=0;J.off=Math.min(J.aboard,S.off);workDoor.position.z=1.18*workAt(S,0,0)[2];workDoor.visible=true;sfxDoor(r.x,r.z);
      const nice=Math.abs(a)<1&&Math.abs(b)<.7;if(nice){J.nice++;stats.busNice=(stats.busNice||0)+1;}
      say(nice?'🎯 停得很準，加 $16！開門了，車上的人下車、等車的人上車。':'🚌 開門了。車上的人下車、等車的人上車，等一下再開。');}
    return;}
  r.v=0;J.door+=dt;
  // riders walk between the door (on the side facing the stop post) and the pavement
  const d=workAt(S,0,0)[3],fx=Math.cos(r.h),fz=-Math.sin(r.h),side=workDoor.position.z>0?1:-1,door=[r.x+fx*2.45-fz*side*1.3,r.z+fz*2.45+fx*side*1.3];
  const walk=(g,A,B,t)=>{g.position.set(A[0]+(B[0]-A[0])*t,Math.abs(Math.sin(t*14))*.05,A[1]+(B[1]-A[1])*t);g.rotation.y=Math.atan2(B[0]-A[0],B[1]-A[1]);};
  for(let i=0;i<3;i++){const o=workFolk[3+i],t=(J.door-.3-i*.35)/1.3;o.visible=i<J.off&&t>0;if(o.visible)walk(o,door,workAt(S,-.5-i*.9,d+.5),Math.min(1,t));
    if(i<S.on){const w=workFolk[i],u=Math.max(0,Math.min(1,(J.door-1.6-i*.4)/1.3));if(u>0){walk(w,workAt(S,1.6-i*.8,d),door,u);w.visible=u<1;}}}
  if(J.door<4)return;
  J.aboard+=S.on-J.off;J.door=-1;workDoor.visible=false;sfxDoor(r.x,r.z);stats.busStops=(stats.busStops||0)+1;
  J.at=(J.at+1)%WORK_STOPS.length;let note=S.next;
  if(!J.at){const B=busScore(J);note=busBill(J,B);cash+=B.pay;stCash=cash;stats.busTripsDriven=(stats.busTripsDriven||0)+1;stats.busEarned=(stats.busEarned||0)+B.pay;if(B.stars===5)stats.bus5=(stats.bus5||0)+1;J.hits=J.nice=0;sfxCoin();}else sfxBell();
  busWorkGo();say(note);}
// --- diner take-away runs: any time the diner is open, as many as you like. The wage depends on the run: 20% more for arriving in time without a knock, 20% less for being slow, 15% off per knock (three at most). (The snack stall's timed lunch boxes are a separate job.) ---
const EATS_PAY=90,EATS_EXTRA=Math.round(EATS_PAY*.2);
// seconds allowed, from the length of the real way there. The back gardens close the block, so the main street is reached round its west end (x = -57) or
// along the side street (x = 47), whichever is shorter. Running, the skateboard or wheels make it; a stroll does not (measured: 29-60 s running, 43-81 s walking)
const eatsWay=(a,f)=>Math.min(...[-57,JX0-2].map(x=>Math.abs(a[0]-x)+Math.abs(f.x-x)))+Math.abs(f.z-a[1]);
const eatsPar=(a,f)=>Math.round(10+eatsWay(a,f)/2.6);
function eatsScore(q){const hits=q.hits||0,late=q.rideT>q.par,stars=Math.max(1,5-hits-(late?1:0)),cut=Math.round(EATS_PAY*.15*Math.min(3,hits)),slow=late?EATS_EXTRA:0,bonus=!late&&!hits?EATS_EXTRA:0;return{stars,late,hits,cut,pay:EATS_PAY+bonus-slow-cut};}
const eatsText=q=>{const left=Math.ceil(q.par-q.rideT);return'🥡 食堂外送：送到 '+q.house.no+' 號門口'+(left>0?'（剩 '+left+' 秒，準時又不撞車多給 $'+EATS_EXTRA+'）':'（超時了，工資少 $'+EATS_EXTRA+'）');};
let eatsLast=null;
function eatsStart(){if(quest){dinerMenu('阿珠：「你手上還有別的事吧？忙完再來幫我跑外送。」');return;}
  const P=townAt.diner,hs=houses.filter(h=>h.front&&h!==eatsLast&&!h.lot.forSale&&h.lot.tpl!=='shop'&&Math.hypot(h.front.x-P.doorAt[0],h.front.z-P.doorAt[1])>15),H=hs[Math.floor(Math.random()*hs.length)];if(!H)return;
  const own=people.find(n=>houses[n.home]===H&&!n.o.kid);eatsLast=H;$('talk').hidden=true;
  setWaypoint(H.front.x,H.front.z,H.no+' 號');quest={type:'eats',house:H,who:own,reward:EATS_PAY,par:eatsPar(P.doorAt,H.front),rideT:0,hits:0};quest.text=eatsText(quest);actKey='';sfxBell();
  say('阿珠：「這份送到 '+H.no+' 號門口，底薪 $'+EATS_PAY+'。'+quest.par+' 秒內送到又沒撞車，多給 $'+EATS_EXTRA+'；太慢少給 $'+EATS_EXTRA+'，撞到也扣錢。」');}
function eatsClearWay(){const q=quest;if(waypoint&&q&&Math.hypot(waypoint.x-q.house.front.x,waypoint.z-q.house.front.z)<.1){waypoint=null;wpBeam.visible=false;}}
function eatsDrop(){eatsClearWay();quest=null;actKey='';dinerMenu('阿珠把餐點收回去：「沒關係，有空再來幫我送。」');}
function eatsStep(dt){const q=quest;if(!q||q.type!=='eats')return;const f=q.house.front;
  q.rideT+=dt;q.text=eatsText(q);
  if(ride&&ride!==q.r){q.r=ride;q.hitNow=ride.bumped>0;}   // remembered after you get off: a motorbike crash can throw you before this looks
  const hit=!!q.r&&q.r.bumped>0;if(hit&&!q.hitNow){q.hits++;say('😣 撞到了！餐點晃了一下，這單的工資會扣錢。',true);}q.hitNow=hit;
  if(Math.hypot(f.x+f.dx*.8-pos.x,f.z+f.dz*.8-pos.z)>2.6||onBus||(ride&&Math.abs(ride.v)>1))return;
  eatsClearWay();quest=null;actKey='';const B=eatsScore(q);cash+=B.pay;stCash=cash;stats.eatsEarned=(stats.eatsEarned||0)+B.pay;if(B.stars===5)stats.eats5=(stats.eats5||0)+1;stats.eats=(stats.eats||0)+1;sfxCoin();if(q.who)q.who.like=Math.min(5,q.who.like+.2);
  const P=townAt.diner;if(!waypoint&&townOpen(P))setWaypoint(P.doorAt[0],P.doorAt[1],P.name);
  say('叮咚！外送送到了。'+(B.hits?'撞到 '+B.hits+' 次扣 $'+B.cut+'。':'')+(B.late?'太慢了少給 $'+EATS_EXTRA+'。':B.hits?'':'又快又穩多給 $'+EATS_EXTRA+'。')+'實領 $'+B.pay+'，評價 '+'★'.repeat(B.stars)+'☆'.repeat(5-B.stars)+'。回夕陽食堂可以再接。');saveGame();}
function eatsButtons(add){if(quest&&quest.type==='eats')add('這單不送了',eatsDrop);else add('打工：食堂外送（工資 $'+EATS_PAY+'，隨時可以接）',eatsStart);}
