/* ---------- weather ---------- */
// Rain comes and goes by itself, or you press the button. When it starts, people outside get a fright,
// give up whatever they were doing out there, and hurry home.
let rainOn=false,rain=0,rainT=rnd(150,300);
let wx='sun',storm=false,fogOn=false,mist=0,flash=0,flash2=0,boltT=5,boltShow=0,toldBolt=false;   // weather: sun, rain, storm (rain with lightning) or fog
const RN=900,rPos=new Float32Array(RN*6);                                   // each drop is a short streak: two points
for(let i=0;i<RN;i++){const x=rnd(-16,16),y=rnd(0,12),z=rnd(-16,16);rPos.set([x,y,z,x+.03,y+.45,z],i*6);}
const rGeo=new THREE.BufferGeometry();rGeo.setAttribute('position',new THREE.BufferAttribute(rPos,3));
const rainPts=new THREE.LineSegments(rGeo,new THREE.LineBasicMaterial({color:0xbfd4e6,transparent:true,opacity:.4,depthWrite:false,fog:false}));
rainPts.frustumCulled=false;rainPts.visible=false;scene.add(rainPts);
// a lightning bolt: a crooked bright line far away in the sky
const boltGeo=new THREE.BufferGeometry();boltGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12*3),3));
const bolt=new THREE.Line(boltGeo,new THREE.LineBasicMaterial({color:new THREE.Color(9,10,14),fog:false}));bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt);
function strike(){
  const a=rnd(0,6.283),d=rnd(90,220),A=boltGeo.attributes.position;let x=pos.x+Math.cos(a)*d,z=pos.z+Math.sin(a)*d;
  for(let i=0;i<12;i++){A.setXYZ(i,x,90-i*8.2,z);x+=rnd(-7,7);z+=rnd(-7,7);}A.needsUpdate=true;
  bolt.visible=true;boltShow=.22;flash=1;flash2=.13;scareGulls();
  const wait=d/343*4;setTimeout(()=>sfxThunder(1-d/300),wait*1000);                 // light arrives at once; sound takes its time (stretched a little so you can notice)
  if(!toldBolt){toldBolt=true;say('閃電！光跑得非常快，所以先看到亮光；聲音跑得慢，過一下才聽到轟隆隆的雷聲。');}
  for(const n of people)if(!n.hidden&&!n.react&&!n.lie&&!roomAt(n.pos.x,n.pos.z)&&Math.random()<.6)react(n,'哇！打雷了！',1.2,'startle');
  for(const d2 of pets){d2.happy=0;bark(d2);}
}
const WX={sun:'晴天',rain:'下雨',storm:'雷雨',fog:'起霧'};
function setWeather(k){if(k===wx)return;const was=wx;wx=k;storm=k==='storm';fogOn=k==='fog';toldBolt=false;boltT=rnd(3,6);
  $('bRain').textContent='天氣：'+WX[k];rainT=rnd(120,260);planWx();
  const wet=k==='rain'||k==='storm';
  if(wet!==rainOn){rainOn=wet;if(wet)for(const n of people)if(!n.hidden&&!roomAt(n.pos.x,n.pos.z))notify(n,'rain');}
  const sn=typeof seasonIdx==='number'&&seasonIdx===3;
  say(k==='rain'?(sn?'下雪了！雪花慢慢飄下來，地上和屋頂會越積越白。在外面的人會趕快回家。':'下雨了：在外面的人會嚇一跳，放下手邊的事，跑回家。'):k==='storm'?(sn?'下大雪了！雪下得又多又密。':'雷雨來了：雨很大，天空還會閃電打雷。'):k==='fog'?'起霧了：空氣裡有很多很小的水滴，遠的東西變得白白的看不清楚。':was==='fog'?'霧散了。':sn?'雪停了。地上的雪會慢慢融化。':'雨停了。');}
let nextWx=null;
function planWx(){const r=Math.random(),early=clock>4&&clock<9;nextWx=wx!=='sun'?(wx==='rain'&&r<.3?'storm':'sun'):r<(early?.45:.12)?'fog':r<.6?'rain':r<.75?'storm':'sun';}
function forecast(){if(!nextWx)planWx();const m=Math.max(1,Math.round(rainT/60));return'現在'+WX[wx]+'，'+(nextWx===wx?'接下來幾分鐘都一樣':'大約 '+m+' 分鐘後轉'+WX[nextWx])+(windS>5?'；風很大':windS>2.6?'；有風，可以放風箏':'')+'。';}
function setRain(on){setWeather(on?'rain':'sun');}
$('bRain').onclick=()=>setWeather({sun:'rain',rain:'storm',storm:'fog',fog:'sun'}[wx]);
// puddles: they fill while it rains and dry slowly afterwards (water turns into vapour and floats away)
let wet=0,toldDry=true;
const puddleMat=new THREE.MeshStandardMaterial({color:0x0b0f14,roughness:.03,metalness:0,transparent:true,opacity:0,depthWrite:false});
const puddles=new THREE.Group();puddles.visible=false;scene.add(puddles);
{let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,S=WORLD.street;
  for(let i=0;i<26;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(1,14),puddleMat);m.rotation.x=-Math.PI/2;
    m.position.set(-36+r()*80,.016,i%4===0?(i%8===0?S.z0-1:S.z1+1)+(r()-.5)*.8:S.z0+.8+r()*(S.z1-S.z0-1.6));m.scale.set(.5+r()*1.1,.35+r()*.7,1);m.rotation.z=r()*3;m.renderOrder=2;puddles.add(m);}}
// the night market: Friday, Saturday and Sunday evenings from 6 to 10, down by the beach, unless it rains
// --- typhoon days: now and then in summer or autumn a typhoon comes. The radio and the post warn you the day before; on the day it storms from
//     early morning to midnight with a howling wind, work and school are off (so the shop stays shut) and everyone stays indoors ---
let typhoonDay=-9,typhoonPlanned=-1,typhoonWarned=-1,typhoonHit=-1,typhoonBye=-1,umbrellaFlip=-1;
const typhoonNow=()=>day===typhoonDay&&clock>=5;
function typhoonStep(){
  if(typhoonPlanned!==day&&clock>=6){typhoonPlanned=day;if((seasonIdx===1||seasonIdx===2)&&day-typhoonDay>4&&day>1&&Math.random()<.2)typhoonDay=day+1;}
  if(day===typhoonDay-1&&typhoonWarned!==day&&clock>=7){typhoonWarned=day;say('📻 颱風警報：明天有颱風要來！停班停課，商店也不開。今天先把東西買好，明天待在家裡最安全。');}
  if(typhoonNow()){if(wx!=='storm')setWeather('storm');if(windGoal<11){windGoal=rnd(11,14);windT=rnd(15,40);}nextWx='storm';rainT=Math.max(rainT,60);
    if(typhoonHit!==day){typhoonHit=day;say('🌀 颱風來了！風雨好大，今天停班停課，商店沒開，公車和計程車也停駛，大家都待在家裡。你也別在外面待太久。');}
    if(use.umbrella&&windS>9&&!myRoom()&&!onBus&&!ride&&umbrellaFlip!==day){umbrellaFlip=day;toggleItem('umbrella');say('呼——風太大，雨傘被吹翻了！你趕快把它收起來。颱風天還是躲進屋子裡吧。');}}
  else if(day===typhoonDay+1&&typhoonBye!==day&&clock>=6){typhoonBye=day;if(wx==='storm')setWeather('rain');say('颱風走了。地上還濕濕的，風也慢慢變小，大家又可以出門了。');}}
// --- a strong wind (a storm, a typhoon) pushes you about when you are out in it: walking into it is slow, with it you are blown along.
//     Crouching keeps you low and steady; indoors, sitting, riding or swimming it does nothing ---
let windTold=false;const windPush={x:0,z:0};
function windPushStep(moving){windPush.x=windPush.z=0;if(windS<7||myRoom()||seat||ride||onBus||waterDepth()>.8||(aloft===true))return;
  const k=(windS-7)*.13*(crouch?.3:1)*(moving?1:.45)/Math.max(.1,Math.hypot(windX,windZ));windPush.x=windX*k;windPush.z=windZ*k;
  if(!windTold&&windS>9){windTold=true;say('風好大，一直把你往旁邊推！逆著風走會很慢。蹲下（按 C）比較站得穩。');}}
let marketOn=false,marketForce=false,marketTold=false;
function marketStep(){const d=day%7;marketOn=marketForce||((d===5||d===6||d===0)&&clock>=18&&clock<22&&!rainOn);
  const k=marketOn?(power.out?.12:1):0;lanternMat.color.setRGB(   // in a blackout the lanterns go out; the stalls carry on by candlelight
.35+k*5.5,.23+k*2.6,.19+k*.7);
  if(marketOn&&!marketTold){marketTold=true;say('夜市開張了！海邊（碼頭東邊）的兩個攤位亮起燈籠，賣烤玉米和珍珠奶茶；再往東一點還有套圈圈（三個 $10，點轉盤丟）。週五、六、日晚上 6 點到 10 點。');}if(!marketOn)marketTold=false;}
function marketBuy(mk){if(!marketOn){say('這個攤位是夜市的，現在沒開。週五、六、日晚上 6 點到 10 點再來（下雨不開）。');return;}
  const price=mk===1?12:18;if(cash<price){say((mk===1?'烤玉米':'珍珠奶茶')+'要 $'+price+'，你的錢不夠。'+cashOnlyHint(price));return;}cash-=price;sfxCoin();
  if(mk===1){stam=Math.min(1,stam+.5);say('你買了一根烤玉米（$12），熱熱的好香。體力恢復了一半。');}else{drinks++;actKey='';say('你買了一杯珍珠奶茶（$18），放進背包。可以自己喝（按 3），也可以請別人喝。');}}
// wind: a gentle breeze most days, stronger in rain, strongest in a storm. It leans the rain and pushes light balls about
let windX=0,windZ=0,windS=0,windDir=rnd(0,6.28),windGoal=1,windT=0,windForce=-1,toldWind=false;
function windStep(dt){windT-=dt;if(windT<=0){windT=rnd(15,40);windGoal=typhoonNow()?rnd(11,14):storm?rnd(7,11):rainOn?rnd(3,6):Math.random()<.2?rnd(4,6.5):rnd(0,2.2);windDir+=rnd(-.8,.8);}
  const goal=windForce>=0?windForce:windGoal;windS+=(goal-windS)*(1-Math.exp(-dt*.3));const gust=1+.25*Math.sin(carClock*.7)+.12*Math.sin(carClock*2.3);
  windX=Math.cos(windDir)*windS*gust;windZ=Math.sin(windDir)*windS*gust;
  windU.t.value+=dt*(1+windS*.12);windU.amp.value=(.3+windS*.28)*gust;windU.dir.value.set(Math.cos(windDir),Math.sin(windDir));                 // grass and leaves sway with the same wind the flag and kite feel
  {const amp=Math.min(.16,.006+windS*.014),cx=Math.cos(windDir),sz=Math.sin(windDir),t2=carClock;                 // trees lean a little downwind and rock; more in a blow
    for(const T of treeTops){if(!T.g.parent.visible)continue;const w=Math.sin(t2*(1.1+windS*.12)*T.k+T.ph)*amp+amp*.6;T.g.rotation.z=-cx*w;T.g.rotation.x=sz*w;}}
  if(isleBeam){const on=dark>.45?1:0;isleBeam.visible=!!on;isleBeam.rotation.y=carClock*.5;isleLamp.material.color.setRGB(.33+on*8,.29+on*7,.19+on*4);}   // the lighthouse turns its beam at night
  if(flagMesh){const k=Math.min(1,windS/6);flagMesh.rotation.y=-windDir+Math.sin(carClock*(3+windS))*(.1+.25*k);flagMesh.rotation.z=-(1-k)*1.1;}   // the flag points downwind, hangs limp in a calm, flaps in a blow
  if(windS>4.2&&!toldWind){toldWind=true;say('起風了！風推東西的力氣跟「面積」有關：又大又輕的海灘球最容易被吹走，小小的網球和很重的保齡球幾乎不動。');}if(windS<2)toldWind=false;}
// fireworks over the sea: Saturday and Sunday evening from 8 to 9, if it is not raining
let fwParty=null;   // [x,z]: the story's closing festival (59-story.js) has its own show there, at any hour and in any weather
let fwOn=false,fwForce=false,fwT=0,fwTold=false,fwCount=0;
const FW=[];for(let i=0;i<5;i++){const N=70,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:1.6,transparent:true,opacity:0,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,color:0xffffff}));pts.frustumCulled=false;pts.visible=false;scene.add(pts);
  FW.push({pts,geo,N,v:new Float32Array(N*3),t:9});}
const FW_COL=[[6,2,1.5],[1.5,5,2],[2,3,7],[7,5,1.5],[6,2,6],[2,6,6]];
function fwStep(dt){
  fwOn=fwForce||(isWeekend()&&clock>=20&&clock<21&&!rainOn&&mist<.3);
  if(fwOn&&!fwTold){fwTold=true;say('咻——碰！海邊在放煙火（週末晚上 8 點到 9 點）。很多居民會走去海邊看。');
    for(const n of people){if(n.hidden||n.lie||n.guard||!n.goal||n.goal.id==='work'||n.goal.id==='sleep'||n.goal.id==='roofview'||Math.random()>.75)continue;   // already up on the apartment roof (or on the way): that is the best view, stay put
      if(!n.o.kid&&Math.random()<.35&&utility(n,'roofview')>0){react(n,'放煙火了！去公寓頂樓看，那裡最清楚！',1.6,'startle',()=>{n.resume=null;setGoal(n,'roofview');});continue;}   // a few grown-ups head for the apartment roof instead, while the bench has room
      if(!freeAct(n,'watch'))continue;        // the first bang: most people who are up drop what they are doing
      react(n,'外面在放煙火！去海邊看！',1.6,'startle',()=>{n.resume=null;setGoal(n,'watch');});}}if(!fwOn)fwTold=false;
  if(fwOn||fwParty){fwT-=dt;if(fwT<=0){fwT=fwParty?rnd(.3,.8):rnd(.7,2.2);const f=FW.find(q=>q.t>2.6);if(f){const cx=fwParty?fwParty[0]+rnd(-22,22):pos.x+rnd(-45,45),cy=fwParty?rnd(20,36):rnd(26,44),cz=fwParty?fwParty[1]+rnd(-22,22):WORLD.shore-rnd(45,80),A=f.geo.attributes.position,c=FW_COL[Math.floor(Math.random()*FW_COL.length)],sp=rnd(7,12);
        for(let i=0;i<f.N;i++){const u=Math.random()*2-1,a=Math.random()*6.283,s=Math.sqrt(1-u*u),k=sp*(.75+Math.random()*.3);A.setXYZ(i,cx,cy,cz);f.v[i*3]=Math.cos(a)*s*k;f.v[i*3+1]=u*k;f.v[i*3+2]=Math.sin(a)*s*k;}
        f.pts.material.color.setRGB(c[0],c[1],c[2]);
        const M=f.pts.material,day=!!fwParty&&dark<.5;M.blending=day?THREE.NormalBlending:THREE.AdditiveBlending;M.size=day?2.2:1.6;if(day)M.color.multiplyScalar(1/Math.max(c[0],c[1],c[2]));   // added light vanishes against a bright sky
        f.t=0;f.pts.visible=true;fwCount++;const d=Math.hypot(cx-pos.x,cz-pos.z);setTimeout(()=>sfxBoom(1-d/160),d/343*1000);}}}
  for(const f of FW){if(f.t>2.6)continue;f.t+=dt;const A=f.geo.attributes.position,a=A.array,drag=Math.exp(-dt*1.4);
    for(let i=0;i<f.N*3;i+=3){f.v[i]*=drag;f.v[i+1]=f.v[i+1]*drag-2.2*dt;f.v[i+2]*=drag;a[i]+=f.v[i]*dt;a[i+1]+=f.v[i+1]*dt;a[i+2]+=f.v[i+2]*dt;}
    A.needsUpdate=true;f.pts.material.opacity=Math.max(0,1-f.t/2.4);if(f.t>2.6)f.pts.visible=false;}}
// a rainbow: after rain, when the sun is out, look away from the sun
const bowC=document.createElement('canvas');bowC.width=512;bowC.height=256;
{const g=bowC.getContext('2d'),cols=['#ff3b3b','#ff9a2e','#ffe53b','#4fd66a','#3ba8ff','#5a5bff','#a44dff'];g.lineWidth=7;
  cols.forEach((c,i)=>{g.strokeStyle=c;g.beginPath();g.arc(256,256,236-i*6.5,Math.PI,0);g.stroke();});}
const bowMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bowC),transparent:true,opacity:0,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const bow=new THREE.Mesh(new THREE.PlaneGeometry(360,180),bowMat);bow.visible=false;bow.frustumCulled=false;scene.add(bow);
let bowK=0,toldBow=false;
// --- clouds: soft heaps that drift with the wind high over the town. White by day, lit pink and gold at sunset, dark at night; more of them, and greyer, when it rains. ---
const clouds=(function(){const NC=16,per=6,N=NC*per,mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,fog:false}),im=new THREE.InstancedMesh(lumpG[0],mat,N),d=new THREE.Object3D(),list=[];let sd=4242;const rr=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
  for(let c=0;c<NC;c++){const a=rr()*6.283,R=90+rr()*250,cx=Math.cos(a)*R,cz=Math.sin(a)*R,cy=68+rr()*40,big=.8+rr()*.9,blobs=[];
    for(let k=0;k<per;k++){const r=(11+rr()*11)*big;blobs.push([(k-(per-1)/2)*11*big+rr()*5,rr()*3-(Math.abs(k-(per-1)/2))*1.2,(rr()-.5)*12*big,r,rr()*6]);}list.push({x:cx,z:cz,y:cy,blobs});}
  im.frustumCulled=false;im.castShadow=false;im.receiveShadow=false;im.renderOrder=-1;scene.add(im);return{im,mat,list,d,NC,per};})();
function cloudStep(dt){const C=clouds,d=C.d,sp=.6+windS*.5,wn=Math.hypot(windX,windZ)||1,vx=(windX/wn||1)*sp,vz=(windZ/wn||0)*sp;let i=0;
  for(const c of C.list){c.x+=vx*dt;c.z+=vz*dt;if(c.x-pos.x>360)c.x-=720;else if(c.x-pos.x<-360)c.x+=720;if(c.z-pos.z>360)c.z-=720;else if(c.z-pos.z<-360)c.z+=720;
    for(const b of c.blobs){d.position.set(c.x+b[0],c.y+b[1],c.z+b[2]);d.rotation.set(0,b[4],0);d.scale.set(b[3],b[3]*.42,b[3]*.8);d.updateMatrix();C.im.setMatrixAt(i++,d.matrix);}}
  C.im.instanceMatrix.needsUpdate=true;C.im.count=Math.round(C.NC*(.7+.3*Math.max(rain,mist*.6)))*C.per;C.im.visible=mist<.85;
  const day=1-dark,g=1-.5*rain,h=skyU.cHor.value;C.mat.color.setRGB((.1+.9*day)*g,(.11+.89*day)*g,(.16+.84*day)*g);C.mat.emissive.setRGB(h.r*.32*(1-.6*rain),h.g*.3*(1-.6*rain),h.b*.3*(1-.6*rain));}
// --- cloud shadows: each cloud throws a big soft dark patch on the ground, straight down the line from the sun, so the patches drift
//     across the street with the clouds. Only in sunshine (not at night, in rain or fog), and only out of doors ---
const cloudShade=(function(){const c=cv(128,128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  const tex=new THREE.CanvasTexture(c),mat=new THREE.MeshBasicMaterial({color:0x0b1020,alphaMap:tex,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(geo,mat,clouds.NC);im.frustumCulled=false;im.renderOrder=1;im.count=0;scene.add(im);return{im,mat,d:new THREE.Object3D()};})();
function cloudShadeStep(){const S=cloudShade,sy=sunDir.y;const k=Math.max(0,Math.min(1,(sy-.12)/.25))*(1-rain)*(1-mist)*(1-dark);S.im.visible=k>.02&&!myRoom()&&!onBus;if(!S.im.visible)return;
  S.mat.opacity=.36*k;let i=0;const n=Math.round(clouds.NC*(.7+.3*Math.max(rain,mist*.6)));
  const wrap=(v,p0)=>p0+((((v-p0+70)%140)+140)%140)-70;                   // the sky is huge and the clouds far apart: fold their shadows into the 140 m around you so a few are always about
  for(let j=0;j<n;j++){const c=clouds.list[j],gx=wrap(c.x-sunDir.x/sy*c.y,pos.x),gz=wrap(c.z-sunDir.z/sy*c.y,pos.z);
    const w=c.blobs[0][3]*1.3;S.d.position.set(gx,.07,gz);S.d.rotation.set(0,c.blobs[0][4]*.3,0);S.d.scale.set(w*1.1,1,w*.7);S.d.updateMatrix();S.im.setMatrixAt(i++,S.d.matrix);}
  S.im.count=i;S.im.instanceMatrix.needsUpdate=true;}
// --- the seasons: every three days the street changes its colours. Spring has blossom, summer is green, autumn turns gold and red, winter frosts the roofs and trees. ---
const SEASONS=[{n:'春',leaf:[0x7fc46a,0xf3a9c6,0x66b05a],grass:[1,1.04,.96],roof:0,line:'春天到了：有些樹開滿粉紅色的花。'},{n:'夏',leaf:[0x55a04c,0x6cb354,0x458a43],grass:[1,1,1],roof:0,line:'夏天到了：到處綠油油的。'},
  {n:'秋',leaf:[0xd9772b,0xe0a030,0xb8472a],grass:[1.12,1.0,.72],roof:0,line:'秋天到了：樹葉變成金黃色和紅色。'},{n:'冬',leaf:[0xdfe8ee,0xc9d6dd,0xeef3f6],grass:[1.3,1.42,1.5],roof:.5,line:'冬天到了：樹和屋頂都結了一層白白的霜。'}];
let seasonIdx=-1,snowCover=0,snowShown=0;const seasonOf=()=>Math.floor(day/3)%4,snowC=new THREE.Color(0xf4f7fa);
function seasonStep(){const k=seasonOf();if(k===seasonIdx)return;const first=seasonIdx<0,S=SEASONS[k];seasonIdx=k;seasonLabel=S.n+' · ';
  leafM.forEach((m,i)=>m.color.setHex(S.leaf[i]));M.grass.color.setRGB(S.grass[0],S.grass[1],S.grass[2]);if(groundFx)groundFx.tufts.material.color.setRGB(S.grass[0],S.grass[1],S.grass[2]);
  for(const H of houses){const m=H.mats.roof;if(!m.userData.base)m.userData.base=m.color.clone();m.color.copy(m.userData.base).lerp(snowC,S.roof);}
  envDirty=true;if(!first)say('🍃 '+S.line);}
// a snowman in the park: someone builds it once enough snow has settled, and it melts with the snow
const snowman=(function(){const g=new THREE.Group(),w=new THREE.MeshStandardMaterial({color:0xf6f8fb,roughness:.9}),k=new THREE.MeshStandardMaterial({color:0x26272c,roughness:.8}),sp=(r,y,m,x,z)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);b.position.set(x||0,y,z||0);b.castShadow=true;g.add(b);return b;};
  sp(.42,.36,w);sp(.3,.92,w);sp(.21,1.36,w);[-1,1].forEach(q=>sp(.025,1.41,k,q*.075,.185));[.62,.86,1.08].forEach(y=>sp(.028,y+.06,k,0,y<.9?.36:.29));
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.035,.18,8),new THREE.MeshStandardMaterial({color:0xe8842e,roughness:.7}));nose.rotation.x=Math.PI/2;nose.position.set(0,1.35,.27);g.add(nose);
  [-1,1].forEach(q=>{const a=new THREE.Mesh(new THREE.CylinderGeometry(.012,.016,.5,5),new THREE.MeshStandardMaterial({color:0x5a3d28,roughness:.9}));a.position.set(q*.42,1.0,0);a.rotation.z=q*-1.1;g.add(a);});
  const sc=new THREE.Mesh(new THREE.TorusGeometry(.19,.045,6,14),new THREE.MeshStandardMaterial({color:0xc4553b,roughness:.8}));sc.rotation.x=Math.PI/2;sc.position.y=1.17;g.add(sc);
  g.position.set(21.6,0,20.6);g.rotation.y=.4;g.scale.setScalar(.01);g.visible=false;scene.add(g);return{g,k:0,told:false};})();
function snowmanStep(dt){const want=seasonIdx===3&&snowCover>.55?1:snowCover>.2&&snowman.k>0?snowman.k:0;snowman.k+=Math.max(-dt*.06,Math.min(dt*.25,want-snowman.k));const g=snowman.g;g.visible=snowman.k>.02;if(g.visible)g.scale.set(1,Math.max(.02,snowman.k),1);
  if(snowman.k>.95&&!snowman.told&&Math.hypot(pos.x-21.6,pos.z-20.6)<40){snowman.told=true;say('⛄ 公園裡有人堆了一個雪人！');}if(snowman.k<.05)snowman.told=false;}
// --- shooting stars: on clear nights one streaks across the sky now and then. Looking at one lifts your spirits a little ---
const meteor=new THREE.Mesh(new THREE.BoxGeometry(1,.6,.6),new THREE.MeshBasicMaterial({color:new THREE.Color(3,3,2.4),fog:false}));meteor.visible=false;meteor.frustumCulled=false;scene.add(meteor);
let meteorT=9,meteorNext=25,meteorSeen=0;const meteorA=new THREE.Vector3(),meteorV=new THREE.Vector3();
function meteorNow(front){if(front)camera.getWorldDirection(meteorV);const a=front?Math.atan2(meteorV.z,meteorV.x)+rnd(-.25,.25):Math.random()*6.28,b=a+rnd(1.6,2.4)*(Math.random()<.5?1:-1);meteorA.set(Math.cos(a)*260,front?rnd(110,150):rnd(170,230),Math.sin(a)*260).add(camera.position);meteorA.x-=Math.cos(b)*90;meteorA.z-=Math.sin(b)*90;
  meteorV.set(Math.cos(b)*180,-rnd(30,60),Math.sin(b)*180);meteorT=0;meteor.visible=true;}
function meteorStep(dt){if(meteorT>1.1){meteor.visible=false;if(dark>.75&&rain<.05&&mist<.1){meteorNext-=dt;if(meteorNext<=0){meteorNext=rnd(35,80);meteorNow();}}return;}
  meteorT+=dt;const k=meteorT/1.1;meteor.position.copy(meteorA).addScaledVector(meteorV,meteorT);meteor.lookAt(meteor.position.x+meteorV.x,meteor.position.y+meteorV.y,meteor.position.z+meteorV.z);meteor.rotateY(Math.PI/2);
  meteor.scale.set(26*Math.sin(Math.PI*Math.min(1,k)),1-k*.6,1-k*.6);
  if(k<.2&&!myRoom()&&performance.now()-meteorSeen>240000){pv3.copy(meteor.position).project(camera);if(pv3.z<1&&Math.abs(pv3.x)<.8&&Math.abs(pv3.y)<.8){meteorSeen=performance.now();say('🌠 流星！快許願！');}}}
function bowStep(dt){const want=wet>.25&&rain<.15&&mist<.1&&sunDir.y>.08&&dark<.4?1:0;bowK+=(want-bowK)*(1-Math.exp(-dt*.25));
  bow.visible=bowK>.02;if(!bow.visible){if(want===0&&bowK<.01)toldBow=false;return;}
  const L=Math.hypot(sunDir.x,sunDir.z)||1,dx=-sunDir.x/L,dz=-sunDir.z/L;bow.position.set(pos.x+dx*250,90-sunDir.y*120,pos.z+dz*250);bow.lookAt(pos.x,bow.position.y,pos.z);bowMat.opacity=bowK*.8;
  if(!toldBow&&bowK>.5){toldBow=true;say('彩虹！太陽光照到空中的小水滴，被分成紅橙黃綠藍靛紫。彩虹永遠在太陽的對面，背對太陽找找看。');}}
// going through a puddle fast throws water sideways: anyone standing close gets wet, and says so
const splashRing=new THREE.Mesh(new THREE.RingGeometry(.55,.75,20),new THREE.MeshBasicMaterial({color:0xcfe3f2,transparent:true,opacity:0,depthWrite:false}));splashRing.rotation.x=-Math.PI/2;splashRing.position.y=.05;splashRing.visible=false;scene.add(splashRing);
let ringT=0,splashAt=-9,toldSplash=false,whooshAt=-9;
function splashStep(dt){
  if(ringT>0){ringT-=dt;const k=1-ringT/.45;splashRing.scale.setScalar(.6+k*2.4);splashRing.material.opacity=.7*(1-k);if(ringT<=0)splashRing.visible=false;}
  const now=carClock,sp=ride?Math.abs(ride.v):Math.hypot(vel.x,vel.z);
  if(!onBus&&!ride&&sp>4&&now-whooshAt>2.5&&!myRoom())for(const n of people)if(!n.hidden&&!n.react&&n.phase==='go'&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<1.1){whooshAt=now;notify(n,'whoosh');break;}   // skating or running right past someone
  if(wet<.3||onBus||sp<2.5||jumpY>.05||now-splashAt<.8||(ride&&ride.S.water))return;
  for(const m of puddles.children){const dx=pos.x-m.position.x,dz=pos.z-m.position.z;if(dx*dx+dz*dz>m.scale.x*m.scale.x)continue;
    splashAt=now;splashRing.position.x=pos.x;splashRing.position.z=pos.z;splashRing.visible=true;ringT=.45;noise(.22,ride?700:1100,.7,ride?.3:.16);
    const reach=ride?3.2:1.8;let hit=0;for(const n of people)if(!n.hidden&&!n.lie&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<reach){notify(n,'splash',ride);hit++;}
    if(!toldSplash){toldSplash=true;say('嘩啦！你衝過水坑，水往兩邊噴。'+(hit?'':'旁邊有人的話會被濺濕，對方會不高興。'));}
    return;}}
function updateWeather(dt){
  splashStep(dt);cloudStep(dt);bowStep(dt);fwStep(dt);meteorStep(dt);seasonStep();snowmanStep(dt);windStep(dt);marketStep();
  wet+=((rain>.5?1:0)-wet)*(1-Math.exp(-dt*(rain>.5?.05:.012)));
  puddles.visible=wet>.04;puddleMat.opacity=Math.min(.8,wet);if(puddles.visible)puddleMat.emissive.copy(skyU.cHor.value).multiplyScalar(.5);   // a puddle is a little mirror: it shows the colour of the sky
  if(wet>.5)toldDry=false;else if(!toldDry&&wet<.06&&rain<.1){toldDry=true;say('地上的水坑乾了：水變成看不見的水蒸氣，飄到空氣裡去了。');}
  if(!nextWx)planWx();rainT-=dt;if(rainT<=0){const nx=nextWx;if(nx===wx){rainT=rnd(120,260);planWx();}else setWeather(nx);}             // the weather to come is decided ahead of time, so there can be a forecast
  mist+=((fogOn?1:0)-mist)*(1-Math.exp(-dt*.5));
  flash*=Math.exp(-dt*10);if(flash2>0){flash2-=dt;if(flash2<=0)flash=.8;}          // a flash flickers twice
  if(boltShow>0){boltShow-=dt;if(boltShow<=0)bolt.visible=false;}
  const snow=seasonIdx===3;                                                // in winter what falls is snow: slow, white, no thunder, and it settles
  if(storm&&rain>.5&&!snow){boltT-=dt;if(boltT<=0){boltT=rnd(7,18);strike();}}
  snowCover=Math.max(0,Math.min(1,snowCover+(snow&&rain>.3?dt*.012*rain:-dt*(snow?.004:.05))));{const e=snowCover*.62*(1-dark*.82);if(Math.abs(e-snowShown)>.01||(!e&&snowShown)){snowShown=e;M.grass.emissive.setRGB(e,e*1.03,e*1.08);M.sand.emissive.setRGB(e*.5,e*.52,e*.55);if(groundFx)groundFx.tufts.material.emissive.setRGB(e*.8,e*.83,e*.87);for(const H of houses)H.mats.roof.emissive.setRGB(e*.9,e*.93,e*.97);for(const m of leafM)m.emissive.setRGB(e*.35,e*.36,e*.38);}}
  rain+=((rainOn?1:0)-rain)*(1-Math.exp(-dt*.8));
  {const w=Math.max(rain,wet);M.asphalt.roughness=.85-.5*w;M.concrete.roughness=.9-.4*w;}               // wet ground shines
  rainPts.visible=rain>.03;if(!rainPts.visible)return;
  rainPts.material.opacity=(snow?.95:.4)*rain;rainPts.material.color.setHex(snow?0xffffff:0xbfd4e6);rainPts.position.set(pos.x,0,pos.z);
  const wx2=snow?.02:windX*.045,wz2=snow?.02:windZ*.045,fall=snow?1.9:15,len=snow?.07:.45,tt=performance.now()*.001;
  for(let i=0;i<RN;i++){const k=i*6;let x=rPos[k]+windX*dt*.6+(snow?Math.sin(tt*1.3+i)*dt*.5:0),y=rPos[k+1]-fall*dt*(snow?.7+(i%5)*.15:1),z=rPos[k+2]+windZ*dt*.6+(snow?Math.cos(tt*1.1+i*1.7)*dt*.5:0);if(x>16||x<-16||z>16||z<-16){x=rnd(-16,16);z=rnd(-16,16);}
    if(y<0||(use.umbrella&&!ride&&y<2.4&&Math.hypot(x,z)<1.15)||(y<RH+.3&&roomAt(pos.x+x,pos.z+z))){x=rnd(-16,16);y=rnd(8,12);z=rnd(-16,16);}   // your umbrella and the roofs keep the rain out
    rPos[k]=x;rPos[k+1]=y;rPos[k+2]=z;rPos[k+3]=x+.03+wx2;rPos[k+4]=y+len;rPos[k+5]=z+wz2;}
  rGeo.attributes.position.needsUpdate=true;
}
