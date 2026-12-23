/* ---------- pavement chalk ---------- */
// A box of chalk from the kiosk (10 drawings). Outdoors, you crouch and draw a picture on the ground in front of you: a sun, a flower, a heart, a star,
// a cat face, in turn. Children close by come to admire it. The drawings stay until the rain washes them away (or there are more than twelve).
const CHALK_NAMES=['太陽','小花','愛心','星星','小貓'],CHALK_MAX=12,chalks=[];let chalkTex=null,chalkAt=-99,chalkRainTold=false,chalkSyncT=0;
// one drawing on the ground. The list is kept in the saved records (stats.chalkList), so the drawings are still there when the game is opened again
function chalkAdd(x,z,i,rot,size,op){const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:chalkPics()[i],transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  m.rotation.set(-Math.PI/2,0,rot);m.position.set(x,.03+.002*(chalks.length%CHALK_MAX),z);scene.add(m);chalks.push({m,x,z,i,rot,size});
  while(chalks.length>CHALK_MAX)chalkDrop(0);}
function chalkDrop(j){const o=chalks.splice(j,1)[0];if(o){scene.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();}}
const chalkKeep=()=>{stats.chalkList=chalks.map(o=>[+o.x.toFixed(2),+o.z.toFixed(2),o.i,+o.rot.toFixed(2),o.size,+o.m.material.opacity.toFixed(2)]);};
const chalkSig=()=>JSON.stringify(stats.chalkList||[]);
function chalkPics(){if(chalkTex)return chalkTex;chalkTex=CHALK_NAMES.map((nm,i)=>{const c=cv(128,128),g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';g.lineWidth=7;
    const ring=(x,y,r,col,fill)=>{g.beginPath();g.arc(x,y,r,0,7);if(fill){g.fillStyle=col;g.globalAlpha=.55;g.fill();g.globalAlpha=1;}g.strokeStyle=col;g.stroke();};
    if(i===0){ring(64,64,24,'#ffd84a',true);g.strokeStyle='#ffb347';for(let k=0;k<10;k++){const a=k*Math.PI/5;g.beginPath();g.moveTo(64+Math.cos(a)*34,64+Math.sin(a)*34);g.lineTo(64+Math.cos(a)*52,64+Math.sin(a)*52);g.stroke();}}
    else if(i===1){for(let k=0;k<6;k++){const a=k*Math.PI/3;ring(64+Math.cos(a)*26,56+Math.sin(a)*26,15,'#ff8fc0',true);}ring(64,56,13,'#ffe066',true);g.strokeStyle='#6fd08c';g.beginPath();g.moveTo(64,84);g.lineTo(64,122);g.stroke();}
    else if(i===2){g.beginPath();g.moveTo(64,108);g.bezierCurveTo(8,66,22,18,64,44);g.bezierCurveTo(106,18,120,66,64,108);g.fillStyle='#ff6b81';g.globalAlpha=.55;g.fill();g.globalAlpha=1;g.strokeStyle='#ff6b81';g.stroke();}
    else if(i===3){g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?22:52;g[k?'lineTo':'moveTo'](64+Math.cos(a)*r,66+Math.sin(a)*r);}g.closePath();g.fillStyle='#8fd3ff';g.globalAlpha=.55;g.fill();g.globalAlpha=1;g.strokeStyle='#8fd3ff';g.stroke();}
    else{ring(64,72,36,'#ffffff',false);g.strokeStyle='#ffffff';g.beginPath();g.moveTo(34,52);g.lineTo(30,18);g.lineTo(54,38);g.moveTo(94,52);g.lineTo(98,18);g.lineTo(74,38);g.stroke();g.lineWidth=5;ring(50,66,3,'#ffffff',true);ring(78,66,3,'#ffffff',true);g.beginPath();g.moveTo(56,86);g.quadraticCurveTo(64,94,72,86);g.stroke();}
    const t=new THREE.CanvasTexture(c);return t;});return chalkTex;}
function chalkOk(){return (stats.chalkLeft||0)>0&&!ride&&!onBus&&!seat&&!aloft&&!glide.on&&!drone.on&&!roomAt(pos.x,pos.z)&&!(waterDepth()>.05)&&!(jumpY>0);}
function drawChalk(){const now=performance.now()/1000;if(!chalkOk()||now-chalkAt<1.5)return false;
  if(rainOn){say('🖍️ 地上是濕的，粉筆畫不上去。等雨停了再畫吧。',true);return false;}
  chalkAt=now;stats.chalkLeft--;const i=(stats.chalkDraw||0)%CHALK_NAMES.length;stats.chalkDraw=(stats.chalkDraw||0)+1;
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),x=pos.x+fx*.9,z=pos.z+fz*.9;
  chalkAdd(x,z,i,yaw,1.15,.92);chalkKeep();
  castleAt=performance.now();chalkRainTold=false;tone(520,.05,.05,'triangle');
  let k=0;for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.react||Math.hypot(n.pos.x-x,n.pos.z-z)>8||roomAt(n.pos.x,n.pos.z))continue;   // children who can see it
    react(n,'哇，是'+CHALK_NAMES[i]+'！畫得好漂亮！',2.4,'wave',k?null:()=>chalkKidDraw(n,x,z,i));n.mood=Math.min(1,n.mood+.06);if(n.chalkDay!==day){n.chalkDay=day;n.like=Math.min(5,n.like+.1);}stats.chalkKid=(stats.chalkKid||0)+1;if(++k>=2)break;}
  for(const n of people){if(n.o.kid||n.hidden||n.lie||n.react||n.riding||n.chalkSawDay===day||Math.hypot(n.pos.x-x,n.pos.z-z)>5||roomAt(n.pos.x,n.pos.z))continue;   // a grown-up walking past smiles at it, once a day each
    n.chalkSawDay=day;react(n,['畫得不錯喔！','哎呀，好可愛的'+CHALK_NAMES[i]+'。','小時候我也這樣畫過。'][(stats.chalkAdult||0)%3],2,null);n.mood=Math.min(1,n.mood+.03);n.like=Math.min(5,n.like+.05);stats.chalkAdult=(stats.chalkAdult||0)+1;break;}
  say('🖍️ 你蹲下來，用粉筆在地上畫了一個'+CHALK_NAMES[i]+'。'+(k?'小朋友跑來看，說你畫得好漂亮！':'')+'（還剩 '+stats.chalkLeft+' 次；下雨會被沖掉）');actKey='';saveGame();return true;}
// the first child who admired it crouches down and adds one of their own beside yours (once a day each)
function chalkKidDraw(n,x,z,i){if(n.hidden||n.lie||rainOn||roomAt(n.pos.x,n.pos.z)||n.chalkDrawDay===day)return;n.chalkDrawDay=day;const dx=x-n.pos.x,dz=z-n.pos.z,d=Math.hypot(dx,dz)||1,j=(i+1+Math.floor(Math.random()*4))%CHALK_NAMES.length;
  chalkAdd(n.pos.x+dx/d*.6,n.pos.z+dz/d*.6,j,Math.random()*6.28,.8,.9);chalkKeep();stats.chalkKidDraw=(stats.chalkKidDraw||0)+1;react(n,'我也要畫！我畫'+CHALK_NAMES[j]+'！',2,null);
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<20)say('🖍️ '+n.o.name+'也蹲下來，在旁邊畫了一個小小的'+CHALK_NAMES[j]+'。',true);saveGame();}
function chalkStep(dt){if((chalkSyncT-=dt)<=0){chalkSyncT=2;const have=JSON.stringify(chalks.map(o=>[+o.x.toFixed(2),+o.z.toFixed(2),o.i,+o.rot.toFixed(2),o.size,+o.m.material.opacity.toFixed(2)]));   // a saved game was loaded (or reset): show its drawings
    if(have!==chalkSig()){while(chalks.length)chalkDrop(0);for(const c of stats.chalkList||[])if(c&&c.length>=6&&c[2]>=0&&c[2]<CHALK_NAMES.length)chalkAdd(c[0],c[1],c[2],c[3],c[4],c[5]);chalkKeep();}}
  if(!chalks.length||!rainOn)return;                                           // the rain washes the drawings away
  for(let j=chalks.length-1;j>=0;j--){const o=chalks[j];o.m.material.opacity-=dt*.12;if(o.m.material.opacity<=0){chalkDrop(j);stats.chalkWashed=(stats.chalkWashed||0)+1;}}chalkKeep();
  if(!chalkRainTold&&chalks.some(o=>Math.hypot(o.x-pos.x,o.z-pos.z)<30)){chalkRainTold=true;say('🌧️ 下雨了，地上的粉筆畫慢慢被沖掉了。');}}
ACTS.chalk=[()=>'🖍️ 用粉筆畫畫（還剩 '+(stats.chalkLeft||0)+' 次）',()=>drawChalk()];
// --- hopscotch: three sticks of chalk draw a row of six numbered squares. Hop along it (walk forward and jump), landing in a higher square each time, to the last one ---
const HOP_N=6,HOP_L=.85,HOP_W=1.05;let hop=null,hopTex=null,hopAir=false,hopAt=0,hopSyncT=0,hopRainTold=false;
function hopPic(){if(hopTex)return hopTex;const c=cv(128,128*HOP_N),g=c.getContext('2d');g.lineWidth=6;g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';g.font='bold 64px sans-serif';
  const col=['#ffd84a','#ff8fc0','#8fd3ff','#6fd08c','#ffb347','#ffffff'];for(let k=0;k<HOP_N;k++){const y=128*(HOP_N-1-k);g.strokeStyle=col[k];g.strokeRect(8,y+8,112,112);g.fillStyle=col[k];g.globalAlpha=.85;g.fillText(String(k+1),64,y+68);g.globalAlpha=1;}   // square 1 is at the bottom of the picture: the end nearest you
  hopTex=new THREE.CanvasTexture(c);return hopTex;}
function hopMake(x,z,rot,op){hopClear();const m=new THREE.Mesh(new THREE.PlaneGeometry(HOP_W,HOP_L*HOP_N),new THREE.MeshBasicMaterial({map:hopPic(),transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  const fx=-Math.sin(rot),fz=-Math.cos(rot),L=HOP_L*HOP_N;m.rotation.set(-Math.PI/2,0,rot);m.position.set(x+fx*L/2,.034,z+fz*L/2);scene.add(m);hop={m,x,z,rot,fx,fz,at:0};}
function hopClear(){if(hop){scene.remove(hop.m);hop.m.geometry.dispose();hop.m.material.dispose();hop=null;}}
const hopKeep=()=>{stats.hopGrid=hop?[+hop.x.toFixed(2),+hop.z.toFixed(2),+hop.rot.toFixed(3),+hop.m.material.opacity.toFixed(2)]:null;};
function hopDrawOk(){return chalkOk()&&(stats.chalkLeft||0)>=3;}
function hopDraw(){const now=performance.now()/1000;if(!hopDrawOk()||now-chalkAt<1.5)return false;if(rainOn){say('🖍️ 地上是濕的，粉筆畫不上去。等雨停了再畫吧。',true);return false;}
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  for(let k=0;k<=HOP_N;k++){const d=.7+k*HOP_L,x=pos.x+fx*d,z=pos.z+fz*d;if(roomAt(x,z)||!dryAt(x,z)||colliders.some(c=>x>c[0]-.25&&x<c[1]+.25&&z>c[2]-.25&&z<c[3]+.25)){say('🖍️ 前面有東西擋住，這裡畫不下跳房子。找一塊前面 6 公尺都是空地的地方再畫。',true);return false;}}   // the whole row has to fit on open ground
  chalkAt=now;stats.chalkLeft-=3;stats.hopDraw=(stats.hopDraw||0)+1;hopMake(pos.x+fx*.7,pos.z+fz*.7,yaw,.92);hopKeep();castleAt=performance.now();hopRainTold=false;tone(520,.05,.05,'triangle');
  say('🖍️ 你在地上畫了一排跳房子（1 到 6）。從 1 那一格開始，一邊往前走一邊按跳，每次都要落在數字更大的格子裡，跳到 6 就成功！（粉筆還剩 '+stats.chalkLeft+' 次）');actKey='';saveGame();return true;}
// which square (1…6) a spot on the ground is in; 0 = not on the grid
function hopSquare(x,z){if(!hop)return 0;const dx=x-hop.x,dz=z-hop.z,along=dx*hop.fx+dz*hop.fz,side=Math.abs(dx*hop.fz-dz*hop.fx);if(side>HOP_W/2+.12||along<-.1||along>HOP_L*HOP_N+.25)return 0;return Math.min(HOP_N,Math.floor(Math.max(0,along)/HOP_L)+1);}
function hopLand(){const q=hopSquare(pos.x,pos.z),now=performance.now()/1000;if(!hop)return;
  if(!q){if(hop.at>0&&now-hopAt<6)say('🖍️ 踩到格子外面了，從 1 重新開始吧。',true);hop.at=0;return;}
  if(q<=hop.at){hop.at=q;tone(300,.06,.06,'triangle');return;}                                     // the same square or backwards: carry on from here
  hop.at=q;hopAt=now;tone(500+q*90,.07,.09,'triangle');
  if(q>=HOP_N){hop.at=0;stats.hopDone=(stats.hopDone||0)+1;stam=Math.min(1,stam+.05);tone(1200,.12,.1,'triangle');let k=0;
    for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.react||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>9||roomAt(n.pos.x,n.pos.z))continue;react(n,['好厲害！換我跳！','哇，你跳到 6 了！'][k%2],2.2,'wave',k?null:()=>hopKidStart(n));n.mood=Math.min(1,n.mood+.06);if(n.hopDay!==day){n.hopDay=day;n.like=Math.min(5,n.like+.1);}stats.hopKid=(stats.hopKid||0)+1;if(++k>=2)break;}
    say('🎉 跳到 6 了！跳房子成功！'+(k?'旁邊的小朋友幫你拍手。':'')+'（一共成功 '+stats.hopDone+' 次）');}
  else say('🖍️ 跳到 '+q+' 了！繼續往前跳。',true);}
// the first child who cheered takes a turn: walks to square 1, then hops 1…6 (the body bobs in the 'hop' pose; the place along the row is set here)
let hopKid=null;
function hopKidStart(n){if(hopKid||!hop||n.hidden||n.lie||n.riding||rainOn||!n.goal||UMB_BUSY.includes(n.goal.id)||Math.hypot(n.pos.x-hop.x,n.pos.z-hop.z)>12)return;
  n.resume=n.goal;setGoal(n,'fiveCome');if(!n.goal||n.goal.id!=='fiveCome')return;   // they get up from whatever they were doing (the same 'come over' goal as for a high five), and go back to it afterwards
  hopKid={n,t:0,x0:n.pos.x,z0:n.pos.z,sq:0};react(n,'換我跳！一、二、三……',6.4,'hop');}
function hopKidStep(dt){const K=hopKid,n=K.n;if(!hop||n.hidden||n.lie||!n.react||n.react.pose!=='hop'){hopKid=null;return;}K.t+=dt;const at=k=>[hop.x+hop.fx*(k-.5)*HOP_L,hop.z+hop.fz*(k-.5)*HOP_L],IN=1.4,HT=.62;
  n.yaw=Math.atan2(hop.fx,hop.fz);
  if(K.t<IN){const a=at(1),f=K.t/IN;K.px=n.pos.x=K.x0+(a[0]-K.x0)*f;K.pz=n.pos.z=K.z0+(a[1]-K.z0)*f;n.yaw=Math.atan2(a[0]-K.x0,a[1]-K.z0);return;}
  const u=(K.t-IN)/HT,k=Math.min(HOP_N-1,Math.floor(u)),f=Math.min(1,(u-k)/.7),a=at(k+1),b=at(Math.min(HOP_N,k+2));K.px=n.pos.x=a[0]+(b[0]-a[0])*f*(k<HOP_N-1?1:0);K.pz=n.pos.z=a[1]+(b[1]-a[1])*f*(k<HOP_N-1?1:0);
  if(k+1>K.sq){K.sq=k+1;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25)tone(500+K.sq*90,.06,.05,'triangle');}
  if(u>=HOP_N){hopKid=null;stats.hopKidDone=(stats.hopKidDone||0)+1;n.mood=Math.min(1,n.mood+.1);react(n,'耶！我也跳到 6 了！',2.2,'wave');if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<25)say('🖍️ '+n.o.name+'也跳完了你畫的跳房子，好開心。',true);}}
function hopStep(dt){if(hopKid)hopKidStep(dt);
  if((hopSyncT-=dt)<=0){hopSyncT=2;const g=stats.hopGrid,have=hop?JSON.stringify([+hop.x.toFixed(2),+hop.z.toFixed(2),+hop.rot.toFixed(3),+hop.m.material.opacity.toFixed(2)]):'null';   // a saved game was loaded: show its grid
    if(JSON.stringify(g||null)!==have){if(g&&g.length>=4)hopMake(g[0],g[1],g[2],g[3]);else hopClear();hopKeep();}}
  if(!hop)return;const air=jumpY>0&&!ride&&!onBus;if(hopAir&&!air)hopLand();hopAir=air;
  if(air&&hopSquare(pos.x,pos.z)){const sp=Math.hypot(vel.x,vel.z),cap=.55;if(sp>cap){vel.x*=cap/sp;vel.z*=cap/sp;}}   // over the grid you hop, not leap: about one square at a time
  if(rainOn){hop.m.material.opacity-=dt*.12;if(hop.m.material.opacity<=0){hopClear();stats.chalkWashed=(stats.chalkWashed||0)+1;}hopKeep();
    if(hop&&!hopRainTold&&Math.hypot(hop.x-pos.x,hop.z-pos.z)<30){hopRainTold=true;say('🌧️ 下雨了，地上的跳房子慢慢被沖掉了。');}}}
ACTS.hopDraw=['🖍️ 畫跳房子（用 3 次粉筆）',()=>hopDraw()];
