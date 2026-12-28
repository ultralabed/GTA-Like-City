// --- 主線: ten missions across the whole town, done in order. mainDone = how many are finished, mainStage = the step of the current one
// (0 = not taken yet); both live in 49-talk.js and are saved. A taken mission is the ordinary `quest` (type 'main'), so it gets the
// orange route on the maps and no other job can be taken on top of it. A gold star marks where to go next, on both maps and over the door.
// Mission 1, 老陳的信: take a letter from 老陳 in the 晚風公寓 lobby to 阿坤 at the garage, then bring the reply back.
// Mission 2, 熱便當快送: three lunch boxes from 夕陽食堂 to three doors on the far side of the block, against the clock. The clock starts when you
// first get into (or onto) something with wheels; run out and the job is off, to be taken again at the diner.
// Mission 3, 阿福的貨: two crates from the car yard into the load bed of a pickup (your own, or one 阿福 lends you until the job is over),
// to go to the gas station shop. There you set both down on the marked spot beside its door (with the pickup brought along) and 阿芬 pays.
// Mission 4, 阿福的試車路線: a timed lap of the block in the sports car (your own, or one 阿福 lends you), through a glowing ring on each of the
// four roads in order and back to the yard. The clock starts when you are in the sports car by the yard; run out and it is off, to be taken again.
// Mission 5, 改好的衣服: take a parcel from 小雯 at the boutique to number 12 on the side street by the South Line bus (no fare on this errand),
// getting off at the side street stop, then go back for the fee. No clock. Coming on foot or in your own vehicle does not count.
// mainGot = 1 once the bus has set you down at that stop; mainStage 2 = the parcel is delivered.
// Mission 6, 阿坤的急件: take a car part from the garage to a neighbour's broken-down car at the far east end of the main street, on a motorbike
// (the old one, or a bought scooter), against the clock. The clock starts when you are on the bike by the garage. Three hard knocks (the same
// ones that damage a bike: over 18 km/h) break the part. Run out of time or knocks and it is off, to be taken again at the garage.
// mainGot = knocks so far; mainStage 2 = the part is delivered, the fee is waiting at the garage.
// Mission 7, 夜市接送: 小琪 at the clinic branch asks you to fetch three neighbours from their doors, one at a time and in order, in a car of your
// own, and set each down at the night market's entrance on the main street. No clock. A knock as hard as the ones that damage a car (over 18 km/h)
// while someone is aboard and they get out and walk home: off, to be taken again at the clinic.
// mainGot = how many are delivered, plus 4 while the next one is aboard; mainStage 2 = all three are there, the fee is waiting.
// Mission 8, 燈塔的藥: 王醫生 at the clinic branch gives you medicine for the keeper of the lighthouse out on the island. Walk to the pier, take a
// boat over, hand it to him by the lighthouse door, then go back for the fee. No clock and nothing to fail. mainStage 2 = he has it.
// Mission 9, 把燈修回來: 老陳 asks you to close the switches after a blackout that starts the moment you say yes. One green power box on each of the
// four roads, in order; each one brings that road's lamps back, the fourth brings back everything. Then tell 老陳. No clock, nothing to fail.
// mainGot = switches closed; mainStage 2 = the power is back. While it is dark neither the power company nor the neighbours can fix it.
// Mission 10, 夕陽祭典: 老陳 asks you to invite the five shop people you have helped to a festival in the park, in any order. Each shop's menu
// gets a button. No clock. mainGot = who has been asked (bits, in the order of MAIN10); mainStage 2 = all five are coming.
// Then they and 老陳 wait in the park. Walking up to them pays out and ends the story at once (so a reload never repeats it); the fireworks
// and the closing lines that follow are only the show (main10T seconds left, not saved). After mainDone 10 the gold star is gone.
const MAIN6_PAY=160,MAIN6_SECS=100,MAIN6_CAR=[61.6,14.1],MAIN6_NEAR=18,MAIN6_PARKED=15,MAIN6_KNOCKS=3;
const main6On=()=>mainDone===5&&mainStage>0&&!!quest&&quest.type==='main';
const main6Bike=r=>!!r&&r.kind==='moto'&&!r.demo;   // a scooter still on the display stand (or out on a test ride) does not count
const atMain6Garage=r=>{const P=townAt.garage;return Math.hypot(r.x-P.doorAt[0],r.z-P.doorAt[1])<MAIN6_NEAR;};
const main6Parked=()=>rides.some(r=>main6Bike(r)&&Math.hypot(r.x-MAIN6_CAR[0],r.z-MAIN6_CAR[1])<MAIN6_PARKED);
function main6Place(){const G=townAt.garage;if(mainStage===2)return[G.doorAt[0],G.doorAt[1],G.name];
  if(!mainT){if(main6Bike(ride))return[G.doorAt[0],G.doorAt[1],G.name];
    let best=null;for(const r of rides){if(!main6Bike(r))continue;const d=Math.hypot(r.x-G.doorAt[0],r.z-G.doorAt[1]);if(!best||d<best.d)best={d,at:[r.x,r.z,r.scoot?'你的速克達':'你的機車']};}
    return best.at;}
  if(!main6Bike(ride)&&!main6Parked()){const r=rides.filter(main6Bike).sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];return[r.x,r.z,r.scoot?'你的速克達':'你的機車'];}
  return[MAIN6_CAR[0],MAIN6_CAR[1],'拋錨的車'];}
function main6Text(){if(mainStage===2)return'主線 6/10：零件送到了。回修車廠找阿坤領錢（早上 8 點到晚上 7 點）';
  if(!mainT)return'主線 6/10：騎機車到修車廠前面，上車就開始計時 '+MAIN6_SECS+' 秒';
  const s=Math.ceil(mainT),k=MAIN6_KNOCKS-mainGot;
  if(!main6Bike(ride)&&!main6Parked())return'主線 6/10：零件在機車上，回到機車上！還有 '+s+' 秒，還能撞 '+k+' 次';
  return'主線 6/10：騎到大馬路最東邊的拋錨車旁，下車走過去。還有 '+s+' 秒，還能撞 '+k+' 次';}
function main6Take(){if(mainDone!==5||mainStage)return;if(quest){garageMenu('阿坤：「你手上還有別的事吧？忙完再來幫我送零件。」');return;}
  mainStage=1;mainT=0;mainGot=0;mainTipped=false;quest=mainQuest();actKey='';stats.partTaken=(stats.partTaken||0)+1;sfxBell();saveGame();
  garageMenu('阿坤遞給你一盒零件：「有台車拋錨在大馬路最東邊，車主在等。騎機車送過去比較快，零件很脆，不要撞到東西！」');}
function main6End(){quest=null;mainStage=0;mainT=0;mainGot=0;actKey='';}
function main6Drop(){if(!main6On()||mainStage!==1)return;main6End();saveGame();garageMenu('阿坤把零件收回架上：「沒關係，有空再來幫我送。」');}
function main6Finish(){if(!main6On()||mainStage!==2)return;main6End();mainDone=6;cash+=MAIN6_PAY;addRep(2);sfxCoin();stats.main6=1;saveGame();
  say('⭐ 主線任務 6「阿坤的急件」完成！你拿到 $'+MAIN6_PAY+'。');garageMenu('阿坤豎起大拇指：「車主打電話來說車子發動了！這是你的車馬費。」');}
// a knock hard enough to damage the bike (called from rideStep, 47-player.js); quiet: the crash with a car has its own message, ours waits
function main6Knock(r,quiet){if(!main6On()||mainStage!==1||!mainT||!main6Bike(r))return;mainGot++;actKey='';stats.partKnock=(stats.partKnock||0)+1;
  if(mainGot>=MAIN6_KNOCKS){main6End();stats.partBroke=(stats.partBroke||0)+1;saveGame();setTimeout(()=>say('💔 撞了 3 次，零件壞掉了……回修車廠找阿坤，可以再送一次。'),quiet?3000:0);return;}
  const k=MAIN6_KNOCKS-mainGot;saveGame();setTimeout(()=>say('📦 碰！零件晃得很厲害，還能撞 '+k+' 次。'),quiet?3000:0);}
// the broken-down car: parked on the pavement at the far end of the main street, hazard lamps going, only while the job is on
let main6Car=null;
function main6CarStep(){const on=main6On();if(!main6Car){if(!on)return;const m=carMesh(0x8b98a8,'hatch'),[x,z]=MAIN6_CAR;m.g.position.set(x,0,z);m.g.userData.dyn=true;m.rider.visible=false;carLights(m,false,true);
    main6Car={m,col:[x-2.2,x+2.2,z-1,z+1],cells:[],out:false};}
  const C=main6Car;C.m.g.visible=on;
  if(on&&!C.out){C.out=true;colliders.push(C.col);crateGrid(C);crateReroute(C);}
  else if(!on&&C.out){C.out=false;colliders.splice(colliders.indexOf(C.col),1);for(const k of C.cells)grid[k]=0;C.cells=[];for(const c of allCrates())if(colliders.includes(c.col))crateGrid(c);}
  if(on)carBlink(C.m,mainStage===1?2:0);}
function main6Step(dt){
  if(mainStage===1){const bike=main6Bike(ride);
    if(!mainT){if(bike&&atMain6Garage(ride)){mainT=MAIN6_SECS;mainSaveT=0;sfxBell();say('⏱️ 開始計時！'+MAIN6_SECS+' 秒內把零件送到，不要撞到東西。');saveGame();}}
    else{mainT=Math.max(0,mainT-dt);
      if(!mainT){main6End();stats.partLate=(stats.partLate||0)+1;sfxBump();say('⌛ 超過時間了，車主先叫拖車了。回修車廠找阿坤，可以再送一次。');saveGame();return;}
      if((mainSaveT+=dt)>3){mainSaveT=0;saveGame();}}
    if(!ride&&!onBus&&!aloft){const far=Math.hypot(MAIN6_CAR[0]-pos.x,MAIN6_CAR[1]-pos.z);
      if(far>8)mainTipped=false;
      else if(far<3.4){if(mainT>0&&main6Parked()){mainStage=2;mainT=0;actKey='';sfxCoin();say('車主接過零件：「太好了，裝上去就能發動了！」回修車廠找阿坤領錢。');saveGame();}
        else if(!mainTipped){mainTipped=true;say('車主：「零件呢？阿坤說會叫人騎機車送來。」');}}}}
  quest.at=main6Place();quest.text=main6Text();}
const MAIN9_PAY=200,MAIN9_ROADS=['south','west','main','side'],MAIN9_NAMES=['南路','西路','大馬路','支線街'];
const main9On=()=>mainDone===8&&mainStage>0&&!!quest&&quest.type==='main';
const main9Dark=()=>main9On()&&mainStage===1;
const main9Box=i=>WORLD.outdoor.find(o=>o.type==='powerBox'&&o.road===MAIN9_ROADS[i]);
const main9Front=(b,d)=>{const a=(b.rot||0)*Math.PI/2;return[b.x+Math.sin(a)*d,b.z+Math.cos(a)*d];};   // a step out from the box's door
// which box not yet closed you are standing at (-1: none)
function main9Near(){for(let i=mainGot;i<4;i++){const[x,z]=main9Front(main9Box(i),.75);if(Math.hypot(pos.x-x,pos.z-z)<1.4)return i;}return-1;}
// which road a street lamp belongs to, and whether that road already has its power back (23-outdoors.js)
const lampRoad=m=>m.x<-64?'west':m.z>72?'south':m.x>45&&m.z>18&&m.z<60?'side':m.z>3&&m.z<16&&m.x>-40&&m.x<45?'main':'';
const main9Lit=m=>main9Dark()&&MAIN9_ROADS.indexOf(lampRoad(m))>=0&&MAIN9_ROADS.indexOf(lampRoad(m))<mainGot;
function main9Place(){if(mainStage===2){const P=townAt.aptHall;return[P.doorAt[0],P.doorAt[1],P.name];}
  const at=main9Front(main9Box(Math.min(mainGot,3)),.75);return[at[0],at[1],MAIN9_NAMES[Math.min(mainGot,3)]+'電箱'];}
function main9Text(){if(mainStage===2)return'主線 9/10：整條街復電了。回晚風公寓大廳找老陳領錢';
  return'主線 9/10：停電了！走到'+MAIN9_NAMES[mainGot]+'的綠色電箱按 F 合閘（已合 '+mainGot+'/4）';}
function main9Take(){if(mainDone!==8||mainStage)return;if(quest){aptMenu('老陳：「你手上還有別的事吧？忙完再來幫我看電箱。」');return;}
  mainStage=1;mainGot=0;quest=mainQuest();actKey='';stats.lightsTaken=(stats.lightsTaken||0)+1;powerOut(true);saveGame();
  aptMenu('老陳：「話才說完就跳電了！我腿不方便，麻煩你照順序去合閘：南路、西路、大馬路、支線街，各有一個綠色電箱。」');}
function main9Switch(){const i=main9Near();if(i<0)return;
  if(i!==mainGot){stats.lightsOrder=(stats.lightsOrder||0)+1;noise(.08,300,2,.15);say('這個開關推不上去。要照順序來：先合'+MAIN9_NAMES[mainGot]+'的電箱。');return;}
  mainGot++;actKey='';noise(.1,600,2,.25);tone(520+mainGot*110,.14,.2,'triangle');
  if(mainGot===4){mainStage=2;power.left=0;powerBack(false,'💡 4 個開關都合上了，整條街復電！回晚風公寓找老陳領錢。');}
  else{updateStreetLamps();say('喀！'+MAIN9_NAMES[i]+'的路燈亮了。下一個是'+MAIN9_NAMES[mainGot]+'的電箱。（已合 '+mainGot+'/4）');}
  saveGame();}
function main9Drop(){if(!main9Dark())return;quest=null;mainStage=0;mainGot=0;actKey='';powerBack(false,'💡 電力公司的人趕來把電修好了。');saveGame();aptMenu('老陳：「沒關係，我打給電力公司就好。有空再來。」');}
function main9Finish(){if(!main9On()||mainStage!==2)return;quest=null;mainStage=0;mainGot=0;mainDone=9;cash+=MAIN9_PAY;addRep(2);actKey='';sfxCoin();stats.main9=1;saveGame();
  say('⭐ 主線任務 9「把燈修回來」完成！你拿到 $'+MAIN9_PAY+'。');aptMenu('老陳開心地拍拍手：「整條街都亮了！這是大家湊的謝禮。」');}
// a small green light on each box you have closed (the big shared one keeps blinking red until the whole street is back)
let main9Leds=null;
function main9Step(){const dark=main9Dark();
  if(dark){if(!power.out)powerOut(true);power.left=99;}   // also puts the lights out again after a reload
  if(!main9Leds){if(!dark)return;const mat=new THREE.MeshBasicMaterial({color:0x40ff70});main9Leds=MAIN9_ROADS.map((r,i)=>{const b=main9Box(i),a=(b.rot||0)*Math.PI/2,at=main9Front(b,.23),
    m=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),mat);m.position.set(at[0]+Math.cos(a)*.22,1.05,at[1]-Math.sin(a)*.22);m.userData.dyn=true;scene.add(m);return m;});}
  main9Leds.forEach((m,i)=>m.visible=dark&&i<mainGot);
  if(!main9On())return;quest.at=main9Place();quest.text=main9Text();}
const MAIN10_PAY=500,MAIN10_PARK=[21.5,18.5];
const MAIN10=[
  {who:'阿坤',P:()=>townAt.garage,menu:l=>garageMenu(l),open:'下一位：修車廠的阿坤',shut:'阿坤的修車廠打烊了，早上 8 點到晚上 7 點再來',ok:'阿坤：「祭典？好啊！我把烤肉架扛過去。」'},
  {who:'阿珠',P:()=>townAt.diner,menu:l=>dinerMenu(l),open:'下一位：夕陽食堂的阿珠',shut:'阿珠的食堂打烊了，早上 7 點到晚上 10 點再來',ok:'阿珠：「那我多炒兩盤米粉帶去！」'},
  {who:'阿福',P:()=>CARLOT,menu:l=>carLotMenu(l),open:'下一位：夕陽車行的阿福',shut:'阿福的車行打烊了，早上 9 點到晚上 8 點再來',ok:'阿福：「一定到！我開小貨車幫忙載椅子。」'},
  {who:'小雯',P:()=>townAt.boutique,menu:l=>boutiqueMenu(l),open:'下一位：晚霞衣舖的小雯',shut:'小雯的衣舖打烊了，早上 10 點到晚上 9 點再來',ok:'小雯：「好期待喔！我要穿新做的那件洋裝。」'},
  {who:'阿芬',P:()=>townAt.gasShop,menu:l=>gasMenu(l),open:'下一位：加油站小舖的阿芬',shut:'阿芬的小舖打烊了，早上 6 點到晚上 10 點再來',ok:'阿芬：「算我一份！汽水我請。」'}];
const main10On=()=>mainDone===9&&mainStage>0&&!!quest&&quest.type==='main';
const main10Count=()=>MAIN10.filter((e,i)=>mainGot>>i&1).length;
const main10Spot=P=>P===CARLOT?[32.6,69.6]:P.doorAt;
// the nearest one still to ask whose shop is open now; if they are all shut, the nearest one anyway
function main10Next(){let best=null;MAIN10.forEach((e,i)=>{if(mainGot>>i&1)return;const P=e.P(),at=main10Spot(P),d=Math.hypot(at[0]-pos.x,at[1]-pos.z)+(townOpen(P)?0:10000);if(!best||d<best.d)best={d,e,at,open:townOpen(P),name:P===CARLOT?'夕陽車行':P.name};});return best;}
function main10Place(){if(mainStage===2)return[MAIN10_PARK[0],MAIN10_PARK[1],'公園'];
  const n=main10Next();if(n)return[n.at[0],n.at[1],n.name];const P=townAt.aptHall;return[P.doorAt[0],P.doorAt[1],P.name];}
function main10Text(){if(mainStage===2)return ride?'主線 10/10：5 位都答應了！到公園下車，走過去看煙火':'主線 10/10：5 位都答應了！走到公園，跟大家一起看煙火';
  const n=main10Next();return'主線 10/10：邀大家到公園（已邀 '+main10Count()+'/5）。'+(n?n.open?n.e.open:n.e.shut:'');}
function main10Take(){if(mainDone!==9||mainStage)return;if(quest){aptMenu('老陳：「你手上還有別的事吧？忙完再來幫我邀人。」');return;}
  mainStage=1;mainGot=0;quest=mainQuest();actKey='';stats.festTaken=(stats.festTaken||0)+1;sfxBell();saveGame();
  aptMenu('老陳：「大家幫了彼此這麼多忙，我想在公園辦個夕陽祭典。幫我邀修車廠的阿坤、食堂的阿珠、車行的阿福、衣舖的小雯、加油站的阿芬，順序隨你。」');}
function main10Ask(i){const e=MAIN10[i];if(!main10On()||mainStage!==1||mainGot>>i&1)return;mainGot|=1<<i;actKey='';sfxCoin();stats.festAsked=(stats.festAsked||0)+1;
  if(main10Count()===5){mainStage=2;say('🏮 5 位都答應來祭典了！');}
  quest.at=main10Place();quest.text=main10Text();saveGame();e.menu(e.ok);}
// the button on a shop's menu (gone once that one has said yes)
function main10Button(add,i){if(main10On()&&mainStage===1&&!(mainGot>>i&1))add('⭐ 邀'+MAIN10[i].who+'來祭典',()=>main10Ask(i));}
function main10Drop(){if(!main10On())return;quest=null;mainStage=0;mainGot=0;actKey='';saveGame();aptMenu('老陳：「沒關係，祭典晚點再辦也行。有空再來。」');}
// the festival: the six stand in a half ring in front of the park benches, only while the job waits for you there and during the show
const MAIN10_REACH=5,MAIN10_SHOW=34;
const MAIN10_FOLK=[['garage',18.2,18.3],['diner',19.2,17.6],['aptHall',20.4,17.4],['car',21.6,17.4],['boutique',22.8,17.8],['gasShop',24,18.3]];
const MAIN10_LINES=[[0,'🏮 夕陽祭典開始了！'],[4,'阿坤顧烤肉架，阿珠端米粉，阿芬分汽水，阿福搬椅子，小雯換上新洋裝。'],[10,'這條街的人，因為你幫過的每一件小事，今天聚在一起了。'],
  [16,'老陳：「謝謝你。從今天起，這裡就是你的家。」'],[22,'— 夕陽街　主線 10 個任務全部完成 —']];
let main10T=0,main10Folk=null,main10Shown=0;
function main10Start(){quest=null;mainStage=0;mainGot=0;mainDone=10;cash+=MAIN10_PAY;addRep(5);actKey='';sfxBell();sfxCoin();stats.main10=1;saveGame();
  main10T=MAIN10_SHOW;main10Shown=0;const dx=-Math.sin(yaw),dz=-Math.cos(yaw);fwParty=[pos.x+dx*70,pos.z+dz*70];fwT=0;   // the bursts go up ahead of where you are looking
  const el=$('ending');el.textContent='';el.hidden=false;say('⭐ 主線任務 10「夕陽祭典」完成！老陳把大家湊的 $'+MAIN10_PAY+' 大獎交給你。');}
function main10FolkStep(dt){const wait=main10On()&&mainStage===2,on=wait||main10T>0;
  if(!main10Folk){if(!on)return;main10Folk=MAIN10_FOLK.map(([id,x,z])=>{const P=id==='car'?null:TOWN.find(t=>t.id===id),S=P?P.staff:['車行業務員阿福',1.76,0xd9a57e,0x201812,0xe0702c,0x243a5e];
    const c=makePerson(person(S[0],S[1],S[2],S[3],S[4],S[5],0x151515,!!P,null,null,.8,.6,{})),who=S[0].slice(-2);
    interact[interact.length-1].userData={tip:'點一下：跟'+who+'說話',act:()=>say(who+(main10T>0?'：「好漂亮的煙火！」':'：「就等你了，走過來一起看煙火。」'))};c.tag.hidden=true;return{c,x,z};});}
  const t=performance.now()/1000;
  main10Folk.forEach((F,i)=>{const c=F.c;c.root.visible=on;c.hidden=!on;c.root.position.set(F.x,on?c.stand:-30,F.z);c.root.rotation.y=Math.atan2(MAIN10_PARK[0]-F.x,MAIN10_PARK[1]-F.z);
    const up=main10T>0&&Math.sin(t*1.7+i*2.1)>.2?2.5+.3*Math.sin(t*9+i):0;c.J.al.rotation.z=up;c.J.ar.rotation.z=-up;});   // arms up now and then while it lasts
  if(main10T>0){main10T=Math.max(0,main10T-dt);const L=MAIN10_LINES[main10Shown];
    if(L&&MAIN10_SHOW-main10T>=L[0]){main10Shown++;const p=document.createElement('p');p.textContent=L[1];$('ending').appendChild(p);}
    if(!main10T){fwParty=null;$('ending').hidden=true;}}}
function main10Step(){if(mainStage===2&&!ride&&!onBus&&!aloft&&Math.hypot(MAIN10_PARK[0]-pos.x,MAIN10_PARK[1]-pos.z)<MAIN10_REACH){main10Start();return;}
  quest.at=main10Place();quest.text=main10Text();}
const MAIN8_PAY=180,MAIN8_KEEPER=[WORLD.isle.x+.9,WORLD.isle.z+2.1],MAIN8_PIER=[20.2,-11];
const main8On=()=>mainDone===7&&mainStage>0&&!!quest&&quest.type==='main';
const main8Boat=r=>!!r&&r.kind==='boat';
// where to head when the errand is over there (toKeeper) or back in town: by water you need a boat, and the boats wait off the pier
function main8Place(){const P=townAt.clinicB,I=WORLD.isle,there=onIsle(pos.x,pos.z,-1),toKeeper=mainStage===1;
  if(main8Boat(ride))return toKeeper?[I.x,I.z,'燈塔島']:[MAIN8_PIER[0],-18,'碼頭'];
  if(toKeeper&&there)return[MAIN8_KEEPER[0],MAIN8_KEEPER[1],'燈塔門口'];
  if(!toKeeper&&!there)return[P.doorAt[0],P.doorAt[1],P.name];
  const d=r=>Math.hypot(r.x-pos.x,r.z-pos.z),b=rides.filter(main8Boat).sort((a,c)=>d(a)-d(c))[0];
  // a long walk from the water goes by the roads to the foot of the pier first, not in a straight line at the boat
  if(!there&&Math.hypot(MAIN8_PIER[0]-pos.x,MAIN8_PIER[1]-pos.z)>16&&Math.hypot(MAIN8_PIER[0]-b.x,MAIN8_PIER[1]-b.z)<16)return[MAIN8_PIER[0],MAIN8_PIER[1],'碼頭'];
  return[b.x,b.z,'小船'];}
function main8Text(){const there=onIsle(pos.x,pos.z,-1);
  if(mainStage===2)return main8Boat(ride)?'主線 8/10：藥送到了。把船開回碼頭':there?'主線 8/10：藥送到了。回到船上，開回碼頭':'主線 8/10：藥送到了。回夕陽診所分院找王醫生領錢';
  if(main8Boat(ride))return'主線 8/10：開到燈塔島的沙灘旁，停下來下船';
  return there?'主線 8/10：走到燈塔門口，把藥交給守燈人':'主線 8/10：走到碼頭，坐船去燈塔島';}
function main8Take(){if(mainDone!==7||mainStage)return;if(quest){doctorMenu('王醫生：「你手上還有別的事吧？忙完再來幫我送藥。」');return;}
  mainStage=1;mainGot=0;quest=mainQuest();actKey='';stats.medicineTaken=(stats.medicineTaken||0)+1;sfxBell();saveGame();
  doctorMenu('王醫生把藥包好交給你：「守燈塔的阿旺伯藥快吃完了，他走不開。碼頭有船，麻煩你送到燈塔門口給他。」');}
function main8Drop(){if(!main8On()||mainStage!==1)return;quest=null;mainStage=0;actKey='';saveGame();doctorMenu('王醫生把藥收回櫃子：「沒關係，有空再來幫我送。」');}
function main8Finish(){if(!main8On()||mainStage!==2)return;quest=null;mainStage=0;mainDone=8;cash+=MAIN8_PAY;addRep(2);actKey='';sfxCoin();stats.main8=1;saveGame();
  say('⭐ 主線任務 8「燈塔的藥」完成！你拿到 $'+MAIN8_PAY+'。');doctorMenu('王醫生鬆了一口氣：「阿旺伯打電話來說藥收到了。辛苦你跑這一趟！」');}
function mainDoctorButtons(add){if(mainDone!==7)return;if(!mainStage)add('⭐ 幫王醫生送藥到燈塔（主線任務，坐船，$180）',main8Take);else if(mainStage===2)add('⭐ 告訴王醫生：藥送到了',main8Finish);else add('這包藥先不送了',main8Drop);}
// the keeper stands by the lighthouse door while the errand is on
let main8Man=null;
function main8ManStep(){const on=main8On();
  if(!main8Man){if(!on)return;const c=makePerson(person('阿旺伯',1.68,0xc68e65,0xd8d8d8,0x2b4a7a,0x3a3a40,0x2a2320,false,null,null,.8,.6,{}));
    interact[interact.length-1].userData={tip:'點一下：跟阿旺伯說話',act:()=>say(mainStage===2?'阿旺伯：「藥收到了，替我謝謝王醫生。」':'阿旺伯：「是王醫生叫你來的嗎？走近一點，藥給我就好。」')};c.tag.hidden=true;main8Man=c;}
  const c=main8Man;c.root.visible=on;c.hidden=!on;c.root.position.set(MAIN8_KEEPER[0],on?c.stand:-30,MAIN8_KEEPER[1]);c.root.rotation.y=0;}
function main8Step(){if(mainStage===1&&!ride&&!aloft&&Math.hypot(MAIN8_KEEPER[0]-pos.x,MAIN8_KEEPER[1]-pos.z)<2.2){
    mainStage=2;actKey='';sfxCoin();say('阿旺伯接過藥：「這麼遠還跑一趟，多謝啦！」回夕陽診所分院找王醫生領錢。');saveGame();}
  quest.at=main8Place();quest.text=main8Text();}
const MAIN7_PAY=170,MAIN7_MARKET=[27,7.8],MAIN7_REACH=8;
const MAIN7_GUESTS=[{no:7,name:'美玉',h:1.6,skin:0xf0c4a0,hair:0x2a1a14,top:0xe0607a,bottom:0x34303a,long:true},
  {no:10,name:'阿海',h:1.76,skin:0xc68e65,hair:0x1c1a18,top:0x2f8a9a,bottom:0x2b3a55,long:false},
  {no:2,name:'榮伯',h:1.66,skin:0xd9a074,hair:0xd8d8d8,top:0x8a9a4a,bottom:0x4a4038,long:false}];
const main7On=()=>mainDone===6&&mainStage>0&&!!quest&&quest.type==='main';
const main7Count=()=>mainGot&3,main7Aboard=()=>main7On()&&mainStage===1&&!!(mainGot&4);
const main7Own=r=>!!r&&r.kind==='car'&&!r.demo&&!r.away;
let main7Car=null;   // the car the guest is sitting in (null after a reload: they are in the next car of yours that you get into)
const main7Door=g=>{const F=houses.find(h=>h.no===g.no).front;return[F.x+F.dx*.6,F.z+F.dz*.6];};
const main7Pax=r=>main7Aboard()&&main7Car===r?{o:MAIN7_GUESTS[main7Count()]}:null;
function main7Place(){const P=townAt.clinicB;if(mainStage===2)return[P.doorAt[0],P.doorAt[1],P.name];
  const aboard=!!(mainGot&4),car=aboard&&main7Car;
  if(car?ride!==car:!main7Own(ride)){const d=r=>Math.hypot(r.x-pos.x,r.z-pos.z),r=car||rides.filter(main7Own).sort((a,b)=>d(a)-d(b))[0]||rides[0];return[r.x,r.z,'你的車'];}
  if(aboard)return[MAIN7_MARKET[0],MAIN7_MARKET[1],'夜市入口'];
  const g=MAIN7_GUESTS[main7Count()],at=main7Door(g);return[at[0],at[1],g.no+' 號門口'];}
function main7Text(){if(mainStage===2)return'主線 7/10：3 位都到夜市了。回夕陽診所分院找小琪領錢';
  const n=main7Count(),g=MAIN7_GUESTS[n];
  if(mainGot&4){if(main7Car&&ride!==main7Car)return'主線 7/10：'+g.name+'在車上等你，回到車上';return'主線 7/10：載'+g.name+'到大馬路的夜市入口，停車放人。不要撞到東西（已送 '+n+'/3）';}
  if(!main7Own(ride))return'主線 7/10：開你自己的汽車去 '+g.no+' 號門口接'+g.name+'（已送 '+n+'/3）';
  return'主線 7/10：開到 '+g.no+' 號門口附近停好，接'+g.name+'（已送 '+n+'/3）';}
function main7Take(){if(mainDone!==6||mainStage)return;if(quest){regMenu('小琪：「你手上還有別的事吧？忙完再來幫我接人。」');return;}
  mainStage=1;mainGot=0;mainTipped=false;main7Car=null;if(main7Folk)for(const F of main7Folk)F.walk=null;quest=mainQuest();actKey='';stats.marketTaken=(stats.marketTaken||0)+1;sfxBell();saveGame();
  regMenu('小琪：「有 3 位鄰居想去逛夜市，可是走路不方便。開你的車照順序接：7 號的美玉、10 號的阿海、2 號的榮伯，一次載一位到夜市入口。開穩一點喔！」');}
function main7End(){quest=null;mainStage=0;mainGot=0;main7Car=null;actKey='';}
function main7Drop(){if(!main7On()||mainStage!==1)return;main7End();saveGame();regMenu('小琪：「沒關係，我再幫他們想辦法。有空再來。」');}
function main7Finish(){if(!main7On()||mainStage!==2)return;main7End();mainDone=7;cash+=MAIN7_PAY;addRep(2);sfxCoin();stats.main7=1;saveGame();
  say('⭐ 主線任務 7「夜市接送」完成！你拿到 $'+MAIN7_PAY+'。');regMenu('小琪笑著說：「他們傳訊息來了，玩得很開心！這是車資。」');}
function mainClinicButtons(add){if(mainDone!==6)return;if(!mainStage)add('⭐ 幫小琪接鄰居去夜市（主線任務，開車，$170）',main7Take);else if(mainStage===2)add('⭐ 告訴小琪：3 位都送到了',main7Finish);else add('這趟接送先不做了',main7Drop);}
// a hard knock with a car (called from rideStep, 47-player.js): a guest aboard has had enough and walks home
function main7Knock(r){if(!main7Aboard()||r!==main7Car)return;const i=main7Count(),g=MAIN7_GUESTS[i];main7Walk(i,r,main7Door(g));main7End();stats.marketCrash=(stats.marketCrash||0)+1;saveGame();
  setTimeout(()=>say('💥 '+g.name+'嚇到了，下車自己走回家了。回夕陽診所分院找小琪，可以再接一次。'),3000);}
// the three guests: each stands at their door until fetched; one who has got out walks a few steps and is gone
let main7Folk=null;
function main7Walk(i,car,to){const F=main7Folk&&main7Folk[i];if(!F)return;const fx=Math.cos(car.h),fz=-Math.sin(car.h),x=car.x-fz*1.7,z=car.z+fx*1.7,d=Math.hypot(to[0]-x,to[1]-z)||1;
  F.walk={x,z,vx:(to[0]-x)/d,vz:(to[1]-z)/d,t:Math.min(3.5,d/1.1)};}
function main7FolkStep(dt){const on=main7On()&&mainStage===1;
  if(!main7Folk){if(!on)return;main7Folk=MAIN7_GUESTS.map(g=>{const c=makePerson(person(g.name,g.h,g.skin,g.hair,g.top,g.bottom,0x2a2320,g.long,null,null,.8,.6,{}));
    interact[interact.length-1].userData={tip:'點一下：跟'+g.name+'說話',act:()=>say(g.name+'：「我要去夜市！車停在附近，我就上車。」')};c.tag.hidden=true;return{c,walk:null};});}
  main7Folk.forEach((F,i)=>{const c=F.c,w=F.walk;let at=null,face=0;
    if(w){w.t-=dt;if(w.t<=0)F.walk=null;else{w.x+=w.vx*dt*1.1;w.z+=w.vz*dt*1.1;at=[w.x,w.z];face=Math.atan2(w.vx,w.vz);}}
    else if(on&&(i>main7Count()||i===main7Count()&&!(mainGot&4))){const H=houses.find(h=>h.no===MAIN7_GUESTS[i].no).front;at=main7Door(MAIN7_GUESTS[i]);face=Math.atan2(H.dx,H.dz);}
    c.root.visible=!!at;c.hidden=!at;c.root.position.set(at?at[0]:0,at?c.stand:-30,at?at[1]:0);c.root.rotation.y=face;
    const k=w&&at?Math.sin(performance.now()/130)*.5:0;c.J.hl.rotation.x=k;c.J.hr.rotation.x=-k;});}
function main7Step(){if(mainStage===1){const n=main7Count(),g=MAIN7_GUESTS[n],r=main7Own(ride)?ride:null;
    if(mainGot&4){if(!main7Car&&r)main7Car=r;
      if(r&&r===main7Car&&Math.abs(r.v)<.6&&Math.hypot(r.x-MAIN7_MARKET[0],r.z-MAIN7_MARKET[1])<6){main7Walk(n,r,[r.x,r.z-9]);main7Car=null;mainGot=n+1;mainTipped=false;actKey='';sfxDoor(r.x,r.z);sfxCoin();
        if(n===2){mainStage=2;mainGot=3;say(g.name+'下車了。3 位都到夜市了！回夕陽診所分院找小琪領錢。');}else say(g.name+'：「到了，謝謝！」下一位是 '+MAIN7_GUESTS[n+1].no+' 號的'+MAIN7_GUESTS[n+1].name+'。');saveGame();}}
    else if(r&&Math.abs(r.v)<.6){const near=q=>{const at=main7Door(q);return Math.hypot(r.x-at[0],r.z-at[1])<MAIN7_REACH;};
      if(near(g)){mainGot=n|4;main7Car=r;mainTipped=false;actKey='';sfxDoor(r.x,r.z);say(g.name+'上車了：「麻煩你了，開慢一點喔。」');saveGame();}
      else{const other=MAIN7_GUESTS.slice(n+1).find(near);if(!other)mainTipped=false;else if(!mainTipped){mainTipped=true;stats.marketOrder=(stats.marketOrder||0)+1;say(other.name+'：「我排後面啦，先去接 '+g.no+' 號的'+g.name+'。」');}}}}
  quest.at=main7Place();quest.text=main7Text();}
const MAIN5_PAY=130,MAIN5_HOUSE=12,MAIN5_STOPS=[[4,74.6],[15,14.3]];
const main5On=()=>mainDone===4&&mainStage>0&&!!quest&&quest.type==='main';
const main5Door=()=>{const F=houses.find(h=>h.no===MAIN5_HOUSE).front;return[F.x+F.dx*.6,F.z+F.dz*.6];};
const main5Free=c=>main5On()&&mainStage===1&&!mainGot&&c.line==='south';   // 小雯 pays the fare while you carry the parcel
function main5Place(){const P=townAt.boutique;if(mainStage!==1)return[P.doorAt[0],P.doorAt[1],P.name];
  if(mainGot){const d=main5Door();return[d[0],d[1],MAIN5_HOUSE+' 號門口'];}
  if(onBus&&onBus.line==='south')return[LN.s+1.6,SIDE_STOP,'支線街的公車站'];
  const d=a=>Math.hypot(a[0]-pos.x,a[1]-pos.z),S=d(MAIN5_STOPS[1])<d(MAIN5_STOPS[0])?MAIN5_STOPS[1]:MAIN5_STOPS[0];return[S[0],S[1],'南線公車站'];}
function main5Text(){if(mainStage===2)return'主線 5/10：衣服送到了。回晚霞衣舖找小雯領錢';
  if(mainGot)return'主線 5/10：走到 12 號門口，把衣服交給小凱';
  return onBus&&onBus.line==='south'?'主線 5/10：坐到支線街的公車站，停車時下車':'主線 5/10：搭藍綠色的南線公車（車票小雯請），到支線街那一站下車';}
function main5Take(){if(mainDone!==4||mainStage)return;if(quest){boutiqueMenu('小雯：「你手上還有別的事吧？忙完再來幫我送衣服。」');return;}
  mainStage=1;mainGot=0;mainTipped=false;quest=mainQuest();actKey='';stats.parcelTaken=(stats.parcelTaken||0)+1;sfxBell();saveGame();
  boutiqueMenu('小雯把改好的衣服包好：「送去支線街 12 號給小凱。請搭南線公車去，支線街那一站下車就到了，車票我請。」');}
function main5Drop(){if(!main5On())return;quest=null;mainStage=0;mainGot=0;actKey='';saveGame();boutiqueMenu('小雯把衣服掛回架上：「沒關係，有空再來幫我送。」');}
function main5Finish(){if(!main5On()||mainStage!==2)return;quest=null;mainStage=0;mainGot=0;mainDone=5;cash+=MAIN5_PAY;addRep(2);actKey='';sfxCoin();stats.main5=1;saveGame();
  say('⭐ 主線任務 5「改好的衣服」完成！你拿到 $'+MAIN5_PAY+'。');boutiqueMenu('小雯笑得很開心：「太好了！這是你的跑腿費。」');}
function mainBoutiqueButtons(add){main10Button(add,3);if(mainDone!==4)return;if(!mainStage){add('⭐ 幫小雯搭公車送衣服（主線任務，$130）',main5Take);return;}
  if(mainStage===2)add('⭐ 告訴小雯：衣服送到了',main5Finish);else add('這包衣服先不送了',main5Drop);}   // once it is delivered there is only the fee left to collect
// the bus has let you off (called from leaveBus): it counts when the south line carried you to its side street stop and you got down there
function mainLeftBus(c){if(!main5On()||mainStage!==1||mainGot||!c.tookYou||Math.abs(c.x-LN.s)>2||Math.abs(c.z-SIDE_STOP)>4)return;
  mainGot=1;actKey='';sfxBell();say('支線街這一站到了。12 號就在附近，走到門口把衣服交給小凱。');saveGame();}
function main5Step(){if(mainStage===1&&!onBus&&!aloft){const d=main5Door(),far=Math.hypot(d[0]-pos.x,d[1]-pos.z);
    if(far>6)mainTipped=false;
    else if(far<2.2){if(mainGot&&!ride){mainStage=2;actKey='';sfxCoin();say('小凱收下衣服：「剛燙好的，還熱熱的！謝啦。」回晚霞衣舖找小雯領錢。');saveGame();}
      else if(!mainGot&&!mainTipped){mainTipped=true;stats.parcelRefused=(stats.parcelRefused||0)+1;say('小凱：「剛燙好的衣服要趁熱送！請你搭南線公車來，在支線街那一站下車。」');}}}
  quest.at=main5Place();quest.text=main5Text();}
const MAIN4_PAY=150,MAIN4_SECS=120,MAIN4_NEAR=18,MAIN4_R=5,MAIN4_END=[30,79.5];
const MAIN4_GATES=[[-20,79.5],[-71.5,42],[0,9.5],[52.5,44]];   // south road, west road, main street, side street: all right turns, on your own side
const sportLoan=()=>mainDone===3&&mainStage>0&&sportsCar.demo;
const carLent=r=>r===truck&&truckLoan()||r===sportsCar&&sportLoan();
const main4On=()=>mainDone===3&&mainStage===1&&!!quest&&quest.type==='main';
const atMain4Yard=(x,z)=>Math.hypot(x-CARLOT.door[0],z-CARLOT.door[1])<MAIN4_NEAR;
function main4Place(){const c=sportsCar;
  if(ride!==c)return[c.x,c.z,c.demo?'阿福借你的跑車':'你的跑車'];
  if(!mainT)return[CARLOT.door[0],CARLOT.door[1],'夕陽車行'];
  const G=MAIN4_GATES[mainGot];return G?[G[0],G[1],'檢查點']:[MAIN4_END[0],MAIN4_END[1],'終點'];}
function main4Text(){if(!mainT)return sportsCar.demo?'主線 4/10：坐上阿福借你的跑車，上車就開始計時 '+MAIN4_SECS+' 秒':'主線 4/10：開你的跑車到車行前面，到了就開始計時 '+MAIN4_SECS+' 秒';
  const s=Math.ceil(mainT);if(ride!==sportsCar)return'主線 4/10：回到跑車上！還有 '+s+' 秒';
  return mainGot<4?'主線 4/10：穿過發亮的圈圈（已過 '+mainGot+'/4），還有 '+s+' 秒':'主線 4/10：4 個圈圈都過了，開回車行前面！還有 '+s+' 秒';}
function main4Take(){if(mainDone!==3||mainStage)return;if(quest){carLotMenu('阿福：「你手上還有別的事吧？忙完再來幫我試車。」');return;}
  const c=sportsCar;if(c.demo){const V=carShop().find(v=>v.r===c);for(const o of carShop())if(o.r!==c&&o.r.trial)trialEnd(o);trialEnd(V);c.trial=true;c.idle=0;}
  mainStage=1;mainT=0;mainGot=0;mainTipped=false;quest=mainQuest();actKey='';stats.lapTaken=(stats.lapTaken||0)+1;sfxBell();saveGame();
  carLotMenu(c.demo?'阿福：「幫我試試跑車！繞街區一圈，四條路上的圈圈照順序穿過，再開回來。你沒有跑車，展示台上那台藍色的先借你。」':'阿福：「幫我試試路線！開你的跑車來車行，繞街區一圈，四條路上的圈圈照順序穿過，再開回來。」');}
// the run is over, one way or another: a lent car you have stepped out of goes back to its stand (if you are in it, trialStep fetches it later)
function main4End(){const lent=sportLoan();quest=null;mainStage=0;mainT=0;mainGot=0;actKey='';if(lent&&ride!==sportsCar)trialEnd(carShop().find(v=>v.r===sportsCar));}
function main4Drop(){if(!main4On())return;main4End();saveGame();carLotMenu('阿福：「沒關係，有空再來幫我試車。」');}
// the glowing ring at the next checkpoint: its own copy of the time trial's ring, made the first time it is needed
let main4Ring=null;
function main4RingStep(){const on=main4On()&&mainT>0;if(!main4Ring){if(!on)return;main4Ring=new THREE.Mesh(gate.geometry,gate.material.clone());main4Ring.userData.dyn=true;scene.add(main4Ring);}
  main4Ring.visible=on;if(!on)return;const c=MAIN4_GATES[mainGot]||MAIN4_END,a=MAIN4_GATES[mainGot-1]||(mainGot?c:CARLOT.door);
  main4Ring.position.set(c[0],2.4,c[1]);main4Ring.rotation.y=[-Math.PI/2,0,Math.PI/2,0,-Math.PI/2][mainGot]||0;main4Ring.material.opacity=.6+.3*Math.sin(performance.now()/150);}
// every frame of the run: the clock, the rings and the finish
function main4Step(dt){const inCar=ride===sportsCar;
  if(!mainT){if(inCar&&atMain4Yard(sportsCar.x,sportsCar.z)){mainT=MAIN4_SECS;mainSaveT=0;sfxBell();say('⏱️ 開始計時！'+MAIN4_SECS+' 秒內繞街區一圈。往西開，照順序穿過發亮的圈圈。');saveGame();}}
  else{mainT=Math.max(0,mainT-dt);
    if(!mainT){main4End();stats.lapLate=(stats.lapLate||0)+1;sfxBump();say('⌛ 超過時間了，這一圈不算。回車行找阿福，可以再跑一次。');saveGame();return;}
    if((mainSaveT+=dt)>3){mainSaveT=0;saveGame();}
    if(inCar){const G=MAIN4_GATES[mainGot];
      if(G){if(Math.hypot(G[0]-sportsCar.x,G[1]-sportsCar.z)<MAIN4_R){mainGot++;mainTipped=false;tone(880+mainGot*60,.12,.2,'triangle');actKey='';saveGame();}
        else if(mainGot&&!mainTipped&&Math.hypot(MAIN4_END[0]-sportsCar.x,MAIN4_END[1]-sportsCar.z)<MAIN4_R){mainTipped=true;say('還有圈圈沒穿過，這樣不算跑完。跟著地圖上的金色星星走。');}}
      else if(Math.hypot(MAIN4_END[0]-sportsCar.x,MAIN4_END[1]-sportsCar.z)<MAIN4_R+1){const secs=Math.ceil(mainT);quest=null;mainStage=0;mainT=0;mainGot=0;actKey='';mainDone=4;cash+=MAIN4_PAY;addRep(2);stats.main4=1;sfxCoin();saveGame();
        say('⭐ 主線任務 4「阿福的試車路線」完成！還剩 '+secs+' 秒，阿福給你 $'+MAIN4_PAY+'。');return;}}}
  quest.at=main4Place();quest.text=main4Text();}
const MAIN3_DROP=[-47.6,64.3],MAIN3_NEAR=16;   // the middle of the unloading spot, and how close the pickup must be brought
const MAIN3_PAY=120,MAIN3_SPOTS=[[34.9,66.2],[34.9,67.3],[34.9,65.1],[34.9,64],[34.9,68.4],[33.9,68.9]];
const MAIN1_PAY=60,MAIN2_PAY=90,MAIN2_SECS=90,MAIN2_HOUSES=[10,4,7];
let mainT=0,mainGot=0,mainTipped=false,mainSaveT=0;   // seconds left (0 = the clock has not started) and which doors have their box (bits), both saved
const mainLeft=()=>MAIN2_HOUSES.filter((no,i)=>!(mainGot>>i&1));
const main3On=()=>mainDone===2&&mainStage===1&&!!quest&&quest.type==='main';
const truckLoan=()=>mainDone===2&&mainStage>0&&truck.demo;
const main3Loaded=()=>mainCrates.filter(b=>b.bed!=null).length;
// your own pickup is nowhere near the goods that are still to be loaded
const main3Far=()=>!truck.demo&&mainCrates.every(b=>b.done||b.bed!=null||Math.hypot(b.p.x-truck.x,b.p.z-truck.z)>14);
const main3Down=()=>mainCrates.filter(b=>b.done).length;   // boxes standing on the unloading spot
const atDropDist=(x,z)=>Math.hypot(x-MAIN3_DROP[0],z-MAIN3_DROP[1]);
// the pickup is at the station and no box was left behind somewhere else
const main3Arrived=()=>atDropDist(truck.x,truck.z)<MAIN3_NEAR&&mainCrates.every(b=>b.done||b.bed!=null||atDropDist(b.p.x,b.p.z)<20);
function main3Place(){const P=townAt.gasShop;if(main3Down()===2)return[P.doorAt[0],P.doorAt[1],P.name];
  if(main3Arrived()||main3Loaded()+main3Down()===2)return[MAIN3_DROP[0],MAIN3_DROP[1],'卸貨處'];
  if(main3Far()&&ride!==truck)return[truck.x,truck.z,'你的小貨車'];
  if(main3Far())return[CARLOT.door[0],CARLOT.door[1],'夕陽車行'];
  if(held&&held.main){const[x,z]=bedMid();return[x,z,'小貨車貨斗'];}
  let best=null;for(const b of mainCrates){if(b.done||b.bed!=null)continue;const d=Math.hypot(b.p.x-pos.x,b.p.z-pos.z);if(!best||d<best.d)best={d,at:[b.p.x,b.p.z,'阿福的貨']};}
  return best?best.at:[MAIN3_DROP[0],MAIN3_DROP[1],'卸貨處'];}
function main3Text(){const n=main3Loaded(),down=main3Down();
  if(down===2)return'主線 3/10：2 箱都卸好了。走進加油站小舖找阿芬領錢';
  if(main3Arrived())return'主線 3/10：把貨抱下來，放到小舖門口的卸貨處（已卸 '+down+'/2）';
  if(n+down===2)return'主線 3/10：貨裝好了。開到加油站小舖';
  if(main3Far())return'主線 3/10：把你的小貨車開到車行，載阿福的 2 箱貨';
  if(bedCrate(0)&&bedCrate(1))return'主線 3/10：貨斗滿了，先把自己的木箱抱下來，再放阿福的貨';
  return'主線 3/10：把車行地上的紫色貨箱放上小貨車貨斗（已放 '+n+'/2）';}
function mainYardTake(){if(mainDone!==2||mainStage)return;if(quest){carLotMenu('阿福：「你手上還有別的事吧？忙完再來幫我送貨。」');return;}
  const spots=MAIN3_SPOTS.filter(([x,z])=>stockSpot(x,z));
  if(spots.length<2){carLotMenu('阿福：「地上沒地方放貨，先把旁邊清一清再來。」');return;}
  if(truck.demo){const T=carShop().find(V=>V.r===truck);for(const V of carShop())if(V.r.trial&&V.r!==truck)trialEnd(V);trialEnd(T);truck.trial=true;truck.idle=0;}
  mainCrates.forEach((b,i)=>{b.done=false;b.mesh.visible=true;setCrate(b,spots[i][0],spots[i][1]);crateReroute(b);});
  mainStage=1;quest=mainQuest();actKey='';stats.goodsTaken=(stats.goodsTaken||0)+1;sfxBell();saveGame();
  carLotMenu(truck.demo?'阿福：「這 2 箱要送到加油站小舖。你沒有小貨車，展示台上那台綠色的先借你，事情辦完再還。」':'阿福：「這 2 箱要送到加油站小舖。把你的小貨車開過來，搬上貨斗就好。」');}
// the goods leave the game, and a lent pickup goes back to its stand
function mainYardClear(){const lent=truckLoan();
  for(const b of mainCrates){if(held===b){held=null;b.held=false;}bedOff(b);unsetCrate(b);for(const h of b.hands)h.visible=false;b.mesh.visible=false;b.from=null;b.done=false;}
  quest=null;mainStage=0;actKey='';
  if(lent&&ride!==truck)trialEnd(carShop().find(V=>V.r===truck));}   // if no stand is free it stays on trial, and trialStep takes it back later
function mainYardDrop(){if(!main3On())return;mainYardClear();saveGame();carLotMenu('阿福：「沒關係，貨我先收起來，有空再來送。」');}
function mainYardButtons(add){main10Button(add,2);if(mainDone===3){if(!mainStage)add('⭐ 阿福的試車路線（主線任務，限時，$150）',main4Take);else add('這趟試車先不跑了',main4Drop);}
  if(mainDone!==2)return;if(!mainStage)add('⭐ 幫阿福送貨到加油站（主線任務，$120）',mainYardTake);else add('這趟貨先不送了',mainYardDrop);}
// a box standing on the spot: it stays there until 阿福's job is over
function main3Stand(b,x,z){setCrate(b,x,z);b.done=true;const i=interact.indexOf(b.mesh);if(i>=0)interact.splice(i,1);}
// putting one of the goods down on or near the spot (called from placeCrate, 58-crates.js; (x,z) is where it would have gone)
const atMain3Drop=(x,z)=>main3On()&&Math.abs(x-MAIN3_DROP[0])<1.7&&Math.abs(z-MAIN3_DROP[1])<1.1;
function main3Deliver(b,x,z){const h=CRATE_S/2,no=why=>{stats.dropRefused=(stats.dropRefused||0)+1;say(why);return false;};
  if(atDropDist(truck.x,truck.z)>=MAIN3_NEAR)return no('貨要用小貨車載過來。先把小貨車開到加油站。');
  const free=[-.65,.65].map(k=>[MAIN3_DROP[0]+k,MAIN3_DROP[1]]).filter(([a,c])=>!(Math.abs(a-pos.x)<h+PR&&Math.abs(c-pos.z)<h+PR)&&!colliders.some(w=>a+h>w[0]+.01&&a-h<w[1]-.01&&c+h>w[2]+.01&&c-h<w[3]-.01))
    .sort((m,n)=>Math.hypot(m[0]-x,m[1]-z)-Math.hypot(n[0]-x,n[1]-z))[0];
  if(!free)return no('太靠近了，往後退一步再放。');
  held=null;b.held=false;b.from=null;main3Stand(b,free[0],free[1]);crateReroute(b);actKey='';sfxBump();stats.goodsDown=(stats.goodsDown||0)+1;
  say(main3Down()===2?'2 箱都放到卸貨處了。走進加油站小舖找阿芬領錢。':'放好 1 箱了。還有 1 箱。');saveGame();return true;}
function main3Finish(){if(!main3On())return;const n=main3Down();if(n<2){gasMenu(n?'阿芬看看門口：「才 1 箱喔？還少 1 箱，兩箱都放到卸貨處我再簽收。」':'阿芬：「阿福的貨喔？先把 2 箱放到門口的卸貨處，我再簽收。」');return;}
  mainYardClear();mainDone=3;cash+=MAIN3_PAY;addRep(2);actKey='';sfxCoin();stats.main3=1;saveGame();
  say('⭐ 主線任務 3「阿福的貨」完成！你拿到 $'+MAIN3_PAY+'。');gasMenu('阿芬點了點貨：「2 箱都到了，辛苦你！這是運費。」');}
function mainGasButtons(add){main10Button(add,4);if(main3On())add('⭐ 跟阿芬交阿福的貨',main3Finish);}
// the unloading spot painted on the ground: made the first time it is needed, shown only while the goods are out
let main3Mark=null;
function main3MarkStep(){const on=main3On();if(!main3Mark){if(!on)return;const c=cv(512,192),g=c.getContext('2d');g.fillStyle='#e8b52e';g.fillRect(0,0,512,192);g.fillStyle='#4a4650';g.fillRect(18,18,476,156);
    g.fillStyle='#ffe28a';g.font='bold 92px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('卸 貨 處',256,100);
    main3Mark=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.98),new THREE.MeshStandardMaterial({map:tex(c,true),roughness:.95,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));main3Mark.rotation.x=-Math.PI/2;main3Mark.position.set(MAIN3_DROP[0],.006,MAIN3_DROP[1]);main3Mark.userData.dyn=true;main3Mark.receiveShadow=true;scene.add(main3Mark);}
  main3Mark.visible=on;}
// saved: where each crate stands (or its place in the bed), and where the lent pickup is
function mainYardSave(){if(sportLoan()){const c=sportsCar;return{sport:[+c.x.toFixed(2),+c.z.toFixed(2),+c.h.toFixed(3),+c.fuel.toFixed(3),+c.dmg.toFixed(3)]};}
  if(!(mainDone===2&&mainStage))return null;
  return{boxes:mainCrates.map(b=>{const k=b.bed!=null?b.bed:b.held?b.from:null,x=+((b.col[0]+b.col[1])/2).toFixed(2),z=+((b.col[2]+b.col[3])/2).toFixed(2);return k!=null?['bed',k]:b.done?['done',x,z]:[x,z];}),
    loan:truck.demo?[+truck.x.toFixed(2),+truck.z.toFixed(2),+truck.h.toFixed(3),+truck.fuel.toFixed(3),+truck.dmg.toFixed(3)]:null};}
function mainYardLoad(o){for(const b of mainCrates){bedOff(b);unsetCrate(b);b.mesh.visible=false;b.from=null;b.done=false;}
  if(sportLoan()){const c=sportsCar,s=o&&o.sport;c.trial=true;c.idle=0;if(Array.isArray(s)&&s.every(Number.isFinite)){putRide(c,s[0],s[1],s[2]);c.fuel=s[3];c.dmg=s[4];sportTune(c);}}
  if(!(mainDone===2&&mainStage))return;
  const q=o&&o.loan;if(truck.demo){truck.trial=true;truck.idle=0;if(Array.isArray(q)&&q.every(Number.isFinite)){putRide(truck,q[0],q[1],q[2]);truck.fuel=q[3];truck.dmg=q[4];}}
  mainCrates.forEach((b,i)=>{const s=o&&o.boxes&&o.boxes[i];b.mesh.visible=true;
    if(s&&s[0]==='bed'){const k=s[1]===1?1:0;if(!bedCrate(k)){bedSet(b,k);return;}}
    if(s&&s[0]==='done'&&Number.isFinite(s[1])&&Number.isFinite(s[2])){main3Stand(b,s[1],s[2]);return;}
    const at=s&&Number.isFinite(s[0])&&Number.isFinite(s[1])&&inWorld(s[0],s[1],CRATE_S/2)?s:MAIN3_SPOTS[i];setCrate(b,at[0],at[1]);});}
function mainPlace(){
  if(mainDone>=4){if(mainDone===4)return main5Place();if(mainDone===5){if(mainStage)return main6Place();const G=townAt.garage;return[G.doorAt[0],G.doorAt[1],G.name];}if(mainDone===6&&mainStage)return main7Place();if(mainDone===7&&mainStage)return main8Place();if(mainDone===8&&mainStage)return main9Place();if(mainDone===9&&mainStage)return main10Place();const P=townAt[mainDone>=8?'aptHall':'clinicB'];return[P.doorAt[0],P.doorAt[1],P.name];}
  if(mainDone===3)return mainStage?main4Place():[32.6,69.6,'夕陽車行'];
  if(mainDone===2)return mainStage?main3Place():[32.6,69.6,'夕陽車行'];
  if(mainDone===1){if(!mainStage){const P=townAt.diner;return[P.doorAt[0],P.doorAt[1],P.name];}
    let best=null;for(const no of mainLeft()){const F=houses.find(h=>h.no===no).front,d=Math.hypot(F.x-pos.x,F.z-pos.z);if(!best||d<best.d)best={d,at:[F.x+F.dx*.6,F.z+F.dz*.6,no+' 號門口']};}
    return best.at;}
  const P=townAt[mainStage===1?'garage':'aptHall'];return[P.doorAt[0],P.doorAt[1],P.name];}
const main2Text=()=>mainT>0?'主線 2/10：外送便當，下車走到門口。已送 '+(3-mainLeft().length)+' 家，還有 '+Math.ceil(mainT)+' 秒':'主線 2/10：3 個便當要開車送。上車就開始計時 '+MAIN2_SECS+' 秒';
function mainQuest(){const at=mainPlace();if(mainDone===9)return{type:'main',from:null,reward:MAIN10_PAY,at,text:main10Text()};if(mainDone===8)return{type:'main',from:null,reward:MAIN9_PAY,at,text:main9Text()};if(mainDone===7)return{type:'main',from:null,reward:MAIN8_PAY,at,text:main8Text()};if(mainDone===6)return{type:'main',from:null,reward:MAIN7_PAY,at,text:main7Text()};if(mainDone===5)return{type:'main',from:null,reward:MAIN6_PAY,at,text:main6Text()};if(mainDone===4)return{type:'main',from:null,reward:MAIN5_PAY,at,text:main5Text()};if(mainDone===3)return{type:'main',from:null,reward:MAIN4_PAY,at,text:main4Text()};if(mainDone===2)return{type:'main',from:null,reward:MAIN3_PAY,at,text:main3Text()};if(mainDone===1)return{type:'main',from:null,reward:MAIN2_PAY,at,text:main2Text()};return{type:'main',from:null,reward:MAIN1_PAY,at,text:mainStage===1?'主線 1/10：把老陳的信送到修車廠，走進去交給阿坤':'主線 1/10：帶阿坤的回話回晚風公寓，告訴老陳'};}
// after a reload the step you were on comes back
function mainRestore(){if(mainDone<10&&mainStage&&!quest)quest=mainQuest();}
const mainOn=s=>!mainDone&&mainStage===s&&!!quest&&quest.type==='main';
function mainAdvance(s){mainStage=s;quest=mainQuest();actKey='';sfxBell();saveGame();}
function mainTake(){if(mainDone||mainStage)return;if(quest){aptMenu('老陳：「你手上還有別的事吧？忙完再來幫我送信。」');return;}
  stats.mainTaken=(stats.mainTaken||0)+1;mainAdvance(1);
  aptMenu('老陳把信封交給你：「麻煩你送到西邊的修車廠給阿坤，走路或開車都行。阿坤看完會有話要回我。」');}
function mainGive(){if(!mainOn(1))return;mainAdvance(2);garageMenu('阿坤擦擦手，拆開信看了看：「老陳還記得這件事啊！幫我回一句：星期天我帶工具過去，幫老陳修那台老腳踏車。」');}
function mainFinish(){if(!mainOn(2))return;quest=null;mainStage=0;mainDone=1;cash+=MAIN1_PAY;addRep(2);actKey='';sfxCoin();stats.main1=1;saveGame();
  say('⭐ 主線任務 1「老陳的信」完成！你拿到 $60。');aptMenu('老陳笑得很開心：「太好了！這點心意你收下。過幾天說不定還有事想拜託你。」');}
function mainDrop(){if(!mainOn(1)&&!mainOn(2))return;quest=null;mainStage=0;actKey='';saveGame();aptMenu('老陳把事情記下來：「沒關係，有空的時候再來幫我就好。」');}
const main2On=()=>mainDone===1&&mainStage===1&&!!quest&&quest.type==='main';
function mainLunchTake(){if(mainDone!==1||mainStage)return;if(quest){dinerMenu('阿珠：「你手上還有別的事吧？忙完再來幫我送便當。」');return;}
  mainStage=1;mainT=0;mainGot=0;mainTipped=false;stats.lunchTaken=(stats.lunchTaken||0)+1;quest=mainQuest();actKey='';sfxBell();saveGame();
  dinerMenu('阿珠把 3 個熱便當交給你：「10 號、4 號、7 號，趁熱送到！上車就開始算 '+MAIN2_SECS+' 秒，到了下車走到門口就好。」');}
function mainLunchEnd(){quest=null;mainStage=0;mainT=0;mainGot=0;actKey='';}
function mainLunchDrop(){if(!main2On())return;mainLunchEnd();saveGame();dinerMenu('阿珠把便當收回保溫箱：「沒關係，有空再來幫我送。」');}
function mainDinerButtons(add){main10Button(add,1);if(mainDone!==1)return;if(!mainStage)add('⭐ 幫阿珠開車送便當（主線任務，限時，$90）',mainLunchTake);else add('這趟外送先不做了',mainLunchDrop);}
// every frame while the lunch boxes are out: the clock, and handing one over when you reach a door
function mainStep(dt){main3MarkStep();main4RingStep();main6CarStep();main9Step();if(main9On())return;main10FolkStep(dt);if(main10On()){main10Step();return;}main7FolkStep(dt);main8ManStep();if(main8On()){main8Step();return;}if(main7On()){main7Step();return;}if(main6On()){main6Step(dt);return;}if(main5On()){main5Step();return;}if(main4On()){main4Step(dt);return;}if(main3On()){quest.at=main3Place();quest.text=main3Text();return;}
  if(!main2On())return;
  if(!mainT&&ride&&!ride.S.water){mainT=MAIN2_SECS;mainSaveT=0;sfxBell();say('⏱️ 開始計時！'+MAIN2_SECS+' 秒內把 3 個便當送到。看地圖上的橘色路線和金色星星。');saveGame();}
  if(mainT>0){mainT=Math.max(0,mainT-dt);
    if(!mainT){mainLunchEnd();stats.lunchLate=(stats.lunchLate||0)+1;sfxBump();say('⌛ 超過時間了，便當涼掉了……回夕陽食堂找阿珠，可以再送一次。');saveGame();return;}
    if((mainSaveT+=dt)>3){mainSaveT=0;saveGame();}}
  if(!onBus&&!aloft)for(let i=0;i<3;i++){if(mainGot>>i&1)continue;const no=MAIN2_HOUSES[i],F=houses.find(h=>h.no===no).front;if(Math.hypot(F.x+F.dx*.6-pos.x,F.z+F.dz*.6-pos.z)>2.2)continue;
    if(!mainT){if(!mainTipped){mainTipped=true;say('便當要開車送：先去上車，計時開始後再送到門口。');}break;}
    mainGot|=1<<i;sfxCoin();const left=mainLeft().length;
    if(left){say('🍱 '+no+' 號收到便當了！還剩 '+left+' 家。');saveGame();}
    else{const secs=Math.ceil(mainT);mainLunchEnd();mainDone=2;cash+=MAIN2_PAY;addRep(2);stats.main2=1;say('⭐ 主線任務 2「熱便當快送」完成！還剩 '+secs+' 秒，阿珠給你 $'+MAIN2_PAY+'。');saveGame();return;}}
  quest.at=mainPlace();quest.text=main2Text();}
// the extra buttons at the two counters of mission 1
function mainAptButtons(add){if(mainDone===8){if(!mainStage)add('⭐ 幫老陳把燈修回來（主線任務，停電，$200）',main9Take);else if(mainStage===2)add('⭐ 告訴老陳：燈都亮了',main9Finish);else add('修燈的事先不做了',main9Drop);return;}
  if(mainDone===9){if(!mainStage)add('⭐ 幫老陳邀大家來夕陽祭典（主線任務，$500）',main10Take);else add('祭典的事先不做了',main10Drop);return;}
  if(mainDone)return;if(!mainStage)add('⭐ 幫老陳送信（主線任務，$60）',mainTake);else if(mainOn(2))add('⭐ 告訴老陳：阿坤的回話',mainFinish);if(mainStage)add('這封信的事先不做了',mainDrop);}
function mainGarageButtons(add){main10Button(add,0);if(mainOn(1))add('⭐ 把老陳的信交給阿坤',mainGive);
  if(mainDone!==5)return;if(!mainStage)add('⭐ 阿坤的急件（主線任務，限時，騎機車，$160）',main6Take);else if(mainStage===2)add('⭐ 告訴阿坤：零件送到了',main6Finish);else add('這趟急件先不送了',main6Drop);}
// the first line of the phone's to-do list
function mainTodo(){const at=mainPlace();
  if(mainDone>=10)return{t:'⭐ 主線全部完成',at:null,gone:null};
  if(mainDone===9)return{t:!mainStage?'⭐ 主線 10/10「夕陽祭典」：走進晚風公寓大廳找老陳（早上 6 點到晚上 11 點，$500）':'⭐ '+main10Text(),at,gone:null};
  if(mainDone===8)return{t:!mainStage?'⭐ 主線 9/10「把燈修回來」：走進晚風公寓大廳找老陳（早上 6 點到晚上 11 點，$200）':'⭐ '+main9Text(),at,gone:null};
  if(mainDone===7)return{t:!mainStage?'⭐ 主線 8/10「燈塔的藥」：走進夕陽診所分院找王醫生（早上 8 點半到晚上 6 點，$180）':'⭐ '+main8Text(),at,gone:null};
  if(mainDone===6)return{t:!mainStage?'⭐ 主線 7/10「夜市接送」：到夕陽診所分院找小琪（早上 8 點半到晚上 6 點，$170）':'⭐ '+main7Text(),at,gone:null};
  if(mainDone===5)return{t:!mainStage?'⭐ 主線 6/10「阿坤的急件」：到修車廠找阿坤（早上 8 點到晚上 7 點，$160）':'⭐ '+main6Text(),at,gone:null};
  if(mainDone===4)return{t:!mainStage?'⭐ 主線 5/10「改好的衣服」：到晚霞衣舖找小雯（早上 10 點到晚上 9 點，$130）':'⭐ '+main5Text(),at,gone:null};
  if(mainDone===3)return{t:!mainStage?'⭐ 主線 4/10「阿福的試車路線」：到夕陽車行找阿福（早上 9 點到晚上 8 點，$150）':'⭐ '+main4Text(),at,gone:null};
  if(mainDone===2)return{t:!mainStage?'⭐ 主線 3/10「阿福的貨」：到夕陽車行找阿福（早上 9 點到晚上 8 點，$120）':'⭐ '+main3Text(),at,gone:null};
  if(mainDone===1)return{t:!mainStage?'⭐ 主線 2/10「熱便當快送」：到夕陽食堂找阿珠（早上 7 點到晚上 10 點，$90）':'⭐ 主線 2/10「熱便當快送」：開車把便當送到 '+mainLeft().join(' 號、')+' 號門口',at,gone:null};
  const t=!mainStage?'⭐ 主線 1/10「老陳的信」：到晚風公寓大廳找老陳（$60）':mainStage===1?'⭐ 主線 1/10「老陳的信」：走進修車廠，把信交給阿坤（早上 8 點到晚上 7 點）':'⭐ 主線 1/10「老陳的信」：回晚風公寓大廳告訴老陳（早上 6 點到晚上 11 點）';
  return{t,at,gone:null};}
// the star over the door: one small mesh, only drawn when you are within 70 m of it
let mainStar=null;
function mainStarStep(){
  if(!mainStar){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.22:.52;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
    mainStar=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:0xffc928}));mainStar.geometry.translate(0,0,-.06);mainStar.userData.dyn=true;scene.add(mainStar);}
  const at=mainPlace(),t=performance.now()/1000;mainStar.visible=mainDone<10&&!(main4On()&&mainT>0)&&Math.hypot(at[0]-pos.x,at[1]-pos.z)<70;mainStar.position.set(at[0],4.1+.12*Math.sin(t*2.4),at[1]+.25);mainStar.rotation.y=Math.sin(t*1.3)*.7;}
// the star on the phone map and the little radar (on the radar it stays on the rim when it is farther off)
function mainMapStar(g,X,Y,k,radar){if(mainDone>=10)return;let[x,z]=mainPlace();if(radar){const d=Math.hypot(x-pos.x,z-pos.z);if(d>26){x=pos.x+(x-pos.x)*26/d;z=pos.z+(z-pos.z)*26/d;}}
  const R=radar?k*2.6:k*4,cx=X(x),cy=Y(z),turn=radar?-yaw:0;g.beginPath();for(let i=0;i<10;i++){const a=turn-Math.PI/2+i*Math.PI/5,r=i%2?R*.45:R;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r);}
  g.closePath();g.fillStyle='#ffc928';g.fill();g.strokeStyle='#5a3a1c';g.lineWidth=2;g.stroke();}
