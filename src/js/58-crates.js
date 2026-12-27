/* ---------- crates you can carry in both hands ---------- */
// A carried crate is simply what you hold (held), like a ball, but it is never in the physics list: set down it is a
// low solid thing (lowWall), so it stops you, and you can climb over it. Painted blue-green, so it is not taken for the
// fixed wooden crates between the shops.
const CRATE_S=.6,CRATE_AHEAD=.9,crates=[],jobCrates=[],mainCrates=[];   // crates: the three by your door. jobCrates: the shop's stock (see the job at the end). mainCrates: 阿福's goods (mission 3, 59-story.js)
const allCrates=()=>crates.concat(jobCrates,mainCrates);
(function(){
  const paint=(body,line,band)=>{const c=cv(128,128),g=c.getContext('2d');g.fillStyle=body;g.fillRect(0,0,128,128);
    g.fillStyle=line;for(let i=1;i<4;i++)g.fillRect(0,i*32-2,128,4);
    g.strokeStyle='#e9dcc0';g.lineWidth=12;g.strokeRect(6,6,116,116);
    g.fillStyle=band;g.fillRect(12,54,104,20);g.fillStyle='#173f3d';g.fillRect(44,24,40,14);   // a coloured band and a slot for your fingers
    return new THREE.MeshStandardMaterial({map:tex(c,true),roughness:.8});};
  const geo=new THREE.BoxGeometry(CRATE_S,CRATE_S,CRATE_S),mine=paint('#2f8f8a','#246f6c','#f2c23d'),stock=paint('#b4763f','#94602f','#c4453a'),goods=paint('#8a5fa8','#6f4a8a','#f2c23d');
  const skin=new THREE.MeshStandardMaterial({color:0xe8b996,roughness:.8}),sleeve=new THREE.MeshStandardMaterial({color:0xf2c23d,roughness:.9});   // your own skin and yellow top
  const make=(x,z,mat,job)=>{const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;dyn.add(mesh);
    // two hands clamped on the sides, fingers hooked over the top edge, arms coming back towards you
    const hands=[-1,1].map(k=>{const h=new THREE.Group(),part=(w,ht,d,m,x,y,z,rx,ry)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),m);q.position.set(k*x,y,z);q.rotation.set(rx||0,k*(ry||0),0);h.add(q);};
      const e=CRATE_S/2;part(.07,.19,.17,skin,e+.035,.21,.04);for(let f=0;f<4;f++)part(.16,.05,.036,skin,e-.04,.325,-.035+f*.047);
      part(.1,.11,.26,skin,e+.075,.14,.23,.38,.2);part(.12,.13,.3,sleeve,e+.12,.01,.47,.45,.16);h.visible=false;mesh.add(h);return h;});
    const b={kind:'crate',name:'木箱',job,done:false,m:8,r:CRATE_S/2,held:false,p:new THREE.Vector3(x,CRATE_S/2,z),v:new THREE.Vector3(),mesh,hands,col:[0,0,0,0],box:[0,0,0,0,0,0]};
    mesh.userData={tip:'點一下：搬起木箱',act:()=>{if(!held&&!decorHeld&&nearCrate()===b)liftCrate(b);}};
    b.home=[x,z];b.cells=[];return b;};
  for(const[x,z]of[[-6.75,2.35],[-5.55,2.3],[-3.8,2.1]]){const b=make(x,z,mine,false);crates.push(b);setCrate(b,x,z);}
  for(let i=0;i<3;i++){const b=make(0,0,stock,true);b.mesh.visible=false;jobCrates.push(b);}
  for(let i=0;i<2;i++){const b=make(0,0,goods,false);b.main=true;b.mesh.visible=false;mainCrates.push(b);}
})();
function setCrate(b,x,z){const h=CRATE_S/2;b.p.set(x,h,z);b.mesh.position.copy(b.p);b.mesh.rotation.set(0,0,0);b.mesh.scale.setScalar(1);for(const q of b.hands)q.visible=false;
  b.col.splice(0,4,x-h,x+h,z-h,z+h);lowWall(b.col,CRATE_S);b.box.splice(0,6,x-h,x+h,0,CRATE_S,z-h,z+h);pboxes.push(b.box);interact.push(b.mesh);crateGrid(b);}
function unsetCrate(b){for(const[list,q]of[[colliders,b.col],[vaultables,b.col],[pboxes,b.box],[interact,b.mesh]]){const i=list.indexOf(q);if(i>=0)list.splice(i,1);}
  for(const k of b.cells)grid[k]=0;b.cells=[];for(const c of allCrates())if(c!==b&&colliders.includes(c.col))crateGrid(c);}
// the neighbours' walking map (50-people.js) is made once at the start, so a set-down crate is marked on it, and taken off again
function crateGrid(b){const c=b.col;for(let j=cellZ(c[2]-NR);j<=cellZ(c[3]+NR);j++)for(let i=cellX(c[0]-NR);i<=cellX(c[1]+NR);i++){const x=BB.x0+(i+.5)*GC,z=BB.z0+(j+.5)*GC,k=j*GW+i;
  if(!grid[k]&&x>c[0]-NR&&x<c[1]+NR&&z>c[2]-NR&&z<c[3]+NR){grid[k]=1;b.cells.push(k);}}}
// anyone already walking a route through the spot where you just put a crate thinks again
function crateReroute(b){const c=b.col,thru=(x0,z0,x1,z1)=>{const m=Math.ceil(Math.hypot(x1-x0,z1-z0)/.1)||1;for(let i=0;i<=m;i++){const x=x0+(x1-x0)*i/m,z=z0+(z1-z0)*i/m;if(x>c[0]-NR&&x<c[1]+NR&&z>c[2]-NR&&z<c[3]+NR)return true;}return false;};
  for(const n of people){if(n.hidden||!n.path||!n.path.length)continue;let x=n.pos.x,z=n.pos.z;
    for(const q of n.path){if(thru(x,z,q[0],q[1])){const e=n.path[n.path.length-1],P=findPath(n.pos.x,n.pos.z,e[0],e[1]);if(P){n.path=P;stats.crateDetour=(stats.crateDetour||0)+1;}break;}x=q[0];z=q[1];}}}
/* ---------- the load bed of your pickup: up to two of the three crates by your door ride in it ---------- */
// b.bed: which of the two places it is in (null: not loaded). The crate's mesh is then a part of the truck, so it goes where the
// truck goes; b.from remembers the place while you carry it, so a reload in between puts it back there.
const BED_X=[-.95,-1.62],BED_Y=.97,BED_MID=1.42;   // local x of the two places and the bed floor (45-cars.js); BED_MID: metres from the truck's middle back to the middle of the bed
const bedCrate=k=>allCrates().find(b=>b.bed===k)||null;
const bedMid=()=>[truck.x-Math.cos(truck.h)*BED_MID,truck.z+Math.sin(truck.h)*BED_MID];
// standing behind the pickup, or beside its back half
function atBed(){if(ride||onBus||seat||aloft||onRoofTop||climb||vault)return false;const dx=pos.x-truck.x,dz=pos.z-truck.z,c=Math.cos(truck.h),s=Math.sin(truck.h),along=dx*c-dz*s,side=dx*s+dz*c;
  return along<-.4&&along>-4.1&&Math.abs(side)<2.3;}
const bedFacing=()=>{const[x,z]=bedMid(),dx=x-pos.x,dz=z-pos.z;return(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/(Math.hypot(dx,dz)||1)>.4;};
const truckMoving=()=>Math.abs(truck.v)>.2||towA.on&&towA.obj===truck;
// putting down now would mean onto the truck (not a box of the shop's stock: that belongs on the pallet)
function bedAim(){return carrying()&&!held.job&&atBed()&&bedFacing();}
function bedSet(b,k){b.bed=k;b.from=null;truck.g.add(b.mesh);b.mesh.position.set(BED_X[k],BED_Y+CRATE_S*.45,0);b.mesh.rotation.set(0,0,0);b.mesh.scale.setScalar(.9);for(const q of b.hands)q.visible=false;}
function bedOff(b){if(b.bed==null)return;b.bed=null;dyn.add(b.mesh);}
function bedPut(){const b=held,no=why=>{stats.bedRefused=(stats.bedRefused||0)+1;say(why);return false;};
  if(truck.demo&&!truckLoan())return no('試開的車不能載箱子。把小貨車買下來才能載。');
  if(truck.demo&&!b.main)return no('借來的小貨車只載阿福的貨。');
  if(truckMoving())return no('車還在動，等它停下來再搬。');
  const k=!bedCrate(0)?0:!bedCrate(1)?1:-1;if(k<0)return no('貨斗滿了，最多放 2 箱。');
  held=null;b.held=false;bedSet(b,k);actKey='';stats.bedPut=(stats.bedPut||0)+1;sfxBump();
  say(bedCrate(0)&&bedCrate(1)?'你把木箱放上貨斗了。貨斗放滿了（2 箱）。':'你把木箱放上貨斗了。貨斗裡有 1 箱。');saveGame();return true;}
// the crate you would take out (the one nearest the tailgate), when you stand by the bed with empty hands
function bedNear(){if(held||truck.demo&&!truckLoan()||!atBed())return null;const b=bedCrate(1)||bedCrate(0);if(!b)return null;const[x,z]=bedMid();b.p.set(x,CRATE_S/2,z);return b;}
// the first time you bring a crate up to your own pickup, say what you can do
let toldBed=false;
function bedHint(){if(toldBed||truck.demo&&!(truckLoan()&&held&&held.main)||bedCrate(0)&&bedCrate(1)||!bedAim()||Math.hypot(pos.x-bedMid()[0],pos.z-bedMid()[1])>3)return;toldBed=true;
  say(isTouch?'按「放上貨斗」，木箱就放到小貨車上。':padLive()?'按下右搖桿，把木箱放上小貨車的貨斗。':'按 E 把木箱放上小貨車的貨斗。');}
// saved: where each crate stands, or ['bed',place]. One in your arms is saved where you last picked it up.
function crateSave(){return crates.map(b=>{const k=b.bed!=null?b.bed:b.held?b.from:null;return k!=null?['bed',k]:[+((b.col[0]+b.col[1])/2).toFixed(2),+((b.col[2]+b.col[3])/2).toFixed(2)];});}
// back where they were; never on a road, inside each other or on top of you (then back by your door instead)
function crateLoad(list){for(const b of crates){bedOff(b);unsetCrate(b);b.from=null;}const h=CRATE_S/2,done=[];
  const ok=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&inWorld(x,z,h)&&!onAnyRoad(x,z)&&!(Math.abs(x-pos.x)<h+PR+.05&&Math.abs(z-pos.z)<h+PR+.05)&&!done.some(q=>Math.abs(x-q[0])<CRATE_S&&Math.abs(z-q[1])<CRATE_S);
  crates.forEach((b,i)=>{let s=Array.isArray(list)&&list[i];if(s&&s[0]==='bed'){const k=s[1]===1?1:0;if(!truck.demo&&!bedCrate(k)){bedSet(b,k);return;}s=null;}
    const[hx,hz]=b.home,at=[s,[hx,hz],[hx,hz+1],[hx,hz-1],[hx-1,hz],[hx+1,hz]].find(q=>q&&ok(q[0],q[1]))||b.home;
    done.push(at);setCrate(b,at[0],at[1]);});}
// carrying, you stay outside: the doorway stops you (70-controls.js)
let crateDoorAt=-1e9;
function crateDoor(){const now=performance.now();if(now-crateDoorAt<2500)return;crateDoorAt=now;stats.crateDoor=(stats.crateDoor||0)+1;crateNo('進門');}
function carrying(){return!!held&&held.kind==='crate';}
// what you cannot do with your arms full: says so and answers true
function crateNo(what){if(!carrying())return false;const no='手上抱著木箱，不能'+what;
  say(isTouch?no+'。先按「放下木箱」。':padLive()?no+'。先按下右搖桿把箱子放下。':no+'。先把箱子放下（E）。');return true;}
function nearCrate(){if(held||ride||onBus||seat||aloft||onRoofTop||climb||vault)return null;let best=null,bd=1.4;
  const top=bedNear();if(top)return top;
  for(const b of allCrates()){if(b.done||b.bed!=null||!b.mesh.visible)continue;const d=Math.hypot(b.p.x-pos.x,b.p.z-pos.z);if(d<bd){bd=d;best=b;}}return best;}
function liftCrate(b){const out=b.bed!=null;if(out&&truckMoving()){say('車還在動，等它停下來再搬。');return;}b.from=out?b.bed:null;bedOff(b);unsetCrate(b);held=b;b.held=true;runLock=false;crouch=false;use.flashlight=use.umbrella=use.board=use.kite=false;showItems();actKey='';
  b.mesh.scale.setScalar(.7);stats.crateLift=(stats.crateLift||0)+1;sfxStep();
  if(out){stats.bedTake=(stats.bedTake||0)+1;say(isTouch?'你從貨斗抱下木箱。轉身離開車子，按「放下木箱」放到地上。':padLive()?'你從貨斗抱下木箱。轉身離開車子，按下右搖桿放到地上。':'你從貨斗抱下木箱。轉身離開車子，按 E 放到地上。');saveGame();return;}
  if(b.job){say(isTouch?'你搬起一箱貨。搬到商店後面的棧板上，按「放下木箱」。':padLive()?'你搬起一箱貨。搬到商店後面的棧板上，按下右搖桿放下。':'你搬起一箱貨。搬到商店後面的棧板上，按 E 放下。');return;}
  say(isTouch?'你用雙手搬起木箱。抱著箱子只能慢慢走。要放下就按「放下木箱」。':padLive()?'你用雙手搬起木箱。抱著箱子只能慢慢走。再按下右搖桿放在面前。':'你用雙手搬起木箱。抱著箱子只能慢慢走。再按 E 放在面前。');}
// Why the crate cannot go down at (x,z), or null when it can
function cratePlaceWhy(x,z){const h=CRATE_S/2,hits=q=>x+h>q[0]&&x-h<q[1]&&z+h>q[2]&&z-h<q[3];
  if(aloft||onRoofTop||seat||ride||onBus)return'這裡不能放箱子。';
  if([-h,h].some(dx=>[-h,h].some(dz=>onAnyRoad(x+dx,z+dz))))return'不能放在馬路上，會擋到車。';
  if(!inWorld(x,z,h)||z-h<WORLD.shore)return'這裡不能放箱子。';
  if(roomAt(x,z)&&!roomAt(pos.x,pos.z))return'箱子不能放進屋裡。';
  if(people.some(n=>!n.hidden&&Math.hypot(n.pos.x-x,n.pos.z-z)<h+.35))return'那裡有人，箱子放不下去。';
  if(colliders.some(hits)||doors.some(d=>hits(doorArea(d))))return'那裡擋住了，箱子放不下。找個空一點的地方。';
  for(let i=1;i<10;i++){const a=pos.x+(x-pos.x)*i/10,c=pos.z+(z-pos.z)*i/10;if(colliders.some(q=>a>q[0]&&a<q[1]&&c>q[2]&&c<q[3]))return'中間隔著東西，箱子放不過去。';}
  if(cars.some(c=>c.on&&hits(c.box))||rides.some(r=>r.S.pts.some(k=>Math.hypot(r.x+Math.cos(r.h)*k-x,r.z-Math.sin(r.h)*k-z)<r.S.R+h)))return'那裡有車，箱子放不下。';
  return null;}
function placeCrate(){if(!carrying())return false;const b=held,x=pos.x-Math.sin(yaw)*CRATE_AHEAD,z=pos.z-Math.cos(yaw)*CRATE_AHEAD;
  if(b.job&&atPallet(x,z))return stockDeliver(b,x,z);
  if(b.main&&atMain3Drop(x,z))return main3Deliver(b,x,z);
  if(bedAim())return bedPut();
  const why=cratePlaceWhy(x,z);
  if(why){stats.crateRefused=(stats.crateRefused||0)+1;say(why);return false;}
  held=null;b.held=false;setCrate(b,x,z);crateReroute(b);actKey='';stats.cratePut=(stats.cratePut||0)+1;sfxBump();say('你把木箱放下了。');saveGame();return true;}
// in your arms: in front of your chest, turning with you (not with where you look)
function carryCrate(){const b=held;b.p.set(camera.position.x-Math.sin(yaw)*.72,camera.position.y-.55,camera.position.z-Math.cos(yaw)*.72);
  b.mesh.position.copy(b.p);b.mesh.rotation.set(0,yaw,0);for(const q of b.hands)q.visible=!third;}

/* ---------- a job for the shop: carry the three boxes of stock from the front door to the pallet behind the shop ---------- */
const STOCK_EACH=8,STOCK_BONUS=12;
const PALLET=ROOF&&{x:ROOF.H.x1-2.4,z:ROOF.H.z1+.75};
(function(){if(!PALLET)return;const pc=cur;cur=scene;const{x,z}=PALLET,wall=ROOF.H.z1;
  const wood=new THREE.MeshStandardMaterial({color:0xc29a62,roughness:.9}),dark=new THREE.MeshStandardMaterial({color:0x7a5a36,roughness:.9});
  for(const k of[-1.05,0,1.05])box(.12,.04,.8,dark,x+k,.02,z,{shadow:false});for(let i=0;i<4;i++)box(2.3,.025,.14,wood,x,.052,z-.3+i*.2,{shadow:false});   // flat: you walk over it
  box(1.0,2.05,.05,new THREE.MeshStandardMaterial({color:0x1f6a6e,roughness:.7}),x,1.025,wall+.11);box(.06,.14,.05,M.brass,x+.34,1.0,wall+.16);          // the shop's back door
  cardAt(1.1,.3,cardMat(1.1,.3,(g,W,H)=>{g.fillStyle='#fff7e6';g.fillRect(0,0,W,H);g.strokeStyle='#c4453a';g.lineWidth=8;g.strokeRect(4,4,W-8,H-8);g.fillStyle='#c4453a';g.font='bold '+(H*.6)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('收 貨 處',W/2,H*.54);}),x,2.32,wall+.13);
  cur=pc;})();
// where you have to be: behind the shop, putting the box down on or near the pallet
function atPallet(x,z){return!!quest&&quest.type==='stock'&&pos.z>ROOF.H.z1&&Math.abs(x-PALLET.x)<1.6&&Math.abs(z-PALLET.z)<1;}
function stockDeliver(b,x,z){const h=CRATE_S/2,q=quest;
  const free=[-.7,0,.7].map(k=>[PALLET.x+k,PALLET.z]).filter(([a,c])=>!(Math.abs(a-pos.x)<h+PR&&Math.abs(c-pos.z)<h+PR)&&!colliders.some(w=>a+h>w[0]+.01&&a-h<w[1]-.01&&c+h>w[2]+.01&&c-h<w[3]-.01))
    .sort((m,n)=>Math.hypot(m[0]-x,m[1]-z)-Math.hypot(n[0]-x,n[1]-z))[0];
  if(!free){say('太靠近了，往後退一步再放。');return false;}
  held=null;b.held=false;b.done=true;setCrate(b,free[0],free[1]);const i=interact.indexOf(b.mesh);if(i>=0)interact.splice(i,1);crateReroute(b);actKey='';sfxBump();q.got++;stats.stockBox=(stats.stockBox||0)+1;
  if(q.got<3){stockText(q);say('放上棧板了。還有 '+(3-q.got)+' 箱。');return true;}
  const pay=3*STOCK_EACH+(q.bumped?0:STOCK_BONUS);quest=null;cash+=pay;addRep(1);sfxCoin();stats.stockJob=(stats.stockJob||0)+1;saveGame();
  say(q.bumped?'3 箱都搬好了！小芳給你 $24。下次一路都沒撞到，再多 $12。想再搬就回櫃台接。':'3 箱都搬好了，一路都沒撞到！小芳給你 $36。想再搬就回櫃台接。');return true;}
function stockClear(){for(const b of jobCrates){if(!b.mesh.visible)continue;if(held===b){held=null;b.held=false;}unsetCrate(b);for(const h of b.hands)h.visible=false;b.mesh.visible=false;b.done=false;}actKey='';}
// a free bit of pavement by the shop front
function stockSpot(x,z){const h=CRATE_S/2+.05,hits=w=>x+h>w[0]&&x-h<w[1]&&z+h>w[2]&&z-h<w[3];
  return inWorld(x,z,h)&&!onAnyRoad(x,z)&&!roomAt(x,z)&&!(Math.abs(x-pos.x)<h+PR&&Math.abs(z-pos.z)<h+PR)&&!colliders.some(hits)&&!doors.some(d=>hits(doorArea(d)))&&
    !cars.some(c=>c.on&&hits(c.box))&&!rides.some(r=>r.S.pts.some(k=>Math.hypot(r.x+Math.cos(r.h)*k-x,r.z-Math.sin(r.h)*k-z)<r.S.R+h))&&!people.some(n=>!n.hidden&&Math.hypot(n.pos.x-x,n.pos.z-z)<h+.35);}
function stockStart(){if(!PALLET||quest)return false;stockClear();
  const x0=ROOF.H.x1-2.8,z0=ROOF.H.z0-.7;   let n=0;   // under the front window, clear of the door
  for(const dz of[0,-.9,-1.8])for(let i=0;i<7&&n<3;i++){const x=x0-i*.85,z=z0+dz;if(!stockSpot(x,z))continue;const b=jobCrates[n++];b.done=false;b.mesh.visible=true;setCrate(b,x,z);crateReroute(b);}
  if(n<3){stockClear();return false;}
  quest={type:'stock',got:0,bumped:false,reward:0,text:''};stockText(quest);stats.stockStart=(stats.stockStart||0)+1;return true;}
function stockText(q){q.reward=3*STOCK_EACH+(q.bumped?0:STOCK_BONUS);
  q.text=q.bumped?'搬貨：把店門口的木箱搬到商店後面的棧板（已搬 '+q.got+'/3）':'搬貨：把店門口的木箱搬到商店後面的棧板（已搬 '+q.got+'/3，一路沒撞到多 $12）';}
// walking into something with a box of stock in your arms loses the careful-work bonus (called from the walking code)
function stockBump(speed){const q=quest;if(speed<.5||!q||q.type!=='stock'||q.bumped||!held||!held.job)return;q.bumped=true;stockText(q);stats.stockBump=(stats.stockBump||0)+1;say('哎呀，箱子撞到東西了。這趟沒有「沒撞到」的獎金了，工資照算。');}
// stopping early, or the shop shutting: you are paid for the boxes already on the pallet
function stockStop(closing){const q=quest;if(!q||q.type!=='stock')return'';const pay=q.got*STOCK_EACH;quest=null;cash+=pay;if(pay)sfxCoin();stockClear();saveGame();
  return(closing?'小芳要收工了，搬貨做到這裡。搬上棧板的一箱 $8，你拿到 $':'小芳：「沒關係，剩下的我來。」搬上棧板的一箱 $8，你拿到 $')+pay+'。';}
// where the radar dot points: the next box, or the pallet; round the east side of the shop when the shop is in the way
function stockPoint(){const H=ROOF.H;let to;
  if(held&&held.job)to=[PALLET.x,PALLET.z+.9];else{let bd=1e9;for(const b of jobCrates){const d=Math.hypot(b.p.x-pos.x,b.p.z-pos.z);if(!b.done&&d<bd){bd=d;to=[b.p.x,b.p.z];}}}
  if(!to)return null;const east=H.x1+1.2;
  if(to[1]>H.z1&&pos.z<=H.z1&&pos.x<H.x1+.3)return[east,H.z0-1];if(to[1]>H.z1&&pos.z<=H.z1)return[east,H.z1+.9];
  if(to[1]<H.z0&&pos.z>H.z1&&pos.x<H.x1+.3)return[east,H.z1+.9];return to;}
function stockStep(){if(!quest||quest.type!=='stock'){if(jobCrates.some(b=>b.mesh.visible)&&Math.hypot(pos.x-PALLET.x,pos.z-PALLET.z)>16)stockClear();return;}
  if(clock>=20||clock<9)say(stockStop(true));}                     // by the clock, not by whether 小芳 has stepped away from the counter
