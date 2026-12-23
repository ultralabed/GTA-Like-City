/* ---------- pavement chalk ---------- */
// A box of chalk from the kiosk (10 drawings). Outdoors, you crouch and draw a picture on the ground in front of you: a sun, a flower, a heart, a star,
// a cat face, in turn. Children close by come to admire it. The drawings stay until the rain washes them away (or there are more than twelve).
const CHALK_NAMES=['太陽','小花','愛心','星星','小貓'],CHALK_MAX=12,chalks=[];let chalkTex=null,chalkAt=-99,chalkRainTold=false;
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
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),new THREE.MeshBasicMaterial({map:chalkPics()[i],transparent:true,opacity:.92,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  m.rotation.set(-Math.PI/2,0,yaw);m.position.set(x,.03+.002*chalks.length,z);scene.add(m);chalks.push({m,x,z,i});
  while(chalks.length>CHALK_MAX){const o=chalks.shift();scene.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();}
  castleAt=performance.now();chalkRainTold=false;tone(520,.05,.05,'triangle');
  let k=0;for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.react||Math.hypot(n.pos.x-x,n.pos.z-z)>8||roomAt(n.pos.x,n.pos.z))continue;   // children who can see it
    react(n,'哇，是'+CHALK_NAMES[i]+'！畫得好漂亮！',2.4,'wave');n.mood=Math.min(1,n.mood+.06);if(n.chalkDay!==day){n.chalkDay=day;n.like=Math.min(5,n.like+.1);}stats.chalkKid=(stats.chalkKid||0)+1;if(++k>=2)break;}
  say('🖍️ 你蹲下來，用粉筆在地上畫了一個'+CHALK_NAMES[i]+'。'+(k?'小朋友跑來看，說你畫得好漂亮！':'')+'（還剩 '+stats.chalkLeft+' 次；下雨會被沖掉）');actKey='';return true;}
function chalkStep(dt){if(!chalks.length||!rainOn)return;                                           // the rain washes the drawings away
  for(let j=chalks.length-1;j>=0;j--){const o=chalks[j];o.m.material.opacity-=dt*.12;if(o.m.material.opacity<=0){scene.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();chalks.splice(j,1);stats.chalkWashed=(stats.chalkWashed||0)+1;}}
  if(!chalkRainTold&&chalks.some(o=>Math.hypot(o.x-pos.x,o.z-pos.z)<30)){chalkRainTold=true;say('🌧️ 下雨了，地上的粉筆畫慢慢被沖掉了。');}}
ACTS.chalk=[()=>'🖍️ 用粉筆畫畫（還剩 '+(stats.chalkLeft||0)+' 次）',()=>drawChalk()];
