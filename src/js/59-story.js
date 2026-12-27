// --- 主線: ten missions across the whole town, done in order. mainDone = how many are finished, mainStage = the step of the current one
// (0 = not taken yet); both live in 49-talk.js and are saved. A taken mission is the ordinary `quest` (type 'main'), so it gets the
// orange route on the maps and no other job can be taken on top of it. A gold star marks where to go next, on both maps and over the door.
// Mission 1, 老陳的信: take a letter from 老陳 in the 晚風公寓 lobby to 阿坤 at the garage, then bring the reply back.
const MAIN1_PAY=60;
function mainPlace(){const P=townAt[mainDone?'diner':mainStage===1?'garage':'aptHall'];return[P.doorAt[0],P.doorAt[1],P.name];}
function mainQuest(){const at=mainPlace();return{type:'main',from:null,reward:MAIN1_PAY,at,text:mainStage===1?'主線 1/10：把老陳的信送到修車廠，走進去交給阿坤':'主線 1/10：帶阿坤的回話回晚風公寓，告訴老陳'};}
// after a reload the step you were on comes back
function mainRestore(){if(!mainDone&&mainStage&&!quest)quest=mainQuest();}
const mainOn=s=>!mainDone&&mainStage===s&&!!quest&&quest.type==='main';
function mainAdvance(s){mainStage=s;quest=mainQuest();actKey='';sfxBell();saveGame();}
function mainTake(){if(mainDone||mainStage)return;if(quest){aptMenu('老陳：「你手上還有別的事吧？忙完再來幫我送信。」');return;}
  stats.mainTaken=(stats.mainTaken||0)+1;mainAdvance(1);
  aptMenu('老陳把信封交給你：「麻煩你送到西邊的修車廠給阿坤，走路或開車都行。阿坤看完會有話要回我。」');}
function mainGive(){if(!mainOn(1))return;mainAdvance(2);garageMenu('阿坤擦擦手，拆開信看了看：「老陳還記得這件事啊！幫我回一句：星期天我帶工具過去，幫老陳修那台老腳踏車。」');}
function mainFinish(){if(!mainOn(2))return;quest=null;mainStage=0;mainDone=1;cash+=MAIN1_PAY;addRep(2);actKey='';sfxCoin();stats.main1=1;saveGame();
  say('⭐ 主線任務 1「老陳的信」完成！你拿到 $60。');aptMenu('老陳笑得很開心：「太好了！這點心意你收下。過幾天說不定還有事想拜託你。」');}
function mainDrop(){if(!mainOn(1)&&!mainOn(2))return;quest=null;mainStage=0;actKey='';saveGame();aptMenu('老陳把事情記下來：「沒關係，有空的時候再來幫我就好。」');}
// the extra buttons at the two counters
function mainAptButtons(add){if(mainDone)return;if(!mainStage)add('⭐ 幫老陳送信（主線任務，$60）',mainTake);else if(mainOn(2))add('⭐ 告訴老陳：阿坤的回話',mainFinish);if(mainStage)add('這封信的事先不做了',mainDrop);}
function mainGarageButtons(add){if(mainOn(1))add('⭐ 把老陳的信交給阿坤',mainGive);}
// the first line of the phone's to-do list
function mainTodo(){const at=mainPlace();
  if(mainDone)return{t:'⭐ 主線 2/10：敬請期待（下一個任務會從夕陽食堂開始）',at,gone:null};
  const t=!mainStage?'⭐ 主線 1/10「老陳的信」：到晚風公寓大廳找老陳（$60）':mainStage===1?'⭐ 主線 1/10「老陳的信」：走進修車廠，把信交給阿坤（早上 8 點到晚上 7 點）':'⭐ 主線 1/10「老陳的信」：回晚風公寓大廳告訴老陳（早上 6 點到晚上 11 點）';
  return{t,at,gone:null};}
// the star over the door: one small mesh, only drawn when you are within 70 m of it
let mainStar=null;
function mainStarStep(){
  if(!mainStar){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.22:.52;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
    mainStar=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:0xffc928}));mainStar.geometry.translate(0,0,-.06);mainStar.userData.dyn=true;scene.add(mainStar);}
  const at=mainPlace(),t=performance.now()/1000;mainStar.visible=Math.hypot(at[0]-pos.x,at[1]-pos.z)<70;mainStar.position.set(at[0],4.1+.12*Math.sin(t*2.4),at[1]+.25);mainStar.rotation.y=Math.sin(t*1.3)*.7;
  if(mainDone)mainStar.material.color.setHex(0xc9b98a);}
// the star on the phone map and the little radar (on the radar it stays on the rim when it is farther off)
function mainMapStar(g,X,Y,k,radar){let[x,z]=mainPlace();if(radar){const d=Math.hypot(x-pos.x,z-pos.z);if(d>26){x=pos.x+(x-pos.x)*26/d;z=pos.z+(z-pos.z)*26/d;}}
  const R=radar?k*2.6:k*4,cx=X(x),cy=Y(z),turn=radar?-yaw:0;g.beginPath();for(let i=0;i<10;i++){const a=turn-Math.PI/2+i*Math.PI/5,r=i%2?R*.45:R;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r);}
  g.closePath();g.fillStyle=mainDone?'#c9b98a':'#ffc928';g.fill();g.strokeStyle='#5a3a1c';g.lineWidth=2;g.stroke();}
