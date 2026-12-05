/* ---------- main loop ---------- */
const prof={people:0,world:0,physics:0,steps:0,frames:0};
let last=performance.now(),frame=0,slow=0,tipObj=null,acc=0,bakeAt=0,bakeClock=clock,autoT=1;
function tick(now){
  requestAnimationFrame(tick);
  const dt=Math.max(.001,Math.min(.05,(now-last)/1000));last=now;frame++;const t=now/1000;
  // time passes
  if(!sliding){clock+=dt*SPEEDS[speedIdx][0];if(clock>=24){clock-=24;day++;sickRoll();say('新的一天：星期'+DOW[day%7]+(isWeekend()?'。今天放假，大家不用上班。':'。')+shopDayEnd()+bankDayEnd());}}
  applyTime();
  if(frame%20===0&&!sliding)slider.value=clock;
  let dc=Math.abs(clock-bakeClock);dc=Math.min(dc,24-dc);
  if(dc>.2&&t-bakeAt>3.5)envDirty=true;
  // you
  padStep(dt);
  const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+joy.y+pad.y;
  const s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x+pad.x;
  if(keys.ArrowLeft)yaw+=1.9*dt*lookK();if(keys.ArrowRight)yaw-=1.9*dt*lookK();
  const sp=moveSpeed(dt,Math.abs(f)+Math.abs(s)),sn=Math.sin(yaw),cs=Math.cos(yaw);
  let tx=(-sn*f+cs*s),tz=(-cs*f-sn*s);const tl=Math.hypot(tx,tz);if(tl>1){tx/=tl;tz/=tl;}
  if(!playerStep(dt,f,s)){
  windPushStep(sp>0&&tl>.05);const e=1-Math.exp(-dt*10);vel.x+=(tx*sp+windPush.x-vel.x)*e;vel.z+=(tz*sp+windPush.z-vel.z)*e;
  const nx=pos.x+vel.x*dt;if(!blocked(nx,pos.z))pos.x=nx;else vel.x=0;
  const nz=pos.z+vel.z*dt;if(!blocked(pos.x,nz))pos.z=nz;else vel.z=0;
  const v=Math.hypot(vel.x,vel.z);bob+=v*dt*3.6;
  {const base=camera.aspect<1?82:68,want=scope&&aloft?(camera.aspect<1?26:20):base+(v>2.6?7:0);if(Math.abs(camera.fov-want)>.1){camera.fov+=(want-camera.fov)*Math.min(1,dt*6);camera.updateProjectionMatrix();}}   // the view widens a little when you run
  if(v>.6&&jumpY===0){const sn2=Math.floor(bob*2/Math.PI);if(sn2!==stepNo){stepNo=sn2;sfxStep();}}
  camera.position.set(pos.x,pos.y+(reduce?0:Math.sin(bob*2)*.018*Math.min(1,v)),pos.z);
  camera.rotation.set(pitch,yaw,0);camera.position.y+=(aloft===true?TOWER_Y:aloft?aloft.y:0)+jumpY-crouchK*.72-waterDepth()+(waterDepth()>1?Math.sin(t*2.2)*.05:0);}
  camera.updateMatrixWorld();carryHeld();thirdCam(dt,t);fishStep(dt,t);emoteStep(dt);crouchStep(dt);kiteStep(dt,t);smokeStep(dt);valetStep();crashStep(dt);waypointStep();sickStep();dirtStep(dt);npcKiteStep(dt,t);findQuest();raceStep();starStep();volleyStep(Math.min(dt,.1));leashStep();fleaStep(t);cloudShadeStep();ambStep(Math.min(dt,.1),t);courierStep(Math.min(dt,.1),t);promoSignStep();bankStep(dt);farStep(dt);hireStep(dt);speedCamStep(dt);mimiStep(Math.min(dt,.1),t);boothStep();kioskStep(t);if(frame%8===0)updateActs();if(use.phone&&frame%10===0)drawMap();$('radar').hidden=!radarOn||!!use.phone;if(radarOn&&!use.phone&&frame%3===0)drawMap(true);if(frame%15===0){hudStats();updateAudio();}
  // the people, then the physics in small fixed steps
  const p0=performance.now();
  for(const n of people)updNPC(n,dt,t);
  const p1=performance.now();
  updateDoors(dt);updateCars(dt);updateParked(dt);washStep(dt,t);hoseStep(dt,t);muralStep();houseWashStep(dt);stoolStep();hostStayStep(dt);sparkStep(dt,t);showerStep(dt,t);updateWeather(dt);seaStep(dt,t);updatePets(dt,t);updateFar(dt,t);swingStep(dt,t);swingFlyStep(dt);steamStep(t);updateCat(dt,t);updateFlies(dt,t);updateCyclist(dt,t);patrolStep(dt,t);updateVendors(t);updateBusker(dt,t);updateGulls(dt,t);
  autoT+=dt;if(autoT>.5){autoT=0;autoHome();}
  const p2=performance.now();
  acc+=dt;let steps=0;while(acc>=PH&&steps<14){physStep(PH);acc-=PH;steps++;}if(steps===14)acc=0;
  syncBalls(dt);
  const p3=performance.now();prof.people+=p1-p0;prof.world+=p2-p1;prof.physics+=p3-p2;prof.steps+=steps;prof.frames++;   // where the time goes (read with __room.prof)
  // lights that live
  const AS=activeHouse.S,AD=activeHouse.dev,k=AS.neon?1:0;for(const d of AD.neons){d.l1.intensity=k*(.3+.2*dark);d.l2.intensity=k*(.18+.12*dark);}
  for(const d of AD.tvs){if(AS.tv){if(frame%3===0)drawTV(d,t,AS.ch||0);d.light.intensity=(.18+.12*dark)*(1+Math.sin(t*5.3)*.08+Math.sin(t*13.1)*.05);}else d.light.intensity=0;}
  if(dust.visible){const p=dGeo.attributes.position;for(let i=0;i<DN;i++){let y=p.getY(i)+Math.sin(t*.4+i)*.0006-.0004;if(y<.15)y=2.3;p.setY(i,y);p.setX(i,p.getX(i)+Math.cos(t*.3+i*1.7)*.0005);}p.needsUpdate=true;}
  exposure+=(exposureTarget-exposure)*(1-Math.exp(-dt*3));
  if(envDirty){envTimer+=dt;if(frame<3||envTimer>.12){bakeEnv();envDirty=false;bakeAt=t;bakeClock=clock;}}
  // what am I pointing at?
  if(frame%6===0){const o=isTouch?null:(locked||padLive()?pick(0,0):pick(hoverNdc.x,hoverNdc.y));
    if(o!==tipObj){tipObj=o;const tip=$('tip');tip.hidden=!o;if(o)tip.textContent=o.userData.tip||('點一下：開關'+o.userData.label);canvas.style.cursor=o?'pointer':'grab';}
    else if(o&&frame%10===0){const t2=o.userData.tip||('點一下：開關'+o.userData.label),tip=$('tip');if(tip.textContent!==t2)tip.textContent=t2;}   // a hint that changes after you click (the TV channel) stays up to date
    $('cross').style.opacity=locked||padLive()?1:0;}
  mirrorStep();rearStep();
  if(composer){finalPass.uniforms.exposure.value=exposure;finalPass.uniforms.time.value=t%10;composer.render();}
  else{renderer.toneMappingExposure=exposure;renderer.render(scene,camera);}
  // if the device struggles, draw fewer pixels so walking stays smooth
  if(frame>90){slow=dt>.034?slow+1:Math.max(0,slow-1);if(slow>45&&pr>.75){pr=Math.max(.75,pr-.25);slow=0;resize();}}
}
scene.traverse(o=>{if(o.material&&'envMapIntensity' in o.material)o.material.envMapIntensity=.45;});
// things that stand outside take much more of their light from the sky
[M.grass,M.asphalt,M.concrete,M.paint,M.sand,M.bark,M.crown,M.crown2,M.steel].concat(houses.flatMap(H=>[H.mats.ext,H.mats.roof,H.mats.doorLeaf])).forEach(m=>{m.envMapIntensity=2.2;});
M.water.envMapIntensity=1.2;dyn.traverse(o=>{if(o.material&&'envMapIntensity' in o.material)o.material.envMapIntensity=1;});
// photo mode: everything on screen goes away so you can take a clean picture
function photo(on){document.body.classList.toggle('photo',on);$('bPhotoEnd').hidden=!on;$('bShot').hidden=!on;$('shotNote').hidden=true;if(on){$('panel').hidden=true;$('bSet').setAttribute('aria-expanded',false);}}
$('bPhoto').onclick=()=>photo(true);$('bPhotoEnd').onclick=()=>photo(false);
addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)photo(!document.body.classList.contains('photo'));else if(e.code==='Enter'&&document.body.classList.contains('photo'))snap();});
// taking pictures: a shot counts when its subject is in the frame, close enough, and (for some) happening right now
const album={};const sv3=new THREE.Vector3(),shotRay=new THREE.Raycaster(),shotBlock=houses.map(H=>H.shell);
const SHOTS=[['燈塔',()=>[WORLD.isle.x,6,WORLD.isle.z],120],['碼頭',()=>[20.2,.5,-19],40],['夕陽商店',()=>{const H=houses.find(h=>h.lot.tpl==='shop');return[(H.x0+H.x1)/2,1.5,(H.z0+H.z1)/2];},26],
  ['籃球架',()=>[19.2,2.5,23.4],18],['小橘（貓）',()=>[cat.x,.3,cat.z],9],['小黃（狗）',()=>[pets[0].x,.4,pets[0].z],9],
  ['夜市的燈籠',()=>[27.3,2,-7.6],28,()=>marketOn],['煙火',()=>{const f=FW.find(q=>q.t<1.6);return f?[f.geo.attributes.position.getX(0),f.geo.attributes.position.getY(0),f.geo.attributes.position.getZ(0)]:null;},400,()=>fwOn],
  ['彩虹',()=>[bow.position.x,bow.position.y,bow.position.z],900,()=>bow.visible&&bowK>.4],['日落',()=>[pos.x+sunDir.x*200,1.6+sunDir.y*200,pos.z+sunDir.z*200],900,()=>sunDir.y>-.02&&sunDir.y<.16&&clock>12]];
function snap(){const fl=$('flash');fl.style.transition='none';fl.style.opacity=.85;requestAnimationFrame(()=>{fl.style.transition='opacity .4s';fl.style.opacity=0;});tone(2200,.03,.2,'square');setTimeout(()=>noise(.06,3000,1,.2),40);
  camera.updateMatrixWorld();let got=null,seen=null;
  for(const S of SHOTS){if(S[3]&&!S[3]())continue;const p=S[1]();if(!p)continue;const d=Math.hypot(p[0]-camera.position.x,p[2]-camera.position.z);if(d>S[2])continue;sv3.set(p[0],p[1],p[2]).project(camera);
    if(sv3.z>1||Math.abs(sv3.x)>.75||Math.abs(sv3.y)>.8)continue;
    if(S[2]<300){if(myRoom())continue;                                             // it has to be really in view: not from indoors, and nothing solid in the way
      sv3.set(p[0]-camera.position.x,p[1]-camera.position.y,p[2]-camera.position.z);const L=sv3.length();shotRay.set(camera.position,sv3.divideScalar(L));shotRay.far=Math.max(.5,L-3.5);
      if(shotRay.intersectObjects(shotBlock,true).some(h=>h.object.visible&&h.object.material&&!h.object.material.transparent))continue;}
    seen=S[0];if(!album[S[0]]){got=S[0];break;}}
  let posed=0,shy=0;const now=performance.now()/1000,fresh=[],PT=stats.portraits||(stats.portraits={}),newP=m=>{if(!PT[m.o.name]){PT[m.o.name]=1;fresh.push(m.o.name);}};   // someone smiling for you: their portrait goes in your album                                           // anyone close and in the frame notices the camera
  for(const m of people){if(m.hidden||m.lie||m.react||(m.shotAt&&m.shotAt>now-20))continue;const d=Math.hypot(m.pos.x-camera.position.x,m.pos.z-camera.position.z);if(d>7)continue;
    sv3.set(m.pos.x,1.2,m.pos.z).project(camera);if(sv3.z>1||Math.abs(sv3.x)>.8||Math.abs(sv3.y)>.9)continue;m.shotAt=now;m.shots=(m.shots||0)+1;
    if(m.guard)react(m,'執勤中，不過拍一張沒關係。',2,null);
    else if(m.o.playful>.55&&m.mood>.4){react(m,m.shots>2?'又要拍？好啦，耶！':'耶！拍好看一點喔！',2.4,'wave');m.like=Math.min(5,m.like+.1);posed++;newP(m);}
    else if(m.like>=2){react(m,'是你啊，拍吧拍吧。',2,null);posed++;newP(m);}
    else{react(m,m.shots>2?'就說不要拍了！':'欸…不要亂拍我啦。',2.2,m.shots>2?'glare':'startle');m.like=Math.max(-5,m.like-(m.shots>2?.5:.1));m.mood-=.04;shy++;}}
  const n=$('shotNote');n.hidden=false;
  const pTxt=fresh.length?'📷 拍到'+fresh.join('、')+'的照片！鄰居照片 '+Object.keys(PT).length+' 張。跟對方說話可以把照片送給對方。':'';
  if(!got&&(posed||shy)){n.textContent=pTxt||(posed&&shy?'喀嚓。有人對鏡頭擺姿勢，也有人不想被拍。':posed?'喀嚓。對方對著鏡頭笑了。':'喀嚓。對方不太想被拍，一直拍會被討厭。');clearTimeout(snap.t);snap.t=setTimeout(()=>{n.hidden=true;},3200);return;}
  if(got){album[got]=1;const k=Object.keys(album).length;cash+=25;sfxCoin();const all=k===SHOTS.length;if(all)cash+=250;n.textContent='📸 拍到「'+got+'」！相簿 '+k+'/'+SHOTS.length+'，+$25'+(all?'。相簿全部集滿，再加 $250！':'')+(pTxt?'　'+pTxt:'');}
  else n.textContent=seen?'「'+seen+'」已經在相簿裡了。':'喀嚓。這張沒有拍到相簿裡的主題（要把它放在畫面中間、夠近）。';
  clearTimeout(snap.t);snap.t=setTimeout(()=>{n.hidden=true;},3200);}
$('bShot').onclick=snap;
// picture quality: fewer pixels, a smaller shadow picture and no glow make slow devices run smoother
const QUAL=[['高',2,2048,true],['中',1.25,1024,true],['低',.8,512,false]];let qIdx=0;
$('bQual').onclick=()=>{qIdx=(qIdx+1)%3;const Q=QUAL[qIdx];$('bQual').textContent='畫質：'+Q[0];
  pr=Math.min(window.devicePixelRatio||1,Q[1]);sun.shadow.mapSize.set(Q[2],Q[2]);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
  if(groundFx){const k=[1,.5,.12][qIdx];groundFx.tufts.count=Math.round(groundFx.nT*k);groundFx.flowers.count=Math.round(groundFx.nF*k);}   // fewer tufts of grass on the lower settings
  if(composer)composer.passes[1].enabled=Q[3];resize();};
if(loadGame()){slider.value=clock;say('歡迎回來！已經接著上次的進度。');}
applySwitches();applyTime();houses.forEach(H=>H.dev.tvs.forEach(d=>drawTV(d,0)));
// one-off tidy-up once the world is built: things too small to leave a visible shadow (door handles, porch lamps, little signs) stop being drawn into the shadow map.
// People are left alone: their hands and feet are small too, but they belong to a shadow you do look at.
{const skip=new Set(people.map(n=>n.root));skip.add(me.root);const sz=new THREE.Vector3(),sc=new THREE.Vector3();let off=0;scene.updateMatrixWorld(true);
  const walk=o=>{if(skip.has(o))return;if(o.isMesh&&o.castShadow&&!o.isInstancedMesh&&o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();o.geometry.boundingBox.getSize(sz);o.getWorldScale(sc);if(Math.max(sz.x*sc.x,sz.y*sc.y,sz.z*sc.z)<.3){o.castShadow=false;off++;}}for(const c of o.children)walk(c);};walk(scene);window.__shadowOff=off;}
window.__room={payOwed,bankWire,bankPhone,bankStep,bankQueue,fine,bankMenu,bankPut,bankTake,bankDayEnd,bankDue,bankTip,bankSave,bankLoad,bankUser,BANK_AT,get bankV(){return bank;},set bankV(v){bank=v;},hirePass,get passDay(){return hirePassDay;},hireJob,hireMenu,BIKE_DOCKS,hireRent,hireStep,hireFee,hireSave,hireLoad,hireTip,hireBike,get hireV(){return hire;},set hireV(v){hire=v;},farStep,farStats,farBake,get farOff(){return farOff;},set farOff(v){farOff=!!v;farT=0;},shopSold,shopDayEnd,shareBuy,sharePromo,shareText,shareSave,shareLoad,shopMenu,promoSignStep,get promoSign(){return promoSign;},get shareV(){return{p:shopPartner,s:shopSales,y:shopYest,yp:shopYestPay,pd:shopPromoDay};},amb,ambStep,courierTalk,myHome,get homeOwnedV(){return homeOwned;},set homeOwnedV(v){homeOwned=v;},brain,inHouse,parcelAt,parcelTaken,KEPT,parcelTip,parcelKeep,todoList,orderLoad,get cashV(){return cash;},set cashV(v){cash=v;stCash=v;},get bagV(){return bag;},orderMenu,mineParcel,openParcel,orderSave,get mailOrder(){return mailOrder;},set mailOrder(v){mailOrder=v;},HOME1,COURIER,PARCELS,courierStep,updateCars,hostStayStep,get sitStay(){return sitStay;},stoolStep,stoolKicked,APT_WASH,houseWashStep,washlineDone,washTake,washTip,washShow,LAUNDRY,get LAUNDRY_IM(){return LAUNDRY_IM;},muralStep,hoseSpray,hoseWet,hoseStep,get hoseOn(){return hoseOn;},dentParked,dentConfess,get tvLeft(){return tvLeft;},forgotStep,startForgot,get forgot(){return forgot;},carDanger,hangPhoto,hungPhoto,syncPhotos,givePhoto,snap,sparkle,SPARK,sparkStep,hoseWash,washStep,washHelp,rinseMe,showerStep,get SHOWER(){return SHOWER;},get meSandy(){return meSandy;},getGuide,homeMenu,evict,mailStep,get homeRented(){return homeRented;},set rentDaySet(v){rentDay=v;},get mailBoxL(){return mailBox;},lieDown,cozy,guestDecorStep,set homeOwned(v){homeOwned=v;},liftDecor,dropDecor,decorSpotOk,get decorHeld(){return decorHeld;},decorAt,decorOwn,decorG,jolt,carryHello,jump,BADGES,carryKind,carryG,set meYaw(v){meYaw=v;},get meYaw(){return meYaw;},updNPC,updateSignal,gameOn,gameStep,gameW,get game(){return game;},HOOP,get baskets(){return baskets;},set baskets(v){baskets=v;},PSTORIES3,onSidewalk,camAhead,get buddyUmb(){return buddyUmb;},alarmMenu,alarmRing,get alarmH(){return alarmH;},speedCamStep,SPEEDCAM,camFlashes,get mailBoxN(){return mailBox.length;},cookMenu,visitStep,forgotStep,startForgot,get forgot(){return forgot;},houseKeys,doorLocked,lockedDoor,food,eatFood,giveFood,hungry,PSTORIES2,faintStep,faintTalk,callAmbFor,get faintWho(){return faintWho;},set faintAtSet(v){faintAt=v;},PSTORIES,mimi,mimiStep,MIMI_AT,offer,ringBell,kioskMenu,KIOSK,kiosk,boothMenu,BOOTH,booth,myBday,myBdayParty,myBdayStep,passingHello,dropCan,get cans(){return cans;},set cansSet(v){cans=v;},onBikeLane,familyStep,mates,cyclists,deliverStart,deliverStep,buySnack,amb,ambStep,rushK,cloudShade,cloudShadeStep,datePair,dateNow,dateStep,REL,fleaMenu,fleaStep,fleaOn,set fleaForceSet(v){fleaForce=v;},fleaG,leash,leashStep,volleyStep,vg,vball,VNET,vPlayers,emoteStep,dance,endGoal,busker,audienceStep,OUTINGS,neighbourChat,WEEKLY,weeklyNow,weeklyToday,choose,tvClick,TVCH,tvFav,partyHost,partyHostOf,partyGuest,partyStep,balloons,clerkSpot,clerkCustomer,clerkServe,clerkStep,set clerkDaySet(v){clerkDay=v;},seatTaken,sitDown,nearSeat,slotSave,slotLoad,slotInfo,slotMenu,BRANCHES,scatterBranches,branchStep,get branchBag(){return branchBag;},windPush,windPushStep,get windXZ(){return[windX,windZ];},typhoonStep,typhoonNow,get typhoonDay(){return typhoonDay;},set typhoonDaySet(v){typhoonDay=v;},get windS(){return windS;},onShift,bagMenu,giveFish,get fishBag(){return fishBag;},set fishBagSet(v){fishBag=v;},set drinksSet(v){drinks=v;},ROOF,nearLadder,climbRoof,roofBlocked,roofStep,get onRoof(){return onRoofTop;},mailStep,mailbox,get mailBox(){return mailBox;},set mailDaySet(v){mailDay=v;},carLights,get rainNow(){return rain;},steamStep,fridge,swingJump,swingFlyStep,get swingFly(){return swingFly;},get seat(){return seat;},get jumpY(){return jumpY;},swingStep,swings,freeAct,phoneFriendsHas:n=>phoneFriends().includes(n),speak,get voiceN(){return voiceN;},farFx,updateFar,breakdown,brokeStep,get brokeCar(){return brokeCar;},wallet,walletDrop,walletStep,parkStep,litterNpc,LITTER,litterStep,get litterBag(){return litterBag;},get litterDone(){return litterDone;},tidyStep,get tidied(){return tidied;},get rearDraws(){return rearDraws;},cab,lookBy,get yaw(){return yaw;},set pitchSet(v){pitch=v;},pad,padStep,toggleView,get cabin(){return cabin;},myWin,moveSpeed,inSea,set stamSet(v){stam=v;},sickRoll,sickStep,get sickWho(){return sickWho;},sickTalk,buySnack,headGeo,BB,wpRoute,setWaypoint,waypointStep,get waypoint(){return waypoint;},wpBeam,set heatSet(v){heat=v;heatAt=performance.now();},todoList,todoMenu,riderStep,get crash(){return crash;},crashStep,crashWith,windU,valet,callCar,valetStep,phoneMenu,clothesMenu,wearRail,get wearOwned(){return wearOwned;},get outfit(){return outfit;},mirrors,get mirrorOn(){return mirrorOn;},get mirrorDraws(){return mirrorDraws;},setHair,nextHair,interact,pickAt:pick,buyCoffee,clouds,inviteStep,get invite(){return invite;},set inviteAtSet(v){inviteAt=v;},phoneMenu,phoneFriends,musicScene,newsLines,newsStep,nextRadio,moveQuest,moveBoxes,pcar,patrolStep,ticket,set heatSet(v){heat=v;heatAt=performance.now();},snowman,get snowCover(){return snowCover;},seasonStep,get season(){return seasonIdx;},wear,THREE,set stallOwn(v){stallOwned=v;},set stallTillSet(v){stallTill=v;},buySnack,stallStep,stallEarn,get stall(){return{own:stallOwned,till:stallTill,sold:stallSold};},trashTruck,get trashCall(){return trashCall;},set trashDay(v){trashDay=v;},set sigSet(v){sigCars=v;},set jSet(v){jE=jW=v;},get sig(){return [sigCars,jE,jW];},cyclist,updateCyclist,seaFx,flies,updateFlies,toggleScope,get scope(){return scope;},climbTower,nearTower,get aloft(){return aloft;},smokeStep,parcelQuest,setCarKind,get carKind(){return carKind;},groundFx,makePerson,person,helpStep,set stamSet(v){stam=v;},get drinksN(){return drinks;},talkFn:talk,get wetK(){return wet;},dirtStep,showDirt,get carDirt(){return carDirt;},set carDirtSet(v){carDirt=v;},plantSpots,colliders,shopOff,shopMenu,get rep(){return rep;},set repSet(v){rep=v;},get heat(){return heat;},utility,GOALS,lieDown,standUp,nearBed,set carDmgSet(v){carDmg=v;},set homeSet(v){homeOwned=v;},toggleCrouch,get crouch(){return crouch;},get crouchK(){return crouchK;},liftMenu,doLift,meteor,meteorNow,meteorStep,camera,STORIES,GARDEN,gardenBeds,get clock(){return clock;},set clock(v){clock=v;envDirty=true;},people,bodies,G,houses,notify,findPath,scene,M,cars,setRain,rides,marks,bag,use,addRep,offer,LOST_AT,stats,trackStats,showStats,finishQuest,refuel,atPump,PUMP,getIn,getOut,rideStep,fishing,fishStep,get carDmg(){return carDmg;},smoke,askWalk,buddyStep,buddyLine,get buddy(){return buddy;},forecast,rel,relOf,REL,keys,citizenStep,busker,updateBusker,set buskForce(v){buskForce=v;},get buskOn(){return buskOn;},parked,updateParked,snap,album,SHOTS,photo,npcKites,npcKiteStep,SHELLS,shellStep,get shells(){return shells;},kite,kiteStep,get kiteH(){return kiteH;},giftStep,gifted,iceVan,buyIce,nearVan,showGuide,FISH,fishGot,onIsle,WORLD,vendors,carUp,applyTune,tuneMenu,SEA_RACE,SEA_START,startFare,rideQuest,updateDoors,chatLines,get market(){return marketOn;},set marketForce(v){marketForce=v;},marketBuy,busAt,treeTops,cat,updateCat,CAT_AT,askFavor,set favorAt(v){favorAt=v;},get daily(){return daily;},dailyStep,get day(){return day;},set day(v){day=v;},wave,dance,emoteStep,get emote(){return emote;},gulls,updateGulls,scareGulls,decorG,decorOwn,showDecor,buyHome,get homeOwned(){return homeOwned;},doors,rideHit,STARS,starGot,starStep,inWorld,startRace,raceStep,RACE,FLAG,storyQuest,drawMap,paperQuest,saveGame,repaint,waterQuest,setGoal,ACT,updNPC,moveSpeed,toggleItem,boarding,roomAt,taxi,hail,canHail,dogQuest,updatePets,blocked,findQuest,get quest(){return quest;},set quest(v){quest=v;},setWeather,strike,puddles,puddleMat,get wind(){return{x:windX,z:windZ,s:windS};},set windForce(v){windForce=v;},physStep,get fw(){return{on:fwOn,count:fwCount,live:FW.filter(f=>f.t<2.6).length};},set fwForce(v){fwForce=v;},bow,sunDir,splashStep,vel,get wx(){return{wet,wx,rain,mist,flash,storm,bolt:bolt.visible};},updateWeather,prof,renderer,get onBus(){return onBus;},boardBus,leaveBus,nearBus,updateCars,get cash(){return cash;},set cash(v){cash=v;},get pos(){return pos;},busAt,updateCars,ROUTES,neighbourChat,rideQuest,passingHello,shopMenu,pets,get heat(){return heat;},get music(){return{trk:trkName,step:stepNo16,ac:AC&&AC.state};},talk,get q(){return{ride:ride&&ride.kind,cash,rep,drinks,stam,heat,quest:quest&&quest.text,talk:talkN&&talkN.o.name};},buyDrink,setView,nextOutfit,waterDepth,get third(){return third;},me,get fish(){return{fish,fishBag,fishCount,baskets,day};},do:{fishing,horn,lieDown,jump,pickUp,putDown,throwHeld,sitDown,standUp,getIn,getOut,toggleItem},get st(){return{held:held&&held.name,seat:seat&&seat.k,jumpY,ride:ride&&ride.kind,bag:Object.keys(bag).join('+')};},rebake:()=>{envDirty=true;envTimer=1;},userTv,userLamp,kick,ACT,colliders,pboxes,rooms,doors,go:(x,z,y)=>{pos.x=x;pos.z=z;if(y!=null)yaw=y;}};
requestAnimationFrame(tick);
