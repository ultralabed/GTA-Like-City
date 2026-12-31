/* ---------- things you can do: jump, carry and throw, sit, ride, use items ---------- */
// The buttons at the bottom right change with what is possible right now, so you never have to remember a key.
let jumpY=0,jumpV=0,held=null,seat=null,ride=null;
const camDir=new THREE.Vector3(),camGoal=new THREE.Vector3();

// --- jumping ---
// --- up the lighthouse: at its door you can climb to the walkway round the lamp, 8 metres up, and look out over the whole street ---
let aloft=false;const TOWER_Y=8.12;let scope=false;
const glide={on:false,x:0,y:0,z:0,yaw:0,v:0,vy:0,bank:0,tilt:0,x0:0,z0:0,t:0,top:0,lifted:false,bumped:false,ri:0,rs:[0,0,0]};   // the hang glider (see glideStart)
// --- up a ladder onto the flat roof of 夕陽商店: a steel ladder on the back wall. Up there you walk round the roof (a low wall at the edge stops you),
//     look over the street to the sea, and on a weekend night it is the best seat in town for the fireworks. aloft is then the roof itself, not true ---
const ROOF=(()=>{const H=houses.find(h=>h.lot.tpl==='shop');if(!H)return null;const y=RH+WALL_T+.14,lx=H.x0+1.2,pc=cur;cur=scene;
  const R={H,y,x0:H.x0+.12,x1:H.x1-.12,z0:H.z0+.12,z1:H.z1-.12,lx,fx:lx,fz:H.z1+.75,blocks:[],ls:1,name:'夕陽商店的屋頂'};
  [-.22,.22].forEach(k=>box(.05,y+1.0,.05,M.steel,lx+k,(y+1.0)/2,H.z1+.12));                                 // the two rails, reaching a metre above the roof to hold on to
  for(let h=.3;h<y+.9;h+=.3)box(.44,.03,.03,M.steel,lx,h,H.z1+.12,{shadow:false});                              // the rungs
  const wm=new THREE.MeshStandardMaterial({color:0x8a6a58,roughness:.9}),cx=(H.x0+H.x1)/2,cz=(H.z0+H.z1)/2,w=H.x1-H.x0+.5,d=H.z1-H.z0+.5;
  box(w,.03,d,new THREE.MeshStandardMaterial({color:0x8d8a84,roughness:.95}),cx,y+.015,cz,{shadow:false});      // a flat roof is grey concrete on top, not tiles
  box(w,.32,.12,wm,cx,y+.16,H.z0-.19);box(.12,.32,d,wm,H.x0-.19,y+.16,cz);box(.12,.32,d,wm,H.x1+.19,y+.16,cz);   // a low wall round the edge
  box(lx-.4-(H.x0-.25),.32,.12,wm,(H.x0-.25+lx-.4)/2,y+.16,H.z1+.19);box(H.x1+.25-(lx+.4),.32,.12,wm,(lx+.4+H.x1+.25)/2,y+.16,H.z1+.19);   // ...with a gap where the ladder comes up
  const am=new THREE.MeshStandardMaterial({color:0xc9ccd0,roughness:.6,metalness:.3}),ax=H.x1-1.4,az=H.z0+1.3;      // an air-conditioner box humming away
  box(1.1,.7,.8,am,ax,y+.35,az,{r:.04});cyl(.28,.28,.04,M.steel,ax,y+.72,az,14);R.blocks.push([ax-.55,ax+.55,az-.4,az+.4]);
  const cm=new THREE.MeshStandardMaterial({color:0x9b7650,roughness:.85}),kx=H.x0+1.0,kz=H.z0+1.0;                 // a couple of old crates, a good place to sit and look at the sea
  box(.6,.45,.6,cm,kx,y+.225,kz);box(.5,.4,.5,cm,kx+.7,y+.2,kz+.1,{ry:.3});R.blocks.push([kx-.3,kx+1.0,kz-.3,kz+.4]);
  cur=pc;return R;})();
// --- the roof of 夕陽公寓: an iron ladder up its north wall to the flat top, ten metres up — the highest place in town you can stand,
//     with a big water tank on legs, a row of pot plants and a bench. The same rules as the shop roof (a low wall all round, a gap at the ladder) ---
const APT_ROOF=(()=>{const o=WORLD.outdoor.find(q=>q.type==='apartment');if(!o)return null;const pc=cur;cur=scene;
  const x0=o.x-o.w/2,x1=o.x+o.w/2,z0=o.z-o.d/2,z1=o.z+o.d/2,y=o.h+.25,lx=x0+1.2;
  const R={y,x0:x0+.05,x1:x1-.05,z0:z0+.05,z1:z1-.05,lx,fx:lx,fz:z0-.8,blocks:[],ls:-1,name:'夕陽公寓的頂樓'};
  [-.22,.22].forEach(k=>box(.05,y+1.0,.05,M.steel,lx+k,(y+1.0)/2,z0-.12));                                     // the rails, a metre above the top
  for(let h=.3;h<y+.9;h+=.3)box(.44,.03,.03,M.steel,lx,h,z0-.12,{shadow:false});                                 // the rungs, all the way up three floors
  [3.3,6.8].forEach(h=>box(.7,.04,.5,M.steel,lx,h,z0-.3,{shadow:false}));                                          // two little landings on the way up
  const wm=new THREE.MeshStandardMaterial({color:0xcbbca6,roughness:.9}),cx=o.x,cz=o.z,w=o.w+.5,d=o.d+.5;
  box(w,.32,.12,wm,cx,y+.16,z1+.19);box(.12,.32,d,wm,x0-.19,y+.16,cz);box(.12,.32,d,wm,x1+.19,y+.16,cz);            // the low wall round the top...
  box(lx-.4-(x0-.25),.32,.12,wm,(x0-.25+lx-.4)/2,y+.16,z0-.19);box(x1+.25-(lx+.4),.32,.12,wm,(lx+.4+x1+.25)/2,y+.16,z0-.19);   // ...with a gap where the ladder comes up
  const tm=new THREE.MeshStandardMaterial({color:0xd8dde0,roughness:.35,metalness:.55}),tx=x1-1.3,tz=z1-1.5;          // a water tank on four legs, the kind every old block has
  [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].forEach(q=>box(.08,1.1,.08,M.steel,tx+q[0],y+.55,tz+q[1]));
  cyl(.72,.72,1.3,tm,tx,y+1.75,tz,18);cyl(.74,.74,.06,tm,tx,y+2.42,tz,18);R.blocks.push([tx-.8,tx+.8,tz-.8,tz+.8]);
  const pm=M.terracotta;for(let i=0;i<3;i++){const px=x0+.6,pz=z0+2.2+i*1.3;cyl(.2,.15,.34,pm,px,y+.17,pz,10);const b=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),M.leaf);b.position.set(px,y+.55,pz);scene.add(b);}
  R.blocks.push([x0,x0+.9,z0+1.8,z0+5.2]);
  const bm=new THREE.MeshStandardMaterial({color:0x8a6a4a,roughness:.8}),bx=o.x-.9,bz=z1-.7;box(1.6,.06,.4,bm,bx,y+.45,bz);box(1.6,.36,.05,bm,bx,y+.72,bz+.2);[-.65,.65].forEach(k=>box(.08,.45,.36,M.steel,bx+k,y+.22,bz));R.blocks.push([bx-.8,bx+.8,bz-.25,bz+.25]);   // a bench with a back, facing north up the side street
  [-.4,.4].forEach((k,i)=>{ACT['aptRoofSeat'+i]={type:'roofseat',ap:[bx+k,bz-.75],an:[bx+k,y+.47,bz-.02],yaw:Math.PI,pose:'sit',label:'坐在公寓頂樓的長椅上',owner:-1201-i,room:null,roof:R,climb:[R.fx,R.fz]};});   // you can sit on it, and so can a neighbour who climbs up for the view (they walk to the foot of the ladder: climb)
  cur=pc;return R;})();
// --- the flat roof of 夕陽小學: a ladder up the north wall (the side away from the gate), the same low wall all round with a gap at the ladder.
//     Up top: two rows of solar panels, a flagpole, and a couple of balls the children kicked up here and never got back ---
const SCHOOL_ROOF=(()=>{const o=WORLD.outdoor.find(q=>q.type==='school');if(!o)return null;const pc=cur;cur=scene;
  const x0=o.x-o.w/2,x1=o.x+o.w/2,z0=o.z-o.d/2,z1=o.z+o.d/2,y=o.h+.25,lx=x1-1.2;
  const R={y,x0:x0+.05,x1:x1-.05,z0:z0+.05,z1:z1-.05,lx,fx:lx,fz:z0-.8,blocks:[],ls:-1,name:'夕陽小學的屋頂',school:true};
  [-.22,.22].forEach(k=>box(.05,y+1.0,.05,M.steel,lx+k,(y+1.0)/2,z0-.12));
  for(let h=.3;h<y+.9;h+=.3)box(.44,.03,.03,M.steel,lx,h,z0-.12,{shadow:false});
  box(.7,.04,.5,M.steel,lx,3.3,z0-.3,{shadow:false});                                                              // one landing half way
  const wm=new THREE.MeshStandardMaterial({color:0xe6d6b4,roughness:.9}),cx=o.x,cz=o.z,w=o.w+.5,d=o.d+.5;
  box(w,.32,.12,wm,cx,y+.16,z1+.19);box(.12,.32,d,wm,x0-.19,y+.16,cz);box(.12,.32,d,wm,x1+.19,y+.16,cz);
  box(lx-.4-(x0-.25),.32,.12,wm,(x0-.25+lx-.4)/2,y+.16,z0-.19);box(x1+.25-(lx+.4),.32,.12,wm,(lx+.4+x1+.25)/2,y+.16,z0-.19);
  const pm=new THREE.MeshStandardMaterial({color:0x1d3557,roughness:.25,metalness:.6});                           // solar panels on little frames, tilted to the sun
  for(const pz of[z0+3.4,z0+5.6]){const b=new THREE.Mesh(new THREE.BoxGeometry(3.6,.05,1.3),pm);b.position.set(o.x-.9,y+.45,pz);b.rotation.x=-.35;scene.add(b);const fr=new THREE.Mesh(new THREE.BoxGeometry(3.72,.1,1.42),M.steel);fr.position.set(o.x-.9,y+.42,pz);fr.rotation.x=-.35;fr.castShadow=true;scene.add(fr);R.panelFrames=(R.panelFrames||0)+1;   // an aluminium frame under the glass, so the panel has some thickness seen edge-on
    [-1.6,1.6].forEach(k=>box(.06,.45,.06,M.steel,o.x-.9+k,y+.22,pz));R.blocks.push([o.x-2.8,o.x+1,pz-.75,pz+.75]);}
  cyl(.04,.04,3.2,M.steel,x0+.6,y+1.6,z1-.6,8);const fl=new THREE.Mesh(new THREE.PlaneGeometry(.9,.55,10,2),new THREE.MeshStandardMaterial({color:0x2f8f5b,side:THREE.DoubleSide,roughness:.8}));fl.position.set(x0+1.06,y+2.9,z1-.6);fl.geometry.translate(.45,0,0);fl.position.x-=.45;scene.add(fl);R.flag=fl;R.blocks.push([x0+.45,x0+.75,z1-.75,z1-.45]);   // the school flag (the green of the sign over the gate)
  R.lost=[['tennis',x1-1.1,z1-1.2],['basket',x0+1.4,z0+1.4]].map(q=>{const B=BALLS[q[0]],b=addBall(B[0],B[1],B[2],B[3],B[4],B[5](),q[1],y+B[1]+.02,q[2]);b.kind=q[0];b.roofLost=true;return b;});   // kicked up here weeks ago
  ACT.schoolRoofBall={type:'roofball',ap:[R.fx,R.fz],an:[x0+.95,y+.92,z1-2],yaw:-Math.PI/2,pose:'idle',label:'在學校屋頂上找球',owner:-1301,room:null,roof:R,climb:[R.fx,R.fz]};   // a grown-up who fetches the children's ball stands up here by the west wall
  cur=pc;return R;})();
// the school flag flaps on its pole: hardly at all on a still day, hard in a gale (it turns about the pole, plus a quick flutter)
function flagWave(R){const f=R.flag;if(!f)return;const w=Math.min(1,(windS||0)/10),t=performance.now()/1000;if(windS>.3){const to=Math.atan2(-windZ,windX);R.flagDir=R.flagDir==null?to:R.flagDir+Math.atan2(Math.sin(to-R.flagDir),Math.cos(to-R.flagDir))*.02;}   // the flag streams out downwind (turning round slowly when the wind changes)
  f.rotation.y=(R.flagDir||0)+Math.sin(t*1.3)*(.15+.45*w)*(1-.5*w)+Math.sin(t*7.1)*.08*w;f.rotation.x=Math.sin(t*5.3)*.05*w;
  // the cloth ripples: waves run from the pole to the loose end, bigger and quicker the harder the wind (still at the pole, most at the tip); only drawn when you are near enough to see it
  if(Math.hypot(pos.x-f.position.x,pos.z-f.position.z)>60)return;const P=f.geometry.attributes.position,a=.02+.09*w,k=9,sp=3+6*w;
  for(let i=0;i<P.count;i++){const x=P.getX(i),u=x/.9;P.setZ(i,Math.sin(x*k-t*sp+P.getY(i)*1.5)*a*u+Math.sin(x*k*.5-t*sp*.6)*a*.4*u);}P.needsUpdate=true;f.geometry.computeVertexNormals();R.flagRipple=(R.flagRipple||0)+1;}
// near the school in the daytime, a child who sees you asks for help: their ball is stuck up on the roof (once a day, while a ball is still up there)
function lostBallAsk(R){if(R.askDay===day||onRoofTop||climb||ride||onBus||clock<7||clock>=18.5||rainOn)return;if(!R.lost.some(b=>b.roofLost&&!b.held))return;
  if(Math.hypot(pos.x-(R.x0+R.x1)/2,pos.z-(R.z0+R.z1)/2)>16)return;
  const k=people.find(n=>n.o.kid&&!n.hidden&&!n.riding&&!n.lie&&!n.react&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<7);if(!k)return;
  R.askDay=day;stats.roofBallAsk=(stats.roofBallAsk||0)+1;react(k,'可以幫我們拿屋頂上的球嗎？上次不小心踢上去了，我們爬不上去……',3.2,'wave');
  say('🏫 '+k.o.name+'拜託你：學校屋頂上卡了小朋友的球。梯子在學校北邊那面牆、靠東邊的角落（按 L 抓住，按住 W 往上爬）。');}
// around lunchtime the children play ball by the school, and once a day one may end up on the roof again (only a ball that was got down before, not in your hands).
// A child near the school kicks it too high and you see it sail up and stop on the roof; with no child about, it only happens out of your sight (the ball more than 30 m from you, you not near the school)
function lostBallKick(R){if(R.kickDay===day||clock<12.2||clock>=13.5||rainOn||onRoofTop)return;R.kickDay=day;if(Math.random()<.4)return;
  const cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,far=q=>Math.hypot(q.p.x-pos.x,q.p.z-pos.z)>30;
  const sky=(x,z)=>!roomAt(x,z)&&!pboxes.some(q=>q[2]>.3&&x>q[0]-.3&&x<q[1]+.3&&z>q[4]-.3&&z<q[5]+.3);   // outdoors with open sky overhead (not in a house, not under the canopy)
  const k=people.find(n=>n.o.kid&&!n.hidden&&!n.riding&&!n.lie&&!n.react&&!n.onRoof&&!(n.climbH>0)&&Math.hypot(n.pos.x-cx,n.pos.z-cz)<22&&sky(n.pos.x,n.pos.z));
  const b=R.lost.find(q=>!q.roofLost&&!q.held&&!q.roofKick&&(far(q)||(k&&Math.hypot(q.p.x-k.pos.x,q.p.z-k.pos.z)<4)));if(!b)return;
  const i=R.lost.indexOf(b),tx=i?R.x0+1.4:R.x1-1.1,tz=i?R.z0+1.4:R.z1-1.2;
  if(!k){if(Math.hypot(pos.x-cx,pos.z-cz)<30)return;b.p.set(tx,R.y+b.r+.02,tz);b.v.set(0,0,0);b.roofLost=true;stats.roofKick=(stats.roofKick||0)+1;return;}
  const cl=(v,a,c)=>Math.max(a+1.2,Math.min(c-1.2,v));   // the child kicks it from just in front of their feet, toward the roof (a ball that was out of sight was there all along)
  let v=null,from=null;for(const t of[[cl(k.pos.x,R.x0,R.x1),cl(k.pos.z,R.z0,R.z1)],[tx,tz],[i?R.x1-1.1:R.x0+1.4,i?R.z1-1.2:R.z0+1.4]]){const ux=t[0]-k.pos.x,uz=t[1]-k.pos.z,ul=Math.hypot(ux,uz)||1;from=new THREE.Vector3(k.pos.x+ux/ul*.55,b.r+.03,k.pos.z+uz/ul*.55);v=lobTo(R,from,t[0],t[1],b.r);if(v)break;}   // the roof spot nearest the child, else a corner
  if(!v)return;b.p.copy(from);b.v.set(0,0,0);b.ground=false;b.kickBy=k.o.name;b.roofKick={drag:b.drag,t:0,k,wait:.36,from,v};b.drag=0;   // the foot swings back first; the ball leaves it a moment later
  react(k,['啊！踢太高了！','糟糕，球飛到屋頂上去了！'][i?1:0],2.4,'kick');k.react.at={pos:{x:from.x+(from.x-k.pos.x)*4,z:from.z+(from.z-k.pos.z)*4}};stats.roofKick=(stats.roofKick||0)+1;stats.roofKickSeen=(stats.roofKickSeen||0)+1;
  if(Math.hypot(pos.x-k.pos.x,pos.z-k.pos.z)<45)say('⚽ '+k.o.name+'一腳踢太高，'+b.name+'飛上了學校的屋頂！（梯子在學校北邊那面牆、靠東邊的角落）');}
// a high lob from p onto the roof at (tx,tz): the speed it needs, or null if it would hit a wall or roof on the way (tried out in small steps first)
function lobTo(R,p,tx,tz,r){const g=GMODES[gIdx][0],top=R.y+2.6,vy=Math.sqrt(2*g*(top-p.y)),T=vy/g+Math.sqrt(2*(top-R.y-r)/g),v=new THREE.Vector3((tx-p.x)/T,vy,(tz-p.z)/T);
  for(let t=.03;t<T+.5;t+=.03){const x=p.x+v.x*t,y=p.y+vy*t-g*t*t/2,z=p.z+v.z*t;if(x<BB.x0+r||x>BB.x1-r||z<BB.z0+r||z>BB.z1-r)return null;   // balls cannot leave the edge of the world
    
    if(x>R.x0&&x<R.x1&&z>R.z0&&z<R.z1&&vy-g*t<0&&y<R.y+r+.45)return y>R.y+r*.5?v:null;
    if(y>r+.05&&pboxes.some(q=>x>q[0]-r&&x<q[1]+r&&y>q[2]-r&&y<q[3]+r&&z>q[4]-r&&z<q[5]+r))return null;}
  return null;}
// a ball kicked up flies with no air drag (so the lob lands where it was aimed) and stops dead where it drops on the roof, in the corner by the low wall
function roofKickFly(R,dt){const q=R.kickTalk;if(q&&(q.t-=dt)<=0&&(!q.k.react||q.t<-8)){R.kickTalk=null;const k=q.k;if(!q.k.react&&!k.hidden&&Math.hypot(pos.x-k.pos.x,pos.z-k.pos.z)<45)react(k,'球卡在屋頂上了……誰可以幫我們拿下來？',3,'wave');}   // a moment later the child looks up at the roof and asks round
  for(const b of R.lost){const f=b.roofKick;if(!f)continue;if(f.wait>0){f.wait-=dt;b.p.copy(f.from);b.v.set(0,0,0);if(f.wait<=0)b.v.copy(f.v);continue;}f.t+=dt;
    const over=b.p.x>R.x0&&b.p.x<R.x1&&b.p.z>R.z0&&b.p.z<R.z1;
    if(over&&b.p.y>R.y&&((b.v.y<0&&b.p.y<R.y+b.r+.45)||b.ground)){b.p.y=R.y+b.r+.02;b.v.set(0,0,0);b.roofLost=true;b.drag=f.drag;b.roofKick=null;
      R.kickTalk={k:f.k,t:1.2};const d=pets.find(q=>Math.hypot(q.x-b.p.x,q.z-b.p.z)<22);if(d){bark(d);setTimeout(()=>bark(d),500);d.mood='對著屋頂汪汪叫';d.think=2.5;stats.dogRoofBark=(stats.dogRoofBark||0)+1;if(Math.hypot(pos.x-d.x,pos.z-d.z)<35)setTimeout(()=>say('🐕 '+d.name+'跑到學校旁邊，對著屋頂汪汪叫，好像在說「球在上面！」'),900);}continue;}   // the dog saw it go up, too
    if(b.held||f.t>5||(b.ground&&f.t>.3)){b.drag=f.drag;b.roofKick=null;}}}   // it hit something on the way, or was caught: an ordinary ball again
// the two school balls are kept in the save: up on the roof or down somewhere in town (one in your hands counts as at your feet), and whether today's ask and kick have happened
function roofBallSave(){const R=SCHOOL_ROOF;if(!R)return[];return[R.askDay??-1,R.kickDay??-1,...R.lost.map(b=>{const P=held===b?pos:b.p;return[b.roofLost||b.roofKick?1:0,+P.x.toFixed(2),+P.z.toFixed(2)];})];}
function roofBallLoad(a){const R=SCHOOL_ROOF;if(!R||a.length<2+R.lost.length)return;if(isFinite(a[0]))R.askDay=a[0];if(isFinite(a[1]))R.kickDay=a[1];
  R.lost.forEach((b,i)=>{const e=a[2+i];if(!Array.isArray(e)||!isFinite(e[1])||!isFinite(e[2]))return;const up=e[0]===1,r=b.r;
    const x=up?Math.max(R.x0+.4,Math.min(R.x1-.4,e[1])):Math.max(BB.x0+r,Math.min(BB.x1-r,e[1])),z=up?Math.max(R.z0+.4,Math.min(R.z1-.4,e[2])):Math.max(BB.z0+r,Math.min(BB.z1-r,e[2]));
    b.roofKick=null;b.held=false;b.roofLost=up;b.p.set(x,up?R.y+r+.02:r+.02,z);b.v.set(0,0,0);b.mesh.position.copy(b.p);});}
// a grown-up up on the school roof for the children's ball: after a moment looking round, they gather the balls and toss them down over the west wall
function npcBallFetch(R,dt){const q=R.reply;if(q&&(q.t-=dt||.016)<=0){R.reply=null;if(!q.a.react&&!q.a.hidden)react(q.a,['不客氣！下次踢小力一點喔～','不會啦！玩的時候小心一點喔。'][day%2],2.6,'wave');}   // the grown-up answers the children's thank-you a moment later
  for(const n of people){const W=n.rw;if(W&&(n.hidden||n.onRoof!==R||n.act!=='schoolRoofBall')){if(W.cur&&W.cur.carryN===n){const b=W.cur;b.held=false;b.carryN=null;b.p.set(Math.max(R.x0+.4,Math.min(R.x1-.4,b.p.x)),R.y+b.r+.02,Math.max(R.z0+.4,Math.min(R.z1-.4,b.p.z)));b.v.set(0,0,0);b.ground=true;}n.rw=null;}   // called away mid-fetch: the ball in hand is put down where they stand
    if(n.onRoof!==R||n.act!=='schoolRoofBall'||n.phase!=='at'||n.settle<1.5||n.fetchDone===day)continue;n.fetchDone=day;R.fetchDay=day;
    const bs=R.lost.filter(b=>b.roofLost&&!b.held&&!b.roofKick);if(!bs.length)continue;
    n.rw={x:n.pos.x,z:n.pos.z,balls:bs,n:0,stage:'next',t:0,path:[]};stats.npcRoofWalk=(stats.npcRoofWalk||0)+1;speak(n,bs.length>1?'球在那邊……還有一顆在那邊。':'球在那邊！');}}
// a way across the school roof that keeps clear of the solar panels, the flagpole and the low wall: a small grid, searched outward from the start, then straightened
function roofPath(R,ax,az,bx,bz){const s=.25,m=.3,nx=Math.ceil((R.x1-R.x0)/s),nz=Math.ceil((R.z1-R.z0)/s),X=i=>R.x0+i*s+s/2,Z=j=>R.z0+j*s+s/2;
  const okP=(x,z)=>x>R.x0+m&&x<R.x1-m&&z>R.z0+m&&z<R.z1-m&&!R.blocks.some(c=>x>c[0]-m&&x<c[1]+m&&z>c[2]-m&&z<c[3]+m),ok=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&okP(X(i),Z(j));
  const near=(x,z)=>{let best=null,bd=1e9;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if(ok(i,j)){const d=Math.hypot(X(i)-x,Z(j)-z);if(d<bd){bd=d;best=[i,j];}}return best;};
  const A=near(ax,az),B=near(bx,bz);if(!A||!B)return[];const from=new Map(),key=(i,j)=>i*1000+j,q=[A];from.set(key(...A),null);
  while(q.length){const c=q.shift();if(c[0]===B[0]&&c[1]===B[1])break;for(const d of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=c[0]+d[0],j=c[1]+d[1],k=key(i,j);if(from.has(k)||!ok(i,j))continue;if(d[0]&&d[1]&&(!ok(c[0]+d[0],c[1])||!ok(c[0],c[1]+d[1])))continue;from.set(k,c);q.push([i,j]);}}
  if(!from.has(key(...B)))return[];const cells=[];for(let c=B;c;c=from.get(key(...c)))cells.unshift([X(c[0]),Z(c[1])]);
  const clear=(p,q2)=>{const L=Math.hypot(q2[0]-p[0],q2[1]-p[1]);for(let t=0;t<=L;t+=.1){const f=L?t/L:0;if(!okP(p[0]+(q2[0]-p[0])*f,p[1]+(q2[1]-p[1])*f))return false;}return true;};
  const out=[];let cur=[ax,az];for(let i=0;i<cells.length;){let j=cells.length-1;while(j>i&&!clear(cur,cells[j]))j--;out.push(cells[j]);cur=cells[j];i=j+1;}return out;}
// each moment of a grown-up's walk about the school roof: to a ball, bend and pick it up, carry it to the west edge, throw it down to the children, then the next one, then back
function roofWalkStep(n,R,dt){const W=n.rw;let pose='idle',yaw=null,label='在學校屋頂上找球';
  W.age=(W.age||0)+dt;if(W.age>150){const b=W.cur;if(b&&b.carryN===n){b.held=false;b.carryN=null;b.p.set(W.x,R.y+b.r+.02,W.z);b.v.set(0,0,0);b.ground=true;}n.rw=null;return null;}   // stuck somehow: give up rather than stay up there for ever
  if(W.stage==='next'){const b=W.balls.find(c=>c.roofLost&&!c.held&&!c.roofKick&&c.p.y>R.y-.1);
    if(b){W.cur=b;W.stage='go';W.path=roofPath(R,W.x,W.z,b.p.x,b.p.z);}else{W.cur=null;W.stage='back';const A=ACT.schoolRoofBall;W.path=roofPath(R,W.x,W.z,A.an[0],A.an[2]);}}
  if(W.path.length){const q=W.path[0],dx=q[0]-W.x,dz=q[1]-W.z,d=Math.hypot(dx,dz),st=1.05*dt;yaw=Math.atan2(dx,dz);if(d<=st){W.x=q[0];W.z=q[1];W.path.shift();}else{W.x+=dx/d*st;W.z+=dz/d*st;}pose='walk';n.ph+=dt*7.2;
    label=W.stage==='go'?'走過去撿球':W.stage==='edge'?'把球拿到屋頂邊邊':'走回原來的地方';}
  else if(W.stage==='go'){const b=W.cur;if(!b||!b.roofLost||b.held){W.stage='next';}else{yaw=Math.atan2(b.p.x-W.x,b.p.z-W.z);if(Math.hypot(b.p.x-W.x,b.p.z-W.z)>1.3){W.stage='next';W.balls=W.balls.filter(c=>c!==b);}else{W.stage='pick';W.t=.8;}}}
  else if(W.stage==='pick'){const b=W.cur;pose='bend';label='彎腰撿球';yaw=Math.atan2(b.p.x-W.x,b.p.z-W.z);W.t-=dt;if(W.t<=0){if(!b.roofLost||b.held){W.stage='next';}else{b.held=true;b.carryN=n;b.v.set(0,0,0);W.stage='edge';W.path=roofPath(R,W.x,W.z,R.x0+.2,Math.max(R.z0+1,Math.min(R.z1-1.2,W.z)));}}}
  else if(W.stage==='edge'){yaw=-Math.PI/2;pose='wave';label='對下面的小朋友喊';W.t=.6;W.stage='throw';speak(n,W.n?'還有一顆！接好喔！':'找到了！下面的小朋友，接好喔！');}
  else if(W.stage==='throw'){yaw=-Math.PI/2;pose='wave';W.t-=dt;if(W.t<=0){const b=W.cur;b.held=false;b.carryN=null;b.p.set(Math.min(W.x-.35,R.x0+.25),R.y+1.15,W.z);b.v.set(-3.6,2.6,0);b.ground=false;b.npcDrop=n.o.name;b.kickBy=n.o.name;b.kickAt=performance.now()/1000;W.n++;W.balls=W.balls.filter(c=>c!==b);W.cur=null;W.stage='next';stats.npcRoofThrow=(stats.npcRoofThrow||0)+1;}}
  else if(W.stage==='back'){n.rw=null;return null;}
  if(W.cur&&W.cur.carryN===n&&W.stage!=='pick'){const b=W.cur,fy=yaw==null?n.yaw||0:yaw;b.p.set(W.x+Math.sin(fy)*.32,(n.y||R.y+.9)+.3,W.z+Math.cos(fy)*.32);b.v.set(0,0,0);b.mesh.position.copy(b.p);}
  n.pos.x=W.x;n.pos.z=W.z;return{pose,yaw,label};}
// you are up on the school roof with one of the children's balls in your hands: a child below (within 14 m of the school) calls up to have it thrown down (once for each ball)
function roofCallUp(R){if(!onRoofTop||aloft!==R||!held||!held.roofLost||held.callDay===day)return;
  const cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,k=people.find(n=>n.o.kid&&!n.hidden&&!n.riding&&!n.lie&&!n.react&&Math.hypot(n.pos.x-cx,n.pos.z-cz)<14);if(!k)return;
  held.callDay=day;stats.roofCallUp=(stats.roofCallUp||0)+1;react(k,held.kind==='basket'?'是我們的籃球！丟下來給我！我接得到！':'那是我的網球！丟下來，我來接！',3,'wave');k.react.at={pos:{x:pos.x,z:pos.z}};
  say('🧒 '+k.o.name+'在下面喊：「丟下來給我！」（往小朋友那邊丟，他會跑過去接）');}
// a ball you throw down off the school roof that comes down right beside a child is caught in both hands (and held up for a moment) instead of hitting the ground
// where a ball you threw off the roof will come down to catching height (same gravity and air drag as the real ball), or null if it lands back on the roof or off the world
function ballDrop(R,b){const g=GMODES[gIdx][0],p=b.p.clone(),v=b.v.clone(),h=.02;for(let t=0;t<6;t+=h){v.y-=g*h;v.multiplyScalar(Math.exp(-b.drag*h));p.addScaledVector(v,h);
    if(v.y<0&&p.y<R.y+.2&&p.x>R.x0&&p.x<R.x1&&p.z>R.z0&&p.z<R.z1)return null;if(v.y<0&&p.y<=1.05)return p.x<BB.x0+.5||p.x>BB.x1-.5||p.z<BB.z0+.5||p.z>BB.z1-.5?null:[p.x,p.z];}return null;}
// a child near where your throw will come down runs over (faster than walking) to get under it; the spot is worked out again every moment as the ball flies
function roofDash(R,dt){const now=performance.now()/1000;
  for(const b of R.lost){if(!b.roofLost||b.held||b.roofKick||b.ground||(b.kickBy!=='你'&&!b.npcDrop)||now-(b.kickAt||0)>4)continue;
    const D=b.dashK;if(D&&(D.k.hidden||D.k.lie||D.k.riding))b.dashK=null;
    if(b.p.y<1.7&&b.v.y<0&&!b.dashK)continue;const q=ballDrop(R,b);if(!q)continue;
    if(!b.dashK){const k=people.filter(n=>n.o.kid&&!n.hidden&&!n.riding&&!n.lie&&!n.sit&&!(n.climbH>0)&&!n.onRoof&&!n.dash&&!roomAt(n.pos.x,n.pos.z)&&Math.abs((n.y||n.stand)-n.stand)<.08&&Math.hypot(n.pos.x-q[0],n.pos.z-q[1])<6)
        .sort((a,c)=>Math.hypot(a.pos.x-q[0],a.pos.z-q[1])-Math.hypot(c.pos.x-q[0],c.pos.z-q[1]))[0];if(!k)continue;
      b.dashK={k};k.dash={b,t:3.5};k.react=null;speak(k,b.kind==='basket'?'我來接！我來接！':'我接得到！');stats.roofDash=(stats.roofDash||0)+1;}
    const k=b.dashK.k;if(k.dash&&k.dash.b===b){k.dash.x=q[0];k.dash.z=q[1];}}
  for(const n of people){const D=n.dash;if(!D)continue;D.t-=dt;const b=D.b,got=R.catching&&R.catching.k===n;
    if(got||b.held||b.ground||D.t<=0||n.hidden||n.lie||n.riding){n.dash=null;if(b.dashK&&b.dashK.k===n)b.dashK=null;
      if(!got&&!b.held&&b.ground&&!b.caughtBy&&Math.hypot(n.pos.x-b.p.x,n.pos.z-b.p.z)<3){stats.roofDashMiss=(stats.roofDashMiss||0)+1;speak(n,'啊，差一點點就接到了！');}
      if(!got&&!n.react)begin(n);continue;}
    if(D.x!=null){n.phase='go';n.path=[[D.x,D.z]];}}}
function roofCatch(R,dt){roofCallUp(R);roofDash(R,dt);const c=R.catching;if(c){c.t-=dt;const k=c.k,b=c.b,fx=Math.sin(k.yaw||0),fz=Math.cos(k.yaw||0);b.p.set(k.pos.x+fx*.32,(k.y||k.stand||.9)+.35,k.pos.z+fz*.32);b.v.set(0,0,0);b.mesh.position.copy(b.p);
    if(c.t<=0||k.hidden){R.catching=null;b.held=false;b.p.set(k.pos.x+fx*.35,b.r+.02,k.pos.z+fz*.35);b.ground=true;b.caughtBy=k;}return;}
  for(const b of R.lost){if(!b.roofLost||b.held||b.roofKick||(b.kickBy!=='你'&&!b.npcDrop)||b.v.y>=0||b.p.y>1.7||b.p.y<.5)continue;
    const k=people.find(n=>n.o.kid&&!n.hidden&&!n.riding&&!n.lie&&!n.sit&&!(n.climbH>0)&&Math.hypot(n.pos.x-b.p.x,n.pos.z-b.p.z)<1.1);if(!k)continue;
    b.held=true;R.catching={b,k,t:1.3};react(k,'接到了！',1.3,'catch');k.react.at={pos:{x:b.p.x,z:b.p.z}};return;}}
// a lost ball from the school roof lands down on the ground in the daytime with a child nearby: they are delighted to have it back
function lostBallStep(dt){const R=SCHOOL_ROOF;if(!R)return;npcBallFetch(R,dt);roofCatch(R,dt);lostBallAsk(R);lostBallKick(R);roofKickFly(R,dt||.016);flagWave(R);for(const b of R.lost){if(!b.roofLost||b.held||b.p.y>1||!b.ground)continue;b.roofLost=false;if(b.npcDrop){const who=b.npcDrop;b.npcDrop=null;stats.npcRoofBall=(stats.npcRoofBall||0)+1;const cg=!!b.caughtBy,k=b.caughtBy||people.find(n=>n.o.kid&&!n.hidden&&!n.riding&&!n.lie&&Math.hypot(n.pos.x-b.p.x,n.pos.z-b.p.z)<18);b.caughtBy=null;if(cg)stats.npcRoofCatch=(stats.npcRoofCatch||0)+1;   // a child who caught the grown-up's throw is not your catch
      if(k&&(!k.react||cg)){react(k,cg?'接到了！謝謝'+who+'！':'謝謝'+who+'！球終於拿下來了！',2.6,'wave');const a=people.find(n=>n.o.name===who&&!n.hidden);if(a&&R.replyDay!==day){R.replyDay=day;R.reply={a,t:2.8};}}if(Math.hypot(pos.x-b.p.x,pos.z-b.p.z)<35)say('🎾 '+who+'從學校屋頂把'+b.name+'丟下來了'+(k?cg?'，'+k.o.name+'在下面接住了！':'，'+k.o.name+'跑過去撿。':'。'));continue;}if(Math.hypot(pos.x-b.p.x,pos.z-b.p.z)>45)continue;   // came down with you nowhere near: not your doing, so no message and no credit
    stats.roofBalls=(stats.roofBalls||0)+1;
    const k=b.caughtBy||people.find(n=>n.o.kid&&!n.hidden&&!n.riding&&!n.lie&&Math.hypot(n.pos.x-b.p.x,n.pos.z-b.p.z)<18),cg=!!b.caughtBy;b.caughtBy=null;
    if(k&&cg){k.like=Math.min(5,k.like+.5);stats.roofCatch=(stats.roofCatch||0)+1;react(k,'好球！我接到了！謝謝你幫我們拿下來！',3,'wave');say('🙌 '+k.o.name+'在下面接住了你丟下來的'+b.name+'！');}
    else if(k){k.like=Math.min(5,k.like+.3);react(k,b.kind==='basket'?'哇！是我們上次投到屋頂上的籃球！謝謝你幫我們拿下來！':'那是我的網球！卡在屋頂上好久了，謝謝你！',3,'wave');say('🎾 你把卡在學校屋頂上的'+b.name+'丟下來了，'+k.o.name+'好開心！');}
    else say('你把卡在學校屋頂上的'+b.name+'丟下來了。小朋友下次就有球可以玩了。');}}
const ROOFS=[ROOF,APT_ROOF,SCHOOL_ROOF].filter(Boolean);
function nearLadder(){if(ride||onBus||seat||aloft)return null;return ROOFS.find(R=>Math.hypot(pos.x-R.fx,pos.z-R.fz)<1.3)||null;}
function roofBlocked(x,z){const R=aloft;if(x<R.x0+PR||x>R.x1-PR||z<R.z0+PR||z>R.z1-PR){
    return!(Math.abs(x-R.lx)<.3&&(R.ls>0?z>R.z1-PR-.01&&z<R.z1+.3:z<R.z0+PR+.01&&z>R.z0-.3));}          // only the gap at the ladder lets you a little nearer the edge
  for(const c of R.blocks)if(x>c[0]-PR&&x<c[1]+PR&&z>c[2]-PR&&z<c[3]+PR)return true;return false;}
// climbing is done by hand now: at the foot of a ladder (or at the gap in the low wall up top) press L to take hold, then hold W to go up and S to go down,
// one rung at a time; let go of both and you just hang there. At the top you step over onto the roof; at the bottom, back onto the ground
let roofBusy=false,climb=null;const CLIMB_V=1.15;
const ladderZ=R=>R.ls>0?R.H.z1+.12+.42:R.z0-.05-.12-.42;   // where you hang: just off the rungs, on the outside of the wall
// on a phone there is no L key: the same notes name the buttons on the screen instead
function phoneL(s){if(!isTouch)return s;return[['按 L 下去。想飛的話，按 9 背上滑翔翼跳出去','按「下燈塔」下去。想飛的話，按「滑翔翼」跳出去'],['按 L 下去，或按 9 背上滑翔翼飛出去','按「下燈塔」下去，或按「滑翔翼」飛出去'],
  ['按 L 從梯子下去','按「爬下梯子」就能下去'],['走過去再按 L','走過去再按「爬下梯子」'],['按 L 下去','按「爬下梯子」下去'],['在梯子下面按 L 爬上去','在梯子下面按「爬梯子上屋頂」'],['爬梯子（按 L）上屋頂','爬梯子上屋頂'],['缺口按 L','缺口按「爬下梯子」'],['撿起來（E）','撿起來']].reduce((t,[a,b])=>t.replace(a,b),s);}
function ladderHint(){if(stats.ladderTold||stats.ladderGrab||climb||!nearLadder())return;stats.ladderTold=1;say(isTouch?'這裡有梯子：按「爬梯子」的按鈕抓住，再把搖桿往上推。':'這裡有梯子：按 L（手把按 A）抓住，按住 W（左搖桿往上）爬上去。');}
function climbRoof(){if(roofBusy||crateNo('爬梯子'))return;if(climb){say(isTouch?'你正抓著梯子：搖桿往上推是爬上去，往下拉是爬下來。':climb.h<.05?'按住 S 從梯子下來，按住 W 往上爬。':'你正抓著梯子：按住 W 往上爬、按住 S 往下爬。');return;}
  const up=!aloft,R=up?nearLadder():aloft;if(!R||R===true)return;const edge=R.ls>0?R.z1:R.z0;if(!up&&Math.hypot(pos.x-R.lx,pos.z-edge)>1.6){say(phoneL(R===ROOF?'梯子在屋頂後面那一邊（有缺口的地方）。走過去再按 L。':R===SCHOOL_ROOF?'梯子在學校屋頂北邊那一面、靠東邊的角落（矮牆有缺口的地方）。走過去再按 L。':'梯子在頂樓北邊那一面（矮牆有缺口的地方）。走過去再按 L。'));return;}
  aloft=false;onRoofTop=false;scope=false;vel.x=vel.z=0;jumpV=0;crouch=false;actKey='';
  climb={R,h:up?0:R.y,rung:up?0:Math.floor(R.y/.3),up};pos.x=R.lx;pos.z=ladderZ(R);jumpY=climb.h;yaw=R.ls>0?0:Math.PI;pitch=up?.35:-.25;tone(330,.06,.08,'square');
  stats.ladderGrab=(stats.ladderGrab||0)+1;say(up?'你抓住梯子了。按住 W 往上爬（手機：搖桿往上），按住 S 往下。':'你翻過矮牆、抓住梯子。按住 S 往下爬，按住 W 可以再爬回去。');}
function climbTop(R){const edge=R.ls>0?R.z1:R.z0;climb=null;jumpY=jumpV=0;aloft=R;onRoofTop=true;pos.x=R.lx;pos.z=edge-R.ls*.75;yaw=R.ls<0?Math.PI:0;pitch=-.05;
    if(R===APT_ROOF){const first=!stats.aptRoof;stats.aptRoof=(stats.aptRoof||0)+1;say(phoneL(first?'你爬了三層樓的鐵梯，上到夕陽公寓的頂樓了！這裡是鎮上最高的地方：看得到支線街、學校的操場、大馬路和遠遠的海。後面有一個大水塔，前面有一張長椅。按 L 從梯子下去。':'你又爬上公寓頂樓了。風好大！按 L 下去。'));}
    else if(R===SCHOOL_ROOF){const first=!stats.schoolRoof;stats.schoolRoof=(stats.schoolRoof||0)+1;say(phoneL(first?'你爬上夕陽小學的屋頂了！上面有兩排太陽能板和學校的綠色旗子。咦，角落好像有小朋友踢上來的球……把球撿起來（E）往下丟，小朋友會很開心。按 L 從梯子下去。':'你又爬上學校的屋頂了。按 L 下去。'));}
    else{const first=!stats.roof;stats.roof=(stats.roof||0)+1;say(phoneL(first?'你爬上夕陽商店的屋頂了！從這裡看得到整條街和遠遠的海。週末晚上 8 點在這裡看煙火最清楚。按 L 從梯子下去。':'你又爬上商店屋頂了。按 L 下去。'));}}
function climbBottom(R){climb=null;jumpY=jumpV=0;pos.x=R.lx;pos.z=R.fz;yaw=R.ls>0?Math.PI:0;pitch=-.1;stats.ladderDown=(stats.ladderDown||0)+1;say('你從梯子爬下來了。');}
// space on a ladder: let go and drop to the ground. Low down you just hop off; from high up you land with a thump, your legs tingle and you lose some puff
let dropFrom=null,landAt=-1e9;   // landAt: a hard landing bends your knees for a moment (the camera dips with it)
function letGo(){const C=climb;if(!C)return;climb=null;const R=C.R;dropFrom=C.h;jumpY=C.h;jumpV=0;const nz=pos.z+(R.ls>0?.3:-.3);if(!blocked(pos.x,nz))pos.z=nz;stats.ladderDrop=(stats.ladderDrop||0)+1;actKey='';}
function dropLand(h){const t=h<1.3?'你從梯子上跳下來，穩穩站好。':h<3.6?'咚！你從 '+h.toFixed(1)+' 公尺高的梯子跳下來，腳有點麻。':'哎唷！從 '+h.toFixed(1)+' 公尺高跳下來，腳好麻……下次還是用爬的吧。';
  if(h>=1.3){landAt=performance.now();stam=Math.max(0,stam-(h<3.6?.1:.25));jolt(h<3.6?2:3);sfxBump();}say(t+(h>=1.3?'（體力 −'+(h<3.6?10:25)+'%）':''));
  if(h>=3){const n=people.find(m=>!m.hidden&&!m.riding&&!m.lie&&!m.react&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<12);if(n){stats.dropSeen=(stats.dropSeen||0)+1;react(n,n.o.kid?'哇！好高喔！你好厲害！':n.guard?'喂！從那麼高跳下來很危險，下次用爬的！':'天啊，你從那麼高跳下來？沒事吧？',2.6,n.o.kid?'wave':'startle');}}}
// each frame on the ladder: up or down at a steady pace, a clank on every rung; taken off it (a taxi, sleeping, being moved) you simply are not on it any more
function ladderStep(dt,f){const C=climb,R=C.R;if(ride||onBus||seat||Math.abs(pos.x-R.lx)>.6||Math.abs(pos.z-ladderZ(R))>.6){climb=null;jumpY=0;return false;}
  vel.x=vel.z=0;jumpV=0;const g=f>.2?1:f<-.2?-1:0;C.h=Math.max(0,Math.min(R.y,C.h+g*CLIMB_V*dt));C.moving=g;
  const rn=Math.floor(C.h/.3);if(rn!==C.rung){C.rung=rn;tone(g>0?340:300,.05,.05,'square');}
  [3.3,6.8].forEach(L=>{if(R===APT_ROOF&&g&&Math.abs(C.h-L)<.06&&C.rest!==L){C.rest=L;say(isTouch?(g>0?'到了一個小平台，可以喘口氣。搖桿繼續往上推。':'到了一個小平台。搖桿繼續往下拉。'):g>0?'到了一個小平台，可以喘口氣。繼續按住 W 往上。':'到了一個小平台。繼續按住 S 往下。',true);}});
  jumpY=C.h;
  if(g>0&&C.h>=R.y-.001){climbTop(R);return false;}
  if(g<0&&C.h<=.001){climbBottom(R);return false;}
  camera.position.set(pos.x,pos.y+C.h,pos.z);camera.rotation.set(pitch,yaw,0);return true;}
let roofSaidAt=0;
function roofStep(){if(!onRoofTop)return;const apt=aloft===APT_ROOF;if(fwOn&&!stats.roofFw){stats.roofFw=1;say('從屋頂看煙火，整片天空都是你的！');}
  const now=performance.now()/1000;if(now<roofSaidAt)return;                 // people down in the street notice you up there: they stop, look up and say something
  {const m=people.find(m=>m.onRoof===aloft&&!m.hidden&&!m.react&&!(m.roofAt>now)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<5);   // a neighbour up here with you on the bench says hello instead of shouting up
    if(m){m.roofAt=now+120;roofSaidAt=now+9;const L=m.like>=2?['一起坐吧，長椅還有一個位子。','你也喜歡上來這裡啊？我們是頂樓同好！']:['你也上來啦？這裡風好舒服。','從這裡看下去，整條街都好小喔。'];react(m,L[day%2],2.6,'wave');stats.roofMeet=(stats.roofMeet||0)+1;return;}}
  const n=people.find(n=>!n.hidden&&!n.lie&&!n.react&&!n.riding&&!n.onRoof&&!(n.roofAt>now)&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<13);if(!n)return;
  n.roofAt=now+90;roofSaidAt=now+9;const k=Math.floor(Math.random()*2);
  const line=aloft===SCHOOL_ROOF?(n.o.kid?['哇！你在學校屋頂上耶！我們的球是不是在上面？','好好喔，我也想上去學校的屋頂！'][k]:n.guard?['喂，學校屋頂不是玩的地方，看完就下來。','小心一點，不要踩到太陽能板！'][k]:['你怎麼爬到學校屋頂上去了？小心喔！','上面是不是有小朋友的球？'][k]):apt?(n.o.kid?['哇！你在公寓最上面耶！好高喔！','你看得到學校的操場嗎？'][k]:n.guard?['喂，那裡有十公尺高，不要靠近邊邊！','頂樓風很大，看完就下來喔。'][k]:['你怎麼爬到公寓頂樓去了？好高啊！','上面看得到海吧？小心一點喔。'][k]):n.o.kid?['哇！你在屋頂上耶！我也想上去！','好高喔！你看得到我家嗎？'][k]:n.o.name==='小芳'?['欸，小心一點，不要踩破我的屋頂喔！','屋頂上風很大，看完夕陽就下來喔。'][k]:n.guard?['喂，上面很危險，玩完就從梯子下來喔。','不要靠近屋頂邊邊，掉下來會受傷的。'][k]:['你怎麼跑到屋頂上去了？小心不要掉下來！','上面的風景好嗎？改天我也想上去看看。'][k];
  react(n,line,2.6,n.o.kid?'wave':'startle');}
function toggleScope(){if(aloft!==true)return;scope=!scope;actKey='';say(scope?'你把眼睛湊到望遠鏡上。遠的東西變得好近！轉頭找找看你家。再按 O 放開。':'你放開望遠鏡。');}
function nearTower(){const I=WORLD.isle;return!ride&&!onBus&&!seat&&!aloft&&Math.hypot(pos.x-I.x,pos.z-(I.z+2.1))<1.5;}
function climbTower(){if(!aloft&&nearTower()&&crateNo('爬樓梯'))return;if(onRoofTop||nearLadder()){climbRoof();return;}const I=WORLD.isle;if(!aloft&&!nearTower())return;const up=!aloft;canvas.style.transition='opacity .4s';canvas.style.opacity=0;sfxDoor(pos.x,pos.z);
  setTimeout(()=>{aloft=up;scope=false;vel.x=vel.z=0;jumpY=jumpV=0;crouch=false;pos.x=I.x;pos.z=I.z+(up?1.17:2.5);yaw=up?Math.PI:0;pitch=up?-.18:-.05;actKey='';canvas.style.opacity=1;
    if(up){const first=!stats.tower;stats.tower=(stats.tower||0)+1;say(phoneL(first?'你爬了 42 階樓梯，到燈塔頂了！整條夕陽街都看得到。繞著燈走一圈看看，按 L 下去。想飛的話，按 9 背上滑翔翼跳出去！':'你又爬上燈塔頂了。按 L 下去，或按 9 背上滑翔翼飛出去。'));}else say('你走下燈塔，回到島上。');},450);}
// --- vaulting: face a wall or fence no higher than 1.2 m and press jump: hands on top, legs over, down on the other side ---
let vault=null;const VAULT_T=.75;
const vaultHands=[-1,1].map(k=>{const skin=new THREE.MeshStandardMaterial({color:0xb9805c,roughness:.8}),m=new THREE.Mesh(new THREE.BoxGeometry(.12,.06,.19),skin),arm=new THREE.Mesh(new THREE.BoxGeometry(.085,.085,.46),skin);
  arm.position.set(k*.04,.17,-.23);arm.rotation.set(.72,-k*.12,0);m.add(arm);m.visible=false;m.userData.k=k;m.userData.dyn=true;scene.add(m);return m;});   // your own two hands and arms, seen on top of the thing you climb
// Is there something to get over right in front of you? Walk a line forward: the first thing on it must be low and within reach, everything on it must be low, and there must be room to land.
function vaultPlan(){if(vault||ride||onBus||seat||aloft||climb||held||decorHeld||glide.on||ferris.on||bump.on||drone.on||jumpY>0||boarding()||waterDepth()>.3)return null;
  if(!vaultables.some(c=>pos.x>c[0]-1.3&&pos.x<c[1]+1.3&&pos.z>c[2]-1.3&&pos.z<c[3]+1.3))return null;
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw);let h=0,near=0;
  for(let d=0;d<=2.6;d+=.05){const x=pos.x+dx*d,z=pos.z+dz*d,hit=colliders.filter(c=>x>c[0]-PR&&x<c[1]+PR&&z>c[2]-PR&&z<c[3]+PR);
    if(hit.length){if(hit.some(c=>!(c.vaultH<=1.2)))return null;if(!h){if(d>.9)return null;near=d;}h=Math.max(h,...hit.map(c=>c.vaultH));}
    else if(h){const x1=pos.x+dx*(d+.1),z1=pos.z+dz*(d+.1);return blocked(x1,z1)?null:{h,near,dx,dz,x0:pos.x,z0:pos.z,x1,z1,t:0,px:pos.x,pz:pos.z};}}
  return null;}
function vaultStart(){const V=vaultPlan();if(!V)return false;vault=V;crouch=false;runLock=false;vel.x=vel.z=0;jumpV=0;actKey='';stats.vaults=(stats.vaults||0)+1;tone(220,.08,.07,'square');
  const e=V.near+PR+.06;for(const m of vaultHands){m.position.set(V.x0+V.dx*e-V.dz*.24*m.userData.k,V.h+.03,V.z0+V.dz*e+V.dx*.24*m.userData.k);m.rotation.y=Math.atan2(V.dx,V.dz);}return true;}
function vaultEnd(){vault=null;jumpY=jumpV=0;actKey='';for(const m of vaultHands)m.visible=false;}
function vaultStep(dt){const V=vault;if(ride||onBus||seat||aloft||Math.hypot(pos.x-V.px,pos.z-V.pz)>.05){vaultEnd();return false;}   // taken away half way (a car, being moved): just let go
  V.t+=dt;const k=Math.min(1,V.t/VAULT_T),m=k*k*(3-2*k),arc=Math.sin(Math.PI*k),w=reduce?0:Math.min(1,arc*1.4);
  pos.x=V.px=V.x0+(V.x1-V.x0)*m;pos.z=V.pz=V.z0+(V.z1-V.z0)*m;vel.x=vel.z=0;jumpV=0;jumpY=arc*(V.h*.6+.15);
  for(const h of vaultHands)h.visible=!third&&k<.7;
  camera.position.set(pos.x,pos.y+jumpY,pos.z);camera.rotation.set(pitch*(1-w)-1.02*w,yaw,reduce?0:arc*.12);       // you look down at your hands and lean over sideways
  if(k>=1){vaultEnd();sfxStep();jolt(1);return false;}return true;}
function vaultHint(){if(stats.vaultTold||!vaultPlan())return;stats.vaultTold=1;say(isTouch?'這個不高，可以翻過去：面向它，按「翻過去」。':'這個不高，可以翻過去：面向它，按空白鍵（手把按 A）。');}
function jump(){if(vault||underRail()||crateNo('跳也不能翻牆'))return;if(climb){letGo();return;}if(seat&&seat.A.pv){swingJump();return;}if(vaultStart())return;if(jumpY===0&&!ride&&!seat&&!aloft&&waterDepth()<.5){jumpV=4.2;jolt(1);}}
// --- the sea ---
// The ground is really flat, so wading is faked: the further out you go, the lower your eyes sink, as if the seabed sloped away.
function waterDepth(){return glide.on||ferris.on||bump.on||ride||onPier(pos.x,pos.z)||onIsle(pos.x,pos.z,-1)||onRaft(pos.x,pos.z,-.3)?0:Math.max(0,Math.min(1.32,(WORLD.shore-pos.z)*.3));}

// --- things you keep in your bag and use ---
// flashlight and umbrella go in your hand (one at a time); the phone shows a map.
const ITEM={flashlight:{name:'手電筒',key:'1'},umbrella:{name:'雨傘',key:'2'},phone:{name:'手機地圖',key:'M'},board:{name:'滑板',key:'4'},kite:{name:'風箏',key:'5'}};
const bag={phone:true},use={flashlight:false,umbrella:false,phone:false,board:false,kite:false};
const boarding=()=>use.board&&!ride&&!onBus&&!seat&&!myRoom()&&waterDepth()<.05;   // actually rolling: outdoors, on dry ground
const hand=new THREE.Group();camera.add(hand);
const torch=new THREE.SpotLight(0xfff0d0,0,22,.5,.55,1.2);torch.position.set(.25,-.2,0);camera.add(torch);torch.target.position.set(0,-.08,-1);camera.add(torch.target);
const handTorch=new THREE.Group(),handBrolly=new THREE.Group();hand.add(handTorch,handBrolly);
(function(){
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.022,.028,.2,12),M.steel);body.rotation.x=Math.PI/2;
  const lens=new THREE.Mesh(new THREE.CylinderGeometry(.036,.03,.05,12),new THREE.MeshBasicMaterial({color:0xfff2cc}));lens.rotation.x=Math.PI/2;lens.position.z=-.12;
  handTorch.add(body,lens);handTorch.position.set(.3,-.27,-.5);
  const cloth=new THREE.MeshStandardMaterial({color:0x1f6a6e,roughness:.8,side:THREE.DoubleSide});
  const top=new THREE.Mesh(new THREE.ConeGeometry(1.15,.36,10,1,true),cloth);top.position.set(.1,.62,-.1);
  const stick=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1.1,6),M.black);stick.position.set(.3,.1,-.42);stick.rotation.z=.18;
  handBrolly.add(top,stick);
})();
function showItems(){torch.intensity=use.flashlight&&!ride?1.7:0;handTorch.visible=use.flashlight&&!ride;handBrolly.visible=use.umbrella&&!ride;$('map').hidden=!use.phone;actKey='';}
function toggleItem(k){if(!bag[k])return;
  if(k!=='phone'&&!use[k]&&crateNo('拿'+ITEM[k].name))return;
  if(k==='phone')use.phone=!use.phone;
  else if(k==='kite'){use.kite=!use.kite;if(use.kite){if(myRoom()){use.kite=false;say('風箏要到外面才能放。');}else say(windS<2.6?'你拿出風箏，可是現在風太小，它飛不起來。等風大一點（下雨前後、暴風雨時風最大）。':'你把風箏放出去了！風推著它往上飛。風越大，飛得越高。');}else say('你把風箏收起來了。');}
  else if(k==='board'){use.board=!use.board;say(use.board?(myRoom()?'滑板準備好了。走到外面就會踩上去（在屋子裡不能溜）。':'你踩上滑板了！輪子會滾，所以比跑步快，也不太費力。'):'你把滑板收起來了。');}
  else{const on=!use[k];use.flashlight=use.umbrella=false;use[k]=on;if(on&&held)putDown();
    if(on)say(k==='umbrella'?'你撐開了雨傘：雨不會落在你身上。':'你打開了手電筒。');}
  showItems();}
const nearItem=()=>{let best=null,bd=1.7;const r=myRoom();
  for(const it of marks.item){if(it.taken||roomAt(it.x,it.z)!==r)continue;const d=Math.hypot(it.x-pos.x,it.z-pos.z);if(d<bd){bd=d;best=it;}}return best;};
function takeItem(it){it.taken=true;it.mesh.visible=false;
  if(bag[it.item]){say('你已經有'+ITEM[it.item].name+'了，這個就留著吧。');it.taken=false;it.mesh.visible=true;return;}
  bag[it.item]=true;say('你拿到了'+ITEM[it.item].name+'，放進背包了。按右下角的「'+ITEM[it.item].name+'」來用它。');actKey='';}
// the phone map: the whole street from above
let radarOn=true;
$('bRadar').onclick=()=>{radarOn=!radarOn;$('bRadar').textContent='小地圖：'+(radarOn?'開':'關');};
// --- your own marker (like a sat-nav pin): set it by tapping the phone map or a line of the phone's to-do list. A purple diamond on both maps,
//     a dot on the radar's rim with the distance, and a tall purple beam in the world. It clears itself when you get there. ---
let waypoint=null;
const wpBeam=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,40,12,1,true),new THREE.MeshBasicMaterial({color:0xd86bff,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide}));wpBeam.visible=false;wpBeam.position.y=20;scene.add(wpBeam);
function setWaypoint(x,z,name){if(x==null){if(waypoint)say('📍 導航取消了。');waypoint=null;wpBeam.visible=false;return;}
  waypoint={x,z,name:name||'你在地圖上點的地方'};wpBeam.position.set(x,20,z);wpBeam.visible=true;sfxBell();say('📍 導航設好了：'+waypoint.name+'，離你 '+Math.round(Math.hypot(x-pos.x,z-pos.z))+' 公尺。跟著小雷達邊上的紫色點走，遠遠也看得到一道紫色的光。');}
// the way there along the roads: out to the nearest road, the shortest way along the four roads (the main street, the side street and the
// two that close the block), then off to the marker. When that would be a silly detour (both ends in the same park, or a short hop) it is just a straight line.
const NAV=(()=>{const S=WORLD.street,mz=(S.z0+S.z1)/2,sx=(JX0+JX1)/2,wx=(LP.west.x0+LP.west.x1)/2,sz=(LP.south.z0+LP.south.z1)/2;
  return{roads:[[[BB.x0,mz],[BB.x1,mz]],[[sx,mz],[sx,BB.z1]],[[wx,mz],[wx,sz]],[[wx,sz],[sx,sz]]],joins:[[sx,mz],[wx,mz],[wx,sz],[sx,sz]]};})();
function wpRoute(to){const P=[pos.x,pos.z],T=to||[waypoint.x,waypoint.z],D=Math.hypot(T[0]-P[0],T[1]-P[1]),gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const snap=q=>{let best=null;NAV.roads.forEach(([a,b],road)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/(dx*dx+dz*dz))),p=[a[0]+dx*t,a[1]+dz*t],off=gap(q,p);if(!best||off<best.off)best={p,road,off};});return best;};
  const A=snap(P),B=snap(T),N=[A.p,B.p,...NAV.joins],link=N.map(()=>[]);
  NAV.roads.forEach(([a,b],road)=>{const on=N.map((q,i)=>i).filter(i=>i===0?A.road===road:i===1?B.road===road:Math.abs(gap(a,N[i])+gap(N[i],b)-gap(a,b))<.01).sort((i,j)=>gap(a,N[i])-gap(a,N[j]));
    for(let k=1;k<on.length;k++){const i=on[k-1],j=on[k];link[i].push(j);link[j].push(i);}});
  const far=N.map(()=>1e9),from=[],done=[];far[0]=0;
  for(;;){let i=-1;for(let k=0;k<N.length;k++)if(!done[k]&&far[k]<1e9&&(i<0||far[k]<far[i]))i=k;if(i<0||i===1)break;done[i]=true;
    for(const j of link[i]){const d=far[i]+gap(N[i],N[j]);if(d<far[j]){far[j]=d;from[j]=i;}}}
  const way=[];for(let i=1;i!=null;i=from[i])way.unshift(N[i]);
  const pts=[P,...way,T];let L=0;for(let i=1;i<pts.length;i++)L+=gap(pts[i-1],pts[i]);
  // the shopping street is set back from its road, and a straight line to it from the town cuts through houses: go round by the roads
  const onStreet=q=>q[0]>TOWN_AREA.x0&&q[0]<TOWN_AREA.x1&&q[1]>TOWN_AREA.z0&&q[1]<LP.south.z0;
  return D<22||T[1]<WORLD.shore||L>D*1.7&&Math.max(A.off,B.off)>9&&onStreet(P)===onStreet(T)?{pts:[P,T],L:D}:{pts,L};}   // (going from one road to another, the long way round the block is the way)
function waypointStep(){if(!waypoint)return;wpBeam.material.opacity=.5+.14*Math.sin(performance.now()/300);
  if(waypoint.gone&&(waypoint.gk=(waypoint.gk||0)+1)%20===0&&waypoint.gone[0]()){const g=waypoint.gone[1],t=typeof g==='function'?g():g;waypoint=null;wpBeam.visible=false;stats.wayGone=(stats.wayGone||0)+1;say('📍 '+t);return;}   // the person or the job the marker was for is gone
  if(Math.hypot(waypoint.x-pos.x,waypoint.z-pos.z)<(ride?7:4.5)){const n=waypoint.name;waypoint=null;wpBeam.visible=false;sfxCoin();stats.way=(stats.way||0)+1;say('📍 到了：'+n+'。');}}
$('mapc').addEventListener('pointerdown',e=>{const c=$('mapc'),b=c.getBoundingClientRect(),x=BB.x0+(e.clientX-b.left)/b.width*(BB.x1-BB.x0),z=BB.z0+(e.clientY-b.top)/b.height*(BB.z1-BB.z0);e.stopPropagation();e.preventDefault();
  if(waypoint&&Math.hypot(waypoint.x-x,waypoint.z-z)<8)setWaypoint(null);else setWaypoint(x,z);});
// The same drawing serves two maps: the phone map (the whole town, north up) and the little round radar
// (30 metres around you, turned so that the way you face is always up).
function drawMap(radar){
  if(!radar){const cp=$('mapcap'),tx='🌤 '+forecast();if(cp.textContent!==tx)cp.textContent=tx;}
  const c=$(radar?'radarc':'mapc');if(!radar){const hh=Math.round(c.width*(BB.z1-BB.z0)/(BB.x1-BB.x0));if(c.height!==hh)c.height=hh;}
  const g=c.getContext('2d'),k=radar?c.width/60:c.width/(BB.x1-BB.x0),X=radar?x=>x*k:x=>(x-BB.x0)*k,Y=radar?z=>z*k:z=>(z-BB.z0)*k,S=WORLD.street;
  const W0=radar?X(BB.x0-90):0,WW=radar?k*(BB.x1-BB.x0+180):c.width,T0=radar?Y(BB.z0-90):0,HH=radar?k*(BB.z1-BB.z0+180):c.height;
  g.setTransform(1,0,0,1,0,0);
  if(radar){g.clearRect(0,0,c.width,c.height);g.save();g.beginPath();g.arc(c.width/2,c.height/2,c.width/2,0,7);g.clip();g.translate(c.width/2,c.height/2);g.rotate(yaw);g.translate(-X(pos.x),-Y(pos.z));}
  g.fillStyle='#3d5a34';g.fillRect(W0,T0,WW,HH);
  g.fillStyle='#2a6f9a';g.fillRect(W0,T0,WW,Y(WORLD.shore)-T0);g.fillStyle='#cdbb92';g.fillRect(W0,Y(WORLD.shore),WW,k*6.5);
  {const I=WORLD.isle;g.fillStyle='#cdbb92';g.beginPath();g.arc(X(I.x),Y(I.z),k*(I.r+1.2),0,7);g.fill();g.fillStyle='#3d5a34';g.beginPath();g.arc(X(I.x),Y(I.z),k*(I.r-3),0,7);g.fill();g.fillStyle='#f2efe8';g.beginPath();g.arc(X(I.x),Y(I.z),k*1.4,0,7);g.fill();}
  g.fillStyle='#a07c52';for(const q of WORLD.rafts)g.fillRect(X(q[0]-q[2]),Y(q[1]-q[2]),k*q[2]*2,k*q[2]*2);                         // the swimming rafts
  {const P=WORLD.pier;g.fillStyle='#8a6a4a';g.fillRect(X(P.x0),Y(P.z0),k*(P.x1-P.x0),k*(P.z1-P.z0+.6));}
  g.fillStyle='#9b958c';g.fillRect(X(JX0-S.walk),Y(S.z1),k*(JX1-JX0+2*S.walk),HH);g.fillStyle='#34343a';g.fillRect(X(JX0),Y(S.z1),k*(JX1-JX0),HH);   // the side street
  {const W=LP.west,R=LP.south,a=W.x0-S.walk,b=R.z1+S.walk;                                              // the two roads that close the block
    g.fillStyle='#9b958c';g.fillRect(X(a),Y(S.z1),k*(W.x1+S.walk-a),k*(b-S.z1));g.fillRect(X(a),Y(R.z0-S.walk),k*(JX0-a),k*(b-R.z0+S.walk));
    g.fillStyle='#34343a';g.fillRect(X(W.x0),Y(S.z1),k*(W.x1-W.x0),k*(R.z1-S.z1));g.fillRect(X(W.x0),Y(R.z0),k*(JX0-W.x0),k*(R.z1-R.z0));}
  g.fillStyle='#9b958c';g.fillRect(W0,Y(S.z0-S.walk),WW,k*(S.z1-S.z0+2*S.walk));g.fillStyle='#34343a';g.fillRect(W0,Y(S.z0),WW,k*(S.z1-S.z0));
  {g.fillStyle='#e8e4d8';for(let i=0;i<4;i++){const q=i*.8-1.2;g.fillRect(X(LP.zebraMain+q)-k*.2,Y(S.z0),k*.4,k*(S.z1-S.z0));g.fillRect(X((JX0+JX1)/2+q*2)-k*.3,Y(LP.zebraSide-1.5),k*.6,k*3);
    g.fillRect(X((LP.west.x0+LP.west.x1)/2+q*2)-k*.3,Y(LP.zebraWest-1.5),k*.6,k*3);g.fillRect(X(LP.zebraSouth-1.5),Y((LP.south.z0+LP.south.z1)/2+q*2)-k*.3,k*3,k*.6);}}
  {const A=WORLD.alley;g.fillStyle='#a8a298';g.fillRect(X(A.x0),Y(A.z0),k*(A.x1-A.x0),k*(A.z1-A.z0));g.fillStyle='#8a6a4a';g.fillRect(X(A.x0),Y(A.fence)-1,k*(A.x1-A.x0),2);g.fillStyle='#a8a298';for(const x of A.gates)g.fillRect(X(x-.8),Y(A.fence)-1,k*1.6,2);g.fillStyle='#d8cfc0';g.fillRect(X(A.x0),Y(A.z1+1.1),k*(A.x1-A.x0+12),Math.max(2,k*.25));}   // the back alley, its fence (with gates) and the wall
  g.fillStyle='#e8e4d8';for(let i=0;i<7;i++)g.fillRect(X(-1.1+i)-k*.25,Y(S.z0)+2,k*.5,k*(S.z1-S.z0)-4);
  for(let x=JX0+.55;x<JX1-.2;x+=1)g.fillRect(X(x)-k*.25,Y(WORLD.zebra2-1.5),k*.5,k*3);
  g.font='bold '+Math.round(k*2.2)+'px '+cvFam();g.textAlign='center';g.textBaseline='middle';
  for(const o of WORLD.outdoor)if(o.type==='block'||o.type==='apartment'||o.type==='school'||o.type==='clinic'){g.fillStyle='#'+o.col.toString(16).padStart(6,'0');g.fillRect(X(o.x-o.w/2),Y(o.z-o.d/2),k*o.w,k*o.d);   // big buildings: the apartment block gets a label
    if(!radar&&(o.sign||o.type==='school'||o.type==='clinic')){g.fillStyle='#20242c';g.fillText(cvT(o.type==='school'?'🏫小學':o.type==='clinic'?'🏥診所':'公寓'),X(o.x),Y(o.z));}}
  for(const H of houses){for(const r of H.rooms){g.fillStyle='#'+H.mats.ext.color.getHexString();g.fillRect(X(r.x0),Y(r.z0),k*r.w,k*r.d);}
    if(!radar){g.fillStyle='#20242c';g.fillText(H.no,X((H.x0+H.x1)/2),Y((H.z0+H.z1)/2));}}
  townMap(g,X,Y,k,radar);
  mainMapStar(g,X,Y,k,radar);
  const dot=(x,z,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(X(x),Y(z),r,0,7);g.fill();};
  for(const c2 of cars)if(c2.on&&c2.x>BB.x0&&c2.x<BB.x1&&c2.z<BB.z1){const q=c2.box;g.fillStyle=c2.van?'#ffb7d5':c2.line?'#2f9fb0':c2.bus?'#e8a23a':'#d9d3c8';g.fillRect(X(q[0]),Y(q[2]),k*(q[1]-q[0]),k*(q[3]-q[2]));}
  if(pcar.on){g.fillStyle=Math.floor(performance.now()/250)%2?'#ff4a4a':'#4a7dff';g.beginPath();g.arc(X(pcar.x),Y(pcar.z),k*1.7,0,7);g.fill();}   // the patrol car: a dot that flashes red and blue
  for(const r of rides){if(r.away)continue;g.fillStyle=r.kind==='car'?'#'+r.paint.color.getHexString():r.scoot?'#f0603c':r.kind==='moto'?'#2a8fb0':r.jet?'#18a7a0':r.kind==='boat'?'#f4efe4':r.share?'#ff8a1f':'#ff7ac0';g.save();g.translate(X(r.x),Y(r.z));g.rotate(-r.h);g.fillRect(-k*r.S.len*.9,-k*r.S.R*.9,k*r.S.len*1.8,k*r.S.R*1.8);g.restore();}
  for(const d of pets)dot(d.x,d.z,k*.4,'#d9a441');dot(cat.x,cat.z,k*.3,'#e08a3c');
  for(const n of people)if(!n.hidden&&!(seek&&seek.n===n))dot(n.pos.x,n.pos.z,k*.55,'#'+n.o.top.toString(16).padStart(6,'0'));
  g.fillStyle='#35c9a0';for(const p of PUMPS)g.fillRect(X(p.x)-k*.7,Y(p.z)-k*.7,k*1.4,k*1.4);
  g.fillStyle='#f2761d';g.beginPath();g.arc(X(CR_START[0]),Y(CR_START[1]),k*.9,0,7);g.fill();g.fillRect(X(RAMP.x-RAMP.L/2),Y(RAMP.z-RAMP.W),k*RAMP.L,k*RAMP.W*2);g.fillStyle='#b5423a';g.beginPath();g.arc(X(-52),Y(-1.2),k*2.6,0,7);g.fill();g.fillStyle='#9a9da3';g.fillRect(X(SKATE.x0),Y(SKATE.z0),k*(SKATE.x1-SKATE.x0),k*(SKATE.z1-SKATE.z0));g.fillStyle=power.out?'#ffd23d':'#3f6b4c';g.fillRect(X(POWER.x)-k*(power.out?1.1:.5),Y(POWER.z)-k*(power.out?1.1:.5),k*(power.out?2.2:1),k*(power.out?2.2:1));if(power.out&&!main9Dark()){g.fillStyle='#20242c';g.fillText('⚡',X(POWER.x),Y(POWER.z));}g.fillStyle='#4a5160';g.fillRect(X(BUMP.x0),Y(BUMP.z0),k*(BUMP.x1-BUMP.x0),k*(BUMP.z1-BUMP.z0));g.fillStyle='#e36a9a';g.fillRect(X(FERRIS.x-FERRIS.R),Y(FERRIS.z-.8),k*FERRIS.R*2,k*1.6);if(!radar){g.fillStyle='#20242c';g.fillText(cvT('🎡摩天輪'),X(FERRIS.x),Y(FERRIS.z)+k*2.6);g.fillText(cvT('🚗碰碰車'),X((BUMP.x0+BUMP.x1)/2),Y((BUMP.z0+BUMP.z1)/2));g.fillText('🛹',X((SKATE.x0+SKATE.x1)/2),Y((SKATE.z0+SKATE.z1)/2));}g.fillStyle='#f2761d';g.strokeStyle='#d8402f';g.lineWidth=Math.max(1,k*.5);g.beginPath();g.arc(X(GL_TARGET[0]),Y(GL_TARGET[1]),k*2.4,0,7);g.stroke();if(airJob){g.fillStyle='#f5c518';for(const i of airJob.left){g.beginPath();g.arc(X(AIR_SPOTS[i][1]),Y(AIR_SPOTS[i][2]),k*1.6,0,7);g.fill();}g.fillStyle='#f2761d';}if(seaJob)for(const d of seaJob.left){g.beginPath();g.arc(X(d.x),Y(d.z),k*1.8,0,7);g.fill();}   // the sea-courier buoy, and where the parcels still have to go
  g.fillStyle='#1f7f8c';g.fillRect(X(BANK_AT[0])-k*.7,Y(BANK_AT[1])-k*.7,k*1.4,k*1.4);if(!radar){g.fillStyle='#20242c';g.fillText('🏧',X(BANK_AT[0]),Y(BANK_AT[1])-k*1.9);}   // the cash machine
  for(const D of BIKE_DOCKS){g.fillStyle='#ff8a1f';g.fillRect(X(D.x)-k*.8,Y(D.z)-k*.8,k*1.6,k*1.6);if(!radar){g.fillStyle='#20242c';g.fillText('🚲'+D.n,X(D.x),Y(D.z)-k*1.9);}}   // hire-bike docks: orange squares, with how many bikes are there
  if(wallet.on){g.fillStyle='#ffd77a';g.strokeStyle='#5a3a1c';g.lineWidth=2;g.beginPath();g.arc(X(wallet.m.position.x),Y(wallet.m.position.z),Math.max(4,k*.8),0,7);g.fill();g.stroke();}   // a dropped wallet shows as a gold dot                        // the petrol pump
  let qt=null;if(!quest&&invite)qt=[invite.n.pos.x,invite.n.pos.z];if(quest){const q=quest;qt=q.type==='main'?q.at:q.type==='seek'?null:q.type==='stock'?stockPoint():q.type==='walk'?(q.i<q.stops.length?[q.stops[q.i][0],q.stops[q.i][1]]:q.from.hidden?pets[0].home:[q.from.pos.x,q.from.pos.z]):q.type==='ride'?(q.in?[q.dest[1],q.dest[2]]:[q.from.pos.x,q.from.pos.z]):q.type==='race'?q.gates[q.i]:(q.type==='parcel'||q.type==='move'||q.type==='eats')?[q.house.front.x,q.house.front.z]:q.type==='story'?(q.i<q.steps.length?q.steps[q.i].at:[q.who.pos.x,q.who.pos.z]):q.type==='papers'?(()=>{let b=q.left[0];for(const h of q.left)if(Math.hypot(h.front.x-pos.x,h.front.z-pos.z)<Math.hypot(b.front.x-pos.x,b.front.z-pos.z))b=h;return[b.front.x,b.front.z];})():(q.type==='find'||q.type==='dog'||q.type==='cat')&&!q.got?[q.at[1],q.at[2]]:q.type==='cat'?[houses[q.from.home].front.x,houses[q.from.home].front.z]:q.type==='water'?q.plants[q.done].ap:q.type==='letter'?[q.to.pos.x,q.to.pos.z]:q.type==='clerk'?(()=>{const A=clerkSpot();return A?A.ap:null;})():q.type==='deliver'?[q.house.front.x,q.house.front.z]:q.from?[q.from.pos.x,q.from.pos.z]:null;}
  if(qt&&!(quest&&(quest.type==='race'||quest.type==='papers'))){const rt=wpRoute(qt).pts;g.strokeStyle='rgba(255,154,77,.8)';g.lineWidth=radar?4:3;g.lineJoin='round';g.setLineDash(radar?[9,7]:[6,5]);g.beginPath();rt.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1])));g.stroke();g.setLineDash([]);}   // the way to the job, in orange
  if(quest&&quest.type==='ride'&&quest.in){g.strokeStyle='#ff9a4d';g.lineWidth=3;g.beginPath();g.arc(X(quest.dest[1]),Y(quest.dest[2]),k*2.2,0,7);g.stroke();}
  else if(quest&&(quest.type==='parcel'||quest.type==='move'||quest.type==='eats')){const f=quest.house.front;g.strokeStyle='#ff9a4d';g.lineWidth=3;g.beginPath();g.arc(X(f.x),Y(f.z),k*2,0,7);g.stroke();}
  else if(quest&&(quest.type==='find'||quest.type==='dog')&&!quest.got){g.strokeStyle='#ff9a4d';g.lineWidth=3;g.setLineDash([4,3]);g.beginPath();g.arc(X(quest.at[1]),Y(quest.at[2]),k*5,0,7);g.stroke();g.setLineDash([]);}   // roughly where the lost thing is
  else if(quest&&quest.type==='papers'){g.strokeStyle='#ff9a4d';g.lineWidth=3;for(const h of quest.left){g.beginPath();g.arc(X(h.front.x),Y(h.front.z),k*1.8,0,7);g.stroke();}}
  else if(quest&&quest.type==='water'){}
  else if(quest&&quest.type==='race'){g.strokeStyle='#ffd23d';g.lineWidth=3;const c=quest.gates[quest.i];g.beginPath();g.arc(X(c[0]),Y(c[1]),k*2.6,0,7);g.stroke();}
  else if(quest&&quest.type==='story'){const a2=quest.i<quest.steps.length?quest.steps[quest.i].at:[quest.who.pos.x,quest.who.pos.z];g.strokeStyle='#ff9a4d';g.lineWidth=3;g.beginPath();g.arc(X(a2[0]),Y(a2[1]),k*2,0,7);g.stroke();}
  else if(quest){const n=quest.type==='letter'?quest.to:quest.from;if(n&&!n.hidden){g.strokeStyle='#ff9a4d';g.lineWidth=3;g.beginPath();g.arc(X(n.pos.x),Y(n.pos.z),k*1.6,0,7);g.stroke();}}   // where your job is
  if(waypoint){const rt=wpRoute().pts;g.strokeStyle='rgba(216,107,255,.85)';g.lineWidth=radar?5:4;g.lineJoin='round';g.setLineDash(radar?[10,7]:[7,5]);g.beginPath();rt.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1])));g.stroke();g.setLineDash([]);}   // the way there, as a dashed purple line
  if(waypoint){const wx=X(waypoint.x),wy=Y(waypoint.z),q=radar?Math.max(5,k*1.9):10;g.fillStyle='#d86bff';g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.moveTo(wx,wy-q);g.lineTo(wx+q*.8,wy);g.lineTo(wx,wy+q);g.lineTo(wx-q*.8,wy);g.closePath();g.fill();g.stroke();}   // your own marker: a purple diamond
  g.save();g.translate(X(pos.x),Y(pos.z));g.rotate(-yaw);g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=2;      // you: an arrow showing which way you face
  g.beginPath();g.moveTo(0,-k*1.5);g.lineTo(k*.95,k*1.1);g.lineTo(0,k*.5);g.lineTo(-k*.95,k*1.1);g.closePath();g.fill();g.stroke();g.restore();
  if(radar){g.restore();g.setTransform(1,0,0,1,0,0);const R=c.width/2;                                              // the job marker sticks to the rim when it is further away than the radar shows
    if(waypoint){const dx=waypoint.x-pos.x,dz=waypoint.z-pos.z,L=Math.hypot(dx,dz)||1;const LR=wpRoute().L;if(L*k>R-10){const cs=Math.cos(yaw),sn=Math.sin(yaw),ux=(dx*cs-dz*sn)/L,uy=(dx*sn+dz*cs)/L;
      g.fillStyle='#d86bff';g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.arc(R+ux*(R-9),R+uy*(R-9),7,0,7);g.fill();g.stroke();}
      g.font='bold 17px '+cvFam();g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='#111';g.fillStyle='#e9b8ff';const tx=cvT('📍 '+Math.round(LR)+' 公尺');g.strokeText(tx,R,2*R-34);g.fillText(tx,R,2*R-34);}
    if(qt){const dx=qt[0]-pos.x,dz=qt[1]-pos.z,L=Math.hypot(dx,dz);if(L*k>R-10){const cs=Math.cos(yaw),sn=Math.sin(yaw),ux=(dx*cs-dz*sn)/L,uy=(dx*sn+dz*cs)/L;
      g.fillStyle='#ff9a4d';g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.arc(R+ux*(R-9),R+uy*(R-9),7,0,7);g.fill();g.stroke();}}
    g.fillStyle='#fff';g.font='bold 20px '+cvFam();g.textAlign='center';g.textBaseline='middle';const cs=Math.cos(yaw),sn=Math.sin(yaw),nn=cvT('北');
    g.strokeStyle='#111';g.lineWidth=3;g.strokeText(nn,R+sn*(R-14),R-cs*(R-14));g.fillText(nn,R+sn*(R-14),R-cs*(R-14));}
}

// --- carrying and throwing ---
function nearBall(){let best=null,bd=1.7;const fy=onRoofTop?aloft.y:0;for(const b of bodies){if(b.held||b.seatOn)continue;const d=Math.hypot(b.p.x-pos.x,b.p.z-pos.z),dy=b.p.y-fy;if(d<bd&&dy<2&&dy>-.6){bd=d;best=b;}}return best;}   // within reach of where you stand: on the street, or up on a roof
// an item to take and a thing to pick up both within reach: the closer one wins (so a chair by the umbrella is not always the umbrella first)
function nearPick(){let it=nearItem(),b=held?null:nearBall();if(!held){const c=nearCrate();if(c&&(!b||Math.hypot(c.p.x-pos.x,c.p.z-pos.z)<Math.hypot(b.p.x-pos.x,b.p.z-pos.z)))b=c;}if(it&&b){if(Math.hypot(b.p.x-pos.x,b.p.z-pos.z)<Math.hypot(it.x-pos.x,it.z-pos.z))it=null;else b=null;}return[it,b];}
function pickUp(){const [it,nb]=nearPick();if(it){takeItem(it);return;}
  const b=nb||nearBall();if(!b)return;
  if(b.kind==='crate'){liftCrate(b);return;}
  if(b.m>8){say(b.name+'有 '+b.m+' 公斤，太重了，搬不動。');return;}
  use.flashlight=use.umbrella=false;showItems();                             // your hands are full now
  held=b;b.held=true;say('你撿起了'+b.name+'（'+b.m+' 公斤）。點一下畫面丟出去，或按「放下」。');
  if(b.kind==='chair'&&b.saidDay!==day){const H=houses[b.house],rb=roomAt(b.p.x,b.p.z);   // picking up the family's chair in front of them: they say something about it (once a day)
    const n=H&&H.no!==1&&!H.lot.forSale&&rb&&rb.house===H&&people.find(m=>m.home===b.house&&!m.hidden&&!m.lie&&!m.react&&roomAt(m.pos.x,m.pos.z)===rb&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<6);
    if(n){b.saidDay=day;stats.chairAsk=(stats.chairAsk||0)+1;react(n,n.o.kid?'你要搬我們家的椅子去哪裡？':n.like>=2?'要用那張椅子嗎？拿去坐沒關係。':'欸，那張椅子要記得放回來喔。',2.2,null);n.react.at={pos};}}}
function putDown(){if(!held)return;if(carrying()){placeCrate();return;}held.held=false;held.v.set(vel.x,0,vel.z);held=null;}
function throwHeld(){if(!held||carrying())return;const b=held;camera.getWorldDirection(camDir);camDir.y+=.18;camDir.normalize();
  const J=Math.min(6,b.m*12);                                             // the same push for every ball: light ones fly, heavy ones barely move
  b.held=false;held=null;b.v.set(vel.x,0,vel.z).addScaledVector(camDir,J/b.m);vel.x-=camDir.x*J/PLAYER_M;vel.z-=camDir.z*J/PLAYER_M;
  b.kickBy='你';b.kickAt=performance.now()/1000;
  say('你把'+b.name+'丟出去：球被推 '+J.toFixed(1)+' 牛頓·秒，速度每秒 '+(J/b.m).toFixed(1)+' 公尺；你也被往後推一樣多。');}
function carryHeld(){if(!held)return;if(carrying()){carryCrate();return;}camera.getWorldDirection(camDir);
  held.p.set(camera.position.x+camDir.x*.55,camera.position.y-.32+camDir.y*.4,camera.position.z+camDir.z*.55);held.v.set(vel.x,0,vel.z);held.mesh.position.copy(held.p);}

// --- sitting ---
function nearSpot(pose){let best=null,bd=1.6;
  for(const k in ACT){const A=ACT[k];if(A.pose!==pose&&!(pose==='sit'&&A.pose==='eat')||!A.an||A.decorOff)continue;if((A.roof||false)!==(onRoofTop?aloft:false))continue;if(people.some(n=>n.want===k&&(n.phase==='at'||Math.hypot(n.pos.x-A.ap[0],n.pos.z-A.ap[1])<1.3)))continue;   // a seat on a roof only from up there, and nothing down below from a roof; taken, or they are just sitting down; on their way there, you can still get in first
    const d=Math.min(Math.hypot(A.ap[0]-pos.x,A.ap[1]-pos.z),Math.hypot(A.an[0]-pos.x,A.an[2]-pos.z));if(d<bd){bd=d;best=k;}}
  return best;}
const nearSeat=()=>nearSpot('sit'),nearBed=()=>nearSpot('lie');
function sitDown(){const k=nearSeat();if(!k||crateNo('坐下來'))return;seat={k,A:ACT[k]};vel.x=vel.z=0;yaw=seat.A.yaw+Math.PI;pitch=-.05;seatTaken(k);sitHosts();
  if(seat.A.roof){const first=!stats.roofBench;stats.roofBench=(stats.roofBench||0)+1;if(first)stam=Math.min(1,stam+.3);
    say(first?'你坐在公寓頂樓的長椅上。風吹過來，整條支線街、大馬路的車和遠遠的海都在你眼前。坐一下就覺得好放鬆。（體力 +30%）':dark>.5?'你坐在頂樓看夜景，街燈一盞一盞亮著。':'你坐在頂樓的長椅上，看著下面的街。');}}
// stay sitting in somebody else's home long enough and they start to hint it is time to go: sooner at night, sooner still if they don't like you, never for a good friend in the daytime
let sitStay=null;
function hostStayStep(dt){const r=myRoom(),H=r&&r.house;if(!H||H.no===1||H.lot.tpl==='shop'||H.lot.forSale||(quest&&quest.from&&houses[quest.from.home]===H)){sitStay=null;return;}   // here to help them with something: stay as long as you like
  if(!sitStay||sitStay.H!==H)sitStay={H,t:0,stage:0};sitStay.t+=dt*SPEEDS[speedIdx][0]*(seat?1:.5);   // game hours; standing about counts half, since you look like you are about to go
  const n=people.filter(m=>houses[m.home]===H&&!m.o.kid&&!m.hidden&&!m.lie&&!m.react&&inHouse(m,H))[0];if(!n)return;
  const night=clock>=22||clock<6,lim=n.like<=-1?.3:n.like>=2?(night?1.5:99):night?.6:2.5;   // how long they put up with you, in game hours
  if(sitStay.stage===0&&sitStay.t>lim){sitStay.stage=1;stats.hostHint=(stats.hostHint||0)+1;react(n,n.like<=-1?'你還要待多久啊？':n.like>=2?'我差不多要準備睡覺了，下次再來玩喔！':night?'時間不早了喔……':'今天聊得差不多了吧？',2.4,n.like<=-1?'glare':null);n.react.at={pos};}
  else if(sitStay.stage===1&&sitStay.t>lim*1.6+.2){sitStay.stage=2;stats.hostOut=(stats.hostOut||0)+1;n.like=Math.max(-5,n.like-(n.like>=2?.1:.3));n.mood=Math.max(0,n.mood-.05);
    react(n,n.like<=-1?'請你出去，好嗎？':'不好意思，我真的要休息了，請你先回去吧。',2.6,'glare');n.react.at={pos};say(n.o.name+'請你離開了。在別人家待太久，主人會不太高興。');}
  else if(sitStay.stage===2&&n.like<2&&sitStay.t>lim*2.4+.4){sitStay.stage=3;stats.hostPatrol=(stats.hostPatrol||0)+1;n.like=Math.max(-5,n.like-.5);   // still here after being asked to go: they call the street's patrol
    react(n,'我真的要叫巡邏員了喔！',2.4,'glare');n.react.at={pos};addRep(-1);}}
// you sit down in somebody else's home: whoever of the family is in the house says something, and what depends on how well they know you
function sitHosts(){const r=myRoom(),H=r&&r.house;if(!H||H.no===1||H.lot.tpl==='shop'||H.lot.forSale)return;const now=performance.now()/1000;if((H.sitAt||0)>now)return;
  const n=people.filter(m=>houses[m.home]===H&&!m.hidden&&!m.lie&&!m.react&&inHouse(m,H)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<7).sort((a,b)=>Math.hypot(a.pos.x-pos.x,a.pos.z-pos.z)-Math.hypot(b.pos.x-pos.x,b.pos.z-pos.z))[0];if(!n)return;
  H.sitAt=now+60;stats.sitHost=(stats.sitHost||0)+1;const night=clock>=22||clock<6,stool=!!seat.A.stool;let line,pose=null;
  if(n.o.kid)line=stool?'那是我的小板凳！好啦，借你坐。':'你坐那裡，那我坐這裡！';
  else if(n.like<=-1){line='誰說你可以坐下來的？';pose='glare';n.mood=Math.max(0,n.mood-.05);}
  else if(night&&n.like<3)line='這麼晚了還坐下來喔……好吧，坐一下就好。';
  else if(n.like>=2){line=stool?'坐小板凳不舒服吧？沙發比較軟喔。':'坐吧坐吧，把這裡當自己家！';pose='wave';if(n.sitDay!==day){n.sitDay=day;n.like=Math.min(5,n.like+.1);}}
  else line='請坐，要不要喝點水？';
  const host=!n.o.kid&&n.like>-1&&!(night&&n.like<3);   // a polite host brings you a glass of water once they have said their piece, if you are still sitting there
  react(n,line,2.4,pose,host?()=>{const r2=myRoom();if(!seat||!r2||r2.house!==H||n.hidden||!inHouse(n,H))return;stam=Math.min(1,stam+.3);n.like=Math.min(5,n.like+.1);stats.hostWater=(stats.hostWater||0)+1;sfxBell();
    react(n,n.like>=2?'來，冰開水，慢慢喝。':'來，喝杯水。',1.8,'wave');n.react.at={pos};say('💧 '+n.o.name+'倒了一杯水給你。你喝完覺得舒服多了（體力恢復一點）。');}:null);n.react.at={pos};}
// someone was on their way to sit just here, and you got there first: they notice, say something that fits how they feel about you, and find another seat
function seatTaken(k){for(const m of people){if(m.want!==k||m.hidden||m.lie||m.phase==='at'||!m.goal)continue;const id=m.goal.id,again=()=>{m.resume=null;setGoal(m,id);};
    if(Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)>12||m.react){again();continue;}
    const cross=m.like<=-1||(m.o.patience!=null&&m.o.patience<.4&&m.like<2);
    const line=m.o.kid?'那是我要坐的位子啦！好啦，我去別的地方。':m.like>=2.5?'你也喜歡坐這裡啊？那我坐旁邊就好。':cross?'欸……那是我正要坐的位子耶。':'啊，有人坐了。沒關係，我找別的位子。';
    if(cross){m.mood=Math.max(0,m.mood-.05);m.like=Math.max(-5,m.like-.1);}stats.seatTaken=(stats.seatTaken||0)+1;
    react(m,line,2,m.o.kid?'startle':cross?'glare':m.like>=2.5?'wave':null,again);m.react.at={pos};}}   // face the way the seat faces
// lying down: time runs fast until morning (or until you move), and you wake up rested
let napSpeed=-1;
let napFrom=0;
function lieDown(){const k=nearBed();if(!k||crateNo('躺下睡覺'))return;seat={k,A:ACT[k],lie:true};napFrom=clock;vel.x=vel.z=0;pitch=1.15;napSpeed=speedIdx;speedIdx=2;$('bSpeed').textContent='時間：'+SPEEDS[2][1];
  say('你躺下來睡覺了。時間會過得很快，鬧鐘 '+alarmH+' 點會叫你起床（點床頭的鬧鐘可以改時間）；動一下也會醒。');}
function standUp(){if(!seat)return;if(seat.lie){speedIdx=napSpeed<0?1:napSpeed;$('bSpeed').textContent='時間：'+SPEEDS[speedIdx][1];stam=1;pitch=-.05;let extra='';
    {const H=houses.find(h=>h.lot.forSale),c=rides[0];                       // your own car parked outside your own home: it gets looked after while you sleep
      if(homeOwned&&H&&(clock-napFrom+24)%24>=3&&Math.hypot(pos.x-H.front.x,pos.z-H.front.z)<14&&Math.hypot(c.x-H.front.x,c.z-H.front.z)<11&&carDmg>.02){carDmg=0;stats.homeFix=(stats.homeFix||0)+1;extra='車子停在家門口，你睡前順手把它修好、擦亮了（免費）。';}}
    {const r=myRoom(),c=cozy();if(r&&r.house&&r.house.lot.forSale&&homeOwned&&(clock-napFrom+24)%24>=3&&c>=3){const sec=c*30;buzzUntil=performance.now()+sec*1000;stats.cozySleep=(stats.cozySleep||0)+1;   // a cosy home: you sleep better
      extra+='家裡佈置得很溫馨，你睡得特別好：接下來 '+sec+' 秒跑步不太會累。';}}
    say('你睡醒了，體力全滿。現在是 '+$('clk').textContent+'。'+extra);}
  const slept=seat.A.type;pos.x=seat.A.ap[0];pos.z=seat.A.ap[1];seat=null;
  if(slept==='suiteBed'){stats.suiteSleep=(stats.suiteSleep||0)+1;saveGame();}}

// --- riding: a car and a bicycle ---
// For bumping into things, a vehicle is a row of circles (pts = where along its length, R = how big).
const SPEC={
  car:{name:'車',verb:'開車',tank:900,full:40,max:13,acc:5.5,rev:4,turn:1.5,pts:[1.15,-1.15],R:.95,back:6.4,up:3.2,mass:1200,len:2.4,exit:1.75},
  moto:{name:'機車',verb:'騎車',tank:1300,full:20,max:16,acc:7.5,rev:1.5,turn:2.1,pts:[.5,-.5],R:.4,back:5,up:2.5,mass:180,len:1,exit:.9},
  boat:{name:'小船',verb:'開船',water:true,max:9,acc:3.2,rev:2,turn:1.15,pts:[.9,-.9],R:.75,back:7.5,up:3.4,mass:350,len:1.7,exit:1.4},
  jet:{name:'水上摩托車',verb:'騎水上摩托車',water:true,max:15,acc:6.5,rev:1.5,turn:1.8,pts:[.6,-.6],R:.5,back:6.2,up:2.8,mass:220,len:1.3,exit:1.2},   // a boat as far as the sea is concerned: quicker, nimbler, and you sit astride it
  scoot:{name:'速克達',verb:'騎車',tank:2600,full:14,max:11,acc:9,rev:1.5,turn:2.8,pts:[.4,-.4],R:.36,back:4.6,up:2.3,mass:110,len:.8,exit:.8},   // the car yard's first: slower than the motorbike, quicker off the mark, turns tighter, sips petrol
  sport:{name:'跑車',verb:'開車',tank:600,full:36,max:19,acc:10,rev:4,turn:1.7,dull:.55,pts:[1.15,-1.15],R:.95,back:6.6,up:2.9,mass:1050,len:2.4,exit:1.75},   // the car yard's second: far faster, thirsty on a small tank, and the wheel goes heavy at speed
  truck:{name:'小貨車',verb:'開車',tank:1500,full:55,max:10.5,acc:4.6,rev:3,turn:1.1,pts:[1.35,-1.35],R:1.05,back:7.2,up:3.6,mass:2100,len:2.7,exit:1.9},   // the car yard's third: long and heavy, slow to get going, wide in the turns, a big tank
  bike:{name:'腳踏車',verb:'騎車',max:6.5,acc:3.6,rev:1.5,turn:2.6,pts:[.42,-.42],R:.36,back:4.4,up:2.3,mass:95,len:.9,exit:.85}
};
const SEA={x0:-95,x1:125,z0:-95};                                          // how far out the boat may go
function inSea(x,z){return z<WORLD.shore-1&&z>SEA.z0+3&&x>SEA.x0+3&&x<SEA.x1-3;}   // open water you can swim in (the boat goes a little further)
function boatMesh(){
  const g=new THREE.Group();scene.add(g);cur=g;
  const hull=new THREE.MeshStandardMaterial({color:0xf4efe4,roughness:.45}),trim=new THREE.MeshStandardMaterial({color:0xd9623f,roughness:.5});
  const tmp=new THREE.Group();cur=tmp;
  const plan=k=>{const p=new THREE.Shape();p.moveTo(-1.7*k,-.62*k);p.lineTo(.9*k,-.66*k);p.quadraticCurveTo(1.9*k,-.55*k,2.35*k,0);p.quadraticCurveTo(1.9*k,.55*k,.9*k,.66*k);p.lineTo(-1.7*k,.62*k);p.closePath();return p;};
  const slab=(k,h,y,mat,bv)=>{const geo=new THREE.ExtrudeGeometry(plan(k),{depth:h,bevelEnabled:!!bv,bevelThickness:bv||0,bevelSize:bv||0,bevelSegments:2,curveSegments:10});geo.rotateX(-Math.PI/2);const m=new THREE.Mesh(geo,mat);m.position.y=y;tmp.add(m);};
  slab(.93,.4,-.08,hull,.06);slab(1.0,.07,.33,trim,.02);slab(.88,.02,.405,M.walnut);                               // a hull with a pointed bow, a coloured rail round the top, a wooden deck
  box(.28,.09,1.0,M.walnut,-.5,.47,0,{r:.02});box(.28,.09,1.0,M.walnut,.6,.47,0,{r:.02});box(.5,.04,.5,hull,1.6,.44,0,{r:.015});   // two benches and a little foredeck
  box(.3,.34,.28,M.black,-1.82,.55,0,{r:.08});box(.12,.5,.1,M.steel,-1.84,.2,0);box(.2,.04,.05,M.steel,-1.62,.6,.1);cyl(.09,.09,.03,M.steel,-1.84,-.08,0,8).rotation.z=Math.PI/2;   // the outboard motor: cowl, leg, tiller, propeller
  [-.5,.5].forEach(z=>box(.1,.04,.04,M.steel,1.2,.44,z));cyl(.012,.012,.5,M.steel,2.0,.68,0,6);                          // cleats and a little mast light at the bow
  cur=g;fuse(tmp,g);
  const rider=new THREE.Group();g.add(rider);cur=rider;                                                                          // you, sitting on the back bench with a hand on the motor
  const skin=new THREE.MeshStandardMaterial({color:0xe8b996,roughness:.85}),top=new THREE.MeshStandardMaterial({color:0x2b3a67,roughness:.85}),leg=new THREE.MeshStandardMaterial({color:0x3a3a3a,roughness:.85});
  const cap=(r,l,m,x,y,z,rz)=>{const me=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,4,10),m);me.position.set(x,y,z);me.rotation.z=rz||0;add(me);return me;};
  cap(.13,.3,top,-.55,.86,0,-.08);add(new THREE.Mesh(new THREE.SphereGeometry(.105,16,12),skin)).position.set(-.5,1.27,0);
  [-.15,.15].forEach(z=>{cap(.06,.34,leg,-.3,.52,z*.7,-1.5);cap(.05,.3,leg,-.06,.34,z*.7,-.1);});
  cap(.04,.4,top,-.86,.88,-.2,.9);cap(.04,.36,top,-.42,.8,.2,-.6);
  rider.visible=false;cur=scene;return{g,wheels:[],rider};}
function jetMesh(){                                                      // a little jet ski: white hull, teal deck, a black saddle and a handlebar
  const g=new THREE.Group();scene.add(g);const tmp=new THREE.Group();cur=tmp;
  const hull=new THREE.MeshStandardMaterial({color:0xf4efe4,roughness:.4}),deck=new THREE.MeshStandardMaterial({color:0x18a7a0,roughness:.4,metalness:.2});
  box(2.3,.3,.84,hull,-.05,.1,0,{r:.12});box(.8,.24,.6,hull,1.2,.13,0,{r:.11});box(1.9,.16,.72,deck,-.1,.31,0,{r:.07});box(.7,.14,.5,deck,1.05,.3,0,{r:.07});
  box(.62,.34,.46,deck,.5,.52,0,{r:.12});box(1.0,.17,.32,M.black,-.45,.47,0,{r:.07});box(.3,.1,.34,M.black,-.98,.42,0,{r:.04});
  box(.07,.2,.07,M.steel,.42,.78,0);box(.06,.05,.62,M.black,.4,.89,0,{r:.02});box(.3,.02,.22,M.black,.62,.7,0);box(.18,.12,.22,M.steel,-1.24,.1,0,{r:.03});
  [-.38,.38].forEach(z=>box(1.5,.03,.05,M.black,-.1,.4,z));                                                                          // a dark stripe along each side
  cur=g;fuse(tmp,g);const rider=new THREE.Group();g.add(rider);rider.visible=false;cur=scene;return{g,wheels:[],rider};}
function bikeMesh(moto){
  const g=new THREE.Group();scene.add(g);cur=g;
  const paint=new THREE.MeshStandardMaterial({color:moto?0x2a8fb0:0xff5fa8,roughness:.4,metalness:.5});
  const wheels=[-.52,.52].map(x=>{const w=wheel(moto?.3:.34,moto?.14:.045,x*(moto?1.25:1),0);w.front=x>0;return w;});
  const tmp=new THREE.Group();cur=tmp;
  const tube=(x1,y1,x2,y2,r,mat,z)=>{const L=Math.hypot(x2-x1,y2-y1),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,7),mat);m.position.set((x1+x2)/2,(y1+y2)/2,z||0);m.rotation.z=Math.atan2(y2-y1,x2-x1)-Math.PI/2;tmp.add(m);return m;};
  const across=(x,y,len,r,mat)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,7),mat);m.rotation.x=Math.PI/2;m.position.set(x,y,0);tmp.add(m);return m;};
  const ball=(x,y,z,sx,sy,sz,mat)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);tmp.add(m);return m;};
  if(moto){const lamp=new THREE.MeshBasicMaterial({color:0x222222});g.userData.lamp=lamp;
    ball(.08,.8,0,.34,.15,.17,paint);box(.56,.1,.26,M.black,-.36,.83,0,{r:.045});box(.3,.14,.2,paint,-.68,.78,0,{r:.05});        // tank, seat, tail
    box(.34,.3,.26,M.steel,.02,.44,0,{r:.04});for(let k=0;k<4;k++)box(.2,.012,.3,carChrome,.06,.5+k*.035,0);                     // engine block with cooling fins
    tube(.1,.3,-.5,.3,.03,carChrome,.14);tube(-.5,.3,-.92,.4,.05,carChrome,.14);                                             // exhaust and silencer
    tube(-.1,.6,-.65,.3,.028,M.steel);tube(.2,.62,.02,.3,.028,M.steel);tube(-.1,.62,.42,.9,.03,paint);                        // frame
    for(const z of[-.09,.09])tube(.46,.98,.65,.3,.024,carChrome,z);                                                          // front forks
    across(.47,1.02,.62,.016,M.steel);for(const z of[-.31,.31]){box(.1,.045,.045,M.black,.47,1.02,z);box(.02,.09,.1,M.black,.5,1.16,z*.9);tube(.47,1.02,.5,1.14,.006,M.steel,z*.9);}   // handlebar, grips, mirrors
    ball(.62,.92,0,.07,.09,.09,lamp);ball(.58,.92,0,.1,.1,.1,M.black);box(.05,.07,.12,new THREE.MeshBasicMaterial({color:0x8a1010}),-.84,.8,0);box(.02,.1,.16,carPlate,-.86,.68,0);
    for(const x of[.65,-.65]){const f=new THREE.Mesh(new THREE.TorusGeometry(.34,.03,5,10,Math.PI*.6),paint);f.position.set(x,.3,0);f.rotation.z=x>0?Math.PI*.25:Math.PI*.3;f.scale.z=2.4;tmp.add(f);}}   // mudguards
  else{const B=[-.08,.3],S=[-.22,.84],H=[.36,.84],Hb=[.41,.64],R=[-.52,.34],F=[.52,.34];
    tube(B[0],B[1],S[0],S[1],.02,paint);tube(S[0]+.02,S[1]-.06,H[0],H[1]-.02,.02,paint);tube(B[0],B[1],Hb[0],Hb[1],.022,paint);tube(Hb[0],Hb[1]-.04,H[0]-.01,H[1]+.06,.024,paint);
    for(const z of[-.035,.035]){tube(B[0],B[1],R[0],R[1],.012,paint,z);tube(S[0]+.02,S[1]-.08,R[0],R[1],.011,paint,z);tube(Hb[0],Hb[1],F[0],F[1],.014,paint,z*1.2);}   // stays and fork blades each side of the wheel
    tube(S[0],S[1],S[0]-.03,S[1]+.1,.013,M.steel);box(.26,.045,.14,M.black,-.27,.96,0,{r:.02});                                  // seat post and saddle
    tube(H[0]-.01,H[1]+.06,H[0]-.04,H[1]+.18,.013,M.steel);across(.32,1.02,.52,.012,M.steel);for(const z of[-.23,.23])box(.03,.03,.1,M.black,.32,1.02,z);   // stem, handlebar, grips
    across(B[0],B[1],.03,.085,M.steel).scale.set(1,.3,1);tube(B[0],B[1],B[0]+.02,B[1]-.17,.01,M.steel,.07);tube(B[0],B[1],B[0]-.02,B[1]+.17,.01,M.steel,-.07);   // chainring and cranks
    box(.09,.02,.07,M.black,B[0]+.02,B[1]-.17,.11);box(.09,.02,.07,M.black,B[0]-.02,B[1]+.17,-.11);
    tube(R[0]-.02,R[1]+.36,R[0]+.3,R[1]+.36,.008,M.steel,.04);tube(R[0]-.02,R[1]+.36,R[0]+.3,R[1]+.36,.008,M.steel,-.04);box(.34,.012,.11,M.steel,R[0]+.14,R[1]+.365,0);}   // a small rear rack
  cur=g;fuse(tmp,g);
  // a simple rider, only shown while you ride
  const rider=new THREE.Group();g.add(rider);cur=rider;
  const skin=new THREE.MeshStandardMaterial({color:0xe8b996,roughness:.85}),top=new THREE.MeshStandardMaterial({color:0x2b3a67,roughness:.85}),leg=new THREE.MeshStandardMaterial({color:0x3a3a3a,roughness:.85});
  const cap=(r,l,m,x,y,z,rz)=>{const me=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,4,10),m);me.position.set(x,y,z);me.rotation.z=rz||0;add(me);return me;};
  cap(.13,.3,top,-.12,1.28,0,-.35);add(new THREE.Mesh(new THREE.SphereGeometry(.105,16,12),skin)).position.set(.06,1.68,0);
  [-.17,.17].forEach(z=>{cap(.04,.42,top,.18,1.22,z,-1.15);cap(.06,.36,leg,-.1,.78,z*.6,-.5);cap(.05,.34,leg,.02,.46,z*.6,.15);});
  rider.visible=false;cur=scene;g.rotation.order='YXZ';
  return{g,wheels,rider};
}
// faint bays painted on the ground, kept empty for vehicles you buy: thin lines you walk and drive over
(function(){const pc=cur,m=new THREE.MeshStandardMaterial({color:0xd8d3c4,roughness:.95,transparent:true,opacity:.55}),tmp=new THREE.Group();cur=tmp;
  for(const q of WORLD.parkSpots){const w=2.2,d=4.2,t=.07;   // every bay runs along z
    for(const k of[-1,1])box(t,.008,d,m,q.x+k*w/2,.006,q.z,{shadow:false});box(w,.008,t,m,q.x,.006,q.z+Math.sin(q.h)*d/2,{shadow:false});}   // closed at the back, open at the front
  cur=scene;fuse(tmp,scene);scene.children[scene.children.length-1].castShadow=false;cur=pc;})();
const rides=WORLD.rides.map(o=>{const m=o.kind==='car'?carMesh(0xf2c23d):o.kind==='boat'?boatMesh():bikeMesh(o.kind==='moto');          // your car is the yellow one
  m.g.rotation.order='YXZ';m.g.position.set(o.x,0,o.z);m.g.rotation.y=o.h;
  if(o.kind==='car'){cur=scene;const along=Math.abs(Math.cos(o.h))>.5;flat(along?5.6:2.8,along?2.8:5.6,M.concrete,o.x,-.011,o.z,1.4);}   // a parking pad under it
  if(o.kind==='car')paxMesh(m,m.seatX+.15);   // the front passenger seat, for whoever you give a lift to
  return Object.assign(m,{kind:o.kind,S:SPEC[o.kind],x:o.x,z:o.z,h:o.h,v:0,bumped:0,fuel:o.kind==='car'?.5:.7});});
// the neighbour (or paying passenger) you are driving sits beside you where you can see them; when a drift thrills them their arms go up, when it scares them they shrink down
function ridePax(r){const P=r.pax;if(!P)return;const q=quest,n=q&&q.type==='ride'&&q.in&&ride===r&&q.from||main7Pax(r);P.visible=!!n;if(!n){P.userData.n=null;return;}
  const U=P.userData;if(U.n!==n){U.n=n;U.top.color.setHex(n.o.top);U.skin.color.setHex(n.o.skin);U.hair.color.setHex(n.o.hair);U.long.visible=!!n.o.long;stats.paxSeen=(stats.paxSeen||0)+1;}
  const t=performance.now()/1000,fx=(q.paxFx||0)>t?q.paxFxK:'';P.position.y=(n.o.kid?-.12:0)+(fx==='fun'?.05*Math.abs(Math.sin(t*12)):fx==='scared'?-.07:0);P.rotation.x=fx==='scared'?-.06:0;}
// the street-corner hire bike (orange): there is one, and it is only out on the street while you have it rented
{const m=bikeMesh(false),orange=new THREE.MeshStandardMaterial({color:0xff8a1f,roughness:.4,metalness:.3});m.g.traverse(q=>{if(q.isMesh&&q.material.color&&q.material.color.getHex()===0xff5fa8)q.material=orange;});
  m.g.position.set(0,0,400);m.g.visible=false;rides.push(Object.assign(m,{kind:'bike',S:SPEC.bike,x:0,z:400,h:0,v:0,bumped:0,fuel:.7,away:true,share:true}));}
// the jet ski, moored on the west side of the pier (the little boat is on the east side)
{const m=jetMesh(),o={x:17.5,z:-16.8,h:Math.PI/2};m.g.rotation.order='YXZ';m.g.position.set(o.x,0,o.z);m.g.rotation.y=o.h;rides.push(Object.assign(m,{kind:'boat',pose:'jet',jet:true,S:SPEC.jet,x:o.x,z:o.z,h:o.h,v:0,bumped:0,fuel:.7}));}
// the car yard's scooter: a motorbike in most ways (helmet, engine, petrol) with small wheels, a leg shield and its own fuel and condition (r.dmg).
// It stands on a display stand (demo: nobody rides it unless 阿福 has said yes, trial), and it is the last of the rides so the saved ones keep their places.
let scooter;
{const m=bikeMesh(true),o=CARLOT.stands[0],coral=new THREE.MeshStandardMaterial({color:0xf0603c,roughness:.4,metalness:.4});
  m.g.traverse(q=>{if(q.isMesh&&q.material.color&&q.material.color.getHex()===0x2a8fb0)q.material=coral;});
  for(const w of m.wheels){const k=.72,p=w.parent;p.scale.setScalar(k);p.position.y*=k;p.position.x*=.95;}
  cur=m.g;box(.09,.56,.42,coral,.4,.62,0,{r:.04});box(.5,.05,.34,M.black,.12,.3,0);box(.46,.3,.34,coral,-.42,.55,0,{r:.09});cur=scene;   // leg shield, foot board, rounded rear
  m.g.rotation.order='YXZ';m.g.position.set(o.x,0,o.z);m.g.rotation.y=o.h;
  scooter=Object.assign(m,{kind:'moto',scoot:true,demo:true,trial:false,shop:'scoot',dmg:0,S:SPEC.scoot,x:o.x,z:o.z,h:o.h,v:0,bumped:0,fuel:1});rides.push(scooter);}
// the car yard's sports car: a car in most ways (seat belt, passengers, lights) with its own fuel and condition (r.dmg). Tuning, paint,
// underglow, flat tyres, the boot and the valet belong to your yellow car only.
let sportsCar;
{const m=carMesh(0x2456c8,'sport'),o=CARLOT.stands[1];paxMesh(m,m.seatX+.15);cur=scene;m.g.rotation.order='YXZ';m.g.position.set(o.x,0,o.z);m.g.rotation.y=o.h;
  sportsCar=Object.assign(m,{kind:'car',demo:true,trial:false,shop:'sport',dmg:0,S:SPEC.sport,x:o.x,z:o.z,h:o.h,v:0,bumped:0,fuel:1});rides.push(sportsCar);}
// the car yard's pickup: like the sports car it keeps its own fuel and condition; a little bigger than the other cars, with a load bed
let truck;
{const m=carMesh(0x2f8a5a,'pickup'),o=CARLOT.stands[2];paxMesh(m,m.seatX+.15);cur=scene;m.g.scale.setScalar(1.12);m.g.rotation.order='YXZ';m.g.position.set(o.x,0,o.z);m.g.rotation.y=o.h;
  truck=Object.assign(m,{kind:'car',demo:true,trial:false,shop:'truck',dmg:0,S:SPEC.truck,x:o.x,z:o.z,h:o.h,v:0,bumped:0,fuel:1});rides.push(truck);}
// what the yard's two cars say, each in its own words (a yellow car or a motorbike has none of this)
sportsCar.say={mark:'sport',rate:90,title:'跑車修理',cond:n=>'跑車車況 '+n+'%。你有 $'+cash+'。（加油機最多修到 70%，要全好去修車廠找阿坤。）',fix:'修跑車（最多修到 70%）$',park:'要把跑車停在舊加油機旁邊才能修。',
  in:'你坐上跑車了。先按 0 繫安全帶。它加速很猛，可是開得越快方向盤越重，轉彎前要先放慢。',hit:n=>'碰！跑車撞凹了（車況 '+n+'%）。撞得越快，壞得越多。',
  dead:'引擎熄火了！車況掉到 0，跑車發不動。拿出手機打給修車廠，請阿坤來急救。',deadTrial:'引擎熄火了！試開的跑車發不動了。下車就好，阿福會把它牽回車行修好。',noFix:'試開的跑車不用自己修，還車以後阿福會處理。'};
truck.say={mark:'truck',rate:90,title:'小貨車修理',cond:n=>'小貨車車況 '+n+'%。你有 $'+cash+'。（加油機最多修到 70%，要全好去修車廠找阿坤。）',fix:'修小貨車（最多修到 70%）$',park:'要把小貨車停在舊加油機旁邊才能修。',
  in:'你坐上小貨車了。先按 0 繫安全帶。它又重又長，起步慢、轉彎要轉大一點，記得提早煞車。',hit:n=>'碰！小貨車撞凹了（車況 '+n+'%）。撞得越快，壞得越多。',
  dead:'引擎熄火了！車況掉到 0，小貨車發不動。拿出手機打給修車廠，請阿坤來急救。',deadTrial:'引擎熄火了！試開的小貨車發不動了。下車就好，阿福會把它牽回車行修好。',noFix:'試開的小貨車不用自己修，還車以後阿福會處理。'};
const BIKE_DOCKS=[{id:0,name:'公園站',x:26.4,z:15.9,h:Math.PI/2,n:2},{id:1,name:'海邊站',x:15.5,z:-9.6,h:-Math.PI/2,n:1},{id:2,name:'南街站',x:58.9,z:47.3,h:Math.PI,n:2}];const DOCK_CAP=3;for(const D of BIKE_DOCKS){const c=Math.cos(D.h),sn=Math.sin(D.h),Q=[[.88,-1.3],[1.1,1.78]].map(q=>[D.x+q[0]*c+q[1]*sn,D.z-q[0]*sn+q[1]*c]);colliders.push([Math.min(Q[0][0],Q[1][0]),Math.max(Q[0][0],Q[1][0]),Math.min(Q[0][1],Q[1][1]),Math.max(Q[0][1],Q[1][1])]);}   // the rail and the pay post are solid (just past the front wheels, so a parked bike can still pull out); the bikes themselves are not
   // the three hire-bike docks: where, which way the bikes point, how many are parked there
// --- bumping into someone else's car: they stop, and you either stop too and pay for the dent, or drive off and get reported ---
let hitCar=null,crash=null,hitParked=null;
// bumping a neighbour's car parked at home: if the owner or anyone outside sees, you pay for the dent there and then; if nobody does, the owner finds it later
// --- car alarms: about 8 seconds of flashing indicators and a rising wail; the neighbours close by turn round to look ---
function carAlarm(P){P.alarmT=8;P.alarmBeep=0;stats.alarms2=(stats.alarms2||0)+1;let k=0;
  for(const m of people){if(!m.lie||!m.goal||m.goal.id!=='sleep'||m.hidden||m.sick>0||Math.hypot(m.pos.x-P.m.x,m.pos.z-P.m.z)>(m===P.owner?45:28))continue;   // it wakes up whoever is asleep close by (the owner knows the sound of their own car from further away)
    m.resume=null;setGoal(m,'window');m.lie=false;m.mood=Math.max(0,m.mood-.12);m.need.energy=Math.max(0,m.need.energy-.05);stats.alarmWoke=(stats.alarmWoke||0)+1;
    react(m,m===P.owner?'那是我的車在叫！':m.o.kid?'嗚……好吵，我睡不著了……':(clock<5||clock>22?'吵死了……三更半夜誰的車在叫啦！':'吵死了……我在睡午覺耶，誰的車在叫啦！'),2.6,'glare');}
  for(const m of people){if(m===P.owner||m.hidden||m.lie||m.react||m.riding||Math.hypot(m.pos.x-P.m.x,m.pos.z-P.m.z)>30)continue;
    react(m,m.o.kid?'哇！車子在叫！':'誰的車警報在響啊？',2,'startle');if(++k>=2)break;}}
function alarmStep(dt){for(const P of homeCars()){if(P.lockT>0){P.lockT-=dt;if(!(P.alarmT>0))carBlink(P.c,P.lockT>0?2:0);}if(!(P.alarmT>0))continue;P.alarmT-=dt;carBlink(P.c,P.alarmT>0?2:0);   // both indicators flashing together, like hazard lights
  if(P.alarmT>0){P.alarmBeep-=dt;if(P.alarmBeep<=0){P.alarmBeep=.5;const v=.12*hear(P.m.x,P.m.z,70);tone(620,.45,v,'sawtooth',2.1);}}}}
function dentParked(P,sp){const n=P.owner;if(!n||!P.c.g.visible)return false;const now=performance.now()/1000;if((P.dentAt||0)>now-4)return true;P.dentAt=now;
  if(P.away||P.back!=null){const fee0=Math.min(60,Math.round(10+sp*4)),fee=insured()?Math.ceil(fee0/2):fee0;if(insured())stats.insPaid=(stats.insPaid||0)+fee0-fee;const pay=Math.min(cash,fee);cash-=pay;if(pay)sfxCoin();P.lv=P.rv=0;n.like=Math.max(-5,n.like-.4);stats.dentMoving=(stats.dentMoving||0)+1;crashSeen(P.c.g.position.x,P.c.g.position.z,'bang');   // you ran into them while they were driving: they saw it all
    sfxHonk(P.c.g.position.x,P.c.g.position.z);say('碰！你撞到'+n.o.name+'正在開的車！'+n.o.name+'從車窗探出頭：「'+(n.like>=2?'哎唷！小心一點啦，還好我開得慢。':'欸！你怎麼開車的？撞到我了啦！')+'」你道歉，賠了 $'+pay+' 修車費'+(insured()?'（保險付了另一半）':'')+'。');return true;}
  carAlarm(P);   // a parked car that is hit starts wailing, so its owner hears it from much further away
  const fee=Math.min(60,Math.round(10+sp*4)),seen=crashSeen(P.m.x,P.m.z,'bang'),owner=!n.hidden&&!n.lie&&Math.hypot(n.pos.x-P.m.x,n.pos.z-P.m.z)<60;
  if(owner||seen){const fee2=insured()?Math.ceil(fee/2):fee;if(insured())stats.insPaid=(stats.insPaid||0)+fee-fee2;const pay=payOwed(fee2);if(pay)sfxCoin();stats.dentPaid=(stats.dentPaid||0)+1;n.like=Math.max(-5,n.like-.3);P.dent=false;
    if(owner)react(n,n.like>=2?'我的車！……好啦，你有停下來就好。':'喂！我的車被你撞凹了！',2.2,'startle');
    say('碰！你撞到'+n.o.name+'停在家門口的車了。'+(owner?n.o.name+'聽到聲音跑出來看。':'旁邊的人都看到了。')+'你道歉，賠了 $'+pay+' 修車費'+(insured()?'（保險付了另一半）':'')+'（'+n.o.name+'有點不高興）。',true);}
  else{P.dent=true;dentShow(P,true);P.dentFee=fee;stats.dentHidden=(stats.dentHidden||0)+1;say('碰！你撞到'+n.o.name+'停在家門口的車，車門凹了一塊，警報嗚嗚響了一陣。旁邊沒有人看到……（老實的話，可以去跟'+n.o.name+'說對不起）',true);}
  return true;}
// a dent you can see: a dark dimple in the door on both sides of the car, until it is fixed
const dentMat=new THREE.MeshStandardMaterial({color:0x1a1a1a,roughness:.9,transparent:true,opacity:.45,depthWrite:false});
function dentShow(P,on){if(on&&!P.dentM){P.dentM=[-1,1].map(k=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.22,14),dentMat);m.scale.set(1.4,.7,1);m.position.set(.3,.72,k*.93);m.rotation.y=k>0?0:Math.PI;P.c.g.add(m);return m;});}
  if(P.dentM)P.dentM.forEach(m=>m.visible=!!on);}
function dentConfess(n,P){closeTalk();const pay=payOwed(P.dentFee||30);if(pay)sfxCoin();P.dent=false;dentShow(P,false);n.like=Math.min(5,n.like+.2);addRep(1);stats.dentConfess=(stats.dentConfess||0)+1;
  const line=n.like>=2?'原來是你啊……謝謝你老實跟我說，這樣我反而比較不生氣。':'喔……好吧，謝謝你自己來說，很多人都直接跑掉。';react(n,line,2.6,null);say('你跟'+n.o.name+'說對不起，賠了 $'+pay+' 修車費。'+n.o.name+'說：「'+line+'」（誠實讓名聲 +1）',true);}
// people outdoors close to a crash see it: they jump, and they remember whether you stayed to sort it out
function crashSeen(x,z,kind){const out=[];for(const n of people){if(n.hidden||n.lie||n.react||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-x,n.pos.z-z)>18)continue;out.push(n);
    if(kind==='bang')react(n,['哇！撞車了！','天啊，有沒有怎樣？','碰好大一聲！'][out.length%3],1.8,'startle');
    else if(kind==='paid'){n.like=Math.min(5,n.like+.1);react(n,n.guard?'有停下來處理，很好。':'還好有停下來道歉。',1.8,null);}
    else{n.like=Math.max(-5,n.like-.3);n.mood=Math.max(0,n.mood-.08);react(n,n.guard?'站住！撞了車不能跑！':'喂！撞了人家的車就跑掉？',2,'startle');}}return out.length;}
function crashWith(c,sp){if(crash||c.hold>0)return false;const fee=Math.min(90,Math.round(15+sp*5));crash={c,fee,t:0,stopT:0,x:c.x,z:c.z};crashSeen(c.x,c.z,'bang');c.hold=30;c.honk=1.6;sfxHonk(c.x,c.z);stats.crash=(stats.crash||0)+1;
  say('碰！你撞到別人的車了，對方停下來了。把車停在旁邊等 3 秒，跟對方道歉並賠 $'+fee+' 修車費；如果直接開走，就是「肇事逃逸」，巡邏員會來找你。');return true;}
function crashStep(dt){const k=crash;if(!k)return;const c=k.c;if(!c.on){crash=null;return;}k.t+=dt;
  const d=Math.hypot(c.x-pos.x,c.z-pos.z),still=!ride||Math.abs(ride.v)<.5;
  if(d<14&&still){k.stopT+=dt;if(k.stopT>3){const pay=payOwed(k.fee);c.hold=1.5;crash=null;stats.crashPaid=(stats.crashPaid||0)+1;if(pay)sfxCoin();
      if(pay<k.fee){rep=Math.max(-9,rep-1);say('你跟對方道歉，可是錢不夠賠（要 $'+k.fee+'，你只有 $'+pay+'）。對方很不高興地開走了，名聲 -1。');}
      else{say('你跟對方說對不起，賠了 $'+pay+' 修車費。對方說：「沒關係，下次開慢一點。」然後開走了。');crashSeen(k.x,k.z,'paid');}}}
  else k.stopT=0;
  if(crash&&(d>38||k.t>25)){c.hold=0;crash=null;stats.hitRun=(stats.hitRun||0)+1;const seen=crashSeen(k.x,k.z,'ran');addRep(-2);say('你撞了別人的車就跑掉，這是「肇事逃逸」！名聲 -2，巡邏員會來找你。'+(seen?'旁邊有 '+seen+' 個鄰居看到了，他們會比較不喜歡你。':'')+'★'.repeat(heat));}}
let cabin=false,cabLook=0;                                                    // the view from inside your own car (V while driving)
// the roads carry on out of town between the city blocks, but you cannot follow them (yet): say so, instead of just stopping dead
let edgeAt=-1e9;
function edgeSay(x,z){if(!(x<BB.x0+2||x>BB.x1-2||z>BB.z1-2)||!onAnyRoad(x,z))return;   // at the very edge of the map, on one of the roads that go on
  const t=performance.now();if(t-edgeAt<45000)return;edgeAt=t;stats.edgeHits=(stats.edgeHits||0)+1;
  say('🚧 前面就是大城市的市區了，路一直通過去，不過這一版還沒開放進去。先在夕陽街逛逛吧！');}
function rideHit(r,x,z,h){hitCar=null;hitParked=null;
  const fx=Math.cos(h),fz=-Math.sin(h),R=r.S.R;
  if(r.S.water){for(const k of r.S.pts){const cx=x+fx*k,cz=z+fz*k,P=WORLD.pier;for(const q of WORLD.rafts)if(Math.abs(cx-q[0])<q[2]+R&&Math.abs(cz-q[1])<q[2]+R)return true;if(cx>P.x0-R&&cx<P.x1+R&&cz>P.z0-R)return true;if(onIsle(cx,cz,-R-.6)&&Math.hypot(x-WORLD.isle.x,z-WORLD.isle.z)<=Math.hypot(r.x-WORLD.isle.x,r.z-WORLD.isle.z))return true;if(cz>WORLD.shore-1.1||cz<SEA.z0||cx<SEA.x0||cx>SEA.x1)return true;}return false;}   // a boat only minds the beach and the edge of the map
  // something can end up against you without your moving into it (a neighbour walks up, a parked car appears, a door swings): then only a move that brings you closer
  // counts, or you could neither drive on nor back out. A car in traffic that has driven into you does not hold you at all until you are apart
  // (inBox measures the true distance to the nearest edge: a square margin made a thin lamp post stop you with a third of a metre of air still between you)
  const step=Math.hypot(x-r.x,z-r.z)<1,c0=Math.cos(r.h),s0=Math.sin(r.h),already=touch=>step&&r.S.pts.some(k=>touch(r.x+c0*k,r.z-s0*k));
  const backingOff=(ox,oz,touch)=>Math.hypot(x-ox,z-oz)>=Math.hypot(r.x-ox,r.z-oz)&&already(touch);
  const inBox=(c,px,pz)=>{const dx=Math.max(c[0]-px,0,px-c[1]),dz=Math.max(c[2]-pz,0,pz-c[3]);return dx*dx+dz*dz<R*R;},wall=(c,px,pz)=>inBox(c,px,pz)&&!backingOff((c[0]+c[1])/2,(c[2]+c[3])/2,(a,b)=>inBox(c,a,b));
  for(const k of r.S.pts){const cx=x+fx*k,cz=z+fz*k;
    if(!inWorld(cx,cz,R)||cz<WORLD.shore+.4){edgeSay(cx,cz);return true;}                   // no driving into the sea (or on into the city)
    for(const c of colliders)if(wall(c,cx,cz)){if(c.P)hitParked=c.P;return true;}
    for(const d of doors)if(wall(doorArea(d),cx,cz))return true;
    for(const c of cars)if(c.on&&!(c.giveT>0)&&inBox(c.box,cx,cz)&&!already((a,b)=>inBox(c.box,a,b))){hitCar=c;return true;}
    for(const o of rides){if(o===r)continue;const on=(px,pz)=>o.S.pts.some(j=>Math.hypot(o.x+Math.cos(o.h)*j-px,o.z-Math.sin(o.h)*j-pz)<R+o.S.R);if(on(cx,cz)&&!backingOff(o.x,o.z,on))return true;}
    for(const n of people){if(n.hidden||r.work&&n.phase==='at'&&ACT[n.act]&&ACT[n.act].type==='exit')continue;const at=(px,pz)=>Math.hypot(n.pos.x-px,n.pos.z-pz)<R+.3;if(at(cx,cz)&&!backingOff(n.pos.x,n.pos.z,at))return n;}}   // neighbours queuing at a stop do not hold up your bus
  return false;
}
// boxed in: you have been pushing for a second and there is not 1.2 m of room either way, whichever way you steer, because of cars in traffic (one swung in against
// your side, or one stopped in front and one behind, all of them waiting for you). They could stand there for good, so those cars let you slip out and drive on themselves
function boxedIn(r,dt,a){if(!a||Math.abs(r.v)>1.5){r.pushT=0;return;}if(Math.abs(r.v)>.8)return;r.pushT=(r.pushT||0)+dt;if(r.pushT<1)return;r.pushT=.4;const by=new Set();
  for(const d of[1,-1])for(const w of[0,.45,-.45]){let x=r.x,z=r.z,h=r.h,hit=false;for(let k=0;k<4&&!hit;k++){h+=w*.3*d;x+=Math.cos(h)*.3*d;z-=Math.sin(h)*.3*d;hit=rideHit(r,x,z,h);}
    if(!hit)return;if(hitCar)by.add(hitCar);}
  if(!by.size)return;for(const c of by)c.giveT=4;r.pushT=0;stats.boxedOut=(stats.boxedOut||0)+1;say('🚗 你的車被夾住了。旁邊的車看到了，讓出一點空間給你，慢慢開出來吧。');}
function nearRide(){let best=null,bd=1e9;for(const r of rides){if(r.away||r.demo&&!r.trial)continue;const d=Math.hypot(r.x-pos.x,r.z-pos.z)-r.S.R;if(d<2&&d<bd){bd=d;best=r;}}return best;}
function getIn(){const r=nearRide();if(!r||ride||crateNo('搭車或騎車'))return;putDown();standUp();ride=r;r.v=0;vel.x=vel.z=0;jumpY=jumpV=0;if(r.rider)r.rider.visible=true;showItems();
  say(r.say?r.say.in:r.scoot?'你騎上速克達了。W 催油門，S 煞車，A D 轉彎。它起步快、轉彎很靈活，可是沒有機車那麼快。':r.kind==='car'?'你上車了。先按 0 繫安全帶。W 或往前推是油門，S 是煞車和倒車，A D 是方向盤。':r.kind==='moto'?'你騎上機車了。W 催油門，S 煞車，A D 轉彎。它比車子還快，小心騎。':r.jet?(stats.jetRides=(stats.jetRides||0)+1,'')+'你騎上水上摩托車了。W 催油門，S 煞車和倒退，A D 轉彎。它比小船快很多，轉彎也快。要下來請騎回沙灘或碼頭旁邊。':r.kind==='boat'?'你坐上小船了。W 往前，S 煞車和倒退，A D 轉彎。船在水上會滑比較久才停。要下船請開回沙灘旁邊。':'你騎上腳踏車了。W 踩踏板，S 煞車，A D 轉彎。腳踏車可以騎上人行道。');}
function stepOff(r,x,z,fx,fz){r.v=0;pos.x=x;pos.z=z;yaw=Math.atan2(-fx,-fz);pitch=-.05;if(r.rider)r.rider.visible=false;r.g.rotation.x=0;showItems();if(r.kind==='car')parkGrade(r);}
function getOut(){const r=ride;if(!r)return;if(Math.abs(r.v)>1.5){say('先停下來再下車。');return;}manSig=0;
  if(r.S.water){const P=WORLD.pier,px=Math.max(P.x0+.5,Math.min(P.x1-.5,r.x)),pz=Math.max(P.z0+.6,Math.min(P.z1,r.z));
    if(Math.hypot(px-r.x,pz-r.z)<3.4){ride=null;r.v=0;pos.x=px;pos.z=pz;yaw=0;pitch=-.05;if(r.rider)r.rider.visible=false;r.g.rotation.x=0;showItems();say('你把船靠在碼頭邊，踏上碼頭了。');return;}
    {const I=WORLD.isle,d=Math.hypot(r.x-I.x,r.z-I.z);if(d<I.r+5){const k=(I.r-.6)/d,kb=(I.r+1.7)/d;ride=null;r.v=0;pos.x=I.x+(r.x-I.x)*k;pos.z=I.z+(r.z-I.z)*k;r.x=I.x+(r.x-I.x)*kb;r.z=I.z+(r.z-I.z)*kb;r.g.position.set(r.x,0,r.z);   // nose the boat up to the sand so you can step back in
      yaw=Math.atan2(r.x-I.x,r.z-I.z);pitch=-.05;if(r.rider)r.rider.visible=false;r.g.rotation.x=0;showItems();
      say('你把船停在燈塔島的沙灘邊，上島了。'+(isleSeen?'':'這座小島只有開船才到得了。晚上燈塔的光會一圈一圈地轉，提醒船不要撞上來。'));isleSeen=true;return;}}
    if(r.z<WORLD.shore-4.5){say('這裡水太深了。把船開回沙灘旁邊、靠到碼頭邊，或開到燈塔島旁邊再下船。');return;}ride=null;r.v=0;pos.x=r.x;pos.z=WORLD.shore+.7;yaw=0;pitch=-.05;if(r.rider)r.rider.visible=false;r.g.rotation.x=0;showItems();say('你下船了，船停在岸邊。');return;}
  const fx=Math.cos(r.h),fz=-Math.sin(r.h);ride=null;                                          // (blocked() treats the vehicle as parked from here on)
  for(const side of[1,-1]){const x=r.x+fz*r.S.exit*side,z=r.z-fx*r.S.exit*side;                 // try the left side, then the right
    if(!blocked(x,z)){stepOff(r,x,z,fx,fz);return;}}
  for(const k of[-1,1]){const d=r.S.len+.3,x=r.x+fx*d*k,z=r.z+fz*d*k;       // walls close on both sides (the pickup backed into its bay): climb out at the back, or the front
    if(!blocked(x,z)&&!blocked(r.x+fx*(d-.2)*k,r.z+fz*(d-.2)*k)){stepOff(r,x,z,fx,fz);return;}}
  ride=r;say('兩邊都被擋住了，往前一點再下車。');}
// --- kerbside parking: get out of a car pulled up neatly along the kerb (close in, straight, facing the way the lane runs) and you hear how well you did
let parkHintDay=-1;
function parkKerb(r){const fx=Math.cos(r.h),fz=-Math.sin(r.h),HW=.9,ST=WORLD.street,SD=WORLD.side;   // which kerb, how far off it, how crooked, and whether the nose points with the traffic
  if(r.z>ST.z0-.5&&r.z<ST.z1+.5&&!(r.x>SD.x0-1&&r.x<SD.x1+1)&&!(r.x>LP.west.x0-1&&r.x<LP.west.x1+1&&r.z>(ST.z0+ST.z1)/2)){const n=r.z-ST.z0<ST.z1-r.z;return{g:n?r.z-ST.z0-HW:ST.z1-r.z-HW,a:Math.asin(Math.min(1,Math.abs(fz)))*57.3,ok:n?fx<0:fx>0,zebra:r.x>ZEBRA[0]-2.4&&r.x<ZEBRA[1]+2.4||Math.abs(r.x-LP.zebraMain)<3.9};}
  if(r.x>SD.x0-.5&&r.x<SD.x1+.5&&r.z>ST.z1+3){const w=r.x-SD.x0<SD.x1-r.x;return{g:w?r.x-SD.x0-HW:SD.x1-r.x-HW,a:Math.asin(Math.min(1,Math.abs(fx)))*57.3,ok:w?fz>0:fz<0,zebra:Math.abs(r.z-LP.zebraSide)<3.9};}
  return null;}
function parkGrade(r){const k=parkKerb(r);if(!k||k.g<-.25||k.zebra)return;const cm=Math.max(0,Math.round(k.g*100)),deg=Math.round(k.a);
  if(k.g<=.6&&k.a<=10){if(!k.ok){stats.parkWrongWay=(stats.parkWrongWay||0)+1;say('🅿️ 停得很貼路邊（'+cm+' 公分），可是車頭方向反了！路邊停車要跟旁邊車道的方向一樣，不然開出去就變成逆向。');return;}
    const top=k.g<=.3&&k.a<=5;stats.parkNice=(stats.parkNice||0)+1;if(top)stats.parkTop=(stats.parkTop||0)+1;
    let fan=null;if(top)for(const n of people){if(n.hidden||n.lie||n.react||n.riding||n.guard||n.o.kid||n.like<0||n.parkPraiseDay===day||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-r.x,n.pos.z-r.z)>12)continue;   // a neighbour who saw it says so (once a day each)
      fan=n;n.parkPraiseDay=day;stats.parkPraiseDay=day;stats.parkPraiseWho=n.o.name;n.like=Math.min(5,n.like+.05);stats.parkPraise=(stats.parkPraise||0)+1;react(n,n.like>=2?'哇，一次就停得這麼貼、這麼正！教我啦～':'停得真漂亮，跟畫線一樣直。',2.6,'wave');break;}
    say((top?'🅿️ 完美的路邊停車！離路邊只有 '+cm+' 公分，車身正正的（歪 '+deg+' 度）。'+(fan?'　'+fan.o.name+'在旁邊看到了，對你比個讚。':''):'🅿️ 路邊停車停得不錯：離路邊 '+cm+' 公分、歪 '+deg+' 度。（30 公分內、歪 5 度以內就是完美停車）'));return;}
  if(k.g<=1.3&&k.a<=25&&parkHintDay!==day){parkHintDay=day;say('🅿️ 小提醒：路邊停車要盡量貼近路邊、車身擺正。這次離路邊 '+cm+' 公分、歪 '+deg+' 度。慢慢倒車調整，倒車雷達會幫你。');}}
// someone you are pushing against hops sideways out of your way (the same side until that side is walled off), so you are never held there for good
function stepAside(n,r,dt){if(n.lie||n.riding)return;const sx=-Math.sin(r.h),sz=-Math.cos(r.h);
  if(!n.aside||performance.now()-n.asideAt>1000)n.aside=(n.pos.x-r.x)*sx+(n.pos.z-r.z)*sz>=0?1:-1;n.asideAt=performance.now();
  for(const k of[n.aside,-n.aside]){const x=n.pos.x+sx*k*2*dt,z=n.pos.z+sz*k*2*dt;if(!nBlocked(x,z)){n.pos.x=x;n.pos.z=z;n.aside=k;return;}}}
// the horn (a bell on the bicycle): people in front of you hear it, say something, and step aside if they can
let hornAt=0,redAt=-99;
function horn(){const r=ride;if(!r)return;const now=performance.now()/1000;if(now-hornAt<.6)return;hornAt=now;if(r.kind!=='bike')thankLet('horn');
  if(r.kind==='bike'){tone(1760,.25,.2,'triangle');setTimeout(()=>tone(1760,.3,.18,'triangle'),160);}else sfxHonk(r.x,r.z);pigeonNoise(r.x,r.z,r.kind==='bike'?5:16);if(r.kind!=='bike'){const n=people.find(n=>n.iceT>0&&!n.hidden&&!n.lie&&!n.guard&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<5);if(n)npcIceDrop(n,r.kind==='moto',true);}   // a blast of the horn right beside someone with an ice cream
  if(r.kind==='car'&&clock>=8&&clock<20){const k=people.find(n=>n.honkMem!=null&&n.honkMem<day&&n.hornHiDay!==day&&!n.riding&&!n.hidden&&!n.inCar&&!n.lie&&!n.react&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<12);   // the child who once honked your horn knows its sound
    if(k){k.hornHiDay=day;k.like=Math.min(5,k.like+.05);stats.kidHornHi=(stats.kidHornHi||0)+1;k.yaw=Math.atan2(r.x-k.pos.x,r.z-k.pos.z);react(k,'叭叭！我認得這個喇叭聲！嗨～',2.2,'wave');setTimeout(()=>say('📯 '+k.o.name+'聽到你的喇叭聲，跳起來揮手：「叭叭！我認得這個喇叭聲！嗨～」'),300);}}
  if(farWave&&now<farWave.until&&(r.kind==='bike'||clock>=6&&clock<22)){const n=farWave.n;farWave=null;if(!n.hidden&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<45){n.like=Math.min(5,n.like+.1);n.mood=Math.min(1,n.mood+.05);n.waveT=1.5;waves++;stats.waveBack=(stats.waveBack||0)+1;   // a friendly toot back at a friend who waved
    say(r.kind==='bike'?'🔔 你按了按車鈴跟'+n.o.name+'打招呼，對方笑著又揮了一下（好感 +0.1）。':r.kind==='moto'?'📯 你按了一下機車喇叭「嗶嗶」，跟'+n.o.name+'打招呼，對方笑著又揮了一下（好感 +0.1）。':'📯 你輕輕按了喇叭跟'+n.o.name+'打招呼，對方笑著又揮了一下（好感 +0.1）。');}}
  else if(farWave&&now<farWave.until&&r.kind!=='bike')say('🌙 這麼晚了，按喇叭會吵到睡覺的人。要跟'+farWave.n.o.name+'打招呼，按 X 揮手就好。');
  const fx=Math.cos(r.h),fz=-Math.sin(r.h);
  for(const n of people){if(n.hidden||n.lie)continue;const dx=n.pos.x-r.x,dz=n.pos.z-r.z,d=Math.hypot(dx,dz);
    if(d<9&&d>.1&&(dx*fx+dz*fz)/d>.55&&!roomAt(n.pos.x,n.pos.z))notify(n,'honk',r);}
  for(const d of pets)if(Math.hypot(d.x-r.x,d.z-r.z)<10)bark(d);balcHorn(r);   // people up on the apartment balconies hear it too
  if((clock<6||clock>=22)&&r.kind!=='bike'){let k=0;for(const m of people){if(!m.lie||!m.goal||m.goal.id!=='sleep'||m.hidden||m.sick>0||Math.hypot(m.pos.x-r.x,m.pos.z-r.z)>14)continue;   // a horn in the middle of the night wakes whoever sleeps close by
    m.resume=null;setGoal(m,'window');m.lie=false;m.mood=Math.max(0,m.mood-.1);m.like=Math.max(-5,m.like-.15);k++;stats.hornWoke=(stats.hornWoke||0)+1;m.wokeDay=clock>=22?day+1:day;m.wokeSaid=false;
    react(m,m.o.kid?'嗚……誰在按喇叭，我被吵醒了……':'三更半夜按什麼喇叭啦！大家都在睡覺耶！',2.6,'glare');}
    if(k){say('你半夜按喇叭，把附近 '+k+' 個在睡覺的人吵醒了（他們有點不高興）。');hornNight(r,k);}}}
// after a night horn woke people: it goes in the next morning's neighbourhood news, and the patrol officer, if awake and within 30 m,
// gives a talking-to the first time that night and a star (and -1 name) the second time
function hornNight(r,k){const md=clock>=22?day+1:day;if(stats.hornNightDay===md)stats.hornNightN=(stats.hornNightN||0)+k;else{stats.hornNightDay=md;stats.hornNightN=k;}
  const g=people.find(m=>m.guard&&!m.hidden&&!m.lie&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<30);if(!g)return null;
  if(g.hornWarnDay!==md){g.hornWarnDay=md;stats.hornWarn=(stats.hornWarn||0)+1;setTimeout(()=>{react(g,'喂！這麼晚了不要按喇叭，大家都在睡覺。這次先警告。',3,'glare');say('👮 '+g.o.name+'聽到喇叭聲走過來：「這麼晚了不要按喇叭，大家都在睡覺。這次先警告，今晚再按就記你一筆。」');},1500);return'warn';}
  rep=Math.max(-9,rep-1);heat=Math.min(3,heat+1);heatAt=performance.now();heatWhy='horn';stats.hornHeat=(stats.hornHeat||0)+1;
  setTimeout(()=>{react(g,'又按喇叭！跟你說過了，這次要記一筆。',3,'glare');say('👮 '+g.o.name+'：「又按喇叭！跟你說過了，這次要記一筆。」名聲 -1 '+'★'.repeat(heat));},1500);return'star';}
// drifting: turning hard on the handbrake at speed builds a chain of points (faster and harder over = more); it ends 1.2 s after you straighten up, or at once if you hit something.
// Children nearby cheer a good one; grown-ups close by think it is dangerous. Your best chain is kept in the stats.
const drift={on:false,pts:0,idle:0,shown:0,t:0};
function driftStep(dt,r,act,hit,st){if(act){if(!drift.on){drift.on=true;drift.pts=0;drift.t=0;drift.shown=0;drift.seen=null;}drift.idle=0;if(!drift.seen)drift.seen=people.find(m=>m.guard&&!m.hidden&&!m.lie&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<20)||null;drift.t+=dt;drift.pts+=Math.abs(r.v)*Math.abs(st)*dt*4;
    drift.shown-=dt;if(drift.shown<=0){drift.shown=.4;say('🔥 甩尾 '+Math.round(drift.pts)+' 分'+(drift.t>2?'　連續 '+drift.t.toFixed(1)+' 秒！':''));}return;}
  if(!drift.on)return;if(hit){drift.on=false;if(drift.pts>=10)say('💥 撞到了！這次的甩尾 '+Math.round(drift.pts)+' 分不算。');stats.driftCrash=(stats.driftCrash||0)+1;return;}
  drift.idle+=dt;if(drift.idle<1.2)return;drift.on=false;driftEnd(r,Math.round(drift.pts),drift.seen);}
// someone riding with you when you drift: children and playful people love it (once per trip, a little more liked); everyone else gets a fright,
// which counts like driving too fast with them in the car (twice and a neighbour you are giving a lift asks to get out; a paying passenger pays less)
function driftPax(p){const q=quest;if(!q||q.type!=='ride'||!q.in||!q.from)return null;const n=q.from,now=performance.now()/1000;if(now<(q.driftAt||0))return null;q.driftAt=now+6;q.paxFx=now+2.5;
  if(n.o.kid||(n.o.playful||0)>.6){if(!q.driftFun){q.driftFun=1;n.like=Math.min(5,n.like+.2);}stats.paxDriftFun=(stats.paxDriftFun||0)+1;q.paxFxK='fun';say('😆 '+n.o.name+'：「'+(p>=60?'哇哈哈哈！好刺激！再一次再一次！':'哇～車子在滑耶！好好玩！')+'」');return'fun';}
  q.paxFxK='scared';q.scared=(q.scared||0)+1;q.scareAt=now+6;q.smoothT=0;stats.paxDriftScared=(stats.paxDriftScared||0)+1;
  if(q.lift){if(q.scared>1){q.wantOut=true;q.text='停車讓'+n.o.name+'下車（對方被嚇到了）';}say('😨 '+n.o.name+'：「'+(q.scared>1?'又甩尾！拜託停車，讓我在這裡下車！':'哇啊！你幹嘛甩尾啦，我緊緊抓著扶手……')+'」');}
  else{const was=q.reward;q.reward=Math.max(1,Math.round(q.reward*.7));say('😨 '+n.o.name+'：「欸欸欸！我是付錢坐車的，不是來坐雲霄飛車的！」（車資從 $'+was+' 變成 $'+q.reward+'）');}
  return'scared';}
function driftEnd(r,p,saw){if(p<20)return;const best=stats.driftBest||0,rec=p>best;stats.drifts=(stats.drifts||0)+1;if(rec)stats.driftBest=p;driftPax(p);
  const g=(saw&&!saw.hidden&&!saw.lie?saw:null)||people.find(m=>m.guard&&!m.hidden&&!m.lie&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<20);   // the patrol officer saw it: a warning the first time each day, after that a star
  if(g){if(g.driftWarnDay!==day){g.driftWarnDay=day;stats.driftWarn=(stats.driftWarn||0)+1;react(g,'喂！不要在街上甩尾，很危險！這次先警告，下次就記你一筆。',3,'glare');
      say('👮 '+g.o.name+'看到你在街上甩尾（'+p+' 分），這次只是口頭警告。今天再被看到就會加一顆星。');}
    else{rep=Math.max(-9,rep-1);heat=Math.min(3,heat+1);heatAt=performance.now();heatWhy='drift';stats.driftHeat=(stats.driftHeat||0)+1;react(g,'又在甩尾！跟你說過了，這次要記一筆。',3,'glare');
      say('👮 '+g.o.name+'又看到你在街上甩尾！名聲 -1 '+'★'.repeat(heat)+(heat>=2?'（兩顆星以上，巡邏車會來追你）':''));}
    return;}
  let fan=null,grump=null;if(p>=40)for(const m of people){if(m.hidden||m.lie||m.react||m.riding||m.guard)continue;const d=Math.hypot(m.pos.x-r.x,m.pos.z-r.z);
    if(m.o.kid&&d<25&&!fan){fan=m;react(m,p>=80?'哇——！好帥的甩尾！再一次！':'哇！車子轉圈圈耶！',2.6,'wave');}
    else if(!m.o.kid&&d<15&&!grump){grump=m;m.like=Math.max(-5,m.like-.05);react(m,'在街上甩尾很危險耶！要玩去空地玩啦。',2.6,'glare');}}
  say('🔥 甩尾結束：'+p+' 分'+(rec?(best?'，新紀錄！（之前最好 '+best+' 分）':'，這是你的第一個甩尾紀錄！'):'（最好紀錄 '+best+' 分）')+(fan?'　'+fan.o.name+'在旁邊拍手叫好。':'')+(grump?'　'+grump.o.name+'皺著眉頭看你。':''));}
// --- reversing sensor: backing up in a car, it beeps when something is close behind, faster the closer it gets (a steady tone right up against it)
let revT=0,revOn=false,toldRev=false,revN=0,revWho=null;
function revDist(r){   // backing up faster, it looks a little further
  revWho=null;const fx=Math.cos(r.h),fz=-Math.sin(r.h),R=r.S.R,k=Math.min(...r.S.pts);
  for(const d of r.v<-2.5?[.3,.6,1,1.5,2,2.5,3]:[.3,.6,1,1.5,2]){const cx=r.x+fx*(k-d),cz=r.z+fz*(k-d);
    for(const c of colliders)if(cx>c[0]-R&&cx<c[1]+R&&cz>c[2]-R&&cz<c[3]+R)return d;
    for(const c of cars)if(c.on&&cx>c.box[0]-R&&cx<c.box[1]+R&&cz>c.box[2]-R&&cz<c.box[3]+R)return d;
    for(const o of rides)if(o!==r&&!o.away)for(const j of o.S.pts)if(Math.hypot(o.x+Math.cos(o.h)*j-cx,o.z-Math.sin(o.h)*j-cz)<R+o.S.R)return d;
    for(const n of people)if(!n.hidden&&Math.hypot(n.pos.x-cx,n.pos.z-cz)<R+.3){revWho=n;return d;}}
  return null;}
let vanBeepT=0,toldVanBeep=false;
function revStep(r,dt){if(r.kind!=='car'||r.v>-.05||r.S.water){revOn=false;revT=0;vanBeepT=0;return;}   // only while actually rolling backwards
  if(r===rides[0]&&carKind==='van'){vanBeepT-=dt;if(vanBeepT<=0){vanBeepT=.9;stats.vanBeep=(stats.vanBeep||0)+1;tone(1046,.22,.07,'square');setTimeout(()=>tone(784,.22,.07,'square'),260);   // the van warns people outside too, like a real delivery van
      {const fx=Math.cos(r.h),fz=-Math.sin(r.h),k=Math.min(...r.S.pts),bx=r.x+fx*k,bz=r.z+fz*k;   // anyone a few steps behind it hears the beeping and moves out of the way, before it gets close
        for(const n of people){if(n.hidden||n.lie||n.react||n.riding||n.guard||(n.revAt||0)>performance.now())continue;const dx=n.pos.x-bx,dz=n.pos.z-bz,along=-(dx*fx+dz*fz),side=dx*-fz+dz*fx;
          if(along<0||along>3.5||Math.abs(side)>1.4)continue;n.revAt=performance.now()+15000;stats.vanStep=(stats.vanStep||0)+1;const sg=side>=0?1:-1;
          for(const m of[1.6,1]){const x=n.pos.x-fz*sg*m,z=n.pos.z+fx*sg*m;if(!nBlocked(x,z)){n.pos.x=x;n.pos.z=z;break;}}
          react(n,n.o.kid?'嗶嗶車來了！快閃開～':'聽到「嗶—嗶—」，往旁邊站一點，讓車子倒。',2,n.o.kid?'wave':null);}}
      if(!toldVanBeep){toldVanBeep=true;say('🚚 箱型車倒車時會一直「嗶—嗶—」叫，提醒車子後面的路人：「我要倒車囉，請注意！」');}}}
  const d=revDist(r);if(d==null){revOn=false;return;}
  if(!revOn){revOn=true;revT=0;stats.radar=(stats.radar||0)+1;if(!toldRev){toldRev=true;say('🔊 倒車雷達：車子後面 2 公尺內（倒得快的時候 3 公尺內）有東西，會「嗶、嗶」叫。叫得愈快就是愈近，變成一直叫就要停了！');}}
  const n=revWho;if(n&&d<=1.5&&!n.react&&!n.lie&&!n.riding&&!n.guard&&(n.revAt||0)<performance.now()){n.revAt=performance.now()+15000;stats.revPerson=(stats.revPerson||0)+1;   // someone behind the car hears the beeping and steps out of the way
    const sx=-Math.sin(r.h),sz=-Math.cos(r.h),side=(n.pos.x-r.x)*sx+(n.pos.z-r.z)*sz>=0?1:-1;for(const m of[.9,.5]){const x=n.pos.x+sx*side*m,z=n.pos.z+sz*side*m;if(!nBlocked(x,z)){n.pos.x=x;n.pos.z=z;break;}}
    react(n,n.o.kid?'哇！車子在倒退，我閃開～':n.like<0?'喂！倒車也看一下後面好不好！':'嗶嗶嗶的……啊，你在倒車！我讓開。',2,n.o.kid?'wave':null);}
  revT-=dt;if(revT<=0){revT=d<=.3?.08:(.08+d*.12)*Math.min(1,1.5/-r.v);revN++;tone(d<=.3?2000:1700,d<=.3?.09:.06,.1,'sine');}}
let toldWet=false,toldSlip=false;
function rideStep(dt,f,s){
  const r=ride,S=r.S;let a=Math.max(-1,Math.min(1,f));
  if(S.tank){const was=r.fuel;r.fuel=Math.max(0,r.fuel-Math.abs(r.v)*dt/S.tank);                 // engines drink petrol as they go; the bicycle runs on you
    if(was>.15&&r.fuel<=.15)say('油快沒了！大馬路南邊、公園西邊有加油機（綠色的），把'+S.name+'停在旁邊加油。');
    if(r.fuel<=0){if(was>0)say(fuelCan?'沒油了。等'+S.name+'停下來，下車站在旁邊，把備用油倒進去。':'沒油了。'+S.name+'沒有油就沒有力氣，只能慢慢滑到停下來。可以下車用走的，或推到加油機旁邊。');if(a>0)a=Math.min(a,.12);}}
  const dead=engDead(r);
  if(dead&&a*r.v>=0){if(a&&Math.abs(r.v)<.5&&performance.now()-deadSaidAt>5000)deadSay(r);a=0;r.v*=Math.exp(-1.2*dt);}   // braking still works, the throttle does not
  const st=-Math.max(-1,Math.min(1,s));r.st=st;
  hbT=Math.max(0,hbT-dt);const hb=(keys.Space||hbT>0)&&r.kind!=='bike'&&!S.water&&Math.abs(r.v)>1.5;                 // handbrake: the back end lets go, so it turns much tighter while it scrubs off speed
  if(hb){skidT-=dt;if(skidT<=0){skidT=.16;noise(.18,1900+Math.random()*500,3,.1);}if(!toldHb){toldHb=true;say('手煞車！後輪抓不住地面，車尾會甩出去，所以轉彎變得很急，速度也掉得很快。掉頭的時候很好用。');}}
  const slick=S.water?0:Math.min(1,wet)*.35;   // a wet road: the tyres grip less, so braking takes longer (up to about a third further when it is soaked)
  if(slick>.15&&a*r.v<0&&Math.abs(r.v)>6){stats.wetBrake=(stats.wetBrake||0)+1;if(!toldWet){toldWet=true;say('🌧️ 路面濕濕滑滑的，煞車要比平常多一點距離才停得下來，開慢一點喔！');}}
  r.v+=a*(a*r.v<0?14*(1-slick):a>0?S.acc:S.rev*.9)*dt;r.v*=Math.exp(-(S.water?.25:hb?1.5:.5)*dt);const bl=r.kind==='bike'&&onBikeLane(r.x,r.z);if(bl&&!toldLane){toldLane=true;say('你騎進綠色的腳踏車道了！在這裡騎可以快一點，也比較不會擋到汽車。');}r.v=Math.max(-S.rev,Math.min(S.max*(bl?1.15:1),r.v));let pull=0;if(tire.flat&&r===rides[0]){r.v=Math.max(-2,Math.min(4.5,r.v));pull=.1*dt*Math.min(1,Math.abs(r.v)/3)*Math.sign(r.v);}   // a flat: slow, and it pulls to the left (part of the move, so it cannot swing you into a post)

  if(Math.abs(a)<.05&&Math.abs(r.v)<.2)r.v=0;
  const slip=slick*Math.min(1,Math.max(0,(Math.abs(r.v)-7)/7));   // fast on a wet road the front tyres push wide: the faster you go, the less it turns (nothing below about 25 km/h)
  if(slip>.15&&Math.abs(st)>.5){stats.wetSlip=(stats.wetSlip||0)+1;if(!toldSlip){toldSlip=true;say('🌧️ 濕濕的路上開太快，轉彎會滑出去、轉不太過來。轉彎前先放慢！');}}
  const nh=r.h+pull+st*Math.max(-1,Math.min(1,r.v/4))*S.turn*(1-(S.dull||0)*Math.min(1,Math.abs(r.v)/S.max))*(hb?1.9:1)*(1-slip)*dt,nx=r.x+Math.cos(nh)*r.v*dt,nz=r.z-Math.sin(nh)*r.v*dt;
  let hit=r.v?rideHit(r,nx,nz,nh):false;if(!hit&&S.water&&rampSide(r,nx,nz,nh))hit=true;r.bumped-=dt;   // the jump ramp is solid from the sides and the back: you can only run up it from the west
  if(!hit){r.x=nx;r.z=nz;r.h=nh;}
  if(!S.water&&r.kind!=='bike')boxedIn(r,dt,a);
  driftStep(dt,r,hb&&Math.abs(st)>.3&&Math.abs(r.v)>5&&!hit&&r.g.position.y<.05,hit,st);
  const hardStop=!hb&&!S.water&&a*r.v<0&&Math.abs(r.v)>6;if(hardStop){skidT-=dt;if(skidT<=0){skidT=.16;noise(.18,1600+Math.random()*400,3,.09);}}   // the tyres squeal
  if(r===rides[0]&&!hit)safeAdd(Math.abs(r.v)*dt);
  if(!S.water){const car=r.kind==='car';skidMark(r,!hit&&(hb||hardStop)&&r.g.position.y<.05,r.x,r.z,r.h,-S.len*.55,car||r.kind==='bus'?[.72,-.72]:[0],car?.24:.14);}   // a hard stop or the handbrake leaves black rubber on the road
  if(hit){if(hit!==true){notify(hit,'car',r);stepAside(hit,r,dt);r.v=0;}                            // a person: stop dead, they will tell you what they think, and get out of the way
    else{if(Math.abs(r.v)>2.5&&r.bumped<=0){r.bumped=1;sfxBump();if(r.kind==='moto')motoBump(Math.abs(r.v));if(r.kind==='car')beltBump(Math.abs(r.v));if(r===rides[0])safeBreak('撞到東西了');const other=hitCar&&crashWith(hitCar,Math.abs(r.v))||!hitCar&&hitParked&&dentParked(hitParked,Math.abs(r.v)),hard=r.kind==='car'&&Math.abs(r.v)>5;if(hard)main7Knock(r);if(hard&&r===rides[0]&&!tire.flat&&Math.random()<.35)tireFlat();if(hard&&r.shop){sportCrash(Math.abs(r.v),!!other,r);}else if(hard){const d0=carDmg;carDmg=Math.min(1,carDmg+(Math.abs(r.v)-4)/40);applyTune();if(other){}else if(d0<.6&&carDmg>=.6)say('車子撞得太嚴重，引擎蓋開始冒煙了！車子會越來越跑不動。把它開到修車廠找阿坤修。');else say('碰！撞得很大力，車子凹了（車況 '+Math.round((1-carDmg)*100)+'%）。撞得越快，壞得越多。可以開到修車廠找阿坤修。');}
      else if(r.kind==='moto'&&Math.abs(r.v)>5){motoCrash(Math.abs(r.v),!!other,r);main6Knock(r,!!other);}
      else if(!other)say('碰！'+S.name+'撞到東西，東西也用一樣大的力把'+S.name+'推回來，所以彈了一下。');}r.v*=-.2;}}
  pos.x=r.x;pos.z=r.z;revStep(r,dt);
  if(!dead&&engDead(r))deadSay(r);                                      // the hit that just finished it off
  if(S.tank)schoolZoneStep(r,dt);
  if(r===rides[0]&&S.tank&&safeM>0&&!(quest&&quest.type==='race')&&onAnyRoad(r.x,r.z)){spdT=Math.abs(r.v)>11.9?spdT+dt:0;   // speeding on the town's roads (over about 43 km/h for 2 seconds) ends a safe-driving run
    if(spdT>2){spdT=0;safeBreak('開太快，超過限速 40 km/h');}}else spdT=0;
  if(S.tank&&Math.abs(r.v)>11.4&&performance.now()/1000-fastAt>25&&!(quest&&quest.type==='race')&&!main4On()){const g=people.find(n=>n.guard);   // over 40 km/h right past the patrolman
    if(g&&!g.hidden&&Math.hypot(g.pos.x-r.x,g.pos.z-r.z)<13){fastAt=performance.now()/1000;stats.fast=(stats.fast||0)+1;addRep(-1);say('你在巡邏員旁邊開到 '+Math.round(Math.abs(r.v)*3.6)+' km/h！街上限速 40。'+'★'.repeat(heat));}}
  if(S.tank&&onRoad(r.z)&&Math.abs(r.v)>3&&!(quest&&quest.type==='race')&&Math.abs(r.x)<46){const mid=(WORLD.street.z0+WORLD.street.z1)/2,fwd=Math.cos(r.h)*Math.sign(r.v),bad=(r.z>mid+.6&&fwd<-.6)||(r.z<mid-.6&&fwd>.6);   // on the wrong side of the main street, against the traffic
    wrongT=bad?wrongT+dt:0;if(wrongT>2.5&&performance.now()/1000-wrongAt>25){wrongAt=performance.now()/1000;wrongT=0;const g=people.find(n=>n.guard);
      if(g&&!g.hidden&&Math.hypot(g.pos.x-r.x,g.pos.z-r.z)<28){stats.wrong=(stats.wrong||0)+1;addRep(-1);say('你逆向行駛，被巡邏員看到了！在夕陽街要靠右邊開。'+'★'.repeat(heat));}else say('你開到對向車道了！在夕陽街要靠右邊開（往東走南邊那一線，往西走北邊那一線）。',true);}}
  const ranRed=sigCars==='r'&&onRoad(r.z)&&r.x>ZEBRA[0]&&r.x<ZEBRA[1]||LJ[0].a==='r'&&onRoad(r.z)&&Math.abs(r.x-LP.zebraMain)<1.6||LJ[1].a==='r'&&r.x>JX0&&r.x<JX1&&Math.abs(r.z-LP.zebraSide)<1.6;
  if(ranRed&&Math.abs(r.v)>2&&performance.now()/1000-redAt>20){redAt=performance.now()/1000;if(r===rides[0])safeBreak('闖紅燈');   // driving through on red
    const g=people.find(n=>n.guard);if(g&&!g.hidden&&Math.hypot(g.pos.x-r.x,g.pos.z-r.z)<32){addRep(-1);say('你闖紅燈，被巡邏員看到了！'+'★'.repeat(heat));}else say('你闖紅燈了。這次巡邏員沒看到。');}
  r.g.position.set(r.x,0,r.z);r.g.rotation.y=r.h;spinWheels(r,r.v,dt,st);
  if(S.water){const tt=performance.now()/1000;r.g.position.y=-.03+Math.sin(tt*1.7)*.04;r.g.rotation.z=Math.sin(tt*1.3)*.03+Math.min(.12,r.v*.012);}else carBob(r,dt);   // bobs on the waves, nose up when fast
  if(r.g.userData.lamp){const k=Math.max(0,Math.min(1,(dark-.2)/.4));r.g.userData.lamp.color.setRGB(.2+k*6,.2+k*5.4,.2+k*4);}
  if(r.kind!=='car'&&r.kind!=='bus')r.g.rotation.x+=(-st*Math.min(1,Math.abs(r.v)/S.max)*.38*Math.sign(r.v||1)-r.g.rotation.x)*(1-Math.exp(-dt*6));   // lean into the turn
  if(S.water)rampStep(r,dt);
  // the camera follows behind and above
  const fx=Math.cos(r.h),fz=-Math.sin(r.h);
  if(cabin&&r.rig){const car=r.kind==='car',Q=r.rigQ,ex=car?(r.seatX||0)+.2:Q.x+Math.sin(Q.sx)*.59+(r.kind==='boat'?.17:r.kind==='bike'?.13:.06),ey=car?r.rig.root.position.y+.74:Q.y+Math.cos(Q.sx)*.59+.1,ez=car?-.36:0;hand.visible=false;r.g.updateMatrixWorld(true);      // sitting in the driver's seat, looking down the bonnet (and a little into each bend)
    cabLook+=(-st*Math.min(1,Math.abs(r.v)/3)-cabLook)*(1-Math.exp(-dt*5));camera.position.copy(r.g.localToWorld(camGoal.set(ex,ey,ez)));if(performance.now()-cab.at>1600){const k=Math.exp(-dt*3.5);cab.yaw*=k;cab.pitch*=k;}const a=cab.yaw-cabLook*.36,pt=(car?-.19:r.kind==='boat'?-.14:r.kind==='bike'?-.8:-.5)+cab.pitch,cp=Math.cos(pt);
    camera.lookAt(r.g.localToWorld(camGoal.set(ex+cp*Math.cos(a)*6,ey+Math.sin(pt)*6,ez-cp*Math.sin(a)*6)));}
  else{const cb=chaseBack(r,fx,fz,S.back),ck=1-cb/S.back;camGoal.set(r.x-fx*cb,S.up+ck*1.9,r.z-fz*cb);camera.position.lerp(camGoal,1-Math.exp(-dt*5));
  const la=2.5-ck*1.6;camera.lookAt(r.x+fx*la,1.1+(r.air?r.air.y*.7:0),r.z+fz*la);}
  yaw=Math.atan2(-fx,-fz);
}
// --- fishing: stand at the water's edge, cast, wait for a bite, then pull in time ---
let fish=null,fishBag=0,fishCount=0;const fishGot={};
// what bites depends on where you fish and whether it is night: [name, price, how common, places, night-only? (true/false/either)]
const FISH=[['一隻舊鞋子',0,10,['shore','pier']],['一條小魚',8,40,['shore','pier','deep','isle']],['一條鯛魚',15,26,['shore','pier','deep']],['一條大魚',30,12,['pier','deep','isle']],
  ['一隻章魚',35,10,['pier']],['一條超大的鮪魚',60,10,['deep']],['一條旗魚',90,4,['deep'],false],['一隻龍蝦',70,12,['isle']],['一隻會發光的烏賊',55,16,['pier','deep','isle'],true],['一隻螃蟹',20,14,['shore','isle'],true]];
const FISH_HINT={'一隻舊鞋子':'岸邊或碼頭','一條小魚':'到處都有','一條鯛魚':'岸邊、碼頭、海上','一條大魚':'碼頭外面、海上、燈塔島','一隻章魚':'只有碼頭','一條超大的鮪魚':'開船到很遠的海上','一條旗魚':'很遠的海上，白天，很少見','一隻龍蝦':'燈塔島旁邊','一隻會發光的烏賊':'晚上，碼頭或海上','一隻螃蟹':'晚上，岸邊或燈塔島'};
const bobber=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),new THREE.MeshBasicMaterial({color:0xff5533}));bobber.visible=false;scene.add(bobber);
const onBoat=()=>!!ride&&!!ride.S.water&&Math.abs(ride.v)<.8;
const atShore=()=>onBoat()||!ride&&!seat&&(onIsle(pos.x,pos.z,-1)&&!onIsle(pos.x,pos.z,3)||onPier(pos.x,pos.z)&&pos.z<WORLD.shore-1||pos.z<WORLD.shore+2.2&&pos.z>WORLD.shore-3&&inTown(pos.x,pos.z,0));
function fishing(){
  if(!fish&&onBoat()){const r=ride;fish={x:r.x+Math.sin(r.h)*3.2,z:r.z+Math.cos(r.h)*3.2,t:0,at:rnd(3,8)*(bag.rod?.5:1),bite:false,px:pos.x,pz:pos.z,deep:r.z<WORLD.shore-25};
    say('你從船上把釣線甩出去了。'+(fish.deep?'這裡離岸邊很遠，水很深，比較容易釣到大魚。':'')+'船一開走就會收線。');noise(.2,1200,.8,.15);actKey='';return;}
  if(!fish&&onIsle(pos.x,pos.z,-1)){const I=WORLD.isle,d=Math.hypot(pos.x-I.x,pos.z-I.z)||1,k=(I.r+4)/d;fish={x:I.x+(pos.x-I.x)*k,z:I.z+(pos.z-I.z)*k,t:0,at:rnd(3,9)*(bag.rod?.5:1),bite:false,px:pos.x,pz:pos.z,deep:true};say('你從島邊把釣線甩出去了。');noise(.2,1200,.8,.15);actKey='';return;}
  if(!fish){if(!atShore())return;camera.getWorldDirection(camDir);const fx=camDir.x,fz=Math.min(-.3,camDir.z),L=Math.hypot(fx,fz);
    fish={x:pos.x+fx/L*4.5,z:Math.min(WORLD.shore-1.5,pos.z+fz/L*4.5),t:0,at:rnd(4,11)*(bag.rod?.5:1),bite:false,px:pos.x,pz:pos.z,deep:pos.z<WORLD.shore-8};if(onPier(pos.x,pos.z)){const P=WORLD.pier;fish.x=pos.x+(fx<0?-1:1)*(Math.abs(fx)>.5?3.6:0);fish.z=Math.abs(fx)>.5?pos.z:pos.z-3.6;if(fish.x>P.x0-1&&fish.x<P.x1+1&&fish.z>P.z0-1)fish.z=P.z0-2.5;}say('你把釣線甩出去了。等浮標沉下去，再按「拉！」。走開就會收線。');noise(.2,1200,.8,.15);return;}
  if(fish.bite){const where=Math.hypot(fish.x-WORLD.isle.x,fish.z-WORLD.isle.z)<WORLD.isle.r+9?'isle':fish.deep&&ride?'deep':fish.deep?'pier':'shore',night=dark>.6;
    const pool=FISH.filter(F=>F[3].includes(where)&&(F[4]==null||F[4]===night));let tot=0;for(const F of pool)tot+=F[2];let r=Math.random()*tot,F=pool[0];for(const q of pool){r-=q[2];if(r<=0){F=q;break;}}
    const isNew=!fishGot[F[0]];fishGot[F[0]]=(fishGot[F[0]]||0)+1;fishBag+=F[1];fishCount++;fish=null;sfxCoin();const n=Object.keys(fishGot).length;
    if(isNew&&n===FISH.length){cash+=200;say('釣到'+F[0]+'了！圖鑑全部收集完成（'+n+'/'+FISH.length+'）！大獎 $200！');}
    else say('釣到'+F[0]+'了！'+(isNew?'【新的！圖鑑 '+n+'/'+FISH.length+'】':'')+(F[1]?'值 $'+F[1]+'，拿去夕陽商店可以賣掉（魚簍共值 $'+fishBag+'）。':'沒人要買這個。')+derbyCatch(F));}
  else{fish=null;say('太早拉了，魚還沒咬。');}
  actKey='';}
function fishStep(dt,t){
  bobber.visible=!!fish;if(!fish)return;
  if(Math.hypot(pos.x-fish.px,pos.z-fish.pz)>1.2||(ride&&!ride.S.water)){fish=null;actKey='';say('你收線了。');return;}
  fish.t+=dt;const was=fish.bite;fish.bite=fish.t>fish.at&&fish.t<fish.at+1.7;
  if(fish.bite&&!was){actKey='';noise(.25,700,.7,.3);say('有魚咬了！快按「拉！」');}
  if(was&&!fish.bite){actKey='';fish.at=fish.t+rnd(4,10)*(bag.rod?.5:1);say('魚跑掉了。再等一下。');}
  bobber.position.set(fish.x,fish.bite?-.06:.04+Math.sin(t*3)*.02,fish.z);}
// --- the kite: it only flies when there is enough wind, and it sits downwind of you, higher the harder it blows ---
const kite=new THREE.Group();kite.visible=false;scene.add(kite);
{const sh=new THREE.Shape();sh.moveTo(0,.6);sh.lineTo(.4,0);sh.lineTo(0,-.75);sh.lineTo(-.4,0);sh.closePath();
  const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:0xff5a4a,side:THREE.DoubleSide}));kite.add(m);
  const t=new THREE.Mesh(new THREE.PlaneGeometry(.06,1.3),new THREE.MeshBasicMaterial({color:0xffd23d,side:THREE.DoubleSide}));t.position.y=-1.35;kite.add(t);kite.userData.tail=t;}
const kiteLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xdddddd,transparent:true,opacity:.6}));kiteLine.frustumCulled=false;kiteLine.visible=false;scene.add(kiteLine);
// two more kites for neighbours who come down to the beach on a windy day
const npcKites=[0x3aa0e0,0xffc93d].map(col=>{const g=new THREE.Group();g.visible=false;scene.add(g);const sh=new THREE.Shape();sh.moveTo(0,.6);sh.lineTo(.4,0);sh.lineTo(0,-.75);sh.lineTo(-.4,0);sh.closePath();
  g.add(new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide})));
  const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xdddddd,transparent:true,opacity:.6}));ln.frustumCulled=false;ln.visible=false;scene.add(ln);return{g,ln,h:0};});
function npcKiteStep(dt,t){const fl=people.filter(n=>!n.hidden&&n.goal&&n.goal.id==='kite'&&n.phase==='at');
  npcKites.forEach((K,i)=>{const n=fl[i],want=n&&windS>=2.6?Math.min(13,2.5+windS*1.3):0;K.h+=(want-K.h)*(1-Math.exp(-dt*.9));const on=!!n&&K.h>.4&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<90;K.g.visible=K.ln.visible=on;if(!on){if(!n)K.h=0;return;}
    const dx=windX/(windS||1),dz=windZ/(windS||1),out=K.h*.9,x=n.pos.x+dx*out+Math.sin(t*1.1+i*2)*.6,y=1.4+K.h+Math.sin(t*1.7+i)*.4,z=n.pos.z+dz*out+Math.cos(t*1.1+i*2)*.6;
    K.g.position.set(x,y,z);K.g.lookAt(camera.position);K.g.rotation.z+=Math.sin(t*2+i)*.25;const A=K.ln.geometry.attributes.position;A.setXYZ(0,n.pos.x,1.25,n.pos.z);A.setXYZ(1,x,y,z);A.needsUpdate=true;});}
let kiteH=0,kiteTold=0,kiteTime=0;const kP=new THREE.Vector3();
function kiteStep(dt,t){const fly=use.kite&&!ride&&!onBus&&!myRoom()&&waterDepth()<.5;
  if(use.kite&&!fly&&(ride||onBus||myRoom())){use.kite=false;actKey='';}
  const want=fly&&windS>=2.6?Math.min(16,3+windS*1.5):0;kiteH+=(want-kiteH)*(1-Math.exp(-dt*.9));kite.visible=kiteLine.visible=fly&&kiteH>.4;if(!kite.visible)return;
  const dx=windX/(windS||1),dz=windZ/(windS||1),out=kiteH*.9+Math.sin(t*.7)*.6;kP.set(pos.x+dx*out+Math.sin(t*1.3)*.5*dz,1.4+kiteH+Math.sin(t*1.9)*.35,pos.z+dz*out-Math.sin(t*1.3)*.5*dx);
  kite.position.copy(kP);kite.lookAt(camera.position);kite.rotation.z+=Math.sin(t*2.3)*.25;kite.userData.tail.rotation.z=Math.sin(t*5)*.4;
  const A=kiteLine.geometry.attributes.position;A.setXYZ(0,pos.x,1.2,pos.z);A.setXYZ(1,kP.x,kP.y,kP.z);A.needsUpdate=true;
  kiteTime+=dt;kiteTold-=dt;if(kiteTold<=0&&kiteH>5){kiteTold=14;const n=people.find(m=>!m.hidden&&!m.react&&!m.lie&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<14);
    if(n){react(n,n.o.playful>.5?'哇，風箏飛好高！':'今天風大，很適合放風箏。',2.2,n.o.playful>.5?'wave':null);n.mood=Math.min(1,n.mood+.04);}}}
// --- things you can do with your body: wave at people, or dance (some of them join in) ---
let emote='',emoteT=0,danceTick=0;
const nearFolk=r=>people.filter(n=>!n.hidden&&!n.lie&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<r);
// --- a friend who spots you from far down the street waves without stopping; wave back (X) within a few seconds and it makes their day ---
let farWave=null,farWaveAt=0;
// the big outdoor buildings (the flats, the school) are welded into the street mesh, so test them as flat rectangles on the ground: does the line from a to b cross one?
const BIG_BLOCKS=WORLD.outdoor.filter(o=>o.type==='apartment'||o.type==='school'||o.type==='clinic').map(o=>[o.x-o.w/2,o.x+o.w/2,o.z-o.d/2,o.z+o.d/2]);
function bigBlocked(ax,az,bx,bz){const dx=bx-ax,dz=bz-az;for(const r of BIG_BLOCKS){if(ax>=r[0]&&ax<=r[1]&&az>=r[2]&&az<=r[3]||bx>=r[0]&&bx<=r[1]&&bz>=r[2]&&bz<=r[3])continue;let t0=0,t1=1,ok=true;   // one end up on its roof: it is not in the way
    for(const[p,d,lo,hi]of[[ax,dx,r[0],r[1]],[az,dz,r[2],r[3]]]){if(Math.abs(d)<1e-9){if(p<lo||p>hi){ok=false;break;}continue;}let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1){ok=false;break;}}
    if(ok)return true;}return false;}
const fwA=new THREE.Vector3(),fwD=new THREE.Vector3();
function farSee(n){if(bigBlocked(n.pos.x,n.pos.z,pos.x,pos.z))return false;fwA.set(n.pos.x,1.5,n.pos.z);fwD.set(pos.x-n.pos.x,0,pos.z-n.pos.z);const L=fwD.length();if(L<.01)return true;shotRay.set(fwA,fwD.divideScalar(L));shotRay.near=0;shotRay.far=L;
  const hit=shotRay.intersectObjects(shotBlock,true).some(h=>h.object.visible&&h.object.material&&!h.object.material.transparent);shotRay.far=Infinity;return !hit;}   // a house in between: they cannot see you
function farWaveStep(){const now=performance.now()/1000;if(farWave&&now>farWave.until)farWave=null;
  if(farWave||now<farWaveAt||onBus||aloft||ferris.on||roomAt(pos.x,pos.z))return;farWaveAt=now+1;
  const C=people.filter(n=>n.like>=2&&!n.hidden&&!n.lie&&!n.react&&!n.sit&&n!==buddy&&!(n.waveT>0)&&(!n.farWaveAt||now-n.farWaveAt>240)&&!roomAt(n.pos.x,n.pos.z)&&n.pos.y<1.5&&(d=>d>12&&d<35)(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)));
  if(!C.length||Math.random()<.85)return;const n=C[Math.floor(Math.random()*C.length)];if(!farSee(n))return;n.farWaveAt=now;n.waveT=2.5;farWave={n,until:now+7};farWaveAt=now+30;stats.farWave=(stats.farWave||0)+1;
  say('👋 '+n.o.name+'在遠遠的地方看到你，跟你揮揮手。（'+(ride&&ride.kind!=='boat'&&(ride.kind==='bike'||clock>=6&&clock<22)?'按 X 揮手，或按 H '+(ride.kind==='bike'?'按車鈴':'按喇叭')+'打招呼':'按 X 也跟對方揮手')+'）');}
function wave(){const now=performance.now()/1000;let k=0;
  if(farWave&&now<farWave.until&&!onBus){const n=farWave.n;farWave=null;if(!n.hidden&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<45){n.like=Math.min(5,n.like+.1);n.mood=Math.min(1,n.mood+.05);n.waveT=1.5;waves++;stats.waveBack=(stats.waveBack||0)+1;
    if(!ride&&!seat){emote='wave';emoteT=1.8;}   // from the car window or a seat it is just a hand: no standing wave
    say(ride?(ride.kind==='car'?'👋 你從車窗伸手跟'+n.o.name+'揮一揮，對方笑得好開心（好感 +0.1）。':ride.kind==='boat'?'👋 你在船上跟'+n.o.name+'揮揮手，對方笑得好開心（好感 +0.1）。':'👋 你騎著車，一手跟'+n.o.name+'揮一揮，對方笑得好開心（好感 +0.1）。'):'👋 你也跟'+n.o.name+'揮揮手，對方笑得好開心（好感 +0.1）。');return;}}
  if(ride||onBus||seat)return;emote='wave';emoteT=1.8;const bw=balcWave();   // people up on the apartment balconies wave back too
  for(const n of nearFolk(7)){if(k>=3||(n.wavedAt&&n.wavedAt>now-25)||n.react)continue;n.wavedAt=now;waves++;notify(n,'greet');n.like=Math.min(5,n.like+.05);k++;}
  if(!k&&!bw)say(nearFolk(7).length?'你揮揮手。他們剛剛已經跟你打過招呼了。':'你揮揮手，可是附近沒有人。',true);}
// --- high five: a quick slap of hands with someone who already likes you (a heart or more) and is standing right next to you ---
let fiveAt=-99,fiveArm=-1.95;
function fivePal(){if(ride||onBus||seat||aloft||crouch||glide.on)return null;let best=null,bd=2.2;
  for(const n of people){if(n.hidden||n.lie||(n.like<1&&!fiveWants(n))||(n.react&&!n.react.talk&&!fiveWants(n)))continue;const d=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);if(d<bd){bd=d;best=n;}}return best;}
// a child who saw a high five and called "me too" waits about 15 seconds for theirs, whether or not they know you yet
const FIVE_WAIT=15,fiveWants=n=>n.fiveWantAt!==undefined&&performance.now()/1000-n.fiveWantAt<FIVE_WAIT;
function fiveStep(){const now=performance.now()/1000;for(const k of people){if(k.fiveWantAt===undefined||now-k.fiveWantAt<FIVE_WAIT)continue;k.fiveWantAt=undefined;actKey='';   // nobody came: a little let down
    if(k.hidden||k.lie)continue;k.mood=Math.max(0,k.mood-.05);stats.fiveMiss=(stats.fiveMiss||0)+1;if(!k.react)react(k,'唉，沒有擊到……',2,null);
    if(Math.hypot(k.pos.x-pos.x,k.pos.z-pos.z)<20)say('🙁 '+k.o.name+'等不到擊掌，有點失望。下次看到小孩舉著手，走過去跟對方擊掌吧。',true);}}
function highFive(){const n=fivePal(),now=performance.now()/1000;if(!n||now-fiveAt<1.5)return;fiveAt=now;emote='five';emoteT=1.1;fiveArm=n.o.kid?-1.65:-1.95;n.yaw=Math.atan2(pos.x-n.pos.x,pos.z-n.pos.z);   // they turn to face you
  if(fiveWants(n)){n.fiveWantAt=undefined;n.fiveDay=day;n.like=Math.min(5,n.like+.2);n.mood=Math.min(1,n.mood+.1);stats.highFive=(stats.highFive||0)+1;stats.fiveKid=(stats.fiveKid||0)+1;
    react(n,'耶！我也擊到了！',1.8,'five');tone(900,.04,.14,'square');tone(300,.06,.1,'triangle');say('🙌 啪！你也跟'+n.o.name+'擊掌，'+n.o.name+'高興得跳了起來（好感 +0.2）。');actKey='';return;}
  const first=n.fiveDay!==day;n.fiveDay=day;if(first){n.like=Math.min(5,n.like+.1);n.mood=Math.min(1,n.mood+.05);}stats.highFive=(stats.highFive||0)+1;
  react(n,n.o.kid?'耶！擊掌！':'來，擊掌！',1.5,'five');tone(900,.04,.14,'square');tone(300,.06,.1,'triangle');
  say(first?'🙌 啪！你跟'+n.o.name+'擊掌，兩個人都笑了（好感 +0.1）。':'🙌 啪！你又跟'+n.o.name+'擊掌了一次。');
  for(const k of people){if(k===n||!k.o.kid||k.hidden||k.lie||k.react||Math.hypot(k.pos.x-pos.x,k.pos.z-pos.z)>6)continue;react(k,'我也要擊掌！',1.2,'wave',()=>{if(fiveWants(k)&&k.goal&&!k.hidden&&!k.lie&&!k.riding&&!UMB_BUSY.includes(k.goal.id)){k.resume=k.goal;setGoal(k,'fiveCome');if(k.goal&&k.goal.id==='fiveCome')stats.fiveCome=(stats.fiveCome||0)+1;}});k.fiveWantAt=now;stats.fiveMeToo=(stats.fiveMeToo||0)+1;break;}   // a child close by wants one too
  actKey='';}
// --- crouching: you go low and slow. Animals are not afraid of someone small and quiet ---
let crouch=false,crouchK=0;let fastAt=-99,wrongT=0,wrongAt=-99;
let toldLane=false;const onBikeLane=(x,z)=>{const S=WORLD.street;return x>-110&&x<110&&(Math.abs(z-(S.z0+.55))<.75||Math.abs(z-(S.z1-.55))<.75);};
// are you (on foot) right under a low rail? Then you stay down until you are out from under it, whatever else happens
function underRail(){return!ride&&!onBus&&!seat&&!aloft&&!onRoofTop&&crawlRails.some(c=>pos.x>c[0]-PR&&pos.x<c[1]+PR&&pos.z>c[2]-PR&&pos.z<c[3]+PR);}
// walked into one standing up: say once how to get through
function crawlHint(x,z){if(crouch||stats.railTold||!crawlRails.some(c=>x>c[0]-PR&&x<c[1]+PR&&z>c[2]-PR&&z<c[3]+PR))return;stats.railTold=1;say(isTouch?'欄杆太低，走不過去：按「蹲下」就能鑽過去。':'欄杆太低，走不過去：按 C（手把按 B）蹲下就能鑽過去。');}
let wasUnder=false;
function toggleCrouch(){if(ride||onBus||seat||aloft||waterDepth()>.3||crateNo('蹲下'))return;if(crouch&&underRail()){say('頭上是欄杆，站不起來。先鑽出去。');return;}crouch=!crouch;actKey='';if(crouch){runLock=false;say('你蹲下來了，走得很慢、很安靜。小橘不會怕蹲著的人。再按 C 站起來。');}}
function crouchStep(dt){const under=underRail();if(under){if(!crouch){crouch=true;actKey='';}}else{if(wasUnder&&crouch)stats.crawls=(stats.crawls||0)+1;if(crouch&&(ride||onBus||seat||jumpY>0||waterDepth()>.3)){crouch=false;actKey='';}}wasUnder=under;
  crouchK+=((crouch||performance.now()-castleAt<900||performance.now()-landAt<380?1:0)-crouchK)*(1-Math.exp(-dt*9));}
function dance(){if(ride||onBus||seat)return;if(emote==='dance'){emote='';return;}emote='dance';emoteT=1e9;danceTick=0;say('你開始跳舞！動一下就會停。愛玩的人看到可能會跟你一起跳'+(myRoom()?'。':'；在外面跳，路過的人覺得好看還會丟零錢給你（一天最多 $60）。'));}
function emoteStep(dt){if(!emote)return;emoteT-=dt;if(emoteT<=0||ride||onBus||seat||(emote==='dance'&&Math.hypot(vel.x,vel.z)>.5)){emote='';return;}
  if(emote!=='dance')return;stam=Math.max(0,stam-.01*dt);danceTick-=dt;if(danceTick>0)return;danceTick=2.2;const now=performance.now()/1000;
  for(const n of nearFolk(5.5)){if(n.react||n.guard||(n.dancedAt&&n.dancedAt>now-18)||!n.goal||n.goal.id==='work'||n.goal.id==='sleep')continue;n.dancedAt=now;
    const liked=n.o.playful>.5&&n.mood>.4;
    if(liked){react(n,'哈哈，一起跳！',3.2,'dance');n.need.fun=Math.min(1,n.need.fun+.08);n.like=Math.min(5,n.like+.15);n.mood=Math.min(1,n.mood+.05);}
    else react(n,n.mood>.5?'你在跳舞？跳得不錯嘛。':'…在路上跳舞？',n.mood>.5?2.6:1.8,n.mood>.5?'wave':null);
    if((liked||n.mood>.5)&&!myRoom()&&!n.o.kid&&Math.random()<.55){if(tipDay!==day){tipDay=day;tipToday=0;}               // out in the street, a good dance earns a coin or two
      if(tipToday<60){const v=Math.min(60-tipToday,2+Math.floor(Math.random()*4));tipToday+=v;cash+=v;stCash=cash;stats.tips=(stats.tips||0)+v;tone(1318,.08,.12,'triangle');
        say(n.o.name+'丟了 $'+v+' 在你腳邊！（今天街頭表演賺了 $'+tipToday+(tipToday>=60?'，今天差不多了':'')+'）',true);}}}}
let tipDay=-1,tipToday=0;
// --- taking the bus: get on while it waits at a stop, ring the bell (or wait for the next stop) to get off ---
// --- headlights: after dark your car's (or motorbike's) lamps really light the road ahead. It is the same one lamp as the flashlight, moved to the front of the car,
//     so the picture costs nothing extra. L switches to full beam: nearly twice as far, but it dazzles anyone on foot in front of you ---
// the camera behind your vehicle must not end up inside a building (parked nose-out by your own front wall, it used to sit in your bedroom):
// walk back from the vehicle and stop short of the first house or big solid block; the closer it has to stay, the higher it goes, looking down over you
function chaseBack(r,fx,fz,back){if(r.S.water||r.air)return back;const N=8;
  for(let i=1;i<=N+1;i++){const d=back*i/N,x=r.x-fx*d,z=r.z-fz*d;
    if(roomAt(x,z)||colliders.some(c=>c[1]-c[0]>2&&c[3]-c[2]>2&&x>c[0]&&x<c[1]&&z>c[2]&&z<c[3]))return Math.max(.15,back*(i-2)/N);}
  return back;}
let highBeam=false,toldHead=false,toldDazzle=false;
const hasLamp=r=>!!r&&(r.kind==='car'||!!r.g.userData.lamp);
function headStep(){const r=ride,on=hasLamp(r)&&dark>.25;
  if(!on){if(torch.userData.car){torch.userData.car=false;torch.position.set(.25,-.2,0);torch.target.position.set(0,-.08,-1);torch.distance=22;torch.angle=.5;showItems();}return;}
  const fx=Math.cos(r.h),fz=-Math.sin(r.h),k=Math.min(1,(dark-.25)/.3),far=highBeam?16:8;torch.userData.car=true;
  camera.worldToLocal(torch.position.set(r.x+fx*1.5,.8,r.z+fz*1.5));camera.worldToLocal(torch.target.position.set(r.x+fx*far,highBeam?.5:0,r.z+fz*far));
  torch.distance=highBeam?46:26;torch.angle=highBeam?.42:.62;torch.intensity=(highBeam?9:5)*k;
  if(!toldHead){toldHead=true;say('🔦 天黑了，車燈自動打開，照亮前面的路。按 L 可以切換遠光燈：照得更遠，可是會讓路人睜不開眼睛。');}
  if(!highBeam)return;
  for(const n of people){if(n.hidden||n.lie||n.react||n.riding||n.dazDay===day||roomAt(n.pos.x,n.pos.z))continue;const dx=n.pos.x-r.x,dz=n.pos.z-r.z,f=dx*fx+dz*fz;if(f<2.5||f>16)continue;   // in the bright cone in front of the car
    if(Math.abs(dx*fz-dz*fx)>f*.3+.5)continue;
    n.dazDay=day;stats.dazzle=(stats.dazzle||0)+1;n.like=Math.max(-5,n.like-.1);react(n,n.o.kid?'哇，好亮！眼睛睜不開了！':'好刺眼！遠光燈關掉啦！',1.8,'startle');
    if(!toldDazzle){toldDazzle=true;say('😵 遠光燈太亮，'+n.o.name+'被照得睜不開眼睛（好感 −0.1）。前面有人的時候按 L 切回近光燈。',true);}return;}}
// the key fob: walk away from your car and lock it from up to 30 m (two beeps, the indicators blink); it unlocks itself when you get back in. At night a neighbour walking past an unlocked car tells you
let toldLock=false,lockNagDay=-1,lockNagAt=0,kidCarDay=-1,kidCarAt=0,kidPeekDay=-1,kidAsk=null;
// a child looking at your car while you stand right there asks first; you can say yes (a button) and they honk once with your blessing
function kidAskOk(){const r=rides[0],n=kidAsk;return !!(n&&r&&r.kind==='car'&&!ride&&!onBus&&!r.away&&kidCarDay!==day&&n.goal&&n.goal.id==='carPeek'&&!n.peekP&&Math.hypot(pos.x-r.x,pos.z-r.z)<8&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<4);}
function kidHonkLet(){if(!kidAskOk())return false;const r=rides[0],n=kidAsk;kidAsk=null;kidCarDay=day;actKey='';
  if(r.locked){r.locked=false;tone(1100,.05,.05,'square');}r.lockBlT=.9;sfxHonk(r.x,r.z);setTimeout(()=>sfxHonk(r.x,r.z),450);
  n.honkMem=day;n.honkMemSaid=false;stats.kidHonkOk=(stats.kidHonkOk||0)+1;stats.kidHonkOkDay=day;stats.kidHonkOkWho=n.o.name;n.like=Math.min(5,n.like+.3);n.mood=Math.min(1,n.mood+.1);endGoal(n,true);
  const pa=people.find(m=>m!==n&&!m.o.kid&&m.home===n.home&&!m.visitor&&!m.hidden&&!m.inCar&&!m.lie&&!m.react&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<25);   // their grown-up saw you said yes, and is grateful
  if(pa){stats.kidThx=(stats.kidThx||0)+1;pa.like=Math.min(5,pa.like+.15);setTimeout(()=>{if(pa.react)return;react(pa,'謝謝你讓'+n.o.name+'按喇叭！孩子一直很想試試看，今天開心死了。',3,'wave');say('😊 '+pa.o.name+'走過來跟你道謝：「謝謝你讓'+n.o.name+'按喇叭！孩子一直很想試試看，今天開心死了。」');},2600);}
  react(n,'叭——叭！哇，好大聲！謝謝你讓我按～',2.4,'wave');say('📯 你讓'+n.o.name+'按了兩下喇叭。對方開心得跳起來，跟你說謝謝。');saveGame();return true;}
ACT.carPeek={type:'carPeek',ap:[0,0],yaw:0,pose:'idle',label:'在看你的車 🚗',owner:-2710,room:null,house:null};ACT.carPeek2={type:'carPeek',ap:[0,0],yaw:0,pose:'idle',label:'在看鄰居的車 🚗',owner:-2711,room:null,house:null};
// by day a child playing near your parked car may walk over to have a look; once there, the door check in lockStep happens
function kidPeekSpot(r,n){let best=null,bd=1e9;for(const[a,b]of[[0,1.9],[0,-1.9],[2.9,0],[-2.9,0]]){const c=Math.cos(r.h||0),s=Math.sin(r.h||0),x=r.x+a*c+b*s,z=r.z-a*s+b*c;
    if(blocked(x,z)||roomAt(x,z))continue;const d=Math.hypot(x-n.pos.x,z-n.pos.z);if(d<bd){bd=d;best=[x,z];}}return best;}
// the same curiosity about a neighbour's car: if its owner is standing by it, they let the child try the horn (you see it when you are within 30 m)
let npcPeek=null,npcPeekDay=-1,npcPeekAt=0;
// a child you let honk your horn remembers: the next day (or later) they wave the first time they pass close to you
function honkMemStep(){if(ride||onBus)return;for(const n of people){if(n.honkMem==null||n.honkMemSaid||n.honkMem>=day||n.hidden||n.inCar||n.lie||n.react||n.riding||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>6||!!roomAt(n.pos.x,n.pos.z)!==!!roomAt(pos.x,pos.z))continue;
    n.honkMemSaid=true;stats.kidRemember=(stats.kidRemember||0)+1;n.like=Math.min(5,n.like+.1);n.yaw=Math.atan2(pos.x-n.pos.x,pos.z-n.pos.z);
    react(n,'啊！是你！上次謝謝你讓我按喇叭～我跟大家說了好多次！',2.6,'wave');say('👋 '+n.o.name+'認出你，開心地揮手：「上次謝謝你讓我按喇叭～我跟大家說了好多次！」');
    const pa=people.find(m=>m!==n&&!m.o.kid&&m.home===n.home&&!m.visitor&&!m.hidden&&!m.inCar&&!m.lie&&!m.react&&Math.hypot(m.pos.x-n.pos.x,m.pos.z-n.pos.z)<10);   // their grown-up, standing nearby, chimes in
    if(pa){stats.kidRememberPa=(stats.kidRememberPa||0)+1;pa.like=Math.min(5,pa.like+.05);setTimeout(()=>{if(pa.react)return;react(pa,'真的！'+n.o.name+'到現在還一直在說那兩聲「叭叭」呢。',2.6,'wave');say('😊 '+pa.o.name+'笑著說：「真的！'+n.o.name+'到現在還一直在說那兩聲「叭叭」呢。」');},2400);}
    return;}}
// the morning after you woke someone up with a night-time horn: when you walk past them (6:30 to 13:00) they grumble about it once,
// and for 12 s you can say sorry (a button), which makes up for the bit of liking the horn cost
let wokeSorry=null;
function wokeMemStep(){if(ride||onBus||clock<6.5||clock>=13)return;for(const n of people){if(n.wokeDay!==day||n.wokeSaid||n.hidden||n.inCar||n.lie||n.react||n.riding||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>6||!!roomAt(n.pos.x,n.pos.z)!==!!roomAt(pos.x,pos.z))continue;
    n.wokeSaid=true;stats.hornWokeMorn=(stats.hornWokeMorn||0)+1;n.yaw=Math.atan2(pos.x-n.pos.x,pos.z-n.pos.z);
    const t=n.o.kid?'昨天半夜是你按喇叭嗎？我被吵醒以後好久都睡不著，今天好睏喔……':'昨天半夜按喇叭的是你吧？我後來翻來覆去，快天亮才又睡著。';
    react(n,t,3,'glare');say('😪 '+n.o.name+'揉著眼睛走過來：「'+t+'」（可以按「跟對方道歉」）');wokeSorry={n,until:performance.now()/1000+12};actKey='';return;}}
let dogSorry=null;                                                           // after a dog's owner tells you off for scaring him in your car, you can apologise
function dogSorryOk(){const s=dogSorry;return !!(s&&performance.now()/1000<s.until&&!ride&&!onBus&&!s.n.hidden&&Math.hypot(s.n.pos.x-pos.x,s.n.pos.z-pos.z)<6);}
function dogSorryDo(){if(!dogSorryOk())return false;const {n,d}=dogSorry;dogSorry=null;actKey='';n.like=Math.min(5,n.like+.2);stats.dogSorry=(stats.dogSorry||0)+1;
  const near=d&&!d.inCar&&!d.lost&&Math.hypot(d.x-pos.x,d.z-pos.z)<8;
  if(near){d.scare=0;d.carNo=0;d.happy=3;d.mood='不怕了，搖尾巴';bark(d);stats.dogSorryWag=(stats.dogSorryWag||0)+1;}
  react(n,near?'沒關係啦，你看，'+d.name+'已經在對你搖尾巴了。牠原諒你了！':'好啦，知道你不是故意的。下次小心一點就好。',3,near?'wave':undefined);
  say('🙇 你跟'+n.o.name+'說：「對不起，我剛剛開車不小心，嚇到'+(d?d.name:'小狗')+'了。」'+(near?' 🐕 '+d.name+'走過來聞聞你的手，尾巴又搖起來了——牠不怕坐你的車了。':''));return true;}
function sorryOk(){const s=wokeSorry;return !!(s&&performance.now()/1000<s.until&&!ride&&!onBus&&!s.n.hidden&&Math.hypot(s.n.pos.x-pos.x,s.n.pos.z-pos.z)<8);}
function sorrySay(){if(!sorryOk())return false;const n=wokeSorry.n;wokeSorry=null;actKey='';n.like=Math.min(5,n.like+.15);n.mood=Math.min(1,n.mood+.05);stats.hornSorry=(stats.hornSorry||0)+1;
  const t=n.o.kid?'好啦，原諒你。下次晚上不要按喇叭喔！':'嗯……知道就好。晚上要打招呼，揮揮手就好啦。';n.yaw=Math.atan2(pos.x-n.pos.x,pos.z-n.pos.z);react(n,t,2.6,'wave');
  say('🙇 你跟'+n.o.name+'說對不起。'+n.o.name+'：「'+t+'」（好感 +0.15）');return true;}
// say sorry and hand over a drink as well (if you have one): it wakes the sleepy neighbour up a little and counts for more
function sorryDrink(){if(!sorryOk()||!drinks)return false;const n=wokeSorry.n;wokeSorry=null;drinks--;actKey='';n.like=Math.min(5,n.like+.5);n.mood=Math.min(1,n.mood+.2);n.need.energy=Math.min(1,n.need.energy+.15);
  stats.hornSorry=(stats.hornSorry||0)+1;stats.hornSorryDrink=(stats.hornSorryDrink||0)+1;const t=n.o.kid?'哇，飲料！好啦好啦，原諒你了～':'喔？還請我喝飲料……好啦，剛好提提神。下次晚上安靜一點就好。';
  n.yaw=Math.atan2(pos.x-n.pos.x,pos.z-n.pos.z);react(n,t,2.6,'wave');say('🥤 你跟'+n.o.name+'說對不起，還遞了一罐飲料。'+n.o.name+'：「'+t+'」（好感 +0.5）');return true;}
function npcPeekStep(){const now=performance.now();if(now-npcPeekAt<1000)return;npcPeekAt=now;honkMemStep();wokeMemStep();
  if(npcPeek){const{n,P,o}=npcPeek,g=P.c.g.position;
    if(!n.goal||n.goal.id!=='carPeek'||P.away||P.back!=null||o.hidden||o.inCar||o.lie){if(n.goal&&n.goal.id==='carPeek')endGoal(n,false);n.peekP=null;npcPeek=null;return;}
    if(Math.hypot(n.pos.x-g.x,n.pos.z-g.z)<3.5){npcPeek=null;n.peekP=null;stats.npcKidHonk=(stats.npcKidHonk||0)+1;stats.npcKidHonkWho=n.o.name;stats.npcKidHonkOwner=o.o.name;stats.npcKidHonkDay=day;endGoal(n,true);
      react(o,'想按按看嗎？輕輕按一下就好～',2.2,'wave');
      setTimeout(()=>{sfxHonk(g.x,g.z);setTimeout(()=>sfxHonk(g.x,g.z),450);P.lockT=.9;if(!n.react)react(n,'叭叭！哇～好大聲！謝謝你！',2.4,'wave');
        if(Math.hypot(g.x-pos.x,g.z-pos.z)<30)say('📯 '+o.o.name+'讓好奇的'+n.o.name+'按了兩下自己車子的喇叭，'+n.o.name+'笑得好開心。');},1200);}
    return;}
  if(npcPeekDay===day||clock<9||clock>=19||rainOn)return;
  for(const P of parked){if(P.away||P.back!=null)continue;const o=P.owner;if(!o||o.o.kid||o.hidden||o.inCar||o.lie||o.react||o.visitor)continue;const g=P.c.g.position;
    if(Math.hypot(g.x-pos.x,g.z-pos.z)>30||Math.hypot(o.pos.x-g.x,o.pos.z-g.z)>10)continue;const car={x:g.x,z:g.z,h:P.c.g.rotation.y};
    for(const n of people){if(!n.o.kid||n.hidden||n.inCar||n.lie||n.react||n.sick||n.riding||!n.goal||UMB_BUSY.includes(n.goal.id)||roomAt(n.pos.x,n.pos.z))continue;
      const d=Math.hypot(n.pos.x-g.x,n.pos.z-g.z);if(d<4||d>20)continue;const sp=kidPeekSpot(car,n);if(!sp)continue;
      if(!n.resume)n.resume=n.goal;setGoal(n,'carPeek');const A=ACT[n.want];if(!A||A.type!=='carPeek')return;
      npcPeekDay=day;A.ap=sp;A.yaw=Math.atan2(g.x-sp[0],g.z-sp[1]);n.peekP=P;npcPeek={n,P,o};stats.npcKidPeek=(stats.npcKidPeek||0)+1;speak(n,'哇，'+o.o.name+'的車！我可以去看看嗎？');return;}}}
function kidPeekStart(r){for(const n of people){if(!n.o.kid||n.hidden||n.inCar||n.lie||n.react||n.sick||n.riding||!n.goal||UMB_BUSY.includes(n.goal.id)||roomAt(n.pos.x,n.pos.z))continue;
    const d=Math.hypot(n.pos.x-r.x,n.pos.z-r.z);if(d<4||d>20)continue;const sp=kidPeekSpot(r,n);if(!sp)continue;
    kidPeekDay=day;stats.kidPeek=(stats.kidPeek||0)+1;stats.kidPeekWho=n.o.name;if(!n.resume)n.resume=n.goal;setGoal(n,'carPeek');const A=ACT[n.want];if(!A||A.type!=='carPeek')return null;n.peekP=null;
    A.ap=sp;A.yaw=Math.atan2(r.x-sp[0],r.z-sp[1]);speak(n,'哇，那台車好酷！我去看一下～');if(Math.hypot(r.x-pos.x,r.z-pos.z)<30)say('👀 '+n.o.name+'看到你停在路邊的車，好奇地跑過去看。',true);return n;}return null;}
function lockOk(){const r=rides[0];return!!r&&r.kind==='car'&&!ride&&!onBus&&!r.away&&!r.locked&&Math.hypot(r.x-pos.x,r.z-pos.z)<30;}
function lockCar(){const r=rides[0];if(!lockOk())return false;r.locked=true;r.lockBlT=.9;stats.carLock=(stats.carLock||0)+1;tone(1500,.05,.06,'square');setTimeout(()=>tone(1500,.05,.06,'square'),160);actKey='';
  const kp=people.find(n=>n.goal&&n.goal.id==='carPeek'&&!n.peekP&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<25);   // a child on the way over to look hears the beep and gives up
  if(kp){stats.kidPeekLock=(stats.kidPeekLock||0)+1;kidCarDay=day;endGoal(kp,false);speak(kp,'嗶嗶？啊，車子鎖起來了……那我不去看了，下次再看～');say('🔒 嗶嗶！車子鎖好了。正要跑去看車的'+kp.o.name+'聽到鎖車的聲音，就回去玩了。');toldLock=true;return true;}
  say(toldLock?'🔒 嗶嗶！車子鎖好了。':'🔒 嗶嗶！車子鎖好了（方向燈閃一下就是鎖好了）。坐回車上會自己開鎖。',true);toldLock=true;return true;}
// further away (30 to 150 m) the same key finds the car: it chirps and blinks, and the map marker goes on it
function findOk(){const r=rides[0];if(!r||r.kind!=='car'||ride||onBus)return false;if(r.away)return true;   // towed away (or on its way back to you): the key tells you so
  const d=Math.hypot(r.x-pos.x,r.z-pos.z);return d>=30&&d<=150;}
function findCar(){const r=rides[0];if(!findOk())return false;
  if(r.away){actKey='';stats.findAway=(stats.findAway||0)+1;tone(400,.15,.06,'sine');
    say(tow.on?'📢 你按了找車鈕，可是到處都沒有嗶嗶聲……你的車被拖吊車拖走了！按 Y 打開手機，打給修車廠，請他們把車開過來。':'📢 你按了找車鈕：你的車還在路上，修車廠的人正把它開過來給你，等一下就到。',true);return true;}const d=Math.hypot(r.x-pos.x,r.z-pos.z),v=.12*Math.max(.25,1-d/150);r.lockBlT=3;stats.findCar=(stats.findCar||0)+1;actKey='';
  for(let i=0;i<3;i++)setTimeout(()=>tone(1500,.06,v,'square'),i*260);setWaypoint(r.x,r.z,'你的車');
  say('📢 嗶嗶嗶！你按了車鑰匙的找車鈕：你的車在 '+Math.round(d)+' 公尺外閃方向燈。導航設好了，跟著紫色的點走就找得到。');return true;}
// the car radio left playing at night (22:00-6:00) while you sit still next to someone asleep (within 10 m): after 4 s a hint, after 10 s
// the nearest sleeper wakes up, just like a night horn (they grumble the next morning; the patrol officer may hear of it)
const radioNight={t:0,hint:false};
function radioNightStep(r,dt){if(radioNight.hint&&r.kind==='car'&&RADIO[radioIdx]===''){radioNight.hint=false;radioNight.t=0;stats.radioQuiet=(stats.radioQuiet||0)+1;   // you listened to the hint and switched it off
    say('🌙 你把收音機關掉了。車子旁邊的人翻了個身，繼續好好地睡。');return'quiet';}
  const on=r.kind==='car'&&RADIO[radioIdx]!==''&&(clock>=22||clock<6)&&Math.abs(r.v)<2;let m=null,md=10;
  if(on)for(const p of people){if(!p.lie||!p.goal||p.goal.id!=='sleep'||p.hidden||p.sick>0)continue;const d=Math.hypot(p.pos.x-r.x,p.pos.z-r.z);if(d<md){md=d;m=p;}}
  if(!m){radioNight.t=0;radioNight.hint=false;return null;}radioNight.t+=dt;
  if(!radioNight.hint&&radioNight.t>4){radioNight.hint=true;say('🌙 旁邊有人在睡覺，車上的收音機有點大聲喔（按 R 可以換台，最後一台是關掉）。');}
  if(radioNight.t<10)return null;radioNight.t=0;radioNight.hint=false;
  m.resume=null;setGoal(m,'window');m.lie=false;m.mood=Math.max(0,m.mood-.1);m.like=Math.max(-5,m.like-.15);stats.radioWoke=(stats.radioWoke||0)+1;m.wokeDay=clock>=22?day+1:day;m.wokeSaid=false;
  react(m,m.o.kid?'嗚……外面好吵，是誰在放音樂……':'這麼晚了還在車上放音樂！可以小聲一點嗎？',2.6,'glare');say('😠 '+m.o.name+'被你車上的音樂吵醒了，打開窗戶往外看（有點不高興）。');hornNight(r,1);return m;}
// in the daytime (8:00-21:00), sitting still in the car with the radio on a music station: a neighbour standing outside within 8 m whose
// favourite station it is starts dancing next to the car after 3 s (once per person per day; a little more liked, a little happier)
const radioDance={t:0,n:null};
// a child standing outside within 15 m who is not dancing sees the car bounce: points and laughs (once per child per day)
function carBobSeen(r,skip){const k=people.find(m=>m.o.kid&&m!==skip&&m.carBobDay!==day&&!m.hidden&&!m.inCar&&!m.riding&&!m.lie&&!m.react&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<15);if(!k)return null;
  k.carBobDay=day;k.like=Math.min(5,k.like+.05);k.need.fun=Math.min(1,k.need.fun+.05);stats.carBobKid=(stats.carBobKid||0)+1;k.yaw=Math.atan2(r.x-k.pos.x,r.z-k.pos.z);
  setTimeout(()=>{react(k,'哈哈哈！你們看，那台車在跳舞！',2.6,'wave');say('😆 '+k.o.name+'指著你的車哈哈大笑：「你們看，那台車在跳舞！」');},1200);return k;}
// a grown-up within 15 m (not the dancer, not on patrol) sees it too, once a day: playful ones clap and laugh (a little more liked),
// everyone else shakes their head and wonders if the car will hold up (no change in liking)
function carBobAdult(r,skip){const a=people.find(m=>!m.o.kid&&!m.guard&&m!==skip&&m.carBobDay!==day&&!m.hidden&&!m.inCar&&!m.riding&&!m.lie&&!m.react&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<15);if(!a)return null;
  a.carBobDay=day;a.yaw=Math.atan2(r.x-a.pos.x,r.z-a.pos.z);const fun=(a.o.playful||0)>.6;
  if(fun){a.like=Math.min(5,a.like+.05);stats.carBobFun=(stats.carBobFun||0)+1;}else stats.carBobTut=(stats.carBobTut||0)+1;
  const t=fun?'哈哈，好有活力！再大聲一點！':'唉唷……車子彈成這樣，避震器不會壞掉嗎？';
  setTimeout(()=>{react(a,t,2.6,fun?'wave':'idle');say((fun?'👏 ':'🤨 ')+a.o.name+(fun?'在旁邊拍手：「':'搖搖頭：「')+t+'」');},2600);return fun?'fun':'tut';}
function carBob(r,dt){if(!(r.danceBob>0))return;r.danceBob-=dt;if(Math.abs(r.v)>2)r.danceBob=0;if(r.air||r.onRamp)return;   // the car bounces to the beat while you sway along (or at a street party)
  const tt=performance.now()/1000,on=r.danceBob>0;r.g.position.y=on?Math.abs(Math.sin(tt*8))*.07:0;r.g.rotation.z=on?Math.sin(tt*4)*.025:0;}
function radioDanceStep(r,dt){const st=RADIO[radioIdx],on=r.kind==='car'&&st!==''&&st!=='news'&&clock>=8&&clock<21&&Math.abs(r.v)<2;let m=null,md=8;
  if(on)for(const p of people){if(p.carDanceDay===day||p.lie||p.hidden||p.inCar||p.riding||p.react||p.guard||roomAt(p.pos.x,p.pos.z)||radioFav(p)!==st)continue;const d=Math.hypot(p.pos.x-r.x,p.pos.z-r.z);if(d<md){md=d;m=p;}}
  if(!m||m!==radioDance.n){radioDance.n=m;radioDance.t=0;return null;}radioDance.t+=dt;if(radioDance.t<3)return null;radioDance.n=null;radioDance.t=0;
  m.carDanceDay=day;m.like=Math.min(5,m.like+.1);m.mood=Math.min(1,m.mood+.1);m.need.fun=Math.min(1,m.need.fun+.1);stats.carDance=(stats.carDance||0)+1;m.yaw=Math.atan2(r.x-m.pos.x,r.z-m.pos.z);
  react(m,m.o.kid?'是我最喜歡的歌！跳舞跳舞～':'咦，這首歌我好喜歡！',3,'dance');say('🎶 '+m.o.name+'聽到你車上在放「'+radioName(st)+'」，忍不住在車子旁邊跳起舞來（好感 +0.1）。');
  radioDance.join={n:m,until:performance.now()/1000+8};actKey='';
  stats.carDanceDay=day;stats.carDanceWho=m.o.name;stats.carDanceN=(stats.carDanceDayN===day?stats.carDanceN||0:0)+1;stats.carDanceDayN=day;
  const now=performance.now()/1000;radioDance.log=(radioDance.log||[]).filter(t=>now-t<60);radioDance.log.push(now);   // three dancers within a minute: a little street party
  if(radioDance.log.length>=3&&stats.carPartyDay!==day){stats.carPartyDay=day;r.danceBob=4;carBobSeen(r,m);carBobAdult(r,m);stats.carParty=(stats.carParty||0)+1;setTimeout(()=>say('🎉 車子旁邊變成小舞會了！一分鐘內有 '+radioDance.log.length+' 個人跟著你車上的歌跳舞。'),1600);}
  return m;}
// while a neighbour dances by your car (8 s), you can sway along in your seat: a little more liked and happier; a child cheers
function danceJoinOk(){const j=radioDance.join;return !!(j&&performance.now()/1000<j.until&&ride&&ride.kind==='car'&&!j.n.hidden&&Math.hypot(j.n.pos.x-ride.x,j.n.pos.z-ride.z)<10);}
function danceJoin(){if(!danceJoinOk())return false;const n=radioDance.join.n;radioDance.join=null;actKey='';ride.danceBob=3;carBobSeen(ride,n);carBobAdult(ride,n);n.like=Math.min(5,n.like+.15);n.mood=Math.min(1,n.mood+.1);stats.carDanceJoin=(stats.carDanceJoin||0)+1;
  const t=n.o.kid?'哇！你也在跳！耶～～':'哈哈，你也在車上搖起來了！';react(n,t,2.6,'dance');say('🕺 你在駕駛座上跟著音樂一起搖擺，'+n.o.name+'看到了：「'+t+'」（好感 +0.15）');return true;}
function lockStep(r,dt){if(r.lockBlT>0)r.lockBlT-=dt;if(r===rides[0])npcPeekStep();if(r===ride){radioNightStep(r,dt);radioDanceStep(r,dt);}
  if(kidAsk&&r===rides[0]){const n=kidAsk;   // you never answered the child: walking off (or driving off) counts as "not today"
    if(!n.goal||n.goal.id!=='carPeek'||n.peekP)kidAsk=null;
    else if(ride===r||r.away||Math.hypot(pos.x-r.x,pos.z-r.z)>12){kidAsk=null;kidCarDay=day;stats.kidAskNo=(stats.kidAskNo||0)+1;endGoal(n,false);
      const t=ride===r?'哇，車子要開走了！掰掰～下次再讓我按好不好？':'喔……好吧，那下次再說。';speak(n,t);if(ride===r)setTimeout(()=>{if(ride===r)say('💬 你開車離開時，'+n.o.name+'在後面揮手：「'+t+'」');},1800);else say('💬 '+n.o.name+'：「'+t+'」',true);}}   // in the car: wait until the driving tips have been shown
  if(ride===r&&r.locked){r.locked=false;r.lockBlT=.45;tone(1100,.05,.05,'square');}
  if((ride===r||r.away)&&r===rides[0])for(const n of people)if(n.goal&&n.goal.id==='carPeek'&&!n.peekP)endGoal(n,false);   // you drove off (or it was towed): nothing left to look at
  if(r===rides[0]&&ride!==r&&!r.away&&kidCarDay!==day&&clock>=9&&clock<19){const now=performance.now(),dY=Math.hypot(r.x-pos.x,r.z-pos.z);
    if(dY<8){const n=people.find(m=>m.goal&&m.goal.id==='carPeek'&&!m.peekP&&!m.react&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<4);   // you are right there: they ask instead of sneaking in
      if(n&&kidAsk!==n){kidAsk=n;stats.kidAsk=(stats.kidAsk||0)+1;speak(n,'這是你的車嗎？好酷喔！我可以按一下喇叭嗎？');say('🙋 '+n.o.name+'問你：「這是你的車嗎？好酷喔！我可以按一下喇叭嗎？」（按右下角「📯 讓對方按喇叭」，不理也沒關係）');}}   // by day a curious kid who wanders up to your car tries the door: unlocked, they hop in and play with the horn
    if(now-kidCarAt>1000&&dY>8&&dY<40){kidCarAt=now;
      if(kidPeekDay!==day&&!people.some(m=>m.o.kid&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<4))kidPeekStart(r);
      for(const n of people){if(!n.o.kid||n.hidden||n.inCar||n.lie||n.react||Math.hypot(n.pos.x-r.x,n.pos.z-r.z)>4)continue;kidCarDay=day;
        if(r.locked){stats.kidLocked=(stats.kidLocked||0)+1;react(n,'咦，車門拉不開……鎖起來了。',2.2);say('🔒 '+n.o.name+'在你的車旁邊拉了拉車門——還好有鎖，拉不開。');}
        else{stats.kidHonk=(stats.kidHonk||0)+1;stats.kidHonkDay=day;stats.kidHonkWho=n.o.name;sfxHonk(r.x,r.z);setTimeout(()=>sfxHonk(r.x,r.z),450);r.lockBlT=.9;react(n,'嘻嘻，車門沒鎖耶！叭叭～好好玩！',2.6,'wave');
          say('📯 叭叭！'+n.o.name+'打開你沒鎖的車門，坐進去按了兩下喇叭，又笑著跑掉了。下車記得按「鎖車」喔。');
          const pa=people.find(m=>m!==n&&!m.o.kid&&m.home===n.home&&!m.visitor&&!m.hidden&&!m.inCar&&!m.lie&&!m.react&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<25);   // their grown-up heard it too and says sorry
          if(pa){stats.kidSorry=(stats.kidSorry||0)+1;pa.like=Math.min(5,pa.like+.05);setTimeout(()=>{if(pa.react)return;react(pa,'不好意思！我家'+n.o.name+'亂按你的喇叭，我會好好跟孩子說的。',3,'bend');say('🙇 '+pa.o.name+'跑過來跟你道歉：「不好意思！我家'+n.o.name+'亂按你的喇叭，我會好好跟孩子說的。」');},2600);}}
        return;}}}
  if(r!==rides[0]||r.locked||ride===r||r.away||lockNagDay===day||!(clock>=20||clock<5))return;const now=performance.now();if(now-lockNagAt<1000)return;lockNagAt=now;
  if(Math.hypot(r.x-pos.x,r.z-pos.z)>25)return;   // they only say it if you are close enough to hear
  for(const n of people){if(n.hidden||n.inCar||n.lie||n.o.kid||n.react||n.like<0||Math.hypot(n.pos.x-r.x,n.pos.z-r.z)>5)continue;
    lockNagDay=day;stats.lockNag=(stats.lockNag||0)+1;stats.lockNagD=day;stats.lockNagWho=n.o.name;react(n,n.like>=2?'欸，你的車好像沒鎖喔！晚上記得鎖車～':'不好意思，那台是你的車嗎？好像還沒鎖喔。',2.6,'wave');
    say('🔑 '+n.o.name+'經過你的車，提醒你：車子還沒鎖。（走到車子 30 公尺內按「鎖車」）');return;}}
// flash your headlamps once (Shift+L): mostly a way of saying "go ahead" to a neighbour waiting to back out in front of you
let flashAt=0,toldFlashMe=false;
function flashPass(){const r=ride;if(!hasLamp(r))return false;r.myFlashT=.45;flashAt=performance.now();stats.myFlash=(stats.myFlash||0)+1;tone(1250,.04,.05,'square');actKey='';
  if(!toldFlashMe){toldFlashMe=true;say('💡 你閃了一下大燈。停下來對要倒車出來的鄰居閃一下，意思是「你先請」。',true);}return true;}
function beamToggle(){const r=ride;if(!hasLamp(r))return false;highBeam=!highBeam;tone(highBeam?880:660,.05,.05,'square');stats.beam=(stats.beam||0)+1;actKey='';
  say(highBeam?(dark>.25?'🔆 遠光燈：照得比較遠（大約 45 公尺）。前面有人或有車的時候要切回近光燈，不然別人會被照得看不到路。':'🔆 遠光燈開了（天黑以後才會亮）。'):'🔅 近光燈：照前面大約 25 公尺，不會刺到別人的眼睛。');return true;}
// tyre marks: each rear wheel draws a dark strip while it skids; the strips fade over a minute and a half (quicker in the rain)
const SKID_N=64,skids=[],skidMat0=new THREE.MeshBasicMaterial({color:0x0b0b0b,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
let skidI=0,skidMade=0;const SKID_GEO=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
// o: whatever is skidding (it keeps its own current strips); (x,z,h): where it is and which way it faces; back: how far behind the middle the skidding wheels are; offs: those wheels' offsets to the side; w: the strip width
function skidMark(o,on,x0,z0,h,back,offs,w){if(!o.skidCur)o.skidCur=[];if(!on){o.skidCur.length=0;return;}
  const c=Math.cos(h),s=-Math.sin(h);
  offs.forEach((off,k)=>{const x=x0+c*back+s*off,z=z0+s*back-c*off;let m=o.skidCur[k];   // (s,-c) is the right-hand side
    if(m&&(Math.hypot(x-m.x0,z-m.z0)>3.5||Math.abs(Math.atan2(z-m.z0,x-m.x0)-m.a)>.35&&Math.hypot(x-m.x0,z-m.z0)>.6))m=null;   // long enough, or the wheel has turned away: start a new strip
    if(!m){if(skids.length<SKID_N){const mesh=new THREE.Mesh(SKID_GEO,skidMat0.clone());mesh.renderOrder=1;scene.add(mesh);skids.push({mesh,age:0});}
      m=skids[skidI];skidI=(skidI+1)%SKID_N;m.x0=x;m.z0=z;m.age=0;m.a=0;m.mesh.visible=true;m.w=w;o.skidCur[k]=m;skidMade++;if(o===ride)stats.skids=(stats.skids||0)+1;}
    const L=Math.hypot(x-m.x0,z-m.z0);if(L>.05)m.a=Math.atan2(z-m.z0,x-m.x0);
    m.mesh.position.set((x+m.x0)/2,.015,(z+m.z0)/2);m.mesh.rotation.set(0,-m.a,0);m.mesh.scale.set(Math.max(.12,L),1,m.w);m.age=0;});}
function skidStep(dt){const k=rainOn?3:1;for(const m of skids){if(!m.mesh.visible)continue;m.age+=dt*k;const o=.65*Math.max(0,1-m.age/90);m.mesh.material.opacity=o;if(o<=0)m.mesh.visible=false;}}
let onBus=null,busBell=false,isleSeen=false,hbT=0,skidT=0,toldHb=false;
function nearBus(){if(ride||onBus)return null;for(const c of cars)if((c.bus||c.taxi&&!c.fare&&!c.npcIn)&&c.on&&c.dwell>0&&Math.hypot(c.x-pos.x,c.z-pos.z)<(c.taxi&&c.x>JX0&&c.z>ST.z1+4?9.2:5.2))return c;return null;}   // on the side street you can get in from either pavement
function boardBus(){const c=nearBus();if(!c||crateNo('搭車或騎車'))return;
  if(c.taxi){putDown();standUp();onBus=c;busBell=false;vel.x=vel.z=0;jumpY=jumpV=0;sfxDoor(c.x,c.z);taxiMenu();return;}
  const free=main5Free(c);
  if(!free&&cardShort(5)){say('公車票要 $5，你的錢不夠。');return;}
  putDown();standUp();if(!free){cash-=5;sfxCoin();}c.tookYou=false;onBus=c;busBell=false;c.dwell=Math.max(c.dwell,1.5);vel.x=vel.z=0;jumpY=jumpV=0;busTrips++;
  say(free?'你上了南線公車（車票小雯請）。坐到支線街那一站，停車時下車。':c.line==='south'?'你上了南線公車（藍綠色，車票 $5）。它會右轉進第二條馬路停一站，再繞到南路停一站。':'你上公車了（車票 $5）。到下一站會停；想提早下車就按「下車鈴」。');}
let busTrips=0;
function leaveBus(){const c=onBus;if(!c)return;
  if(!(c.dwell>0)){if(!busBell){busBell=true;sfxBell();say('叮！司機聽到了，會在前面安全的路邊停車。');}return;}
  const fx=Math.cos(c.h),fz=-Math.sin(c.h);
  for(const q of[[2.6,0],[3.3,0],[2.6,2.4],[2.6,-2.4],[3.3,2.4],[3.3,-2.4],[2.6,4],[2.6,-4],[-2.6,0],[-3.3,0]]){const d=q[0],x=c.x-fz*d+fx*q[1],z=c.z+fx*d+fz*q[1];   // the kerb side first, a little forward or back if the shelter is in the way; the road side only as a last resort
    if(!blocked(x,z)){onBus=null;busBell=false;pos.x=x;pos.z=z;yaw=Math.atan2(fz*Math.sign(d),-fx*Math.sign(d));pitch=-.05;say('你下公車了。');mainLeftBus(c);return;}}
  say('車門外面被擋住了，等一下再下車。');}
function busStep(dt){const c=onBus;if(!c.on){onBus=null;return;}
  if(c.taxi&&!c.dest&&c.dwell>0&&!$('talk').hidden)c.dwell=Math.max(c.dwell,2);              // the driver waits while you choose
  pos.x=c.x;pos.z=c.z;const fx=Math.cos(c.h),fz=-Math.sin(c.h);
  camGoal.set(c.x-fx*9,4.6,c.z-fz*9);camera.position.lerp(camGoal,1-Math.exp(-dt*5));camera.lookAt(c.x+fx*3,1.6,c.z+fz*3);yaw=Math.atan2(-fx,-fz);}
// --- the ice-cream van ---
let iceCreams=0;
const nearVan=()=>!ride&&!onBus&&iceVan.on&&iceVan.dwell>0&&Math.hypot(iceVan.x-pos.x,iceVan.z-pos.z)<5.5;
function vanArrived(c){c.runDone=false;if(Math.hypot(c.x-pos.x,c.z-pos.z)<60)say('叮叮咚～冰淇淋車來了，停在公園旁邊！走過去可以買（$10），也可以幫老闆送外送賺跑腿費。它只停一下下。',true);
  for(const n of people){if(n.hidden||n.lie||n.react||n.guard||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-c.x,n.pos.z-c.z)>18)continue;
    react(n,n.o.playful>.5?'冰淇淋車！我要吃！':'喔，冰淇淋車來了。',2,n.o.playful>.5?'wave':null);n.need.food=Math.min(1,n.need.food+.12);n.mood=Math.min(1,n.mood+.06);}vanCustomers(c);}
// neighbours buy from the van too: the ones who fancy an ice cream walk over and queue on the kerb. Children have no money: they stand and look (you can treat them)
ACT.iceWait={type:'iceWait',ap:[0,0],yaw:0,pose:'idle',label:'在等冰淇淋外送 🍦',owner:-2720,room:null,house:null};   // moved to wherever the customer is told to wait
for(let i=0;i<3;i++)ACT['iceVan'+i]={type:'iceVan',ap:[22.3+i*1.3,14],yaw:Math.PI,pose:'idle',label:'排隊買冰淇淋 🍦',owner:-2710-i,room:null,house:null};
function vanSpots(c){const fx=Math.cos(c.h),fz=-Math.sin(c.h),mid=(WORLD.street.z0+WORLD.street.z1)/2,sd=Math.abs(c.z+fx*2.5-mid)>=Math.abs(c.z-fx*2.5-mid)?1:-1;   // the kerb side is the side away from the middle of the road
  [0,-1.3,1.3].forEach((q,i)=>{const A=ACT['iceVan'+i];A.ap=[c.x-fz*2.5*sd+fx*q,c.z+fx*2.5*sd+fz*q];A.yaw=Math.atan2(c.x+fx*q-A.ap[0],c.z+fz*q-A.ap[1]);});}
function vanCustomers(c){vanSpots(c);c.holdEnd=performance.now()/1000+45;let k=0;
  for(const n of people){if(k>=3)break;if(n.hidden||n.lie||n.guard||n.visitor||n.sick||n.iceDay===day||!n.goal||UMB_BUSY.includes(n.goal.id)||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-c.x,n.pos.z-c.z)>28||!(n.o.playful>.5||n.o.kid)||!freeAct(n,'iceVan'))continue;
    n.resume=n.goal;setGoal(n,'iceVan');k++;}return k;}
const coneGeo=new THREE.ConeGeometry(.03,.1,9),scoopGeo=new THREE.SphereGeometry(.037,10,8),coneMat=new THREE.MeshStandardMaterial({color:0xd9a85e,roughness:.85}),scoopMats=[0xffc4dc,0xfff3e0,0x8a5a3c,0xc9efc4].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.55}));
function coneFor(n){if(n.cone)return n.cone;const g=new THREE.Group(),c=new THREE.Mesh(coneGeo,coneMat),s=new THREE.Mesh(scoopGeo,scoopMats[(n.o.name.charCodeAt(0)+n.o.name.length)%4]);   // held in the left fist: the point towards the elbow, the scoop past the hand
  c.position.y=.02;s.position.y=-.05;c.castShadow=s.castShadow=true;g.add(c,s);g.position.set(0,-.36,.03);g.visible=false;n.J.el.add(g);n.cone=g;n.coneScoop=s;return g;}
function iceServe(n,treat){coneFor(n);n.iceT=26;n.iceDay=day;n.need.food=Math.min(1,n.need.food+.25);n.mood=Math.min(1,n.mood+.12);stats.npcIce=(stats.npcIce||0)+1;tone(1318,.06,.1,'triangle');endGoal(n,true);
  react(n,treat?'謝謝你！……好冰！好好吃！':n.o.playful>.7?'耶！冰淇淋！好冰好甜！':'嗯，天氣熱吃這個最好了。',3,'wave');}
function iceTreat(n){if(!n.goal||n.goal.id!=='iceVan'||!iceVan.on||iceVan.dwell<=0){showTalk(n,'冰淇淋車開走了……');return false;}if(cash<10){showTalk(n,'沒關係啦……');say('冰淇淋一支 $10，你的錢不夠請客。'+cashOnlyHint(10));return false;}
  cash-=10;stCash=cash;n.like=Math.min(5,n.like+.6);stats.iceTreat=(stats.iceTreat||0)+1;sfxCoin();iceServe(n,true);showTalk(n,'真的嗎？謝謝你！');say('🍦 你請'+n.o.name+'吃了一支冰淇淋（$10）。'+n.o.name+'笑得好開心。');saveGame();return true;}
// your own cone: it lasts as long as theirs does. Run or jump with it and the scoop falls off
let myIceT=0,myIceRun=0;
// the scoop you dropped: a blob on the ground. The dog smells it from 30 m and comes to lick it up; left alone it melts away
let iceSplat=null;const splatM=new THREE.Mesh(scoopGeo,scoopMats[1]);splatM.visible=false;splatM.castShadow=true;scene.add(splatM);
function iceSplatAt(x,z,mat){iceSplat={x,z,t:0,lick:0,told:false};splatM.material=mat||(me.coneScoop?me.coneScoop.material:scoopMats[1]);splatM.position.set(x,.03,z);splatM.scale.set(2.2,.35,2.2);splatM.visible=true;}
// tearing past someone who is eating an ice cream makes them jump, and the scoop lands on the ground. They remember who did it
function npcIceDrop(n,moto,honk){n.iceT=0;if(n.cone)n.cone.visible=false;iceSplatAt(n.pos.x+Math.sin(n.yaw)*.4,n.pos.z+Math.cos(n.yaw)*.4,n.coneScoop&&n.coneScoop.material);n.mood=Math.max(0,n.mood-.15);n.like=Math.max(-2,n.like-.4);
  stats.npcIceDrop=(stats.npcIceDrop||0)+1;scared(n,honk?'honk':'ice',moto);react(n,n.o.kid?'啊！我的冰淇淋！……掉了啦！':'哇！嚇我一跳……冰淇淋掉了啦！',3,null);
  say(honk?'📯 你在'+n.o.name+'旁邊按喇叭，'+n.o.name+'嚇了一跳，手上的冰淇淋掉到地上了（好感 -0.4）。下車走過去可以道歉。':'🍦 你'+(moto?'騎':'開')+'太快從'+n.o.name+'旁邊衝過去，'+n.o.name+'嚇了一跳，手上的冰淇淋掉到地上了（好感 -0.4）。下車走過去可以道歉。');}
function iceSplatStep(dt){const S=iceSplat;if(!S)return;S.t+=dt;const d=pets[0],dd=d?Math.hypot(d.x-S.x,d.z-S.z):99,nearMe=Math.hypot(pos.x-S.x,pos.z-S.z)<30;
  if(dd<.9){S.lick+=dt;d.happy=1;if(!S.told){S.told=true;bark(d);if(nearMe)say('🐶 小黃聞到味道跑過來，開始舔地上的冰淇淋！',true);}}
  const k=Math.max(0,1-S.lick/3.5)*(S.t>40?Math.max(0,1-(S.t-40)/5):1);splatM.scale.set(2.2*k+.01,.35,2.2*k+.01);
  if(S.lick>=3.5||S.t>=45){const dog=S.lick>=3.5;iceSplat=null;splatM.visible=false;if(dog){stats.dogIce=(stats.dogIce||0)+1;d.happy=3;if(nearMe)say('🐶 小黃把地上的冰淇淋舔得乾乾淨淨，尾巴搖個不停。');}}}
function myIceStep(dt){iceSplatStep(dt);if(myIceT<=0)return;myIceT-=dt;const fast=!ride&&!onBus&&Math.hypot(vel.x,vel.z)>3;myIceRun=fast?myIceRun+dt:0;
  const job=quest&&quest.type==='iceRun'?quest:null,why=!ride&&!onBus&&waterDepth()>1?'掉進水裡':!ride&&!onBus&&jumpV>2?'一跳':myIceRun>1.2?'跑太快':job&&ride&&Math.abs(ride.v)>4?(ride.kind==='moto'||ride.kind==='bike'?'騎':'開')+'太快，車子一晃':'';
  if(why){myIceT=0;stats.iceDrop=(stats.iceDrop||0)+1;sfxBump();if(why!=='掉進水裡')iceSplatAt(pos.x-Math.sin(yaw)*.5,pos.z-Math.cos(yaw)*.5);say(why==='掉進水裡'?'💧 冰淇淋泡到水，整支都化掉了……':'啪！你'+why+'，冰淇淋球掉到地上了……拿著冰淇淋要慢慢走。');if(job)iceRunFail('掉了');return;}
  if(job&&iceRunStep(job))return;
  if(myIceT<=0){if(job){iceRunFail('化了');return;}stats.iceEaten=(stats.iceEaten||0)+1;say('你把冰淇淋吃完了，連餅乾都吃掉了。',true);return;}
  if((myIceLook-=dt)<=0){myIceLook=.7;const n=iceEnvyKid();if(n){n.iceEnvyDay=day;stats.iceEnvy=(stats.iceEnvy||0)+1;react(n,'哇，你有冰淇淋！好好喔～',3.5,'wave');say('👀 '+n.o.name+'一直看著你的冰淇淋。跟'+n.o.name+'說話，可以分一口。',true);}}}
// a child close by who has no ice cream notices yours (once a day each); you can let anyone you talk to have a bite
let myIceLook=0;
function iceEnvyKid(){if(ride||onBus||myIceT<3||(quest&&quest.type==='iceRun'))return null;for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.sick||n.react||n.iceT>0||n.iceEnvyDay===day||n.iceBiteDay===day||!n.goal||n.goal.id==='hideSeek'||n.goal.id==='iceVan'||n.goal.id==='sleep')continue;
    if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<4.5&&!!roomAt(n.pos.x,n.pos.z)===!!roomAt(pos.x,pos.z))return n;}return null;}
function iceBiteOk(n){return myIceT>3&&!(quest&&quest.type==='iceRun')&&!ride&&!onBus&&!n.guard&&!n.sick&&!(n.iceT>0)&&n.iceBiteDay!==day&&!n.scaredBy;}
function iceBite(n){if(!iceBiteOk(n))return false;myIceT=Math.max(2,myIceT-8);n.iceBiteDay=day;n.like=Math.min(5,n.like+.4);n.mood=Math.min(1,n.mood+.1);n.need.food=Math.min(1,n.need.food+.08);stats.iceBite=(stats.iceBite||0)+1;tone(1318,.06,.1,'triangle');
  showTalk(n,n.o.kid?'哇！謝謝！好冰好甜喔！':'哈哈，那我不客氣囉。嗯，好吃！');say('🍦 你分了一口冰淇淋給'+n.o.name+'。你的冰淇淋球變小了一點。');saveGame();return true;}
// --- the ice-cream run: the driver hands you a cone for a neighbour who is too far away to come. Walk it over before it melts ---
function iceRunWho(){let best=null,bd=0;for(const n of people){if(n.hidden||n.lie||n.guard||n.visitor||n.sick||n.riding||n.iceDay===day||n.iceT>0||n.scaredBy||!n.goal||UMB_BUSY.includes(n.goal.id)||n.goal.id==='sleep'||n.goal.id==='work')continue;
    const s=iceWaitSpot(n);if(!s)continue;const d=Math.hypot(s[0]-iceVan.x,s[1]-iceVan.z);if(d<14||d>70)continue;if(!best||d<bd){best=n;bd=d;}}return best;}
function iceWaitSpot(n){if(!roomAt(n.pos.x,n.pos.z))return[n.pos.x,n.pos.z];const F=n.home>=0&&houses[n.home]&&houses[n.home].front;return F?[F.x+F.dx*1.2,F.z+F.dz*1.2]:null;}
function iceRunStart(){if(!nearVan()){say('冰淇淋車停在旁邊的時候才能接外送。');return false;}if(quest){say('你現在有別的任務，先做完。');return false;}if(myIceT>0){say('老闆：「你手上那支先吃完，才有手拿外送的。」');return false;}
  if(iceVan.runDone){say('老闆：「這一趟的外送剛剛送過了，下次我來再麻煩你。」');return false;}const n=iceRunWho();if(!n){say('老闆：「現在沒有人叫外送，謝謝你啦。」');return false;}
  const s=iceWaitSpot(n),indoors=!!roomAt(n.pos.x,n.pos.z),d=Math.hypot(s[0]-pos.x,s[1]-pos.z),T=Math.round(35+d*1.3);ACT.iceWait.ap=s;ACT.iceWait.yaw=Math.atan2(pos.x-s[0],pos.z-s[1]);n.resume=null;setGoal(n,'iceWait');iceVan.runDone=true;coneFor(me);myIceT=T;myIceRun=0;actKey='';sfxBell();stats.iceRunStart=(stats.iceRunStart||0)+1;
  quest={type:'iceRun',from:n,reward:Math.round(12+d*.5),T,warned:false,text:'送冰淇淋給'+n.o.name};
  say('🍦 老闆：「幫我把這支送給'+n.o.name+'，對方'+(indoors?'會在自己家門口等你':'在外面等你')+'。」大約 '+T+' 秒後會化掉。慢慢走，不要跑、不要跳；看地圖上的橘色圈圈找人，走到旁邊跟對方說話。跑腿費 $'+quest.reward+'。');return true;}
function iceRunStep(q){const n=q.from,left=Math.ceil(myIceT);q.text='送冰淇淋給'+n.o.name+'：還有 '+left+' 秒會化掉（不要跑、不要跳）';
  if(n.hidden||n.lie||n.sick||n.iceT>0){quest=null;myIceT=Math.min(myIceT,26);stats.iceRunGift=(stats.iceRunGift||0)+1;say('📱 老闆打來：「'+n.o.name+'現在不方便，那支就請你吃吧！」冰淇淋變成你的了。');return true;}
  if(!q.warned&&left<=12){q.warned=true;say('💧 冰淇淋開始滴了！剩下大約 '+left+' 秒。',true);}return false;}
function iceRunFail(how){const q=quest,n=q.from;quest=null;stats.iceRunFail=(stats.iceRunFail||0)+1;if(n.goal&&n.goal.id==='iceWait'){endGoal(n,false);n.mood=Math.max(0,n.mood-.05);if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<12)react(n,n.o.kid?'啊……我的冰淇淋……':'哎呀，可惜了。沒關係啦。',2.6,null);}setTimeout(()=>say(how==='化了'?'💧 冰淇淋在路上化光了，沒送到'+q.from.o.name+'手上。老闆說沒關係，下次走直一點的路。':'這一趟沒送成。老闆說沒關係，下次小心拿。',true),how==='化了'?0:1600);}
function iceRunGive(n){const q=quest;if(!q||q.type!=='iceRun'||q.from!==n||myIceT<=0)return false;quest=null;const tip=myIceT>20?5:0;myIceT=0;cash+=q.reward+tip;stCash=cash;addRep(1);n.like=Math.min(5,n.like+.5);stats.iceRun=(stats.iceRun||0)+1;sfxCoin();
  iceServe(n,true);showTalk(n,n.o.kid?'哇！是冰淇淋！謝謝你送來！':'喔！送來了，還沒化耶，謝謝你！');say('🍦 送到了！老闆給你跑腿費 $'+q.reward+(tip?'；冰淇淋還很漂亮，'+n.o.name+'多給你 $5 小費':'')+'。');saveGame();return true;}
function buyIce(){if(!nearVan()){say('冰淇淋車停在旁邊的時候才能買。');return;}if(cash<10){say('冰淇淋一支 $10，你的錢不夠。'+cashOnlyHint(10));return;}
  cash-=10;iceCreams++;stam=Math.min(1,stam+.35);sfxCoin();actKey='';coneFor(me);myIceT=26;myIceRun=0;say('你買了一支冰淇淋（$10），冰冰甜甜的，拿在左手慢慢吃。體力恢復了一些。拿著它不要跑、不要跳，球會掉。'+(dark<.3&&rain<.1?'天氣熱，要快點吃，不然會融化！':''));}
// --- the taxi: wave for it beside the main street, tell the driver where to, pay, and ride ---
const TAXI_TO=[['公園',19.5],['夕陽商店',36.5],['街的西邊',-30],['1 號門口',0],['西邊的公車站',-21.8],['第二條馬路口',42.5]];
const sideHailSpot=()=>pos.x>JX0-3.6&&pos.x<JX1+3.6&&pos.z>ST.z1+8&&pos.z<WORLD.east.z1-3;   // the pavement of the side street, past the junction
function canHail(){const S=WORLD.street;return!ride&&!onBus&&!taxi.on&&taxi.t>1e8&&!myRoom()&&(pos.z>S.z0-3.6&&pos.z<S.z1+3.6&&pos.x>-34&&pos.x<44||sideHailSpot());}
function hail(){if(typhoonNow()){say('颱風天計程車停駛，招不到車。風雨太大了，還是走回家吧。');return;}if(!canHail()){if(taxi.fare||taxi.drop||taxi.npcIn&&taxi.on)say('計程車正在載別的客人，等它開走再招。');else if(taxi.on||taxi.t<1e8)say('計程車已經在路上了，在路邊等一下。');else say('要站在大馬路旁邊的人行道上，才招得到計程車。');return;}
  taxi.sidePick=false;taxi.sideN=false;taxi.fare=null;taxi.drop=null;taxi.npcIn=false;
  if(sideHailSpot()){taxi.busDir=1;taxi.sidePick=true;taxi.sideZ=Math.max(ST.z1+9,pos.z);taxi.served=true;taxi.dest=null;taxi.t=0;actKey='';
    say('你在支線街舉手招計程車。它會從大馬路右轉進來，停在往南的車道'+(pos.x>JX1?'（在馬路對面，走過去就好）':'')+'。');return;}
  const S=WORLD.street,dir=pos.z>(S.z0+S.z1)/2?1:-1;taxi.busDir=dir;taxi.stopX=kerbX(pos.x,dir)+dir*taxi.hl;taxi.served=false;taxi.dest=null;taxi.sideZ=null;taxi.t=0;actKey='';
  say('你舉手招計程車。綠色、車頂有亮燈的車會開過來，停在你旁邊。');}
// phone the garage: for $30 someone drives your car to where you are standing on the main street
function callCar(){const r=rides[0],S=WORLD.street;
  if(towA.on)return'拖吊車還在拖你的車，等它開走再打來。';
  if(valet.on||valet.t<1e8||r.away&&!tow.on)return'你的車已經在路上了，在路邊等一下。';const fee=tow.on?(insured()?30:90):30;
  if(myRoom()||!(pos.z>S.z0-3.6&&pos.z<S.z1+3.6&&pos.x>-34&&pos.x<44))return'要站在大馬路旁邊的人行道上，車子才開得過來。';
  if(!tow.on&&Math.hypot(r.x-pos.x,r.z-pos.z)<25)return'你的車就在附近而已，自己走過去吧。';
  if(cardShort(fee))return(tow.on?'從拖吊場領車再開過來要 $'+fee+'，':'把車開過來要 $30，')+'你的錢不夠。';
  cash-=fee;sfxCoin();if(tow.on){tow.on=false;if(insured())stats.insPaid=(stats.insPaid||0)+60;else stats.towFees=(stats.towFees||0)+60;}const m=carMesh(PAINTS[paintIdx][0],carKind);m.g.visible=false;m.rider.visible=true;scene.remove(valet.g);Object.assign(valet,m);   // the car that comes looks like yours
  const dir=pos.z>(S.z0+S.z1)/2?1:-1;valet.busDir=dir;valet.stopX=kerbX(pos.x,dir)+dir*valet.hl;valet.served=false;valet.swap=false;valet.t=0;
  r.away=true;r.g.visible=false;r.x=0;r.z=400;r.v=0;r.g.position.set(0,0,400);stats.valet=(stats.valet||0)+1;return null;}
// leaving your car standing in the road: after a while the patrol officer writes it a parking ticket
let parkT=0,parkAt=-1e9,parkTix=0;const tow={on:false,n:0};   // parkTix: tickets on this same bad spot; a second one means the tow truck

// on the pavement: the strip either side of the main street, and either side of the side street
const onSidewalk=(x,z)=>{const S=WORLD.street;if(x>JX0-2.2&&x<JX1+2.2&&z>S.z1+.2)return(x>JX0-2&&x<JX0-.2)||(x>JX1+.2&&x<JX1+2);return(z>S.z0-1.8&&z<S.z0-.2)||(z>S.z1+.2&&z<S.z1+1.8);};
let walkGrumble=-1e9;
// people walking past your parked car (or moto, or bike: those are narrower and shorter) go round it instead of through it: anyone on the way somewhere who ends up inside its outline is slid out to the side
function carSkirt(r){if(ride===r||r.away)return 0;if(r.kind==='boat')return 0;const big=r.kind==='car',c=Math.cos(r.h),sn=Math.sin(r.h),HA=big?2.35:1.05,HS=big?1.2:.5;let k=0;
  for(const n of people){if(n.hidden||n.riding||n.lie||n.phase!=='go'||n.pos.y>.6)continue;const dx=n.pos.x-r.x,dz=n.pos.z-r.z;if(dx*dx+dz*dz>9)continue;
    const al=dx*c-dz*sn,sd=dx*sn+dz*c;if(   // forward is (cos h, -sin h), as everywhere a vehicle moves
      Math.abs(al)>=HA||Math.abs(sd)>=HS)continue;
    const q=n.path&&n.path.length>1&&n.path[0];if(q){const qx=q[0]-r.x,qz=q[1]-r.z;if(Math.abs(qx*c-qz*sn)<HA&&Math.abs(qx*sn+qz*c)<HS){n.path.shift();stats.carWpSkip=(stats.carWpSkip||0)+1;}}   // the next step of their route lies under the vehicle: aim for the one after it, or they walk back into it every frame and never get anywhere
    const w=n.path&&n.path[0],ws=w?(w[0]-r.x)*sn+(w[1]-r.z)*c:0;
    if(Math.abs(ws)>=HS&&ws*(sd||1)<0){const na=Math.sign(al||1)*HA;n.pos.x=r.x+na*c+sd*sn;n.pos.z=r.z-na*sn+sd*c;skirtFace(n,sn,c);k++;continue;}   // their way goes straight across it: round the nearer end, or they are pushed back to the same side for ever
    const nsd=Math.sign(sd||1)*HS;   // always out to the side they are on, so someone coming at it end-on walks along its side and past, instead of being bounced back into it forever
    n.pos.x=r.x+al*c+nsd*sn;n.pos.z=r.z-al*sn+nsd*c;skirtFace(n,c,-sn);k++;}
  return k;}
// while being steered round something, turn the body to walk along its side (toward where they are heading) instead of sliding sideways still facing into it
function skirtFace(n,ax,az){const q=n.path&&n.path[0];let s=q?(q[0]-n.pos.x)*ax+(q[1]-n.pos.z)*az:Math.sin(n.yaw)*ax+Math.cos(n.yaw)*az;s=s<0?-1:1;
  n.edge={until:performance.now()+450,yaw:Math.atan2(ax*s,az*s)};}
// the neighbours' cars at home on their parking pads: the same, using the box each one keeps on its pad (pushed out across its short side)
function padSkirt(){let k=0;for(const P of parked){if(P.away||Math.hypot(P.c.g.position.x-P.m.x,P.c.g.position.z-P.m.z)>.3)continue;const b=P.home,cx=(b[0]+b[1])/2,cz=(b[2]+b[3])/2,hx=(b[1]-b[0])/2+.19,hz=(b[3]-b[2])/2+.19;   // (.19: just inside the .2 that routes keep clear, or a route running along the car pushes the walker back for ever)
    
    for(const n of people){if(n.hidden||n.riding||n.lie||n.phase!=='go'||n.pos.y>.6)continue;const dx=n.pos.x-cx,dz=n.pos.z-cz;if(Math.abs(dx)>=hx||Math.abs(dz)>=hz)continue;
      if(hx<hz){n.pos.x=cx+Math.sign(dx||1)*hx;skirtFace(n,0,1);}else{n.pos.z=cz+Math.sign(dz||1)*hz;skirtFace(n,1,0);}k++;}}return k;}
// chairs and stools standing on the floor: someone walking (on the way somewhere) who would pass through one is slid out round its edge and turned to walk along it, the same way they go round a parked car
function furnSkirt(dt=.05){let k=0;const now=performance.now();
  for(const n of people){if(n.skirtFree>0)n.skirtFree-=dt;if(n.skirtT>0&&(n.skirtOff+=dt)>.6)n.skirtT=0;}   // counted per walker, not per chair: two seats side by side handed them back and forth and the clock never ran out
  for(const b of bodies){if((b.kind!=='chair'&&b.kind!=='stool')||b.held||b.carry||b.v.lengthSq()>.25)continue;const R=(b.kind==='chair'?.3:.2)+.2;
    for(const n of people){if(n.hidden||n.riding||n.lie||n.sit||n.phase!=='go'||n.carryStool===b||Math.abs(b.p.y-n.pos.y)>.9)continue;if(n.want&&ACT[n.want]&&(ACT[n.want].stool===b||ACT[n.want].seatBody===b))continue;
      const dx=n.pos.x-b.p.x,dz=n.pos.z-b.p.z,d2=dx*dx+dz*dz;if(d2>=R*R||n.skirtFree>0)continue;
      if(!(n.skirtT>0)||Math.hypot(n.pos.x-n.skirtX,n.pos.z-n.skirtZ)>.8){n.skirtT=1e-6;n.skirtX=n.pos.x;n.skirtZ=n.pos.z;}else if(n.skirtOff>0)n.skirtT+=Math.min(n.skirtOff,dt);n.skirtOff=0;
      if(n.skirtT>4){n.skirtFree=3;n.skirtT=0;stats.furnGiveUp=(stats.furnGiveUp||0)+1;continue;}   // wedged (between two seats, or a chair in a doorway): after 4 s of getting nowhere they just squeeze past
      if(n.path&&n.path.length>1&&Math.hypot(n.path[0][0]-b.p.x,n.path[0][1]-b.p.z)<R){n.path.shift();stats.furnWpSkip=(stats.furnWpSkip||0)+1;}   // the next step of their route is right where the stool stands: head for the step after it instead of walking into it again and again
      const q=n.path&&n.path[0];let hx=q?q[0]-n.pos.x:Math.sin(n.yaw),hz=q?q[1]-n.pos.z:Math.cos(n.yaw);const hl=Math.hypot(hx,hz)||1;hx/=hl;hz/=hl;
      const d=Math.sqrt(d2),sg=(dz*hx-dx*hz)<0?-1:1;let ux=(d>1e-3?dx/d:0)-hz*sg*.7,uz=(d>1e-3?dz/d:0)+hx*sg*.7;const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;   // pushed out a little to the side they are on, so someone walking straight at it slides round instead of being stopped dead
      n.pos.x=b.p.x+ux*R;n.pos.z=b.p.z+uz*R;skirtFace(n,-uz,ux);k++;}}
  stats.furnSkirt=(stats.furnSkirt||0)+k;return k;}
function parkStep(dt){const r=rides[0],walk=!onAnyRoad(r.x,r.z)&&onSidewalk(r.x,r.z);
  if(walk&&ride!==r&&!r.away&&performance.now()-walkGrumble>60000){const n=people.find(m=>!m.hidden&&!m.riding&&!m.react&&!m.lie&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<2.6);   // people squeezing past it grumble
    if(n){walkGrumble=performance.now();react(n,n.o.kid?'這台車擋住路了，我要從旁邊鑽過去……':'誰把車停在人行道上啊！這樣大家怎麼走？',2.4,'glare');}}
  if(ride===r||r.away||!(onAnyRoad(r.x,r.z)||walk)){parkT=0;parkTix=0;return;}   // moved somewhere fine: the slate is clean
  if(Math.hypot(r.x-pos.x,r.z-pos.z)<12||valet.on||crash){parkT=0;return;}
  parkT+=dt*(hazard&&!walk?.5:1);if(parkT<45||performance.now()-parkAt<150000)return;parkT=0;parkAt=performance.now();
  if(parkTix>=1){towCar(walk);return;}parkTix++;const fee=Math.min(cash,20);cash-=fee;stats.parkTickets=(stats.parkTickets||0)+1;sfxBump();
  say('📝 你的車'+(walk?'停在人行道上擋住大家走路':'停在馬路中間擋到別人')+'，巡邏員開了一張違規停車的罰單'+(fee?'（$'+fee+'）':'（你沒錢，這次先記著）')+'。把車停在自己家門口、加油機旁邊或路邊的空地，就不會被開單。再不移走，就會被拖吊喔！');}
// the tow truck: an orange pickup with a flashing amber bar and a boom at the back. It backs up to the car along the road, lifts its nose and drives off with it.
let towTruck=null;const towA={on:false,t:0,dx:1,dz:0,x0:0,z0:0,beep:0};
function towMesh(){const m=carMesh(0xff6a10,'pickup'),g=m.g;const bar=new THREE.MeshBasicMaterial({color:0x553300});
  const add=(w,h,d,mt,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);b.position.set(x,y,z);g.add(b);return b;};
  add(.3,.14,1.25,bar,.05,1.55,0);const steel=new THREE.MeshStandardMaterial({color:0xd8d8dc,roughness:.4,metalness:.5});
  const boom=add(2.1,.2,.24,steel,-1.75,1.15,0);boom.rotation.z=-.38;add(.16,.75,.16,steel,-2.75,.62,0);add(.2,.08,1.5,steel,-2.8,.28,0);   // the boom, the hanging arm and the cross bar the car's front wheels sit on
  return Object.assign(m,{bar});}
const towYaw=(dx,dz)=>Math.atan2(-dz,dx);   // a car mesh faces +x
function towGo(r,dir,end){const S=WORLD.street,side=r.x>JX0-2.2&&r.x<JX1+2.2&&r.z>S.z1+.2;   // on the side street it goes off along it; on the main street, off to the west (or the way a given dir points)
  towA.dx=dir?dir[0]:side?0:-1;towA.dz=dir?dir[1]:side?1:0;towA.x0=r.x;towA.z0=r.z;towA.t=0;towA.beep=0;towA.s=0;towA.v=0;towA.yel=towA.ystop=towA.oPass=null;towA.oW=0;towA.waited=0;towA.red=false;towA.on=true;towA.obj=r;towA.end=end||towEnd;
  if(Math.hypot(r.x-pos.x,r.z-pos.z)>70){towA.end(r);return;}                 // nobody to see it: it is simply gone
  if(!towTruck)towTruck=towMesh();towTruck.g.visible=true;towTruck.g.rotation.set(0,towYaw(towA.dx,towA.dz),0);
  r.h=Math.atan2(-towA.dz,towA.dx);r.g.rotation.set(0,r.h,0);}
function towEnd(r){towA.on=false;towA.obj=null;if(towTruck)towTruck.g.visible=false;r.g.visible=false;r.g.rotation.set(0,r.h,0);r.x=0;r.z=400;r.v=0;r.g.position.set(0,0,400);}
function towStep(dt){if(!towA.on)return;const r=towA.obj||rides[0],T=towTruck;if(!T){towA.end(r);return;}towA.t+=dt;const t=towA.t,dx=towA.dx,dz=towA.dz;
  // where the truck's middle is, measured along the road from the car: backs in from 26 m (0-3 s), waits while the car is hooked (3-5 s), then pulls away faster and faster
  // after the hook it drives like a car: speeds up gently, and on the main street stops at a red (or a late yellow) light the way the neighbours do
  const gap=5.4;
  if(t<5){towA.s=0;towA.v=0;}else{let want=13;const L=towLines(),fa=(towA.x0*dx+towA.z0*dz)+gap+towA.s+3.1;towA.red=false;towA.behind=false;
    for(const o of cars){if(!o.on||o===r)continue;const d=(o.x*dx+o.z*dz)-fa,side=Math.abs((o.x-towA.x0)*dz-(o.z-towA.z0)*dx);   // a car in front in the same lane: stay a little way behind it
      if(d>-1&&d<30&&side<1.5){const w=Math.sqrt(2*4*Math.max(0,d-3.7));if(w<want){want=w;towA.behind=true;}}}

    for(const q of L){const d=q[0]*(dx+dz)-fa,st=q[1]();if(d<-.3){if(towA.yel===q[0])towA.yel=null;if(towA.oPass===q[0])towA.oPass=null;if(towA.ystop===q[0])towA.ystop=null;continue;}
      if(st==='g')continue;
      if(st==='o'){if(towA.oPass===q[0])continue;if(d<1.2&&towA.v<.3&&(towA.oW=(towA.oW||0)+dt)>1.4){towA.oPass=q[0];towA.oW=0;continue;}}
      else if(st==='y'&&towA.yel!==q[0]&&towA.ystop!==q[0]){if(d<towA.v*towA.v/7+.4){towA.yel=q[0];continue;}towA.ystop=q[0];}
      if(towA.yel===q[0])continue;want=Math.min(want,Math.sqrt(2*4*Math.max(0,d-.2)));towA.red=true;break;}
    towA.v=towA.v<want?Math.min(want,towA.v+3.2*dt):Math.max(want,towA.v-8*dt);towA.s+=towA.v*dt;
    if(towA.red&&towA.v<.3)towA.waited=(towA.waited||0)+dt;}
  const s=t<3?gap+21*Math.pow(1-t/3,2):gap+towA.s;
  T.g.position.set(towA.x0+dx*s,0,towA.z0+dz*s);T.bar.color.setHex(Math.floor(t*4)%2?0xffaa22:0x553300);
  if(t<3){towA.beep-=dt;if(towA.beep<=0){towA.beep=.5;tone(1050,.18,.1*hear(T.g.position.x,T.g.position.z,40),'square');}}   // the reversing beep
  const lift=Math.min(1,Math.max(0,(t-3.4)/1.2)),moved=Math.max(0,s-gap);
  r.x=towA.x0+dx*moved;r.z=towA.z0+dz*moved;r.g.position.set(r.x,lift*.42,r.z);r.g.rotation.set(0,r.h,lift*.16);
  if(t>=3&&t-dt<3)sfxHonk(T.g.position.x,T.g.position.z);
  if(t>60||moved>90)towA.end(r);}
// the stop lines in the truck's way: only on the main street (the side street's way out has no lights)
function towLines(){const dx=towA.dx,dz=towA.dz;if(dz||!onRoad(towA.z0))return[];return mainLines(dx>0?1:-1);}
// the second time: the tow truck takes it away to the pound; the garage brings it back for the tow fee plus the drive
function towCar(walk){const r=rides[0];parkTix=0;tow.on=true;tow.n++;stats.towed=(stats.towed||0)+1;sfxHonk();
  r.away=true;r.v=0;towGo(r);
  for(const n of people){if(n.hidden||n.lie||n.react||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>20)continue;react(n,'剛剛拖吊車把一台黃色的車拖走了耶。',2.2,null);break;}
  say('🚛 你的車'+(walk?'一直停在人行道上':'一直停在馬路中間')+'，被拖吊車拖走了！拿出手機打給修車廠，'+(insured()?'你有保險，拖吊費保險付，只要付開過來的 $30':'付 $90（拖吊費 $60 + 開過來 $30）')+'，他們會把車開到你旁邊。');}

// --- jumping off the swing: let go on the way forward and you fly; how far you land from the swing is measured ---
let toldSwing=false,swingFly=null;
function swingJump(){const A=seat.A,th=A.pv.rotation.x,w=A.amp*Math.cos(A.ph)*2.25,vf=-Math.cos(th)*A.L*w;
  if(vf<.8){say('等鞦韆往前盪的時候再跳！（現在是往後，或是盪得太小力）',true);return;}
  const x=A.an[0],z=A.an[2],h=Math.max(0,A.an[1]-A.an0[1])+.15;seat.A.push=0;standUp();pos.x=x;pos.z=z;vel.x=vel.z=0;jumpY=h;jumpV=1.9+vf*.55;
  swingFly={vx:A.dx*vf*1.15,vz:A.dz*vf*1.15,x0:A.an0[0],z0:A.an0[2]};sfxDoor(x,z);}
function swingFlyStep(dt){const F=swingFly;if(!F)return;const nx=pos.x+F.vx*dt,nz=pos.z+F.vz*dt;if(!blocked(nx,nz)){pos.x=nx;pos.z=nz;}else F.vx=F.vz=0;
  if(jumpY>0)return;swingFly=null;const d=Math.hypot(pos.x-F.x0,pos.z-F.z0),best=stats.swingBest||0;stats.swingJumps=(stats.swingJumps||0)+1;sfxBump();
  if(d>best+.05){stats.swingBest=d;say('你從鞦韆上飛出去，落在 '+d.toFixed(1)+' 公尺遠的地方。'+(best?'新紀錄！（之前是 '+best.toFixed(1)+' 公尺）':'這是你的第一個紀錄。盪得越高、在往前最快的時候放手，跳得越遠。'));}
  else say('你跳了 '+d.toFixed(1)+' 公尺。（最遠紀錄 '+best.toFixed(1)+' 公尺）');}
function valetStep(){if(!valet.swap)return;valet.swap=false;const r=rides[0],c=valet;
  r.away=false;r.x=c.x;r.z=c.z;r.h=c.h;r.v=0;r.g.position.set(c.x,0,c.z);r.g.rotation.set(0,c.h,0);r.g.visible=true;
  c.on=false;c.g.visible=false;c.tag.hidden=true;c.t=1e9;c.dwell=0;sfxDoor(c.x,c.z);
  say('修車廠的人把你的車開來了，停在路邊。對方把鑰匙交給你，自己走回去了。走過去按 F 上車。');}
// a neighbour fed up with waiting for the bus takes the taxi to work (only when it is free and you are not about to use it)
// the neighbour in the back of the taxi: you can see who it is through the windows (their clothes, skin and hair)
function taxiPax(c){const P=c.pax;if(!P)return;const mine=onBus===c,n=mine?me:c.npcIn&&(c.drop||c.paxN)||null;P.visible=!!n&&c.on;   // you, riding: the camera follows from behind, so you see yourself in the back too
  if(n&&P.userData.n!==n){P.userData.n=n;const U=P.userData;
    if(mine){const Q=me.mats;U.top.color.copy(Q.top.color);U.skin.color.copy(Q.skin.color);U.hair.color.copy(Q.hair.color);U.long.visible=hairIdx===3;P.position.y=0;stats.taxiSeen=(stats.taxiSeen||0)+1;}
    else{U.top.color.setHex(n.o.top);U.skin.color.setHex(n.o.skin);U.hair.color.setHex(n.o.hair);U.long.visible=!!n.o.long;P.position.y=n.o.kid?-.12:0;}}
  if(!n)P.userData.n=null;}
function npcHail(n,A){if(n.taxiDay===day)return;n.taxiDay=day;if(taxi.on||taxi.t<1e8||onBus===taxi||typhoonNow()||power.out&&Math.random()<.5)return;
  taxi.busDir=A.bus;taxi.stopX=kerbX(n.pos.x,A.bus)+A.bus*taxi.hl;taxi.served=false;taxi.dest=null;taxi.sideZ=null;taxi.sidePick=false;taxi.sideN=false;taxi.fare=n;taxi.npcIn=false;taxi.t=0;
  react(n,['公車怎麼還不來…要遲到了，叫計程車好了！','等好久喔，我還是坐計程車吧。','來不及了！計程車～'][people.indexOf(n)%3],2.6,'wave');
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25)say('🚕 '+n.o.name+'等不到公車，舉手招了一台計程車。');}
// someone who went off by taxi comes home by taxi too (when it is free): it pulls up at the same bus stop and lets them out
function taxiBack(n,A){if(taxi.drop===n)return true;if(!A||!A.bus||A.bus===2||taxi.on||taxi.t<1e8||onBus===taxi||typhoonNow())return false;
  taxi.busDir=A.bus;taxi.stopX=kerbX(A.ap[0],A.bus)+A.bus*taxi.hl;taxi.served=false;taxi.dest=null;taxi.sideZ=null;taxi.sidePick=false;taxi.sideN=false;taxi.fare=null;taxi.drop=n;taxi.npcIn=true;taxi.t=0;return true;}
function taxiStopped(c){
  if(c.drop){const n=c.drop;c.drop=null;c.npcIn=false;c.paxN=null;c.dwell=2.5;n.byTaxi=false;n.hidden=false;n.root.visible=true;stats.npcTaxiBack=(stats.npcTaxiBack||0)+1;
    if(Math.hypot(c.x-pos.x,c.z-pos.z)<20)say(n.o.name+'坐計程車回來了。');return;}
  if(c.fare){const n=c.fare;c.fare=null;   // picking up a neighbour: they get in and it drives off
    if(!n.hidden&&n.phase==='at'&&ACT[n.act]&&ACT[n.act].bus&&Math.hypot(n.pos.x-c.x,n.pos.z-c.z)<7){n.hidden=true;n.root.visible=false;n.tag.hidden=true;c.npcIn=true;c.paxN=n;c.dwell=2.5;n.byTaxi=true;stats.npcTaxi=(stats.npcTaxi||0)+1;
      if(Math.hypot(c.x-pos.x,c.z-pos.z)<20)say(n.o.name+'坐上計程車走了。');}
    else c.dwell=.5;return;}
  if(onBus===c&&c.dest){const nm=c.dest;c.dest=null;leaveBus();if(!onBus){say('到'+nm+'了。司機說：「謝謝，慢走！」');taxiHello(c);taxiTipMenu(c);}}
  else if(onBus!==c)say('計程車停在你旁邊了。走過去按 F 上車（它會等你一下）。');}
function taxiMenu(line){const c=onBus,el=$('talk');if(!c||!c.taxi){el.hidden=true;return;}el.hidden=false;el.textContent='';talkN=null;   // (out of the taxi already: a button left over from its menu does nothing)
  const h=document.createElement('strong');h.textContent='計程車司機';const p=document.createElement('p');p.textContent=line||(taxiNight()?(clock<6?'早安！這麼早就出門啊。現在還是夜間時段，車資加兩成喔。':'晚安！這麼晚還在外面啊。現在是夜間時段，車資加兩成喔。')+(taxiReg()?'老客人打九折！':'')+'要去哪裡？你有 $'+cash+'。':(taxiReg()?'又是你！老客人車資打九折。':'你好！')+'要去哪裡？你有 $'+cash+'。');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{if(onBus!==c){el.hidden=true;stats.taxiStale=(stats.taxiStale||0)+1;return;}fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  const H14=houses.find(h=>h.lot.forSale),dests=homeOwned&&H14?[['回家（'+H14.no+' 號）',H14.front.x]].concat(TAXI_TO):TAXI_TO;
  const onSide=c.x>JX0&&c.z>ST.z1+4;
  if(onSide){for(const D of TAXI_SIDE.filter(D=>Math.abs(D[1]-c.z)>9).concat(dests)){const side=TAXI_SIDE.includes(D),fare=taxiFare(10+Math.round((side?Math.abs(D[1]-c.z):c.z-ST.z1+Math.abs(D[1]-JX0))*.4));   // picked up on the side street: further down it, or back up to the main street
      add(D[0]+' $'+fare,()=>{if(cardShort(fare)){taxiMenu('錢不夠喔，去'+D[0]+'要 $'+fare+'，你只有 $'+cash+'。');return;}
        cash-=fare;sfxCoin();c.dest=D[0];c.dwell=.6;el.hidden=true;taxiTrips++;stats.taxiSide=(stats.taxiSide||0)+1;
        if(side&&D[1]>c.z){c.sideZ=D[1];c.served=true;say('司機：「好，去'+D[0]+'，往前一點就到。」車錢 $'+fare+taxiPaid(fare)+'。');}
        else if(side){taxiNorth(c,['',JX0-10]);c.sideZ=D[1];c.sideN=true;c.served=true;say('司機：「好，去'+D[0]+'。」計程車在路上迴轉，往北開，停在對面的路邊。車錢 $'+fare+taxiPaid(fare)+'。');}
        else{taxiNorth(c,D);say('司機：「好，去'+D[0]+'。」計程車在路上迴轉，開回大馬路。車錢 $'+fare+taxiPaid(fare)+'。');}});}
    add('不坐了',()=>{el.hidden=true;leaveBus();});return;}
  for(const D of TAXI_SIDE){const fare=taxiFare(10+Math.round((Math.abs(JX0-c.x)+D[1]-ST.z1)*.4));         // down the side street: the taxi turns right at the junction (it goes round the end of the street first if it is heading west)
    add(D[0]+' $'+fare,()=>{if(cardShort(fare)){taxiMenu('錢不夠喔，去'+D[0]+'要 $'+fare+'，你只有 $'+cash+'。');return;}
      cash-=fare;sfxCoin();c.dest=D[0];c.sideZ=D[1];c.served=true;c.dwell=.6;el.hidden=true;taxiTrips++;stats.taxiSide=(stats.taxiSide||0)+1;
      if(c.busDir>0)taxiSideRoute(c);
      say('司機：「好，去'+D[0]+'，到路口右轉。」車錢 $'+fare+taxiPaid(fare)+(c.busDir>0?'':'。計程車現在往西開，會先開到街尾掉頭')+'。');});}
  for(const D of dests){const far=Math.abs(D[1]-c.x);if(far<9)continue;const fare=taxiFare(10+Math.round(far*.4));
    add(D[0]+' $'+fare,()=>{if(cardShort(fare)){taxiMenu('錢不夠喔，去'+D[0]+'要 $'+fare+'，你只有 $'+cash+'。');return;}
      cash-=fare;sfxCoin();const ahead=(D[1]-c.x)*c.busDir>6,fd=ahead?c.busDir:-c.busDir;c.dest=D[0];c.stopX=kerbX(D[1],fd)+fd*c.hl;c.served=false;c.dwell=.6;el.hidden=true;taxiTrips++;
      say('司機：「好，去'+D[0]+'。」車錢 $'+fare+taxiPaid(fare)+(ahead?'':'。那個地方在後面，計程車會先開到街尾掉頭')+'。');});}
  add('不坐了',()=>{el.hidden=true;leaveBus();});}
let taxiTrips=0,taxiHelloAt=-1e9;
// a tip for the driver, right after you get out (the offer goes away once the taxi has pulled off); the driver remembers it next ride
let taxiTipC=null,taxiTipped=false;
function taxiTipMenu(c){if(cash<3)return;const el=$('talk');el.hidden=false;el.textContent='';talkN=null;taxiTipC=c;
  const h=document.createElement('strong');h.textContent='計程車司機';const p=document.createElement('p');p.textContent='車錢付過了。要給司機一點小費嗎？（不給也沒關係）你有 $'+cash+'。';el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{taxiTipC=null;el.hidden=true;fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  for(const t of[3,5])if(cash>=t)add('給小費 $'+t,()=>{cash-=t;sfxCoin();taxiTipped=true;stats.taxiTips=(stats.taxiTips||0)+1;stats.taxiTipSum=(stats.taxiTipSum||0)+t;
    say(t>=5?'司機笑得好開心：「哇，謝謝你！祝你今天一切順利！」':'司機笑著說：「謝謝你！下次再坐喔。」');});
  if(cash>=3)add('請司機等我一下（$3，最多 1 分鐘）',()=>{cash-=3;sfxCoin();c.dwell=60;c.waitMe=true;c.askN=null;c.askT=0;c.askDone=false;stats.taxiWait=(stats.taxiWait||0)+1;
    say('司機說：「好，我在這裡等你一分鐘，回來按 F 上車就好。」');});
  add('不用了，謝謝',()=>say('司機揮揮手：「好，慢走喔！」'));}
function taxiTipStep(c,dt){if(c.waitMe&&onBus!==c&&c.dwell>0)taxiAskStep(c,dt||0);
  if(c.waitMe){if(onBus===c){c.waitMe=false;stats.taxiWaitBack=(stats.taxiWaitBack||0)+1;}else if(c.dwell<=0||!c.on){c.waitMe=false;if(Math.hypot(c.x-pos.x,c.z-pos.z)<40)say('計程車等了一分鐘，你沒回來，司機只好開走了。');}}
  if(taxiTipC!==c)return;if(onBus===c||Math.hypot(c.x-pos.x,c.z-pos.z)>12||!c.on){taxiTipC=null;const el=$('talk');if(!el.hidden&&el.querySelector('strong')?.textContent==='計程車司機'){el.hidden=true;if(onBus!==c&&!c.waitMe)say('計程車開走了。');}}}
// while it waits for you, a neighbour walking past asks if it is free; the driver says no, it is waiting for someone (once a wait)
function taxiAskStep(c,dt){if(c.askDone)return;const near=Math.hypot(c.x-pos.x,c.z-pos.z)<30;
  if(!c.askN){if(c.dwell>57)return;const n=people.find(m=>!m.hidden&&!m.o.kid&&!m.guard&&!m.visitor&&!m.lie&&!m.react&&!m.riding&&!m.onRoof&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-c.x,m.pos.z-c.z)<7);
    if(n){c.askN=n;c.askT=2.6;react(n,'計程車！請問有空嗎？',2.4,'wave');}return;}
  if((c.askT-=dt)>0)return;const n=c.askN;c.askDone=true;stats.npcTaxiNo=(stats.npcTaxiNo||0)+1;
  if(near)say('🚕 司機對'+n.o.name+'說：「不好意思，我在等一位客人喔。」');n.react=null;react(n,n.like>=2&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<12?'原來是在等你啊！那我走路好了。':'喔，好，那我走路好了。',2.4);}
// the top-left line while the taxi waits for you to come back
const taxiWaitText=()=>{const c=taxi;return c&&c.waitMe&&onBus!==c&&c.dwell>0?'🚕 計程車在等你（還有 '+Math.ceil(c.dwell)+' 秒，回去按 F 上車）':'';};
// getting out of a taxi where someone you know is standing about: they notice (once a minute at most)
function taxiHello(c){const now=performance.now()/1000;if(now-taxiHelloAt<60)return;
  const n=people.filter(m=>!m.hidden&&!m.lie&&!m.react&&!m.riding&&!m.onRoof&&!roomAt(m.pos.x,m.pos.z)&&m.like>-1&&Math.hypot(m.pos.x-c.x,m.pos.z-c.z)<9).sort((a,b)=>Math.hypot(a.pos.x-c.x,a.pos.z-c.z)-Math.hypot(b.pos.x-c.x,b.pos.z-c.z))[0];if(!n)return;
  taxiHelloAt=now;const late=clock>=22||clock<5;
  const line=n.o.kid?'哇！你坐計程車耶！好酷！':n.guard?(late?'這麼晚才回來啊，路上小心。':'坐計程車啊？下車要看後面有沒有機車喔。'):late?'這麼晚才回來啊？早點休息喔。':n.like>=2?'坐計程車回來啊？好享受喔！':'喔，你回來啦。';
  react(n,line,2.4,n.o.kid?'wave':null);n.react.at={pos};stats.taxiHello=(stats.taxiHello||0)+1;}
// the driver makes a little small talk on the way: what about depends on the weather, the hour and how often you ride (at most three things a ride)
function taxiChat(c,dt){if(onBus!==c||!c.dest){c.chatT=3.5;c.chatN=0;c.chatSaid=null;return;}
  if(c.chatN>=3||(c.chatT-=dt)>0)return;c.chatT=14;
  const L=[];if(taxiTipped&&!c.chatN){taxiTipped=false;L.push('上次你給我小費，我還記得喔！謝謝你。');}else if(taxiTrips>=4&&!c.chatSaid)L.push('又是你！常客耶，謝謝捧場。');
  if(fwOn)L.push('你看，煙火！週末晚上就是熱鬧。');if(rainOn)L.push('這種雨天，大家都想坐計程車，我今天跑不停。');
  if(taxiNight())L.push(clock<6?'天快亮了，再跑幾趟我就要收工了。':'這麼晚了，路上都沒什麼車。','開夜車要特別小心，你也早點休息喔。');
  else if(clock>=7&&clock<9&&!isWeekend())L.push('早上這個時間，大家都在趕上班上學。');
  else if(dark<.3&&clock>=16.5)L.push('等一下太陽下山，海邊整片都是橘色的，很漂亮。');
  L.push('你住這條街嗎？我常常來這邊載客。','坐好喔，安全帶繫一下。','這條街的人都很好，常常有人跟我打招呼。');
  const fresh=L.filter(t=>!(c.chatUsed||(c.chatUsed=[])).includes(t)||t.startsWith('上次你給我小費')),t=(fresh.length?fresh:L)[c.chatN===0?0:Math.floor(Math.random()*(fresh.length||L.length))];
  c.chatUsed.push(t);if(c.chatUsed.length>8)c.chatUsed.shift();c.chatSaid=t;c.chatN++;stats.taxiChat=(stats.taxiChat||0)+1;say('🚕 司機：「'+t+'」');}
// the top-left line while you ride the taxi: where to, and roughly how far is left (along the roads, so it can go up while it turns round first)
function taxiLeftText(){const c=taxi;if(onBus!==c||!c.dest)return null;
  const side=c.sideZ!=null,tx=side?(c.sideN?LN.n:LN.s):c.stopX,tz=side?c.sideZ:c.z,back=!side&&(c.stopX-c.x)*c.busDir<0;
  const ex=c.busDir*76,d=back?Math.abs(ex-c.x)+Math.abs(ex-tx):Math.abs(tx-c.x)+Math.abs(tz-c.z),m=   // going the wrong way first: out to the end of the street (where it turns round) and back
Math.max(5,Math.round(d/5)*5);
  return'🚕 坐計程車去'+c.dest+' · '+(c.uturn?'正在迴轉 · ':'')+(d<8&&!back?'快到了':'還有大約 '+m+' 公尺'+(back?'（先到街尾掉頭）':''));}
const taxiNight=()=>clock>=22||clock<6;                                                         // late at night the meter runs at the night rate: two tenths more
let taxiDisc=false;const taxiReg=()=>taxiTrips>=10;                                               // ten rides in, the drivers know you: one tenth off
const taxiFare=f=>{taxiDisc=taxiReg();const n=taxiNight()?f*1.2:f;return taxiDisc?Math.round(n*.9):Math.round(n);};
function taxiPaid(fare){const t=[];if(taxiNight()){stats.taxiNight=(stats.taxiNight||0)+1;stats.taxiNightExtra=(stats.taxiNightExtra||0)+fare-Math.round(fare/1.2);t.push('含夜間加成');}
  if(taxiDisc){stats.taxiDisc=(stats.taxiDisc||0)+1;stats.taxiSaved=(stats.taxiSaved||0)+Math.round(fare/.9)-fare;t.push('常客打九折');}return t.length?'（'+t.join('、')+'）':'';}
const TAXI_SIDE=[['支線街的公車站',SIDE_STOP],['夕陽小學和夕陽公寓',SCHOOL.z-1.5]];   // where on the side street the taxi will stop (a z on its southbound lane)
function taxiSideRoute(c){const R=ROUTES.eastSouth;let wi=1;while(wi<R.length-1&&R[wi][0]<c.x+2&&R[wi][1]<ST.z1)wi++;c.route=R;c.stops=STOPS.eastSouth;c.wi=wi;}   // switch onto the turning route from wherever it is now
function taxiNorth(c,D){const nd=D[1]<JX0?-1:1,nm=nd<0?'northLeft':'northRight';c.route=ROUTES[nm];c.stops=STOPS[nm];c.wi=1;c.v=0;c.busDir=nd;c.stopX=kerbX(D[1],nd)+nd*c.hl;c.served=false;c.sideZ=null;c.sideN=false;c.dir=0;
  c.uturn={th:0,z0:c.z,wait:0};stats.taxiUturn=(stats.taxiUturn||0)+1;}   // turn round in the side street (see taxiTurnStep) and head back up to the main street, then left or right
// the U-turn itself: once the northbound lane is clear, the taxi swings across in a half loop (about three seconds), indicating left
function taxiTurnStep(c,dt){const U=c.uturn,R=(LN.n-LN.s)/2,cx=LN.s+R,E=1.5;
  if(U.th===0){const busy=cars.some(o=>o!==c&&o.on&&Math.abs((o.X==null?o.x:o.X)-LN.n)<1.7&&o.z>U.z0-5&&o.z<U.z0+18)||!onBus&&Math.abs(pos.x-LN.n)<2&&Math.abs(pos.z-U.z0-R*E)<4;
    if(busy){U.wait+=dt;c.v=0;if(U.wait>.5&&!U.told&&onBus===c){U.told=true;say('司機打方向燈，等對面車道的車過去再迴轉。');}carBlink(c,-1);return;}}
  U.th=Math.min(Math.PI,U.th+dt*1.05);const t=U.th;
  c.x=cx-R*Math.cos(t);c.z=U.z0+R*E*Math.sin(t);c.h=Math.atan2(-R*E*Math.cos(t),R*Math.sin(t));c.v=2.2;c.X=c.x;c.Z=c.z;c.off=0;c.dir=0;
  carBlink(c,-1);c.g.position.set(c.x,0,c.z);c.g.rotation.y=c.h;if(typeof spinWheels==='function')spinWheels(c,2.2,dt,1);
  c.box[0]=c.x-2.2;c.box[1]=c.x+2.2;c.box[2]=c.z-2.2;c.box[3]=c.z+2.2;
  if(t>=Math.PI){c.uturn=null;carBlink(c,0);c.x=LN.n;c.z=U.z0;c.h=Math.PI/2;c.v=1.5;}}
function taxiSideStep(c,fz,pz0){if(c.sideZ==null||c.dwell>0)return 1e9;let d;   // pulling up on the side street (southbound lane, or northbound after turning round)
  if(c.sideN){if(fz>-.9||Math.abs(c.x-LN.n)>=1.5)return 1e9;d=pz0-(c.sideZ-c.hl);}else{if(fz<.9||Math.abs(c.x-LN.s)>=1.5)return 1e9;d=c.sideZ+c.hl-pz0;}
  if(c.v<.15&&Math.abs(d)<1.4){c.sideZ=null;c.sideN=false;const pick=c.sidePick&&onBus!==c;c.sidePick=false;c.dwell=onBus===c?3:pick?25:6;sfxDoor(c.x,c.z);taxiStopped(c);return 0;}
  return d>-1?d+1.3:1e9;}
// --- petrol: stop beside the pump and fill up; you pay for what goes in ---
const PUMP=WORLD.outdoor.find(o=>o.type==='pump');   // the old one by the park: also washing, painting and tuning
const PUMPS=[PUMP,...GAS_PUMPS.map(([x])=>({x,z:GAS.z}))];
const pumpBy=r=>PUMPS.find(p=>Math.hypot(r.x-p.x,r.z-p.z)<5);
function atPump(){const r=ride;return!!r&&!!r.S.tank&&Math.abs(r.v)<.6&&!!pumpBy(r);}
const atOldPump=()=>atPump()&&pumpBy(ride)===PUMP;
function oldPumpOnly(){say('這裡只能加油。洗車、噴漆和改裝要到公園西邊那台舊加油機。');}
function refuel(){const r=ride||rides.find(q=>q.S.tank&&pumpBy(q));
  if(!r||!r.S.tank||!pumpBy(r)){say('要先把車子或機車停在加油機旁邊（5 公尺內）才能加油。');return;}
  if(Math.abs(r.v)>=.6){say('先停好再加油。');return;}
  const need=1-r.fuel,cost=Math.ceil(need*r.S.full);if(cost<1){say(r.S.name+'的油是滿的。');return;}
  if(cardShort(cost)&&cash<1){say('你沒有錢加油。先去做任務賺錢吧。');return;}
  const pay=Math.min(cost,cash);r.fuel=Math.min(1,r.fuel+pay/r.S.full);cash-=pay;sfxCoin();actKey='';
  say(pay<cost?'你的錢只夠加一部分：花了 $'+pay+'，'+r.S.name+'的油現在 '+Math.round(r.fuel*100)+'%。':'加滿了！花了 $'+pay+'。');}
// --- tuning your car at the pump: a stronger engine (two steps) and a thriftier one ---
const carUp={eng:0,eco:0},PUMP_LEFT=.3;let carDmg=0,motoDmg=0;let carKind='sedan';
let insUntil=-1,insTold=-1;const insured=()=>day<insUntil;
// safe driving: every metre you drive your own car without a crash, a red light or making someone slam on the brakes counts; 2 km of it halves the next insurance
const SAFE_M=2000;let safeM=0,spdT=0;const insPrice=()=>safeM>=SAFE_M?20:40;
function safeAdd(m){const was=safeM;safeM+=m;if(was<SAFE_M&&safeM>=SAFE_M){stats.safeRuns=(stats.safeRuns||0)+1;sfxCoin();say('🚗 安全駕駛 2 公里！沒撞車、沒闖紅燈、沒害別人急煞。保險公司說：下次買汽車保險只要 $20（打 5 折）。');}}
function safeBreak(why){if(safeM<=0)return;const had=safeM;safeM=0;stats.safeBroken=(stats.safeBroken||0)+1;if(had>=300)setTimeout(()=>say('安全駕駛的紀錄歸零了（'+why+'）。本來已經開了 '+(had>=SAFE_M?'超過 2 公里':Math.round(had)+' 公尺')+'。'),1800);}   // a moment later, so the patrolman's or the driver's words are not covered   // car insurance from the pump: 7 days; it pays the tow fee and half of what you owe for denting a neighbour's car

// four body styles for your own car. Each one is good at something: the hatchback sips fuel, the pickup earns more on deliveries, the van earns more carrying people.
const CAR_SHOP={sedan:['轎車',100,'什麼都還可以'],hatch:['掀背車',180,'省油：一箱油多跑 25%'],pickup:['貨卡',320,'送貨多賺四成'],van:['廂型車',320,'載客多賺三成'],sport:['跑車',900,'極速多 25%、加速多 35%，可是比較耗油（一箱少跑兩成）']};
function setCarKind(k){if(!CAR_SHOP[k])k='sedan';const r=rides[0],old=r.g,m=carMesh(PAINTS[paintIdx][0],k);paxMesh(m,m.seatX+.15);m.g.position.copy(old.position);m.g.rotation.copy(old.rotation);scene.remove(old);
  Object.assign(r,m);carKind=k;r.rider.visible=ride===r;rigRide(r);wear(outfit);setHair(hairIdx,hairCol);applyTune();showDirt();}
                                     // carDmg: 0 = as new, 1 = a wreck that barely moves
function applyTune(){const r=rides[0],B=SPEC.car,k=1-.45*carDmg;const sp=carKind==='sport';r.S=Object.assign({},B,{max:B.max*(1+.16*carUp.eng)*k*(sp?1.25:1),acc:B.acc*(1+.2*carUp.eng)*k*(sp?1.35:1),tank:B.tank*(1+.6*carUp.eco)*(carKind==='hatch'?1.25:sp?.8:1)});
  r.paint.roughness=.35+.5*carDmg;r.paint.metalness=.4*(1-carDmg);}
// the motorbike wears out the same way as the car: a damaged one is slower, and the old pump can put it right
function motoTune(){const k=1-.45*motoDmg;for(const r of rides)if(r.kind==='moto'&&!r.scoot)r.S=Object.assign({},SPEC.moto,{max:SPEC.moto.max*k,acc:SPEC.moto.acc*k});}
// the scooter wears out by itself; nothing that happens to the old motorbike touches it
function scootTune(r){const k=1-.45*r.dmg;r.S=Object.assign({},SPEC.scoot,{max:SPEC.scoot.max*k,acc:SPEC.scoot.acc*k});}
// the sports car wears out by itself too
// (the yard's two cars: sports car and pickup)
function sportTune(r){const k=1-.45*r.dmg,B=SPEC[r.shop];r.S=Object.assign({},B,{max:B.max*k,acc:B.acc*k});r.paint.roughness=.35+.5*r.dmg;r.paint.metalness=.4*(1-r.dmg);}
function sportCrash(v,quiet,r){r.dmg=Math.min(1,r.dmg+(v-4)/40);sportTune(r);if(!quiet)say(r.say.hit(Math.round((1-r.dmg)*100)));}
function motoCrash(v,quiet,r){if(r&&r.scoot){r.dmg=Math.min(1,r.dmg+(v-4)/40);scootTune(r);if(!quiet)say('碰！速克達撞壞了一些（車況 '+Math.round((1-r.dmg)*100)+'%）。撞得越快，壞得越多。');return;}
  const d0=motoDmg;motoDmg=Math.min(1,motoDmg+(v-4)/40);motoTune();if(quiet)return;
  if(d0<.6&&motoDmg>=.6)say('機車撞得太嚴重，引擎開始冒煙了！機車會越來越跑不動。把它騎到修車廠找阿坤修。');
  else say('碰！撞得很大力，機車撞壞了一些（車況 '+Math.round((1-motoDmg)*100)+'%）。撞得越快，壞得越多。可以騎到修車廠找阿坤修。');}
function motoFixMenu(line){const own=ride&&ride.shop?ride:null,T=own&&own.say,sc=!!own&&!T,dmg=own?own.dmg:motoDmg,rate=T?T.rate:60,el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent=T?T.title:'機車修理';const p=document.createElement('p');
  p.textContent=line||(T?T.cond(Math.round((1-dmg)*100)):(sc?'速克達車況 ':'機車車況 ')+Math.round((1-dmg)*100)+'%。你有 $'+cash+'。（加油機最多修到 70%，要全好去修車廠找阿坤。）');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(dmg>PUMP_LEFT+.005){const c=Math.max(5,Math.ceil((dmg-PUMP_LEFT)*rate));add((T?T.fix:'修機車（最多修到 70%）$')+c,()=>{if(!atOldPump()||(own?ride!==own:ride.kind!=='moto')){el.hidden=true;say(T?T.park:'要把機車停在舊加油機旁邊才能修。');return;}
    if(cardShort(c)){motoFixMenu('錢不夠，這個要 $'+c+'，你只有 $'+cash+'。');return;}cash-=c;if(own){own.dmg=PUMP_LEFT;(T?sportTune:scootTune)(own);}else{motoDmg=PUMP_LEFT;motoTune();}sfxCoin();noise(.5,300,.8,.2);motoFixMenu('修到 70% 了。要修到跟新的一樣，去修車廠找阿坤。 你還有 $'+cash+'。');});}
  add('關掉',()=>{el.hidden=true;});}
// a car at 70% or worse shows it: darker, crooked panels sit where the bonnet was (rebuilt when you change body style)
function dentStep(){dentOn(rides[0],carDmg,carKind);dentOn(sportsCar,sportsCar.dmg,'sport');dentOn(truck,truck.dmg,'pickup');}
function dentOn(r,dmg,kind){let dent=r.dent;if(!(dmg>.3)){if(dent)dent.visible=false;return;}
  if(!dent||dent.userData.kind!==kind){if(dent&&dent.parent)dent.parent.remove(dent);const K=CAR_KIND[kind]||CAR_KIND.sedan,van=!!K.van,x0=K.f0+.04,x1=van?1.95:1.9,y0=(van?.98:.93)+.075,y1=(van?.97:.84)+.08,L=Math.hypot(x1-x0,y1-y0);
    const m=new THREE.MeshStandardMaterial({roughness:.85,metalness:.15}),part=(w,d,x,y,z,ry,rz)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,.035,d),m);b.position.set(x,y,z);b.rotation.set(0,ry,rz);dent.add(b);};
    dent=r.dent=new THREE.Group();dent.userData.kind=kind;const s=Math.atan2(y1-y0,x1-x0),cx=(x0+x1)/2,cy=(y0+y1)/2;
    part(L,.72,cx,cy+.045,-.36,.07,s+.09);part(L,.72,cx,cy+.02,.37,-.05,s-.05);part(.05,1.3,cx+.02,cy+.035,0,.22,s);dent.userData.m=m;}
  if(dent.parent!==r.g)r.g.add(dent);dent.visible=true;dent.userData.m.color.copy(r.paint.color).multiplyScalar(.42);}
// at 0% the engine is dead: the throttle does nothing until 阿坤 gets it going again (ask on the phone) or it is repaired
const engDead=r=>r.kind==='car'?(r.shop?r.dmg:carDmg)>=.995:r.kind==='moto'&&(r.scoot?r.dmg:motoDmg)>=.995;let deadSaidAt=-1e9;
function deadSay(r){deadSaidAt=performance.now();say(r.say?(r.demo?r.say.deadTrial:r.say.dead):r.scoot?(r.demo?'引擎熄火了！試騎的速克達發不動了。下車就好，阿福會把它牽回車行修好。':'引擎熄火了！車況掉到 0，速克達發不動。拿出手機打給修車廠，請阿坤來急救。'):r.kind==='car'?'引擎熄火了！車況掉到 0，車子發不動。拿出手機打給修車廠，請阿坤來急救。':'引擎熄火了！車況掉到 0，機車發不動。拿出手機打給修車廠，請阿坤來急救。');}
const smoke=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:0x2a2a30}));m.visible=false;scene.add(m);smoke.push({m,t:9});}
let smokeT=0,motoSmokeT=0,scootSmokeT=0,sportSmokeT=0,truckSmokeT=0;
function puffAt(r,off,y){const s=smoke.find(q=>q.t>1.6);if(s){s.t=0;s.m.position.set(r.x+Math.cos(r.h)*off+rnd(-.15,.15),y,r.z-Math.sin(r.h)*off+rnd(-.15,.15));s.m.visible=true;}}
function smokeStep(dt){const r=rides[0];dentStep();if(carDmg>=.6&&Math.hypot(r.x-pos.x,r.z-pos.z)<60){smokeT-=dt;if(smokeT<=0){smokeT=.45-.2*carDmg;puffAt(r,1.5,.95);}}
  if(sportsCar.dmg>=.6&&Math.hypot(sportsCar.x-pos.x,sportsCar.z-pos.z)<60){sportSmokeT-=dt;if(sportSmokeT<=0){sportSmokeT=.45-.2*sportsCar.dmg;puffAt(sportsCar,1.5,.9);}}
  if(truck.dmg>=.6&&Math.hypot(truck.x-pos.x,truck.z-pos.z)<60){truckSmokeT-=dt;if(truckSmokeT<=0){truckSmokeT=.45-.2*truck.dmg;puffAt(truck,1.7,1.05);}}
  if(scooter.dmg>=.6&&Math.hypot(scooter.x-pos.x,scooter.z-pos.z)<60){scootSmokeT-=dt;if(scootSmokeT<=0){scootSmokeT=.6-.2*scooter.dmg;puffAt(scooter,.25,.55);}}
  const m=motoDmg>=.6&&rides.find(q=>q.kind==='moto');if(m&&Math.hypot(m.x-pos.x,m.z-pos.z)<60){motoSmokeT-=dt;if(motoSmokeT<=0){motoSmokeT=.6-.2*motoDmg;puffAt(m,.3,.6);}}
  for(const s of smoke){if(s.t>1.6)continue;s.t+=dt;s.m.position.y+=dt*1.1;s.m.position.x+=windX*dt*.15;s.m.position.z+=windZ*dt*.15;{const k=s.t/1.6;s.m.scale.setScalar(Math.max(.02,(.5+k*1.6)*(1-k*k)));}if(s.t>1.6)s.m.visible=false;}}
function tuneMenu(line){const r=rides[0];if(Math.hypot(r.x-PUMP.x,r.z-PUMP.z)>=5){say('要把車子停在加油機旁邊才能改裝。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='車子改裝';const p=document.createElement('p');
  p.textContent=line||'車況 '+Math.round((1-carDmg)*100)+'%。'+(carDirt>.7?'車子很髒。':carDirt>.3?'車子有點髒。':'車子很乾淨。')+'引擎：第 '+carUp.eng+' 級（最多 2 級）。省油裝置：'+(carUp.eco?'已安裝':'還沒裝')+'。你有 $'+cash+'。'+(carDmg>.02?'（加油機最多修到 70%，要全好去修車廠找阿坤。）':'');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  const buy=(cost,fn,msg)=>{if(cardShort(cost)){tuneMenu('錢不夠，這個要 $'+cost+'，你只有 $'+cash+'。');return;}cash-=cost;fn();applyTune();sfxCoin();noise(.5,300,.8,.2);tuneMenu(msg+' 你還有 $'+cash+'。');};
  if(insured())add('🛡️ 汽車保險：還有 '+(insUntil-day)+' 天（拖吊費全免、撞到鄰居的車只賠一半）',()=>tuneMenu('保險還有 '+(insUntil-day)+' 天。到期前再來續保就好。'));
  else{const pr=insPrice();add('🛡️ 買汽車保險 7 天 $'+pr+(pr<40?'（安全駕駛打 5 折！）':'')+'（拖吊費全免、撞到鄰居的車只賠一半）',()=>buy(pr,()=>{insUntil=day+7;stats.insBought=(stats.insBought||0)+1;if(pr<40){safeM=0;stats.insDiscount=(stats.insDiscount||0)+1;}},'保好了！接下來 7 天，車子被拖吊不用付拖吊費，撞凹鄰居的車也只要賠一半。'));}
  if(!insured()&&safeM<SAFE_M)add('🚗 安全駕駛：已經開了 '+Math.round(safeM)+' / '+SAFE_M+' 公尺（開滿 2 公里，保險打 5 折）',()=>tuneMenu('不要撞車、不要闖紅燈、不要切到別人前面害他急煞，開滿 2 公里，買保險就只要 $20。'));
  if(carDirt>.1)add('洗車 $8',()=>buy(8,()=>{carDirt=0;showDirt();sparkle(rides[0].x,rides[0].z,rides[0].h);noise(1.2,1800,.5,.1);},'嘩啦啦——洗好了！車子亮晶晶，載客人的時候他們會多給小費。'));
  if(carDmg>PUMP_LEFT+.005){const c=Math.max(5,Math.ceil((carDmg-PUMP_LEFT)*90));add('修車（最多修到 70%）$'+c,()=>buy(c,()=>{carDmg=PUMP_LEFT;},'修到 70% 了。要修到跟新的一樣，開到修車廠找阿坤。'));}
  if(carUp.eng<2){const c=carUp.eng?260:160;add('升級引擎（第 '+(carUp.eng+1)+' 級）$'+c,()=>buy(c,()=>{carUp.eng++;},'引擎換好了！車子加速更快、最高速度更高（大約 '+Math.round(SPEC.car.max*(1+.16*(carUp.eng+1))*3.6)+' km/h）。'));}
  if(!carUp.eco)add('省油裝置 $120',()=>buy(120,()=>{carUp.eco=1;},'裝好了！同樣一箱油可以多開六成的路。'));
  for(const k in CAR_SHOP){if(k===carKind)continue;const C=CAR_SHOP[k];add('換成'+C[0]+'（'+C[2]+'）$'+C[1],()=>buy(C[1],()=>{setCarKind(k);},'換好了！你的車現在是'+C[0]+'。'+C[2]+'。'));}
  add('關閉',()=>{el.hidden=true;});}
// --- the time trial: from the flag, through the glowing gates in order, as fast as you can ---
const FLAG=WORLD.outdoor.find(o=>o.type==='flag');
const RACE=[[-8,11.3],[20,11.3],[42,11.3],[52.6,24],[52.6,46],[52.6,24],[42,7.8],[10,7.8],[-28,7.8]];
const gate=new THREE.Mesh(new THREE.TorusGeometry(2.6,.14,8,28),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2,.4),transparent:true,opacity:.85,fog:false}));gate.visible=false;scene.add(gate);
const MEDAL=[[38,'金牌 🥇',80],[50,'銀牌 🥈',50],[70,'銅牌 🥉',25]];let raceBest=0,seaBest=0,jetBest=0;
// a second course out on the water, for the boat: it starts by the buoy off the end of the pier
const SEA_START=[22.8,-27.5],SEA_RACE=[[38,-34],[58,-52],[40,-74],[5,-66],[-18,-42],[2,-27],[20,-29]],SEA_MEDAL=[[30,'金牌 🥇',90],[42,'銀牌 🥈',60],[60,'銅牌 🥉',30]],JET_MEDAL=[[21,'金牌 🥇',100],[27,'銀牌 🥈',65],[36,'銅牌 🥉',35]];   // the jet ski runs the same course against tighter times, with its own record
{const b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.45,.9,12),new THREE.MeshStandardMaterial({color:0xe2452f,roughness:.5}));b.position.set(SEA_START[0]+2.2,.3,SEA_START[1]);scene.add(b);
  const t=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(4,3,.6)}));t.position.set(SEA_START[0]+2.2,.95,SEA_START[1]);scene.add(t);}
const atSeaStart=()=>!!ride&&!!ride.S.water&&!quest&&!seaJob&&Math.hypot(ride.x-SEA_START[0],ride.z-SEA_START[1])<9;
const atFlag=()=>atSeaStart()||(!!ride&&!ride.S.water&&!quest&&Math.hypot(ride.x-FLAG.x,ride.z-FLAG.z)<9);
function startRace(){if(quest){say('你現在有別的任務，先做完再來比賽。');return;}
  if(atSeaStart()&&ride.jet){quest={type:'race',sea:true,jet:true,gates:SEA_RACE,medal:JET_MEDAL,i:0,t0:performance.now(),reward:0,text:''};actKey='';sfxBell();stats.jetRaces=(stats.jetRaces||0)+1;
    say('水上摩托車計時賽，開始！照順序穿過海面上發亮的圈圈，繞一大圈回到碼頭外面。金牌 21 秒、銀牌 27 秒、銅牌 36 秒內。'+(jetBest?'你的最佳紀錄 '+jetBest.toFixed(1)+' 秒。':''));return;}
  if(atSeaStart()){quest={type:'race',sea:true,gates:SEA_RACE,medal:SEA_MEDAL,i:0,t0:performance.now(),reward:0,text:''};actKey='';sfxBell();
    say('海上計時賽，開始！開船照順序穿過海面上發亮的圈圈，繞一大圈回到碼頭外面。金牌 30 秒、銀牌 42 秒、銅牌 60 秒內。'+(seaBest?'你的最佳紀錄 '+seaBest.toFixed(1)+' 秒。':''));return;}
  if(!ride||ride.S.water){say(ride?'海上計時賽的起點在碼頭盡頭外面的紅色浮標旁邊。':'計時賽要坐在車子、機車或腳踏車上才能開始。');return;}
  if(Math.hypot(ride.x-FLAG.x,ride.z-FLAG.z)>=9){say('把'+ride.S.name+'開到黑白格子旗旁邊再開始。');return;}
  quest={type:'race',gates:RACE,medal:MEDAL,i:0,t0:performance.now(),reward:0,text:''};actKey='';sfxBell();rivalStart();say('預備——開始！照順序穿過發亮的圈圈。金牌 38 秒、銀牌 50 秒、銅牌 70 秒內。旁邊的紅色對手車這次要跑 '+rivalTime().toFixed(0)+' 秒，比它先到再加 $30。'+(raceBest?'你的最佳紀錄 '+raceBest.toFixed(1)+' 秒。':''));}
// the jet ski throws up spray: anyone within a few metres as you tear past gets wet (and says so)
function jetStep(){const r=ride;if(!r||!r.jet||Math.abs(r.v)<8)return;const now=performance.now();for(const n of people){if(n.hidden||n.lie||now-(n.jetWetAt||-1e9)<20000||Math.hypot(n.pos.x-r.x,n.pos.z-r.z)>4.5)continue;n.jetWetAt=now;stats.jetSplash=(stats.jetSplash||0)+1;notify(n,'splash',true);}}
function raceStep(){const q=quest,on=!!q&&q.type==='race';gate.visible=on;if(!on)return;
  const G2=q.gates,secs=(performance.now()-q.t0)/1000,c=G2[q.i],n=G2[q.i+1];
  gate.position.set(c[0],2.4,c[1]);if(n)gate.rotation.y=Math.atan2(n[0]-c[0],n[1]-c[1]);gate.material.opacity=.6+.3*Math.sin(performance.now()/150);gate.scale.setScalar(q.sea?1.6:1);
  q.text=(q.jet?'水上摩托車計時賽':q.sea?'海上計時賽':'計時賽')+'：第 '+(q.i+1)+'/'+G2.length+' 個圈圈，'+secs.toFixed(1)+' 秒';
  if(!ride){quest=null;say('你下'+(q.sea?'船':'車')+'了，計時賽取消。');return;}
  if(secs>170){quest=null;say('超過時間了，計時賽結束。再試一次吧。');return;}
  if(!q.sea&&q.i===4&&!q.warn&&Math.hypot(pos.x-c[0],pos.z-c[1])<16){q.warn=1;say('前面那個圈圈之後要掉頭往回開：先煞車、慢慢轉。');}
  if(Math.hypot(pos.x-c[0],pos.z-c[1])>(q.sea?6:4.2))return;
  q.i++;tone(880+q.i*60,.12,.2,'triangle');if(q.i<G2.length)return;
  quest=null;const M3=q.medal,best=q.jet?jetBest:q.sea?seaBest:raceBest,m=M3.find(M2=>secs<=M2[0]),old=best?M3.findIndex(M2=>best<=M2[0]):-1,now=m?M3.indexOf(m):-1,better=!best||secs<best;
  const pay=m&&(old<0||now<old)?m[2]:0;if(better){if(q.jet)jetBest=secs;else if(q.sea)seaBest=secs;else raceBest=secs;}cash+=pay;sfxCoin();
  say('到終點！'+secs.toFixed(1)+' 秒'+(m?'，拿到'+m[1]:'，這次沒有獎牌')+(pay?'，獎金 $'+pay:'')+(better?'。新紀錄！':'。最佳紀錄還是 '+(q.jet?jetBest:q.sea?seaBest:raceBest).toFixed(1)+' 秒。')+(q.sea?'':rivalBeat()));}
// a sports car turns heads: roll slowly past a neighbour (or stop beside one) and they say so, once a day each
let sportTick=0;
function westStep(){if(stats.westSeen||pos.x>-41||pos.z<WORLD.shore||ride&&ride.S.water||glide.on)return;stats.westSeen=1;say('🌅 你走到夕陽街的最西邊了：這裡是海濱草地。有涼亭、看海的長椅、販賣機。馬路對面是滑板場，後面那個大輪子是摩天輪（$3 坐一圈）；草地最西邊是碰碰車場（$5 開一分鐘）。鄰居和小孩也會過來玩。');}
function sportStep(dt){if(carKind!=='sport')return;sportTick-=dt;if(sportTick>0)return;sportTick=.6;const r=rides[0];if(ride!==r&&Math.hypot(pos.x-r.x,pos.z-r.z)>6)return;if(Math.abs(r.v)>5)return;
  for(const n of people){if(n.hidden||n.lie||n.react||n.sportDay===day||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-r.x,n.pos.z-r.z)>6.5)continue;
    n.sportDay=day;n.like=Math.min(5,n.like+.1);stats.sportWows=(stats.sportWows||0)+1;react(n,n.o.kid?'哇——跑車！可以載我一圈嗎？':['好帥的跑車！新買的嗎？','這台跑車真漂亮，開慢一點喔。','哇，你換跑車了！'][Math.floor(Math.random()*3)],2.8,'wave');break;}}
// --- a rival on the street course: when you start the land time trial a red hatchback lines up beside you and runs the same gates.
//     Beat it to the line for a bonus; each time you do, it comes back a little quicker. It is a pace car, not a bumper car: it passes through things. ---
let rival=null,rivalWins=0,rivalLost=0;
const rivalTime=()=>Math.max(37,47-rivalWins*2.5);
function rivalStart(){if(!rival){const m=carMesh(0xc8322d,'hatch');m.rider.visible=true;m.g.visible=false;rival={m,on:false};}
  const R=rival,x0=ride.x,pts=[[x0,9.5],...RACE],seg=[];let L=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d;}
  Object.assign(R,{on:true,done:false,pts,seg,L,d:0,t:0,T:rivalTime(),h:0,x:x0,z:9.5,hideAt:0,said:false});R.m.g.visible=true;R.m.g.position.set(x0,0,9.5);R.m.g.rotation.y=0;}
function rivalStop(){if(rival&&rival.on){rival.on=false;rival.m.g.visible=false;}}
function rivalStep(dt){const R=rival;if(!R||!R.on)return;const racing=!!quest&&quest.type==='race'&&!quest.sea;
  if(R.done){if(performance.now()>R.hideAt)rivalStop();return;}if(!racing){rivalStop();return;}
  R.t+=dt;const v=R.L/(R.T-1.2)*Math.min(1,R.t/2.4+.15);R.d=Math.min(R.L,R.d+v*dt);            // it takes a couple of seconds to get going
  let k=0,a=R.d;while(k<R.seg.length-1&&a>R.seg[k]){a-=R.seg[k];k++;}const A=R.pts[k],B=R.pts[k+1],f=Math.min(1,a/R.seg[k]),x=A[0]+(B[0]-A[0])*f,z=A[1]+(B[1]-A[1])*f;
  const want=Math.atan2(-(B[1]-A[1]),B[0]-A[0]);let dh=want-R.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));R.h+=dh*(1-Math.exp(-dt*5));R.x=x;R.z=z;R.m.g.position.set(x,0,z);R.m.g.rotation.y=R.h;
  spinWheels(R.m,v,dt,0);
  if(R.d>=R.L){R.done=true;R.hideAt=performance.now()+9000;rivalLost++;stats.rivalLost=(stats.rivalLost||0)+1;sfxBell();say('🚗 紅色對手車先衝過終點了（'+R.T.toFixed(0)+' 秒）！你還是可以跑完拿獎牌，下次再贏它。');}}
function rivalBeat(){const R=rival;if(!R||!R.on||R.done)return'';const T=R.T;rivalWins++;stats.rivalWins=(stats.rivalWins||0)+1;cash+=30;R.done=true;R.hideAt=performance.now()+6000;addRep(1);
  return' 🏁 你贏了紅色對手車（它要跑 '+T.toFixed(0)+' 秒），再拿 $30！'+(rivalTime()<T?'下次它會跑得更快（'+rivalTime().toFixed(0)+' 秒）。':'它已經是最快的狀態了，你真厲害。');}
// --- a new coat of paint for your car, at the pump ---
const PAINTS=[[0xf2c23d,'黃色'],[0xd9463b,'紅色'],[0x2f6fd0,'藍色'],[0x2a2c32,'黑色'],[0xf4f0e8,'白色'],[0xff7ac0,'粉紅色'],[0x7a4fd0,'紫色'],[0xf08a2e,'橘色']];let paintIdx=0;
// --- dirt: the car gets grubby as you drive (faster on wet roads); rain rinses it a little; a wash at the pump makes it shine ---
let carDirt=0,dirtShown=-1;const DIRT=new THREE.Color(0x6e5c44);
function showDirt(){dirtShown=carDirt;rides[0].paint.color.setHex(PAINTS[paintIdx][0]).lerp(DIRT,.62*carDirt);}
function dirtStep(dt){const r=rides[0];if(ride===r&&Math.abs(r.v)>1){const d0=carDirt;carDirt=Math.min(1,carDirt+Math.abs(r.v)*dt/(wet>.25?700:2000));if(d0<.7&&carDirt>=.7)say('車子好髒了，都是泥巴。到加油機旁邊按 U 可以洗車。');}
  if(rain>.3&&!roomAt(r.x,r.z))carDirt=Math.max(.3*Math.min(1,carDirt/.3),carDirt-dt*.012);              // rain rinses the worst off, but never makes it properly clean
  if(Math.abs(carDirt-dirtShown)>.03)showDirt();}
function setPaint(i){paintIdx=((i%PAINTS.length)+PAINTS.length)%PAINTS.length;showDirt();}
function repaint(){const r=rides[0];if(Math.hypot(r.x-PUMP.x,r.z-PUMP.z)>=5){say('要把車子停在加油機旁邊才能噴漆。');return;}
  if(cardShort(30)){say('噴漆要 $30，你的錢不夠。');return;}cash-=30;setPaint(paintIdx+1);sfxCoin();noise(.6,2600,.4,.12);actKey='';
  say('嘶——噴好了！你的車現在是'+PAINTS[paintIdx][1]+'（花了 $30）。再按一次換下一種顏色。');}
// --- one step of you. Returns true when it has already placed the camera (riding or sitting) ---
function playerStep(dt,f,s){
  const g=Math.max(1.4,GMODES[gIdx][0]);                                    // jumping uses the same gravity as the balls (never quite zero, or you would float away)
  const fl=ride?0:skateFloor(pos.x,pos.z);                                       // the ground is flat everywhere except the ramps in the skate park
  if(skFloor-fl>.3&&jumpY<=skFloor+.02&&skClimb>.8){jumpV=skClimb*(boarding()?1.6:.5);skLaunch=boarding();}   // rolled off the top of a kicker: what was carrying you up throws you into the air
  skClimb=dt>0&&fl>skFloor?(fl-skFloor)/dt:fl<skFloor?0:skClimb*Math.exp(-dt*6);skFloor=fl;
  if(fl>0&&jumpV<=0&&jumpY>fl&&jumpY-fl<.2){jumpY=fl;jumpV=0;}                // rolling down a slope: your wheels stay on it
  if(jumpY>fl||jumpV>0){jumpV-=g*dt;jumpY+=jumpV*dt;const top=dropFrom!=null?99:myRoom()?RH-1.78:7;
    if(jumpY>top){jumpY=top;jumpV=Math.min(0,jumpV);}if(jumpY<=fl){jumpY=fl;jumpV=0;if(dropFrom!=null){const h=dropFrom;dropFrom=null;dropLand(h);}}}
  else if(jumpY<fl)jumpY=fl;
  for(const r of rides)if(r.kind==='car'){carLights(r,ride===r&&f<-.1);if(r.myFlashT>0){r.myFlashT-=dt;r.headMat.color.setRGB(10,9.4,7.6);}lockStep(r,dt);ridePax(r);
    if(ride===r){sigStep(r);const now=performance.now(),tn=Math.abs(r.st||0)>.5&&Math.abs(r.v)>.8&&Math.abs(r.v)<10;if(tn){r.blDir=r.st>0?-1:1;r.blAt=now;}       // your own indicators come on by themselves in a slow turn, and stay on a moment after
      carBlink(r,crash||(hazard&&r===rides[0])?2:manSig?manSig:now-(r.blAt||-1e9)<900?r.blDir:0);}else carBlink(r,(hazard||r.lockBlT>0)&&r===rides[0]&&!r.away?2:0);}
  if(vault&&vaultStep(dt))return true;
  if(climb&&ladderStep(dt,f))return true;
  if(onBus){busStep(dt);if(onBus)return true;}
  if(ride){rideStep(dt,f,s);return true;}
  if(seat&&seat.lie&&clock>=alarmH&&clock<alarmH+.3){standUp();alarmRing();return false;}        // morning: the alarm clock wakes you
  if(seat&&seat.lie){const A=seat.A;pos.x=A.an[0];pos.z=A.an[2];camera.position.set(A.an[0],A.an[1]+.3,A.an[2]);camera.rotation.set(pitch,yaw,0);if(Math.abs(f)+Math.abs(s)>.4){standUp();return false;}return true;}
  if(seat&&seat.A.pv){seat.A.push=f>.3?1:f<-.3?-1:0;if(!toldSwing){toldSwing=true;say('你坐上鞦韆了。按住 W 用力盪高、按住 S 慢下來；盪到往前的時候按空白鍵跳出去，看能跳多遠！按 Q 下來。');}}   // on a swing W and S pump and brake instead of standing you up
  else if(seat){if(Math.abs(f)+Math.abs(s)>.4){standUp();return false;}}
  if(seat){
    const A=seat.A;pos.x=A.an[0];pos.z=A.an[2];camera.position.set(A.an[0],A.an[1]+.62,A.an[2]);camera.rotation.set(pitch,yaw,0);return true;}
  return false;
}
// --- the action buttons ---
// --- the camera drone: bought at the shop. Send it up and your eyes go with it: W A S D fly it the way you are looking, Space climbs, C drops.
//     You stay where you are, holding the controller. It comes home when the battery runs out or the signal gets too weak. ---
const DRONE_RANGE=90,DRONE_TOP=40,DRONE_BATT=90;
const drone={on:false,x:0,y:0,z:0,batt:DRONE_BATT,vx:0,vy:0,vz:0,warn:0,top:0};
const droneCan=()=>!ride&&!onBus&&!myRoom()&&aloft!==true&&waterDepth()<.3;
function droneStow(msg){if(!drone.on)return;drone.on=false;actKey='';if(drone.top>(stats.droneTop||0))stats.droneTop=Math.round(drone.top);if(msg)say(msg);}
function toggleDrone(){if(!bag.drone)return;if(drone.on){droneStow('空拍機飛回你手上了。放著不用它會慢慢充電。');return;}
  if(!droneCan()){say(myRoom()?'空拍機要到外面才能飛。':'現在不方便放空拍機：先下車、站到岸上。');return;}
  if(rain>.5||windS>7){say(windS>7?'風太大了，空拍機會被吹走，等風小一點。':'雨太大，空拍機會壞掉，等雨停再飛。');return;}
  if(drone.batt<8){say('空拍機快沒電了（'+Math.round(drone.batt/DRONE_BATT*100)+'%），讓它充一下。');return;}
  drone.on=true;drone.x=pos.x;drone.z=pos.z;drone.y=3;drone.vx=drone.vy=drone.vz=0;drone.warn=0;drone.top=3;crouch=false;emote='';actKey='';stats.droneFlights=(stats.droneFlights||0)+1;noise(.5,1800,2,.12);
  say('🛸 空拍機起飛！你看到的是它的鏡頭。W A S D 往你看的方向飛，空白鍵升高、C 降低（手機用「升高」「降低」按鈕），再按 8 收回。電池 '+Math.round(drone.batt/DRONE_BATT*100)+'%，最遠 '+DRONE_RANGE+' 公尺。');}
function droneLift(d){if(drone.on)drone.vy=d*9;}
const droneText=()=>'空拍機：高度 '+drone.y.toFixed(0)+' 公尺，離你 '+Math.hypot(drone.x-pos.x,drone.z-pos.z).toFixed(0)+' 公尺，電池 '+Math.round(drone.batt/DRONE_BATT*100)+'%';
function droneStep(dt,f,s){const D=drone;if(!D.on){D.batt=Math.min(DRONE_BATT,D.batt+dt*.5);return;}
  if(!droneCan()){droneStow(ride||onBus?'你上車了，空拍機自己飛回來收好。':'空拍機自己飛回來收好了。');return;}
  if(rain>.6||windS>8){droneStow('天氣變壞了，空拍機趕快飛回來。');return;}
  D.batt-=dt;if(D.batt<=0){D.batt=0;droneStow('空拍機沒電了，自動飛回你手上。放著不用會慢慢充電。');return;}
  if(D.batt<15&&!D.warn){D.warn=1;say('空拍機電池剩不到 15 秒，快沒電了。',true);}
  const sn=Math.sin(yaw),cs=Math.cos(yaw),e=1-Math.exp(-dt*4);let tx=-sn*f+cs*s,tz=-cs*f-sn*s;const tl=Math.hypot(tx,tz);if(tl>1){tx/=tl;tz/=tl;}
  const up=(keys.Space?1:0)-(keys.KeyC?1:0);D.vx+=(tx*8-D.vx)*e;D.vz+=(tz*8-D.vz)*e;D.vy+=((up*5)-D.vy)*e;
  let nx=D.x+D.vx*dt,nz=D.z+D.vz*dt;const ny=Math.max(1.4,Math.min(DRONE_TOP,D.y+D.vy*dt));
  const far=Math.hypot(nx-pos.x,nz-pos.z);if(far>DRONE_RANGE){const k=DRONE_RANGE/far;nx=pos.x+(nx-pos.x)*k;nz=pos.z+(nz-pos.z)*k;D.vx=D.vz=0;if(D.warn<2){D.warn=2;say('訊號太弱了，空拍機飛不出去了。最遠只能離你 '+DRONE_RANGE+' 公尺。',true);}}
  if(ny<7.5&&roomAt(nx,nz)){D.vx=D.vz=0;}else{D.x=nx;D.z=nz;}                                // it will not fly into a house; go over the roof
  D.y=roomAt(D.x,D.z)?Math.max(7.5,ny):ny;if(D.y>D.top)D.top=D.y;
  if(D.y>=30&&!stats.droneHigh){stats.droneHigh=1;addRep(1);say('🛸 從這麼高看下去，整條夕陽街、沙灘和燈塔島都在腳下。你把這一幕記下來了（名聲 +1）。');}
  camera.position.set(D.x,D.y+(reduce?0:Math.sin(performance.now()/260)*.03),D.z);camera.rotation.set(pitch,yaw,0);camera.updateMatrixWorld();
  if(D.y<10)for(const n of people){if(n.hidden||n.lie||n.react||n.droneDay===day||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-D.x,n.pos.z-D.z)>9)continue;
    n.droneDay=day;stats.droneWaves=(stats.droneWaves||0)+1;if(n.o.kid)n.like=Math.min(5,n.like+.1);react(n,n.o.kid?'哇！是空拍機！嗨——':'咦，有空拍機在拍我？',2.6,'wave');break;}}
// --- the skate park on the lawn at the west end: a concrete pad with two kickers facing each other and a low box.
//     The ramps are real slopes: roll up one on the skateboard and it throws you into the air. Turn round in the air for a 180 or a 360.
//     Land tricks one after another to build a run. ---
const SKATE={x0:-60,x1:-44,z0:16.8,z1:24.4},SK_RAMPS=[{x0:-58,x1:-56,z0:17.3,z1:19.5,dir:1,H:.9},{x0:-48,x1:-46,z0:17.3,z1:19.5,dir:-1,H:.9},
  {x0:-56.5,x1:-54.5,z0:21.4,z1:23.9,dir:1,H:.55},{x0:-54.5,x1:-50.5,z0:21.4,z1:23.9,dir:0,H:.55},{x0:-50.5,x1:-48.5,z0:21.4,z1:23.9,dir:-1,H:.55}];
let skFloor=0,skClimb=0,skLaunch=false;const sk={air:false,spin:0,py:0,kind:'',combo:0,run:0,lastAt:-1e9,box:false,told:false};
function skateFloor(x,z){if(x<SKATE.x0||x>SKATE.x1||z<SKATE.z0||z>SKATE.z1)return 0;
  for(const r of SK_RAMPS)if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)return r.dir?r.H*(r.dir>0?(x-r.x0):(r.x1-x))/(r.x1-r.x0):r.H;return 0;}
const inSkate=()=>pos.x>SKATE.x0&&pos.x<SKATE.x1&&pos.z>SKATE.z0&&pos.z<SKATE.z1;
{const S=SKATE,pad=new THREE.Mesh(new THREE.PlaneGeometry(S.x1-S.x0,S.z1-S.z0),new THREE.MeshStandardMaterial({color:0x9a9da3,roughness:.95}));pad.rotation.x=-Math.PI/2;pad.position.set((S.x0+S.x1)/2,.015,(S.z0+S.z1)/2);pad.receiveShadow=true;scene.add(pad);
  const ply=new THREE.MeshStandardMaterial({color:0xc49a6c,roughness:.8,side:THREE.DoubleSide}),steel=new THREE.MeshStandardMaterial({color:0xb9bec4,roughness:.4,metalness:.5});
  for(const r of SK_RAMPS){if(!r.dir){const b=new THREE.Mesh(new THREE.BoxGeometry(r.x1-r.x0,r.H,r.z1-r.z0),ply);b.position.set((r.x0+r.x1)/2,r.H/2,(r.z0+r.z1)/2);b.castShadow=b.receiveShadow=true;scene.add(b);continue;}
    const lo=r.dir>0?r.x0:r.x1,hi=r.dir>0?r.x1:r.x0,H=r.H,a=[lo,0,r.z0],b=[lo,0,r.z1],c=[hi,H,r.z0],d=[hi,H,r.z1],e=[hi,0,r.z0],f=[hi,0,r.z1],geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute([a,b,d, a,d,c, a,c,e, b,f,d, c,d,f, c,f,e].flat(2),3));geo.computeVertexNormals();const m=new THREE.Mesh(geo,ply);m.castShadow=m.receiveShadow=true;scene.add(m);
    const cp=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,r.z1-r.z0,8),steel);cp.rotation.x=Math.PI/2;cp.position.set(hi,H,(r.z0+r.z1)/2);scene.add(cp);}}                 // a steel coping along the top edge
function skateEnd(why){if(!sk.run){sk.combo=0;return;}const run=sk.run,best=stats.skateBest||0;sk.run=0;sk.combo=0;let msg='🛹 這一趟一共 '+run+' 分。';
  if(run>best){stats.skateBest=run;msg+=best?'新紀錄（原本 '+best+' 分）！':'這是你的第一個紀錄。';}
  if(run>=100&&stats.skateDay!==day){stats.skateDay=day;cash+=20;sfxCoin();msg+='超過 100 分，路過的人丟給你 $20 打賞。';}
  if(run>=250&&!stats.skatePro){stats.skatePro=1;addRep(1);msg+='250 分以上，大家都說你是滑板高手（名聲 +1）。';}
  say(msg+(why||''));}
function skateStep(dt){const now=performance.now()/1000,on=boarding()&&inSkate(),fl=skFloor;
  if(inSkate()&&!sk.told&&!ride){sk.told=true;say(bag.board?'🛹 這裡是滑板場。按 4 踩上滑板，對準木頭斜坡滑上去就會飛起來。在空中轉身（半圈或一整圈）有加分，連續做招式分數會加倍。':'🛹 這裡是滑板場，可是你還沒有滑板。夕陽商店有賣（$120），買了以後按 4 踩上去，再來這裡玩。');}
  if(sk.air){let d=yaw-sk.py;d=Math.atan2(Math.sin(d),Math.cos(d));sk.spin+=Math.abs(d);sk.py=yaw;
    if(jumpY<=fl+.001){sk.air=false;if(!boarding()){skateEnd();return;}
      let pts=sk.kind==='ramp'?20:5,name=sk.kind==='ramp'?'斜坡飛躍':'豚跳';if(sk.spin>=5.5){pts+=80;name+='＋轉一整圈';}else if(sk.spin>=2.6){pts+=30;name+='＋轉半圈';}
      sk.combo=now-sk.lastAt<3.5?Math.min(4,sk.combo+1):1;pts*=sk.combo;sk.run+=pts;sk.lastAt=now;stats.skateTricks=(stats.skateTricks||0)+1;noise(.1,300,.8,.12);
      say('🛹 '+name+' +'+pts+(sk.combo>1?'（連續 ×'+sk.combo+'）':'')+'｜這一趟 '+sk.run+' 分',true);
      if(sk.spin>=5.5||sk.combo>=3){const w=people.find(q=>!q.hidden&&!q.lie&&!q.react&&q.skateAt!==Math.floor(now/20)&&Math.hypot(q.pos.x-pos.x,q.pos.z-pos.z)<10);if(w){w.skateAt=Math.floor(now/20);react(w,w.o.kid?'哇——好帥！再一次！':'滑得真好！',2.4,'wave');}}}
    return;}
  if(on&&jumpY>fl+.06){sk.air=true;sk.spin=0;sk.py=yaw;sk.kind=skLaunch?'ramp':'ollie';skLaunch=false;return;}
  if(on){const tb=SK_RAMPS[3],onBox=pos.x>tb.x0&&pos.x<tb.x1&&pos.z>tb.z0&&pos.z<tb.z1&&Math.hypot(vel.x,vel.z)>3;                       // rolling across the top of the box counts too
    if(onBox&&!sk.box){sk.box=true;sk.combo=now-sk.lastAt<3.5?Math.min(4,sk.combo+1):1;const pts=10*sk.combo;sk.run+=pts;sk.lastAt=now;stats.skateTricks=(stats.skateTricks||0)+1;say('🛹 滑過木箱 +'+pts+(sk.combo>1?'（連續 ×'+sk.combo+'）':'')+'｜這一趟 '+sk.run+' 分',true);}
    if(!onBox)sk.box=false;}
  if(sk.run&&(now-sk.lastAt>3.5||!on))skateEnd();}
// --- the jump ramp out in the east of the bay: run the jet ski (or the boat) up it from the west, as fast as you can, and fly.
//     The further you land the better the prize; the coloured buoys mark 8, 14 and 17 metres. On the jet ski, hold Space in the air for a barrel roll. ---
const RAMP={x:75,z:-28,L:6,W:1.7,H:1.6},RAMP_TIER=[[17,35,'金色'],[14,20,'銀色'],[8,10,'銅色']];let rampHintAt=-1e9;
const rampIn=(x,z,m)=>x>RAMP.x-RAMP.L/2-m&&x<RAMP.x+RAMP.L/2+m&&Math.abs(z-RAMP.z)<RAMP.W+m;
function rampSide(r,nx,nz,nh){if(r.air||r.onRamp||!rampIn(nx,nz,r.S.R*.6))return false;
  return!(r.x<=RAMP.x-RAMP.L/2&&Math.abs(nz-RAMP.z)<RAMP.W-.15&&Math.cos(nh)>.6&&r.v>0);}
{const R=RAMP,g=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8}),SL=Math.hypot(R.L,R.H),ang=Math.atan2(R.H,R.L),add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  const deck=add(new THREE.BoxGeometry(SL,.12,R.W*2),mat(0xf2761d),0,R.H/2,0);deck.rotation.z=ang;deck.receiveShadow=true;
  for(const lx of[-2,0,2]){const s=new THREE.Mesh(new THREE.BoxGeometry(.45,.02,R.W*2-.7),mat(0xf6f1e4));s.position.set(lx,.07,0);deck.add(s);}      // white stripes up the slope
  for(const k of[-1,1]){const f=add(new THREE.CylinderGeometry(.34,.34,R.L+.6,10),mat(0x3d6f8f),0,.05,k*(R.W-.25));f.rotation.z=Math.PI/2;                // two floats
    add(new THREE.BoxGeometry(.12,R.H,.12),mat(0xd9d9d9),R.L/2-.15,R.H/2,k*(R.W-.25));add(new THREE.BoxGeometry(.12,R.H/2,.12),mat(0xd9d9d9),0,R.H/4,k*(R.W-.25));}
  g.position.set(R.x,0,R.z);scene.add(g);
  const buoy=(x,z,c,r)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(r||.34,12,10),mat(c));b.position.set(x,.12,z);scene.add(b);};
  for(const k of[-1,1]){buoy(R.x-R.L/2-12,R.z+k*2.3,0xf6f1e4,.28);buoy(R.x-R.L/2-24,R.z+k*2.3,0xf6f1e4,.28);                                   // the lane in
    buoy(R.x+R.L/2+8,R.z+k*3.6,0xb87333);buoy(R.x+R.L/2+14,R.z+k*3.6,0xc8ccd2);buoy(R.x+R.L/2+17,R.z+k*3.6,0xf5c518);}}                           // bronze, silver and gold distances
function rampLand(r){const A=r.air;r.air=null;r.g.rotation.x=0;r.g.position.y=0;const d=Math.hypot(r.x-A.x0,r.z-A.z0),wipe=A.spin>0&&A.spin<1,trick=A.spin>=1;
  noise(.5,700,.8,.3);stats.rampJumps=(stats.rampJumps||0)+1;
  if(wipe){r.v*=.15;stats.rampWipes=(stats.rampWipes||0)+1;say('💦 還沒轉完一圈就落水了！'+r.S.name+'歪歪地砸進海裡，濺了你一身。翻滾要飛得夠高、早一點按住空白鍵。');return;}
  r.v*=.8;const m=Math.round(d*10)/10,best=stats.rampBest||0;
  if(d<4){say('🌊 太慢了，只是從跳台邊邊滑下來（'+m+' 公尺）。從遠一點開始加速，衝快一點再上去。',true);return;}
  let msg='🌊 飛了 '+m+' 公尺'+(trick?'，還在空中翻了一整圈！':'！');
  if(m>best){stats.rampBest=m;msg+=best?'新紀錄（原本 '+best+' 公尺）。':'這是你的第一個紀錄。';}
  if(stats.rampDay!==day){stats.rampDay=day;stats.rampPaid=0;stats.rampTrick=0;}
  const T=RAMP_TIER.find(t=>d>=t[0]);let pay=0;
  if(T){if(T[1]>stats.rampPaid){pay=T[1]-stats.rampPaid;stats.rampPaid=T[1];msg+='飛過'+T[2]+'浮標，獎金 $'+pay+'。';}else msg+='飛過'+T[2]+'浮標（今天這個獎金領過了）。';
    if(T===RAMP_TIER[0]&&!stats.rampGold){stats.rampGold=1;addRep(1);msg+='整個海灣都看到這一跳了（名聲 +1）。';}}
  else msg+='還沒到銅色浮標（8 公尺）。再快一點！';
  if(trick){stats.rampTricks=(stats.rampTricks||0)+1;if(!stats.rampTrick){stats.rampTrick=1;pay+=10;msg+='空中翻滾加 $10。';}}
  if(pay){cash+=pay;sfxCoin();}say(msg);}
function rampStep(r,dt){const R=RAMP,x0=R.x-R.L/2;
  if(r.air){const A=r.air;A.vy-=9.8*dt;A.y+=A.vy*dt;
    if(keys.Space&&!A.spin&&r.jet&&A.y>1)A.spin=.001;if(A.spin)A.spin=Math.min(1,A.spin+dt/.75);                  // a barrel roll takes three quarters of a second
    if(A.y<=0){rampLand(r);return;}
    r.g.position.y=A.y;r.g.rotation.z=Math.max(-.5,Math.min(.5,Math.atan2(A.vy,Math.max(4,r.v))*.8));r.g.rotation.x=A.spin&&A.spin<1?A.spin*Math.PI*2:0;return;}
  const inside=rampIn(r.x,r.z,r.S.R*.6);
  if(inside){r.onRamp=true;r.g.position.y=Math.max(0,Math.min(1,(r.x-x0)/R.L))*R.H;r.g.rotation.z=Math.atan2(R.H,R.L)*Math.max(0,Math.min(1,(r.x-x0+1)/1.5));return;}
  if(r.onRamp){r.onRamp=false;if(r.x>=R.x+R.L/2&&r.v>1.5){r.air={vy:r.v*.34,y:R.H,x0:r.x,z0:r.z,spin:0};noise(.35,1400,1.2,.18);return;}}
  const far=Math.hypot(r.x-R.x,r.z-R.z);if(far<34&&performance.now()-rampHintAt>240000){rampHintAt=performance.now();
    say('🌊 前面橘色的是海上跳台。從西邊（兩排白色浮標中間）對準它，全速衝上去就會飛起來！飛過銅、銀、金色浮標有獎金。'+(r.jet?'在空中按住空白鍵可以翻一圈。':'水上摩托車比小船快，飛得更遠。'),true);}}
// --- the big wheel (the turning parts and the neighbours who ride it are in 52-pets.js). Walk up to the step, press F: $3 for one slow turn, and you can look all round from the cabin ---
const ferris={on:false,busy:false,a:0,w:0,g:0,turn:0,top:false,pal:null,palSay:0,palN:0,glow:0};
const ferrisOpen=()=>clock>=9&&clock<22&&windS<=7&&!typhoonNow()&&!power.out;
const ferrisPivot=k=>{const a=ferris.a+k*2*Math.PI/FERRIS.N;return[FERRIS.x+FERRIS.R*Math.sin(a),FERRIS.y-FERRIS.R*Math.cos(a)];};
function ferrisLow(){let b=0,by=1e9;for(let k=0;k<FERRIS.N;k++){const y=ferrisPivot(k)[1];if(y<by){by=y;b=k;}}return b;}
function nearFerris(){return!ride&&!onBus&&!seat&&!aloft&&!ferris.on&&Math.hypot(pos.x-FERRIS.bx,pos.z-FERRIS.bz)<1.8;}
// --- a blackout: some evenings (more often in a gale) the street's power trips. The lamps go out, the funfair goes dark and stops taking riders,
//     people outside jump. Walk to the green power box on the pavement in front of house 3, press F and stay for three seconds: the power comes back,
//     everyone cheers, and you get $30 and a better name. Left alone, the power company fixes it after about three game hours. ---
const power={out:false,at:-1,day:-1,left:0,fix:0,n:0,checker:null,called:null};
const nearPower=()=>!ride&&!onBus&&!seat&&!aloft&&!ferris.on&&!bump.on&&(main9Dark()?main9Near()>=0:Math.hypot(pos.x-POWER.x,pos.z-(POWER.z+.75))<1.4);
const powerText=()=>'⚡ 停電中：綠色電箱在人行道上（地圖上的黃色閃電），走過去按 F 修好'+(power.fix>0?'｜修理中 '+Math.min(100,power.fix/3*100).toFixed(0)+'%':'')+(use.flashlight?'':'｜按 1 打開手電筒');
const powerLamps=()=>{for(const m of POWERED)m.color.setScalar(power.out?.16:1);};   // the machines' screens: dim in a blackout, lit again after
function powerOut(story){const P=power;   // story: mission 9's blackout (59-story.js): nobody else goes to fix it, and it has its own words
if(P.out)return;if(marketOn&&Math.hypot(pos.x-27,pos.z+8)<60)setTimeout(()=>say('🏮 夜市的燈籠也暗了！攤販點起小蠟燭繼續賣（只收現金），套圈圈的轉盤也停住不轉了。',true),3500);
P.out=true;powerLamps();P.left=3;P.fix=0;P.n++;stats.blackouts=(stats.blackouts||0)+1;updateStreetLamps();noise(.35,80,1,.55);setTimeout(()=>noise(.12,1400,3,.12),60);actKey='';
  P.checker=null;P.called=null;if(!story){let best=null,bd=45;for(const n of people){const g=n.goal&&n.goal.id;   // one grown-up nearby goes out with a torch to look at the box
    if(n.o.kid||n.hidden||n.lie||n.visitor||n.guard||n.sick>0||!g||['work','sleep','ferris','ferrisPal','hang','lift','bump','party','visit','guest'].includes(g)||quest&&quest.from===n)continue;
    const d=Math.hypot(n.pos.x-POWER.x,n.pos.z-POWER.z);if(d<bd){bd=d;best=n;}}
    if(best){P.checker=best;torchFor(best);best.resume=best.goal;setGoal(best,'powerCheck');react(best,best.o.patience<.5?'怎麼又停電了！我去看看電箱。':'停電了？我拿手電筒去看看電箱。',2,'startle');}}
  if(!story)say('⚡ 啪！停電了！整條街的路燈一下子全部熄掉。綠色的電箱在 3 號前面的人行道上（地圖上的黃色閃電）：走過去按 F 修好它'+(bag.flashlight?'，按 1 可以打開手電筒':'')+'。紅綠燈也熄了：車子到路口會先停一下再走，過馬路要看車！販賣機、提款機和刷卡機也都沒電，只能付現金。');
  let k=0;for(const n of people){if(k>=6||n.hidden||n.lie||n.react||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>35)continue;k++;const inside=roomAt(n.pos.x,n.pos.z);   // people at home notice too: their lamps went out
    react(n,n.o.kid?['好黑喔！','哇！停電了！','我看不到了！'][k%3]:inside?['咦？家裡的燈怎麼熄了？','停電了？','誰去看一下電箱？'][k%3]:['咦？停電了？','路燈怎麼全熄了……','誰去看一下電箱？'][k%3],2,'startle');}}
function powerBack(byYou,words){const P=power;if(!P.out)return;P.out=false;P.fix=0;actKey='';updateStreetLamps();powerLamps();tone(660,.12,.15,'triangle');setTimeout(()=>tone(990,.2,.15,'triangle'),120);
  if(byYou){cash+=30;sfxCoin();addRep(1);stats.powerFixed=(stats.powerFixed||0)+1;}
  {const c=P.checker;if(c&&byYou&&!c.hidden&&Math.hypot(c.pos.x-pos.x,c.pos.z-pos.z)<10){c.like=Math.min(5,c.like+.3);stats.powerHelped=(stats.powerHelped||0)+1;react(c,'哇，你一下就修好了！我在這裡看了半天都不會。謝謝你！',2.6,'wave');}P.checker=null;}   // the neighbour who came out to look is right there to see it
  for(const H of houses)H.wantLamp=null;                                          // let every house switch its lamp back on at the next check
  say(words?words:byYou?'💡 電來了！路燈一盞一盞亮起來。鄰居都在拍手：謝謝你修好電箱！（+$30，名聲 +1）':'💡 電來了。電力公司的人修好了，路燈又亮了。');
  let k=0;for(const n of people){if(k>=5||n.hidden||n.lie||n.react||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>(byYou?30:20))continue;k++;
    if(byYou)n.like=Math.min(5,n.like+.1);react(n,byYou?['電來了！謝謝你！','好厲害，你會修電箱！','亮了亮了！'][k%3]:['終於來電了。','啊，亮了。'][k%2],2,byYou?'wave':null);}}
// --- a flat tyre: a hard crash in your car can burst one. The car limps (slow, pulling to the left, thumping) until you get out, stand beside it and press F to put the spare on (about 5 seconds) ---
const tire={flat:false,fix:0,thud:0,helper:null};
const nearFlat=()=>tire.flat&&!ride&&!onBus&&!aloft&&!rides[0].away&&Math.hypot(rides[0].x-pos.x,rides[0].z-pos.z)<3.2;
function tireFlat(){if(tire.flat)return;tire.flat=true;tire.fix=0;stats.flats=(stats.flats||0)+1;noise(.35,300,1.5,.35);
  say('砰！撞得太大力，一個輪胎爆了！車子只能慢慢開，而且會一直往左偏。找個安全的地方停好，下車站在車旁邊按 F 換備胎。');}
function tireStart(){if(!tire.flat){say('四個輪胎都好好的。');return;}if(tire.fix>0||!nearFlat())return;tire.fix=.001;tire.helper=null;actKey='';noise(.12,800,2,.2);
  {const r=rides[0];const n=people.find(m=>!m.hidden&&!m.lie&&!m.react&&!m.riding&&!m.o.kid&&!m.guard&&!m.visitor&&m.like>=1&&m!==buddy&&!(m.goal&&['work','sleep'].includes(m.goal.id))&&Math.hypot(m.pos.x-r.x,m.pos.z-r.z)<7);   // a neighbour who likes you and is right there stops to lend a hand
    if(n){tire.helper=n;n.react={say:'我來幫你！我扶著輪胎，你鎖螺絲。',t:5,pose:'wave'};}}
  say('你從後車廂拿出備胎和千斤頂，把車子頂起來，一顆一顆轉下螺絲……站在車旁邊別走開（大約 5 秒）。');}
function insStep(){if(insUntil<0||insTold===day||clock<8)return;const left=insUntil-day;   // a morning reminder the day before the insurance runs out, and on the day it has
  if(left===1){insTold=day;say('🛡️ 你的汽車保險明天就到期了。要續保的話，把車停在加油機旁邊打開「車子改裝」（$'+insPrice()+' 再保 7 天）。');}
  else if(left===0){insTold=day;say('🛡️ 你的汽車保險今天到期了。被拖吊又要付拖吊費、撞到別人的車也要全額賠囉。');}}
function tireStep(dt){insStep();const r=rides[0];if(r.kind!=='car')return;
  if(!(towA.on&&towA.obj===r))r.g.rotation.x=tire.flat?.045:0;                                   // the burst corner sits low
  if(tire.flat&&ride===r&&Math.abs(r.v)>1){tire.thud-=dt*Math.abs(r.v);if(tire.thud<=0){tire.thud=3;noise(.06,180,1,.12);}}   // flap-flap-flap of the flat
  if(tire.fix>0){if(!nearFlat()){tire.fix=0;tire.helper=null;actKey='';say('你走開了，輪胎還沒換好。',true);}else{tire.fix+=dt*(tire.helper?2:1);if(tire.fix>=5){tire.flat=false;tire.fix=0;actKey='';stats.tireChanges=(stats.tireChanges||0)+1;sfxCoin();
    const h=tire.helper;tire.helper=null;if(h){h.like=Math.min(5,h.like+.3);h.mood=Math.min(1,h.mood+.08);stats.tireHelps=(stats.tireHelps||0)+1;h.react={say:'換好啦！開車小心喔。',t:2.4,pose:'wave'};}
    say('🔧 換好了！備胎裝上去，螺絲都鎖緊了，車子又可以正常開了。'+(h?h.o.name+'幫你扶著輪胎，所以快了一倍。':''));}}}}
function powerFixStart(){if(main9Dark()){main9Switch();return;}const P=power;if(!P.out){say('電箱的綠燈亮著，電很正常。');return;}if(P.fix>0||!nearPower())return;P.fix=.001;actKey='';noise(.1,600,2,.2);
  say('你打開電箱的小門，把跳掉的開關一個一個推回去……站著別走開（大約 3 秒）。');}
// --- volunteer at the school gate: on a school-day morning (7:20 to 8:00) stand at the gate of 夕陽小學 and press F. Stay close until the 8 o'clock bell:
//     every child who arrives while you are there says good morning (and likes you a little more); at the bell you get $15 plus $5 a child, and a better name.
//     Walk off before the bell and the job is over for the day ---
const gateDuty={on:false,day:-1,kids:[],t:0};
const gateNear=()=>!ride&&!onBus&&!aloft&&Math.hypot(pos.x-SCHOOL.gx,pos.z-SCHOOL.gz)<4;
const gateOpen=()=>!isWeekend()&&!typhoonNow()&&clock>=7.33&&clock<8&&gateDuty.day!==day;
const gateText=()=>'🦺 導護志工：站在夕陽小學門口，等 8 點鐘聲（已經跟 '+gateDuty.kids.length+' 個小朋友說早安）';
function gateStart(){const G=gateDuty;if(G.on)return;if(G.day===day){say('今天已經當過導護志工了，明天早上再來吧。');return;}
  if(isWeekend()||typhoonNow()){say('今天不用上學，校門口沒有小朋友。');return;}if(clock<7.33||clock>=8){say('導護志工是上學日早上 7:20 到 8:00 在校門口幫忙，'+(clock<7.33?'再等一下。':'今天已經上課了，明天早一點來。'));return;}
  G.on=true;G.day=day;G.kids=[];actKey='';stats.gateDuty=(stats.gateDuty||0)+1;tone(880,.12,.1,'triangle');say('🦺 你穿上黃色背心，站在夕陽小學門口當導護志工。小朋友來的時候會跟你說早安；站到 8 點鐘聲響就完成了（走開就算放棄）。');}
function gateStep(){const G=gateDuty;if(!G.on)return;
  if(!gateNear()){G.on=false;actKey='';say('你離開了校門口，今天的導護志工沒做完。');return;}
  for(const n of people){if(!n.o.kid||G.kids.includes(n)||!n.goal||n.goal.id!=='work'||Math.hypot(n.pos.x-SCHOOL.gx,n.pos.z-SCHOOL.gz)>3.2)continue;   // a child at the gate
    G.kids.push(n);n.like=Math.min(5,n.like+.25);if(!n.react)react(n,['志工早安！','早安～今天是你在顧門口耶！','早安！我今天沒有遲到喔！'][G.kids.length%3],2,'wave');}
  if(clock>=8||isWeekend()){G.on=false;actKey='';const pay=15+5*G.kids.length;cash+=pay;stCash=cash;addRep(1);stats.gateKids=(stats.gateKids||0)+G.kids.length;sfxCoin();
    say('🔔 上課鐘響了，導護志工做完了！'+(G.kids.length?'你跟 '+G.kids.length+' 個小朋友說了早安。':'今天沒有小朋友經過你這裡。')+'學校給你 $'+pay+'，名聲 +1。');}}
// the notice by the school door: the hours, who is in class right now, and the volunteer job
// the school zone: on the side street beside the school, cars and scooters keep to 20 km/h while children are going in (7:00-8:15) or coming out (15:15-16:30) on school days
const SZ={x0:JX0-1.5,x1:JX1+1.5,z0:SCHOOL.z-16,z1:SCHOOL.z+16}   // (the side street you can drive ends at z 74, just past the school; town traffic carries on beyond it)
,SZ_V=20/3.6;let szIn=false,szT=0,szAt=-1e9,szPass=null,szThanks=-1;
const szHours=()=>!isWeekend()&&!typhoonNow()&&((clock>=7&&clock<8.25)||(clock>=15.25&&clock<16.5));
const inSchoolZone=(x,z)=>x>SZ.x0&&x<SZ.x1&&z>SZ.z0&&z<SZ.z1;
function schoolZoneStep(r,dt){const inZ=inSchoolZone(r.x,r.z)&&szHours();
  if(inZ&&!szIn){szPass={bad:false,moved:0};say('🏫 進入學校區：現在是上下學時間，限速 20 km/h，小心小朋友。',true);}
  if(!inZ&&szIn&&szPass&&!szPass.bad&&szPass.moved>12&&szThanks!==day){   // drove the whole way through gently: the children at the gate wave
    const kid=people.find(n=>n.o.kid&&!n.hidden&&!n.react&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<30);
    if(kid){szThanks=day;addRep(1);stats.schoolThanks=(stats.schoolThanks||0)+1;react(kid,'謝謝你開慢慢的！',2.4,'wave');say('🏫 小朋友跟你揮手：「謝謝你開慢慢的！」（名聲 +1，一天一次）');}}
  szIn=inZ;
  if(!inZ){szT=0;return;}
  if(szPass)szPass.moved+=Math.abs(r.v)*dt;
  szT=Math.abs(r.v)>SZ_V+1?szT+dt:0;const now=performance.now()/1000;
  if(szT>.3&&szPass)szPass.bad=true;
  if(szT>.8&&now-szAt>30){szAt=now;szT=0;stats.schoolFast=(stats.schoolFast||0)+1;
    const kid=people.find(n=>n.o.kid&&!n.hidden&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<25);
    if(kid){addRep(-1);react(kid,'哇，好快！學校旁邊要開慢一點啦！',2.4,'glare');}
    say('🏫 你在學校區開到 '+Math.round(Math.abs(r.v)*3.6)+' km/h！上下學時間限速 20。'+(kid?'小朋友被嚇到了（名聲 -1）。':''));
    if(r===rides[0])safeBreak('在學校區開太快');}}
// two yellow signs at the ends of the zone, on the east pavement
{const pole=new THREE.MeshStandardMaterial({color:0x8a8f96,roughness:.5,metalness:.4}),face=cardMat(.62,.62,(g,W,H)=>{g.fillStyle='#f4c21f';g.fillRect(0,0,W,H);g.strokeStyle='#222';g.lineWidth=W*.05;g.strokeRect(W*.04,H*.04,W*.92,H*.92);
  g.fillStyle='#222';g.textAlign='center';g.font='bold '+Math.round(H*.2)+'px sans-serif';g.fillText('學校',W/2,H*.3);g.font='bold '+Math.round(H*.13)+'px sans-serif';g.fillText('上下學限速',W/2,H*.5);g.font='bold '+Math.round(H*.27)+'px sans-serif';g.fillText('20',W/2,H*.82);});
  for(const [z,ry] of[[SZ.z0,Math.PI],[Math.min(SZ.z1,WORLD.east.z1-1.2),0]]){const g=new THREE.Group();g.position.set(JX1+1.4,0,z);
    const p=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.3,8),pole);p.position.y=1.15;g.add(p);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),face);f.position.set(0,2.0,ry?-.05:.05);f.rotation.y=ry;g.add(f);scene.add(g);}}
// the clinic's glass doors: the opening hours, and whether it is open right now (every day 8:30 to 18:00; shut while a typhoon is on)
function clinicOpen(){return clock>=8.5&&clock<18&&!typhoonNow();}
function clinicInfo(){stats.clinicNotice=(stats.clinicNotice||0)+1;const op=clinicOpen();
  if(op&&meCold){if(cash<15){say('🏥 你感冒了想給醫生看，可是看診要 $15，你身上只有 $'+cash+'。回家睡一覺也會好。');return;}   // a cold from the rain: medicine, and you are right again
    cash-=15;meCold=null;stam=1;stats.clinicCold=(stats.clinicCold||0)+1;sfxDoor(pos.x,pos.z);say('🏥 醫生聽了聽你的胸口：「淋雨感冒了。吃了這包藥就會好，下次記得帶傘喔！」（看診費 −$15，感冒好了，體力回滿）');return;}
  if(op&&stam<.95){if(cash<15){say('🏥 你想給醫生看一下，可是看診要 $15，你身上只有 $'+cash+'。先去賺一點錢再來吧。');return;}   // tired out: a check-up costs $15 and you come out rested
    cash-=15;stam=1;stats.clinicMe=(stats.clinicMe||0)+1;sfxDoor(pos.x,pos.z);say('🏥 你走進夕陽診所，醫生幫你量了血壓、聽了心跳：「你只是太累了，多喝水、休息一下就好。」（看診費 −$15，體力回滿）');return;}
  say('🏥 夕陽診所：每天早上 8 點半到晚上 6 點看診（颱風天休息）。'+(op?'現在有開。你很有精神，不用看醫生（覺得累的時候再來，看診 $15，可以讓體力回滿）。':'現在休息中，門關著。')+' 鄰居在路上昏倒時，救護車會把人送到這裡檢查。');}
function schoolInfo(){const kids=people.filter(n=>n.o.kid),inC=kids.filter(n=>n.hidden&&n.goal&&n.goal.id==='work'),sch=!isWeekend()&&!typhoonNow();stats.schoolNotice=(stats.schoolNotice||0)+1;
  say('🏫 夕陽小學公告：上課時間週一到週五 8:00–15:30。'+(typhoonNow()?'今天颱風停課。':isWeekend()?'今天放假，學校沒有人。':clock<8?'還沒上課。':clock<15.5?'現在正在上課'+(inC.length?'（'+inC.map(n=>n.o.name).join('、')+'在教室裡）':'')+'。':'今天已經放學了。')
    +'招募導護志工：上學日早上 7:20–8:00 在門口按 F，跟小朋友說早安（$15 起）'+(gateDuty.day===day?'——你今天已經做過了，謝謝！':'。'));}
let bellAt=-1;
function lateAtGate(){if(isWeekend()||clock<8.05||clock>=10)return;   // a child who gets to the gate after the bell: a worried word, and it is counted
  for(const n of people){if(!n.o.kid||n.hidden||n.react||n.lateGate===day||!n.goal||n.goal.id!=='work'||Math.hypot(n.pos.x-SCHOOL.gx,n.pos.z-SCHOOL.gz)>2.6)continue;
    n.lateGate=day;stats.kidLate=(stats.kidLate||0)+1;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25)react(n,['遲到了……老師會不會罵我？','下次我要早一點出門……','呼、呼……還是遲到了。'][stats.kidLate%3],2,null);}}
function outOfSchool(){if(isWeekend()||clock<15.5||clock>=17)return;   // the end of the day: each child steps out of the gate happy, once a day
  for(const n of people){if(!n.o.kid||n.hidden||n.react||n.outDay===day||(n.goal&&n.goal.id==='work')||Math.hypot(n.pos.x-SCHOOL.gx,n.pos.z-SCHOOL.gz)>3)continue;
    n.outDay=day;stats.kidOut=(stats.kidOut||0)+1;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25){if(n.like>=2)n.like=Math.min(5,n.like+.05);react(n,n.like>=2?['放學囉！你是來接我的嗎？','放學囉～我們等一下去玩好不好？'][n.outDay%2]:['放學囉！','終於放學了，好餓喔！'][n.outDay%2],2,'wave');if(n.like>=2&&!buddy&&!quest)say('🎒 '+n.o.name+'放學了。點一下對方，可以陪小朋友走回家。',true);}}}
function schoolBell(){lateAtGate();outOfSchool();const k=Math.floor(clock*2);if(k===bellAt)return;const was=bellAt;bellAt=k;if(was<0||isWeekend()||typhoonNow())return;   // rings as the clock passes 8:00 and 15:30 (only on school days)
  if(k!==16&&k!==31)return;const v=hear(SCHOOL.x,SCHOOL.z,60);stats.bells=(stats.bells||0)+1;if(v<.05)return;
  [659,523,587,392,0,392,587,659,523].forEach((f,i)=>{if(f)setTimeout(()=>tone(f,.42,.11*v,'sine'),i*430);});
  say(k===16?'🔔 夕陽小學的鐘聲響了：上課囉！小朋友走進校門。':'🔔 夕陽小學的鐘聲響了：放學囉！小朋友要走路回家了。',true);}
function powerStep(dt){const P=power;gateStep();schoolBell();
  if(P.day!==day&&clock>=17&&clock<19){P.day=day;const gale=windS>9||(typeof typhoonNow==='function'&&typhoonNow());P.at=Math.random()<(gale?.7:.22)?19.5+Math.random()*3:-1;}   // each evening: will the power trip tonight, and when?
  if(!P.out&&P.at>0&&clock>=P.at&&clock<23.5){P.at=-1;powerOut();}
  if(!P.out){powerLedMat.color.setHex(0x30c050);return;}
  powerLedMat.color.setHex(Math.floor(performance.now()/320)%2?0xff3020:0x3a0a08);
  P.left-=dt*SPEEDS[speedIdx][0];
  if(P.fix>0){if(!nearPower()){P.fix=0;actKey='';say('你走開了，電箱還沒修好。',true);}else{P.fix+=dt;if(P.fix>=3){powerBack(true);return;}}}
  if(P.left<=0&&!(P.fix>0))powerBack(false);}
// --- bumper cars (the cars themselves and the neighbours who drive them are in 52-pets.js). $5 for a minute: W / S drive, A / D steer, bump the others ---
const bump={on:false,busy:false,t:0,score:0};
const bumpOpen=()=>clock>=10&&clock<21&&rain<.3&&!typhoonNow()&&!power.out;
function nearBump(){return!ride&&!onBus&&!seat&&!aloft&&!bump.on&&!ferris.on&&Math.hypot(pos.x-BUMP.gx,pos.z-BUMP.gz)<1.9;}
function bumpFade(fn){const B=bump;B.busy=true;canvas.style.transition='opacity .35s';canvas.style.opacity=0;setTimeout(()=>{B.busy=false;fn();actKey='';canvas.style.opacity=1;},380);}
function bumpStart(){const B=bump;if(B.busy)return;if(B.on){bumpEnd(false);return;}if(!nearBump()||crateNo('玩碰碰車'))return;
  if(power.out){say('停電了，碰碰車沒有電跑不動。先去把電箱修好吧。');return;}
  if(!bumpOpen()){say(rain>=.3?'下雨地板太滑，碰碰車先休息，等雨停再開。':'碰碰車早上 10 點到晚上 9 點才開，現在關著。');return;}
  if(cash<BUMP.cost){say('開一次碰碰車要 $'+BUMP.cost+'，你的錢不夠。'+cashOnlyHint(BUMP.cost));return;}
  cash-=BUMP.cost;sfxCoin();putDown();
  bumpFade(()=>{B.on=true;B.t=BUMP.T;B.score=0;vel.x=vel.z=0;jumpY=jumpV=0;crouch=false;emote='';pos.x=BUMP.gx;pos.z=BUMP.gz;pitch=0;stats.bumpRides=(stats.bumpRides||0)+1;
    say('🚗 你坐進黃色的碰碰車（$'+BUMP.cost+'），可以開 '+BUMP.T+' 秒。W 前進、S 倒車、A D 轉彎。去撞別的車！撞到有人開的車算 2 下，撞到空車算 1 下；撞滿 15 下有小獎品。F 可以提早下車。');});}
function bumpEnd(done){const B=bump;if(!B.on||B.busy)return;
  bumpFade(()=>{B.on=false;pos.x=BUMP.gx;pos.z=BUMP.gz;vel.x=vel.z=0;yaw=Math.PI/2;pitch=-.05;stats.bumpHits=(stats.bumpHits||0)+B.score;if(B.score>(stats.bumpBest||0))stats.bumpBest=B.score;
    let msg='🚗 '+(done?'時間到！':'你提早下車了。')+'這一趟撞到 '+B.score+' 下。';
    if(B.score>=15&&stats.bumpDay!==day){stats.bumpDay=day;cash+=10;sfxCoin();msg+='撞滿 15 下，管理員送你一張 $10 的獎券！（一天一次）';}else if(B.score>=15)msg+='今天的獎券已經拿過了。';
    say(msg);});}
const bumpText=()=>'🚗 碰碰車：剩 '+Math.max(0,Math.ceil(bump.t))+' 秒｜撞到 '+bump.score+' 下'+(bump.score>=15?' ✔':'（15 下有獎）')+'｜F 提早下車';
function ferrisPalNow(){const n=buddy;return n&&!buddyCome&&!buddyUmb&&!buddyKid&&!n.hidden&&!n.lie&&n.goal&&n.goal.id==='hang'&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<9?n:null;}   // the friend who is out walking with you, if they are close enough to climb in too
function ferrisFade(fn){const F=ferris;F.busy=true;canvas.style.transition='opacity .35s';canvas.style.opacity=0;setTimeout(()=>{F.busy=false;fn();actKey='';canvas.style.opacity=1;},380);}
function ferrisBoard(){const F=ferris;if(F.busy)return;if(F.on){ferrisOff(false);return;}if(!nearFerris()||crateNo('坐摩天輪'))return;
  if(power.out){say('停電了，摩天輪不能開。先去把電箱修好吧。');return;}
  if(!ferrisOpen()){say(clock<9||clock>=22?'摩天輪早上 9 點到晚上 10 點才開，現在關著。':'風太大了，摩天輪先停下來，等風小一點再開。');return;}
  if(cash<FERRIS.cost){say('坐一次摩天輪要 $'+FERRIS.cost+'，你的錢不夠。'+cashOnlyHint(FERRIS.cost));return;}
  let pal=ferrisPalNow();if(pal&&cash<FERRIS.cost*2){say('兩個人要 $'+FERRIS.cost*2+'，你的錢只夠買一張票。'+pal.o.name+'說：「沒關係，你去坐，我在下面等你。」');pal=null;}
  const cost=FERRIS.cost*(pal?2:1);cash-=cost;sfxCoin();putDown();sfxDoor(pos.x,pos.z);
  ferrisFade(()=>{if(pal&&ferrisPalNow()===pal){const A=ACT.ferrisPal;F.pal=pal;F.palSay=3;F.palN=0;pal.resume=null;pal.react=null;setGoal(pal,'ferrisPal');if(pal.want==='ferrisPal'){pal.act='ferrisPal';pal.phase='at';pal.settle=2;pal.path=[];stats.ferrisPals=(stats.ferrisPals||0)+1;}else{F.pal=null;setGoal(pal,'hang');cash+=FERRIS.cost;}}
    else if(pal){cash+=FERRIS.cost;pal=null;}
    F.on=true;F.g=ferrisLow();F.turn=0;F.top=false;vel.x=vel.z=0;jumpY=jumpV=0;crouch=false;emote='';pos.x=FERRIS.bx;pos.z=FERRIS.bz;yaw=0;pitch=-.1;stats.ferris=(stats.ferris||0)+1;
    say('🎡 你買了'+(F.pal?'兩張票（$'+FERRIS.cost*2+'），跟'+F.pal.o.name+'一起':'票（$'+FERRIS.cost+'），')+'坐進摩天輪的車廂。'+(F.pal?'對方坐在你的右手邊。':'')+'它會慢慢轉一圈，大約 '+FERRIS.T+' 秒。轉頭到處看看！想提早下來就按 F。');});}
function ferrisPalOff(){const F=ferris,n=F.pal;if(!n)return;F.pal=null;const A=ACT.ferrisPal;if(n.hidden||!n.goal||n.goal.id!=='ferrisPal')return;
  n.pos.x=A.ap[0];n.pos.z=A.ap[1];n.y=n.stand;setGoal(n,'hang');n.act=n.want;begin(n);buddyT=Math.max(buddyT,40);buddySay=4;}   // back on the ground beside you (the screen is dark for a moment), and the walk goes on
function ferrisOff(done){const F=ferris;if(!F.on||F.busy)return;sfxDoor(pos.x,pos.z);
  ferrisFade(()=>{ferrisPalOff();F.on=false;pos.x=FERRIS.bx;pos.z=FERRIS.bz-.4;vel.x=vel.z=0;yaw=0;pitch=-.05;say(done?'🎡 轉完一圈了。你打開小門，走下摩天輪。':'你跟管理員揮揮手，車廂轉到下面時你就先下來了。');});}
const ferrisText=()=>'🎡 摩天輪：離地 '+Math.max(0,ferrisPivot(ferris.g)[1]-1.95).toFixed(0)+' 公尺｜轉了 '+Math.min(100,ferris.turn/(2*Math.PI)*100).toFixed(0)+'%｜F 提早下來';
// --- the hang glider: it is kept at the top of the lighthouse. Step off and glide: you fly the way you look (A / D turn too), W dives, S flares.
//     On a sunny day the hot sand makes rising air, so you can soar along the beach and climb. Land on the red-and-white target for a prize. ---
const GL_TARGET=[-35,-8.6],GL_TOP=32;let glideG=null;
const glideSunny=()=>rain<.2&&dark<.3&&clock>=9&&clock<17&&seasonIdx!==3;
const glideLift=(x,z)=>glideSunny()&&z>WORLD.shore&&z<-6&&x>-90&&x<110;
function glideMesh(){const g=new THREE.Group(),sail=(c,v)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.85}));m.castShadow=true;g.add(m);};
  sail(0xf2761d,[0,1.55,-1.5, -3.3,1.38,1.0, 0,1.48,.75]);sail(0x1f8a8f,[0,1.55,-1.5, 0,1.48,.75, 3.3,1.38,1.0]);                      // the wing: an orange half and a teal half, nose forward (-z)
  const tube=new THREE.MeshStandardMaterial({color:0xd9d9d9,roughness:.5}),bar=(x0,y0,z0,x1,y1,z1)=>{const L=Math.hypot(x1-x0,y1-y0,z1-z0),m=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,L,6),tube);
    m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3((x1-x0)/L,(y1-y0)/L,(z1-z0)/L));g.add(m);};
  bar(0,1.52,-1.5,0,1.47,1.1);bar(-3.3,1.38,1.0,3.3,1.38,1.0);bar(-.55,.35,-.35,0,1.5,-.2);bar(.55,.35,-.35,0,1.5,-.2);bar(-.55,.35,-.35,.55,.35,-.35);   // keel, cross bar, and the triangle you hold
  const suit=new THREE.MeshStandardMaterial({color:0x34486a,roughness:.9}),skin=new THREE.MeshStandardMaterial({color:0xefc7a6,roughness:.8});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.2,1.1,4,8),suit);body.rotation.x=Math.PI/2;body.position.set(0,.62,.45);body.castShadow=true;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),skin);head.position.set(0,.68,-.42);g.add(head);bar(0,.8,.3,0,1.48,.1);g.visible=false;return g;}
{const red=new THREE.MeshStandardMaterial({color:0xd8402f,roughness:1}),wh=new THREE.MeshStandardMaterial({color:0xf6f1e4,roughness:1}),ring=(a,b,m,y)=>{const r=new THREE.Mesh(a?new THREE.RingGeometry(a,b,40):new THREE.CircleGeometry(b,32),m);
    r.rotation.x=-Math.PI/2;r.position.set(GL_TARGET[0],y,GL_TARGET[1]);r.receiveShadow=true;scene.add(r);};
  ring(1.7,2.4,red,.012);ring(.9,1.7,wh,.013);ring(0,.9,red,.014);                                                                         // the landing target on the sand
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,3.2,8),new THREE.MeshStandardMaterial({color:0xd9d9d9,roughness:.5}));pole.position.set(GL_TARGET[0]-2.6,1.6,GL_TARGET[1]+2.1);scene.add(pole);
  const sock=new THREE.Mesh(new THREE.ConeGeometry(.2,1.1,10,1,true),new THREE.MeshStandardMaterial({color:0xf2761d,side:THREE.DoubleSide,roughness:.9}));sock.rotation.z=Math.PI/2;sock.position.set(GL_TARGET[0]-2,3.05,GL_TARGET[1]+2.1);scene.add(sock);}
// three hoops hang in the air between the lighthouse and the beach: fly through them in order on your way down
const GL_RINGS=[[-45.1,7.8,-42.4],[-39,5.9,-33],[-40.5,4.2,-23.5]],ringG=new THREE.Group();
{let px=WORLD.isle.x,pz=WORLD.isle.z;for(const q of GL_RINGS){const m=new THREE.Mesh(new THREE.TorusGeometry(2.4,.11,8,30),new THREE.MeshBasicMaterial({color:0xf5c518,transparent:true,opacity:.9}));
    m.position.set(q[0],q[1],q[2]);m.rotation.y=Math.atan2(q[0]-px,q[2]-pz);ringG.add(m);px=q[0];pz=q[2];}ringG.visible=false;scene.add(ringG);}
function ringShow(){const G=glide;ringG.children.forEach((m,i)=>{const s=G.rs[i],next=i===G.ri;m.material.color.setHex(s===1?0x4fd06a:s===2?0x9a9a9a:0xf5c518);m.material.opacity=s===1?.4:s===2?.25:next?.95:.45;m.scale.setScalar(next?1:.92);});}
function ringStep(){const G=glide;if(G.ri>=GL_RINGS.length)return;const q=GL_RINGS[G.ri],dx=G.x-q[0],dy=G.y-.6-q[1],dz=G.z-q[2];
  if(Math.hypot(dx,dy,dz)<2.4){G.rs[G.ri]=1;G.ri++;tone(660+G.ri*220,.2,.2,'sine');stats.ringsGot=(stats.ringsGot||0)+1;ringShow();say('⭕ 穿過第 '+G.ri+' 個圈圈！'+(G.ri<3?'下一個在前面，亮黃色的那個。':'三個都穿過了！現在對準沙灘上的紅白靶心降落。'),true);return;}
  const p=G.ri?GL_RINGS[G.ri-1]:[G.x0,0,G.z0],ux=q[0]-p[0],uz=q[2]-p[2];if((dx*ux+dz*uz)/Math.hypot(ux,uz)>3){G.rs[G.ri]=2;G.ri++;ringShow();}}   // flew past it: it goes grey and the next one lights up
function glideStart(){const G=glide;if(G.on||aloft!==true)return;
  if(rain>.5||windS>7||(typeof typhoonNow==='function'&&typhoonNow())){say(windS>7?'風太大了，滑翔翼會被吹翻，等風小一點再飛。':'雨太大，翅膀濕了飛不起來，等雨停再飛。');return;}
  const I=WORLD.isle;G.on=true;scope=false;G.yaw=yaw;G.x=I.x-Math.sin(yaw)*1.9;G.z=I.z-Math.cos(yaw)*1.9;G.y=TOWER_Y+1.5;G.v=7;G.vy=0;G.bank=G.tilt=0;G.x0=G.x;G.z0=G.z;G.t=0;G.top=G.y;G.lifted=G.bumped=false;G.ri=0;G.rs=[0,0,0];ringShow();
  crouch=false;emote='';actKey='';stats.glides=(stats.glides||0)+1;noise(.7,900,1,.14);if(!glideG){glideG=glideMesh();scene.add(glideG);}glideG.visible=true;
  say('🪂 你背上滑翔翼，從燈塔頂跳出去了！往你看的方向飛（A / D 也可以轉彎）。W 俯衝變快、S 拉高變慢。晴天飛到沙灘上面會被熱空氣往上托。前面空中有三個黃色圈圈，照順序穿過去，再降落在沙灘西邊的紅白靶心！');}
const glideText=()=>'🪂 滑翔翼：高度 '+Math.max(0,glide.y-1.2).toFixed(0)+' 公尺，速度 '+glide.v.toFixed(0)+(glide.vy>.2?'，↑ 上升氣流托著你':'，慢慢下降')+'｜圈圈 '+glide.rs.filter(v=>v===1).length+'/3｜W 俯衝 · S 拉高 · A/D 轉彎';
function glideLand(land){const G=glide;G.on=false;aloft=false;if(glideG)glideG.visible=false;actKey='';jumpY=jumpV=0;
  let px=G.x,pz=G.z,blown=false;const ok=(x,z)=>!blocked(x,z)&&!roomAt(x,z);                        // find a free place to stand (or swim): beside you first, else back toward the street
  if(!ok(px,pz)){let found=false;out:for(let r=.5;r<=5;r+=.5)for(let a=0;a<8;a++){const x=G.x+Math.cos(a*.785)*r,z=G.z+Math.sin(a*.785)*r;if(ok(x,z)){px=x;pz=z;found=true;break out;}}
    if(!found){const tz=land?-9.5:-20;for(let k=1;k<=400;k++){const u=k/400,x=G.x*(1-u),z=G.z+(tz-G.z)*u;if(ok(x,z)){px=x;pz=z;blown=true;break;}}}}
  pos.x=px;pos.z=pz;vel.x=vel.z=0;pitch=-.05;
  const far=Math.round(Math.hypot(px-G.x0,pz-G.z0)),secs=Math.round(G.t);stats.glideFar=Math.max(stats.glideFar||0,far);stats.glideTime=Math.max(stats.glideTime||0,secs);
  let msg=(land?'🪂 落地！你把滑翔翼收起來。':'💦 噗通！你降落在海裡，把滑翔翼收起來，游回岸上吧。')+'這一趟飛了 '+far+' 公尺、'+secs+' 秒，最高 '+Math.round(G.top-1.2)+' 公尺。';
  const td=Math.hypot(px-GL_TARGET[0],pz-GL_TARGET[1]);
  if(land&&td<2.6){stats.glideHits=(stats.glideHits||0)+1;const bull=td<1;
    if(stats.glideDay!==day){stats.glideDay=day;const pay=bull?40:20;cash+=pay;sfxCoin();if(stats.glideHits===1)addRep(1);msg+=(bull?'🎯 正中紅心！':'🎯 降落在靶上！')+'海邊救生隊給你獎金 $'+pay+(stats.glideHits===1?'（名聲 +1）':'')+'。';}
    else msg+=(bull?'🎯 又是正中紅心！':'🎯 又降落在靶上！')+'（今天的獎金領過了，明天再來。）';}
  else if(land&&far>=70&&!stats.glideLong){stats.glideLong=1;addRep(1);msg+='飛這麼遠，街上的人都看到了（名聲 +1）。';}
  const got=G.rs.filter(v=>v===1).length;
  if(got){msg+='⭕ 穿過 '+got+'/3 個圈圈。';
    if(got===3){stats.ringAll=(stats.ringAll||0)+1;if(stats.ringDay!==day){stats.ringDay=day;cash+=30;sfxCoin();msg+='三個全中，飛行獎金 $30！';}
      if(land&&td<2.6&&!stats.glidePerfect){stats.glidePerfect=1;addRep(1);msg+='三個圈圈加上靶心——完美飛行（名聲 +1）！';}}}
  G.ri=0;G.rs=[0,0,0];ringShow();
  if(blown)msg+='（你飛出夕陽街的範圍了，風把你帶回邊邊。）';say(msg);sfxBump();}
function glideStep(dt,f,s){const G=glide;ringG.visible=G.on||aloft===true;if(!G.on)return;dt=Math.min(dt,.1);G.t+=dt;
  if(s)yaw-=s*1.5*dt;                                                                   // A / D (or the stick) turn your head, and the wing follows
  let d=yaw-G.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const turn=Math.max(-1.3*dt,Math.min(1.3*dt,d));G.yaw+=turn;G.bank+=(turn/dt*.4-G.bank)*(1-Math.exp(-dt*5));
  const dive=f>.3,flare=f<-.3,lift=glideLift(G.x,G.z)?2.4*Math.max(0,Math.min(1,(G.y-2.5)/3)):0;   // the rising air fades out near the ground, so you can still land on the sand
  G.v+=((dive?14:flare?6:9.5)-G.v)*(1-Math.exp(-dt*1.6));G.vy+=(lift-(dive?4.4:flare?.8:1.15)-G.vy)*(1-Math.exp(-dt*2.5));G.tilt+=((dive?-.24:flare?.2:0)-G.tilt)*(1-Math.exp(-dt*4));
  const nx=Math.max(-100,Math.min(118,G.x-Math.sin(G.yaw)*G.v*dt)),nz=Math.max(-95,Math.min(82,G.z-Math.cos(G.yaw)*G.v*dt)),ny=Math.min(GL_TOP,G.y+G.vy*dt);
  if(ny<7.5&&roomAt(nx,nz)){G.v=Math.min(G.v,.8);if(!G.bumped){G.bumped=true;say('砰！滑翔翼碰到房子了，你沿著牆慢慢滑下來。',true);}}else{G.x=nx;G.z=nz;}   // it will not fly into a house: you slide down outside the wall
  G.y=roomAt(G.x,G.z)?Math.max(7.5,ny):ny;if(G.y>G.top)G.top=G.y;
  if(lift>1&&!G.lifted){G.lifted=true;stats.glideLifts=(stats.glideLifts||0)+1;say('☀️ 熱熱的沙灘上有上升氣流，把你往上托！沿著沙灘飛，可以越飛越高。',true);}
  pos.x=G.x;pos.z=G.z;vel.x=vel.z=0;ringStep();
  const land=G.z>WORLD.shore-.4||onIsle(G.x,G.z)||onPier(G.x,G.z)||onRaft(G.x,G.z);
  if(G.y<=(land?1.25:.5)){glideLand(land);return;}
  if(G.y<12)for(const n of people){if(n.hidden||n.lie||n.react||n.glideDay===day||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-G.x,n.pos.z-G.z)>10)continue;
    n.glideDay=day;stats.glideWaves=(stats.glideWaves||0)+1;if(n.o.kid)n.like=Math.min(5,n.like+.1);react(n,n.o.kid?'哇！有人在天上飛！嗨——':'是滑翔翼耶！降落要小心喔——',2.6,'wave');break;}
  glideG.position.set(G.x,G.y-1.2,G.z);glideG.rotation.set(G.tilt,G.yaw,G.bank,'YXZ');
  camera.position.set(G.x+Math.sin(yaw)*6.5,G.y+1.6,G.z+Math.cos(yaw)*6.5);camera.rotation.set(-.16+pitch*.5,yaw,0);camera.updateMatrixWorld();}
// --- the sea courier job: on the boat or the jet ski, pick up four parcels at the orange buoy west of the pier and run them out to the three
//     swimming rafts and the lighthouse island, in any order you like. Paid per parcel, with a bonus for a quick round. Three rounds a day. ---
const CR_START=[16.6,-21.5],CR_PAY=12,CR_BONUS=30,CR_MAX=3,CR_LIMIT=240;
const crDrops=()=>[...WORLD.rafts.map((r,i)=>({x:r[0],z:r[1],R:r[2]+3.6,y:3.4,name:['西邊的浮台','中間的浮台','東邊的浮台'][i]})),{x:WORLD.isle.x+WORLD.isle.r*.8,z:WORLD.isle.z+WORLD.isle.r*.6,R:6.8,y:4.8,name:'燈塔島'}];
let seaJob=null,seaJobDay=-1,seaJobRuns=0,seaJobBest={},seaJobG=null,seaJobSlowAt=-1e9;
const seaJobPar=jet=>jet?38:60;
const atCourier=()=>!!ride&&!!ride.S.water&&!quest&&!seaJob&&Math.hypot(ride.x-CR_START[0],ride.z-CR_START[1])<8;
function seaJobMake(){const buoy=new THREE.Group(),or=new THREE.MeshStandardMaterial({color:0xf2761d,roughness:.6});
  const b=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),or);b.scale.y=.7;b.position.y=.08;buoy.add(b);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.5,6),M.steel);pole.position.y=.95;buoy.add(pole);
  const box=new THREE.Mesh(new THREE.BoxGeometry(.34,.3,.34),new THREE.MeshStandardMaterial({color:0xb98a55,roughness:.9}));box.position.y=1.8;buoy.add(box);
  const tape=new THREE.Mesh(new THREE.BoxGeometry(.36,.06,.36),or);tape.position.y=1.8;buoy.add(tape);
  buoy.position.set(CR_START[0],0,CR_START[1]);scene.add(buoy);
  const marks=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.9,1.8,4),new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.3,.2),transparent:true,opacity:.85,fog:false}));m.rotation.x=Math.PI;m.visible=false;scene.add(m);marks.push(m);}
  seaJobG={buoy,marks};}
const seaJobText=()=>{const c=seaJob,secs=(performance.now()-c.t0)/1000;return'海上快遞：還有 '+c.left.length+' 個包裹（'+c.left.map(d=>d.name).join('、')+'），'+secs.toFixed(0)+' 秒'+(secs<=seaJobPar(c.jet)?'（'+seaJobPar(c.jet)+' 秒內送完有獎金）':'');};
function startCourier(){if(seaJob)return;if(!ride||!ride.S.water){say('要在小船或水上摩托車上才能接海上快遞。');return;}if(quest){say('你現在有別的任務，先做完。');return;}
  if(Math.hypot(ride.x-CR_START[0],ride.z-CR_START[1])>=8){say('把船開到碼頭西邊的橘色浮標旁邊，才能拿包裹。');return;}
  if(clock<7||clock>=19){say('海上快遞只在早上 7 點到晚上 7 點收件。');return;}
  if(seaJobDay!==day){seaJobDay=day;seaJobRuns=0;}
  if(seaJobRuns>=CR_MAX){say('今天的包裹都送完了（一天 '+CR_MAX+' 趟），明天再來。');return;}
  seaJobRuns++;seaJob={left:crDrops(),t0:performance.now(),jet:!!ride.jet,off:0,n:0,pay:0};actKey='';sfxBell();stats.courierRuns=(stats.courierRuns||0)+1;
  say('📦 你從浮標上拿了 4 個包裹：要送到三個浮台和燈塔島，順序隨你。開到發亮的橘色箭頭下面、慢下來，就會把包裹放好。每個 $'+CR_PAY+'，'+seaJobPar(seaJob.jet)+' 秒內全部送完再加 $'+CR_BONUS+'。');}
function seaJobEnd(msg){seaJob=null;actKey='';say(msg);}
function seaJobStep(dt){if(!seaJobG)seaJobMake();const G=seaJobG,t=performance.now()/1000,c=seaJob;
  G.buoy.position.y=Math.sin(t*1.7)*.05;G.buoy.rotation.z=Math.sin(t*1.1)*.05;
  G.marks.forEach((m,i)=>{const d=c&&c.left[i];m.visible=!!d;if(d){m.position.set(d.x,d.y+Math.sin(t*3+i)*.25,d.z);m.rotation.y=t*1.5;}});
  if(!c)return;const secs=(performance.now()-c.t0)/1000,r=ride&&ride.S.water?ride:null;
  if(!r){c.off+=dt;if(c.off>25){seaJobEnd('你離開船太久了，剩下的包裹被別人接手送走了。'+(c.pay?'已經送到的 $'+c.pay+' 還是你的。':''));return;}}else c.off=0;
  if(secs>CR_LIMIT){seaJobEnd('送太久了，剩下的包裹被別人接手送走了。'+(c.pay?'已經送到的 $'+c.pay+' 還是你的。':''));return;}
  if(!r)return;const i=c.left.findIndex(d=>Math.hypot(r.x-d.x,r.z-d.z)<d.R);if(i<0)return;
  if(Math.abs(r.v)>=7){if(performance.now()-seaJobSlowAt>4000){seaJobSlowAt=performance.now();say('太快了！慢下來才能把包裹放好。',true);}return;}
  const d=c.left.splice(i,1)[0];c.n++;c.pay+=CR_PAY;cash+=CR_PAY;stCash=cash;sfxCoin();actKey='';
  if(c.left.length){say('📦 包裹送到'+d.name+'了（+$'+CR_PAY+'）。還有 '+c.left.length+' 個：'+c.left.map(q=>q.name).join('、')+'。',true);return;}
  const kind=c.jet?'jet':'boat',par=seaJobPar(c.jet),fast=secs<=par,best=seaJobBest[kind];let bonus=0;if(fast){bonus=CR_BONUS;cash+=bonus;stCash=cash;}
  const rec=!best||secs<best;if(rec)seaJobBest[kind]=+secs.toFixed(1);stats.courier=(stats.courier||0)+1;if(fast)stats.courierFast=(stats.courierFast||0)+1;if(seaJobRuns===1)addRep(1);sfxBell();
  seaJobEnd('📦 四個包裹都送到了！用了 '+secs.toFixed(1)+' 秒，賺到 $'+(c.pay+bonus)+(fast?'（含準時獎金 $'+bonus+'）':'（超過 '+par+' 秒，沒有獎金）')+'。'+(rec?(best?'新紀錄！':''):'你的最快紀錄是 '+best+' 秒。')+(seaJobRuns<CR_MAX?'今天還可以再送 '+(CR_MAX-seaJobRuns)+' 趟。':'今天的包裹送完了。'));}
const seaJobSave=()=>({d:seaJobDay,r:seaJobRuns,b:seaJobBest});
function seaJobLoad(o){seaJob=null;seaJobDay=-1;seaJobRuns=0;seaJobBest={};if(o){seaJobDay=o.d==null?-1:o.d;seaJobRuns=o.r||0;if(o.b&&typeof o.b==='object')for(const k of ['jet','boat'])if(+o.b[k]>0)seaJobBest[k]=+o.b[k];}}
// --- sandcastles: on the dry sand you can build one, a pat at a time; neighbours stop to look, children come down to see it and add a shell,
//     rain flattens it and the tide takes it overnight. One castle at a time. ---
const CASTLE_STAGE=['一個圓圓的沙堆','一圈城牆和四個角樓','中間一座高塔','塔頂一面小紅旗'];
let castle=null,castleG=null,castleAt=-1e9,castleRepDay=-1,castleId=0;
const onSand=(x,z)=>z>WORLD.shore+1&&z<-6.5&&x>-90&&x<110&&!roomAt(x,z);
const castleDone=()=>!!castle&&castle.s>=4;
const castleNear=(r)=>!!castle&&Math.hypot(pos.x-castle.x,pos.z-castle.z)<(r||2.2);
function castleMesh(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xcfb583,roughness:1}),P=[];
  const part=()=>{const q=new THREE.Group();g.add(q);P.push(q);return q;},add=(q,geo,x,y,z,mat)=>{const k=new THREE.Mesh(geo,mat||m);k.position.set(x,y,z);k.castShadow=true;q.add(k);return k;};
  {const q=part(),d=add(q,new THREE.SphereGeometry(.5,16,8,0,Math.PI*2,0,Math.PI/2),0,0,0);d.scale.y=.36;}
  {const q=part();add(q,new THREE.BoxGeometry(.56,.2,.56),0,.24,0);for(const i of [-1,1])for(const j of [-1,1]){add(q,new THREE.CylinderGeometry(.085,.1,.34,10),i*.28,.3,j*.28);add(q,new THREE.ConeGeometry(.1,.12,10),i*.28,.53,j*.28);}}
  {const q=part();add(q,new THREE.CylinderGeometry(.13,.15,.4,12),0,.52,0);add(q,new THREE.ConeGeometry(.17,.2,12),0,.82,0);}
  {const q=part();add(q,new THREE.CylinderGeometry(.008,.008,.3,5),0,1.05,0,M.black);const f=add(q,new THREE.PlaneGeometry(.16,.1),.085,1.14,0,new THREE.MeshBasicMaterial({color:0xe5483c,side:THREE.DoubleSide}));f.castShadow=false;}
  const sh=[];for(let i=0;i<3;i++){const k=add(g,new THREE.SphereGeometry(.045,8,5),Math.cos(i*2.1+.4)*.4,.075,Math.sin(i*2.1+.4)*.4,M.ceramic);k.scale.y=.45;k.visible=false;sh.push(k);}
  g.visible=false;scene.add(g);return{g,P,sh};}
function castleShow(){if(!castleG)castleG=castleMesh();const {g,P,sh}=castleG;if(!castle){g.visible=false;return;}
  g.visible=true;g.position.set(castle.x,-.01,castle.z);g.scale.set(1,Math.max(.12,1-(castle.melt||0)/25*.85),1);P.forEach((q,i)=>q.visible=i<castle.s);sh.forEach((k,i)=>k.visible=i<(castle.sh||0));}
function castleGone(why){if(!castle)return;const near=castleNear(40);castle=null;castleShow();actKey='';if(near&&why)say(why,true);}
function castleBuild(){if(ride||onBus||seat)return;const now=performance.now();if(now-castleAt<900)return;
  if(rainOn||snowCover>.2){say(snowCover>.2?'沙灘被雪蓋住了，現在堆不起來。':'下雨的時候沙子會被沖散，等雨停再堆。');return;}
  if(castle&&castle.s<4&&castleNear()){castle.s++;}
  else if(castleDone()&&castleNear()){say('這座沙堡已經蓋好了。走遠一點可以再蓋一座新的（舊的會被推平）。');return;}
  else{const x=pos.x-Math.sin(yaw)*.95,z=pos.z-Math.cos(yaw)*.95;if(!onSand(x,z)||blocked(x,z)){say('要在乾的沙子上才能堆沙堡。離海浪遠一點、前面空一點。');return;}
    castle={x,z,s:1,d:day,sh:0,melt:0,id:++castleId};}
  castleAt=now;actKey='';noise(.14,420,.9,.14);castleShow();
  if(castle.s<4){say('你拍了拍沙子：做好了'+CASTLE_STAGE[castle.s-1]+'（'+castle.s+'/4）。再按一次「堆沙堡」繼續。',true);return;}
  stats.castles=(stats.castles||0)+1;sfxBell();stam=Math.min(1,stam+.1);let bonus='';if(castleRepDay!==day){castleRepDay=day;addRep(1);bonus='街坊覺得你很有趣（名聲 +1，一天一次）。';}
  say('🏰 沙堡蓋好了！'+CASTLE_STAGE[3]+'在風裡飄。'+bonus+'小孩看到會跑來看；下雨或過了一晚，它就會被沖走。');
  for(const n of people)if(!n.hidden&&!n.lie&&!n.react&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-castle.x,n.pos.z-castle.z)<9){castleFan(n);break;}}
function castleFan(n){n.castleSaw=castle.id;n.like=Math.min(5,n.like+.2);stats.castleFans=(stats.castleFans||0)+1;react(n,n.o.kid?'哇——是沙堡！好厲害！':'這是你堆的沙堡嗎？真可愛。',3,'wave');}
function castleKid(n){if(!castleDone())return;n.castleSaw=castle.id;n.like=Math.min(5,n.like+.4);stats.castleKids=(stats.castleKids||0)+1;
  if((castle.sh||0)<3){castle.sh=(castle.sh||0)+1;castleShow();react(n,'我幫沙堡放一個貝殼！',3,'wave');}else react(n,'這是整條街最棒的沙堡！',3,'wave');}
let castleTick=0;
function castleStep(dt){if(!castle)return;
  if(castle.d!==day){castleGone('昨天晚上漲潮，沙堡被海水帶走了。沙灘又變平了，可以再蓋一座。');return;}
  if(rain>.5||snowCover>.3){castle.melt=(castle.melt||0)+dt;castleShow();if(castle.melt>=25){castleGone('雨把沙堡沖平了。');return;}}
  castleTick-=dt;if(castleTick>0||!castleDone())return;castleTick=.5;
  for(const n of people)if(!n.hidden&&!n.lie&&!n.react&&n.castleSaw!==castle.id&&n.phase!=='at'&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-castle.x,n.pos.z-castle.z)<3.2){castleFan(n);break;}}
const castleSave=()=>castle?{x:+castle.x.toFixed(2),z:+castle.z.toFixed(2),s:castle.s,d:castle.d,sh:castle.sh||0,r:castleRepDay}:{r:castleRepDay};
function castleLoad(o){castle=null;castleRepDay=-1;if(o){castleRepDay=o.r==null?-1:o.r;if(o.s&&o.d===day&&onSand(o.x,o.z))castle={x:o.x,z:o.z,s:Math.min(4,o.s),d:o.d,sh:Math.min(3,o.sh||0),melt:0,id:++castleId};}castleShow();}
// --- and the children build their own: on a dry afternoon one of them goes down to the same patch of sand and pats a castle up, stage by stage.
//     Click it while they are at it to lend a hand. It goes the way of yours: rain, or the night tide. ---
const KID_SAND=[6,-8.3];let kidCastle=null,kidCastleG=null,kidHelpAt=-1e9;
const kidBuilder=()=>people.find(n=>!n.hidden&&n.goal&&n.goal.id==='sandplay'&&n.act===n.want&&n.phase==='at');
const kidCastleDone=()=>!!kidCastle&&kidCastle.d===day&&kidCastle.s>=4;
function kidCastleMake(){kidCastleG=castleMesh();const h=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.3,1.1),new THREE.MeshBasicMaterial({visible:false}));h.position.y=.6;kidCastleG.g.add(h);
  h.userData={get tip(){const K=kidCastle;return!K?'':K.s<4&&kidBuilder()?'點一下：幫'+K.by+'拍一拍沙子':K.by+'堆的沙堡'+(K.s<4?'（還沒蓋完）':'');},act:kidCastleHelp};interact.push(h);kidCastleG.g.scale.setScalar(.85);}
function kidCastleShow(){if(!kidCastleG)kidCastleMake();const {g,P,sh}=kidCastleG,K=kidCastle;if(!K){g.visible=false;g.position.y=-50;return;}
  g.visible=true;g.position.set(K.x,-.01,K.z);g.scale.set(.85,.85*Math.max(.12,1-(K.melt||0)/25*.85),.85);P.forEach((q,i)=>q.visible=i<K.s);sh.forEach((k,i)=>k.visible=i<(K.sh||0));}
function kidCastleUp(n,helped){const K=kidCastle;if(!K||K.s>=4)return;K.s++;K.t=0;kidCastleShow();noise(.1,420,.9,Math.hypot(pos.x-K.x,pos.z-K.z)<14?.1:0);
  if(K.s<4)return;stats.kidCastles=(stats.kidCastles||0)+1;if(n){n.need.fun=Math.min(1,n.need.fun+.3);n.mood=Math.min(1,n.mood+.2);react(n,helped?'蓋好了！我們一起蓋的！':'蓋好了！你看我的沙堡！',3.5,'wave',()=>{if(n.goal&&n.goal.id==='sandplay')endGoal(n,true);});}
  if(Math.hypot(pos.x-K.x,pos.z-K.z)<25)say('🏰 '+K.by+'的沙堡蓋好了'+(helped?'，你也有幫忙。':'。'),true);}
function kidCastleHelp(){const K=kidCastle;if(!K)return;if(Math.hypot(pos.x-K.x,pos.z-K.z)>3){say('走近一點才摸得到沙堡。');return;}const n=kidBuilder();
  if(K.s>=4){say('這是'+K.by+'堆的沙堡，蓋得很認真。');return;}if(!n){say(K.by+'的沙堡才蓋到一半，人不知道跑哪去了。');return;}
  const now=performance.now();if(now-kidHelpAt<1200)return;kidHelpAt=now;castleAt=now;K.helped=(K.helped||0)+1;n.like=Math.min(5,n.like+.4);stats.kidCastleHelp=(stats.kidCastleHelp||0)+1;
  const last=K.s===3;kidCastleUp(n,true);if(!last){react(n,'謝謝你幫我！再來要蓋'+['','城牆','高塔','旗子'][K.s]+'！',2.5,'wave');say('你幫'+K.by+'拍了拍沙子（'+K.s+'/4）。'+K.by+'很開心。',true);}}
function kidCastleStep(dt){const n=kidBuilder();let K=kidCastle;
  if(K&&K.d!==day){kidCastle=K=null;kidCastleShow();}
  if(K&&(rain>.5||snowCover>.3)){K.melt=(K.melt||0)+dt;kidCastleShow();if(K.melt>=25){kidCastle=K=null;kidCastleShow();}}
  if(!n)return;if(!K||K.s>=4){if(K&&K.s>=4)return;kidCastle=K={x:KID_SAND[0],z:KID_SAND[1]-.85,s:0,d:day,sh:0,melt:0,t:0,by:n.o.name};kidCastleShow();}
  if(K.s===0)K.by=n.o.name;K.t+=dt;if(K.t>=3.2)kidCastleUp(n,false);}
const kidCastleSave=()=>kidCastle?{s:kidCastle.s,d:kidCastle.d,by:kidCastle.by,sh:kidCastle.sh||0}:null;
function kidCastleLoad(o){kidCastle=null;if(o&&o.d===day&&o.s>0&&typeof o.by==='string')kidCastle={x:KID_SAND[0],z:KID_SAND[1]-.85,s:Math.min(4,o.s),d:o.d,sh:Math.min(3,o.sh||0),melt:0,t:0,by:o.by.slice(0,8)};kidCastleShow();}
const KEY={busJob:'K',unstuck:'⌫',drive:'E',claw:'F',crumb:'B',helmet:'0',tire:'F',serve:'F',call:'Y',climb:'L',scope:'O',crouch:'C',fish:'G',horn:'H',beam:'L',flash:'Shift+L',run:'Shift',nap:'Z',radio:'R',jump:'空白',pick:'E',drop:'E',throw:'點畫面',sit:'Q',stand:'Q',in:'F',out:'F',bus:'F',off:'F',taxi:'T',ice:'F',fuel:'C',paint:'N',race:'B',fare:'K',tune:'U',hb:'空白',wave:'X',dance:'J',sand:'6',courier:'7',dup:'空白',ddn:'C',glide:'9',trick:'空白',wheel:'F',bumpcar:'F',power:'F',boost:'J',gate:'F',pour:'C'};
const RADIO=['drive','dusk','day','shop','beach','news',''];let radioIdx=0;                // the car radio: pick your own tune, or silence
function nextRadio(){radioIdx=(radioIdx+1)%RADIO.length;wantSince=-9;newsAt=0;say('收音機：'+(RADIO[radioIdx]==='news'?'夕陽街新聞台（會播報天氣、活動和街上發生的事）':RADIO[radioIdx]?TRACKS[RADIO[radioIdx]].name:'關掉'));}
let runLock=false;                                                          // the Run button: stays on until you press it again
function toggleRun(){if(crateNo('跑'))return;runLock=!runLock;say(runLock?'跑步：開。體力用完會自動變回走路。':'跑步：關。');}
// hazard lights on your own car: both indicators flash, in the car or after you get out; stopped in the road with them on, the parking warden waits twice as long
let hazard=false;
// your own indicators by hand (the ⬅ / ➡ buttons while driving): like a real car they switch themselves off once you have turned that way and straightened the wheel
let manSig=0,manTurned=false,toldSig=false;
function sigToggle(d){manSig=manSig===d?0:d;manTurned=false;if(manSig)stats.manSig=(stats.manSig||0)+1;tone(manSig?1200:900,.04,.05,'square');
  if(manSig&&!toldSig){toldSig=true;say('↔️ 你自己打了'+(d<0?'左':'右')+'邊的方向燈，告訴後面和對面的車「我要往這邊轉」。往這邊轉完彎、方向盤回正，它會自己跳掉；再按一次也可以關掉。',true);}}
// pulling out from the kerb: parked neatly with the left indicator on, the next car coming up behind in your lane stops and flashes its lamps to let you out
let toldLet=false,toldLetGo=false,letThx=null,hazThxT=0,toldCut=false;
// saying thank you to the car that let you out: hazards on (or a tap on the horn) within 8 seconds of pulling out, and the driver flashes back
function thankLet(how){if(!letThx||performance.now()>letThx.until)return false;const c=letThx.c;letThx=null;c.flashT=1.1;if(how!=='horn')hazThxT=performance.now()+2200;stats.letThx=(stats.letThx||0)+1;
  say(how==='horn'?'📯 你輕輕「叭」一聲跟後面讓你的車說謝謝，對方也閃了一下大燈：「不客氣～」':'⚠️ 你閃了雙黃燈跟後面讓你的車說謝謝，對方也閃了一下大燈：「不客氣～」',true);return true;}
function letOutStep(r){if(r.kind!=='car')return;const k=parkKerb(r),now=performance.now(),want=manSig===-1&&Math.abs(r.v)<1&&!!k&&k.ok&&!k.zebra&&k.g<1.2;
  const fx=Math.cos(r.h),fz=-Math.sin(r.h);
  if(hazThxT&&now>hazThxT){hazThxT=0;if(hazard)hazard=false;}   // the thank-you flash goes off by itself after a few blinks
  if(Math.abs(r.v)<1&&k&&k.ok&&!k.zebra&&k.g<1.2){r.kerbAt=now;if(manSig===-1)r.kerbSig=now;r.cutDone=false;}   // sitting at the kerb (and whether you indicated)
  else if(!r.cutDone&&Math.abs(r.v)>1.5&&now-(r.kerbAt||-1e9)<4000){r.cutDone=true;if(now-(r.kerbSig||-1e9)>6000&&!manSig)   // pulled out without indicating: a car close behind in the lane honks
    for(const c of cars){if(!c.on||c.broke||c.v<3)continue;const hx=Math.cos(c.h),hz=-Math.sin(c.h);if(hx*fx+hz*fz<.8)continue;const dx=r.x-c.x,dz=r.z-c.z,ahead=dx*hx+dz*hz;if(ahead<4||ahead>18||Math.abs(dx*hz-dz*hx)>3.2)continue;
      c.honk=2.4;c.yellT=2.4;c.yellTxt='嚇我一跳！要開出來也打個方向燈嘛！';sfxHonk(c.x,c.z);stats.cutHonk=(stats.cutHonk||0)+1;
      if(!toldCut){toldCut=true;say('📯 你沒打方向燈就從路邊開出來，後面的車嚇一跳按了喇叭。下次先按「⬅ 左方向燈」，等後面的車讓你再開出去。',true);}break;}}
  for(const c of cars){if(!c.on||c.broke)continue;
    if(c.letBy){if(now>c.letEnd||(!want&&(Math.abs(r.v)>2.5||!manSig))){c.letBy=false;c.letT=0;if(Math.abs(r.v)>2.5)letThx={c,until:now+8000};if(want&&!toldLetGo){toldLetGo=true;say('後面那台車等了好一下，你都沒開出去，司機只好繞過去了。下次看到對方閃大燈，就趁機開出去吧。');}}else c.letT=.5;continue;}
    if(!want||(c.letCd||0)>now)continue;
    const hx=Math.cos(c.h),hz=-Math.sin(c.h);if(hx*fx+hz*fz<.9)continue;
    const dx=r.x-c.x,dz=r.z-c.z,ahead=dx*hx+dz*hz,side=Math.abs(dx*hz-dz*hx);if(ahead<7||ahead>30||side>3.2)continue;
    c.letBy=true;c.letT=.5;c.letEnd=now+9000;c.letCd=now+30000;c.flashT=1.1;stats.letOut=(stats.letOut||0)+1;
    if(!toldLet){toldLet=true;say('🚗 後面開來的車看到你打左邊方向燈，停下來閃了兩下大燈：「請先走！」趁現在開出去吧。',true);}
    break;}}
function sigStep(r){letOutStep(r);if(!manSig)return;const st=r.st||0;
  if(Math.abs(st)>.5&&(st>0?-1:1)===manSig){if(!manTurned&&quest&&quest.in&&(quest.fare||quest.lift)){quest.sigTurns=(quest.sigTurns||0)+1;   // a passenger notices you indicating before the turn
      if(quest.sigTurns===2)say('🙂 後座的乘客點點頭：「你轉彎都會先打方向燈耶，坐起來好安心。」',true);}manTurned=true;}
  else if(manTurned&&Math.abs(st)<.1){manSig=0;manTurned=false;stats.sigAuto=(stats.sigAuto||0)+1;}}
// --- the crash helmet: it hangs on the motorbike. Put it on (0) before riding off: the patrolman reminds you the first time he sees you without it and
//     fines you after that; people on foot tell you too. With it on, he gives you a nod once a day ---
let helmetOn=false,toldHelmet=false,helmetWarnDay=-1,helmetGoodDay=-1,helmetCopAt=0,helmetSayAt=0;
const helmetMat=new THREE.MeshStandardMaterial({color:0x2a8fb0,roughness:.3,metalness:.35}),helmetCap=new THREE.SphereGeometry(.127,20,10,0,Math.PI*2,0,Math.PI*.44),helmetBack=new THREE.SphereGeometry(.127,16,8,Math.PI/2+.95,Math.PI*2-1.9,Math.PI*.44,Math.PI*.3);
function helmetFor(r){const p=r.rig;if(!p||!p.head)return null;if(p.helmet)return p.helmet;const hg=new THREE.Group();hg.position.set(0,.118,-.004);   // open-face: a cap over the skull, a band round the back and ears, a short peak over the eyes
  const a=new THREE.Mesh(helmetCap,helmetMat),b=new THREE.Mesh(helmetBack,helmetMat),pk=new THREE.Mesh(new THREE.BoxGeometry(.15,.012,.05),M.black);a.castShadow=true;pk.position.set(0,.03,.135);pk.rotation.x=.25;hg.add(a,b,pk);
  for(const k of[-1,1]){const st=new THREE.Mesh(new THREE.BoxGeometry(.008,.1,.016),M.black);st.position.set(k*.098,-.095,.03);hg.add(st);}hg.visible=false;p.head.add(hg);p.helmet=hg;return hg;}
function helmetShow(){for(const r of rides){if(r.kind!=='moto')continue;const h=helmetFor(r),on=helmetOn&&ride===r;if(!h||h.visible===on)continue;h.visible=on;const p=r.rig;if(on)p.hairG.forEach(g=>{g.visible=false;});else p.hairG.forEach((g,k)=>{g.visible=k===hairIdx;});hatShow();}}   // the straw hat comes off under the helmet
function helmetToggle(){if(!ride||ride.kind!=='moto')return false;helmetOn=!helmetOn;helmetShow();tone(helmetOn?880:520,.05,.1,'square');if(helmetOn)stats.helmets=(stats.helmets||0)+1;
  say(helmetOn?'🪖 安全帽戴好了，扣帶「喀」一聲扣上。':'你把安全帽脫下來，掛回機車上。');showItems();return true;}
function helmetStep(){const r=ride;if(!r||r.kind!=='moto'){if(helmetOn){helmetOn=false;helmetShow();}return;}
  if(!toldHelmet){toldHelmet=true;say('🪖 騎機車要戴安全帽：按 0 戴上。沒戴被巡邏員看到，第一次只提醒，之後每次罰 $15。');}
  if(Math.abs(r.v)<2)return;const now=performance.now()/1000,near=(n,d)=>!n.hidden&&!n.lie&&!n.react&&!n.riding&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<d;
  const g=people.find(n=>n.guard&&near(n,14));
  if(g&&helmetOn){if(helmetGoodDay!==day){helmetGoodDay=day;g.like=Math.min(5,g.like+.2);stats.helmetGood=(stats.helmetGood||0)+1;react(g,'有戴安全帽，很好！騎慢一點喔。',2.4,'wave');}return;}
  if(helmetOn)return;
  if(g&&now>helmetCopAt){helmetCopAt=now+90;
    if(helmetWarnDay!==day){helmetWarnDay=day;stats.helmetWarn=(stats.helmetWarn||0)+1;react(g,'騎機車要戴安全帽！這次先提醒你，下次就開單了。',3);say('👮 '+g.o.name+'看到你騎機車沒戴安全帽：今天第一次，只有口頭提醒。按 0 戴上吧。');}
    else{const f=Math.min(cash,15);cash-=f;stCash=cash;stats.helmetFine=(stats.helmetFine||0)+1;sfxBump();react(g,'又沒戴安全帽！這次要開單了。',3);say('📝 騎機車沒戴安全帽，'+g.o.name+'開了一張罰單'+(f?'（$'+f+'）':'（你沒錢，這次先記著）')+'。按 0 戴上安全帽。');}
    return;}
  if(now<helmetSayAt)return;const n=people.find(n=>!n.guard&&n.helmetDay!==day&&near(n,5));if(!n)return;
  helmetSayAt=now+25;n.helmetDay=day;stats.helmetTold=(stats.helmetTold||0)+1;react(n,n.o.kid?'老師說騎機車要戴安全帽！':['騎車要戴安全帽啦，很危險！','你的安全帽呢？摔車會受傷喔。','沒戴安全帽？巡邏員看到會開單喔。'][Math.floor(Math.random()*3)],2.4);}
// hitting something hard on the motorbike: with the helmet on it is only a fright; without it your head takes a knock and you feel dizzy (stamina drops)
function motoBump(v){if(v<5)return;if(helmetOn){stats.helmetSaved=(stats.helmetSaved||0)+1;stam=Math.max(0,stam-.04);setTimeout(()=>say('🪖 還好有戴安全帽，頭沒事，只是嚇了一跳。',true),4500);}
  else{stats.motoOuch=(stats.motoOuch||0)+1;stam=Math.max(0,stam-.25);setTimeout(()=>say('😵 頭也撞了一下，暈暈的（體力 −25）。下次記得按 0 戴安全帽。',true),4500);}}   // a moment later, so the crash message itself is not covered up
function hazardToggle(){hazard=!hazard;stats.hazards=(stats.hazards||0)+(hazard?1:0);tone(hazard?660:440,.08,.08,'square');if(hazard&&thankLet('haz'))return;say(hazard?'⚠️ 雙黃燈打開了：兩邊的方向燈一起閃，告訴大家「我要暫時停一下」。停在路上的話，開罰單前會多等一倍時間。':'雙黃燈關掉了。',true);}
// the seatbelt in a car: press 0 (or the button) to buckle up. Driving off without it, the dashboard chimes after a few seconds; a passenger you are carrying asks you to buckle up;
// a patrol guard who sees it gives a spoken warning the first time each day, then a $10 ticket (at most once every 90 s). Buckled up, a guard nods once a day. Getting out unbuckles it.
let beltOn=false,beltRide=null,beltT=0,beltChimed=false,beltPaxSaid=false,beltCopAt=0,beltWarnDay=-1,beltGoodDay=-1;
function beltToggle(){if(!ride||ride.kind!=='car')return false;beltOn=!beltOn;tone(beltOn?990:520,.05,.1,'square');
  if(beltOn){stats.belts=(stats.belts||0)+1;const q=quest;if(beltPaxSaid&&q&&q.in&&q.from&&!q.beltThx){q.beltThx=true;q.from.like=Math.min(5,q.from.like+.1);stats.beltPaxThx=(stats.beltPaxThx||0)+1;beltShow();say('🔒 安全帶「喀」一聲扣好了。'+q.from.o.name+'笑著說：「這樣我就放心了，謝謝！」');showItems();return true;}}
  beltShow();say(beltOn?'🔒 安全帶「喀」一聲扣好了。':'你解開了安全帶。');showItems();return true;}
// hitting something hard in a car: buckled up, the belt holds you and it is only a fright; without it you lurch into the wheel and feel dizzy (stamina drops)
function dogCarScare(v){for(const d of pets){if(!d.inCar||d.inCar!==ride)continue;   // a dog riding with you gets a fright when you crash
    d.scare=(d.scare||0)+1;d.happy=0;stats.dogCarYelp=(stats.dogCarYelp||0)+1;
    if(d.scare>=2){d.wantOut=true;d.outT=3.5;setTimeout(()=>say('🐕 '+d.name+'又被撞了一次，一直用爪子抓車門，想下車了。把車停下來，牠就會跳下去。'),2600);}
    else setTimeout(()=>say('🐕 '+d.name+'嚇得「嗚～」一聲，縮在座位上發抖。開慢一點、小心一點好嗎？',true),2600);}}
function beltBump(v){if(v<5)return null;dogCarScare(v);if(ride&&ride.trunk&&ride.trunk.length){stats.trunkThump=(stats.trunkThump||0)+1;setTimeout(()=>say('📦 後車廂裡傳來「咚、咚」的聲音，是你放在裡面的東西在滾來滾去。',true),3400);}if(beltOn){stats.beltSaved=(stats.beltSaved||0)+1;stats.beltSavedDay=day;stam=Math.max(0,stam-.03);setTimeout(()=>say('🔒 還好有繫安全帶，身體被安全帶穩穩拉住，只是嚇了一跳。',true),4500);return 'saved';}
  stats.carOuch=(stats.carOuch||0)+1;stats.carOuchDay=day;stam=Math.max(0,stam-.2);setTimeout(()=>say('😵 沒繫安全帶，身體往前一衝撞到方向盤，暈暈的（體力 −20）。下次上車記得按 0 繫安全帶。',true),4500);return 'ouch';}
// the belt you can see: a dark strap from the left shoulder down across the chest to the right hip, and a lap belt over the hips, on your own figure in the driver's seat
const beltMat=new THREE.MeshStandardMaterial({color:0x2e3238,roughness:.7});
function beltFor(r){const p=r.rig;if(!p||!p.J||!p.J.spine)return null;if(p.belt)return p.belt;const g=new THREE.Group();
  const d=new THREE.Mesh(new THREE.BoxGeometry(.048,.5,.012),beltMat);d.position.set(0,.27,.125);d.rotation.z=-.43;
  const lap=new THREE.Mesh(new THREE.BoxGeometry(.3,.045,.012),beltMat);lap.position.set(0,.02,.105);
  const bk=new THREE.Mesh(new THREE.BoxGeometry(.05,.035,.016),new THREE.MeshStandardMaterial({color:0xb8bcc4,roughness:.3,metalness:.6}));bk.position.set(-.1,.04,.112);
  g.add(d,lap,bk);g.visible=false;p.J.spine.add(g);p.belt=g;return g;}
function beltShow(){for(const r of rides){if(r.kind!=='car')continue;const on=beltOn&&ride===r;const g=on?beltFor(r):r.rig&&r.rig.belt;if(g)g.visible=on;}}
function beltChime(){tone(1320,.08,.12,'sine');setTimeout(()=>tone(1320,.08,.12,'sine'),260);setTimeout(()=>tone(1320,.08,.12,'sine'),520);}
function beltStep(dt){const r=ride;if(!r||r.kind!=='car'){if(beltOn){beltOn=false;beltShow();}beltRide=null;return null;}
  if(r!==beltRide){beltRide=r;beltT=0;beltChimed=false;beltPaxSaid=false;}
  if(beltOn&&r.rig&&!r.rig.belt)beltShow();   // your figure was rebuilt (new clothes): put the strap back on
  const v=Math.abs(r.v);if(v<2)return null;const now=performance.now()/1000,near=(n,d)=>!n.hidden&&!n.lie&&!n.react&&!n.riding&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<d;
  const g=people.find(n=>n.guard&&near(n,14));
  if(beltOn){if(g&&beltGoodDay!==day){beltGoodDay=day;g.like=Math.min(5,g.like+.2);stats.beltGood=(stats.beltGood||0)+1;react(g,'有繫安全帶，很好！開慢一點喔。',2.4,'wave');return 'good';}return null;}
  if(v>4)beltT+=dt;
  if(beltT>3&&!beltChimed){beltChimed=true;beltChime();stats.beltChime=(stats.beltChime||0)+1;say('🔔 叮叮叮！儀表板上的小人燈一直閃：你還沒繫安全帶。按 0 繫上。');return 'chime';}
  const q=quest;if(beltT>6&&!beltPaxSaid&&q&&q.in&&(q.fare||q.lift)&&q.from){beltPaxSaid=true;stats.beltPax=(stats.beltPax||0)+1;say('🙋 '+q.from.o.name+'拉了拉自己的安全帶：「'+(q.from.o.kid?'老師說坐車要繫安全帶！你也要喔！':'我繫好了，你要不要也繫一下？按 0 就好。')+'」');return 'pax';}
  if(g&&now>beltCopAt){beltCopAt=now+90;
    if(beltWarnDay!==day){beltWarnDay=day;stats.beltWarn=(stats.beltWarn||0)+1;react(g,'開車要繫安全帶！這次先提醒你，下次就開單了。',3);say('👮 '+g.o.name+'看到你開車沒繫安全帶：今天第一次，只有口頭提醒。按 0 繫上吧。');return 'warn';}
    const f=Math.min(cash,10);cash-=f;stCash=cash;stats.beltFine=(stats.beltFine||0)+1;stats.beltFineDay=day;sfxBump();react(g,'又沒繫安全帶！這次要開單了。',3);say('📝 開車沒繫安全帶，'+g.o.name+'開了一張罰單'+(f?'（$'+f+'）':'（你沒錢，這次先記著）')+'。按 0 繫上安全帶。');return 'fine';}
  return null;}
// yawning is catching: late at night (or when you are worn out) you can yawn; people near you on the same side of a wall may catch it a moment later, and each of them can pass it on once more.
// Caught at night, a neighbour feels sleepier (energy −0.1), so they head to bed a little sooner. At most once every 20 s.
let yawnAt=0;
const yawnOk=()=>!ride&&!onBus&&!climb&&(clock>=21.5||clock<6.5||stam<.35)&&performance.now()/1000>yawnAt;
function yawnCatch(n,from,wave){const night=clock>=21||clock<6;stats.yawnCatch=(stats.yawnCatch||0)+1;if(wave>1)stats.yawnChain=(stats.yawnChain||0)+1;
  if(night&&!n.guard&&n.need){n.need.energy=Math.max(0,n.need.energy-.1);stats.yawnSleepy=(stats.yawnSleepy||0)+1;}
  react(n,n.guard?'哈～啊～咳咳，值班中不能打瞌睡……':n.o.kid?'哈～啊～'+(wave>1?from.o.name:'你')+'打哈欠，害我也想睡了！':['哈～啊～……被'+(wave>1?from.o.name:'你')+'傳染了，我也打了個哈欠。','呼啊～看到'+(wave>1?from.o.name:'你')+'打哈欠，我也忍不住。','哈～啊～好想睡……'][Math.floor(Math.random()*3)],2.2,'yawn');}
function yawnNear(x,z,inside,d,skip){return people.filter(n=>!n.hidden&&!n.lie&&!n.riding&&!n.react&&!skip.has(n)&&!!roomAt(n.pos.x,n.pos.z)===inside&&Math.hypot(n.pos.x-x,n.pos.z-z)<d).sort((a,b)=>Math.hypot(a.pos.x-x,a.pos.z-z)-Math.hypot(b.pos.x-x,b.pos.z-z));}
function yawnWave(src,wave,got,done){const inside=!!roomAt(pos.x,pos.z),next=[];
  for(const s of src){const x=s?s.pos.x:pos.x,z=s?s.pos.z:pos.z;for(const n of yawnNear(x,z,inside,wave>1?5:7,got).slice(0,3)){if(Math.random()<(n.o.kid?.8:wave>1?.4:.6)){got.add(n);next.push(n);yawnCatch(n,s,wave);}}}
  if(next.length&&wave<2)setTimeout(()=>yawnWave(next,wave+1,got,done),1200);else done(got);}
function yawnDo(){if(!yawnOk())return false;yawnAt=performance.now()/1000+20;stats.yawns=(stats.yawns||0)+1;tone(330,.25,.06,'sine');setTimeout(()=>tone(220,.35,.05,'sine'),250);
  if(!seat&&!emote){emote='yawn';emoteT=2.2;}say('🥱 你張大嘴巴，打了一個好大的哈欠～');
  setTimeout(()=>{const inside=!!roomAt(pos.x,pos.z),dg=pets.find(d=>!d.lost&&!d.carry&&Math.hypot(d.x-pos.x,d.z-pos.z)<7&&!!roomAt(d.x,d.z)===inside);   // a dog close by can catch it too: it sits a moment and yawns
    if(dg&&Math.random()<.5){dg.yawnT=2;dg.mood='打了個大哈欠 🥱';dg.think=2.5;dg.rest=Math.max(dg.rest,2.5);stats.yawnDog=(stats.yawnDog||0)+1;say('🐕 '+dg.name+'也張大嘴巴打了一個哈欠，尾巴慢慢地搖。',true);}},1100);
  setTimeout(()=>yawnWave([null],1,new Set(),got=>{const k=got.size;stats.yawnBest=Math.max(stats.yawnBest||0,k);if(k>=2){stats.yawnBigDay=day;stats.yawnBigN=k;const gd=[...got].find(n=>n.guard);stats.yawnBigWho=gd?gd.o.name:'';}if(k>=2)say('😪 哈欠一個傳一個，旁邊的 '+k+' 個人都跟著打了哈欠。');}),1200);return true;}
// the boot of your own car: stand at its back with something in your hands and put it in (three things at most); come back later and take it out again.
// A locked car opens its boot with the key (two beeps). What is inside rides along wherever you drive; after a hard knock you hear it thump about.
function trunkCar(){const r=rides[0];if(!r||r.kind!=='car'||ride||onBus||r.away||climb)return null;const fx=Math.cos(r.h),fz=-Math.sin(r.h);return Math.hypot(r.x-fx*2.4-pos.x,r.z-fz*2.4-pos.z)<1.6?r:null;}
const trunkPutOk=()=>{const r=trunkCar();return!!r&&!!held&&!decorHeld&&!carrying()&&held.house==null&&!held.carry&&!held.carryN&&(r.trunk||[]).length<3;};
const trunkTakeOk=()=>{const r=trunkCar();return!!r&&!held&&!decorHeld&&!!(r.trunk&&r.trunk.length);};
// a family's own ball: someone from that home who sees it go into your boot (15 m, outside) speaks up once; seen taking it back out near them, they thank you
function trunkFamily(b,put){const hi=houses.findIndex(H=>H.basket===b);if(hi<0)return null;const H=houses[hi];
  const n=people.filter(m=>m.home===hi&&!m.hidden&&!m.lie&&!m.react&&!m.riding&&!m.guard&&!m.visitor&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<15).sort((a,c)=>(c.o.kid?1:0)-(a.o.kid?1:0))[0];
  if(put){b.trunkSeen=null;if(!n)return null;b.trunkSeen=n;n.like=Math.max(-5,n.like-.2);stats.trunkBallSeen=(stats.trunkBallSeen||0)+1;react(n,n.o.kid?'欸！那是我們家的籃球！你要把它載去哪裡？':'那顆籃球是我們家的喔，用完要還回來。',2.6);return n;}
  const s=b.trunkSeen;b.trunkSeen=null;if(!n)return null;if(s){n.like=Math.min(5,n.like+.25);stats.trunkBallBack=(stats.trunkBallBack||0)+1;react(n,n.o.kid?'我們的籃球回來了！謝謝你！':'謝謝你把籃球拿回來。',2.4,'wave');}return n;}
function trunkHide(b,hide){b.inTrunk=hide;b.mesh.traverse(o=>o.layers.set(hide?1:0));}
function trunkOpen(r){if(r.locked){r.locked=false;r.lockBlT=.45;tone(1100,.05,.05,'square');setTimeout(()=>tone(1100,.05,.05,'square'),120);}sfxBump();}
function trunkPut(){if(!trunkPutOk())return false;const r=trunkCar(),b=held;trunkFamily(b,true);trunkOpen(r);r.trunk=r.trunk||[];r.trunk.push(b);held=null;b.held=true;b.v.set(0,0,0);trunkHide(b,true);
  stats.trunkPut=(stats.trunkPut||0)+1;saveGame();say('🧳 你打開後車廂，把'+b.name+'放進去，「砰」一聲關上。（後車廂裡有 '+r.trunk.length+' 樣東西，最多 3 樣）');return true;}
function trunkTake(){if(!trunkTakeOk())return false;const r=trunkCar(),b=r.trunk.pop();trunkFamily(b,false);trunkOpen(r);trunkHide(b,false);use.flashlight=use.umbrella=false;showItems();held=b;b.held=true;
  stats.trunkTake=(stats.trunkTake||0)+1;saveGame();say('🧳 你打開後車廂，把'+b.name+'拿出來抱在手上。'+(r.trunk.length?'裡面還有 '+r.trunk.length+' 樣東西。':'後車廂現在空了。'));return true;}
// the boot is kept in the save: by each thing's place in the list of bodies (the same every time the page loads)
function trunkSave(){const r=rides[0];return r&&r.trunk?r.trunk.map(b=>bodies.indexOf(b)).filter(i=>i>=0):[];}
function trunkLoad(a){const r=rides[0];if(!r||r.kind!=='car')return 0;r.trunk=r.trunk||[];
  for(const i of a){const b=bodies[i];if(!b||b.held||b.house!=null||r.trunk.length>=3||!(b.m<=8))continue;r.trunk.push(b);b.held=true;b.v.set(0,0,0);trunkHide(b,true);}return r.trunk.length;}
// whistle for the dog: when 小黃 is out of reach (4–35 m, both of you outside), a whistle makes him run straight to you.
// Asleep at night he only lifts his head; on his owner's lead he can only wag at you. Kids close by want to learn it,
// a grown-up nearby late at night asks you to keep it down, and pigeons close by take off. At most once every 8 s.
let whistleAt=0;
function whistleDog(){const d=pets[0];if(!d||d.lost||d.walk||d.lead||d.carry||roomAt(pos.x,pos.z)||roomAt(d.x,d.z))return null;const q=Math.hypot(d.x-pos.x,d.z-pos.z);return q>4&&q<35?d:null;}
const whistleOk=()=>!ride&&!onBus&&!climb&&performance.now()/1000>whistleAt&&!!whistleDog();
function whistleDo(){if(!whistleOk())return false;const d=whistleDog(),now=performance.now()/1000;whistleAt=now+8;stats.whistles=(stats.whistles||0)+1;
  tone(1320,.12,.05,'sine');setTimeout(()=>tone(1760,.22,.05,'sine'),140);pigeonNoise(pos.x,pos.z,8);
  const o=d.owner,led=o&&!o.hidden&&o.goal&&o.goal.id==='walkdog'&&Math.hypot(o.pos.x-d.x,o.pos.z-d.z)<3.2;
  if(dark>.8){d.mood='抬頭看了一下，又睡著了 💤';d.think=3;say('🎵 你吹了一聲口哨。'+d.name+'在睡覺，只抬頭看了一眼又趴回去了。');}
  else if(led){d.happy=2;bark(d);d.mood='回頭對你搖尾巴';d.think=2;say('🎵 你吹了一聲口哨。'+d.name+'被'+o.o.name+'牽著散步，只能回頭對你搖尾巴。');}
  else{d.called=15;d.think=0;d.rest=Math.max(d.rest,15);say('🎵 你吹了一聲口哨——'+d.name+'耳朵一豎，往你這邊跑過來了！');}
  const late=clock>=22||clock<6.5;let kidDone=false,hushDone=false;
  for(const n of people){if(kidDone&&hushDone)break;if(n.hidden||n.lie||n.riding||n.react||roomAt(n.pos.x,n.pos.z))continue;const q=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);
    if(!kidDone&&!late&&n.o.kid&&q<10&&n.whistleDay!==day){kidDone=true;const learnt=n.whistleDay!=null&&n.whistleDay<day;n.whistleDay=day;   // a child who wanted to learn on an earlier day has been practising: they whistle back
      if(learnt){n.like=Math.min(5,n.like+.1);stats.whistleTaught=(stats.whistleTaught||0)+1;setTimeout(()=>{tone(1560,.1,.04,'sine');setTimeout(()=>tone(1980,.18,.04,'sine'),120);},900);react(n,'咻～咻～！你聽！我回家一直練習，現在會吹了！',2.8,'wave');}
      else{n.like=Math.min(5,n.like+.05);stats.whistleKid=(stats.whistleKid||0)+1;react(n,'哇，你會吹口哨！我只吹得出風的聲音……噗～噗～',2.5,'wave');}}
    else if(!hushDone&&late&&!n.o.kid&&!n.guard&&q<12){hushDone=true;n.like=Math.max(-5,n.like-.05);stats.whistleHush=(stats.whistleHush||0)+1;react(n,'噓～很晚了，大家在睡覺，小聲一點喔。',2.5);}}
  return true;}
const ACTS={busJob:['🚌 上工開公車',()=>busWorkStart()],pour:['🛢️ 倒進備用油',()=>pourCan()],five:[()=>'🙌 跟'+(fivePal()?fivePal().o.name:'')+'擊掌',()=>highFive()],unstuck:['🆘 脫困（卡住了）',()=>unstuck()],dogSorry:[()=>'🙇 跟'+(dogSorry?dogSorry.n.o.name:'')+'說對不起',()=>dogSorryDo()],trunkPut:['🧳 放進後車廂',()=>trunkPut()],trunkTake:[()=>{const r=rides[0],b=r&&r.trunk&&r.trunk[r.trunk.length-1];return '🧳 從後車廂拿出'+(b?b.name:'東西');},()=>trunkTake()],whistle:['🎵 吹口哨叫小黃',()=>whistleDo()],yawn:['🥱 打個哈欠',()=>yawnDo()],callback:[()=>'📞 回撥給'+(plBack?plBack.n.o.name:''),()=>phoneCallback()],drive:['得來速（便利亭）',()=>kioskMenu()],crumb:['撒麵包屑',()=>crumbThrow()],helmet:[()=>helmetOn?'脫安全帽':'戴安全帽',()=>helmetToggle()],belt:[()=>beltOn?'解開安全帶':'🔒 繫安全帶',()=>beltToggle()],hazard:[()=>hazard?'關雙黃燈':'雙黃燈',()=>hazardToggle()],sigL:[()=>manSig===-1?'關左方向燈':'⬅ 左方向燈',()=>sigToggle(-1)],sigR:[()=>manSig===1?'關右方向燈':'➡ 右方向燈',()=>sigToggle(1)],tire:['換備胎',()=>tireStart()],gate:['當導護志工',()=>gateStart()],boost:['接救車線（$35）',()=>jumpStart()],power:['修電箱',()=>powerFixStart()],bumpcar:['開碰碰車（$5）',()=>bumpStart()],wheel:['坐摩天輪（$3）',()=>ferrisBoard()],trick:['翻滾',()=>{if(ride&&ride.air&&ride.jet&&!ride.air.spin&&ride.air.y>1)ride.air.spin=.001;}],glide:['滑翔翼',glideStart],serve:['幫客人結帳',()=>clerkServe()],call:['打電話',()=>phoneMenu()],climb:['爬上燈塔',climbTower],scope:['看望遠鏡',toggleScope],crouch:['蹲下',toggleCrouch],fish:['釣魚',fishing],horn:['喇叭',horn],beam:[()=>highBeam?'切近光燈':'切遠光燈',()=>beamToggle()],flash:['閃一下大燈',()=>flashPass()],lock:['🔒 鎖車',()=>lockCar()],kidhonk:['📯 讓對方按喇叭',()=>kidHonkLet()],sorry:['🙇 跟對方道歉',()=>sorrySay()],carjoin:['🕺 在車上一起搖擺',()=>danceJoin()],sorryDrink:[()=>'🥤 道歉並送一罐飲料（剩 '+drinks+' 罐）',()=>sorryDrink()],findcar:['📢 找車',()=>findCar()],run:['跑',toggleRun],nap:['躺下睡覺',lieDown],radio:['收音機',nextRadio],jump:['跳',jump],pick:['撿起',pickUp],drop:['放下',()=>{if(decorHeld)dropDecor();else putDown();}],throw:['丟出去',throwHeld],sit:['坐下',sitDown],stand:['站起來',standUp],in:['',getIn],out:['下來',getOut],bus:['搭公車 $5',boardBus],taxi:['招計程車',hail],claw:[()=>claw.phase==='move'?'放下爪子':'夾娃娃（$10）',()=>clawPress()],ice:['買冰淇淋 $10',buyIce],iceRun:['幫老闆送冰淇淋（賺跑腿費）',iceRunStart],fuel:['加油',refuel],paint:['噴漆換顏色 $30',repaint],race:['開始計時賽',startRace],fare:['接載客工作',startFare],hb:['手煞車',()=>{hbT=.9;}],tune:['改裝車子',()=>tuneMenu()],mfix:['修機車',()=>motoFixMenu()],cfix:['修跑車',()=>motoFixMenu()],tfix:['修小貨車',()=>motoFixMenu()],wave:['揮手',wave],dance:['跳舞',dance],sand:['堆沙堡',castleBuild],courier:['接海上快遞',startCourier],dup:['空拍機升高',()=>droneLift(1)],ddn:['空拍機降低',()=>droneLift(-1)],off:['',leaveBus]};
let actKey='x';
function mkBtn(text,key,fn,on){const b=document.createElement('button');b.type='button';b.textContent=text;if(on!=null)b.setAttribute('aria-pressed',on);
  if(!isTouch&&key){const k=document.createElement('kbd');k.textContent=key;b.appendChild(k);}
  b.onclick=()=>{fn();actKey='';updateActs();canvas.focus({preventScroll:true});};return b;}
function updateActs(){
  const pk=ride?[null,null]:nearPick(),list=[],it=pk[0],nb=ride||held||it?null:pk[1],nr=ride?null:nearRide();
  const nbus=nearBus();
  if(workStopNear())list.push('busJob');
  if(stuckShow()&&!glide.on&&!ferris.on&&!bump.on&&!drone.on&&!onBus)list.push('unstuck');   // you have been pushing against something for a while: offer the way out
  if(glide.on);
  else if(ferris.on)list.push('wheel');
  else if(bump.on)list.push('bumpcar');
  else if(drone.on)list.push('dup','ddn');
  else if(onBus)list.push('off');
  else if(climb)list.push('climb','jump');                                  // hanging on a ladder: nothing else to do with your hands full
  else if(aloft){list.push('climb');if(aloft===true)list.push('scope','glide');else if(nearFolk(4).length)list.push('wave');}                                                   // up the lighthouse there is only the way down and the telescope
  else if(ride){if(ride.air&&ride.jet)list.push('trick');list.push('out','horn');if(danceJoinOk())list.push('carjoin');if(hasLamp(ride)&&dark>.25)list.push('beam');if(hasLamp(ride))list.push('flash');if(ride.kind==='moto')list.push('helmet');if(ride.kind==='car')list.push('belt');if(ride===rides[0])list.push('hazard');if(ride.blL)list.push('sigL','sigR');if(isTouch&&ride.kind!=='bike'&&!ride.S.water)list.push('hb');if(fish||onBoat())list.push('fish');if(atPump()&&ride.fuel<.98)list.push('fuel');if(atOldPump()&&ride.kind==='car'&&!ride.shop)list.push('paint','tune');if(atOldPump()&&(ride.kind==='moto'||ride.shop)&&!ride.demo)list.push(ride===sportsCar?'cfix':ride===truck?'tfix':'mfix');if(atFlag())list.push('race');if(atCourier())list.push('courier');if(nearBroke())list.push('boost');if(ride.kind==='car'&&!quest)list.push('fare');if(ride.kind==='car')list.push('radio');if(nearDrive())list.push('drive');if(phoneBackOk())list.push('callback');}
  else{if(sorryOk()){list.push('sorry');if(drinks)list.push('sorryDrink');}if(dogSorryOk())list.push('dogSorry');if(yawnOk())list.push('yawn');if(whistleOk())list.push('whistle');if(trunkPutOk())list.push('trunkPut');else if(trunkTakeOk())list.push('trunkTake');if(kidAskOk())list.push('kidhonk');if(lockOk())list.push('lock');else if(findOk())list.push('findcar');if(crumbs>0&&!seat&&pigeonNear())list.push('crumb');if(nearFlat())list.push('tire');if(power.out&&nearPower())list.push('power');if(gateNear()&&(gateOpen()||gateDuty.on))list.push('gate');if(nearFerris())list.push('wheel');if(nearBump())list.push('bumpcar');if(nearClaw()&&claw.phase!=='drop'&&claw.phase!=='lift')list.push('claw');if(nearVan()){list.push('ice');if(!quest&&!iceVan.runDone&&myIceT<=0)list.push('iceRun');}if(nbus)list.push('bus');else if(canHail())list.push('taxi');if(nr)list.push('in');
    if(seat)list.push('stand');else{if(nearSeat())list.push('sit');if(nearBed())list.push('nap');}
    if(decorHeld)list.push('drop');else if(carrying())list.push('drop');else if(held)list.push('throw','drop');else if(it||nb)list.push('pick');
    if(!seat&&waterDepth()<.5&&!carrying())list.push('jump');
    if((nearTower()||nearLadder())&&!carrying())list.push('climb');
    if(pourCar())list.push('pour');
    if(clerkCustomer())list.push('serve');
    if(!seat&&!buddy&&phoneFriends().length)list.push('call');
    if(!seat&&waterDepth()<.3&&!carrying())list.push('run','crouch');
    if(!seat&&nearFolk(4).length)list.push('wave','dance');
    if(fish||atShore())list.push('fish');
    if(!seat&&onSand(pos.x,pos.z))list.push('sand');}
  const what=it?ITEM[it.item].name:nb?nb.name:held?held.name:'',fp=fivePal();if(fp)list.push('five');if(pawOk()){list.push('paw');if(spinOk())list.push('spin');}if(bubbleOk())list.push('bubble');if(planeOk())list.push('plane');if(chalkOk()){list.push('chalk');if(hopDrawOk())list.push('hopDraw');}
  const key=list.join(',')+(bedAim()?'L':'')+(nb&&nb.bed!=null?'U':'')+(fp?fp.o.name:'')+(stats.bubbleLeft||0)+'c'+(stats.chalkLeft||0)+'p'+(stats.planeLeft||0)+(hazard?'H':'')+(kidAskOk()?'h':'')+(sorryOk()?'s':'')+(dogSorryOk()?'D':'')+(yawnOk()?'y':'')+(whistleOk()?'w':'')+(trunkPutOk()?'T':trunkTakeOk()?'t'+rides[0].trunk.length:'')+(danceJoinOk()?'j':'')+(lockOk()?'k':findOk()?'f':'')+manSig+(highBeam?'B':'')+what+(nr?nr.kind:'')+Object.keys(bag).join('')+JSON.stringify(use)+drinks+radioIdx+runLock+crouch+aloft+glide.on+bump.on+ferris.on+power.out+(power.fix>0)+main9Dark()+nearFlat()+(tire.fix>0)+(boostT>0)+nearBroke()+gateDuty.on+(gateNear()&&gateOpen())+(list[0]==='wheel'&&ferrisPalNow()?'P':'')+scope+emote+(quest?'q':'')+(onBus?'B'+(onBus.dwell>0)+busBell:'')+(nbus&&nbus.taxi?'tx':nbus&&nbus.line?'sl':'')+(fish?fish.bite:'')+(castle?castle.s+(castleNear()?'n':''):'')+drone.on+(list.includes('jump')&&vaultPlan()?'V':'');
  if(key===actKey)return;actKey=key;
  const el=$('acts');el.textContent='';
  for(const id of list)el.appendChild(mkBtn(id==='out'&&ride&&ride.work?'下班':id==='jump'&&climb?'放手跳下':id==='jump'&&vaultPlan()?'翻過去':id==='fish'?(fish?(fish.bite?'拉！':'收線（還沒咬）'):'釣魚'):id==='run'?(runLock?'跑步中':'跑'):id==='crouch'?(crouch?'站起來（蹲著）':'蹲下'):id==='tire'?(tire.fix>0?'換輪胎中…':'換備胎（爆胎了）'):id==='power'?(main9Dark()?'合閘':power.fix>0?'修電箱中…':'修電箱（停電了）'):id==='boost'?(boostT>0?'接電中…':'接救車線（$35）'):id==='gate'?(gateDuty.on?'導護中…（等 8 點鐘聲）':'當導護志工'):id==='bumpcar'?(bump.on?'提早下碰碰車':'開碰碰車（$'+BUMP.cost+'）'):id==='wheel'?(ferris.on?'提早下摩天輪':ferrisPalNow()&&cash>=FERRIS.cost*2?'跟'+ferrisPalNow().o.name+'一起坐摩天輪（$'+FERRIS.cost*2+'）':'坐摩天輪（$'+FERRIS.cost+'）'):id==='climb'?(climb?(isTouch?'抓著梯子（搖桿往上爬、往下退）':'抓著梯子（W 上、S 下、空白鍵放手）'):onRoofTop?'爬下梯子':aloft?'下燈塔':nearLadder()?(nearLadder()===APT_ROOF?'爬梯子上公寓頂樓':nearLadder()===SCHOOL_ROOF?'爬梯子上學校屋頂':'爬梯子上屋頂'):'爬上燈塔'):id==='scope'?(scope?'放開望遠鏡':'看望遠鏡'):id==='dance'?(emote==='dance'?'停止跳舞':'跳舞'):id==='sand'?(castle&&castle.s<4&&castleNear()?'繼續堆沙堡（'+castle.s+'/4）':'堆沙堡'):id==='bus'&&nbus.taxi?'上計程車':id==='bus'&&nbus.line?(main5Free(nbus)?'搭南線公車（小雯請）':'搭南線公車 $5'):id==='off'?(onBus.dwell>0?'下車':busBell?'已按鈴，等停車':'下車鈴'):id==='in'?(nr.kind==='car'?'上車':nr.kind==='boat'?'上船':'騎'+nr.S.name):(id==='pick'&&nb&&nb.kind==='crate'?(nb.bed!=null?'拿下':'搬起'):id==='drop'&&bedAim()?'放上貨斗':typeof ACTS[id][0]==='function'?ACTS[id][0]():ACTS[id][0])+(id==='pick'||id==='throw'||id==='drop'&&!bedAim()?what:''),KEY[id],ACTS[id][1]));
  const bg=$('bag');bg.textContent='';
  for(const k in ITEM)if(bag[k])bg.appendChild(mkBtn(ITEM[k].name,ITEM[k].key,()=>toggleItem(k),use[k]));
  if(drinks)bg.appendChild(mkBtn('喝飲料 ×'+drinks,'3',drinkUp));
  if(bag.drone)bg.appendChild(mkBtn(drone.on?'收回空拍機':'空拍機','8',toggleDrone,drone.on));
}
addEventListener('keydown',e=>{if(e.repeat)return;
  if(glide.on&&e.code!=='KeyP')return;
  if(ferris.on||ferris.busy){if(e.code==='KeyF')ferrisBoard();if(e.code!=='KeyP')return;}
  if(bump.on||bump.busy){if(e.code==='KeyF')bumpStart();if(e.code!=='KeyP')return;}                          // in the bumper car: W S A D still drive it (they are read from keys), F gets you out                      // in the cabin: F gets you off early, P still takes photos                                                    // in the air the keys fly the glider
  if(drone.on&&e.code!=='Digit8'&&e.code!=='KeyM'&&e.code!=='KeyP')return;                // while it is up, the keys fly the drone
  if(e.code==='Space')jump();
  else if(e.code==='Backspace'){e.preventDefault();unstuck();}
  else if(e.code==='KeyE'){if(carrying())putDown();else if(nearDrive())kioskMenu();else if(decorHeld)dropDecor();else if(held)putDown();else pickUp();}
  else if(e.code==='KeyF'){if(onBus)leaveBus();else if(ride)getOut();else if(clerkCustomer())clerkServe();else if(nearFlat())tireStart();else if(power.out&&nearPower())powerFixStart();else if(gateNear()&&gateOpen())gateStart();else if(nearFerris())ferrisBoard();else if(nearBump())bumpStart();else if(nearClaw()||claw.phase==='move')clawPress();else if(nearVan())buyIce();else if(nearBus())boardBus();else if(workStopNear()&&!nearRide())busWorkStart();else getIn();}
  else if(e.code==='KeyQ'){if(seat)standUp();else sitDown();}
  else if(e.code==='KeyZ'){if(seat)standUp();else lieDown();}
  else if(e.code==='Digit1')toggleItem('flashlight');
  else if(e.code==='Digit2')toggleItem('umbrella');
  else if(e.code==='KeyM')toggleItem('phone');
  else if(e.code==='Digit3')drinkUp();
  else if(e.code==='Digit4')toggleItem('board');
  else if(e.code==='Digit5')toggleItem('kite');
  else if(e.code==='Digit8')toggleDrone();
  else if(e.code==='Digit9'){if(aloft===true)glideStart();}
  else if(e.code==='Digit7'){if(atCourier())startCourier();}
  else if(e.code==='Digit6'){if(!ride&&!onBus&&!seat&&onSand(pos.x,pos.z))castleBuild();}
  else if(e.code==='KeyH')horn();
  else if(e.code==='KeyX')wave();
  else if(e.code==='KeyJ'){if(ride&&brokeCar)jumpStart();else dance();}
  else if(e.code==='KeyC'){if(atPump())refuel();else if(pourCar())pourCan();else toggleCrouch();}
  else if(e.code==='KeyB'){if(atFlag())startRace();else if(!ride&&!onBus)crumbThrow();}
  else if(e.code==='KeyL'){if(e.shiftKey&&ride){flashPass();}else if(!beamToggle())climbTower();}
  else if(e.code==='KeyY')phoneMenu();
  else if(e.code==='Digit0'){if(!helmetToggle())beltToggle();}
  else if(e.code==='KeyI')bagMenu();
  else if(e.code==='KeyO')toggleScope();
  else if(e.code==='KeyU'){if(atPump()&&(ride.kind==='car'||ride.kind==='moto')){if(!atOldPump())oldPumpOnly();else if(ride.demo)say(ride.say?ride.say.noFix:'試騎的速克達不用自己修，還車以後阿福會處理。');else if(ride.kind==='car'&&!ride.shop)tuneMenu();else motoFixMenu();}}
  else if(e.code==='KeyK'){if(ride&&ride.kind==='car')startFare();else if(ride&&ride.work)getOut();else busWorkStart();}
  else if(e.code==='KeyN'){if(atPump()&&ride.kind==='car'){if(ride.shop)say('噴漆只能幫你原本的黃車做。');else if(atOldPump())repaint();else oldPumpOnly();}}
  else if(e.code==='KeyT'){if(!ride&&!onBus)hail();}
  else if(e.code==='KeyG')fishing();
  else if(e.code==='KeyR'&&ride&&ride.kind==='car')nextRadio();
});
showItems();
