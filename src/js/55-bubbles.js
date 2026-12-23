/* ---------- soap bubbles ---------- */
// A bottle of bubble mix from the kiosk (20 puffs). Each puff sends a handful of bubbles drifting away from your mouth; they wobble, rise a little and
// pop after a few seconds (almost at once in the rain). Children close by are delighted, and the dog jumps at them.
const BUB_MAX=60,BUB_CHASE=10,bubs=[];let bubGeo=null,bubMat=null,bubRim=null,bubShine=null,bubAt=-99;
// a child who saw the bubbles runs over to catch them for about ten seconds (the same walking-over goal as for a high five), popping any they reach
const bubWants=n=>n.bubWantAt!==undefined&&performance.now()/1000-n.bubWantAt<BUB_CHASE;
function bubbleOk(){return (stats.bubbleLeft||0)>0&&!ride&&!onBus&&!glide.on&&!drone.on&&!(waterDepth()>.8);}
function blowBubbles(){const now=performance.now()/1000;if(!bubbleOk()||now-bubAt<.8)return false;bubAt=now;stats.bubbleLeft--;stats.bubbleBlow=(stats.bubbleBlow||0)+1;
  if(!bubGeo){bubGeo=new THREE.SphereGeometry(1,14,10);bubMat=new THREE.MeshBasicMaterial({color:0xd8f0ff,transparent:true,opacity:.2,depthWrite:false});   // a bubble is three pieces: a faint clear ball,
    bubRim=new THREE.MeshBasicMaterial({color:0xff9fe0,transparent:true,opacity:.3,depthWrite:false,side:THREE.BackSide});                             // a pinkish edge (the back faces of a slightly bigger ball),
    bubShine=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false});}                                                 // and a small white glint near the top
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),inRain=rainOn&&!roomAt(pos.x,pos.z);
  for(let i=0;i<7&&bubs.length<BUB_MAX;i++){const m=new THREE.Mesh(bubGeo,bubMat),rim=new THREE.Mesh(bubGeo,bubRim),sh=new THREE.Mesh(bubGeo,bubShine),r=rnd(.045,.11),sp=rnd(.5,1.3),a=rnd(-.5,.5);rim.scale.setScalar(1.06);sh.scale.setScalar(.17);sh.position.set(-.42,.52,.42);m.add(rim,sh);m.scale.setScalar(r);
    m.position.set(pos.x+fx*.45,1.42+(jumpY||0)-(crouch?.5:0)+rnd(-.05,.08),pos.z+fz*.45);scene.add(m);
    bubs.push({m,r,vx:(fx*Math.cos(a)-fz*Math.sin(a))*sp,vz:(fz*Math.cos(a)+fx*Math.sin(a))*sp,vy:rnd(.05,.3),t:0,life:inRain?rnd(.5,1.2):rnd(3.5,7),ph:rnd(0,6)});}
  tone(1300,.05,.05,'sine');tone(1700,.07,.04,'sine');
  let k=0;for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.react||(n.bubAt&&now-n.bubAt<15)||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>9||!!roomAt(n.pos.x,n.pos.z)!==!!roomAt(pos.x,pos.z))continue;   // children who can see them
    n.bubAt=now;n.bubWantAt=now;n.bubSaid=false;react(n,['哇，泡泡！','泡泡！我要抓！','好多泡泡喔！'][k%3],1,'wave',()=>{if(bubWants(n)&&n.goal&&!n.hidden&&!n.lie&&!n.riding&&!UMB_BUSY.includes(n.goal.id)){n.resume=n.goal;setGoal(n,'fiveCome');if(n.goal&&n.goal.id==='fiveCome')stats.bubbleChase=(stats.bubbleChase||0)+1;}});n.mood=Math.min(1,n.mood+.06);if(n.bubDay!==day){n.bubDay=day;n.like=Math.min(5,n.like+.1);}stats.bubbleKid=(stats.bubbleKid||0)+1;if(++k>=3)break;}
  const d=pets[0];if(d&&!d.lost&&!d.inCar&&!d.carry&&!d.lead&&!(d.pawT>0)&&!inRain&&Math.hypot(d.x-pos.x,d.z-pos.z)<12&&!roomAt(d.x,d.z)===!roomAt(pos.x,pos.z)){d.bubT=7;d.bubN=0;d.think=0;d.happy=Math.max(d.happy||0,1.5);bark(d);stats.bubbleDog=(stats.bubbleDog||0)+1;}   // the dog runs after them
  say(inRain?'🫧 你吹了一口泡泡，可是下雨，泡泡一下就破了。（還剩 '+stats.bubbleLeft+' 次）':k?'🫧 你吹出一串泡泡，小朋友看到好開心！（還剩 '+stats.bubbleLeft+' 次）':'🫧 你吹出一串泡泡，慢慢飄走了。（還剩 '+stats.bubbleLeft+' 次）',true);actKey='';return true;}
function bubbleStep(dt){if(!bubs.length)return;const C=people.filter(n=>bubWants(n)&&!n.hidden&&!n.lie),dg=pets[0]&&pets[0].bubT>0?pets[0]:null;
  for(let i=bubs.length-1;i>=0;i--){const b=bubs[i];b.t+=dt;
    if(b.t<b.life&&b.m.position.y<2.1)for(const n of C)if(Math.hypot(n.pos.x-b.m.position.x,n.pos.z-b.m.position.z)<1.2){b.t=b.life;stats.bubblePop=(stats.bubblePop||0)+1;tone(1900,.03,.05,'sine');   // caught: pop!
      if(!n.react&&!n.bubSaid){n.bubSaid=true;react(n,'啵！我抓到了！',1.6,'wave');}break;}
    if(dg&&dg.bubT>0&&b.t<b.life&&b.m.position.y<1.9&&Math.hypot(dg.x-b.m.position.x,dg.z-b.m.position.z)<.6){b.t=b.life;dg.happy=Math.max(dg.happy||0,1.2);stats.bubbleDogPop=(stats.bubbleDogPop||0)+1;tone(1900,.03,.05,'sine');if(++dg.bubN>=3){dg.bubT=0;dg.rest=Math.max(dg.rest||0,3);dg.mood='咬到三顆泡泡，心滿意足';}}   // the dog jumps and snaps one; after three it has had its fun and leaves the rest for the children
    const k=Math.exp(-dt*.9);b.vx*=k;b.vz*=k;b.vy+=(.06-b.vy)*dt*.9;
    b.m.position.x+=(b.vx+Math.sin(b.ph+b.t*1.7)*.12)*dt;b.m.position.z+=(b.vz+Math.cos(b.ph+b.t*1.3)*.12)*dt;b.m.position.y+=b.vy*dt;
    const e=b.t>b.life?(b.t-b.life)/.12:0;b.m.scale.setScalar(b.r*(1+Math.sin(b.t*5+b.ph)*.04)*(1+e*.6));   // a little wobble; a quick swell as it pops
    if(e>=1||b.m.position.y<.03){scene.remove(b.m);bubs.splice(i,1);}}}
ACTS.bubble=[()=>'🫧 吹泡泡（還剩 '+(stats.bubbleLeft||0)+' 次）',()=>blowBubbles()];
