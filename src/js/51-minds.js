/* ---------- minds: needs -> goals -> actions, and what happens when someone gets interrupted ---------- */
// Each person has needs that slowly run down. They pick the goal that helps the emptiest need the most,
// walk to it, and stay until the goal is finished. Nobody follows a timetable except for going to work.
const NEED_ZH={energy:'體力',food:'吃飽',fun:'好玩',fit:'運動',calm:'平靜',care:'照顧'};
const DECAY={energy:.05,food:.085,fun:.11,fit:.07,calm:.09,care:.045};           // lost per game hour
const GOALS={                                                           // type = which kind of spot it needs; gain is per game hour, dur is game hours
  work:{label:'上班',type:'exit'},
  sleep:{label:'睡覺',type:'sleep',need:'energy',gain:.13},
  tv:{label:'看電視',type:'tv',need:'fun',gain:.45,dur:1.6},
  dance:{label:'跳舞',type:'dance',need:'fun',gain:.8,dur:.6,also:'fit'},
  ball:{label:'踢籃球',type:'ball',need:'fit',gain:.7,dur:.8,kicks:3},
  stretch:{label:'伸展',type:'stretch',need:'fit',gain:1.1,dur:.4},
  read:{label:'看書',type:'read',need:'calm',gain:.6,dur:1.2},
  window:{label:'看海',type:'window',need:'calm',gain:.7,dur:.6},
  plant:{label:'照顧盆栽',type:'plant',need:'care',gain:3.5,dur:.25},
  bench:{label:'去公園坐坐',type:'bench',need:'calm',gain:.9,dur:.5,outside:true},
  stroll:{label:'出門散步',type:'stroll',need:'fit',gain:1.6,dur:.3,outside:true},
  snack:{label:'吃點心',type:'snack',need:'food',gain:2.4,dur:.3},
  cook:{label:'煮東西吃',type:'cook',need:'food',gain:2.9,dur:.35},
  eatout:{label:'去小吃攤吃東西',type:'eat',need:'food',gain:3,dur:.3,outside:true},
  shop:{label:'逛商店',type:'browse',need:'fun',gain:1,dur:.3,outside:true},
  fish:{label:'去海邊釣魚',type:'fishing',need:'calm',gain:.8,dur:.7,outside:true,also:'food'},
  hoops:{label:'去公園投籃',type:'hoops',need:'fit',gain:1.2,dur:.4,outside:true,also:'fun'},
  watch:{label:'去海邊看煙火',type:'watch',need:'fun',gain:.8,dur:.9,outside:true,also:'calm'},
  trash:{label:'去倒垃圾',type:'trash',need:'care',gain:.25,dur:1.4,outside:true},
  washline:{label:'去收衣服',type:'washline',need:'care',gain:.4,dur:.12,outside:true},
  parcel:{label:'去門口拿包裹',type:'parcel',need:'care',gain:.2,dur:.07,outside:true},
  sunsetpic:{label:'去碼頭拍夕陽',type:'sunsetpic',need:'fun',gain:.5,dur:.2,outside:true,also:'calm'},   // a clear evening: walk to the end of the pier and take a picture of the sun going down
  roofball:{label:'去學校屋頂幫小朋友拿球',type:'roofball',need:'calm',gain:.3,dur:.12,outside:true},   // nobody fetched the children's ball since they asked: a grown-up climbs the school ladder after school and throws it down
  roofview:{label:'去公寓頂樓看風景',type:'roofseat',need:'calm',gain:.8,dur:.35,outside:true,also:'fun'},   // climb the ladder of 夕陽公寓 and sit on the bench up top
  mural:{label:'去後巷看壁畫',type:'mural',need:'fun',gain:.5,dur:.2,outside:true,also:'calm'},
  flowers:{label:'去公園賞花',type:'flowers',need:'calm',gain:.55,dur:.45,outside:true,also:'fun'},
  guest:{label:'去你家作客',type:'guest',need:'fun',gain:1.1,dur:.35,also:'calm'},
  latesnack:{label:'去便利亭買宵夜',type:'kioskSpot',need:'food',gain:2,dur:.25,outside:true},
  booth:{label:'在巡守亭守夜',type:'boothSpot',need:'calm',gain:.2,dur:2},
  dinner:{label:'跟家人吃晚餐',type:'snack',need:'food',gain:2.6,dur:.6,also:'calm'},
  date:{label:'去約會',type:'dateSpot',need:'calm',gain:1,dur:1.2,outside:true,also:'fun'},
  atm:{label:'去提款機領錢',type:'atmSpot',need:'calm',gain:.3,dur:.15,outside:true},
  atmQ:{label:'排隊等提款機',type:'atmQSpot',need:'calm',gain:0,dur:.4,outside:true},
  sandplay:{label:'去沙灘堆沙堡',type:'sandSpot',need:'fun',gain:1.4,dur:.6,outside:true},
  castle:{label:'去沙灘看沙堡',type:'castleSpot',need:'fun',gain:1.2,dur:.12,outside:true},
  comb:{label:'去沙灘撿瓶子',type:'combSpot',need:'fun',gain:1.2,dur:.08,outside:true},
  flea:{label:'去逛二手市集',type:'fleaSpot',need:'fun',gain:1.1,dur:.35,outside:true,also:'calm'},
  walkdog:{label:'帶小黃去散步',type:'stroll',need:'care',gain:1.6,dur:.45,outside:true,also:'fit'},
  skate:{label:'去滑板場溜滑板',type:'skateSpot',need:'fun',gain:1.5,dur:.45,outside:true,also:'fit'},
  bump:{label:'去開碰碰車',type:'bumpSpot',need:'fun',gain:1.5,dur:1.7,outside:true},
  ferrisPal:{label:'跟你一起坐摩天輪',type:'ferrisPalSpot',dur:9,outside:true},
  stoolHunt:{label:'去把小板凳找回來',type:'stoolHunt',need:'care',gain:.3,dur:.5,outside:true},   // only ever handed out by stoolFetch (40-physics) when the family stool has been left out a long time
  powerCheck:{label:'拿手電筒去看電箱',type:'powerSpot',need:'care',gain:.3,dur:.3,outside:true},   // only ever handed out by a blackout (47-player powerOut), never chosen
  ferris:{label:'去坐摩天輪',type:'ferrisSpot',need:'fun',gain:1.6,dur:3,outside:true},
  hoop:{label:'去夜市套圈圈',type:'hoopSpot',need:'fun',gain:1.2,dur:.3,outside:true},
  lapSwim:{label:'去沙灘游泳',type:'lapSwim',need:'fun',gain:1.2,dur:1.2,outside:true,also:'fit'},
  volley:{label:'去沙灘打排球',type:'volley',need:'fit',gain:1.3,dur:.6,outside:true,also:'fun'},
  listen:{label:'去聽街頭藝人彈吉他',type:'audience',need:'fun',gain:1.2,dur:.5,outside:true,also:'calm'},
  party:{label:'參加生日派對',type:'party',need:'fun',gain:.9,dur:1.4,also:'calm'},
  clinic:{label:'去夕陽診所看醫生',type:'clinic',need:'calm',gain:.4,dur:.6},
  shade:{label:'到樹蔭下乘涼',type:'shade',need:'calm',gain:.5,dur:.35,outside:true},
  shelter:{label:'在公車亭躲雨',type:'shelter',need:'calm',gain:.05,dur:6},   // caught in the rain with no umbrella and a long way from home: wait it out under the bus shelter
   // a summer noon with the sun beating down: some neighbours stand under a tree for twenty minutes   // down with a cold: in the morning they walk to the clinic first, see the doctor (about 36 minutes), then go home to bed
  visit:{label:'去探望感冒的鄰居',type:'bedside',need:'care',gain:1.2,dur:.14,also:'calm'},
  kite:{label:'去沙灘放風箏',type:'kiteSpot',need:'fun',gain:1.3,dur:.5,outside:true,also:'calm'},
  swing:{label:'去公園盪鞦韆',type:'swing',need:'fun',gain:1.5,dur:.3,outside:true},
  swim:{label:'去海邊玩水',type:'swimSpot',need:'fun',gain:1.4,dur:.45,outside:true,also:'fit'},
  washcar:{label:'在家門口洗車',type:'washcar',need:'calm',gain:.9,dur:.45,also:'fit'},
  rinse:{label:'去沖水台沖掉沙子',type:'rinse',need:'calm',gain:.5,dur:.05,outside:true},
  rinseQ:{label:'排隊等沖水',type:'rinseQ',need:'calm',gain:0,dur:.25,outside:true},
  rinseQ2:{label:'排在後面等沖水',type:'rinseQ2',need:'calm',gain:0,dur:.3,outside:true},
  picnic:{label:'去野餐',type:'picnic',need:'food',gain:1.5,dur:.7,outside:true,also:'fun'},
  patrol:{label:'巡邏',type:'patrol',need:'calm',gain:0,dur:.06},
  catch:{label:'找你談談',type:'catch'},
  lift:{label:'等你開車載',type:'lift'},
  hang:{label:'跟你一起散步',type:'hang'},
  umbRet:{label:'去還你雨傘',type:'umbRet'},fiveCome:{label:'想跟你擊掌',type:'fiveCome'},spillHelp:{label:'幫忙撿橘子',type:'spillHelp'},
  chaseBirds:{label:'跑去追鴿子',type:'chaseBirds',need:'fun',gain:.5,dur:.05,outside:true},   // children cannot see a flock of pigeons without running at it
  iceVan:{label:'去冰淇淋車買冰',type:'iceVan',need:'food',gain:.3,dur:2.5,outside:true},iceWait:{label:'等冰淇淋外送',type:'iceWait',need:'food',gain:.05,dur:9,outside:true},claw:{label:'去夾娃娃',type:'claw',need:'fun',gain:.5,dur:1.2,outside:true},kioskLot:{label:'去便利亭抽小熊',type:'kioskLot',need:'fun',gain:.4,dur:.8,outside:true},findBear:{label:'回去找小熊',type:'findBear',need:'fun',gain:0,dur:1.5,outside:true},snsVisit:{label:'去看照片裡的地方',type:'snsVisit',need:'fun',gain:0,dur:9,outside:true},   // the van's tune: the ones who fancy one go over and queue
  kidFeed:{label:'拿著麵包屑去餵鴿子',type:'kidFeed',need:'fun',gain:.5,dur:.7,outside:true},
  carPeek:{label:'跑去看你的車',type:'carPeek',need:'fun',gain:.3,dur:.4,outside:true},   // a curious child walking over to have a look at your parked car   // a child you shared your crumbs with
  feedBirds:{label:'去餵鴿子',type:'feedBirds',need:'calm',gain:.45,dur:.3,outside:true},   // some neighbours like to take a pocketful of crumbs to the pigeons
  seekYou:{label:'在找你 👀',type:'seekYou'},                          // hide and seek the other way round: goes from one hiding place to the next looking for you
  hideSeek:{label:'躲起來了 🙈',type:'hideSeek'},                    // hide and seek with you: runs to a hiding place and keeps still until found
  treeWait:{label:'在樹下躲雨',type:'shade',need:'calm',gain:.03,dur:6},   // no bus shelter near: the next best thing (but never in a thunderstorm)
  drive:{label:'開車出去兜風',type:'exit',need:'fun',gain:1.2,dur:1.1,also:'calm'}   // weekends: people with a car of their own take it out for a spin
};
// neighbours whose job is at one of the shops on the shopping street: they walk there, stand inside all shift and walk home again.
// lead = how many game hours before the shift they set off (the walk is long)
// bus:true = takes the south line from the side-street stop to 南路站 and walks in from there (going home they walk)
const TOWN_JOBS={'春嬌':{at:[-22.7,63.5],yaw:0,lead:2.75,label:'夕陽食堂上班',shop:'夕陽食堂',dream:['買車',5],got:'車子買到了，就停在我家門口！',next:['開一家小飾品店',10],car:{x:-23.2,z:16.2,col:0xd772a8},
    done:'我的小飾品攤開張了！上班時間來看看，有我自己編的草帽。',news:'📱 春嬌傳訊息：「我的小飾品攤開張了，就在食堂和衣舖中間，上班時間來看看～」',
    stall:{at:[-13.5,66.4],shop:'自己的小飾品攤',label:'在小飾品攤顧攤'}},
  '佩佩':{at:[34.7,68.4],yaw:0,lead:3,label:'夕陽車行上班',shop:'夕陽車行',dream:['買腳踏車',4],got:'腳踏車買到了，現在我騎車上下班！',next:['上游泳課',6],
    bikeLead:2.25,bike:{home:[-22.6,2.95],work:[36.5,69.3],col:0x8a5fd0},
    done:'游泳課上完了，我學會游泳了！周末天氣好就去沙灘游幾趟。',news:'📱 佩佩傳訊息：「游泳課上完了，我會游泳了！周末白天來沙灘找我～」'},
  '雅婷':{at:[-7.4,65.6],yaw:0,lead:2.5,label:'晚霞衣舖上班',shop:'晚霞衣舖',bus:true,dream:['去旅行',7],got:'旅行回來了，好好玩！',next:['學做衣服',8],trip:true,
    done:'衣服做好了！第一件作品就掛在晚霞衣舖，有空去看看。',news:'📱 雅婷傳訊息：「我做的第一件衣服掛在晚霞衣舖了，快去看看！」'},
  // these three work on the street too. Their goals leave something small to look at (deco, see dreamDecoStep): after = what they say once it is there
  '志明':{at:[-32.6,64.6],yaw:0,lead:3,label:'夕陽修車廠上班',shop:'夕陽修車廠',dream:['買木料做長椅',4],deco:'bench',
    after:'長椅做好了，就擺在我家前面，走累了可以去看看。',news:'📱 志明傳訊息：「長椅做好了！就擺在我家前面，有空來看看～」'},
  '阿明':{at:[-50.2,62.3],yaw:0,lead:3,label:'加油站小舖上班',shop:'加油站小舖',dream:['養一隻小狗',5],deco:'puppy',
    after:'我養小狗了！牠的狗屋就在我家門邊。',news:'📱 阿明傳訊息：「我養小狗了！狗屋就在我家門邊，來看牠～」'},
  '淑芬':{at:[3.3,66.2],yaw:0,lead:2.5,label:'夕陽診所分院上班',shop:'夕陽診所分院',bus:true,dream:['學畫畫',6],deco:'sign',
    after:'畫畫課上完了！診所分院門口那塊招牌是我畫的。',news:'📱 淑芬傳訊息：「我畫的招牌掛在診所分院門口了，快去看看！」'}};
// Long-term goals: one step of saving for each workday finished (the clock passing the end of their shift, if they stood in the shop at all that day: not when off sick). No weekends, no typhoon days. What happens when full is each dream's own: a car, a bicycle, a day's trip.
let dreamClock=null;
// a dream is [workdays saved, last day counted, 1 once the first one has come true]
const dreamGoal=(J,d)=>d&&d[2]&&J.next?J.next:J.dream;
// the second goal is full (only the ones with something to show for it carry J.done)
// everyone else with working hours: a workplace downtown (off the map, they still just walk out of sight) and a goal that only counts up. 小芳's is the shop itself
const TOWN_OUT={'小芳':{dream:['學做蛋糕',8]},
  '小美':{at:'市區的銀行',dream:['買相機',8]},
  '阿傑':{at:'市區的商業大樓的警衛室',dream:['買機車',12]},
  '小安':{at:'市區的幼兒園',dream:['帶小寶去遊樂園',6]},
  '大衛':{at:'市區的工地',dream:['換新沙發',10]},
  '莉莉':{at:'市區的百貨公司',dream:['學吉他',7]},
  '阿豪':{at:'市區的貨運公司',dream:['買新釣竿',5]},
  '建宏':{at:'市區的科技公司',dream:['換新電腦',9]},
  '美玲':{at:'市區的醫院',dream:['帶爸媽去旅行',12]},
  '小凱':{at:'市區的餐廳',dream:['買滑板',6]},
  '俊傑':{at:'市區的健身房',dream:['買一雙好跑鞋',5]},
  '阿德':{at:'市區的工廠',dream:['整修廚房',11]},
  '小雨':{at:'市區的花店',dream:['開自己的花店',15]},
  '家豪':{at:'市區的郵局',dream:['學潛水',8]},
  '怡君':{at:'市區的書店',dream:['出一本繪本',10]}};
const dreamDone=name=>{const J=TOWN_JOBS[name],d=dreams[name];return !!(J&&J.done&&d&&d[2]&&d[0]>=J.next[1]);};
// the car bought with those savings stands on the grass in front of their house (nobody drives it yet)
const dreamCars={},dreamDents={};   // dreamDents: dents from the save file, for cars that are not standing there yet
const homeCars=()=>parked.concat(Object.values(dreamCars).filter(C=>C.out).map(C=>C.P));   // every neighbour's car that can stand at home
function dreamCarStep(){for(const name in TOWN_JOBS){const J=TOWN_JOBS[name],P=J.car;if(!P)continue;const d=dreams[name];
    if(d&&!d[2]&&d[0]>=J.dream[1]){d[2]=1;d[0]=0;stats.dreamCar=(stats.dreamCar||0)+1;sfxBell();saveGame();say('📱 '+name+'傳訊息：「我存夠錢，車子買到了！就停在我家門口，有空來看看～」');}
    let C=dreamCars[name];const on=!!(d&&d[2]);
    if(C&&C.P.dent&&(C.P.dentDay??(C.P.dentDay=day))!==day){C.P.dent=false;C.P.dentDay=null;dentShow(C.P,false);C.P.owner.mood=Math.max(0,C.P.owner.mood-.1);}   // nobody owned up: by the next day they have had it mended
    else if(C&&!C.P.dent)C.P.dentDay=null;
    if(on&&!(C&&C.out)){const col=[P.x-2.2,P.x+2.2,P.z-1,P.z+1],inside=(x,z,r)=>x>col[0]-r&&x<col[1]+r&&z>col[2]-r&&z<col[3]+r;   // it waits while you, a vehicle or a neighbour is standing there
      if(inside(ride?ride.x:pos.x,ride?ride.z:pos.z,ride?2.2:.5)||rides.some(r=>!r.away&&inside(r.x,r.z,2.2))||people.some(n=>!n.hidden&&inside(n.pos.x,n.pos.z,.4)))continue;
      if(!C){const m=carMesh(P.col,'hatch');m.g.position.set(P.x,0,P.z);m.g.userData.dyn=true;m.rider.visible=false;carLights(m,false,true);C=dreamCars[name]={m,col,cells:[],out:false};col.P=C.P={c:m,m:{x:P.x,z:P.z,owner:name},owner:people.find(n=>n.o.name===name),away:false};}   // bumping it is bumping a neighbour's car, like any other (dentParked)
      C.out=true;C.m.g.visible=true;if(dreamDents[name]){C.P.dent=true;C.P.dentFee=dreamDents[name];dentShow(C.P,true);delete dreamDents[name];}colliders.push(C.col);crateGrid(C);crateReroute(C);reps=null;}
    else if(!on&&C&&C.out){C.out=false;C.m.g.visible=false;colliders.splice(colliders.indexOf(C.col),1);for(const k of C.cells)grid[k]=0;C.cells=[];reps=null;for(const c of allCrates())if(colliders.includes(c.col))crateGrid(c);}}}
// 春嬌's stall: an open table under a parasol in the gap between the diner and the boutique. Once it is there she works behind it (same hours)
// and sells the one thing only she has, a straw hat you can wear.
const STALL={x:-13.5,z:67.15,price:60};
let stall=null;
const stallOn=()=>dreamDone('春嬌');
const stallKeeper=()=>{const n=people.find(n=>n.o.name==='春嬌');return n&&!n.hidden&&n.phase==='at'&&ACT[n.act].type==='townWork'&&stallOn()?n:null;};
function stallMake(){const g=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8}),wood=mat(0x9a6a3c),cloth=mat(0xd772a8),pale=mat(0xfff1dc),straw=mat(0xe2c275);
  const add=(geo,m,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q;},B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),C=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||14);
  add(B(1.4,.06,.62),wood,0,.76,0);add(B(1.44,.34,.02),cloth,0,.6,.32);for(const k of[-1,1])for(const j of[-1,1])add(B(.06,.74,.06),wood,k*.64,.37,j*.25);
  add(C(.025,.025,2.3,8),wood,.82,1.15,0);add(new THREE.ConeGeometry(1.15,.34,10),cloth,.82,2.38,0);add(C(.05,.05,.08,8),pale,.82,2.57,0);
  for(const x of[-.46,-.1]){add(C(.17,.17,.02),straw,x,.8,.03);add(C(.09,.1,.09),straw,x,.85,.03);add(C(.102,.102,.025),cloth,x,.825,.03);}
  for(let i=0;i<6;i++)add(new THREE.SphereGeometry(.028,8,6),mat([0xd9a521,0x3f8a9a,0xf0705c][i%3]),.22+(i%3)*.16,.815,i<3?-.1:.1);
  const c=cv(384,96),q=c.getContext('2d');q.fillStyle='#8c2f6a';q.fillRect(0,0,384,96);q.fillStyle='#fff6dc';q.font='bold 46px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('春嬌的小飾品',192,50);
  add(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:tex(c,false)}),0,.6,.335).castShadow=false;
  const hit=new THREE.Mesh(B(1.5,.7,.75),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(STALL.x,.95,STALL.z);hit.userData={dyn:true,tip:'點一下：看小飾品',act:()=>stallMenu()};
  g.position.set(STALL.x,0,STALL.z);g.userData.dyn=true;scene.add(g);
  return{g,hit,col:[STALL.x-.72,STALL.x+.72,STALL.z-.33,STALL.z+.34],cells:[],out:false};}
function dreamStallStep(){const J=TOWN_JOBS['春嬌'],on=stallOn();if(!J.old)J.old={at:J.at,shop:J.shop,label:J.label};
  if(on&&!(stall&&stall.out)){const c=[STALL.x-.72,STALL.x+.72,STALL.z-.33,STALL.z+.34],inside=(x,z,r)=>x>c[0]-r&&x<c[1]+r&&z>c[2]-r&&z<c[3]+r;   // it waits while you, a vehicle or a neighbour is standing there
    if(inside(ride?ride.x:pos.x,ride?ride.z:pos.z,ride?2.2:.4)||rides.some(r=>!r.away&&inside(r.x,r.z,2))||people.some(n=>!n.hidden&&inside(n.pos.x,n.pos.z,.3)))return;}
  const S=on?J.stall:J.old;
  if(J.at!==S.at){Object.assign(J,{at:S.at,shop:S.shop,label:S.label});const k=Object.keys(ACT).find(k=>ACT[k].type==='townWork'&&ACT[k].only==='春嬌');ACT[k].ap=S.at;ACT[k].label=S.label;
    const n=people.find(n=>n.o.name==='春嬌');if(n&&n.act===k&&!n.hidden&&n.phase==='at'){n.pos.set(S.at[0],0,S.at[1]);n.y=n.stand;n.yaw=J.yaw;n.root.position.set(S.at[0],n.y,S.at[1]);}
    else if(n&&n.want===k){n.path=[];begin(n);}}   // already on the way: head for the new spot
  if(on&&!(stall&&stall.out)){if(!stall)stall=stallMake();stall.out=true;stall.g.visible=true;g_add();}
  else if(!on&&stall&&stall.out){stall.out=false;stall.g.visible=false;interact.splice(interact.indexOf(stall.hit),1);scene.remove(stall.hit);colliders.splice(colliders.indexOf(stall.col),1);for(const k of stall.cells)grid[k]=0;stall.cells=[];reps=null;for(const c of allCrates())if(colliders.includes(c.col))crateGrid(c);}
  function g_add(){scene.add(stall.hit);stall.hit.updateMatrixWorld();interact.push(stall.hit);colliders.push(stall.col);crateGrid(stall);crateReroute(stall);reps=null;}}
// the straw hat: on your head on foot, and on the you that rides the bicycle and the motorbike
function hatShow(){for(const q of[me].concat(rides.map(r=>r.rig).filter(Boolean))){if(!q.hat){if(trinket!==2)continue;const g=q.hat=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}),straw=mat(0xe2c275);
      for(const[r0,r1,h,y,m]of[[.19,.2,.016,.175,straw],[.1,.115,.085,.222,straw],[.117,.118,.028,.197,mat(0xd772a8)]]){const s=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,18),m);s.position.y=y;g.add(s);}q.head.add(g);}
    q.hat.visible=trinket===2&&!(q.helmet&&q.helmet.visible);}}
function stallMenu(line){if(ride){say('先下車，走過去再看小飾品。');return;}
  if(Math.hypot(pos.x-STALL.x,pos.z-STALL.z)>3.5){say('走近攤子一點，才能看小飾品。');return;}
  const here=stallKeeper();
  const add=clinicTalk('🎀 春嬌的小飾品',line||(!here?(trinket?'春嬌不在攤子上。帽子還是可以戴上或拿下。':'春嬌不在攤子上。平日下午 2 點到晚上 10 點來。'):trinket?'春嬌：「帽子戴起來很適合你！」':'春嬌：「歡迎！這頂草帽是我自己編的。」你有 $'+cash+'。'));
  const done=(t,msg)=>{trinket=t;hatShow();actKey='';saveGame();stallMenu(msg);};
  if(!trinket&&here)add('買草帽 $'+STALL.price,()=>{if(!stallKeeper()){stallMenu();return;}if(cardShort(STALL.price)){stallMenu('春嬌：「草帽一頂 $60，錢帶夠再來喔。」');return;}
    cash-=STALL.price;sfxCoin();stats.trinket=(stats.trinket||0)+1;done(2,'春嬌幫你把草帽戴上：「好看！」（按 V 可以看看自己）');});
  if(trinket===2)add('拿下草帽',()=>done(1,'你把草帽拿下來收好。'));
  if(trinket===1)add('戴上草帽',()=>done(2,'你戴上草帽。'));
  add(trinket||!here?'好':'不用了，謝謝',()=>{$('talk').hidden=true;});}
// the bicycle bought with savings: ridden to work and back. When not under them it stands by their door, or by the edge of the yard while they are at work
const dreamBikes={};
const hasBike=name=>{const J=TOWN_JOBS[name],d=dreams[name];return !!(J&&J.bike&&d&&d[2]);};
const bikeRiding=n=>hasBike(n.o.name)&&!n.hidden&&n.phase==='go'&&!!n.goal&&(n.goal.id==='work'||!!n.goal.home||!!n.onBike)&&n.path.length>0&&!roomAt(n.pos.x,n.pos.z)&&!(n.goal.id==='work'&&Math.hypot(n.pos.x-TOWN_JOBS[n.o.name].at[0],n.pos.z-TOWN_JOBS[n.o.name].at[1])<2.5);
function dreamBikeStep(){for(const name in TOWN_JOBS){const J=TOWN_JOBS[name],K=J.bike;if(!K)continue;const d=dreams[name];
    if(d&&!d[2]&&d[0]>=J.dream[1]){d[2]=1;d[0]=0;stats.dreamBike=(stats.dreamBike||0)+1;sfxBell();saveGame();say('📱 '+name+'傳訊息：「我存夠錢，腳踏車買到了！以後上下班都騎車～」');}
    let B=dreamBikes[name];if(!hasBike(name)){if(B)B.g.visible=false;continue;}
    const n=people.find(n=>n.o.name===name);
    if(!B){const pc=cur,paint=new THREE.MeshStandardMaterial({color:K.col,roughness:.4,metalness:.4});B=dreamBikes[name]=bikeMesh(false);cur=pc;B.rider.visible=false;B.g.traverse(q=>{if(q.isMesh&&q.material.color&&q.material.color.getHex()===0xff5fa8)q.material=paint;});}
    const g=B.g;
    if(n.onBike){spinWheels(B,Math.min(.5,Math.hypot(n.pos.x-g.position.x,n.pos.z-g.position.z)),1,0);g.position.set(n.pos.x,n.y-n.stand,n.pos.z);g.rotation.y=n.yaw-Math.PI/2;}
    else{const S=!n.hidden&&Math.hypot(n.pos.x-J.at[0],n.pos.z-J.at[1])<9?K.work:K.home;g.position.set(S[0],0,S[1]);g.rotation.y=0;}
    g.visible=Math.hypot(g.position.x-pos.x,g.position.z-pos.z)<60;}}
// Two hours into the shift and still on the way (no bus came, or time is running fast and the walk is long): when you are near neither them nor the shop, they are simply there
function townLate(n,J){const S=J.at,s=n.o.shift;if(n.goal.id!=='work'||n.phase==='at'&&ACT[n.act].type==='townWork'||!(clock>=s[0]+2&&clock<s[1])||!onShift(n)||n.sick>0||n.inClinic||n.riding||n.react||n.onRoof||n.climbH>0||n.phase==='exit')return;
  const k=Object.keys(ACT).find(k=>ACT[k].type==='townWork'&&ACT[k].only===n.o.name);
  if(Math.hypot(S[0]-pos.x,S[1]-pos.z)<45||!n.hidden&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<45){   // you could see it: someone still at the bus stop gives up on the bus and walks, everyone else just keeps walking
    if(!n.hidden&&n.phase==='at'&&ACT[n.act].bus===2&&!busAt(2)){n.want=k;react(n,'公車一直不來，我用走的好了。',2.4,null);}return;}
  n.busT=0;n.want=n.act=k;n.path=[];n.settle=0;n.from=null;n.pos.set(S[0],0,S[1]);n.y=n.stand;n.yaw=J.yaw;n.phase='at';n.hidden=false;n.root.visible=true;n.root.position.set(S[0],n.y,S[1]);stats.townLate=(stats.townLate||0)+1;}
// A trip (J.trip): once the money is there, d[2] holds the day they go. Away from 7 to 21 that day, then home with something for the doorstep
const tripAway=n=>{const J=TOWN_JOBS[n.o.name],d=dreams[n.o.name];return !!(J&&J.trip&&d&&d[2]===day&&clock>=7&&clock<21);};
const tripBack=name=>{const J=TOWN_JOBS[name],d=dreams[name];return !!(J&&J.trip&&d&&d[2]&&(day>d[2]||day===d[2]&&clock>=21));};
// while away they are out of sight; returns true when there is nothing else for them to do this frame
function tripStep(n,dt){const d=dreams[n.o.name];
  if(tripAway(n)){if(n.onTrip)return true;
    if(n.sick>0||n.inClinic||typhoonNow()){d[2]=day+1;n.bye=null;return false;}   // not today after all: tomorrow
    if(n.riding||n.onRoof||n.climbH>0||buddy===n||quest&&(quest.from===n||quest.to===n||quest.who===n))return false;   // busy with you: they leave afterwards
    if(!n.hidden&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<20){if(n.bye==null){n.bye=3;react(n,'我要出發去旅行啦，晚上見！',3,'wave');}n.bye-=dt;if(n.bye>0)return false;}
    n.bye=null;n.react=null;n.onTrip=true;n.hidden=true;n.root.visible=false;n.tag.hidden=true;n.path=[];n.phase='at';n.want=n.act=Object.keys(ACT).find(k=>ACT[k].bus===2)||n.act;stats.trip=(stats.trip||0)+1;return true;}
  if(n.onTrip){n.onTrip=false;const S=ACT[n.act].ap;n.pos.set(S[0],0,S[1]);n.y=n.stand;n.root.position.set(S[0],n.y,S[1]);n.hidden=false;n.root.visible=true;n.resume=null;endGoal(n,false);
    sfxBell();say('📱 '+n.o.name+'傳訊息：「我回來了！帶了一盆小棕櫚擺在門口，有空來找我～」');}
  return false;}
const dreamPalms={};
function dreamTripStep(){for(const name in TOWN_JOBS){const J=TOWN_JOBS[name];if(!J.trip)continue;const d=dreams[name];
    if(d&&!d[2]&&d[0]>=J.dream[1]){d[2]=day+1;d[0]=0;sfxBell();saveGame();say('📱 '+name+'傳訊息：「旅行的錢存夠了！明天去離島玩一天～」');}
    let g=dreamPalms[name];const on=tripBack(name);
    if(on&&!g){const F=houses[people.find(n=>n.o.name===name).home].front,mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8});g=dreamPalms[name]=new THREE.Group();
      const add=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m;};
      add(new THREE.CylinderGeometry(.22,.16,.34,10),0xc4673f,0,.17,0);add(new THREE.CylinderGeometry(.035,.05,.62,6),0x8a6240,0,.63,0);
      for(let i=0;i<6;i++){const leaf=add(new THREE.ConeGeometry(.09,.52,4),0x3f9a52,0,.98,0);leaf.geometry.translate(0,.26,0);leaf.rotation.set(0,i*Math.PI/3,1.2,'YXZ');leaf.scale.z=.25;}
      g.position.set(F.x-F.dz*.95+F.dx*.12,0,F.z+F.dx*.95+F.dz*.12);g.userData.dyn=true;scene.add(g);}
    if(g)g.visible=on;}}
// What 志明, 阿明 and 淑芬 end up with: a bench, a puppy in a kennel, a painted board. Small, flat against something and off every path, so they have no collision
const dreamDecos={};
function decoMake(name,kind){const g=new THREE.Group(),mats={},mat=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.8}));
  const add=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;},B=(w,h,d,c,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z);
  if(kind==='sign'){const c=cv(256,320),q=c.getContext('2d');q.fillStyle='#fff3dc';q.fillRect(0,0,256,320);
    q.fillStyle='#f6b26b';q.fillRect(14,14,228,150);q.fillStyle='#e8553d';q.beginPath();q.arc(128,164,62,Math.PI,0);q.fill();q.fillStyle='#2f8f9a';q.fillRect(14,164,228,60);
    q.strokeStyle='#dff6f2';q.lineWidth=5;for(const[x,y]of[[50,186],[140,202],[176,180]]){q.beginPath();q.moveTo(x,y);q.lineTo(x+40,y);q.stroke();}
    q.fillStyle='#2f7d5a';q.font='bold 50px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('平安健康',128,272);
    B(.82,1.02,.04,0x8a5a32,0,1.45,0);const p=new THREE.Mesh(new THREE.PlaneGeometry(.74,.93),new THREE.MeshStandardMaterial({map:tex(c,false),roughness:.9}));p.position.set(0,1.45,.022);g.add(p);
    g.position.set(4.7,0,townAt.clinicB.z+townAt.clinicB.d/2+WALL_T+.03);}
  else{const F=houses[people.find(n=>n.o.name===name).home].front;   // every house these two live in faces -z
    if(kind==='bench'){for(const z of[-.13,.03])B(1.3,.05,.14,0xb9824c,0,.45,z);for(const y of[.66,.84])B(1.3,.13,.04,0xb9824c,0,y,.16);
      for(const x of[-.56,.56]){B(.07,.45,.36,0x4a3a30,x,.22,-.04);B(.07,.5,.05,0x4a3a30,x,.68,.19);}g.position.set(F.x+2,0,F.z-.9);}
    else{const wall=0xd9785a,roof=0x5a3a4a,fur=0xe6b96e,dark=0x2a1c14;B(.6,.46,.55,wall,0,.23,0);for(const k of[-1,1]){const r=B(.46,.05,.66,roof,k*.17,.57,0);r.rotation.z=-k*.62;}
      B(.24,.3,.02,dark,0,.15,-.28);B(.2,.2,.28,fur,.5,.17,-.1);B(.18,.17,.17,fur,.5,.36,-.25);B(.09,.07,.07,0xf4ddb0,.5,.32,-.36);B(.035,.03,.02,dark,.5,.34,-.4);
      for(const k of[-1,1]){B(.05,.1,.05,roof,.5+k*.09,.45,-.22);B(.02,.025,.01,dark,.5+k*.045,.39,-.338);B(.06,.09,.06,fur,.5+k*.07,.045,-.2);}
      const t=B(.04,.17,.04,fur,.5,.29,.07);t.rotation.x=.6;g.position.set(F.x-1.75,0,F.z-.42);}}
  g.userData.dyn=true;scene.add(g);return g;}
function dreamDecoStep(){for(const name in TOWN_JOBS){const J=TOWN_JOBS[name];if(!J.deco)continue;const d=dreams[name];
    if(d&&!d[2]&&d[0]>=J.dream[1]){d[2]=1;d[0]=0;saveGame();setTimeout(()=>{sfxBell();say(J.news);},8000);}   // late for the same reason as in dreamStep
    let g=dreamDecos[name];const on=!!(d&&d[2]);
    if(on&&!g)g=dreamDecos[name]=decoMake(name,J.deco);
    if(g)g.visible=on;}}
function dreamStep(){dreamTripStep();dreamDecoStep();for(const n of people){const J=TOWN_JOBS[n.o.name];if(!J||!n.o.shift||isWeekend()||typhoonNow()||tripAway(n))continue;townLate(n,J);if(!n.hidden&&n.goal.id==='work'&&n.phase==='at'&&ACT[n.act].type==='townWork')n.shopDay=day;}
  for(const n of people)if(TOWN_OUT[n.o.name]&&n.goal.id==='work'&&(n.o.job?n.phase==='at':n.hidden)&&!isWeekend()&&!typhoonNow())n.shopDay=day;   // they really left for work (or stood in the shop)
  const was=dreamClock;dreamClock=clock;if(was===null||clock<=was||isWeekend()||typhoonNow())return;
  let got=false;for(const n of people){const J=TOWN_JOBS[n.o.name]||TOWN_OUT[n.o.name];if(!J||!J.dream||!n.o.shift||J.deco&&dreams[n.o.name]&&dreams[n.o.name][2])continue;   // nothing after the deco yet
    const end=n.o.shift[1];if(!(was<end&&clock>=end)||n.shopDay!==day)continue;
    const d=dreams[n.o.name]||(dreams[n.o.name]=[0,-1]);if(d[1]===day||d[0]>=dreamGoal(J,d)[1])continue;d[0]++;d[1]=day;got=true;
    if(dreamDone(n.o.name))setTimeout(()=>{sfxBell();say(J.news);},8000);}   // a few seconds late: on a Friday the night market opens on the stroke of six and would cover it
  if(got)saveGame();}
let townRides=false;   // off while everybody is first put in place: someone already on shift starts at the shop, not at the bus stop
// the side-street stop, if the bus is still the shorter way from where they stand (from the shopping street they just walk)
function townBusStop(n,J){if(!townRides||typhoonNow())return null;const k=Object.keys(ACT).find(k=>ACT[k].bus===2);if(!k)return null;const S=ACT[k].ap;
  return Math.hypot(S[0]-n.pos.x,S[1]-n.pos.z)+10<Math.hypot(J.at[0]-n.pos.x,J.at[1]-n.pos.z)?k:null;}
// on board: out of sight until the bus pulls up at 南路站, then step off there and walk in (no bus for an hour and a half: they turn up anyway)
function townBusStep(n,dt){const c=cars.find(c=>c.line==='south');n.busT=(n.busT||0)+dt*SPEEDS[speedIdx][0];
  if(!(c&&c.on&&c.dwell>0&&c.served3)&&n.busT<1.5)return;
  let k=null;for(const q in ACT)if(ACT[q].type==='townWork'&&ACT[q].only===n.o.name)k=q;
  const S=WORLD.outdoor.find(o=>o.type==='busStop'&&o.dir===3);
  n.busT=0;n.pos.set(S.x,0,S.z+.55);n.y=n.stand;n.root.position.set(n.pos.x,n.y,n.pos.z);n.hidden=false;n.root.visible=true;n.want=n.act=k;stats.townBusOff=(stats.townBusOff||0)+1;begin(n);}
// 佩佩's lengths: in from the sand at lap.z, to and fro between lap.x0 and lap.x1, clear of the pier, the boat and the fishing spot
const seaSink=z=>Math.min(.45,Math.max(0,(WORLD.shore-z)*.2));
ACT.lapSwim1={type:'lapSwim',who:'佩佩',ap:[-7.5,-11.6],yaw:Math.PI,pose:'idle',lap:{x0:-9.6,x1:-4.6,z:-16.2},label:'在淺水區游泳',owner:-1450,pub:true};
Object.keys(TOWN_JOBS).forEach((name,i)=>{const J=TOWN_JOBS[name];ACT['townWork'+i]={type:'townWork',only:name,ap:J.at,yaw:J.yaw,pose:'window',label:J.label,owner:-1400-i,pub:true};});
const inSpan=(sp,h)=>!!sp&&(sp[0]<sp[1]?(h>=sp[0]&&h<sp[1]):(h>=sp[0]||h<sp[1]));
// at work right now? Weekends are free, except for people with a job on the street (the shop stays open) and visitors (their 'shift' is just time away)
const onShift=n=>(n.visitor||!typhoonNow())&&inSpan(TOWN_JOBS[n.o.name]?[n.o.shift[0]-(hasBike(n.o.name)?TOWN_JOBS[n.o.name].bikeLead:TOWN_JOBS[n.o.name].lead),n.o.shift[1]]:n.o.shift,clock)&&(n.visitor||n.o.job||!isWeekend());
const mates=n=>people.filter(m=>m!==n&&m.home===n.home&&!m.hidden);
function freeAct(n,id){                                                 // find a spot of the right kind that nobody else is using
  const type=id==='work'&&n.o.job?'serve':GOALS[id].type;let best=null,bs=-1e9;   // someone with a job on the street works there instead of leaving
  const J=id==='work'&&TOWN_JOBS[n.o.name];
  if(J){const b=J.bus&&townBusStop(n,J);if(b)return b;for(const k in ACT)if(ACT[k].type==='townWork'&&ACT[k].only===n.o.name)return k;}
  if(type==='exit'){for(const k in ACT)if(ACT[k].only===n.o.name&&ACT[k].type==='exit')return k;}
  if(type==='washcar'){for(const k in ACT)if(ACT[k].only===n.o.name&&ACT[k].type==='washcar')return k;return null;}   // only your own car                      // someone with a car of their own drives; everyone else takes the bus
  const types=id==='dinner'?['snack','tv']:id==='tv'?['tv','stoolSeat','chairSeat']:null;   // TV: the sofa first, then the stool, then the wooden chair                                // family dinner: the table, and the sofa when the table is full
  for(const k in ACT){const A=ACT[k];if(A.lap&&A.who!==n.o.name)continue;if(types?!types.includes(A.type)||A.house!==n.home:A.type!==type)continue;if(A.only||A.decorOff||(A.stool&&A.stool.away)||(A.seatBody&&A.away)||(A.hunt&&k!==huntPick))continue;if(A.kidOnly&&!n.o.kid)continue;   // the school gate is for the children; nobody walks out into the street to sit on a stool you carried off
    if(A.market&&!marketOn)continue;   // the night market stalls only serve when it is open
    if(type==='bedside'&&(!sickWho||A.house!==sickWho.home))continue;
    if(type==='party'){const P=partyHost();if(!P||A.house!==P.home)continue;}                       // only the birthday house has a party on                               // the only bedside worth visiting is the one with someone ill in it
    if(A.house!=null&&A.house!==n.home&&!A.pub&&type!=='serve')continue;                         // other people's houses are off limits
    if(!A.shared){let taken=!!seat&&seat.k===k;                           // you might be sitting there
      for(const m of people){if(m===n||!m.want)continue;const O=ACT[m.want];
        if(O.shared)continue;
        if(m.want===k||(O.owner===A.owner&&(A.solo||O.solo))){taken=true;break;}}   // someone lying on a sofa takes the whole sofa
      if(taken)continue;}
    const dist=type==='patrol'?rnd(0,40):Math.hypot(A.ap[0]-n.pos.x,A.ap[1]-n.pos.z);   // patrol points are picked at random
    const s=(A.pref||0)*100+(n.visitor&&type==='exit'?dist:-dist);        // a bed beats a sofa; otherwise the nearest one. Visitors leave by the far end, so they walk the whole street
    if(s>bs){bs=s;best=k;}}
  return best;
}
// a child still on the way to school when it is nearly eight runs for it, and says so once
function lateKid(n){n.lateNow=false;if(!n.o.kid||!n.goal||n.goal.id!=='work'||n.hidden||isWeekend()||clock<7.75||clock>=9||roomAt(n.pos.x,n.pos.z))return false;n.lateNow=true;
  if(n.lateDay!==day){n.lateDay=day;stats.kidRun=(stats.kidRun||0)+1;speak(n,clock<8?'糟糕，快遲到了！快跑！':'完了完了，已經打鐘了！');}return true;}
function utility(n,id){
  const g=GOALS[id];
  if(n.guard)return id==='booth'?((clock>=22||clock<6)?2:-1):id==='patrol'?1:-1;   // the patrol officer walks his round; at night he keeps watch at the booth                                   // the patrol officer only patrols (and comes after you: see brain)
  if(id==='patrol'||id==='catch'||id==='lift'||id==='hang'||id==='booth'||id==='ferrisPal'||id==='powerCheck'||id==='stoolHunt'||id==='shelter'||id==='umbRet'||id==='fiveCome'||id==='spillHelp'||id==='treeWait'||id==='hideSeek'||id==='seekYou')return -1;   // the booth is the patrol officer's: a neighbour sitting in it left him with nowhere to keep watch (and broke the game)
  if(power.out&&(id==='atm'||id==='atmQ'))return -1;                         // the cash machine is dead in a blackout
  if(id==='work')return onShift(n)?5:-1;
  if(id==='lapSwim'){if(n.o.name!=='佩佩'||!dreamDone('佩佩')||!isWeekend()||typhoonNow()||rainOn||seasonIdx===3||n.sick>0||clock<10||clock>=16||n.lapDay===day||!freeAct(n,id))return -1;return 2.8;}   // learnt to swim: once each weekend day, a few lengths off the beach
  if(id==='kidFeed'||id==='iceVan'||id==='iceWait'||id==='carPeek')return -1;   // only when you hand them the crumbs
  if(id==='chaseBirds'){const c=PIG.spots[PIG.at];if(!n.o.kid||n.sick||n.hidden||rainOn||dark>.4||n.cool[id]>0||n.chaseDay===day||PIG.state!=='ground'||kidGame||seek||hide||n.iceT>0||people.some(m=>m.goal&&m.goal.id==='kidFeed')||Math.hypot(c[0]-n.pos.x,c[1]-n.pos.z)>40||roomAt(n.pos.x,n.pos.z)||!freeAct(n,id))return -1;ACT.chaseBirds.ap=[c[0],c[1]];return 2.6;}   // not while a friend is feeding them
  if(id==='feedBirds'){if(n.o.kid||n.guard||n.visitor||n.sick||n.hidden||rainOn||dark>.4||clock<8||clock>=17.5||n.cool[id]>0||n.birdDay===day||PIG.state!=='ground'||(PIG.npcDay===day&&PIG.npcN>=2)||(n.o.name.charCodeAt(0)+n.o.name.length+day)%3||!freeAct(n,id))return -1;
    const S=PIG.stand[PIG.at],c=PIG.spots[PIG.at];ACT.feedBirds.ap=[S[0],S[1]];ACT.feedBirds.yaw=Math.atan2(c[0]-S[0],c[1]-S[1]);return 1.5;}   // about a third of the grown-ups on any one day
  if(id==='findBear'||id==='snsVisit')return -1;   // only when their bear is lost (see lostBearStep)
  if(id==='kioskLot'){if(!n.o.kid||n.visitor||n.sick||n.hidden||rainOn||clock<14||clock>=19||kioskBears<=0||kioskLotDay===day||n.plushDay===day||n.plushT>0||n.cool[id]>0||Math.hypot(n.pos.x-KIOSK.x,n.pos.z-KIOSK.z)>90||!freeAct(n,id))return -1;return 1.7;}   // bears on the kiosk's prize ledge: a child goes to draw one
  if(id==='claw'){if(n.visitor||n.sick||n.hidden||rainOn||clock<10||clock>=21||n.cool[id]>0||n.clawDay===day||claw.phase!=='idle'||nearClaw()||!(n.o.kid||n.o.playful>.6)||(n.o.name.charCodeAt(0)+day)%2||Math.hypot(n.pos.x-CLAW.x,n.pos.z-CLAW.z)>75||!freeAct(n,id))return -1;return n.o.kid?1.8:1.4;}   // children and playful grown-ups, about half of them on any one day, one go each
  if(id==='shade'){if(seasonIdx!==1||clock<11||clock>=15||rainOn||n.guard||n.sick||n.hidden||n.cool[id]>0||(n.o.name.charCodeAt(0)+day)%2||!freeAct(n,id))return -1;return 1.7;}   // summer, 11 to 3, dry: about half the street goes and cools off under a tree once
  {const W=weeklyNow(n);if(W&&W[4]===id&&!n.hidden&&!(id==='shop'&&!shopOpen())&&!(GOALS[id].outside&&rainOn)&&freeAct(n,id)&&!(n.cool[id]>0))return 2.3;}   // their weekly habit
  if(id==='latesnack'){if(!(clock>=21.5||clock<1)||n.o.kid||n.need.food>.6||rainOn&&!n.brolly||n.cool[id]>0||!freeAct(n,id))return -1;return 1.5+(1-n.need.food);}   // late at night, a bit peckish: down to the kiosk
  if(id==='dinner'){if(clock<18.6||clock>=19.7||n.home<0||n.guard||n.visitor||n.need.food>.9||n.cool[id]>0||n.ateWith===day||!mates(n).some(m=>!m.hidden)||!freeAct(n,id))return -1;return 2.45;}   // seven o'clock: the household eats together
  if(id==='date'){const P=datePair();if(!P||!P.includes(n)||!dateNow()||n.cool[id]>0||!freeAct(n,id))return -1;return 2.7;}   // their evening together: nothing else comes close
  if(id==='atm'){if(n.o.kid||n.guard||n.visitor||n.atmDay===day||clock<7.5||clock>=21.5||rainOn||n.cool[id]>0||bankBusy()||!freeAct(n,id))return -1;return (n.o.name.charCodeAt(0)+n.o.name.length+day)%3===0?1.9:.5;}   // about one grown-up in three needs cash on any given day; one at a time, and not while you are using the machine
  if(id==='atmQ'){if(n.o.kid||n.guard||n.visitor||n.atmDay===day||clock<7.5||clock>=21.5||rainOn||n.cool[id]>0||(n.o.name.charCodeAt(0)+n.o.name.length+day)%3!==0||!(bankBusy()||!freeAct(n,'atm'))||!freeAct(n,id))return -1;return 1.8;}   // the machine is taken (by a neighbour, or by you): wait a step behind
  if(id==='sandplay'){if(!n.o.kid||kidCastleDone()||rainOn||snowCover>.2||dark>.4||clock<(isWeekend()?10:15)||clock>=18||n.cool[id]>0||!freeAct(n,id))return -1;   // a dry afternoon (all day at the weekend): one child builds a castle of their own
    return kidCastle&&kidCastle.d===day?2.3:1.7;}                                       // a half-built one pulls harder: finish it
  if(id==='castle'){if(!n.o.kid||!castleDone()||n.castleSaw===castle.id||clock<8||clock>=19||rainOn||n.cool[id]>0)return -1;   // a finished sandcastle: each child comes down once to see it
    ACT.castle1.ap[0]=castle.x;ACT.castle1.ap[1]=castle.z+.95;ACT.castle2.ap[0]=castle.x+.95;ACT.castle2.ap[1]=castle.z;return freeAct(n,id)?2:-1;}
  if(id==='comb'){if(!n.o.kid||!treBottleOn()||clock<14||clock>=19||rainOn||n.cool[id]>0)return -1;const b=treBottleAt();ACT.comb1.ap[0]=b[0];ACT.comb1.ap[1]=b[1]+.7;   // afternoon, and the bottle is still lying there: a child goes and gets it (not from under your nose)
    if(Math.hypot(pos.x-b[0],pos.z-b[1])<12||!freeAct(n,id))return -1;return 2.1;}
  if(id==='flea'){if(!fleaOn()||n.o.kid||n.cool[id]>0||!freeAct(n,id))return -1;return 1.2+n.o.playful*.5+(1-n.need.fun)*.4;}   // Sunday morning: a browse round the flea market
  if(id==='walkdog'){const dg=pets[0];if(!dg||dg.owner!==n||dg.lost||dg.lead||dg.carry||rainOn||n.cool[id]>0||!freeAct(n,id))return -1;   // morning and evening: out with the dog
    const win=(clock>=7&&clock<8.6)||(clock>=17.5&&clock<20);if(!win||n.walkedDog===day+(clock<12?.1:.2))return -1;return 2.2;}
  if(id==='skate'){if(!n.o.kid||rainOn||snowCover>.2||dark>.4||clock<(isWeekend()?9.5:15.5)||clock>=18.5||n.cool[id]>0||!freeAct(n,id))return -1;return 1.65;}   // a dry afternoon: one of the children takes a skateboard to the park at the west end
  if(id==='bump'){if(!bumpOpen()||rainOn||n.cool[id]>0||!freeAct(n,id))return -1;return (.35+n.o.playful*.75)*(1-n.need.fun*.45)+(n.o.kid?.55:0)+(bump.on?.25:0);}   // bumper cars: the children's favourite, and more fun when you are in there to be bumped
  if(id==='ferris'){if(!ferrisOpen()||rainOn||clock<10||clock>=21||n.cool[id]>0||!freeAct(n,id))return -1;return (.45+n.o.playful*.8)*(1-n.need.fun*.45)+(n.o.kid?.35:0)+(dark>.4?.12:0);}   // a turn on the big wheel; it is prettiest with its lights on
  if(id==='hoop'){if(!marketOn||n.cool[id]>0||!freeAct(n,id))return -1;return (.5+n.o.playful*.9)*(1-n.need.fun*.4)+(n.o.kid?.4:0);}   // the ring toss at the night market
  if(id==='volley'){if(clock<9||clock>18||rainOn||windS>7||seasonIdx===3||n.cool[id]>0||!freeAct(n,id))return -1;   // a game on the beach: better with company
    const on=people.filter(m=>m!==n&&m.goal&&m.goal.id==='volley').length;return (.6+n.o.playful*.8)*(1-n.need.fit*.5)+(on?.5:0)+(isWeekend()?.2:0);}
  if(id==='listen'){if(typeof buskOn==='undefined'||!buskOn||rainOn||n.cool[id]>0||!freeAct(n,id))return -1;   // the guitarist is playing in the park: a crowd draws a crowd
    const crowd=people.filter(m=>m!==n&&m.goal&&m.goal.id==='listen').length;return (.85+n.o.playful*.7)*(1-n.need.fun*.45)+Math.min(.6,crowd*.2);}
  if(id==='drive'){if(!isWeekend()||clock<10||clock>=16.5||rainOn||typhoonNow()||n.o.kid||n.visitor||n.droveDay===day||n.cool[id]>0)return -1;
    if(!Object.values(ACT).some(A=>A.only===n.o.name&&A.car))return -1;return 1.25+n.o.playful*.4+(1-n.need.fun)*.5;}
  if(id==='party'){const P=partyHost();if(!P||!partyGuest(n,P)||n.cool[id]>0||!freeAct(n,id))return -1;return 2.6;}   // a friend's birthday party tonight: almost nothing beats it
  if(id==='parcel'){const H=houses[n.home],P=H&&H.parcel;if(!P||P.mine||!P.ready||n.o.kid||n.hidden||n.visitor||n.guard||n.lie||!(n.goal&&n.goal.id==='parcel')&&!inHouse(n,H))return -1;   // the doorbell went: one grown-up who is in goes to the door for the parcel
    if(people.some(m=>m!==n&&m.home===n.home&&m.goal&&m.goal.id==='parcel'))return -1;return 2.6;}
  if(id==='washline'){const H=houses[n.home];if(!H||!H.wash||!H.wash.need||n.o.kid||n.hidden||n.visitor||n.guard||n.lie)return -1;   // the washing needs taking in (or putting out): one grown-up from the house goes
    if(people.some(m=>m!==n&&m.home===n.home&&m.goal&&m.goal.id==='washline'))return -1;return 2.65;}
  if(n.o.kid&&id!=='sleep'){                                               // children: no errands, and nowhere far from home unless a grown-up from their own house is going
    if(id==='trash'||id==='shop'||id==='fish'||id==='visit'||id==='read'||id==='plant'||id==='guest'||id==='cook')return -1;
    if(id==='swim'||id==='eatout'||id==='picnic'||id==='watch'||id==='flowers'||id==='bench'||id==='stroll'){const w=mates(n).some(m=>!m.o.kid&&m.goal&&m.goal.id===id&&!m.lie);
      if(!w)return -1;if(n.cool[id]>0||!freeAct(n,id)||rainOn)return -1;return 2.2;}}                                                // …then they want to come too

  if(id==='visit'){if(!sickWho||n===sickWho||(sickWho.goal&&sickWho.goal.id==='clinic')||n.visitor||n.o.job||n.sawSick===day||sickVisits>=3||clock<9||clock>20.5||n.cool[id]>0||!freeAct(n,id))return -1;return 1.2+(n.o.w&&n.o.w.care||1)*.25;}   // a neighbour is ill: the caring ones look in on them, once each, three visitors at most
  if(id==='guest'){const r=myRoom();                           // friends drop in, but only while you are at home, in the daytime
    if(myBdayParty()&&homeOwned&&r&&r.house.lot.forSale&&n.like>=2&&!n.guard&&!n.o.kid&&!(n.goal&&n.goal.id==='work')&&freeAct(n,id))return 2.65;   // your birthday evening: friends come round
    if(!homeOwned||n.like<3||n.guard||n.o.job||clock<10||clock>20.5||!r||!r.house.lot.forSale||!freeAct(n,id)||n.cool[id]>0)return -1;return 1.3+n.like*.1+cozy()*.06;}   // a cosier home gets more visits
  if(id==='eatout'&&marketOn&&!rainOn&&n.need.food<.8&&!n.cool[id]&&freeAct(n,id))return 1.6+Math.random()*.4;   // market night: most people fancy a bite out
  if(id==='washcar'){if(!isWeekend()||clock<8.5||clock>=10.5||rainOn||typhoonNow()||n.o.kid||n.visitor||n.washDay===day||n.cool[id]>0||!freeAct(n,id))return -1;const P=parked.find(q=>q.m.owner===n.o.name);if(!P||P.away||P.back!=null)return -1;return 1.6;}   // a weekend morning: wash the car before taking it out
  if(id==='rinseQ'){if(n.sandy!==day||n.cool[id]>0||(freeAct(n,'rinse')&&!(SHOWER&&SHOWER.me>0))||!freeAct(n,id))return -1;return 2.5;}   // someone (maybe you) is under the shower: wait beside it   // someone is already under the shower: wait beside it for your turn
  if(id==='rinseQ2'){if(n.sandy!==day||n.cool[id]>0||freeAct(n,'rinseQ')||!freeAct(n,id))return -1;return 2.4;}   // the first waiting place is taken too: stand behind that person
  if(id==='rinse'){if(n.sandy!==day||n.cool[id]>0||SHOWER&&SHOWER.me>0||!freeAct(n,id))return -1;return 2.6;}   // just out of the sea: rinse the sand off at the beach shower before anything else
  if(id==='swim'){if(seasonIdx!==1||rainOn||dark>.25||clock<10||clock>17.5||windS>6.5||n.sick>0||n.cool[id]>0||!freeAct(n,id))return -1;return (.75+n.o.playful*.9)*(1-n.need.fun*.5);}   // a fine summer's day: the playful ones go and splash about in the sea
  if(id==='kite'){if(windS<4||rainOn||dark>.5||n.cool[id]>0||!freeAct(n,id))return -1;return (.9+n.o.playful*.9)*(1-n.need.fun*.5);}   // a breezy day: the playful ones fancy flying a kite
  if(id==='picnic'){if(!isWeekend()||clock<10.5||clock>15.5||rainOn||windS>7||n.cool[id]>0||!freeAct(n,id))return -1;   // a weekend lunchtime outing; more tempting when someone from home is already going
    return .9+(1-n.need.food)*.6+(people.some(m=>m!==n&&m.goal&&m.goal.id==='picnic'&&rel(n,m)>=1.5)?1.2:0)-(people.some(m=>m!==n&&m.goal&&m.goal.id==='picnic'&&rel(n,m)<=-1)?.5:0);}   // friends draw you along; someone you cannot stand puts you off
  if(id==='trash'){if(!trashCall||n.hidden||n.visitor||n.guard||n.cool[id]>0||!freeAct(n,id))return -1;return n.goal&&n.goal.id==='sleep'?-1:2.7;}   // the rubbish truck is coming: whoever is home takes a bag out
  if(id==='ball'&&houses[n.home]&&houses[n.home].basket&&houses[n.home].basket.inTrunk)return -1;   // the family ball is shut in your car's boot
  if(id==='watch'&&(!fwOn||rainOn))return -1;
  if(id==='flowers'&&(!stats.done.garden||dark>.6))return -1;
  if(id==='roofball'){const R=SCHOOL_ROOF;if(!R||n.o.kid||n.guard||n.visitor||R.fetchDay===day||R.askDay==null||R.askDay>=day||clock<15.5||clock>=18||rainOn||windS>8||!R.lost.some(b=>b.roofLost&&!b.held&&!b.npcDrop)||n.cool[id]>0||!freeAct(n,id))return -1;return 2.4;}   // the children asked you on an earlier day and the ball is still up there
  if(id==='roofview'&&(n.o.kid||n.guard||n.roofDay===day||clock<7||clock>=21.5||windS>8||n.need.energy<.3))return -1;   // grown-ups only, once a day, not in the small hours, not in a gale, not when worn out
  if(id==='mural'&&dark>.55)return -1;
  if(id==='sunsetpic'){if(!n.hasPhone||n.o.kid||n.guard||rainOn||n.sunPicDay===day||!(sunDir.y>-.01&&sunDir.y<.14&&clock>15))return -1;return 1.6;}   // only while the sun is low in the sky; once a day   // the painting on the alley wall: nothing to see once it is dark
  if(n.cool[id]>0||!freeAct(n,id))return -1;
  if(id==='roofview'&&fwOn)return 2.65;                                     // fireworks tonight: the best seat in town is the apartment roof, for the first two grown-ups who think of it
  const nd=n.need[g.need];let u=(1-nd)*(n.o.w[g.need]||1);
  if(g.need==='food')u=nd<.3?1.6-nd:(1-nd)*.8;                            // hunger gets loud when it is bad
  if(id==='sleep'){if(nd>(inSpan(n.o.bed,clock)?.55:.2))return -1;u=(1-nd)*1.2+(nd<.2?1.5:0);}
  else if(n.need.energy<.25)u*=(id==='dance'||id==='ball'||id==='stretch')?.2:.7;   // too tired for sport
  if(g.outside){if(rainOn)return -1;if(id==='watch')return fwOn?2.4+Math.random()*.3:-1;u*=dark>.6?.2:isWeekend()?1.25:.85;}   // fireworks tonight: nearly everyone wants to go and look       // more people are out and about at the weekend
  if(id==='flowers'&&(n.o.w.calm||1)>=1.2)u+=.18;                                               // the new flower beds are the talk of the street
  if(id==='shop'&&!shopOpen())return -1;
  if(id==='shop'&&quest&&quest.type==='clerk')u+=.9;if(id==='shop'&&shopPromoDay===day)u+=.7;if(id==='fish'&&derbyOn())u+=derbyRivals().some(q=>q.n===n)?2.2:.9;   // contest morning: the three who entered really go and fish; everyone else is a bit keener too
                       // you are behind the till: the street hears the shop has a new face, and drops in                                  // nobody behind the counter: closed                                        // few people go out after dark
  if((id==='tv'||id==='dance')&&mates(n).some(m=>m.goal&&m.goal.id===id))u+=.15;   // more fun together
  if(id==='swing'){if(dark>.5)return -1;if(!n.o.kid)u*=n.o.playful>.75?.75:.25;}                          // mostly for the children; a playful grown-up has a go now and then
  if(n.o.kid&&(id==='ball'||id==='hoops'||id==='kite'||id==='dance'||id==='swing'))u+=.45;                            // what children would rather be doing
  return u+rnd(0,.08);
}
function setGoal(n,id){let w=freeAct(n,id);
  if(!w){id=n.visitor?'work':n.guard?'patrol':'window';w=freeAct(n,id)||Object.keys(ACT).find(k=>ACT[k].type===GOALS[id].type&&(ACT[k].house==null||ACT[k].house===n.home));}   // nowhere to do it: fall back to something that always exists
  if(!w||!ACT[w]){stats.noSpot=(stats.noSpot||0)+1;stats.noSpotWho=n.o.name+':'+id+':home'+n.home;   // safety net: nowhere at all to do it (seen once in a random-play run). Stay where they were, or take any spot at home, rather than break the game
    w=n.want&&ACT[n.want]?n.want:n.act&&ACT[n.act]?n.act:Object.keys(ACT).find(k=>ACT[k].house===n.home&&!ACT[k].decorOff)||Object.keys(ACT).find(k=>ACT[k].shared&&ACT[k].house==null);}
  n.goal={id,elapsed:0,kicks:0};n.want=w;}
function choose(n){
  if(n.resume){const r=n.resume;n.resume=null;                          // go back to what you were doing before
    const w=utility(n,r.id)>0&&freeAct(n,r.id);if(w){n.goal=r;n.want=w;return;}}      // only if its spot is still free (it may have been taken meanwhile)
  if(n.headHome){n.headHome=false;let h=null,hu=-1;for(const id in GOALS){if(id==='work')continue;const w=freeAct(n,id);if(!w||ACT[w].house!==n.home)continue;const u=utility(n,id);if(u>hu){hu=u;h=id;}}   // the shift at the shop is over: home first
    setGoal(n,h||'tv');n.goal.home=true;return;}
  let best='window',bu=-1;for(const id in GOALS){const u=utility(n,id);if(u>bu){bu=u;best=id;}}
  if(bu<0){best=n.visitor?'work':freeAct(n,'window')?'window':'stretch';}
  setGoal(n,best);
  if(n.goal&&n.goal.id==='shade'){stats.npcShade=(stats.npcShade||0)+1;n.cool.shade=3;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<20)react(n,'好熱喔……到樹下躲一下太陽。',2,null);}   // once per noon (the cool-down outlasts the hot hours)
  const W=weeklyNow(n);if(W&&W[4]===best&&n.weekSaid!==day){n.weekSaid=day;stats.weekSeen=(stats.weekSeen||0)+(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<15?1:0);react(n,W[5],1.8,'wave');}   // off to their weekly thing, and glad of it
}
// --- everyone's week: a few people keep a fixed habit on one day of the week (Wednesday evening hoops, Saturday morning fishing...).
//     In that window it beats almost anything they would otherwise choose, unless rain spoils an outdoor plan ---
const WEEKLY=[['阿傑',3,18,20,'hoops','星期三晚上是我固定打球的時間！'],['老陳',6,7,10,'fish','星期六早上，當然是去釣魚。'],['秀蘭',0,9,11,'bench','星期天早上去公園坐坐，看大家運動。'],
  ['大衛',2,19,20.5,'stroll','每個星期二晚上我都要散步一大圈。'],['莉莉',5,17.5,19.5,'eatout','星期五下班，去小吃攤犒賞自己！'],['小美',4,19,21,'dance','星期四是我的跳舞之夜！'],
  ['春嬌',1,10,12,'shop','星期一上午，去商店逛逛。'],['志明',6,15,17,'ball','星期六下午固定踢球！'],['阿寬',0,16,18,'fish','星期天下午去海邊釣魚，最放鬆了。'],['怡君',3,10,12,'read','星期三上午是我的看書時間。']];
const DAYNAME='日一二三四五六';
const OUTINGS=[['bench','去公園坐坐'],['eatout','去小吃攤吃東西'],['hoops','去公園投籃'],['fish','去海邊釣魚'],['stroll','去散步'],['swing','去盪鞦韆',()=>true],['kite','去沙灘放風箏',()=>windS>=4]].sort(()=>Math.random()-.5);
function weeklyNow(n){const d=day%7;for(const W of WEEKLY)if(W[0]===n.o.name&&W[1]===d&&clock>=W[2]&&clock<W[3])return W;return gameW(n);}   // the Saturday match counts as a weekly habit
function weeklyToday(){const d=day%7;return WEEKLY.filter(W=>W[1]===d&&people.some(n=>n.o.name===W[0]));}

function endGoal(n,ok){if(n.visitor&&n.goal.id==='work'){n.stay=rnd(1,2.2);for(const k in n.need)n.need[k]=rnd(.25,.6);n.need.energy=1;}   // a visitor arriving: fresh, with things they feel like doing
  const was=n.goal.id;if(ok&&SNS_NPC[was]){snsNpcPost(n,was,n.snsPostNext===was);n.snsPostNext=null;}if(was==='shop'&&ok)shopSold(n);if(was==='atm'&&ok)atmDone(n);if(was==='comb'&&ok)treKidTake(n);if(was==='castle'&&ok)castleKid(n);if(was==='swim'&&ok)n.sandy=day;if(was==='lapSwim'){n.lapDay=day;n.sandy=day;}if(was==='rinse')n.sandy=-1;   // clean before choosing what next, or they would join the queue again
  if(ok){n.mood=Math.min(1,n.mood+.08);n.cool[n.goal.id]=was==='flowers'?12:was==='trash'?8:was==='shade'?4:.6;}n.goal=null;choose(n);
  if(was==='washcar'){n.washDay=day;const P=parked.find(q=>q.m.owner===n.o.name);if(P){P.clean=1;if(ok&&n.washHelp!==day&&Math.hypot(P.m.x-pos.x,P.m.z-pos.z)<40)sparkle(P.c.g.position.x,P.c.g.position.z,P.c.g.rotation.y);}}
  if(was==='rinse'){n.sandy=-1;if(ok)react(n,n.o.kid?'好涼喔！沙子都沖掉了～':'沖乾淨了，好舒服。',1.6,null);}
  if(ok&&was==='picnic')react(n,'吃飽了，在外面吃東西特別香。',1.8,null);
  if(was==='dinner')n.ateWith=day;
  if(was==='walkdog'){n.walkedDog=day+(clock<12?.1:.2);n.cool.walkdog=1;}
  if(ok&&was==='listen'&&typeof busker!=='undefined'&&buskOn){busker.thanks=2.5;busker.tips=(busker.tips||0)+1;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<12)tone(1318,.08,.08,'triangle');react(n,'（丟了一個銅板到吉他盒裡）',1.4,'bend');}   // a coin in the guitar case on the way out
  if(ok&&was==='eatout'&&stallOwned&&ACT[n.act]&&!ACT[n.act].market&&!ACT[n.act].cafe){stallEarn(8);stallSold++;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<12)say(n.o.name+'在你的攤子吃完了，錢箱 +$8。',true);}   // a neighbour ate at your stall
  else if(ok&&was==='kite')react(n,'風箏飛得好高，真過癮！',1.8,null);
  else if(ok&&was==='guest'){const c=cozy(),own=Object.keys(DECOR_NAME).filter(k=>decorOwn[k]),fav=own[Math.floor(Math.random()*own.length)];n.like=Math.min(5,n.like+(c>=4?.5:.3));n.mood=Math.min(1,n.mood+c*.04);n.decorSaid=false;   // a cosy visit cheers them up
    react(n,c>=4?'你家好溫馨，我都不想走了！最喜歡那個'+DECOR_NAME[fav]+'。':own.length>=2?'你家佈置得好漂亮！我最喜歡那個'+DECOR_NAME[fav]+'。':own.length?'你家越來越有樣子了！':'謝謝招待！你家還有點空，可以去商店買些擺設。',2.6,'wave');}
  else if(ok&&was==='fish')react(n,Math.random()<.7?'釣到一條魚了！':'今天魚都不咬…',1.8,null);else if(ok&&was==='hoops')react(n,'呼，投得真過癮。',1.5,null);}
// --- catching a cold: now and then someone wakes up ill and spends the day in bed. You can take them hot soup from the snack stall. ---
let sickWho=null,sickTold=true,sickVisits=0;
function sickRoll(force){if(sickWho)return null;if(!force&&Math.random()>.4)return null;
  const c=people.filter(n=>n.home>=0&&!n.guard&&!n.visitor&&!n.o.job&&n.lie&&n.goal.id==='sleep'&&n!==buddy&&!(quest&&(quest.from===n||quest.to===n||quest.who===n)));
  if(!c.length)return null;const n=c[Math.floor(Math.random()*c.length)];n.sick=rnd(14,20);sickWho=n;sickTold=false;sickVisits=0;return n;}
function sickStep(){if(sickWho&&!sickTold&&clock>=8&&clock<21){sickTold=true;say('📢 聽說'+sickWho.o.name+'感冒了，今天請假，在 '+houses[sickWho.home].no+' 號家裡躺著休息。公園的小吃攤有賣熱湯（$15），可以買去探望對方。');}}
// --- tidying up: someone walking past a cone, bin or box that has been knocked over stops and stands it up again ---
const tidyUp=new THREE.Vector3();let tidied=0;
function tidyStep(){for(const b of bodies){if(!b.prop||b.held||b.fixing||Math.hypot(b.v.x,b.v.z)>.15||b.p.y>b.r+.1)continue;const rb=roomAt(b.p.x,b.p.z);if(rb&&b.kind!=='stool'&&b.kind!=='chair')continue;   // indoors only the stool and the chair: someone in the same room sets it back on its legs
    if(tidyUp.set(0,1,0).applyQuaternion(b.mesh.quaternion).y>.8)continue;                                     // already standing
    for(const n of people){if(n.hidden||n.lie||n.react||n.sick>0||roomAt(n.pos.x,n.pos.z)!==rb||Math.hypot(n.pos.x-b.p.x,n.pos.z-b.p.z)>(rb?3.2:2.3))continue;
      b.fixing=true;react(n,n.guard?'誰把'+b.name+'弄倒的？我來扶好。':n.o.patience<.5?'誰把'+b.name+'弄倒了啦！':'咦，'+b.name+'倒了，我扶起來。',1.7,'bend',()=>{b.fixing=false;if(b.held)return;b.mesh.quaternion.setFromAxisAngle(up3,rnd(0,6.28));b.v.set(0,0,0);b.w=0;tidied++;});n.react.at={pos:b.p};break;}}litterNpc();}
// someone who cares about the street picks up a bit of litter they walk right past (not every time: you still get your share)
function litterNpc(){for(const s of LITTER){if(!s.on||s.taking)continue;const x=s.m.position.x,z=s.m.position.z;
    for(const n of people){if(n.hidden||n.lie||n.react||n.sick>0||n.phase!=='go'||(n.o.w.care||1)<1.1||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-x,n.pos.z-z)>1.6)continue;
      if(Math.random()>.5){s.taking=true;setTimeout(()=>{s.taking=false;},20000);break;}                                   // walked past without noticing; give it a while before anyone looks again
      s.taking=true;react(n,'地上有垃圾，我撿起來。',1.7,'bend',()=>{s.taking=false;if(s.on){s.on=false;s.m.visible=false;s.t=rnd(60,150);}});n.react.at={pos:s.m.position};break;}}}
// steam rises from the pan in a kitchen while someone is cooking there (little pale puffs that shrink as they go up; a see-through cloud does not show against the walls)
function steamStep(t){for(const k in ACT){const A=ACT[k];if(!A.puffs)continue;const on=performance.now()<(A.cookUntil||0)||people.some(n=>n.act===k&&n.phase==='at'&&!n.hidden);
    A.puffs.forEach((m,i)=>{m.visible=on;if(!on)return;const u=(t*.55+i/4)%1;m.position.set(-.3+Math.sin(t*1.3+i*2)*.03*u,1.06+u*.55,.07+Math.cos(t*1.1+i)*.04*u);m.scale.setScalar((1-u)*.9+.1);});}}
// --- the swings: a seat swings while someone is on it, and slows to a stop when they get off ---
const swDir=new THREE.Vector3(),swQ=new THREE.Quaternion();
function swingStep(dt,t){for(const k in ACT){const A=ACT[k];if(!A.pv)continue;
    if(!A.an0){A.an0=A.an.slice();A.pv.getWorldQuaternion(swQ);swDir.set(0,0,1).applyQuaternion(swQ);A.dx=swDir.x;A.dz=swDir.z;A.amp=0;A.ph=A.ph||0;}
    const on=(seat&&seat.k===k)||people.some(n=>n.act===k&&n.phase==='at'&&!n.hidden);const mine=seat&&seat.k===k,pu=mine?(A.push||0):0;if(!mine)A.push=0;A.amp+=((on?(pu>0?1.02:pu<0?.12:.55):0)-A.amp)*(1-Math.exp(-dt*(pu>0?.45:pu<0?1.4:on?1.1:.35)));   // you can pump it higher (W) or drag your feet (S)
    A.ph+=dt*2.25;const th=A.amp*Math.sin(A.ph),off=-Math.sin(th)*A.L,up=(1-Math.cos(th))*A.L;A.pv.rotation.x=th;
    A.an[0]=A.an0[0]+A.dx*off;A.an[2]=A.an0[2]+A.dz*off;A.an[1]=A.an0[1]+up;}}
function brain(n,dt){
  const dh=dt*SPEEDS[speedIdx][0],g=n.goal,G=GOALS[g.id],atWork=(g.id==='work'&&(n.hidden||TOWN_JOBS[n.o.name]&&n.phase==='at'))||n.lie;   // needs run down slower at work and asleep
  for(const k in DECAY)n.need[k]=Math.max(0,n.need[k]-DECAY[k]*dh*(atWork&&k!=='energy'?.35:n.o.kid&&atWork&&!n.lie?.3:1));   // school is not as tiring as a job: children come home with energy left to play
  for(const k in n.cool)n.cool[k]-=dh;
  n.mood+=(.75-n.mood)*dt*.01;
  if(!ACT[n.want]){setGoal(n,g.id);return;}
  const doing=n.act===n.want&&!!ACT[n.act]&&(n.phase==='at'||(ACT[n.act].chase&&n.phase==='go'))&&!(n.climbH>0&&!n.onRoof);   // still on the ladder: the time up top has not started yet
  if(doing&&G.need){g.elapsed+=dh;n.need[G.need]=Math.min(1,n.need[G.need]+G.gain*dh);
    if(G.also)n.need[G.also]=Math.min(1,n.need[G.also]+G.gain*.5*dh);}
  if(n.react)return;                                                    // finish reacting before deciding anything
  if(n.rw&&n.onRoof)return;                                             // up on the school roof fetching the children's balls: finish that first
  if(n.sick>0){n.sick-=dh;n.need.energy=Math.min(n.need.energy,.6);                                        // down with a cold: stays in bed all day, work or no work
    if(n.sick<=0){n.sick=0;if(sickWho===n)sickWho=null;n.need.energy=.92;react(n,'睡了一大覺，感冒好多了！',2.2,null);return;}
    if(g.id==='clinic'){if(g.elapsed<G.dur)return;n.sick=Math.max(.5,n.sick*.5);n.docSay=true;stats.clinicVisit=(stats.clinicVisit||0)+1;n.resume=null;endGoal(n,true);return;}   // the doctor gives them medicine: the cold lasts half as long from here
    if(n.docDay!==day&&clinicOpen()&&!n.inClinic&&!n.hidden){n.docDay=day;n.resume=null;setGoal(n,'clinic');if(n.goal&&n.goal.id==='clinic'){stats.clinicGo=(stats.clinicGo||0)+1;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25)react(n,'哈啾！……我還是去診所給醫生看一下好了。',2.4,null);}return;}   // once a day, while the clinic is open
    if(n.docSay&&!n.hidden&&n.phase==='go'){n.docSay=false;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25)react(n,'看過醫生了，拿了藥。回家睡一覺就會好。',2.4,null);}
    if(g.id!=='sleep'){n.resume=null;setGoal(n,'sleep');}return;}
  if(quest&&quest.type==='ride'&&quest.from===n&&!quest.in&&!(quest.phone&&!quest.near)){if(g.id!=='lift'){n.resume=null;setGoal(n,'lift');}return;}   // asked you for a lift: walk to your car and wait (a friend who phoned you stays at the bus stop until your car is close)
  if(g.id==='lift'){endGoal(n,false);return;}
  if(g.id==='hang'){if(buddy!==n)endGoal(n,false);return;}
  if(g.id==='ferrisPal'){if(ferris.pal!==n)endGoal(n,false);return;}
  if((g.id==='atm'||g.id==='atmQ')&&power.out){n.resume=null;endGoal(n,false);if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<20)react(n,'咦，提款機沒電了……算了，明天再領。',2,null);return;}
  if(g.id==='stoolHunt'){const A=ACT[n.want],b=A&&A.hunt;   // gone out to find the family stool: done when they pick it up (stoolFetch hands them a new goal); give up if it came home, someone else has it, or it is not where they went
    if(!b||!b.away||b.held||g.elapsed>2||Math.hypot(b.p.x-n.pos.x,b.p.z-n.pos.z)>45){b&&(b.huntAt=performance.now());endGoal(n,false);return;}
    g.rp=(g.rp||0)-dt;const end=n.path.length?n.path[n.path.length-1]:[n.pos.x,n.pos.z];   // the stool was kicked somewhere else on the way: head for where it is now
    if(g.rp<=0&&n.phase!=='exit'&&Math.hypot(end[0]-A.ap[0],end[1]-A.ap[1])>1.5&&Math.hypot(b.p.x-n.pos.x,b.p.z-n.pos.z)>2.6){g.rp=1;const P=findPath(n.pos.x,n.pos.z,A.ap[0],A.ap[1]);if(P&&P.length){n.path=P;n.phase='go';g.moved=(g.moved||0)+1;}}
    return;}
  if(g.id==='powerCheck'){if(!power.out||power.checker!==n){if(power.checker===n)power.checker=null;endGoal(n,!power.out);return;}   // the lights came back (perhaps you fixed it) before they were done
    if(doing&&!g.told){g.told=true;react(n,'嗯……裡面有一排開關跳掉了。'+(n.o.patience<.5?'我不敢亂碰。':'我不太會修這個。'),2.4,null);return;}
    if(doing&&g.elapsed>=G.dur){power.checker=null;power.called=n.o.name;power.left=Math.min(power.left,1);stats.powerCalled=(stats.powerCalled||0)+1;endGoal(n,true);
      react(n,'我打電話給電力公司了，他們說大概一個小時會來修。',2.6,null);if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25)say('💡 '+n.o.name+'打電話給電力公司了：大約一個遊戲小時後電會來。等不及的話，你也可以自己修電箱。');}
    return;}       // in the cabin beside you
  if(g.id==='ferris'&&doing&&ferris.w>.05)return;                         // up on the big wheel: work, rain and the rubbish truck all wait until the turn is done (nobody steps out in mid-air)                // out for a walk with you: stays with it until the walk is over
  if(n.guard){for(const k in n.need)n.need[k]=.8;n.cool.patrol=0;           // never tired, never bored
    if(heat>0&&g.id!=='catch'){setGoal(n,'catch');return;}if(heat===0&&g.id==='catch'){endGoal(n,false);return;}if(g.id==='catch')return;}
  if(n.visitor&&g.id!=='work'){n.stay-=dh;                                // visitors go home after a while, or when night falls, or when it rains
    if(n.stay<=0||dark>.75||rainOn){n.o.shift=[(clock+23.9)%24,(clock+rnd(.8,2.5)+dark*6)%24];n.resume=null;setGoal(n,'work');return;}}
  if(g.id!=='work'&&onShift(n)&&!(n.carryStool&&n.carryStool.carry===n)){n.resume=null;setGoal(n,'work');return;}     // work cuts in on anything (except carrying the stool home: that gets finished first)
  if(g.id!=='sleep'&&g.id!=='work'&&n.need.energy<.06&&utility(n,'sleep')>0){setGoal(n,'sleep');return;}   // so does being worn out
  if(trashCall&&!n.hidden&&g.id!=='trash'&&g.id!=='work'&&g.id!=='sleep'&&n.home>=0&&utility(n,'trash')>0){n.resume=g;setGoal(n,'trash');react(n,n.o.patience<.5?'垃圾車來了！快快快！':'啊，垃圾車來了。',1.4,null);return;}   // the rubbish truck's tune: drop what you are doing, take the bag out, then come back to it
  if(g.id==='trash'&&!trashCall){endGoal(n,false);return;}
  if(g.id==='parcel'&&!(houses[n.home].parcel&&houses[n.home].parcel.ready)){endGoal(n,false);return;}   // it has gone already (you are looking after it, perhaps)
  if(g.id!=='parcel'&&g.id!=='washline'&&g.id!=='work'&&g.id!=='sleep'&&g.id!=='trash'&&n.home>=0&&houses[n.home].parcel&&houses[n.home].parcel.ready&&utility(n,'parcel')>0){n.resume=g;setGoal(n,'parcel');react(n,n.o.playful>.5?'叮咚？是我的包裹嗎！':'有人按門鈴，我去看看。',1.4,null);return;}
  if(g.id==='washline'&&!(houses[n.home].wash&&houses[n.home].wash.need)){endGoal(n,false);return;}   // someone else (maybe you) already did it
  if(g.id!=='washline'&&g.id!=='work'&&g.id!=='sleep'&&g.id!=='trash'&&n.home>=0&&houses[n.home].wash&&houses[n.home].wash.need==='in'&&utility(n,'washline')>0){n.resume=g;setGoal(n,'washline');react(n,n.o.patience<.5?'啊！下雨了！衣服還在外面！':'糟糕，下雨了，我去收衣服。',1.4,null);return;}   // rain: drop what you are doing, run for the washing, then go back to it
  if(g.id==='visit'&&!sickWho){endGoal(n,false);return;}
  if(g.id==='visit'&&sickWho.goal&&sickWho.goal.id==='clinic'){endGoal(n,false);if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<20)react(n,'聽說'+sickWho.o.name+'去診所看醫生了，我晚一點再去探望。',2.4,null);return;}   // the patient is out at the clinic: come back later instead of finding nobody home                  // they got better before you arrived                // missed it: the truck has gone
  if(g.id==='atmQ'&&doing&&!bankBusy()&&freeAct(n,'atm')){n.cool.atmQ=.6;n.resume=null;setGoal(n,'atm');return;}   // the machine is free: step up to it
  if(g.id==='washline'&&g.elapsed>=G.dur){washlineDone(n);endGoal(n,true);return;}
  if(g.id==='parcel'&&g.elapsed>=G.dur){parcelTaken(n);endGoal(n,true);return;}
  if(g.id==='seekYou'){if(!(hide&&hide.n===n)&&!(kidGame&&kidGame.a===n))endGoal(n,true);return;}                       // hideStep runs this one
  if(g.id==='hideSeek'){if(!(seek&&seek.n===n)&&!(kidGame&&kidGame.b===n))endGoal(n,true);return;}                     // the game itself is seekStep's job
  if(g.id==='chaseBirds'){if(PIG.state!=='ground'||dark>.6){const did=PIG.state==='fly'&&PIG.who===n;n.chaseDay=day;n.cool.chaseBirds=2;endGoal(n,true);if(did){stats.kidChase=(stats.kidChase||0)+1;react(n,'哈哈哈！全部飛起來了！',2.4,'wave');}return;}}
  if(g.id==='feedBirds'){const c=PIG.spots[PIG.at],A=ACT.feedBirds;                         // the pigeons have gone (or it is their bedtime): nothing to feed
    if(PIG.state!=='ground'||dark>.6||Math.hypot(A.ap[0]-c[0],A.ap[1]-c[1])>3.5){n.cool.feedBirds=1;n.birdDay=day;endGoal(n,false);react(n,PIG.why==='kid'&&PIG.who&&PIG.state==='fly'?'唉呀，'+PIG.who.o.name+'，別嚇牠們啦！':'咦，鴿子都飛走了。下次再來吧。',2.2,null);return;}
    if(doing){if(n.birdDay!==day){n.birdDay=day;if(PIG.npcDay!==day){PIG.npcDay=day;PIG.npcN=0;}PIG.npcN++;}if(!PIG.feed&&pigeons[0].g.visible){pigeonFeedAt(n.pos.x+(c[0]-n.pos.x)*.6,n.pos.z+(c[1]-n.pos.z)*.6,9);stats.npcFedBirds=(stats.npcFedBirds||0)+1;speak(n,stats.npcFedBirds%2?'來，吃吧吃吧。':'咕咕咕，慢慢吃。');}}}
  if(g.id==='iceWait'){if(!(quest&&quest.type==='iceRun'&&quest.from===n)){endGoal(n,false);return;}             // waiting where the driver said for the cone you are carrying over
    g.elapsed=0;if(doing){const d=Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z);ACT.iceWait.yaw=Math.atan2(pos.x-n.pos.x,pos.z-n.pos.z);
      if(!g.saw&&d<7&&myIceT>0){g.saw=1;stats.iceWaitWave=(stats.iceWaitWave||0)+1;react(n,n.o.kid?'這裡這裡！是我的冰淇淋！':'這裡！我在這裡！',2.5,'wave');}}}
  if(g.id==='snsVisit'){g.elapsed=0;if(doing){g.look=(g.look||0)+dt;if(!g.wow){g.wow=1;snsArrive(n);}if(g.look>9){n.cool.snsVisit=6;endGoal(n,true);snsThen(n);}}else{g.walk=(g.walk||0)+dt;if(g.walk>150)endGoal(n,false);}}   // walked over to see what was in your photo; gives up if the walk takes too long
  if(g.id==='findBear'){if(!lostBear||lostBear.n!==n){const you=lostBearHeld&&lostBearHeld.n===n;endGoal(n,false);if(you)react(n,'咦……不在這裡。是不是被誰撿走了？',2.8,null);return;}   // it was picked up (by them, it is in their arms; by you, they wonder where it went)
    g.elapsed=0;if(doing){g.look=(g.look||0)+dt;if(g.look>12){n.cool.findBear=9;endGoal(n,false);}}}
  if(g.id==='kioskLot'){if(kioskBears<=0||kioskLotDay===day){n.cool.kioskLot=4;endGoal(n,false);if(doing||Math.hypot(n.pos.x-KIOSK.x,n.pos.z-KIOSK.z)<12)react(n,'咦，小熊被抽走了……下次再來。',2.4,null);return;}   // someone else won it first
    if(doing){kioskLotDraw(n);endGoal(n,true);return;}}
  if(g.id==='claw'){const c=claw;                                                      // a go on the claw machine
    if(doing){const D=c.npcDone&&c.npcDone.n===n?c.npcDone:null;
      if(D){c.npcDone=null;n.clawDay=day;n.cool.claw=3;const near=Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<9;
        if(D.res==='win'){n.mood=Math.min(1,n.mood+.2);stats.npcClawWin=(stats.npcClawWin||0)+1;endGoal(n,true);react(n,n.o.kid?'耶！夾到了！我夾到了！':'喔喔！夾到了！今天手氣不錯。',2.8,'wave');}
        else{n.mood=Math.max(0,n.mood-.04);n.clawLostDay=day;stats.npcClawMiss=(stats.npcClawMiss||0)+1;endGoal(n,true);react(n,D.res==='near'?(n.o.kid?'啊～差一點點！滑掉了啦！':'唉呀，差一點！滑掉了。'):(n.o.kid?'沒夾到……':'沒夾到。這台機器很難耶。'),2.8,null);
          if(near&&n.o.kid)say('🧸 '+n.o.name+'沒夾到娃娃，有點失望。你夾一隻送給'+n.o.name+'，對方會很開心。',true);}
        return;}
      if(c.npc===n){g.elapsed=0;return;}                                                // watching the claw
      if(c.phase!=='idle'||nearClaw()){g.wait=(g.wait||0)+dt;g.elapsed=0;if(g.wait>14){n.cool.claw=1.5;endGoal(n,false);react(n,n.o.kid?'你玩好久喔……我等一下再來。':'你慢慢玩，我晚點再來。',2.4,null);}return;}   // you are on it: wait a little, then give up
      clawNpcStart(n);g.elapsed=0;return;}}
  if(g.id==='iceVan'){const c=iceVan;                                                  // queueing at the ice-cream van
    if(!c.on||c.dwell<=0){n.cool.iceVan=1;n.mood=Math.max(0,n.mood-.05);stats.npcIceMiss=(stats.npcIceMiss||0)+1;endGoal(n,false);react(n,n.o.kid?'啊……冰淇淋車開走了。下次再吃好了。':'唉，慢了一步，車子開走了。',2.4,null);return;}
    if(performance.now()/1000<(c.holdEnd||0))c.dwell=Math.max(c.dwell,2);              // the driver waits a little for people on their way over
    if(doing){g.t=(g.t||0)+dt;
      if(!n.o.kid){if(g.t>2.5){iceServe(n,false);return;}}
      else if(!g.said&&g.t>.6){g.said=1;stats.kidIceWish=(stats.kidIceWish||0)+1;react(n,'好想吃喔……可是我沒有錢。',3,null);if(Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<25)say('🍦 '+n.o.name+'站在冰淇淋車前面，好想吃，可是沒有錢。走過去跟'+n.o.name+'說話，可以請客（$10）。',true);}}}
  if(g.id==='kidFeed'){const c=PIG.spots[PIG.at],A=ACT[n.want]||ACT.kidFeed;                          // the pigeons went up before the crumbs were eaten: who did that?
    if(PIG.state!=='ground'||dark>.6||Math.hypot(A.ap[0]-c[0],A.ap[1]-c[1])>3.5){const who=PIG.state==='fly'?PIG.why:'';n.cool.kidFeed=1;endGoal(n,false);
      react(n,who==='you'?'啊！你把牠們嚇跑了啦！':who==='kid'&&PIG.who&&PIG.who!==n?PIG.who.o.name+'！不要嚇牠們啦！':'啊，鴿子飛走了……',2.4,null);return;}
    if(doing){if(!g.fed){{g.fed=.01;pigeonFeedAt(n.pos.x+(c[0]-n.pos.x)*.6,n.pos.z+(c[1]-n.pos.z)*.6,10);stats.kidFed=(stats.kidFed||0)+1;speak(n,'鴿子鴿子，來吃飯囉！');
          const ad=people.find(m=>m.goal&&m.goal.id==='feedBirds'&&m.phase==='at'&&!m.react);if(ad){stats.kidFedPraise=(stats.kidFedPraise||0)+1;react(ad,'餵得很好喔，'+n.o.name+'。慢慢來，牠們就不怕你。',2.8,'wave');}   // the grown-up feeding beside them approves
          const k2=people.find(m=>m!==n&&m.o.kid&&!m.hidden&&!m.lie&&!m.react&&m.kidFeedDay!==day&&m.wantCrumbDay!==day&&m.goal&&m.goal.id!=='kidFeed'&&!UMB_BUSY.includes(m.goal.id)&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-n.pos.x,m.pos.z-n.pos.z)<25);   // the other child sees and wants a go too
          if(k2){k2.wantCrumbDay=day;stats.kidWantCrumb=(stats.kidWantCrumb||0)+1;react(k2,'我也想餵鴿子！',2.6,'wave');if(Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<30)say('🍞 '+k2.o.name+'看到'+n.o.name+'在餵鴿子，也想餵。'+(crumbs>0?'你還有 '+crumbs+' 把，可以去分一把。':'可惜你的麵包屑用完了。'));}}}
      else if((g.fed+=dt)>10.5||!PIG.feed){n.like=Math.min(5,n.like+.2);n.need.fun=Math.min(1,n.need.fun+.3);endGoal(n,true);react(n,'牠們吃光光了！好好玩！',2.4,'wave');say('🕊 '+n.o.name+'餵完鴿子了，笑得好開心。');return;}}}
  if(g.id==='spillHelp'){if(!spill||spill.help!==n)endGoal(n,true);return;}   // helping with the oranges until they are all picked up (spillStep and spillEnd run it)
  if(g.id==='fiveCome'){const hopping=hopKid&&hopKid.n===n;if(!(fiveWants(n)||bubWants(n)||hopping||planeWants(n))||(!hopping&&(ride||onBus))){endGoal(n,true);}return;}   // a child walking over for their high five: it ends when they get it, or when the wait runs out (fiveStep)
  if(g.id==='umbRet'){g.t=(g.t||0)+dt;const d=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);   // walking over to give your umbrella back (the handing over itself is umbStep's job, once they are beside you)
    if(!n.umbLoan){endGoal(n,true);return;}
    if(rainOn||ride||onBus||d>70||g.t>45){n.umbTryAt=performance.now()+12e4;stats.umbComeMiss=(stats.umbComeMiss||0)+1;endGoal(n,false);if(d<25&&!rainOn)react(n,'咦，走遠了……傘下次再還好了。',2,null);}   // you drove off, went too far, or it started raining again: another time
    return;}
  if(g.id==='shelter'||g.id==='treeWait'){const tw=g.id==='treeWait';      // under the bus shelter (or a tree): stay until it stops, and say hello if you duck in too
    if(tw&&storm&&rainOn){stats.treeFlee=(stats.treeFlee||0)+1;n.resume=null;n.cool.treeWait=1;endGoal(n,false);react(n,seasonIdx===3?'雪越下越大了，還是快回家吧！':'打雷了！躲在樹下很危險，快跑回家！',1.8,'startle');return;}   // thunder: a tree is the last place to stand
    if(!rainOn){stats.shelterDone=(stats.shelterDone||0)+1;if(!n.shKeep)n.resume=null;n.shKeep=false;endGoal(n,true);if(doing)react(n,(seasonIdx===3?'雪':'雨')+'停了，可以走了。',1.6,null);return;}
    if(doing&&!n.shLift&&!n.o.kid&&!n.visitor&&n.like>=0&&n.home>=0&&houses[n.home].front&&ride&&ride.kind==='car'&&!quest&&!buddy&&Math.abs(ride.v)<.6&&Math.hypot(ride.x-n.pos.x,ride.z-n.pos.z)<7
      &&Math.hypot(houses[n.home].front.x-n.pos.x,houses[n.home].front.z-n.pos.z)>16){shelterLiftAsk(n);return;}   // you pull up by the shelter in your car: they ask for a lift home
    if(doing&&!n.shAsk&&use.umbrella&&!buddy&&!quest&&!n.visitor&&n.home>=0&&n.like>-2&&houses[n.home].front&&!onBus&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<6){n.shAsk=true;stats.shelterAsk=(stats.shelterAsk||0)+1;   // you walk by with an umbrella: they call out for a lift home under it
      react(n,n.o.kid?'欸！你有傘耶！可以送我回家嗎？':'不好意思！你有傘，可以順路送我回家嗎？',2.6,'wave');if(!n.shAskSaid){n.shAskSaid=true;say('☂️ '+n.o.name+(tw?'在樹下躲雨':'在公車亭躲雨')+'，看到你有傘。走過去跟對方說話，選「一起撐傘」就能送對方回家。',true);}return;}
    if(doing&&!n.shHi&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<2.6&&(tw?treeShade(pos.x,pos.z):coverShade(pos.x,pos.z))){n.shHi=true;stats.shelterHi=(stats.shelterHi||0)+1;react(n,seasonIdx===3?'你也來躲雪啊？這雪下得真大。':'你也來躲雨啊？這雨下得真大。',2,null);return;}}
  let done=g.id==='work'?!onShift(n):g.id==='sleep'?n.need.energy>=.97:(g.elapsed>=G.dur||(G.kicks&&g.kicks>=G.kicks));
  if(done&&rainOn&&!n.brolly&&doing&&G.outside&&g.elapsed<G.dur+3&&coverShade(n.pos.x,n.pos.z)){                      // finished, but it is still pouring and they are dry where they are: sit a while longer
    if(!g.waitSaid){g.waitSaid=true;stats.npcWaitCover=(stats.npcWaitCover||0)+1;react(n,G.type==='eat'?'吃飽了，可是雨還沒停……再坐一下好了。':'雨還沒停……再等一下好了。',2,null);}return;}
  if(done){if(g.id==='work'&&TOWN_JOBS[n.o.name])n.headHome=true;endGoal(n,true);}
}
function progress(n){const g=n.goal,G=GOALS[g.id];
  return g.id==='work'?-1:g.id==='sleep'?n.need.energy:Math.max(g.elapsed/G.dur,G.kicks?g.kicks/G.kicks:0);}
// interruptions. The reaction depends on what happened, who they are, their mood, and how many times it has happened.
// a voice for everyone: a few quick blips when someone speaks, pitched by who they are (higher for the women, and everyone a little different), quieter with distance
let voiceN=0;
function speak(n,txt){if(!txt||!n||!n.pos)return;const d=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);if(d>22)return;const now=performance.now();if(now-(n.spokeAt||0)<900)return;n.spokeAt=now;voiceN++;
  const base=(n.o.kid?470:n.o.long?340:185)*(.86+((n.stand*37)%1)*.3),k=Math.min(9,Math.max(2,Math.round(txt.length/2.4))),vol=.06*Math.max(.12,1-d/22)*(roomAt(n.pos.x,n.pos.z)&&!myRoom()?.35:1);
  for(let i=0;i<k;i++)setTimeout(()=>tone(base*(1+((txt.charCodeAt(i%txt.length)%7)-3)*.05)*(i===k-1&&/[？?]/.test(txt)?1.25:1),.06,vol,'triangle'),i*72);}   // a question ends on a higher note
function react(n,say,t,pose,after){if(seasonIdx===3&&say)say=say.replace('下雨了','下雪了');n.react={say,t,pose,after};speak(n,say);}   // in winter what is falling is snow
// the nearest free place under a bus shelter, if it is close and clearly nearer than their own front door
function shelterFor(n,T){if(n.guard||n.onRoof)return null;const k=freeAct(n,'shelter');if(!k)return null;const A=ACT[k],d=Math.hypot(A.ap[0]-n.pos.x,A.ap[1]-n.pos.z);if(d>18)return null;
  if(T&&Math.hypot(T[0]-n.pos.x,T[1]-n.pos.z)<d+5)return null;                    // nearly where they were going anyway: run for it
  const F=n.home>=0&&houses[n.home]?houses[n.home].front:null;if(F&&Math.hypot(F.x-n.pos.x,F.z-n.pos.z)<d+5)return null;return k;}
function treeFor(n){if(n.guard||n.onRoof||storm)return null;const k=freeAct(n,'treeWait');if(!k)return null;const A=ACT[k],d=Math.hypot(A.ap[0]-n.pos.x,A.ap[1]-n.pos.z);if(d>10)return null;   // a tree close by, and home a good deal further
  const F=n.home>=0&&houses[n.home]?houses[n.home].front:null;if(F&&Math.hypot(F.x-n.pos.x,F.z-n.pos.z)<d+8)return null;return k;}
function notify(n,type,b){
  if(n.hidden||!n.goal)return;
  if(talkN===n&&type!=='greet')closeTalk();
  if(n.guard&&(type==='hit'||type==='car')){react(n,'嘿！不可以這樣！',1.5,'glare');if(type==='car'||(b&&b.kickBy==='你'))addRep(-1);return;}
  const now=performance.now()/1000,g=n.goal;
  if(type!=='greet'&&(n.react||now<n.calmAt))return;
  n.calmAt=now+1.2;
  if(n.lie){                                              // asleep: ignore, then grumble, then give up on sleeping
    if(type!=='greet'&&type!=='hit')return;
    n.poked=(now-n.pokeAt<40?n.poked:0)+1;n.pokeAt=now;
    if(n.poked===1)react(n,'💤 …嗯？',1.6);
    else if(n.poked===2){n.mood-=.15;n.need.energy=Math.max(0,n.need.energy-.03);react(n,'讓我睡啦…',2);}
    else{n.mood-=.25;n.poked=0;react(n,'睡不著了！',1.6,null,()=>{n.cool.sleep=1;endGoal(n,false);});}
    return;
  }
  if(type==='greet'){
    if(n.mood>.35){n.mood=Math.min(1,n.mood+.04);react(n,n.phase==='at'?'嗨！我在'+GOALS[g.id].label:'嗨！',2.4,'wave');}
    else react(n,'…現在不想講話',2,'glare');
  }else if(type==='hit'){
    if(g.id==='ball')return;                              // playing ball already: getting bumped is part of the game
    if(!(b.kickBy==='你'&&now-b.kickAt<4)){react(n,'哇！',1,'startle');return;}       // nobody to blame
    addRep(-1);n.like=Math.max(-5,n.like-2);              // word gets around, and this person will not forget
    n.hits=(now-n.hitAt<60?n.hits:0)+1;n.hitAt=now;
    if(n.o.playful>.6&&n.mood>.4&&g.id!=='work'&&freeAct(n,'ball'))react(n,'來啊！看我的',1.3,'startle',()=>{n.resume=n.goal;setGoal(n,'ball');});   // joins in, comes back later
    else if(n.hits>=3){n.mood-=.3;n.hits=0;react(n,'夠了喔！我要離你遠一點',2,'glare',()=>{n.cool[g.id]=.5;n.resume=null;setGoal(n,g.id==='window'?'read':'window');});}
    else{n.mood-=.12;react(n,n.hits===1?'小心一點啦':'欸！又來',1.8,'glare');}                // warns, then carries on
  }else if(type==='blocked')react(n,n.o.patience>.6?'不好意思，借過一下':'借過！',1.3);
  else if(type==='car'){n.cars=(now-(n.carAt||-99)<60?n.cars||0:0)+1;n.carAt=now;n.mood-=.1;      // nearly run over: a fright the first times, then real anger
    const vb=b&&b.S?b.S.verb:'開車';addRep(-1);n.like=Math.max(-5,n.like-2);
    react(n,n.cars<3?'哇！小心'+vb+'！':'你到底會不會'+vb+'！',n.cars<3?1.6:2.2,n.cars<3?'startle':'glare');}
  else if(type==='honk'){                                                   // a horn behind them: a word, and a step to the side
    react(n,n.mood>.5?'好啦好啦，我讓一下。':'按什麼按啦！',1.3,n.mood>.5?null:'glare');n.mood-=.02;
    if(n.phase==='go'&&b){const fx=Math.cos(b.h),fz=-Math.sin(b.h),side=((n.pos.x-b.x)*fz-(n.pos.z-b.z)*fx)>0?1:-1,tx=n.pos.x+fz*side*1.4,tz=n.pos.z-fx*side*1.4;
      if(!nBlocked(tx,tz))n.path.unshift([tx,tz]);}}
  else if(type==='splash'){n.wets=(now-(n.wetAt||-99)<90?n.wets||0:0)+1;n.wetAt=now;n.mood-=.12;n.like=Math.max(-5,n.like-(b?1:.5));     // soaked by a puddle you went through
    if(n.brolly&&!b){react(n,'還好我有撐傘，沒濺到。',1.5,null);n.like+=.5;n.mood+=.12;return;}
    react(n,n.wets<2?(b?'啊！水都濺到我身上了！':'欸！水濺到我了啦！'):'又來！你是故意的吧！',n.wets<2?1.8:2.2,n.wets<2?'startle':'glare',()=>{if(n.wets>=2&&GOALS[g.id].outside){n.cool[g.id]=.6;n.resume=null;endGoal(n,false);}});}   // twice: gives up and goes home to change
  else if(type==='whoosh'){if(n.mood>.6&&n.o.playful>.6)react(n,'哇，好快！帥喔！',1.4,'wave');else{n.mood-=.04;react(n,'哇！嚇我一跳，慢一點啦。',1.5,'startle');}}
  else if(type==='rain'){const out=GOALS[g.id].outside;                    // caught in the rain: drop outdoor plans and head for shelter
    if(n.brolly&&g.id!=='swim'&&g.id!=='lapSwim'){react(n,'下雨了，還好我有帶傘。',1.6,null);return;}        // people with an umbrella just open it and carry on
    if(n.phase==='at'&&!n.onRoof&&coverShade(n.pos.x,n.pos.z)){stats.npcStayCover=(stats.npcStayCover||0)+1;react(n,'下雨了！還好這裡有棚子，'+(GOALS[g.id].type==='eat'?'吃完再走。':'等一下再走。'),1.8,null);return;}   // already sitting under an awning: stay dry right there
    const sh=out?shelterFor(n):null;                                        // far from home: the bus shelter is closer
    const tr=out&&!sh?treeFor(n):null;                                      // no shelter in reach, but a tree is: the leaves keep most of it off
    const way=!out&&!sh&&n.phase==='go'&&!n.o.kid&&ACT[n.want]&&!['work','sleep','lift','hang','catch','umbRet','fiveCome','hideSeek','seekYou','washline','trash','clinic','visit','patrol','booth','dinner','date','party'].includes(g.id)?shelterFor(n,ACT[n.want].ap):null;   // on the way somewhere far (not to work): wait it out, then carry on
    if(way){react(n,'下雨了！先去公車亭躲一下！',1.3,'startle',()=>{if(n.goal===g&&freeAct(n,'shelter')){n.resume=g;n.shKeep=true;n.shHi=false;n.shAsk=false;n.shLift=false;stats.npcShelterWay=(stats.npcShelterWay||0)+1;setGoal(n,'shelter');}});return;}
    react(n,n.onRoof?'下雨了！快從頂樓爬下去！':sh?'下雨了！先去公車亭躲一下！':tr?'下雨了！先到樹下躲一下！':out?'下雨了！快回家':'下雨了！',1.3,'startle',()=>{if(out){n.cool[g.id]=1;n.resume=null;
      if(tr&&!storm&&freeAct(n,'treeWait')){n.shKeep=false;n.shHi=false;n.shAsk=false;n.shLift=false;stats.npcTree=(stats.npcTree||0)+1;setGoal(n,'treeWait');return;}
      if(sh&&freeAct(n,'shelter')){n.shKeep=false;n.shHi=false;n.shAsk=false;n.shLift=false;stats.npcShelter=(stats.npcShelter||0)+1;setGoal(n,'shelter');}else endGoal(n,false);}});}
  else if(type==='tvOff'&&g.id==='tv'&&n.phase==='at'){
    n.tvOffs=(now-n.tvOffAt<90?n.tvOffs:0)+1;n.tvOffAt=now;
    if(n.tvOffs<2)react(n,'欸，我在看耶',1.8,'glare',()=>{const S=houses[n.home].S;if(!S.tv){S.tv=true;applySwitches();}});          // turns it back on
    else{n.mood-=.2;react(n,'好吧，不看了…',1.8,null,()=>{n.cool.tv=1;endGoal(n,false);});}                 // gives up, finds something else
  }else if(type==='tvChan'&&g.id==='tv'&&n.phase==='at'&&b){const fav=tvFav(n);                // someone watching, and you changed the channel
    if(b.was===fav&&b.now!==fav){n.tvChs=(now-(n.tvChAt||-99)<90?n.tvChs||0:0)+1;n.tvChAt=now;
      if(n.tvChs<2)react(n,'欸！我在看'+TVCH[fav]+'耶！',1.8,'glare',()=>{if(b.H.S.tv&&b.H.S.ch!==fav){b.H.S.ch=fav;}});   // and changes it back
      else{n.mood-=.15;n.like=Math.max(-5,n.like-.2);react(n,'算了，不看了…',1.8,null,()=>{n.cool.tv=1;endGoal(n,false);});}}
    else if(b.now===fav){n.mood=Math.min(1,n.mood+.1);react(n,'哇，'+TVCH[fav]+'！我最喜歡這台了。',1.6,'wave');}
    else if(Math.random()<.5)react(n,'嗯……這台也還可以。',1.3,null);
  }else if(type==='lampOff'&&dark>.5)react(n,'好暗！',1.5,'startle',()=>{const S=houses[n.home].S;if(!S.lamp){S.lamp=true;applySwitches();}});
}
const moodFace=n=>n.mood>.62?'😊':n.mood>.38?'😐':'😠';
function sched(n){return n.want;}
function begin(n){let A=ACT[n.act];if(!A){setGoal(n,n.visitor?'work':'window');n.act=n.want;A=ACT[n.act];if(!A)return;}   // never head for a spot that does not exist
  n.phase='go';n.repath=0;n.wait=0;n.swimming=false;
  const T=A.climb||A.ap;n.path=A.chase?[]:(findPath(n.pos.x,n.pos.z,T[0],T[1])||[[T[0],T[1]]]);}
people.forEach((n,i)=>{const H=houses[n.home];if(n.guard){setGoal(n,'patrol');const A=ACT[n.want];n.act=n.want;n.pos.set(A.ap[0],0,A.ap[1]);n.phase='at';n.root.position.set(A.ap[0],n.stand,A.ap[1]);return;}
  if(H)n.pos.set((H.x0+H.x1)/2,0,(H.z0+H.z1)/2);else n.pos.set(i%2?WB.x1:WB.x0,0,i%3?5:14);       // start from home so 'nearest spot' means something
  setGoal(n,onShift(n)?'work':'tv');
  n.act=sched(n);const A=ACT[n.act];                       // start the day already in place
  if(A.chase){n.pos.set(1.5,0,-1.2);n.phase='go';}
  else{const q=A.an||[A.ap[0],n.stand,A.ap[1]];n.pos.set(q[0],0,q[2]);n.y=q[1];n.yaw=A.yaw||0;n.phase='at';if(A.climb)n.onRoof=A.roof;
    if(A.hide){n.hidden=true;n.root.visible=false;}}
  n.root.position.set(n.pos.x,n.y,n.pos.z);n.root.quaternion.copy(A.lie?A.q:qSpin.setFromAxisAngle(up3,n.yaw));});
townRides=true;
function pose(P,name,n,t){
  JK.forEach(k=>P[k]=0);P.alz=.07;P.arz=-.07;P.sx=Math.sin(t*1.4+n.stand*9)*.012;
  if(name==='walk'){const w=Math.sin(n.ph);P.hlx=-w*.55;P.hrx=w*.55;P.klx=Math.max(0,Math.sin(n.ph+.9))*.9;P.krx=Math.max(0,Math.sin(n.ph+.9+Math.PI))*.9;
    P.alx=w*.45;P.arx=-w*.45;P.elx=P.erx=-.3;P.sx=.05;P.yo=Math.abs(Math.cos(n.ph))*.02-.02;}
  else if(name==='eat'){P.hlx=P.hrx=-1.5;P.klx=P.krx=1.45;P.sx=.06;P.alx=-.2;P.elx=-.75;P.arx=-1.2+Math.sin(t*3)*.25;P.erx=-1.9+Math.sin(t*3)*.3;P.nx=.12;}   // sitting, one hand going to the mouth
  else if(name==='ground'){P.hlx=P.hrx=-1.5;P.klx=.25;P.krx=.1;P.sx=-.2;P.alx=-.5;P.arx=-.9+Math.sin(t*1.1+n.stand*4)*.25;P.elx=-.5;P.erx=-1.3;P.ny=Math.sin(t*.4+n.stand*9)*.4;}   // sitting on the ground, legs out, nibbling
  else if(name==='sit'){P.hlx=P.hrx=-1.5;P.klx=P.krx=1.45;P.sx=-.14;P.alx=P.arx=-.2;P.elx=P.erx=-.75;P.alz=.02;P.arz=-.02;P.nx=.08;}   // hands resting on the thighs (they used to hang in the air in front)
  else if(name==='lie'){P.alz=.14;P.arz=-.14;P.sx=0;P.yo=Math.sin(t*1.1)*.006;}
  else if(name==='dance'){const b=t*6+n.stand*5;P.yo=Math.abs(Math.sin(b))*.04-.03;P.sz=Math.sin(b*.5)*.13;P.alx=-2.4+Math.sin(b)*.4;P.arx=-2.4+Math.sin(b+1.5)*.4;
    P.alz=.4;P.arz=-.4;P.elx=P.erx=-.7;P.hlx=Math.sin(b)*.25;P.hrx=-Math.sin(b)*.25;P.klx=P.krx=.3;P.ny=Math.sin(b*.25)*.4;}
  else if(name==='stretch'){P.alx=P.arx=-3;P.alz=.15;P.arz=-.15;P.sz=Math.sin(t*.8)*.28;}
  else if(name==='read'){P.alx=P.arx=-.4;P.elx=P.erx=-1.6;P.alz=-.12;P.arz=.12;P.nx=.38;}
  else if(name==='water'){P.arx=-1.15;P.erx=-.4;P.sx=.16;P.nx=.22;P.arz=-.1+Math.sin(t*2)*.08;}
  else if(name==='fish'){P.alx=P.arx=-1.05;P.elx=P.erx=-.5;P.alz=.12;P.arz=-.12;P.sx=.06+Math.sin(t*.8+n.stand*5)*.03;}                 // both hands out in front, holding the rod
  else if(name==='shoot'){const k=Math.max(0,Math.sin(t*1.6+n.stand*3));P.alx=P.arx=-1.2-k*1.5;P.elx=P.erx=-1.2+k*1.1;P.klx=P.krx=(1-k)*.5;P.hlx=P.hrx=-(1-k)*.25;P.yo=k*.06-.04;}   // crouch, then push the ball up
  else if(name==='peek'){P.alx=P.arx=-1.45;P.alz=-.3;P.arz=.3;P.elx=P.erx=-2.0;P.nx=.3;}   // standing with both hands over the eyes, counting (hide and seek)
  else if(name==='pickup'){P.sx=.8;P.alx=P.arx=-1.0;P.elx=P.erx=-.25;P.nx=.25;P.hlx=P.hrx=-.35;P.klx=P.krx=.6;}   // bending down to something on the ground
  else if(name==='unpeg'){const k=t*2.4+n.stand*3;P.alx=-2.75+Math.max(0,Math.sin(k))*1.1;P.arx=-2.75+Math.max(0,Math.sin(k+Math.PI))*1.1;P.alz=.12;P.arz=-.12;P.elx=P.erx=-.3;P.nx=-.32;}   // reaching up to the washing line, one hand then the other
  else if(name==='window'){P.alz=.45;P.arz=-.45;P.elx=P.erx=-1.1;P.ny=Math.sin(t*.3+n.stand*7)*.35;}
  else if(name==='scrub'){const k=t*4.2+n.stand*3;P.arx=-1.25+Math.sin(k)*.22;P.arz=-.15+Math.cos(k)*.25;P.erx=-.35;P.alx=-.3;P.elx=-.5;P.sx=.28;P.nx=.2;P.klx=P.krx=.12;}   // bent over the bonnet, one hand going round and round with the sponge
  else if(name==='torch'){P.arx=-1.15+Math.sin(t*1.3+n.stand)*.07;P.arz=-.08+Math.sin(t*.7)*.12;P.erx=-.2;P.alz=.12;P.elx=-.35;P.nx=.3;P.ny=Math.sin(t*.5)*.25;}   // holding a torch out at the power box, peering in
  else if(name==='cook'){const k=t*5+n.stand*4;P.arx=-1.05+Math.sin(k)*.1;P.arz=Math.cos(k)*.12;P.erx=-.75;P.alx=-.45;P.elx=-1.0;P.nx=.28;P.sx=.07;}   // one hand stirring the pan, the other steadying it, eyes down
  else if(name==='swimLap'){const k=t*3.2+n.stand*7;P.sx=1.25;P.nx=-1.05;P.alx=-1.6-Math.sin(k)*1.5;P.arx=-1.6+Math.sin(k)*1.5;P.alz=.2;P.arz=-.2;P.elx=P.erx=-.2;P.hlx=.9+Math.sin(k*2)*.25;P.hrx=.9-Math.sin(k*2)*.25;P.yo=Math.sin(k)*.02;}   // front crawl: lying forward, head up, arms in turn, legs kicking behind
  else if(name==='wade'){const k=t*1.7+n.stand*7;P.alx=P.arx=-.35+Math.sin(k*1.3)*.2;P.alz=.85+Math.sin(k)*.3;P.arz=-.85-Math.sin(k+1.2)*.3;P.elx=P.erx=-.3;P.sz=Math.sin(k*.5)*.06;P.yo=Math.sin(k*.9)*.045;P.ny=Math.sin(t*.35+n.stand*5)*.5;}   // chest-deep in the sea, arms out on the water, bobbing with the waves
}
const qT=new THREE.Quaternion(),P={},hv=new THREE.Vector3();
const angDiff=(a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};
const NPC_CLIMB=.9;
// someone else already on this ladder (going up, or coming down): wait your turn at the foot, or up top
const ladderBusy=(R,me)=>people.some(m=>m!==me&&!m.hidden&&((m.climbH>0&&!m.onRoof&&!(m.downH>0)&&ACT[m.act]&&ACT[m.act].roof===R)||(m.downH>0&&m.from&&m.from.roof===R)));   // metres a second up or down a ladder: a little slower than you
function updNPC(n,dt,t){
  if(n.riding){n.pos.x=pos.x;n.pos.z=pos.z;n.tag.hidden=true;return;}       // sitting in your car
  if(n.inClinic){n.hidden=true;n.root.visible=false;n.tag.hidden=true;return;}   // taken to the clinic by ambulance: out of sight until they walk out again
  if(TOWN_JOBS[n.o.name]&&TOWN_JOBS[n.o.name].trip&&tripStep(n,dt))return;
  brain(n,dt);
  const want=sched(n);
  if(want!==n.act){
    if(n.inCar){}   // still driving home: gets out when the car is parked
    else if(n.hidden){if(n.byTaxi&&taxiBack(n,ACT[n.act])){}else if(!ACT[n.act].bus||n.o.kid||busAt(ACT[n.act].bus)){n.byTaxi=false;n.hidden=false;n.root.visible=true;n.act=want;begin(n);}}   // people who left by bus come back when a bus pulls in
    else if(n.phase==='go'){n.act=want;begin(n);}
    else if(n.phase!=='exit'){n.phase='exit';n.from=ACT[n.act];}
  }
  if(n.hidden&&TOWN_JOBS[n.o.name]&&TOWN_JOBS[n.o.name].bus&&ACT[n.act].bus===2&&n.goal.id==='work')townBusStep(n,dt);
  if(n.hidden){n.tag.hidden=true;const R=n.react;if(R&&(R.t-=dt)<=0){n.react=null;if(R.after)R.after();}return;}   // a reaction still runs out while out of sight: left hanging, they never decided anything again and never came back
  const A=ACT[n.act],k4=1-Math.exp(-dt*4),ox=n.pos.x,oz=n.pos.z;
  let name='idle',ty=n.stand,lie=false,tyaw=n.yaw,label=A.label;
  if(n.climbH!=null&&n.phase!=='exit'&&!(A.climb&&(n.phase==='in'||n.phase==='at')))n.climbH=null;   // sent off somewhere else before getting up there: off the ladder
  const dpx=pos.x-n.pos.x,dpz=pos.z-n.pos.z,dP=Math.hypot(dpx,dpz);
  n.kickCd-=dt;
  const R=n.react;if(R){R.t-=dt;if(R.t<=0){n.react=null;if(R.after)R.after();}}
  if(n.phase==='exit'){                                   // get up and step clear of the furniture
    const F=n.from,ap=F.climb||F.ap||[n.pos.x,n.pos.z];
    const waitTop=F.climb&&F.roof&&n.onRoof&&ladderBusy(F.roof,n);if(waitTop){label='等梯子空出來';ty=n.y;name=F.pose||'idle';if(!n.ladWaitN){n.ladWaitN=1;stats.ladderWait=(stats.ladderWait||0)+1;}}   // someone is on the ladder: stay up top until it is clear
    else if(F.climb&&F.roof&&(n.onRoof||n.climbH>.05)&&!(n.downH>0)){n.downH=n.onRoof?F.roof.y:n.climbH;n.onRoof=null;n.pos.x=F.roof.lx;n.pos.z=ladderZ(F.roof);n.y=n.stand+n.downH;n.yaw=F.roof.ls<0?0:Math.PI;}   // back down the ladder, rung by rung (or from part-way up, if called away in the middle)
    if(waitTop){}
    else if(n.downH>0){n.downH=Math.max(0,n.downH-dt*NPC_CLIMB);n.climbH=n.downH;n.pos.x=F.roof.lx;n.pos.z=ladderZ(F.roof);ty=n.stand+n.downH;n.y=ty;tyaw=n.yaw;label='正在爬梯子下來';
      if(n.downH===0){n.climbH=null;n.ladWaitN=0;stats.npcLadderDown=(stats.npcLadderDown||0)+1;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<20&&!onRoofTop)say(n.o.name+(F.roof===SCHOOL_ROOF?'從學校屋頂爬下來了。':'從公寓頂樓爬下來了。'));}}
    else if(F.lap&&n.pos.z<ap[1]-.06){const dx=ap[0]-n.pos.x,dz=ap[1]-n.pos.z,d=Math.hypot(dx,dz),s=Math.min(d,1.3*dt);n.pos.x+=dx/d*s;n.pos.z+=dz/d*s;tyaw=Math.atan2(dx,dz);name='walk';n.ph+=dt*7;ty=n.stand-seaSink(n.pos.z);label='游完了，走回岸上';}   // wading ashore
    else{n.pos.x+=(ap[0]-n.pos.x)*k4;n.pos.z+=(ap[1]-n.pos.z)*k4;label='';}
    if(Math.hypot(ap[0]-n.pos.x,ap[1]-n.pos.z)<.06&&Math.abs(n.y-n.stand)<.05){n.act=want;begin(n);}
  }else if(n.phase==='go'){
    label='要去'+A.label;n.atCurb=false;
    if(n.loCar){const C=n.loCar.c.g.position,cd=Math.hypot(C.x-n.pos.x,C.z-n.pos.z);label='走回自己的車子 🚗';n.repath-=dt;   // the space they wanted is free: back out to the car left in the road
      if(cd<2.2)n.path=[];else if(n.repath<=0||!n.path.length){n.repath=1;n.path=findPath(n.pos.x,n.pos.z,C.x,C.z)||[];const e=n.path[n.path.length-1];if(!e||Math.hypot(e[0]-C.x,e[1]-C.z)>1)n.path.push([C.x,C.z]);}}   // the path stops at the kerb: the last few steps straight up to the car
    else if(A.lift){label='走去你的車旁邊';n.repath-=dt;const c=rides[0],cd=Math.hypot(c.x-n.pos.x,c.z-n.pos.z);
      if(cd<2.8){n.path=[];label='在車旁邊等你';}else if(n.repath<=0){n.repath=1;n.path=findPath(n.pos.x,n.pos.z,c.x,c.z)||[];}}
    else if(A.spillHelp){label='幫忙撿橘子 🍊';n.repath-=dt;const q=spillNear(n);   // heading for the nearest orange still on the ground (spillStep does the picking up)
      if(!q)n.path=[];else if(Math.hypot(q.x-n.pos.x,q.z-n.pos.z)<.5)n.path=[];else if(n.repath<=0){n.repath=.5;n.path=findPath(n.pos.x,n.pos.z,q.x,q.z)||[[q.x,q.z]];}}
    else if(A.hang||A.umbRet){label=A.five?(n.planeGo?(planeDuel&&planeDuel.kid===n?'跟你比紙飛機 ✈️':'幫你撿紙飛機 ✈️'):hopKid&&hopKid.n===n?'在跳跳房子 🖍️':bubWants(n)&&!fiveWants(n)?'追泡泡 🫧':'想跟你擊掌 🙌'):A.umbRet?'去還你雨傘 ☂️':'跟你一起散步';n.repath-=dt;const pg=A.five&&n.planeGo;   // a child fetching your paper plane heads for the plane, not for you (57-plane.js)
      if(pg){if(Math.hypot(pg.x-n.pos.x,pg.z-n.pos.z)<.55)n.path=[];else if(n.repath<=0){n.repath=.5;n.path=findPath(n.pos.x,n.pos.z,pg.x,pg.z)||[[pg.x,pg.z]];}}
      else if(dP<2.1)n.path=[];else if(n.repath<=0){n.repath=.5;n.path=findPath(n.pos.x,n.pos.z,pos.x,pos.z)||[];}}
    else if(A.catch){label='來找你';n.repath-=dt;                               // the patrol officer walking up to you
      if(dP<1.5){n.path=[];if(heat>0)fine(n);}else if(n.repath<=0){n.repath=.7;n.path=findPath(n.pos.x,n.pos.z,pos.x,pos.z)||[];}}
    else if(A.chase&&houses[n.home].basket.inTrunk){if(!n.react){n.cool.ball=1;endGoal(n,false);stats.trunkBallStop=(stats.trunkBallStop||0)+1;react(n,n.o.kid?'咦？我們家的籃球被關進車子裡了，不能玩了……':'籃球被收進車子後車廂了，今天先不踢了。',2.4);}label=A.label;n.path=[];}
    else if(A.chase){label=A.label;n.repath-=dt;const basket=houses[n.home].basket;
      const bx=basket.p.x-n.pos.x,bz=basket.p.z-n.pos.z,bd=Math.hypot(bx,bz);
      if(bd<.45&&basket.p.y<.5&&n.kickCd<=0){const J=2.2;                     // foot pushes ball; ball pushes foot
        const rc=roomAt(basket.p.x,basket.p.z)||rooms[0],cxr=basket.p.x-rc.cx,czr=basket.p.z-rc.cz,cl=Math.hypot(cxr,czr)||1,kx=bx/bd*.4-cxr/cl*.6+rnd(-.3,.3),kz=bz/bd*.4-czr/cl*.6+rnd(-.3,.3),kl=Math.hypot(kx,kz)||1; // aim back toward the middle of the room
        basket.v.x+=kx/kl*J/basket.m;basket.v.z+=kz/kl*J/basket.m;basket.v.y+=1.8;n.kickCd=2.5;n.path=[];n.repath=1.2;n.goal.kicks++;basket.kickBy=n.o.name;
        say(n.o.name+'踢了籃球：球被推 '+J.toFixed(1)+' 牛頓·秒，'+n.o.name+'的腳也被球往回推一樣多。');}
      else if(n.repath<=0){n.repath=.8;n.path=bd>.4?(findPath(n.pos.x,n.pos.z,basket.p.x,basket.p.z)||[]):[];}
    }
    if(n.path.length){
      if(R){tyaw=R.at?Math.atan2(R.at.pos.x-n.pos.x,R.at.pos.z-n.pos.z):Math.atan2(dpx,dpz);}   // face whoever this is about                                        // reacting: stand still and face you
      else if(dP<.65&&n.wait<1+n.o.patience*3){n.wait+=dt;tyaw=Math.atan2(dpx,dpz);  // you are in the way: patient people wait longer
        if(n.wait>.5&&!n.said){n.said=true;notify(n,'blocked');}}
      else{if(dP>.9){n.wait=0;n.said=false;}
        const q=n.path[0],dx=q[0]-n.pos.x,dz=q[1]-n.pos.z,d=Math.hypot(dx,dz),hurry0=(n.goal.id==='hideSeek'?2.3:n.goal.id==='chaseBirds'?2.2:n.goal.id==='iceVan'?1.5:n.goal.id==='seekYou'?1.7:n.goal.id==='hang'&&dP>3.2?1.9:n.goal.id==='umbRet'&&dP>6?1.5:n.goal.id==='fiveCome'?1.6:1)*(rainOn&&!n.brolly&&!roomAt(n.pos.x,n.pos.z)?1.7:1)*(n.o.jog&&!roomAt(n.pos.x,n.pos.z)?2.1:1)*(lateKid(n)?1.9:1)*(n.onBike?2.8:TOWN_JOBS[n.o.name]&&(n.goal.id==='work'||n.goal.home)?1.6:1)*(n.dash?3.3:1),hurry=n.iceT>0?Math.min(hurry0,1.3):hurry0,stp=1.15*hurry*(n.guard&&heat?1.25+.3*heat:1)*dt;
        n.atCurb=carDanger(n,q);
        if(n.atCurb){label=n.waitWhy;tyaw=Math.atan2(dx,dz);}                  // a car is coming: wait at the kerb
        else{if(d<=stp){n.pos.x=q[0];n.pos.z=q[1];n.path.shift();}else{n.pos.x+=dx/d*stp;n.pos.z+=dz/d*stp;tyaw=Math.atan2(dx,dz);}
          if(A.car&&Math.hypot(A.ap[0]-n.pos.x,A.ap[1]-n.pos.z)<2.4){const P=parked.find(q=>q.owner===n);if(P&&driveBlocked(P))n.path=[];}   // your vehicle is over the spot by their car door: near enough, they set off from here
          if(n.edge){if(performance.now()<n.edge.until)tyaw=n.edge.yaw;else n.edge=null;}   // edging round a car: face along its side (a stale one from long ago is dropped)
          name='walk';n.ph+=dt*7.2*hurry;if(n.dash)label='跑過去接球！🏃';else if(n.lateNow)label=clock<8?'快遲到了，用跑的！🏃':'已經打鐘了，拼命跑！🏃';if(n.carryStool&&n.carryStool.carry===n)label=n.carryStool.kind==='chair'?'把椅子搬回家 🪑':'把小板凳拿回家 🪑';if(n.iceT>0&&hurry0>1.3)label='拿著冰淇淋，不敢跑 🍦';}}
    }else if(!A.chase){n.phase='in';n.settle=0;}
  }else{                                                  // settle in, then stay
    const cl=A.climb&&!n.onRoof;                                   // at the foot of the ladder, facing the wall: a moment's climb, then up top (a blink, the way you do it)
    if(cl&&!(n.climbH>0)&&n.settle>.7&&ladderBusy(A.roof,n)){n.settle=.7;n.ladWait=true;if(!n.ladWaitN){n.ladWaitN=1;stats.ladderWait=(stats.ladderWait||0)+1;}}else if(cl)n.ladWait=false;
    if(cl)n.climbH=Math.max(0,Math.min(A.roof.y,(n.settle-.8)*NPC_CLIMB));   // at the foot a moment to take hold, then up the rungs at a steady pace
    if(cl&&n.climbH>=A.roof.y){n.climbH=null;n.ladWaitN=0;n.ladWait=false;n.onRoof=A.roof;n.pos.x=A.an[0];n.pos.z=A.an[2];n.y=A.an[1];n.yaw=A.yaw;n.roofDay=day;stats.npcRoof=(stats.npcRoof||0)+1;
      if(onRoofTop&&aloft===A.roof||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25)say(A.roof===SCHOOL_ROOF?'🏫 '+n.o.name+'爬上學校的屋頂，去拿卡在上面的球。':'🏢 '+n.o.name+(fwOn?'爬上夕陽公寓的頂樓看煙火。':'爬上夕陽公寓的頂樓，坐在長椅上看風景。'));
      if(fwOn){stats.roofFwNpc=(stats.roofFwNpc||0)+1;if(!n.react)react(n,n.o.name==='小芳'?'煙火要開始了！這裡看得最清楚。':['哇！從頂樓看煙火，整片天空都是我們的！','煙火就在頭頂上耶，好近！'][day%2],3,'wave');}}
    const q=cl&&!n.onRoof?[A.climb[0],n.stand,A.climb[1]]:A.an||[A.ap[0]+(A.bus?((people.indexOf(n)%5)-2)*.55:0),n.stand,A.ap[1]];             // people at a bus stop spread out along the kerb
    if(A.lap){const L=A.lap,dz=L.z-n.pos.z;n.settle+=dt;
      if(!n.swimming){const dx=A.ap[0]-n.pos.x,d=Math.hypot(dx,dz),s=Math.min(d,1.1*dt);if(d>.08){n.pos.x+=dx/d*s;n.pos.z+=dz/d*s;tyaw=Math.atan2(dx,dz);}else{n.swimming=true;n.lapDir=-1;}name='walk';n.ph+=dt*6;ty=n.stand-seaSink(n.pos.z);label='走進海裡';}
      else{n.pos.x+=n.lapDir*.6*dt;if(n.pos.x<L.x0)n.lapDir=1;else if(n.pos.x>L.x1)n.lapDir=-1;tyaw=n.lapDir*Math.PI/2;name='swimLap';ty=.02;}}
    else{n.pos.x+=(q[0]-n.pos.x)*k4;n.pos.z+=(q[2]-n.pos.z)*k4;ty=q[1];tyaw=A.yaw||0;name=A.pose;lie=!!A.lie;n.settle+=dt;}
    if(cl&&!n.onRoof){const L=A.roof,h=n.climbH||0;tyaw=L.ls<0?0:Math.PI;name='idle';label=n.ladWait?'等別人爬完梯子':L===SCHOOL_ROOF?'正在爬梯子上學校屋頂':'正在爬梯子上頂樓';if(h>0){n.pos.x=L.lx;n.pos.z=ladderZ(L);ty=n.stand+h;n.y=ty;}}
    if(A.pv&&n.phase==='at'){n.pos.x=q[0];n.pos.z=q[2];n.y=q[1];}
    if(n.rw&&n.onRoof===A.roof&&n.phase==='at'){const w=roofWalkStep(n,A.roof,dt);if(w){name=w.pose;label=w.label;if(w.yaw!=null)tyaw=w.yaw;}}   // fetching the children's balls: walking about up top                              // on a swing: ride with the seat exactly, no lagging behind it
    if(n.phase==='in'&&n.settle>1){n.phase='at';if(n.goal.id==='guest'){sfxBell();say('叮咚！'+n.o.name+'來你家作客了。可以跟對方聊天、請對方喝飲料。');}
      if(n.goal.id==='visit'&&sickWho){n.sawSick=day;sickVisits++;sickWho.sick=Math.max(.6,sickWho.sick-1.5);sickWho.mood=Math.min(1,sickWho.mood+.12);react(n,['聽說你感冒了，來看看你。多休息喔！','帶了水果給你，放在桌上。快點好起來！','有沒有好一點？多喝熱水。'][sickVisits%3],2.8,null);
        if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<14)say('🤒 '+n.o.name+'來探望感冒的'+sickWho.o.name+'了。');}}
    if(A.bus)label=taxi.fare===n?'等計程車':'等公車';
    if(A.bus&&A.bus!==2&&n.phase==='at'&&n.settle>40&&!n.o.kid&&n.goal&&n.goal.id==='work'&&n.taxiDay!==day&&!busAt(A.bus)&&!(quest&&quest.from===n))npcHail(n,A);   // the bus is very late and work is waiting: wave down the taxi instead (not while you are on your way to pick them up)
    if(A.bus&&n.phase==='at'&&!n.o.kid&&!n.guard&&!(TOWN_JOBS[n.o.name]&&n.goal.id==='work')&&n.liftDay!==day&&n.like>=0&&taxi.fare!==n&&ride&&ride.kind==='car'&&!quest&&Math.abs(ride.v)<.6&&Math.hypot(ride.x-n.pos.x,ride.z-n.pos.z)<7)liftAsk(n);   // you pull up by the stop in your car: a neighbour asks for a lift
    if(n.phase==='at'&&A.hide&&(!A.bus||busAt(A.bus)||n.o.kid&&n.settle>25)){n.hidden=true;n.root.visible=false;n.tag.hidden=true;return;}   // gets on when the bus has stopped
  }
  n.lie=lie;n.sit=name==='sit'||name==='eat'||name==='ground';
  n.vx=(n.pos.x-ox)/dt;n.vz=(n.pos.z-oz)/dt;
  n.yaw+=angDiff(tyaw,n.yaw)*(1-Math.exp(-dt*8));
  n.y+=(ty-n.y)*(1-Math.exp(-dt*6));
  if(!n.root.visible){farNPC(n,dt,lie,A);return;}
  pose(P,name,n,t);
  if(!lie){
    if(R||(dP<2.3&&name!=='dance'))P.ny=Math.max(-1.1,Math.min(1.1,angDiff(R&&R.at?Math.atan2(R.at.pos.x-n.pos.x,R.at.pos.z-n.pos.z):Math.atan2(dpx,dpz),n.yaw)));
    if(R&&R.pose==='dance'){pose(P,'dance',n,t);}
    if(R){if(R.pose==='wave'){P.arx=-2.7;P.arz=-.25+Math.sin(t*11)*.35;P.erx=-.35;}
      else if(R.pose==='hop'){const b=Math.abs(Math.sin(t*5.1));P.yo=b*.2-.02;P.klx=P.krx=.35*(1-b);P.alx=P.arx=-.5-b*.5;P.alz=.25;P.arz=-.25;}   // hopping on the spot (hopscotch): the body bobs, arms out for balance
      else if(R.pose==='five'){if(R.t0===undefined)R.t0=R.t;const q=Math.min(1,(R.t0-R.t)/.22);P.arx=(n.o.kid?-3:-2.75)+q*(n.o.kid?.5:.8);P.arz=.16;P.erx=-.12;}   // the open hand swings forward to meet yours and stays there (a child reaches up)
      else if(R.pose==='startle'){P.alx=P.arx=-1.9;P.alz=.9;P.arz=-.9;P.elx=P.erx=-1.2;P.yo+=.03;P.sx=-.1;}
      else if(R.pose==='catch'){P.alx=P.arx=-1.35;P.elx=P.erx=-.55;P.alz=.18;P.arz=-.18;P.nx=-.15;}   // both hands up in front, the ball held between them
      else if(R.pose==='kick'){const e=2.4-R.t;if(e<.6){const q=e/.6;P.hrx=q<.35?q/.35*.6:.6-(q-.35)/.65*2;P.krx=q<.35?q/.35*1.1:Math.max(0,1.1-(q-.35)*4);P.alx=-.5;P.arx=.4;P.alz=.3;P.arz=-.3;P.sx=-.08;}   // the right leg swings back, then kicks through high
        else{P.alx=P.arx=-2.6;P.elx=P.erx=-1.6;P.alz=.5;P.arz=-.5;P.nx=-.35;}}   // then both hands to the head, looking up: oops!
      else if(R.pose==='glare'){P.alz=.5;P.arz=-.5;P.elx=P.erx=-1.3;P.sx=.06;}
      else if(R.pose==='yawn'){const k=Math.sin(Math.min(1,Math.max(0,(2.2-R.t)/2.2))*Math.PI);P.alx=P.arx=-2.85*k;P.alz=.35*k;P.arz=-.35*k;P.elx=P.erx=-.7*k;P.nx=-.45*k;P.sx=-.1*k;P.yo+=.015*k;}   // a big yawn: both arms stretch up over the head, the head tips back, then everything comes down again
      else if(R.pose==='bend'){const k=Math.sin(Math.min(1,Math.max(0,(1.7-R.t)/1.7))*Math.PI);P.sx=1.05*k;P.hlx=P.hrx=-.5*k;P.klx=P.krx=.8*k;P.alx=P.arx=-1.0*k;P.elx=P.erx=-.2;P.nx=-.3*k;P.yo=-.14*k;}}   // bending down to pick something up, and straightening again
  }
  // now and then someone standing about or strolling gets their phone out and looks down at it for a while
  n.phT=(n.phT==null?rnd(4,25):n.phT)-dt;const R0=n.react,phOk=n.hasPhone&&!R0&&!lie&&(name==='idle'||name==='walk')&&!(n.brolly&&rain>.25)&&!n.tbag.visible&&dP>2.6&&!(n.goal&&(n.goal.id==='hang'||n.goal.id==='lift'||n.goal.id==='catch'||n.goal.id==='umbRet'||n.goal.id==='fiveCome'||n.goal.id==='hideSeek'||n.goal.id==='seekYou'));
  if(n.phT<=0){n.phOn=phOk&&!n.phOn&&Math.random()<(name==='idle'?.65:.3);n.phT=n.phOn?rnd(6,14):rnd(9,28);}
  if(n.phOn&&!phOk)n.phOn=false;if(n.phOn){P.arx=-.5;P.erx=-1.8;P.arz=.14;P.nx=.42;P.ny=0;}
  if(n.phase==='at'&&!R0&&ACT[n.act]&&ACT[n.act].type==='sunsetpic'){P.arx=-1.45;P.erx=-.35;P.arz=.12;P.nx=.05;P.ny=0;n.phOn=true;}   // holding the phone up at eye level, taking the picture
  if(n.waveT>0){n.waveT-=dt;const w=performance.now()/1000;P.arx=-2.7;P.arz=-.25+Math.sin(w*11)*.35;P.erx=-.35;n.phOn=false;}   // waving to you from far off (up on the big wheel, in a bumper car) without stopping what they are doing
  if(n.carryStool&&n.carryStool.carry===n){P.alx=P.arx=-.7;P.elx=P.erx=-.5;P.alz=.04;P.arz=-.04;n.phOn=false;}   // both hands forward under the seat, holding the stool in front at the waist
  if(n.climbH>0&&!n.onRoof){const k=Math.sin(n.climbH/.3*Math.PI);P.alx=-2.55-k*.35;P.arx=-2.55+k*.35;P.elx=P.erx=-.55;P.alz=.12;P.arz=-.12;P.hlx=-.55-Math.max(0,k)*.6;P.hrx=-.55-Math.max(0,-k)*.6;P.klx=.7+Math.max(0,k)*.7;P.krx=.7+Math.max(0,-k)*.7;P.sx=.05;P.ny=0;n.phOn=false;}   // on the ladder: both hands up on the rails, hands and feet in turn, the same as you
  n.onBike=bikeRiding(n);
  if(n.onBike){const Q=RIDE_POSE.bike;if(!n.atCurb&&name==='walk')n.bikePh=(n.bikePh||0)+Math.hypot(n.pos.x-ox,n.pos.z-oz)*2.4;const w=Math.sin(n.bikePh||0),az=.1;
    P.sx=Q.sx*.7;P.sz=0;P.nx=Q.nx*.7;P.ny=0;P.alx=P.arx=Q.a;P.alz=az;P.arz=-az;P.elx=P.erx=Q.e;P.hlx=Q.h+w*.32;P.hrx=Q.h-w*.32;P.klx=Q.k-w*.3;P.krx=Q.k+w*.3;P.yo=0;name='idle';n.phOn=false;}   // on their own bicycle: the same seat and pedalling as the cyclists
  n.phone.visible=!!n.phOn;
  if(n.iceT>0){n.iceT-=dt;const w=performance.now()/1000,lk=Math.sin(w*2.2);if(!lie&&!(n.climbH>0)&&!(n.carryStool&&n.carryStool.carry===n)){P.alx=-1.15+lk*.2;P.elx=-1.8+lk*.25;P.alz=-.1;if(lk>.6)P.nx=.14;}   // an ice cream in the left hand: up to the mouth for a lick, and the scoop gets smaller
    if(n.cone){n.cone.visible=true;n.coneScoop.scale.setScalar(Math.max(.3,Math.min(1,n.iceT/20)));}}
  else if(n.cone&&n.cone.visible)n.cone.visible=false;
  if(n.juiceT>0&&!(n.iceT>0)){n.juiceT-=dt;const sp=n.juiceSipping&&n.juiceT>.5&&n.juiceT<1.9;if(!lie){if(sp){P.alx=-1.15;P.elx=-1.85;P.alz=-.1;P.nx=.12;}else{P.alx=-.85;P.elx=-.75;P.alz=-.12;}}n.juiceCup.visible=n.juiceT>0;if(n.juiceT<=0)n.juiceSipping=false;n.juiceCup.rotation.x=-(n.J.al.rotation.x+n.J.el.rotation.x)+(sp?.5:0);}   // holding out the cup of orange juice to you; it is yours when they put the arm down
  else if(n.juiceCup&&n.juiceCup.visible)n.juiceCup.visible=false;
  if(n.plushT>0){n.plushT-=dt;const hug=!lie&&!(n.climbH>0)&&!(n.carryStool&&n.carryStool.carry===n)&&!n.hidden;if(hug){P.arx=-.75;P.erx=-1.75;}if(n.toy)n.toy.visible=hug;}   // a toy bear hugged in the right arm
  else if(n.toy&&n.toy.visible)n.toy.visible=false;
  {const far=dP>13,want=far&&!lie&&!n.sit;if(n.blob&&(n.shadowFar!==far||n.blob.castShadow!==want)){n.shadowFar=far;n.blob.castShadow=want;for(const m of n.casters)m.castShadow=!far;}}   // swap between the real shadow and the far-away blob
  const kp=n.snap?1:1-Math.exp(-dt*(name==='walk'||n.onBike?20:9));JK.forEach(k=>n.cur[k]+=(P[k]-n.cur[k])*kp);
  const c=n.cur,J=n.J;
  J.spine.rotation.set(c.sx,0,c.sz);J.neck.rotation.set(c.nx,c.ny,0);
  J.al.rotation.set(c.alx,0,c.alz);J.ar.rotation.set(c.arx,0,c.arz);J.el.rotation.x=c.elx;J.er.rotation.x=c.erx;
  J.hl.rotation.x=c.hlx;J.hr.rotation.x=c.hrx;J.kl.rotation.x=c.klx;J.kr.rotation.x=c.krx;
  {let lk=0;if(!lie&&dP<5&&name!=='walk'&&!roomAt(n.pos.x,n.pos.z)===!myRoom()){lk=angDiff(Math.atan2(pos.x-n.pos.x,pos.z-n.pos.z),n.yaw);if(Math.abs(lk)>1.5)lk=0;lk=Math.max(-1.1,Math.min(1.1,lk));}
    const R2=n.react,speak=(R2&&R2.say||talkN===n)&&Math.sin(t*13+n.stand*5)>0;
    const fc=speak?'o':R2&&(R2.pose==='glare'||R2.pose==='startle')?'u':R2&&(R2.pose==='wave'||R2.pose==='give'||R2.pose==='five')?'h':n.mood<.3||n.like<=-2&&dP<5?'u':n.mood>.66||n.like>=3&&dP<5?'h':'n';
    liveBody(n,t,dt,name==='walk',lk,lie&&ACT[n.act]&&ACT[n.act].type==='sleep',fc);}
  n.book.visible=name==='read';n.tbag.visible=!!n.goal&&n.goal.id==='trash'&&!lie;if(n.torch)n.torch.visible=!!n.goal&&n.goal.id==='powerCheck'&&!lie;n.scarf.visible=seasonIdx===3&&!roomAt(n.pos.x,n.pos.z);n.um.visible=n.brolly&&rain>.25&&!lie&&!n.onBike&&!roomAt(n.pos.x,n.pos.z);n.umS.visible=!!n.umbLoan&&!n.um.visible&&!lie&&!n.riding&&!roomAt(n.pos.x,n.pos.z);
  if(hopKid&&hopKid.n===n&&hopKid.px!==undefined){n.pos.x=hopKid.px;n.pos.z=hopKid.pz;}   // a child taking a turn on the hopscotch: their place along the row wins over whatever they were doing (56-chalk.js)
  n.root.position.set(n.pos.x,n.y+c.yo,n.pos.z);
  if(n.onBike){const Q=RIDE_POSE.bike;n.root.position.set(n.pos.x+Math.sin(n.yaw)*Q.x,n.y-n.stand+Q.y-.05,n.pos.z+Math.cos(n.yaw)*Q.x);}
  n.root.quaternion.slerp(lie?A.q:qT.setFromAxisAngle(up3,n.yaw),n.snap?1:1-Math.exp(-dt*5));n.snap=false;
  // name tag above the head
  n.head.getWorldPosition(hv);hv.y+=.3;hv.project(camera);
  const pr0=myRoom(),nr0=roomAt(n.pos.x,n.pos.z);               // no name tags through walls: indoors people only show to someone in the same house
  const show=dP<16&&(!nr0||(pr0&&pr0.house===nr0.house))&&hv.z<1&&Math.abs(hv.x)<1.1&&Math.abs(hv.y)<1.1&&!(seek&&seek.n===n);n.tag.hidden=!show;
  if(show){n.tag.style.left=((hv.x+1)/2*canvas.clientWidth)+'px';n.tag.style.top=((1-hv.y)/2*canvas.clientHeight)+'px';
    if(R&&R.say)label=R.say;else if(n.phase==='at'&&n.act===n.want){const pr=progress(n);if(pr>=0)label+=' '+Math.min(99,Math.round(pr*100))+'%';}
    const txt=n.o.name+' '+moodFace(n)+(label?' · '+label:'');if(txt!==n.tagText){n.tagText=txt;n.tag.textContent=txt;}}
}
// NEXT.md 9d: someone not being drawn (autoHome hides people more than 48 m from you) still walks, waits at the kerb and keeps
// their day, but no pose, joints, face, shadow swap or name tag. Only the clocks the skipped part ran are kept going here.
// n.snap: on the first frame back in sight the body takes its pose at once instead of easing over from an old one.
function farNPC(n,dt,lie,A){n.onBike=bikeRiding(n);
  if(n.waveT>0)n.waveT-=dt;if(n.plushT>0)n.plushT-=dt;if(n.iceT>0)n.iceT-=dt;else if(n.juiceT>0){n.juiceT-=dt;if(n.juiceT<=0)n.juiceSipping=false;}
  if(hopKid&&hopKid.n===n&&hopKid.px!==undefined){n.pos.x=hopKid.px;n.pos.z=hopKid.pz;}
  n.root.position.set(n.pos.x,n.y,n.pos.z);n.root.quaternion.copy(lie?A.q:qT.setFromAxisAngle(up3,n.yaw));n.tag.hidden=true;n.snap=true;}
// the people run the house: lamp on when it is dark and someone is up, TV on only while someone watches
let subText='';
function autoHome(){
  const ah=curHouse();if(ah!==activeHouse){activeHouse=ah;applySwitches();}        // moved next to a different house: its lights become the real ones
  const home=[];let out=0;
  for(const n of people){const r=roomAt(n.pos.x,n.pos.z);n.root.visible=!n.hidden&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<48;
    if(!n.hidden&&!r)out++;if(!n.hidden&&r&&r.house===ah)home.push(n.o.name);}
  for(const H of houses){let awake=false,watching=false;                           // each house looks after its own lamp and TV
    H.inner.visible=houseDist(H,pos.x,pos.z)<6.5;                                  // furniture is only drawn for the house you are in or right next to (you cannot see it from further away anyway)
    for(const n of people){if(!inHouse(n,H))continue;if(!n.lie)awake=true;if(ACT[n.act].tv&&n.phase==='at')watching=true;}
    const wl=dark>.5&&awake&&!power.out;                                            // no lamps in a blackout
    if(wl!==H.wantLamp){H.wantLamp=wl;if(H.S.lamp!==wl){H.S.lamp=wl;applySwitches();}}
    if(watching!==H.wantTv){H.wantTv=watching;if(H.S.tv!==watching){H.S.tv=watching;applySwitches();}}}
  updateStreetLamps();neighbourChat();passingHello();for(const m of blockMats)m.emissiveIntensity=dark*1.6;
  const here=myRoom();if(bakeKey()!==bakedKey){envDirty=true;envTimer=0;}                // walked somewhere new: redo the reflections
  const txt=here&&here.house.no===0?'你在市中心的'+here.name:here?'你在 '+here.house.no+' 號的'+here.name+' · '+(here.house.lot.forSale?(homeOwned?(homeRented?'這是你租的家':'這是你的家'):'這間在賣'):home.length?'在家：'+home.join('、'):'沒有人在家'):taxiLeftText()||guideLeftText()||taxiWaitText()||((onRoofTop&&aloft&&aloft.name?'你在'+aloft.name:aloft===true?'你在燈塔頂':'你在街上')+' · 外面有 '+out+' 個人');
  if(txt!==subText){subText=txt;$('sub').textContent=txt;}
  if(!$('minds').hidden)$('minds').textContent=people.filter(n=>!n.hidden).sort((a,b)=>Math.hypot(a.pos.x-pos.x,a.pos.z-pos.z)-Math.hypot(b.pos.x-pos.x,b.pos.z-pos.z)).slice(0,3).map(n=>{const pr=progress(n);
    return n.o.name+' '+moodFace(n)+'　目標：'+(n.sick>0?'感冒，在床上休息 🤒':n.o.kid&&n.goal.id==='work'?'上學':GOALS[n.goal.id].label)+(pr>=0?' '+Math.round(pr*100)+'%':'')+(n.resume?'（之後回去'+GOALS[n.resume.id].label+'）':'')+
      '\n　'+Object.keys(NEED_ZH).map(k=>NEED_ZH[k]+' '+String(Math.round(n.need[k]*100)).padStart(2,' ')).join('　');}).join('\n');
}

// neighbours stop for a word when they meet. What they say depends on the weather, the hour and who they are.
const sheltering=n=>!!n.goal&&n.goal.id==='shelter'&&n.phase==='at';
function chatLines(a,b){
  if(rainOn&&sheltering(a)&&sheltering(b)){stats.shelterChat=(stats.shelterChat||0)+1;                 // two people waiting out the rain together have things to say
    return seasonIdx===3?[['這雪什麼時候才會停啊？','再等等吧，至少這裡吹不到風。'],['早知道就多穿一件出門了。','我也是，手都凍僵了。']][Math.floor(Math.random()*2)]
      :[['這雨什麼時候才會停啊？','看天空那麼黑，還要一陣子吧。'],['早知道就帶傘出門了。','我也是，下次要先看天氣預報。'],['還好這裡有個亭子可以躲。','對啊，不然就變落湯雞了。']][Math.floor(Math.random()*3)];}
  if(rainOn)return['雨好大！','對啊，快回家吧。'];
  if(a.guard||b.guard){const g=a.guard?0:1;const L=['今天街上還平靜嗎？','很平靜，辛苦了！'];return g?[L[1],L[0]]:L;}
  if(fwOn)return[['快看，煙火！','好漂亮，今年的顏色真多。'],['碰的一聲嚇我一跳。','哈哈，光比聲音先到嘛。']][Math.floor(Math.random()*2)];
  if(marketOn&&Math.random()<.7)return[['夜市開了，要不要去吃烤玉米？','好啊，我還想喝珍珠奶茶。'],['今天夜市人多嗎？','還好，海邊風很舒服。']][Math.floor(Math.random()*2)];
  if(storm)return['打雷了，快進屋！','嗯，海鷗都嚇跑了。'];
  if(mist>.5)return['霧好濃，都看不到海了。','走路小心，車子也看不清楚。'];
  if(windS>5)return['風好大，帽子都要飛了。','海灘球一定又被吹跑了。'];
  if(wet>.4&&!rainOn&&dark<.4&&Math.random()<.6)return['雨停了，你看到彩虹了嗎？','看到了，在太陽的對面。'];
  if(dark>.7)return['這麼晚還在外面？','睡不著，出來走走。'];
  const sets=[['早安！要去哪？','去'+GOALS[b.goal.id].label+'。'],['今天天氣真好。','是啊，適合散步。'],['吃飽了嗎？','吃飽了，謝謝！'],
    ['你家的盆栽長得真好。','有空來看看！'],['最近工作忙嗎？',b.o.shift?'還好，就是有點累。':'我退休啦，天天放假。'],['你有看到小橘嗎？','剛剛在'+(typeof cat!=='undefined'?CAT_AT[cat.at][2].replace('在','').replace('窩',''):'長椅旁邊')+'。'],
    ['碼頭那邊魚多嗎？','盡頭水深，聽說有人釣到鮪魚。'],['南線公車方便多了。','對啊，第二條馬路終於有站了。'],
    ...(homeOwned?[['14 號有人搬進來了耶。',rep>2?'我知道，就是那個很熱心的人。':'是喔？改天去打個招呼。']]:[['14 號還沒賣掉啊？','聽說要 $500，不知道誰會買。']]),
    ...(raceBest?[['有人在大馬路上計時賽車。','聽說跑了 '+raceBest.toFixed(0)+' 秒，'+(raceBest<=38?'好快！':'還可以啦。')]]:[]),
    ...(stats.done.beach?[['沙灘變乾淨了。','有人幫忙撿垃圾，真好。']]:[]),
    ...(Object.keys(starGot).length>=5?[['聽說街上藏了會發亮的星星？','有人已經找到好幾顆了。']]:[]),
    ['那個開'+(typeof PAINTS!=='undefined'?PAINTS[paintIdx][1]:'黃色')+'車的人你認識嗎？',rep>2?'認識，人很好。':rep<-2?'小心點，他很愛亂來。':'不太熟。']];
  return sets[Math.floor(Math.random()*sets.length)];
}
// --- how the neighbours get on with each other: every pair has a number, from -3 (cannot stand each other) to +3 (the best of friends).
// It starts from who they are (a made-up but fixed mix), and moves a little every time they meet.
const REL={};const relKey=(a,b)=>a.o.name<b.o.name?a.o.name+'|'+b.o.name:b.o.name+'|'+a.o.name;
function rel(a,b){const k=relKey(a,b);if(REL[k]==null){let h=7;for(const ch of k)h=(h*31+ch.charCodeAt(0))%9973;const r=h/9973;
    REL[k]=a.home===b.home?2.4+r*.6:r<.06?-2.2:r<.13?-1.2:r>.9?2.1:r>.7?1.2:.2;}return REL[k];}   // people who share a house are closest; about one pair in eight starts out on the wrong foot
function relOf(n){let best=null,worst=null;for(const m of people){if(m===n||m.guard||m.visitor||m.home<0)continue;const r=rel(n,m);if(!best||r>rel(n,best))best=m;if(!worst||r<rel(n,worst))worst=m;}return{best,worst};}
function neighbourChat(){
  const now=performance.now()/1000;
  for(let i=0;i<people.length;i++){const a=people[i];if(a.hidden||a.lie||a.react||a.riding||(a.chatAt||0)>now||talkN===a)continue;
    for(let j=i+1;j<people.length;j++){const b=people[j];if(b.hidden||b.lie||b.react||b.riding||(b.chatAt||0)>now||talkN===b)continue;
      if(a.phase!=='go'&&b.phase!=='go'&&!(rainOn&&sheltering(a)&&sheltering(b)))continue;   // at least one of them is passing by, or they are stuck under the same bus shelter
      if(Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z)>1.9)continue;
      const ra=roomAt(a.pos.x,a.pos.z),rb=roomAt(b.pos.x,b.pos.z);if((ra&&ra.house)!==(rb&&rb.house))continue;   // not through a wall
      if(Math.min(a.mood,b.mood)<.35)continue;                              // nobody chats with a grump
      a.chatAt=now+rnd(70,140);b.chatAt=now+rnd(70,140);const k=relKey(a,b),r=rel(a,b),plain=a.guard||b.guard||a.visitor||b.visitor;
      if(!plain&&r<=-1){                                                    // two who do not get on: a cold word, and both walk off a bit crosser, unless today they make it up
        if(Math.random()<.22){REL[k]=r+1.6;a.react={say:'…上次的事，是我不對。',t:3.6,pose:null,at:b};b.react={say:'算了，我也有錯。沒事了。',t:3.8,pose:'wave',at:a};a.mood=Math.min(1,a.mood+.1);b.mood=Math.min(1,b.mood+.1);}
        else{const L=[['哼，又是你。','彼此彼此。'],['你家的音樂昨天很吵。','你家的狗才吵！'],['借過。','路又不是你的。']][Math.floor(Math.random()*3)];REL[k]=Math.max(-3,r-.1);
          a.react={say:L[0],t:3,pose:'glare',at:b};b.react={say:L[1],t:3.2,pose:'glare',at:a};a.mood-=.06;b.mood-=.06;}
        break;}
      {const busy=n=>!n.goal||!!n.carryStool||['work','sleep','party','trash','washline','parcel','powerCheck','stoolHunt','visit','guest','lift','catch','umbRet','fiveCome','hideSeek','seekYou','patrol','rinse','rinseQ','rinseQ2','atm','atmQ'].includes(n.goal.id)||weeklyNow(n)||n.o.kid!==(a===n?b:a).o.kid;   // two friends make a plan and go together
        const plan=!plain&&r>=1.5&&!busy(a)&&!busy(b)&&clock>9&&clock<20&&!rainOn&&dark<.5&&Math.random()<.4&&OUTINGS.filter(o=>(!o[2]||o[2]())).sort(()=>Math.random()-.5)
          .find(o=>utility(a,o[0])>-1&&utility(b,o[0])>-1&&freeAct(a,o[0])&&freeAct(b,o[0]));
        if(plan){const id=plan[0];if(!plain)REL[k]=Math.min(3,r+.2);stats.outings=(stats.outings||0)+1;
          a.react={say:'要不要一起'+plan[1]+'？',t:2.8,pose:'wave',at:b,after:()=>{a.resume=null;setGoal(a,id);a.mate=b;}};
          b.react={say:'好啊，走吧！',t:3,pose:'wave',at:a,after:()=>{b.resume=null;setGoal(b,id);b.mate=a;}};
          a.mood=Math.min(1,a.mood+.1);b.mood=Math.min(1,b.mood+.1);break;}}
      const L=!plain&&r>=1.5&&Math.random()<.6?[['嗨！正想找你呢。','我也是！等一下一起去走走？'],['你今天看起來氣色很好。','看到你就開心啊。'],['上次謝謝你幫忙。','朋友嘛，應該的。']][Math.floor(Math.random()*3)]:chatLines(a,b);
      if(!plain)REL[k]=Math.min(3,r+(r>=1.5?.05:.15));const warm=!plain&&r>=1.5?.08:.04;
      a.react={say:L[0],t:3.4,pose:'wave',at:b};b.react={say:L[1],t:3.6,pose:r>=1.5?'wave':null,at:a};
      a.mood=Math.min(1,a.mood+warm);b.mood=Math.min(1,b.mood+warm);a.need.fun=Math.min(1,a.need.fun+.05);b.need.fun=Math.min(1,b.need.fun+.05);
      break;}}
}

// people who know you say something when you walk past: friends wave, people you have upset turn away
function passingHello(){
  if(ride||talkN)return;const now=performance.now()/1000;
  for(const n of people){if(n.hidden||n.lie||n.react||n.riding||n.like<0||n.need.food>=.3||(n.hungryAt||0)>now||n.goal&&GOALS[n.goal.id]&&GOALS[n.goal.id].need==='food')continue;   // someone hungry (and not already off to eat) says so as you pass
    if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>2.6)continue;const a=roomAt(n.pos.x,n.pos.z),b=myRoom();if((a&&a.house)!==(b&&b.house))continue;
    n.hungryAt=now+150;n.helloAt=now+90;stats.hungrySeen=(stats.hungrySeen||0)+1;react(n,n.o.kid?'肚子咕嚕咕嚕叫……好餓喔。':'唉，肚子好餓喔……早知道剛剛先吃點東西。',2,'idle');
    const k=food.bento?'便當':food.egg?'茶葉蛋':'';say(k?'💡 '+n.o.name+'肚子餓了。你背包裡有'+k+'：跟對方說話，或打開背包（I）送給對方。':'💡 '+n.o.name+'肚子餓了。便利亭（第二條馬路口）有賣茶葉蛋和便當，買了可以送他。');return;}
  for(const n of people){if(n.hidden||n.lie||n.react||n.riding||Math.abs(n.like)<2||(n.helloAt||0)>now)continue;
    if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>2.4)continue;
    const a=roomAt(n.pos.x,n.pos.z),b=myRoom();if((a&&a.house)!==(b&&b.house))continue;
    n.helloAt=now+90;
    if(myBday()&&n.like>=1.5&&n.bdayWish!==day){n.bdayWish=day;const g=n.like>=3?5+Math.floor(Math.random()*4)*5:0;if(g){cash+=g;stCash=cash;}stats.bdayWishes=(stats.bdayWishes||0)+1;react(n,'生日快樂！🎂'+(g?'這個小紅包給你（$'+g+'）':''),2.2,'wave');continue;}   // your birthday: friends who meet you say so
    if(n.like>0)react(n,n.like>=4?'嗨，老朋友！':'嗨！又見面了。',1.8,'wave');else react(n,n.like<=-4?'離我遠一點。':'哼。',1.6,'glare');
    return;}
}

// --- birthdays: every third day it is one neighbour's birthday. From half past six to half past nine in the evening their friends (and everyone who
//     lives with them) walk over and stand about in the living room chatting; balloons go up. You are invited if they like you, and can wish them
//     a happy birthday, or bring a present (a drink or a fish) and get a slice of cake ---
const partyHosts=()=>people.filter(n=>n.home>=0&&!n.guard&&!n.visitor&&!n.o.kid&&houses[n.home]&&!houses[n.home].lot.forSale);
function partyHostOf(d){if(d%3!==1||d%14===10)return null;   // nobody else has a birthday on yours
const L=partyHosts();return L.length?L[Math.floor(d/3)%L.length]:null;}
function partyHost(){if(clock<18.5||clock>21.5||typeof typhoonNow==='function'&&typhoonNow())return null;return partyHostOf(day);}
function partyGuest(n,P){return n===P||n.home===P.home||(!n.o.kid&&!n.guard&&rel(n,P)>=.5)||(n.o.kid&&mates(n).some(m=>m.goal&&m.goal.id==='party'));}
{let pid=0;for(const H of houses){if(H.lot.forSale||H.lot.tpl==='shop')continue;const R=H.rooms.find(r=>r.id==='living');if(!R)continue;let got=0;
  for(let i=0;i<12&&got<5;i++){const a=i/12*Math.PI*2,rr=i%2?1.1:1.6,x=R.cx+Math.cos(a)*rr,z=R.cz+Math.sin(a)*rr;
    if(x<R.x0+.5||x>R.x1-.5||z<R.z0+.5||z>R.z1-.5||colliders.some(c=>x>c[0]-.4&&x<c[1]+.4&&z>c[2]-.4&&z<c[3]+.4))continue;
    ACT['party'+(++pid)]={type:'party',ap:[x,z],yaw:Math.atan2(R.cx-x,R.cz-z),pose:'window',label:'參加生日派對',house:H.id,room:'living',owner:-500-pid,pub:true};got++;}}}
const balloons=new THREE.Group();balloons.visible=false;scene.add(balloons);
{const g=new THREE.SphereGeometry(.17,12,9),str=new THREE.MeshBasicMaterial({color:0xeeeeee});[0xff5a6e,0xffd23f,0x5ac8fa,0x9b6bff,0x6bd96b].forEach((c,i)=>{const b=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.35}));
  const a=i/5*Math.PI*2;b.position.set(Math.cos(a)*.35,0,Math.sin(a)*.35);b.scale.y=1.18;balloons.add(b);const s2=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.6,3),str);s2.position.set(b.position.x,-.45,b.position.z);balloons.add(s2);});}
let partyDay=-1,partyTold=-1,partyWished=-1;
// --- your own birthday: every fourteenth day. Friends wish you happy birthday when they meet you (good friends slip you a little red envelope),
//     cards come in the post, and in the evening your good friends come round to your house, where the balloons are up ---
const myBday=()=>day%14===10;
const myBdayParty=()=>myBday()&&clock>=18.5&&clock<21.5&&!(typeof typhoonNow==='function'&&typhoonNow());
let bdayTold=-1;
function myBdayStep(){if(!myBday())return;if(bdayTold!==day&&clock>=7){bdayTold=day;say('🎂 今天是你的生日！路上遇到的朋友會祝你生日快樂'+(homeOwned?'；晚上 6 點半在家的話，好朋友會來你家幫你慶生。':'。（有自己的家的話，晚上朋友還會來幫你慶生）'));}
  if(myBdayParty()&&homeOwned){const H=houses.find(h=>h.lot.forSale),R=H&&H.rooms.find(r=>r.id==='living');if(R){balloons.position.set(R.cx,RH-.55,R.cz);balloons.visible=true;}
    const r=myRoom();if(r&&r.house===H&&!myBdayStep.sung){const g=people.filter(n=>n.goal&&n.goal.id==='guest'&&n.phase==='at'&&!n.hidden);if(g.length>=2){myBdayStep.sung=day;
      g.forEach((n,i)=>setTimeout(()=>{if(!n.react)react(n,i?'生日快樂！🎉':'祝你生日快樂～祝你生日快樂～',2.4,'wave');},i*600));stam=1;addRep(1);stats.myParty=(stats.myParty||0)+1;
      say('大家一起唱生日快樂歌給你聽！你吹熄了蛋糕上的蠟燭（體力補滿、名聲 +1）。');}}}
  if(myBdayStep.sung&&myBdayStep.sung!==day)myBdayStep.sung=0;}
function partyStep(){const P=partyHost();balloons.visible=!!P||(myBdayParty()&&homeOwned);
  const H0=partyHostOf(day);if(H0&&partyTold!==day&&clock>=8&&clock<21.5){partyTold=day;const H=houses[H0.home];if(H0.like>=1)say('🎂 今天是'+H0.o.name+'的生日！'+H0.o.name+'邀請你晚上 6 點半到 '+H.no+' 號參加生日派對。帶個小禮物（飲料或魚）去會更開心。');}
  if(!P)return;if(partyDay!==day){partyDay=day;const H=houses[P.home],R=H.rooms.find(r=>r.id==='living');if(R)balloons.position.set(R.cx,RH-.55,R.cz);
    for(const n of people){if(n.hidden||n.lie||!partyGuest(n,P)||(n.goal&&(n.goal.id==='work'||n.goal.id==='sleep')))continue;if(freeAct(n,'party')){n.resume=null;setGoal(n,'party');}}}
  balloons.children.forEach((b,i)=>{if(b.geometry.type==='SphereGeometry')b.position.y=Math.sin(performance.now()/900+i)*.04;});}

// --- the audience in front of the guitarist in the park: a half-ring of places to stand and listen ---
{const X=21.2,Z=18.4;let i=0;for(let k=0;k<21&&i<8;k++){const a=(-70+(k%7)*140/6)*Math.PI/180,r=[2,2.7,3.4][Math.floor(k/7)],x=X+Math.sin(a)*r,z=Z-Math.cos(a)*r;
  if(!inWorld(x,z,.3)||colliders.some(c=>x>c[0]-.35&&x<c[1]+.35&&z>c[2]-.35&&z<c[3]+.35))continue;
  ACT['audience'+(++i)]={type:'audience',ap:[x,z],yaw:Math.atan2(X-x,Z-z),pose:'window',label:'聽阿樂彈吉他',owner:-800-i,pub:true};}}
let clapAt=0;
function audienceStep(){if(typeof buskOn==='undefined'||!buskOn)return;const now=performance.now()/1000;if(now<clapAt)return;clapAt=now+rnd(6,12);
  const L=people.filter(m=>m.goal&&m.goal.id==='listen'&&m.phase==='at'&&!m.react&&!m.hidden);if(!L.length)return;
  const m=L[Math.floor(Math.random()*L.length)];react(m,L.length>=3?['好棒！👏','再來一首！','安可！'][Math.floor(Math.random()*3)]:['好好聽喔。','👏👏'][Math.floor(Math.random()*2)],1.6,'wave');
  if(L.length>=3&&Math.random()<.4){busker.thanks=2.5;busker.tips=(busker.tips||0)+1;}}

// --- beach volleyball: a net on the sand and four places to play, two each side ---
const VNET={x:-30,z:-9.6,half:2.6};
{let i=0;for(const [dx,dz] of [[-2.6,1],[-2.6,-1.1],[2.6,1],[2.6,-1.1]])ACT['volley'+(++i)]={type:'volley',ap:[VNET.x+dx,VNET.z+dz],yaw:dx<0?Math.PI/2:-Math.PI/2,pose:'window',label:'打排球',owner:-900-i,pub:true,side:dx<0?0:1};}

// --- the Sunday flea market by the park: two blankets of second-hand things, and room for a few people to browse ---
const FLEA={mats:[[25.8,15.95],[28.2,15.95]],sellerAt:[27,16.95]};
let fleaForce=false;const fleaOn=()=>fleaForce||(day%7===0&&clock>=8&&clock<12&&!rainOn);
{let i=0;for(const [x,z] of [[25.2,14.95],[26.4,14.95],[27.6,14.95],[28.8,14.95]])ACT['flea'+(++i)]={type:'fleaSpot',ap:[x,z],yaw:0,pose:'read',label:'逛二手市集',owner:-950-i,pub:true};}

ACT.sand1={type:'sandSpot',ap:[KID_SAND[0],KID_SAND[1]],yaw:Math.PI,pose:'pickup',label:'在堆沙堡',owner:-1113,pub:true};
ACT.castle1={type:'castleSpot',ap:[0,-9],yaw:Math.PI,pose:'window',label:'蹲著看沙堡',owner:-1111,pub:true};ACT.castle2={type:'castleSpot',ap:[0,-9],yaw:-Math.PI/2,pose:'window',label:'蹲著看沙堡',owner:-1112,pub:true};   // moved to beside your castle
ACT.comb1={type:'combSpot',ap:[0,-10.7],yaw:Math.PI,pose:'window',label:'在沙灘撿東西',owner:-1110,pub:true};   // moved to wherever today's bottle is
// --- the cash machine outside the shop: one person at a time stands in front of it ---
ACT.atmQ1={type:'atmQSpot',ap:[BANK_AT[0]+.2,BANK_AT[1]-2.25],yaw:0,pose:'window',label:'排隊等提款機',owner:-1101,pub:true};
ACT.atm1={type:'atmSpot',ap:[BANK_AT[0],BANK_AT[1]-1.05],yaw:0,pose:'window',label:'在提款機領錢',owner:-1100,pub:true};

// --- dates: the two grown-ups (from different homes) who get on best of all go out together every other evening, 7 to half past 9:
//     they stand side by side at the end of the pier looking at the sea and say sweet things; anyone passing teases them a little ---
const DATE_AT=[[19.65,-20.6],[20.75,-20.6]];
{let i=0;for(const [x,z] of DATE_AT)ACT['date'+(++i)]={type:'dateSpot',ap:[x,z],yaw:Math.PI,pose:'window',label:'約會',owner:-990-i,pub:true};}
let datePairC=null,datePairD=-1;function datePair(){if(datePairD===day)return datePairC;datePairD=day;datePairC=datePair0();return datePairC;}   // decided once a day
function datePair0(){let best=null,bv=1.99;const A=people.filter(n=>n.home>=0&&!n.guard&&!n.visitor&&!n.o.kid);
  for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.home===b.home)continue;const r=rel(a,b);if(r>bv){bv=r;best=[a,b];}}return best;}
const dateNow=()=>day%2===0&&clock>=19&&clock<21.5&&!rainOn&&!(typeof typhoonNow==='function'&&typhoonNow());
let dateLineAt=0,dateTold=-1;
function dateStep(){if(!dateNow())return;const P=datePair();if(!P)return;const now=performance.now()/1000;
  if(dateTold!==day&&Math.hypot(pos.x-20.2,pos.z-18)<200&&P.every(n=>n.goal&&n.goal.id==='date')){dateTold=day;}
  const both=P.every(n=>n.goal&&n.goal.id==='date'&&n.phase==='at'&&!n.hidden);if(!both||now<dateLineAt)return;dateLineAt=now+rnd(10,16);
  const L=[['今天的海好漂亮。','嗯，跟你一起看更漂亮。'],['你看，燈塔亮了。','好像在跟我們打招呼。'],['明天也一起出來好不好？','好啊，我等你。'],['風有點冷耶。','那我們站近一點。']][Math.floor(Math.random()*4)];
  if(!P[0].react)react(P[0],L[0]+' ❤',3,null);setTimeout(()=>{if(!P[1].react)react(P[1],L[1]+' ❤',3,null);},1500);
  const m=people.find(q=>!P.includes(q)&&!q.hidden&&!q.react&&!q.lie&&Math.hypot(q.pos.x-P[0].pos.x,q.pos.z-P[0].pos.z)<6);
  if(m&&Math.random()<.5)setTimeout(()=>{if(!m.react)react(m,m.o.kid?'哇～他們在約會！':'哎呀，'+P[0].o.name+'跟'+P[1].o.name+'在約會呢。',2,'wave');},3200);}

// --- family: whoever comes home from work or school is welcomed by whoever is already in; at dinner time the household sits down together ---
const dinnerSaid={};
function familyStep(){for(const n of people){if(n.home<0||n.guard||n.visitor)continue;
    if(n.hidden){n.wasAway=true;continue;}
    if(n.wasAway){const r=roomAt(n.pos.x,n.pos.z);if(r&&r.house===houses[n.home]){n.wasAway=false;const m=mates(n).find(q=>!q.hidden&&!q.lie&&!q.react&&roomAt(q.pos.x,q.pos.z)&&roomAt(q.pos.x,q.pos.z).house===r.house);
        if(m&&!n.react){react(n,n.o.kid?'我放學回來了！':'我回來了！',1.8,'wave');setTimeout(()=>{if(!m.react)react(m,m.o.kid?'你回來了！陪我玩！':'歡迎回家！今天累不累？',2,'wave');},900);}}}}
  for(const H of houses){const fam=people.filter(n=>houses[n.home]===H&&!n.hidden&&n.goal&&n.goal.id==='dinner'&&n.phase==='at');if(fam.length<2||dinnerSaid[H.id]===day)continue;dinnerSaid[H.id]=day;
    const [a,...rest]=fam;react(a,'開動了！',1.6,null);rest.forEach((m,i)=>setTimeout(()=>{if(!m.react)react(m,m.o.kid?'我要多吃一碗！':['好好吃！','今天的菜好香。'][i%2],1.8,null);},900+i*700));
    fam.forEach(m=>{m.mood=Math.min(1,m.mood+.1);for(const o of fam)if(o!==m&&!o.o.kid&&!m.o.kid){const k=relKey(m,o);REL[k]=Math.min(3,rel(m,o)+.05);}});}}

// --- the neighbourhood watch booth, in the gap between number 1 and number 3 ---
ACT['booth1']={type:'boothSpot',ap:[BOOTH.x,BOOTH.z+1.05],yaw:0,pose:'window',label:'在巡守亭守夜',owner:-1200,pub:true};
ACT['kiosk1']={type:'kioskSpot',ap:[KIOSK.x-.7,KIOSK.z-1.9],yaw:0,pose:'read',label:'在便利亭買東西',owner:-1300,pub:true};ACT['kiosk2']={type:'kioskSpot',ap:[KIOSK.x+.7,KIOSK.z-1.9],yaw:0,pose:'read',label:'在便利亭買東西',owner:-1301,pub:true};
