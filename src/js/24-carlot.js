// --- 夕陽車行: an open-air vehicle yard on the free ground east of 晚風公寓, facing the south road (no room to walk into, so it costs few
//     draws). Three display stands (empty until the new vehicles arrive: CARLOT.stands is where each one will be shown, h = nose to the
//     road), a fence with the name along the back, a post sign by the road and 阿福 the salesman at a desk under a parasol. ---
const CARLOT={x:30,x0:24.4,x1:35.6,z0:60.6,hours:[9,20],desk:[34.3,70.6],door:[30,71.5],
  stands:[{x:25.9,z:65,h:-Math.PI/2},{x:29.2,z:65,h:-Math.PI/2},{x:32.5,z:65,h:-Math.PI/2}]};   // far enough west that the wide pickup drives straight out past the desk
{const pc=cur,g=new THREE.Group(),C=CARLOT;scene.add(g);cur=g;
  const std=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.8:r}),navy=std(0x243a5e,.6),orange=std(0xe0702c,.6),cream=std(0xf6ead0),tar=std(0x6f6d70,.95),stand=std(0xcfc8b8,.9);
  const solid=(x,z,w,d,h)=>{colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);pboxes.push([x-w/2,x+w/2,0,h,z-d/2,z+d/2]);};
  flat(C.x1-C.x0,74-C.z0,tar,C.x,-.008,(C.z0+74)/2);
  for(const q of C.stands){box(2.9,.024,5.4,orange,q.x,.006,q.z,{shadow:false});box(2.66,.024,5.16,stand,q.x,.012,q.z,{shadow:false});}   // flat enough to drive over
  // the fence along the back, with the yard's name and a string of pennants
  const w=C.x1-C.x0;box(w,1.5,.16,navy,C.x,.75,C.z0);box(w,.1,.22,orange,C.x,1.55,C.z0);solid(C.x,C.z0,w,.2,1.6);
  for(const x of[C.x0+.2,C.x1-.2])box(.14,2.9,.14,cream,x,1.45,C.z0);
  for(let i=0;i<22;i++){const m=cyl(0,.13,.28,[orange,cream,navy][i%3],C.x0+.45+i*(w-.9)/21,2.72-.1*Math.sin(Math.PI*((i%11)/11)),C.z0+.02,3);m.rotation.x=Math.PI;}
  const board=(bw,bh,paint,x,y,z,ry)=>{const c=cv(512,128),q=c.getContext('2d');q.fillStyle='#243a5e';q.fillRect(0,0,512,128);q.strokeStyle='#ffd9a0';q.lineWidth=6;q.strokeRect(8,8,496,112);
    q.fillStyle='#fff6dc';q.textAlign='center';q.textBaseline='middle';paint(q);const s=new THREE.Mesh(new THREE.PlaneGeometry(bw,bh),new THREE.MeshBasicMaterial({map:tex(c,false)}));s.position.set(x,y,z);s.rotation.y=ry;s.userData.dyn=true;g.add(s);};
  const name=q=>{q.font='bold 72px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.fillText('夕陽車行',256,68);};
  board(5.2,1.3,name,C.x,2.05,C.z0+.13,0);
  // the post sign by the road, readable from both directions
  const px=35.1,pz=73.3;box(.24,3,.24,cream,px,1.5,pz);box(.1,.66,2.1,navy,px,3.2,pz);solid(px,pz,.3,.3,3);
  for(const k of[-1,1])board(2,.5,name,px+k*.056,3.2,pz,k*Math.PI/2);
  // 阿福's desk and parasol
  const[dx,dz]=C.desk;box(.6,.9,1.6,navy,dx,.45,dz);box(.72,.07,1.74,cream,dx,.93,dz);solid(dx,dz,.72,1.74,.97);
  box(.3,.02,.4,orange,dx,.975,dz-.3);box(.2,.18,.2,cream,dx,1.06,dz+.45);
  cyl(.035,.035,2.5,cream,dx+.3,1.25,dz+1,8);cyl(.06,1.15,.42,orange,dx+.3,2.6,dz+1,10);solid(dx+.3,dz+1,.12,.12,2.5);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.8,1.1,1.8),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(dx,.6,dz);hit.userData={dyn:true,tip:'點一下：跟阿福說話',act:()=>carLotMenu()};g.add(hit);interact.push(hit);
  weldStatic(g);cur=pc;}
// the test ride: ask 阿福, get on (or in) beside the stand, go anywhere. He reminds you beyond 60 m; left standing for 40 s it is wheeled back, repaired
// and filled up. One vehicle is out on trial at a time. r.idle and r.nag are its timers.
const TRIAL_FAR=60,TRIAL_LEFT=40;
function trialEnd(V){const r=V.r;if(ride===r)return false;
  const free=q=>Math.hypot(q.x-pos.x,q.z-pos.z)>(r.kind==='car'?2.8:1.4)&&!rides.some(o=>o!==r&&!o.away&&Math.hypot(o.x-q.x,o.z-q.z)<2.4);
  const q=[CARLOT.stands[V.stand],...CARLOT.stands].find(free);if(!q)return false;   // every stand taken, or you are standing on it
  putRide(r,q.x,q.z,q.h);r.trial=false;r.fuel=1;r.dmg=0;V.tune(r);r.idle=0;actKey='';return true;}
function trialStep(dt){for(const V of carShop()){const r=V.r;if(!r.trial)continue;
  if(r===truck&&truckLoan()){   // lent for a delivery (59-story.js): no reminder and it stays where you leave it; only one that cannot move is fetched
    if(ride===r||r.dmg<.995&&r.fuel>0){r.idle=0;continue;}r.idle+=dt;if(r.idle>=TRIAL_LEFT&&trialEnd(V)){r.trial=true;say('阿福把借你的小貨車牽回車行修好了。貨還在原來的地方。');saveGame();}continue;}
  if(ride===r){r.idle=0;r.nag-=dt;if(Math.hypot(r.x-CARLOT.x,r.z-65)>TRIAL_FAR&&r.nag<=0){r.nag=20;stats.trialNag=(stats.trialNag||0)+1;say(V.far);}continue;}
  r.idle+=dt;if(r.idle>=TRIAL_LEFT&&trialEnd(V))say(V.back);}}
// Buying: a vehicle stands on its stand (demo) until you pay. Then it is wheeled to a bay by your home, a sold board takes its place,
// and it keeps its own place, petrol and condition in the save. Each new vehicle is one line here.
const carShop=()=>[{id:'scoot',r:scooter,price:300,stand:0,tune:scootTune,
    ask:'試騎速克達（免費）',ok:'阿福：「沒問題！走到展示台上那台橘紅色的速克達旁邊，騎上去就可以了。記得戴安全帽，逛一圈就回來。」',buy:'買下速克達 $300',
    sold:'阿福：「成交！速克達我幫你騎到家門口的停車格了，油加滿、車況全新。」',short:'阿福：「速克達一台 $300，你還差 $',
    far:'🛵 阿福傳訊息來：「試騎不要騎太遠喔，逛一圈就騎回車行還車。」',back:'🛵 阿福把試騎的速克達牽回展示台了。想再騎，跟阿福說一聲就好。'},
  {id:'sport',r:sportsCar,price:900,stand:1,tune:sportTune,
    ask:'試開跑車（免費）',ok:'阿福：「好眼光！走到展示台上那台藍色跑車旁邊上車就可以了。它很快，記得繫安全帶。」',buy:'買下跑車 $900',
    sold:'阿福：「成交！跑車我幫你開到家門口的停車格了，油加滿、車況全新。」',short:'阿福：「跑車一台 $900，你還差 $',
    far:'🏎️ 阿福傳訊息來：「試開不要開太遠喔，繞一圈就開回車行還車。」',back:'🏎️ 阿福把試開的跑車開回展示台了。想再開，跟阿福說一聲就好。'},
  {id:'truck',r:truck,price:600,stand:2,tune:sportTune,
    ask:'試開小貨車（免費）',ok:'阿福：「沒問題！走到展示台上那台綠色小貨車旁邊上車就可以了。它比較重、起步慢，記得繫安全帶。」',buy:'買下小貨車 $600',
    sold:'阿福：「成交！小貨車我幫你開到家門口的停車格了，油加滿、車況全新。」',short:'阿福：「小貨車一台 $600，你還差 $',
    far:'🚚 阿福傳訊息來：「試開不要開太遠喔，繞一圈就開回車行還車。」',back:'🚚 阿福把試開的小貨車開回展示台了。想再開，跟阿福說一聲就好。'}];
// a free bay by your home (nothing of yours and no crate in it). The sports car only fits through from the last bay and the long pickup
// from the first; a scooter takes any, the middle one first
const bayFree=(q,r)=>!rides.some(o=>o!==r&&!o.away&&Math.hypot(o.x-q.x,o.z-q.z)<2.4)&&!crates.some(b=>b.bed==null&&Math.abs((b.col[0]+b.col[1])/2-q.x)<1.2&&Math.abs((b.col[2]+b.col[3])/2-q.z)<2);
const homeBay=r=>{const[a,b,c]=WORLD.parkSpots;return(r===truck?[a]:r.kind==='car'?[c]:[b,c,a]).find(q=>bayFree(q,r));};
// a scooter bought earlier may be standing in the pickup's bay: it is wheeled to another one first
function clearBay(r){if(r!==truck||scooter.demo||ride===scooter)return;const a=WORLD.parkSpots[0];if(Math.hypot(scooter.x-a.x,scooter.z-a.z)>=2.4)return;
  const q=[WORLD.parkSpots[1],WORLD.parkSpots[2]].find(s=>bayFree(s,scooter));if(q)putRide(scooter,q.x,q.z,q.h);}
function putRide(r,x,z,h){r.x=x;r.z=z;r.h=h;r.v=0;r.g.position.set(x,0,z);r.g.rotation.set(0,h,0);}
const soldSigns={};
function soldSign(V){let s=soldSigns[V.id];if(s)return s;const q=CARLOT.stands[V.stand];s=soldSigns[V.id]=new THREE.Group();s.visible=false;scene.add(s);
  const post=new THREE.Mesh(new THREE.BoxGeometry(.09,1,.09),new THREE.MeshStandardMaterial({color:0x243a5e,roughness:.7}));post.position.set(q.x,.5,q.z);s.add(post);
  const c=cv(256,128),g=c.getContext('2d');g.fillStyle='#c4332b';g.fillRect(0,0,256,128);g.strokeStyle='#fff6dc';g.lineWidth=8;g.strokeRect(9,9,238,110);g.fillStyle='#fff6dc';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 62px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';g.fillText('已售出',128,68);
  const b=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshBasicMaterial({map:tex(c,false),side:THREE.DoubleSide}));b.position.set(q.x,1.2,q.z+.06);s.add(b);return s;}
function ownRide(V){const r=V.r;r.demo=false;r.trial=false;soldSign(V).visible=true;actKey='';}
function buyRide(V){const r=V.r;if(!r.demo||ride===r||cash+(power.out?0:bank)<V.price)return false;clearBay(r);const q=homeBay(r);if(!q||cardShort(V.price))return false;cash-=V.price;sfxCoin();
  putRide(r,q.x,q.z,q.h);r.fuel=1;r.dmg=0;V.tune(r);r.idle=0;ownRide(V);stats.bought=(stats.bought||0)+1;saveGame();return true;}
const shopSave=()=>{const o={};for(const V of carShop()){const r=V.r;if(!r.demo)o[V.id]=[+r.x.toFixed(2),+r.z.toFixed(2),+r.h.toFixed(3),+r.fuel.toFixed(3),+r.dmg.toFixed(3)];}return o;};
function shopLoad(o){for(const V of carShop()){const q=o&&o[V.id],r=V.r;if(!q||!q.every(Number.isFinite))continue;putRide(r,q[0],q[1],q[2]);r.fuel=q[3];r.dmg=q[4];V.tune(r);ownRide(V);}}
// 阿福 is out from 9 to 8 (not in a typhoon), and only drawn when you are near enough to make him out
function carLotStep(){const C=CARLOT,d=Math.hypot(C.desk[0]-pos.x,C.desk[1]-pos.z);
  if(!C.who){if(d>40)return;const c=makePerson(person('車行業務員阿福',1.76,0xd9a57e,0x201812,0xe0702c,0x243a5e,0x151515,false,null,null,.8,.7,{}));
    interact[interact.length-1].userData={tip:'點一下：跟阿福說話',act:()=>carLotMenu()};c.root.position.set(C.desk[0]+.68,c.stand,C.desk[1]);c.root.rotation.y=-Math.PI/2;c.tag.hidden=true;noShade(c);C.who=c;}
  C.who.root.visible=townOpen(C)&&d<28;C.who.hidden=!C.who.root.visible;}
function carLotMenu(line){const C=CARLOT;if(ride){say('先下車，走到車行櫃台再找阿福。');return;}
  if(Math.hypot(pos.x-C.desk[0],pos.z-C.desk[1])>4){say('走近車行櫃台一點，才能跟阿福說話。');return;}
  if(!townOpen(C)){clinicTalk('🚗 夕陽車行','車行打烊了。早上 9 點到晚上 8 點有人在，颱風天不開。')('好',()=>{$('talk').hidden=true;});return;}
  const list=carShop(),left=list.filter(V=>V.r.demo);
  const add=clinicTalk('🚗 夕陽車行',line||(left.length===list.length?'阿福：「歡迎光臨夕陽車行！速克達、跑車和小貨車都可以免費試，喜歡就能買回家。」':left.length?'阿福：「新車開得還順嗎？展示台上的也可以試試看。」':'阿福：「三台車開得還順嗎？有空再來坐坐。」'));
  mainYardButtons(add);
  for(const V of left){const r=V.r,lent=r===truck&&truckLoan();
    if(lent){}else if(!r.trial)add(V.ask,()=>{for(const o of left)if(o!==V&&o.r.trial&&!(o.r===truck&&truckLoan()))trialEnd(o);r.trial=true;r.idle=0;r.nag=0;stats.trial=(stats.trial||0)+1;actKey='';saveGame();carLotMenu(V.ok);});
    else add('還車',()=>{if(trialEnd(V))carLotMenu('阿福：「車子收回來了。開起來怎麼樣？喜歡的話，就買一台回家。」');else carLotMenu('阿福：「展示台現在停不下，等一下我再牽回來。」');});
    add(V.buy,()=>{if(buyRide(V))carLotMenu(V.sold);
      else if(!homeBay(r))carLotMenu('阿福：「你家旁邊的停車格有東西擋住了，先移開我才能把車停過去。」');
      else{const short=V.price-cash-(power.out?0:bank);carLotMenu(V.short+Math.max(1,short)+'。」');}});}
  add('打聲招呼',()=>{stats.carLot=(stats.carLot||0)+1;actKey='';saveGame();carLotMenu('阿福笑著揮手：「你好！我是阿福。以後想找新的車，來這裡看就對了。」');});
  add('問有什麼車',()=>{stats.carLot=(stats.carLot||0)+1;actKey='';saveGame();carLotMenu('阿福：「速克達一台 $300，有貨斗的小貨車 $600，跑車 $900。」');});
  add('問營業時間',()=>carLotMenu('阿福：「早上 9 點到晚上 8 點，颱風天休息。」'));
  add('先走了，掰掰',()=>{$('talk').hidden=true;});}
function carLotMap(g,X,Y,k,radar){const C=CARLOT;g.fillStyle='#8a878c';g.fillRect(X(C.x0),Y(C.z0),k*(C.x1-C.x0),k*(74-C.z0));
  g.fillStyle='#e0702c';for(const q of C.stands)g.fillRect(X(q.x-1.2),Y(q.z-2.4),k*2.4,k*4.8);
  if(!radar){g.fillStyle='#fff';g.fillText(cvT('🚗夕陽車行'),X(C.x+1),Y(C.z0+3));}}
