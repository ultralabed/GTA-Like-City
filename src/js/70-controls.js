/* ---------- walking + looking ---------- */
const pos=new THREE.Vector3(WORLD.start.x,1.6,WORLD.start.z);let yaw=WORLD.start.yaw,pitch=WORLD.start.pitch;
const vel={x:0,z:0},keys={},joy={x:0,y:0,id:null,ox:0,oy:0},look={id:null,x:0,y:0};
let down=null,bob=0,locked=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PR=.3;
function blocked(x,z){
  if(onRoofTop)return roofBlocked(x,z);                                                          // up on the shop roof: its edge and the things standing on it
  if(aloft){const d=Math.hypot(x-WORLD.isle.x,z-WORLD.isle.z);return d<.97||d>1.36;}
  {const h=skateFloor(x,z);if(h-skateFloor(pos.x,pos.z)>.35&&jumpY<h-.35)return true;}                 // the tall back of a skate ramp is a wall, unless you are already in the air above it                 // on the lighthouse walkway: a ring round the lamp, with a rail
  if(!inWorld(x,z,PR)&&!onIsle(x,z,PR+.3)&&!inSea(x,z))return true;                               // the town, the island, or out in the sea (swimming)
  if(carrying()&&roomAt(x,z)&&!roomAt(pos.x,pos.z)){crateDoor();return true;}
  for(const d of doors){const c=doorArea(d),hit=(a,b)=>a>c[0]-PR&&a<c[1]+PR&&b>c[2]-PR&&b<c[3]+PR;
    if(hit(x,z)&&!hit(pos.x,pos.z))return true;}                              // a door stops you, but never traps you if it moved onto you
  for(const c of colliders)if(x>c[0]-PR&&x<c[1]+PR&&z>c[2]-PR&&z<c[3]+PR&&!(c.crawl&&crouch))return true;   // crouched, you fit under a low rail
  for(const rd of rides){if(rd===ride)continue;const fx=Math.cos(rd.h),fz=-Math.sin(rd.h);        // parked vehicles are solid
    for(const k of rd.S.pts){const cx=rd.x+fx*k,cz=rd.z+fz*k,d=Math.hypot(x-cx,z-cz);if(d<rd.S.R+PR&&Math.hypot(pos.x-cx,pos.z-cz)>=d)return true;}}
  for(const c of cars){if(!c.on)continue;const q=c.box,hit=(a,b)=>a>q[0]-PR&&a<q[1]+PR&&b>q[2]-PR&&b<q[3]+PR;if(hit(x,z)&&!hit(pos.x,pos.z))return true;}   // cars are solid too
  for(const n of people){if(n.hidden||n.lie)continue; // people are solid, but you can always step away from them
    const d=Math.hypot(x-n.pos.x,z-n.pos.z);if(d<.5&&d<Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z))return true;}
  return false;
}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;});
const lookK=()=>scope&&aloft?.3:1;                                     // looking through the telescope: turn slowly, or you could never aim it
// turning your head: normally that turns the view; in the driver's seat it only turns your head (the car decides which way is forwards), and it eases back by itself
const cab={yaw:0,pitch:0,at:-1e9};
function lookBy(dy,dp){if(ride&&cabin&&ride.rig){cab.yaw=Math.max(-2.3,Math.min(2.3,cab.yaw+dy));cab.pitch=Math.max(-.5,Math.min(.4,cab.pitch+dp));cab.at=performance.now();}else{yaw+=dy;pitch+=dp;clampPitch();}}
document.addEventListener('mousemove',e=>{if(locked){const q=.0022*lookK();lookBy(-e.movementX*q,-e.movementY*q);}});
function clampPitch(){pitch=Math.max(-1.35,Math.min(1.35,pitch));}
const ray=new THREE.Raycaster();ray.far=4.5;ray.layers.enable(3);ray.layers.enable(5);   // 3, 5: drawn as part of a far square or a bunch (89-blocks.js, 89-weld.js)
const ndc=new THREE.Vector2();let hoverNdc={x:0,y:0};
// what the pointer is on. Walls are not in the list of clickable things, so without a check you could click a wardrobe through the wall from the next room:
// anything whose near side is in a different room from you (or indoors while you are outdoors, or the other way round) is skipped
const pickV=new THREE.Vector3();
function pick(x,y){ndc.set(x,y);ray.setFromCamera(ndc,camera);const h=ray.intersectObjects(interact,false),mine=myRoom();
  for(const i of h){const n=i.object.userData.npc;if(n&&n.hidden)continue;
    pickV.copy(i.point).addScaledVector(ray.ray.direction,-.22);const r=roomAt(pickV.x,pickV.z);
    if(r!==mine&&!(r&&mine&&r.house===mine.house&&doorNear(pickV.x,pickV.z))&&!(!r!==!mine&&doorNear(pickV.x,pickV.z)))continue;
    return i.object;}return null;}
function doorNear(x,z){for(const d of doors){const c=doorArea(d);if(x>c[0]-.5&&x<c[1]+.5&&z>c[2]-.5&&z<c[3]+.5)return true;}return false;}   // a doorway is the one place you may reach from one room into the next
// --- a game controller (standard layout). Left stick walks or steers, right stick looks, the triggers are the pedals when you drive.
//     Buttons press the same keys the keyboard would, so everything the keyboard can do keeps working. ---
const pad={x:0,y:0,run:false,on:false,liveAt:-1e9,prev:[],focus:0};
const PAD_KEYS={0:'Space',1:'KeyC',2:'KeyF',3:'KeyY',4:'KeyH',8:'KeyM',9:'KeyG',11:'KeyE',12:'KeyV',13:'KeyQ',14:'KeyR',15:'KeyT'};
const padLive=()=>performance.now()-pad.liveAt<6000;
function padStep(dt){const list=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const g of list)if(g&&g.connected!==false&&g.axes&&g.axes.length>=2){gp=g;break;}
  if(!gp){if(pad.on){pad.on=false;pad.x=pad.y=0;pad.run=false;}return;}
  const dz=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82,b=i=>{const q=gp.buttons[i];return q?(q.value||(q.pressed?1:0)):0;};
  const lx=dz(gp.axes[0]||0),ly=dz(gp.axes[1]||0),rx=dz(gp.axes[2]||0),ry=dz(gp.axes[3]||0);
  if(lx||ly||rx||ry||gp.buttons.some(q=>q&&q.pressed))pad.liveAt=performance.now();
  if(!pad.on){pad.on=true;say('🎮 手把接上了：左搖桿走路／轉方向盤，右搖桿轉視角，RT 油門、LT 煞車，A 跳、X 上下車、RB 跑步。（設定 →「操作說明」有全部按鈕）');}
  pad.x=lx;pad.y=Math.max(-1,Math.min(1,-ly+(ride?b(7)-b(6):0)));pad.run=b(5)>.5||b(10)>.5;
  if(rx||ry)lookBy(-rx*2.4*dt*lookK(),-ry*1.8*dt*lookK());
  const talk=$('talk'),menu=!talk.hidden,edge=i=>b(i)>.5&&!pad.prev[i];
  if(menu){const bs=[...talk.querySelectorAll('button')];                                   // a dialogue is open: the d-pad moves along its buttons and A presses one
    if(bs.length){if(edge(13)||edge(15))pad.focus=(pad.focus+1)%bs.length;if(edge(12)||edge(14))pad.focus=(pad.focus+bs.length-1)%bs.length;pad.focus=Math.min(pad.focus,bs.length-1);
      bs.forEach((q,i)=>{q.style.outline=i===pad.focus&&padLive()?'2px solid #ffd77a':'';});if(edge(0)){const q=bs[pad.focus];pad.focus=0;q.click();}if(edge(1))bs[bs.length-1].click();}}
  else{pad.focus=0;if(!ride&&edge(7))tryInteract(0,0);                                                                         // on foot the right trigger 'clicks' whatever the crosshair is on
    for(const i in PAD_KEYS){const d=b(i)>.5;if(d!==!!pad.prev[i]){if(i==='0'&&d)pad.aKey=padLadder()?'KeyL':'Space';   // A at a ladder (either end) or the lighthouse climbs it
      dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:i==='0'?pad.aKey||'Space':PAD_KEYS[i],bubbles:true}));}}}
  for(let i=0;i<16;i++)pad.prev[i]=b(i)>.5;}
const padLadder=()=>!climb&&!vault&&!seat&&!!(aloft||nearLadder()||nearTower());
function tryInteract(x,y){const o=pick(x,y);if(o){o.userData.act();return true;}return false;}
function toNdc(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height*2-1)};}
canvas.addEventListener('pointerdown',e=>{
  canvas.focus({preventScroll:true});
  if(e.pointerType==='touch'){
    try{canvas.setPointerCapture(e.pointerId);}catch(_){}
    if(e.clientX<innerWidth*.45&&joy.id===null){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;
      const j=$('joy');j.hidden=false;j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';}
    else if(look.id===null){look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY;}
  }else if(!locked){look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY;try{canvas.setPointerCapture(e.pointerId);}catch(_){}}
  down={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
});
canvas.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch'&&!locked)hoverNdc=toNdc(e);
  if(e.pointerId===joy.id){let dx=(e.clientX-joy.ox)/48,dy=(e.clientY-joy.oy)/48;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}
    joy.x=dx;joy.y=-dy;$('joy').firstElementChild.style.transform=`translate(${dx*34}px,${dy*34}px)`;}
  else if(e.pointerId===look.id){const k=e.pointerType==='touch'?.005:.004;
    lookBy(-(e.clientX-look.x)*k*lookK(),-(e.clientY-look.y)*k*lookK());look.x=e.clientX;look.y=e.clientY;}
});
function up(e){
  if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;$('joy').hidden=true;$('joy').firstElementChild.style.transform='';}
  if(e.pointerId===look.id)look.id=null;
  if(down&&down.id===e.pointerId&&e.type==='pointerup'){
    const tap=performance.now()-down.t<300&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8;
    if(tap){
      if(held&&!carrying())throwHeld();
      else if(locked)tryInteract(0,0);
      else{const p=toNdc(e);
        if(!tryInteract(p.x,p.y)&&e.pointerType!=='touch'&&canvas.requestPointerLock){
          try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(_){}}}
    }
  }
  if(down&&down.id===e.pointerId)down=null;
}
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
// A finger tap on a person or a counter opens its menu at once, and the phone then sends that same tap's click to whatever button has just
// appeared under the finger (it once bought a car). So a pointer's click only counts on something it was also pressed down on.
let pressedScene=false;
addEventListener('pointerdown',e=>{pressedScene=e.target===canvas;},true);
addEventListener('click',e=>{if(e.detail>0&&pressedScene&&e.target!==canvas){e.stopPropagation();e.preventDefault();}},true);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
