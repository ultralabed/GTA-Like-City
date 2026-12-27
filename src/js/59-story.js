// --- 主線: ten missions across the whole town, done in order. mainDone = how many are finished, mainStage = the step of the current one
// (0 = not taken yet); both live in 49-talk.js and are saved. A taken mission is the ordinary `quest` (type 'main'), so it gets the
// orange route on the maps and no other job can be taken on top of it. A gold star marks where to go next, on both maps and over the door.
// Mission 1, 老陳的信: take a letter from 老陳 in the 晚風公寓 lobby to 阿坤 at the garage, then bring the reply back.
// Mission 2, 熱便當快送: three lunch boxes from 夕陽食堂 to three doors on the far side of the block, against the clock. The clock starts when you
// first get into (or onto) something with wheels; run out and the job is off, to be taken again at the diner.
const MAIN1_PAY=60,MAIN2_PAY=90,MAIN2_SECS=90,MAIN2_HOUSES=[10,4,7];
let mainT=0,mainGot=0,mainTipped=false,mainSaveT=0;   // seconds left (0 = the clock has not started) and which doors have their box (bits), both saved
const mainLeft=()=>MAIN2_HOUSES.filter((no,i)=>!(mainGot>>i&1));
function mainPlace(){
  if(mainDone>=2)return[32.6,69.6,'夕陽車行'];
  if(mainDone===1){if(!mainStage){const P=townAt.diner;return[P.doorAt[0],P.doorAt[1],P.name];}
    let best=null;for(const no of mainLeft()){const F=houses.find(h=>h.no===no).front,d=Math.hypot(F.x-pos.x,F.z-pos.z);if(!best||d<best.d)best={d,at:[F.x+F.dx*.6,F.z+F.dz*.6,no+' 號門口']};}
    return best.at;}
  const P=townAt[mainStage===1?'garage':'aptHall'];return[P.doorAt[0],P.doorAt[1],P.name];}
const main2Text=()=>mainT>0?'主線 2/10：外送便當，下車走到門口。已送 '+(3-mainLeft().length)+' 家，還有 '+Math.ceil(mainT)+' 秒':'主線 2/10：3 個便當要開車送。上車就開始計時 '+MAIN2_SECS+' 秒';
function mainQuest(){const at=mainPlace();if(mainDone===1)return{type:'main',from:null,reward:MAIN2_PAY,at,text:main2Text()};return{type:'main',from:null,reward:MAIN1_PAY,at,text:mainStage===1?'主線 1/10：把老陳的信送到修車廠，走進去交給阿坤':'主線 1/10：帶阿坤的回話回晚風公寓，告訴老陳'};}
// after a reload the step you were on comes back
function mainRestore(){if(mainDone<2&&mainStage&&!quest)quest=mainQuest();}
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
function mainDinerButtons(add){if(mainDone!==1)return;if(!mainStage)add('⭐ 幫阿珠開車送便當（主線任務，限時，$90）',mainLunchTake);else add('這趟外送先不做了',mainLunchDrop);}
// every frame while the lunch boxes are out: the clock, and handing one over when you reach a door
function mainStep(dt){if(!main2On())return;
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
function mainAptButtons(add){if(mainDone)return;if(!mainStage)add('⭐ 幫老陳送信（主線任務，$60）',mainTake);else if(mainOn(2))add('⭐ 告訴老陳：阿坤的回話',mainFinish);if(mainStage)add('這封信的事先不做了',mainDrop);}
function mainGarageButtons(add){if(mainOn(1))add('⭐ 把老陳的信交給阿坤',mainGive);}
// the first line of the phone's to-do list
function mainTodo(){const at=mainPlace();
  if(mainDone>=2)return{t:'⭐ 主線 3/10：敬請期待（下一個任務會從夕陽車行開始）',at,gone:null};
  if(mainDone===1)return{t:!mainStage?'⭐ 主線 2/10「熱便當快送」：到夕陽食堂找阿珠（早上 7 點到晚上 10 點，$90）':'⭐ 主線 2/10「熱便當快送」：開車把便當送到 '+mainLeft().join(' 號、')+' 號門口',at,gone:null};
  const t=!mainStage?'⭐ 主線 1/10「老陳的信」：到晚風公寓大廳找老陳（$60）':mainStage===1?'⭐ 主線 1/10「老陳的信」：走進修車廠，把信交給阿坤（早上 8 點到晚上 7 點）':'⭐ 主線 1/10「老陳的信」：回晚風公寓大廳告訴老陳（早上 6 點到晚上 11 點）';
  return{t,at,gone:null};}
// the star over the door: one small mesh, only drawn when you are within 70 m of it
let mainStar=null;
function mainStarStep(){
  if(!mainStar){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.22:.52;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
    mainStar=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:0xffc928}));mainStar.geometry.translate(0,0,-.06);mainStar.userData.dyn=true;scene.add(mainStar);}
  const at=mainPlace(),t=performance.now()/1000;mainStar.visible=Math.hypot(at[0]-pos.x,at[1]-pos.z)<70;mainStar.position.set(at[0],4.1+.12*Math.sin(t*2.4),at[1]+.25);mainStar.rotation.y=Math.sin(t*1.3)*.7;
  mainStar.material.color.setHex(mainDone>=2?0xc9b98a:0xffc928);}
// the star on the phone map and the little radar (on the radar it stays on the rim when it is farther off)
function mainMapStar(g,X,Y,k,radar){let[x,z]=mainPlace();if(radar){const d=Math.hypot(x-pos.x,z-pos.z);if(d>26){x=pos.x+(x-pos.x)*26/d;z=pos.z+(z-pos.z)*26/d;}}
  const R=radar?k*2.6:k*4,cx=X(x),cy=Y(z),turn=radar?-yaw:0;g.beginPath();for(let i=0;i<10;i++){const a=turn-Math.PI/2+i*Math.PI/5,r=i%2?R*.45:R;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r);}
  g.closePath();g.fillStyle=mainDone>=2?'#c9b98a':'#ffc928';g.fill();g.strokeStyle='#5a3a1c';g.lineWidth=2;g.stroke();}
