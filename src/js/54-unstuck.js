/* ---------- unstuck: a way back to somewhere you can move again ---------- */
// While you walk about freely, the game remembers the places you stood (and where your vehicle rolled) about once a second.
// "Unstuck" (Backspace, the button under Settings, or the red button that appears by itself when you seem to be stuck) puts you
// back on the newest of those places that is still free. Press it again soon after and it takes you further back each time;
// with nothing left to go back to it looks in rings around you, and the very last resort is where the game starts.
const SAFE_N=40,safeTrail=[],rideTrail=[];
let trailT=0,stuckT=0,stuckX=0,stuckZ=0,stuckRide=null,stuckHintAt=-1e9,stuckShowT=0,unstuckAt=-1e9,unstuckN=0;
const dryAt=(x,z)=>z>=WORLD.shore+.3||onPier(x,z,.2)||onIsle(x,z,.4);
// could you stand here? The same walls as blocked(), but it does not matter where you are standing now
function spotBlocked(x,z){
  if(!inWorld(x,z,PR)&&!onIsle(x,z,PR+.3)&&!onPier(x,z,.2))return true;
  if(!dryAt(x,z)||skateFloor(x,z)>.05)return true;
  for(const d of doors){const c=doorArea(d);if(x>c[0]-PR&&x<c[1]+PR&&z>c[2]-PR&&z<c[3]+PR)return true;}
  for(const c of colliders)if(x>c[0]-PR&&x<c[1]+PR&&z>c[2]-PR&&z<c[3]+PR)return true;
  for(const rd of rides){const fx=Math.cos(rd.h),fz=-Math.sin(rd.h);for(const k of rd.S.pts)if(Math.hypot(x-rd.x-fx*k,z-rd.z-fz*k)<rd.S.R+PR)return true;}
  for(const c of cars){if(!c.on)continue;const q=c.box;if(x>q[0]-PR&&x<q[1]+PR&&z>q[2]-PR&&z<q[3]+PR)return true;}
  for(const n of people)if(!n.hidden&&!n.lie&&Math.hypot(x-n.pos.x,z-n.pos.z)<.5)return true;
  return false;}
// free to stand on AND free to walk away from: at least 5 of the 8 directions a step away are open too
function footFree(x,z){if(spotBlocked(x,z))return false;let n=0;for(let i=0;i<8;i++){const a=i*Math.PI/4;if(!spotBlocked(x+Math.cos(a)*.7,z+Math.sin(a)*.7))n++;}return n>=5;}
// the nearest free place in rings around a point: first in the same room (or outdoors if you are outdoors), then anywhere outdoors, then anywhere at all
function ringFree(x,z,minD,here){if(here===undefined)here=roomAt(x,z);
  for(const pass of[0,1,2])for(const r of[.8,1.2,1.6,2.2,3,4,5,6.5,8,10,13,16,20]){if(r<(minD||0))continue;
    for(let i=0;i<16;i++){const a=i*Math.PI/8+r,cx=x+Math.cos(a)*r,cz=z+Math.sin(a)*r,rm=roomAt(cx,cz);
      if(pass===0&&rm!==here)continue;if(pass===1&&rm)continue;if(footFree(cx,cz))return{x:cx,z:cz,yaw:null};}}
  return null;}
// could this vehicle sit here? (the same things rideHit() minds, without the bumps and the talking)
function rideSpotFree(r,x,z,h){const fx=Math.cos(h),fz=-Math.sin(h),R=r.S.R;
  for(const k of r.S.pts){const cx=x+fx*k,cz=z+fz*k;
    if(r.S.water){const P=WORLD.pier;if(WORLD.rafts.some(q=>Math.abs(cx-q[0])<q[2]+R&&Math.abs(cz-q[1])<q[2]+R))return false;if(cx>P.x0-R&&cx<P.x1+R&&cz>P.z0-R)return false;
      if(onIsle(cx,cz,-R-.6)||cz>WORLD.shore-1.1||cz<SEA.z0||cx<SEA.x0||cx>SEA.x1)return false;continue;}
    if(!inWorld(cx,cz,R)||cz<WORLD.shore+.4)return false;
    for(const c of colliders)if(cx>c[0]-R&&cx<c[1]+R&&cz>c[2]-R&&cz<c[3]+R)return false;
    for(const d of doors){const c=doorArea(d);if(cx>c[0]-R&&cx<c[1]+R&&cz>c[2]-R&&cz<c[3]+R)return false;}
    for(const c of cars)if(c.on&&cx>c.box[0]-R&&cx<c.box[1]+R&&cz>c.box[2]-R&&cz<c.box[3]+R)return false;
    for(const o of rides)if(o!==r)for(const j of o.S.pts)if(Math.hypot(o.x+Math.cos(o.h)*j-cx,o.z-Math.sin(o.h)*j-cz)<R+o.S.R)return false;
    for(const n of people)if(!n.hidden&&Math.hypot(n.pos.x-cx,n.pos.z-cz)<R+.3)return false;}
  return true;}
const walkingFree=()=>!ride&&!onBus&&!seat&&!climb&&!aloft&&!onRoofTop&&!glide.on&&!ferris.on&&!bump.on&&!drone.on&&!swingFly;
// every frame: remember good places, and notice when you push and push but go nowhere
function unstuckStep(dt,f,s){trailT-=dt;if(stuckShowT>0)stuckShowT-=dt;
  const r=ride,busy=onBus||glide.on||ferris.on||ferris.busy||bump.on||bump.busy||drone.on||seat||climb;
  if(r){if(Math.abs(r.v)>2&&r.g.position.y<.08&&!r.air&&trailT<=0){const L=rideTrail[rideTrail.length-1];
      if(!L||L.r!==r||Math.hypot(L.x-r.x,L.z-r.z)>3){trailT=.3;rideTrail.push({r,x:r.x,z:r.z,h:r.h});if(rideTrail.length>SAFE_N)rideTrail.shift();}}}
  else if(walkingFree()&&jumpY<.05&&trailT<=0&&Math.hypot(vel.x,vel.z)>1){const L=safeTrail[safeTrail.length-1];
    if((!L||Math.hypot(L.x-pos.x,L.z-pos.z)>1.2)&&footFree(pos.x,pos.z)){trailT=.5;safeTrail.push({x:pos.x,z:pos.z,yaw});if(safeTrail.length>SAFE_N)safeTrail.shift();}}
  const px=r?r.x:pos.x,pz=r?r.z:pos.z;
  if(stuckRide!==r||busy||Math.hypot(px-stuckX,pz-stuckZ)>.5){stuckRide=r;stuckX=px;stuckZ=pz;stuckT=0;return;}
  const push=r?Math.abs(f)>.4&&!(r.S.tank&&r.fuel<=0):Math.abs(f)+Math.abs(s)>.4;if(!push)return;
  stuckT+=dt;if(stuckT<2.5)return;stuckT=0;stuckShowT=14;actKey='';
  const now=performance.now();if(now-stuckHintAt>30000){stuckHintAt=now;stats.stuckHint=(stats.stuckHint||0)+1;
    say('🆘 好像卡住了？按右下角的「🆘 脫困」'+(isTouch?'':'（鍵盤按 ⌫ 倒退鍵）')+'，會把你'+(r?'和'+r.S.name:'')+'送回剛剛走過、不會卡住的地方。',true);}}
const stuckShow=()=>stuckShowT>0;
function unstuck(){const now=performance.now();
  if(onBus){say('你在公車上，沒有卡住。按 F 就可以下車。');return false;}
  if(glide.on||ferris.on||ferris.busy||bump.on||bump.busy){say('現在正在玩，不能用脫困。先玩完或下來再試。');return false;}
  if(drone.on){say('先把空拍機收回來（按 8），再用脫困。');return false;}
  if(ride&&ride.air){say('還在空中！落下來以後再用脫困。');return false;}
  if(now-unstuckAt<1200)return false;
  unstuckN=now-unstuckAt<20000?unstuckN+1:0;unstuckAt=now;stuckShowT=unstuckN<3?8:0;stuckT=0;actKey='';
  return ride?unstuckRide():unstuckFoot();}
function unstuckFoot(){const x0=pos.x,z0=pos.z,here=onRoofTop||aloft||climb?null:roomAt(pos.x,pos.z),far=[1.5,6,15][Math.min(2,unstuckN)];let to=null,how='';
  if(unstuckN<3)for(let i=safeTrail.length-1;i>=0;i--){const e=safeTrail[i];if(Math.hypot(e.x-x0,e.z-z0)<far)continue;if(footFree(e.x,e.z)){to=e;how='trail';safeTrail.length=i;break;}}
  if(!to&&unstuckN<3){to=ringFree(x0,z0,unstuckN?far:0,here);if(to)how='near';}
  if(!to){const S=WORLD.start;to={x:S.x,z:S.z,yaw:S.yaw};how='home';safeTrail.length=0;}
  if(seat)standUp();
  climb=null;aloft=false;onRoofTop=false;scope=false;swingFly=null;dropFrom=null;jumpY=0;jumpV=0;crouch=false;vel.x=vel.z=0;
  pos.x=to.x;pos.z=to.z;if(to.yaw!=null)yaw=to.yaw;pitch=-.05;stuckX=pos.x;stuckZ=pos.z;
  const d=Math.round(Math.hypot(to.x-x0,to.z-z0));stats.unstuck=(stats.unstuck||0)+1;tone(660,.08,.12,'sine');setTimeout(()=>tone(990,.12,.12,'sine'),90);
  say(how==='home'?'🆘 脫困：找不到附近可以站的地方，所以把你送回一開始的家裡了。':how==='trail'?'🆘 脫困：把你送回剛剛走過的地方（大約 '+d+' 公尺外）。還是卡住的話再按一次，會送得更遠。':'🆘 脫困：把你移到旁邊空的地方（大約 '+d+' 公尺外）。還是卡住的話再按一次。');
  return how;}
function unstuckRide(){const r=ride,x0=r.x,z0=r.z,far=[4,10,20][Math.min(2,unstuckN)];let to=null;
  for(let i=rideTrail.length-1;i>=0;i--){const e=rideTrail[i];if(e.r!==r||Math.hypot(e.x-x0,e.z-z0)<far)continue;if(rideSpotFree(r,e.x,e.z,e.h)){to=e;rideTrail.length=i;break;}}
  if(to){r.x=to.x;r.z=to.z;r.h=to.h;r.v=0;r.bumped=0;pos.x=r.x;pos.z=r.z;r.g.position.set(r.x,r.g.position.y,r.z);r.g.rotation.y=r.h;stuckX=r.x;stuckZ=r.z;
    stats.unstuck=(stats.unstuck||0)+1;stats.unstuckRide=(stats.unstuckRide||0)+1;tone(660,.08,.12,'sine');setTimeout(()=>tone(990,.12,.12,'sine'),90);
    say('🆘 脫困：把'+r.S.name+'放回剛剛開過的地方（大約 '+Math.round(Math.hypot(to.x-x0,to.z-z0))+' 公尺外）。還是卡住的話再按一次，會退得更遠。');return'ride';}
  if(r.S.water){say('🆘 找不到船剛剛走過的空位。試試按住 S 倒退，或轉個方向。');return false;}
  const p=ringFree(x0,z0,r.S.R+.4);if(!p){say('🆘 '+r.S.name+'旁邊找不到可以站的地方。試試按住 S 倒退。');return false;}
  ride=null;r.v=0;if(r.rider)r.rider.visible=false;r.g.rotation.x=0;pos.x=p.x;pos.z=p.z;pitch=-.05;vel.x=vel.z=0;jumpY=jumpV=0;showItems();stuckX=pos.x;stuckZ=pos.z;stuckRide=null;
  stats.unstuck=(stats.unstuck||0)+1;tone(660,.08,.12,'sine');
  say('🆘 脫困：'+r.S.name+'沒有可以退回去的地方，所以先讓你下車，站到旁邊空的地方。'+r.S.name+'還留在原地。');return'out';}
$('bUnstuck').onclick=()=>{unstuck();canvas.focus({preventScroll:true});};
