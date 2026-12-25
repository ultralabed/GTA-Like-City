/* ---------- crates you can carry in both hands ---------- */
// A carried crate is simply what you hold (held), like a ball, but it is never in the physics list: set down it is a
// low solid thing (lowWall), so it stops you, and you can climb over it. Painted blue-green, so it is not taken for the
// fixed wooden crates between the shops.
const CRATE_S=.6,CRATE_AHEAD=.9,crates=[];
(function(){
  const c=cv(128,128),g=c.getContext('2d');g.fillStyle='#2f8f8a';g.fillRect(0,0,128,128);
  g.fillStyle='#246f6c';for(let i=1;i<4;i++)g.fillRect(0,i*32-2,128,4);
  g.strokeStyle='#e9dcc0';g.lineWidth=12;g.strokeRect(6,6,116,116);
  g.fillStyle='#f2c23d';g.fillRect(12,54,104,20);g.fillStyle='#173f3d';g.fillRect(44,24,40,14);   // yellow band and a slot for your fingers
  const geo=new THREE.BoxGeometry(CRATE_S,CRATE_S,CRATE_S),mat=new THREE.MeshStandardMaterial({map:tex(c,true),roughness:.8});
  const skin=new THREE.MeshStandardMaterial({color:0xe8b996,roughness:.8}),sleeve=new THREE.MeshStandardMaterial({color:0xf2c23d,roughness:.9});   // your own skin and yellow top
  for(const[x,z]of[[-4.3,3.6],[-5.55,2.3],[-3.8,2.1]]){
    const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;dyn.add(mesh);
    // two hands clamped on the sides, fingers hooked over the top edge, arms coming back towards you
    const hands=[-1,1].map(k=>{const h=new THREE.Group(),part=(w,ht,d,m,x,y,z,rx,ry)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),m);q.position.set(k*x,y,z);q.rotation.set(rx||0,k*(ry||0),0);h.add(q);};
      const e=CRATE_S/2;part(.07,.19,.17,skin,e+.035,.21,.04);for(let f=0;f<4;f++)part(.16,.05,.036,skin,e-.04,.325,-.035+f*.047);
      part(.1,.11,.26,skin,e+.075,.14,.23,.38,.2);part(.12,.13,.3,sleeve,e+.12,.01,.47,.45,.16);h.visible=false;mesh.add(h);return h;});
    const b={kind:'crate',name:'木箱',m:8,r:CRATE_S/2,held:false,p:new THREE.Vector3(x,CRATE_S/2,z),v:new THREE.Vector3(),mesh,hands,col:[0,0,0,0],box:[0,0,0,0,0,0]};
    mesh.userData={tip:'點一下：搬起木箱',act:()=>{if(!held&&!decorHeld&&nearCrate()===b)liftCrate(b);}};
    crates.push(b);setCrate(b,x,z);}
})();
function setCrate(b,x,z){const h=CRATE_S/2;b.p.set(x,h,z);b.mesh.position.copy(b.p);b.mesh.rotation.set(0,0,0);b.mesh.scale.setScalar(1);for(const q of b.hands)q.visible=false;
  b.col.splice(0,4,x-h,x+h,z-h,z+h);lowWall(b.col,CRATE_S);b.box.splice(0,6,x-h,x+h,0,CRATE_S,z-h,z+h);pboxes.push(b.box);interact.push(b.mesh);}
function unsetCrate(b){for(const[list,q]of[[colliders,b.col],[vaultables,b.col],[pboxes,b.box],[interact,b.mesh]]){const i=list.indexOf(q);if(i>=0)list.splice(i,1);}}
function carrying(){return!!held&&held.kind==='crate';}
// what you cannot do with your arms full: says so and answers true
function crateNo(what){if(!carrying())return false;const no='手上抱著木箱，不能'+what;
  say(isTouch?no+'。先按「放下木箱」。':padLive()?no+'。先按下右搖桿把箱子放下。':no+'。先把箱子放下（E）。');return true;}
function nearCrate(){if(held||ride||onBus||seat||aloft||onRoofTop||climb||vault)return null;let best=null,bd=1.4;
  for(const b of crates){const d=Math.hypot(b.p.x-pos.x,b.p.z-pos.z);if(d<bd){bd=d;best=b;}}return best;}
function liftCrate(b){unsetCrate(b);held=b;b.held=true;runLock=false;crouch=false;use.flashlight=use.umbrella=use.board=use.kite=false;showItems();actKey='';
  b.mesh.scale.setScalar(.7);stats.crateLift=(stats.crateLift||0)+1;sfxStep();
  say(isTouch?'你用雙手搬起木箱。抱著箱子只能慢慢走。要放下就按「放下木箱」。':padLive()?'你用雙手搬起木箱。抱著箱子只能慢慢走。再按下右搖桿放在面前。':'你用雙手搬起木箱。抱著箱子只能慢慢走。再按 E 放在面前。');}
// Why the crate cannot go down at (x,z), or null when it can
function cratePlaceWhy(x,z){const h=CRATE_S/2,hits=q=>x+h>q[0]&&x-h<q[1]&&z+h>q[2]&&z-h<q[3];
  if(aloft||onRoofTop||seat||ride||onBus)return'這裡不能放箱子。';
  if([-h,h].some(dx=>[-h,h].some(dz=>onAnyRoad(x+dx,z+dz))))return'不能放在馬路上，會擋到車。';
  if(!inWorld(x,z,h)||z-h<WORLD.shore)return'這裡不能放箱子。';
  if(people.some(n=>!n.hidden&&Math.hypot(n.pos.x-x,n.pos.z-z)<h+.35))return'那裡有人，箱子放不下去。';
  if(colliders.some(hits)||doors.some(d=>hits(doorArea(d))))return'那裡擋住了，箱子放不下。找個空一點的地方。';
  for(let i=1;i<10;i++){const a=pos.x+(x-pos.x)*i/10,c=pos.z+(z-pos.z)*i/10;if(colliders.some(q=>a>q[0]&&a<q[1]&&c>q[2]&&c<q[3]))return'中間隔著東西，箱子放不過去。';}
  if(cars.some(c=>c.on&&hits(c.box))||rides.some(r=>r.S.pts.some(k=>Math.hypot(r.x+Math.cos(r.h)*k-x,r.z-Math.sin(r.h)*k-z)<r.S.R+h)))return'那裡有車，箱子放不下。';
  return null;}
function placeCrate(){if(!carrying())return false;const b=held,x=pos.x-Math.sin(yaw)*CRATE_AHEAD,z=pos.z-Math.cos(yaw)*CRATE_AHEAD,why=cratePlaceWhy(x,z);
  if(why){stats.crateRefused=(stats.crateRefused||0)+1;say(why);return false;}
  held=null;b.held=false;setCrate(b,x,z);actKey='';stats.cratePut=(stats.cratePut||0)+1;sfxBump();say('你把木箱放下了。');return true;}
// in your arms: in front of your chest, turning with you (not with where you look)
function carryCrate(){const b=held;b.p.set(camera.position.x-Math.sin(yaw)*.72,camera.position.y-.55,camera.position.z-Math.cos(yaw)*.72);
  b.mesh.position.copy(b.p);b.mesh.rotation.set(0,yaw,0);for(const q of b.hands)q.visible=!third;}
