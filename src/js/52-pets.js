/* ---------- pets ---------- */
// 小黃 is the dog from number 3. He decides for himself, a bit like the people do, but his list is short:
// a moving ball beats everything, then his owner out for a walk, then you (if you are close), then home. At night he sleeps.
const pets=[];
(function(){
  const H=houses.find(h=>h.no===3)||houses[0],f=H.front||{x:H.x0+5,z:H.z1,dx:0,dz:1};
  const g=new THREE.Group();dyn.add(g);cur=g;
  const fur=new THREE.MeshStandardMaterial({color:0xd9a441,roughness:.9}),dark2=new THREE.MeshStandardMaterial({color:0x3a2a1c,roughness:.9});
  box(.62,.26,.26,fur,0,.42,0,{r:.1});                                     // body, facing +x
  const head=new THREE.Group();head.position.set(.36,.56,0);g.add(head);cur=head;
  box(.24,.22,.22,fur,.02,.02,0,{r:.08});box(.14,.07,.12,fur,.17,-.015,0,{r:.03});box(.04,.04,.05,dark2,.245,-.01,0);
  const jaw=new THREE.Group();jaw.position.set(.1,-.05,0);head.add(jaw);cur=jaw;box(.15,.035,.1,fur,.075,-.018,0,{r:.015});   // the lower jaw hinges open for a yawn, a bark, or to carry something
  box(.11,.012,.07,new THREE.MeshStandardMaterial({color:0xd8606a,roughness:.7}),.06,.002,0);cur=head;
  [-.08,.08].forEach(z=>{box(.06,.12,.05,dark2,-.04,.14,z,{r:.02});box(.025,.025,.025,dark2,.14,.05,z*.7);});
  cur=g;const legs=[[.22,.1],[.22,-.1],[-.22,.1],[-.22,-.1]].map(q=>{const L=new THREE.Group();L.position.set(q[0],.32,q[1]);g.add(L);cur=L;box(.07,.32,.07,fur,0,-.16,0,{r:.03});cur=g;return L;});
  const tail=new THREE.Group();tail.position.set(-.31,.5,0);g.add(tail);cur=tail;box(.05,.22,.05,fur,-.03,.1,0,{r:.02}).rotation.z=.5;cur=scene;
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.8,.7,.45),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=.4;g.add(hit);
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;$('tags').appendChild(tag);
  const d={name:'小黃',g,head,jaw,legs,tail,tag,x:f.x+f.dx*1.4+1.6,z:f.z+f.dz*1.4,h:0,vx:0,vz:0,home:[f.x+f.dx*1.4+1.6,f.z+f.dz*1.4],owner:people.find(n=>n.home===H.id),
    path:[],think:0,ph:0,mood:'',chase:0,rest:0,happy:0,tgt:null,lie:0};
  hit.userData={tip:'點一下：摸摸小黃（有狗餅乾會餵牠）',act:()=>{if(Math.hypot(d.x-pos.x,d.z-pos.z)>3){say('太遠了，走近一點才摸得到小黃。');return;}
    if(dogTreats>0&&!(d.spin>0)){if(d.treatDay!==day){d.treatDay=day;d.treatN=0;}                       // a dog biscuit from the shop: a happy spin, and the owner is pleased the first time each day. Three a day at most
      if(d.treatN>=3){d.happy=2.5;bark(d);say('小黃今天已經吃了 3 塊餅乾，不能再吃了（吃太多會肚子痛）。摸摸牠就好。');return;}
      dogTreats--;d.treatN++;d.spin=1;d.happy=5;d.rest=Math.max(d.rest,3);bark(d);stats.dogTreat=(stats.dogTreat||0)+1;const o=d.owner;
      if(d.treatN===1&&o&&!o.hidden&&!o.lie&&!o.react&&Math.hypot(o.pos.x-d.x,o.pos.z-d.z)<12){o.like=Math.min(5,o.like+.3);o.mood=Math.min(1,o.mood+.1);stats.dogTreatThanks=(stats.dogTreatThanks||0)+1;react(o,'你還帶餅乾給小黃？牠最喜歡這個了，謝謝你！',2.6,'wave');}
      say('🦴 你給小黃一塊狗餅乾（還剩 '+dogTreats+' 塊）。小黃開心得原地轉了一圈！'+(stats.dogTreat===PAW_LEARN?'🐾 小黃學會「握手」了！站在牠旁邊，右下角會出現「跟小黃握手」。':stats.dogTreat===SPIN_LEARN?'🐾 小黃又學會「轉圈圈」了！站在牠旁邊，右下角會出現「叫小黃轉圈圈」。':''));saveGame();return;}
    d.happy=2.5;bark(d);say('小黃搖尾巴：「汪！」');}};interact.push(hit);
  pets.push(d);
})();
// --- the lead: while 小黃's owner walks him, a thin line runs from the owner's hand to his collar; people out walking stop to say hello to him ---
const leash=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3)),new THREE.LineBasicMaterial({color:0xc0392b}));leash.frustumCulled=false;leash.visible=false;scene.add(leash);
let dogHiAt=0;
function leashStep(){const d=pets[0],o=d&&d.owner;
  if(d&&d.walk){const pd=Math.hypot(pos.x-d.x,pos.z-d.z),mine=!ride&&!onBus&&pd<4.5;leash.visible=mine;if(!mine)return;                 // you are walking him: the lead runs from your hand
    const A=leash.geometry.attributes.position,hx=pos.x-Math.sin(yaw)*.25+Math.cos(yaw)*.2,hz=pos.z-Math.cos(yaw)*.25-Math.sin(yaw)*.2,cx=d.x+Math.cos(d.h)*.3,cz=d.z-Math.sin(d.h)*.3;
    A.setXYZ(0,hx,.86,hz);A.setXYZ(1,(hx+cx)/2,.5,(hz+cz)/2);A.setXYZ(2,cx,.52,cz);A.needsUpdate=true;
    const now=performance.now()/1000;if(now<dogHiAt)return;dogHiAt=now+8;
    const m=people.find(q=>q!==o&&!q.hidden&&!q.react&&!q.lie&&!q.guard&&!roomAt(q.pos.x,q.pos.z)&&Math.hypot(q.pos.x-d.x,q.pos.z-d.z)<2.4&&!(q.dogHi>now-120));
    if(m){m.dogHi=now;m.like=Math.min(5,m.like+.1);stats.dogWalkHi=(stats.dogWalkHi||0)+1;d.happy=1.5;bark(d);react(m,m.o.kid?'小黃！小黃！你帶牠出來玩嗎？':['你幫'+(o?o.o.name:'鄰居')+'帶小黃散步啊？真好心。','小黃今天換人牽啊？哈囉！','小黃跟你很熟嘛。'][Math.floor(Math.random()*3)],2,'wave');}
    return;}
  const on=!!o&&!o.hidden&&o.goal&&o.goal.id==='walkdog'&&!roomAt(o.pos.x,o.pos.z)&&Math.hypot(o.pos.x-d.x,o.pos.z-d.z)<3.2;leash.visible=on;if(!on)return;
  const A=leash.geometry.attributes.position,hx=o.pos.x+Math.cos(o.yaw)*.22,hz=o.pos.z-Math.sin(o.yaw)*.22,cx=d.x+Math.cos(d.h)*.3,cz=d.z-Math.sin(d.h)*.3;
  A.setXYZ(0,hx,.86,hz);A.setXYZ(1,(hx+cx)/2,.5,(hz+cz)/2);A.setXYZ(2,cx,.52,cz);A.needsUpdate=true;
  const now=performance.now()/1000;if(now<dogHiAt)return;dogHiAt=now+8;
  const m=people.find(q=>q!==o&&!q.hidden&&!q.react&&!q.lie&&!roomAt(q.pos.x,q.pos.z)&&Math.hypot(q.pos.x-d.x,q.pos.z-d.z)<2.4&&!(q.dogHi>now-120));
  if(m){m.dogHi=now;react(m,m.o.kid?'小黃！小黃！好可愛！':['帶小黃出來散步啊？','小黃今天好有精神。','哈囉，小黃！'][Math.floor(Math.random()*3)],1.8,'wave');d.happy=1.5;bark(d);
    if(!o.react)react(o,m.o.kid?'牠很乖，可以摸摸牠喔。':'是啊，牠每天都要出來走走。',2,null);}}
function bark(d){d.barkT=.35;const v=.25*hear(d.x,d.z,25);tone(520,.09,v,'square',.7);setTimeout(()=>tone(440,.11,v,'square',.6),120);}
// --- 小橘, the street cat. Her list: get out of the rain, keep away from the dog, then nap in the sun or wander to another favourite place ---
const CAT_AT=[[19.9,17.2,'在長椅旁邊曬太陽'],[-21,4.9,'窩在公車亭下面'],[14.3,14.1,'窩在公車亭下面'],[35.6,14.8,'在商店門口等魚'],[6,-8.2,'在沙灘上看海鷗'],[-6.3,3.6,'在販賣機旁邊打盹'],[24.6,15.4,'在小吃攤旁邊聞香味'],[-29.5,29.8,'在後巷的牆邊睡午覺']];
let dogTreats=0;   // dog biscuits in your pocket (three to a bag at the shop)
const cat=(function(){
  const g=new THREE.Group();dyn.add(g);cur=g;const fur=new THREE.MeshStandardMaterial({color:0xe08a3c,roughness:.9}),wh=new THREE.MeshStandardMaterial({color:0xf4ece0,roughness:.9});
  box(.4,.17,.16,fur,0,.25,0,{r:.07});box(.17,.15,.15,fur,.24,.34,0,{r:.06});box(.07,.06,.09,wh,.33,.31,0,{r:.02});
  [-.05,.05].forEach(z=>{box(.04,.07,.04,fur,.22,.44,z,{r:.01});});
  const legs=[[.14,.06],[.14,-.06],[-.14,.06],[-.14,-.06]].map(q=>{const L=new THREE.Group();L.position.set(q[0],.18,q[1]);g.add(L);cur=L;box(.045,.18,.045,q[0]>0?wh:fur,0,-.09,0,{r:.015});cur=g;return L;});
  const tail=new THREE.Group();tail.position.set(-.2,.3,0);g.add(tail);cur=tail;box(.04,.3,.04,fur,-.02,.14,0,{r:.015}).rotation.z=.35;cur=scene;
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.6,.5,.35),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=.28;g.add(hit);
  const tag=document.createElement('div');tag.className='tag';tag.hidden=true;$('tags').appendChild(tag);
  const c={name:'小橘',g,legs,tail,tag,x:CAT_AT[0][0],z:CAT_AT[0][1],h:0,path:[],at:0,stay:rnd(10,25),think:0,ph:0,mood:CAT_AT[0][2],run:false,trust:0,purr:0,eat:0,follow:0};
  c.fishM=new THREE.Mesh(new THREE.BoxGeometry(.2,.03,.07),new THREE.MeshStandardMaterial({color:0xb9c4cc,roughness:.35,metalness:.4}));c.fishM.visible=false;scene.add(c.fishM);
  hit.userData={tip:'點一下：摸摸小橘（魚簍有魚會餵牠）',act:()=>{if(Math.hypot(c.x-pos.x,c.z-pos.z)>2.6){say('太遠了，慢慢走近一點才摸得到小橘。');return;}
    if(c.run){say('小橘正在跑，現在摸不到。');return;}
    if(fishBag>=5&&c.fedDay!==day&&!c.homeNight&&!(c.eat>0)){const v=Math.min(fishBag,8);fishBag-=v;c.fedDay=day;c.eat=5;c.follow=0;c.seenBy=null;c.trust=Math.min(5,c.trust+2);c.purr=5;c.path=[];c.mood='吃魚中 🐟';stats.catFed=(stats.catFed||0)+1;tone(95,.9,.12,'sawtooth',1.02);   // a fish from your basket: she eats it on the spot, trusts you a good deal more, then tags along for a while
      say('🐟 你從魚簍拿出一條魚（值 $'+v+'）放在地上。小橘聞了聞，大口吃了起來！（信任 +2，一天餵一次）吃完牠會跟著你走一小段路。');saveGame();return;}
    c.trust=Math.min(5,c.trust+(crouch?2:1));c.purr=3;c.stay=Math.max(c.stay,6);tone(95,.9,.12,'sawtooth',1.02);
    say(c.trust<3?'小橘讓你摸了一下，尾巴豎起來。（再多摸幾次牠會更信任你）':'小橘呼嚕呼嚕地蹭你的腳。牠很喜歡你。');}};interact.push(hit);
  return c;})();
// --- 咪咪, 春嬌's shy grey house cat. She only comes out when she has slipped out and got lost (a job for you): she hides somewhere,
//     bolts if you come at her standing up, and lets you near if you crouch and creep. Then she follows you home ---
const MIMI_AT=[['公車亭後面',-21.6,3.6],['商店後面的牆角',33.4,23.8],['公園的長椅底下',20.4,18.2],['沙灘的漂流木旁邊',-9,-8.4],['第二條馬路口',47.6,15.6],['3 號房子旁邊的小路',22.3,0]];
const mimi=(function(){const g=new THREE.Group();dyn.add(g);cur=g;const fur=new THREE.MeshStandardMaterial({color:0x8a8f96,roughness:.9}),wh=new THREE.MeshStandardMaterial({color:0xf2f0ec,roughness:.9});
  box(.36,.16,.15,fur,0,.24,0,{r:.07});box(.16,.14,.14,fur,.22,.32,0,{r:.06});box(.07,.06,.09,wh,.3,.29,0,{r:.02});[-.05,.05].forEach(z=>{box(.04,.07,.04,fur,.2,.42,z,{r:.01});});
  const legs=[[.13,.06],[.13,-.06],[-.13,.06],[-.13,-.06]].map(q=>{const L=new THREE.Group();L.position.set(q[0],.17,q[1]);g.add(L);cur=L;box(.045,.17,.045,wh,0,-.085,0,{r:.015});cur=g;return L;});
  const tail=new THREE.Group();tail.position.set(-.18,.28,0);g.add(tail);cur=tail;box(.04,.28,.04,fur,-.02,.13,0,{r:.015}).rotation.z=.35;cur=scene;g.visible=false;
  return{g,legs,tail,x:0,z:0,h:0,path:[],ph:0,state:'off',spot:0,flee:0,repath:0};})();
function mimiGoTo(i){const m=mimi;m.spot=i;m.path=findPath(m.x,m.z,MIMI_AT[i][1],MIMI_AT[i][2])||[[MIMI_AT[i][1],MIMI_AT[i][2]]];}
function mimiStep(dt,t){const m=mimi,q=quest;if(!q||q.type!=='cat'){m.g.visible=false;m.state='off';return;}
  if(m.state==='off'){m.state='hide';m.x=q.at[1];m.z=q.at[2];m.spot=MIMI_AT.findIndex(a=>a[0]===q.at[0]);m.path=[];}
  const d=Math.hypot(m.x-pos.x,m.z-pos.z),sp=Math.hypot(vel.x,vel.z);m.g.visible=d<70;let speed=0;
  if(m.state==='hide'){
    if(d<4.2&&!ride&&(!crouch||sp>1.6)&&!m.path.length){let best=0,bd=-1;MIMI_AT.forEach((a,i)=>{const far=Math.hypot(a[1]-pos.x,a[2]-pos.z);if(i!==m.spot&&far>bd&&Math.hypot(a[1]-m.x,a[2]-m.z)<40){bd=far;best=i;}});
      mimiGoTo(best);q.at=MIMI_AT[best];q.text='找咪咪：她嚇跑了，躲到'+q.at[0]+'去了。這次蹲下（C）慢慢靠近！';tone(1200,.08,.12,'sawtooth');setTimeout(()=>tone(900,.12,.1,'sawtooth'),90);
      say('喵！咪咪被你嚇到，一溜煙跑掉了！她躲到'+q.at[0]+'。蹲下（按 C）慢慢走過去，她才不會怕。',true);stats.mimiScared=(stats.mimiScared||0)+1;}
    else if(d<1.7&&crouch&&!m.path.length){m.state='follow';q.got=true;q.text='帶咪咪回'+houses[q.from.home].no+' 號（'+q.from.o.name+'家）門口：她會跟著你走，慢慢走';tone(880,.12,.1,'sine');
      say('你蹲下來伸出手，咪咪聞了聞……「喵～」她蹭了蹭你的手，願意跟你走了！帶她回'+q.from.o.name+'家（'+houses[q.from.home].no+' 號）門口。');}
    if(m.path.length)speed=3.6;}
  else if(m.state==='follow'){m.repath-=dt;if(d>1.3){if(m.repath<=0){m.repath=.6;m.path=findPath(m.x,m.z,pos.x,pos.z)||[[pos.x,pos.z]];}speed=d>6?3.4:2.2;}else m.path=[];
    const H=houses[q.from.home],f=H.front;if(Math.hypot(m.x-(f.x+f.dx*.9),m.z-(f.z+f.dz*.9))<2.6){const n=q.from;quest=null;cash+=q.reward;stCash=cash;n.like=Math.min(5,n.like+2);n.mood=1;addRep(1);sfxCoin();stats.mimi=(stats.mimi||0)+1;
      react(n,'咪咪！你回來了！……謝謝你，真的謝謝你！',2.6,'wave');say('咪咪跑回家了！'+n.o.name+'抱著她好開心，給你 $'+q.reward+'。（名聲 +1）');m.g.visible=false;m.state='off';return;}}
  if(m.path.length&&speed>0){const p0=m.path[0],dx=p0[0]-m.x,dz=p0[1]-m.z,L=Math.hypot(dx,dz),st=speed*dt;if(L<=st){m.x=p0[0];m.z=p0[1];m.path.shift();}else{m.x+=dx/L*st;m.z+=dz/L*st;m.h+=angDiff(Math.atan2(-dz,dx),m.h)*(1-Math.exp(-dt*10));}m.ph+=dt*speed*7;}
  const moving=m.path.length&&speed>0;m.g.position.set(m.x,moving?0:-.06,m.z);m.g.rotation.y=m.h;m.legs.forEach((L,i)=>{L.rotation.z=moving?Math.sin(m.ph+(i%3?Math.PI:0))*.7:(i<2?-.2:1.1);});m.tail.rotation.y=Math.sin(t*(m.state==='follow'?6:1.5))*.5;}
function catGo(c,i,run){c.at=i;c.run=!!run;c.path=findPath(c.x,c.z,CAT_AT[i][0],CAT_AT[i][1])||[];c.mood=run?c.mood:'要去別的地方';}
// fed: she eats for a few seconds, then walks along behind you for about half a minute (unless the dog, a car, the rain or a doorway puts her off)
function catFed(c,d){if(!(c.eat>0)&&!(c.follow>0))return false;const dd=d?Math.hypot(d.x-c.x,d.z-c.z):99,pd=Math.hypot(pos.x-c.x,pos.z-c.z);
  if(c.eat>0){c.eat-=.5;c.path=[];c.run=false;c.purr=1;if(c.eat<=0){c.follow=30;c.mood='跟著你走 🐾';stats.catFollow=(stats.catFollow||0)+1;say('小橘吃完了，舔舔嘴巴，跟在你後面走。',true);}return true;}
  c.follow-=.5;if(dd<4.5||ride||onBus||rain>.4||pd>25||myRoom()||c.follow<=0){c.follow=0;c.path=[];c.stay=rnd(6,14);c.mood=dd<4.5?'被小黃嚇到了':'坐下來洗臉';return true;}
  if(!c.seenBy&&pd<6){const n=people.find(m=>!m.hidden&&!m.react&&!m.lie&&!m.riding&&!m.guard&&m.goal&&m.goal.id!=='hang'&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-c.x,m.pos.z-c.z)<4);   // a neighbour notices the street cat trotting along behind you (once each time)
    if(n){c.seenBy=n.o.name;n.like=Math.min(5,n.like+.2);n.mood=Math.min(1,n.mood+.08);stats.catSeen=(stats.catSeen||0)+1;react(n,n.o.kid?'哇！小橘跟著你走耶！牠好喜歡你！':'小橘居然跟著你？牠平常誰都不理的。',2.4,'wave');}}
  c.path=pd>1.7?(findPath(c.x,c.z,pos.x,pos.z)||[[pos.x,pos.z]]):[];return true;}
function updateCat(dt,t){const c=cat,d=pets[0];c.think-=dt;c.purr-=dt;
  if(c.think<=0&&catFed(c,d))c.think=.5;
  if(c.fishM.visible=c.eat>0)c.fishM.position.set(c.x+Math.cos(c.h)*.34,.02,c.z-Math.sin(c.h)*.34);
  if(c.think<=0){c.think=.5;const dd=d?Math.hypot(d.x-c.x,d.z-c.z):99,pd=Math.hypot(pos.x-c.x,pos.z-c.z);
    const H=homeOwned&&houses.find(h=>h.lot.forSale);                       // she trusts you and you have a home: at night she comes in and sleeps on your sofa
    if(H&&c.trust>=4&&dark>.75&&!c.homeNight&&rain<.9){const k=Object.keys(ACT).find(k=>ACT[k].type==='tv'&&ACT[k].house===H.id&&ACT[k].an);
      if(k){const A=ACT[k];c.homeNight=true;c.sofa=[A.an[0],A.an[1],A.an[2]];c.path=findPath(c.x,c.z,A.an[0],A.an[2])||[];c.run=false;c.mood='回你家睡覺';stats.catHome=(stats.catHome||0)+1;
        if(Math.hypot(pos.x-c.x,pos.z-c.z)<25||myRoom()&&myRoom().house===H)say(stats.catHome===1?'小橘慢慢走向你家……牠今天晚上想睡在你家的沙發上！':'小橘又來你家過夜了。',true);}}
    if(c.homeNight){if(dark<.35||(clock>=7&&clock<17)){c.homeNight=false;c.onSofa=false;c.mood='早安，出門曬太陽';catGo(c,0,false);}
      else if(!c.path.length){c.onSofa=true;c.mood='在你家沙發上睡覺 💤';}}
    else{
    const scared=dd<4.5||(pd<2.2&&c.trust<1&&!crouch&&(ride||Math.hypot(vel.x,vel.z)>2.6))||(ride&&pd<5&&Math.abs(ride.v)>3);
    if(scared&&!c.run){let best=c.at,bd=-1;CAT_AT.forEach((q,i)=>{const far=Math.min(d?Math.hypot(q[0]-d.x,q[1]-d.z):99,Math.hypot(q[0]-pos.x,q[1]-pos.z));if(i!==c.at&&far>bd&&Math.hypot(q[0]-c.x,q[1]-c.z)<45){bd=far;best=i;}});
      c.mood=dd<4.5?'被小黃嚇到，快跑！':'被嚇到，跑走了';catGo(c,best,true);}
    else if(!c.path.length&&c.purr<=0&&Math.random()<.06){                                  // someone walking by stops to say hello to her
      const n=people.find(m=>!m.hidden&&!m.react&&!m.lie&&m.phase==='go'&&m.mood>.45&&Math.hypot(m.pos.x-c.x,m.pos.z-c.z)<2.4);
      if(n){react(n,n.o.playful>.5?'小橘～來，摸摸！':'喔，是小橘啊。',2.2,null);n.mood=Math.min(1,n.mood+.04);n.need.calm=Math.min(1,n.need.calm+.05);c.purr=2.2;}}
    else if(!c.path.length){c.run=false;if(c.mood.includes('跑')||c.mood==='要去別的地方')c.mood=CAT_AT[c.at][2];c.stay-=.5;
      if(rain>.4&&!CAT_AT[c.at][2].includes('公車亭')){catGo(c,Math.hypot(c.x+21,c.z-4.9)<Math.hypot(c.x-14.3,c.z-14.1)?1:2,true);c.mood='下雨了，去躲雨';}
      else if(c.stay<=0&&rain<.4&&c.purr<=0){c.stay=rnd(14,40);let i=Math.floor(Math.random()*CAT_AT.length);if(i===c.at)i=(i+1)%CAT_AT.length;if(dark>.8)i=5;catGo(c,i,false);}}}}
  const sp=c.follow>0?(Math.hypot(pos.x-c.x,pos.z-c.z)>5?3.8:2.3):c.run?4.2:1.1;let moving=false;if(c.follow>0&&Math.hypot(pos.x-c.x,pos.z-c.z)<1.4)c.path.length=0;
  if(c.path.length){const q=c.path[0],dx=q[0]-c.x,dz=q[1]-c.z,L=Math.hypot(dx,dz),st=sp*dt;const S=WORLD.street,cross=z=>z>S.z0&&z<S.z1;
    if(!c.run&&!cross(c.z)&&cross(q[1])&&cars.some(k=>k.on&&k.dir&&k.v>1&&(c.x-k.x)*k.dir>-2&&(c.x-k.x)*k.dir<k.v*3+4)){c.mood='等車子過';}
    else{if(L<=st){c.x=q[0];c.z=q[1];c.path.shift();}else{c.x+=dx/L*st;c.z+=dz/L*st;c.h+=angDiff(Math.atan2(-dz,dx),c.h)*(1-Math.exp(-dt*10));}moving=true;c.ph+=dt*sp*7;}}
  const sit=moving?0:1;c.g.position.set(c.x,-.07*sit+(c.onSofa&&!moving?c.sofa[1]-.05:0),c.z);c.g.rotation.y=c.h;c.g.rotation.z=c.eat>0?-.16+Math.sin(t*9)*.05:0;   // head down, nibbling
  c.legs.forEach((L,i)=>{L.rotation.z=moving?Math.sin(c.ph+(i%3?Math.PI:0))*.7:(i<2?-.2:1.1);});c.tail.rotation.y=Math.sin(t*(c.purr>0?9:1.6))*.5;c.tail.rotation.z=c.purr>0?-.5:0;
  const pd=Math.hypot(c.x-pos.x,c.z-pos.z);c.g.visible=pd<60;
  pv3.set(c.x,.75,c.z).project(camera);const show=pd<12&&pv3.z<1&&Math.abs(pv3.x)<1.1&&Math.abs(pv3.y)<1.1&&!myRoom();c.tag.hidden=!show;
  if(show){c.tag.style.left=((pv3.x+1)/2*canvas.clientWidth)+'px';c.tag.style.top=((1-pv3.y)/2*canvas.clientHeight)+'px';const s=c.name+' · '+(c.purr>0?'呼嚕呼嚕 ♥':(dark>.6?c.mood.replace('曬太陽','看月亮'):c.mood).replace(seasonIdx===3?'下雨了，去躲雨':'\u0000','下雪了，去躲雪'));if(c.tag.textContent!==s)c.tag.textContent=s;}}
// --- the two people who run the night-market stalls: they are only there while it is open ---
const vendors=[['玉米伯',1.72,0xc9966e,0x555555,0xd9623f,0x3a3a3a,0x202020,false,25.2,'烤玉米！熱的喔！'],['奶茶姐',1.6,0xe8b996,0x2a1a16,0x2f9fb0,0x27304a,0x202024,true,29.4,'珍珠奶茶，半糖少冰？']].map(v=>{
  const n=makePerson(person(v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7],null,null,.8,.5,{}));n.root.position.set(v[8],n.stand,-9.05);n.root.visible=false;n.tag.hidden=true;n.line=v[9];n.vx=v[8];
  n.J.al.rotation.x=-1.0;n.J.el.rotation.x=-.9;n.J.ar.rotation.x=-1.0;n.J.er.rotation.x=-.9;return n;});
function updateVendors(t){for(const n of vendors){const near=Math.hypot(n.vx-pos.x,-9.05-pos.z)<50;n.root.visible=marketOn&&near;if(!n.root.visible){n.tag.hidden=true;continue;}
    n.J.spine.rotation.z=Math.sin(t*1.3+n.vx)*.04;n.J.neck.rotation.y=Math.sin(t*.6+n.vx)*.5;n.J.ar.rotation.x=-1.0+Math.sin(t*3+n.vx)*.25;
    pv3.set(n.vx,2,-9.05).project(camera);const show=Math.hypot(n.vx-pos.x,-9.05-pos.z)<9&&pv3.z<1&&Math.abs(pv3.x)<1.1&&Math.abs(pv3.y)<1.1;n.tag.hidden=!show;
    if(show){n.tag.style.left=((pv3.x+1)/2*canvas.clientWidth)+'px';n.tag.style.top=((1-pv3.y)/2*canvas.clientHeight)+'px';const s=n.o.name+' · '+n.line;if(n.tag.textContent!==s)n.tag.textContent=s;}}}
// --- the busker: Saturday and Sunday afternoons he plays guitar in the park. People walking by stop to listen; you can tip him ---
const busker=(function(){const n=makePerson(person('吉他手阿樂',1.76,0xd2a27c,0x3a2a1a,0x7a4fd0,0x2a2a30,0x101010,false,null,null,.8,.9,{}));const X=21.2,Z=18.4;
  n.root.position.set(X,n.stand,Z);n.root.rotation.y=Math.PI;n.root.visible=false;n.tag.hidden=true;n.bx=X;n.bz=Z;n.note=0;n.tips=0;n.beat=0;
  const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.09,14),new THREE.MeshStandardMaterial({color:0xc98a4a,roughness:.5}));body.rotation.x=Math.PI/2;g.add(body);
  const neck=new THREE.Mesh(new THREE.BoxGeometry(.6,.05,.04),new THREE.MeshStandardMaterial({color:0x4a2f1a,roughness:.6}));neck.position.x=.45;g.add(neck);g.position.set(.02,.18,.2);g.rotation.z=.35;n.J.spine.add(g);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.8,1.8,.8),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=0;n.root.add(hit);
  hit.userData={tip:'點一下：給街頭藝人 $5',act:()=>{if(!buskOn)return;if(Math.hypot(X-pos.x,Z-pos.z)>4){say('走近一點再打賞。');return;}if(cash<5){say('你身上不到 $5。'+cashOnlyHint(5));return;}
    cash-=5;n.tips++;sfxCoin();addRep(n.tips===1||n.tips%4===0?1:0);n.thanks=3;say(n.tips===1?'你放了 $5 在吉他盒裡。阿樂對你點點頭，彈得更起勁了。附近的人也看到了。':'你又給了 $5。阿樂：「謝謝！這首送給你。」');}};interact.push(hit);return n;})();
let buskOn=false,buskForce=false,buskTold=false;const BUSK_TUNE=[392,494,587,494,440,523,659,523,392,494,587,784,659,587,494,440];
function updateBusker(dt,t){const n=busker,d=day%7;buskOn=buskForce||((d===6||d===0)&&clock>=14&&clock<17.5&&rain<.3);n.root.visible=buskOn&&Math.hypot(n.bx-pos.x,n.bz-pos.z)<70;if(!buskOn){n.tag.hidden=true;buskTold=false;return;}
  if(!buskTold&&Math.hypot(n.bx-pos.x,n.bz-pos.z)<45){buskTold=true;say('公園裡有人在彈吉他。是街頭藝人阿樂，週末下午都會來。可以走過去聽，點他可以打賞 $5。');}
  n.thanks=(n.thanks||0)-dt;n.beat-=dt;if(n.beat<=0){n.beat=n.thanks>0?.24:.34;const f=BUSK_TUNE[n.note++%BUSK_TUNE.length],v=.1*hear(n.bx,n.bz,26);tone(f,.3,v,'triangle');if(n.note%4===1)tone(f/2,.5,v*.8,'sine');}
  n.J.ar.rotation.x=-1.05+Math.sin(t*11)*.22;n.J.er.rotation.x=-1.3;n.J.al.rotation.x=-.9;n.J.el.rotation.x=-1.5;n.J.spine.rotation.z=Math.sin(t*1.7)*.05;n.J.neck.rotation.x=Math.sin(t*3.4)*.08;
  if(Math.random()<dt*.35){const m=people.find(q=>!q.hidden&&!q.react&&!q.lie&&q.phase==='go'&&q.mood>.3&&Math.hypot(q.pos.x-n.bx,q.pos.z-n.bz)<7&&!(q.heardAt&&q.heardAt>t-40));
    if(m){m.heardAt=t;react(m,m.o.playful>.5?'這首我喜歡！':'彈得真好聽。',3.2,null);m.mood=Math.min(1,m.mood+.06);m.need.fun=Math.min(1,m.need.fun+.08);m.need.calm=Math.min(1,m.need.calm+.05);}}
  pv3.set(n.bx,2,n.bz).project(camera);const show=n.root.visible&&Math.hypot(n.bx-pos.x,n.bz-pos.z)<12&&pv3.z<1&&Math.abs(pv3.x)<1.1&&Math.abs(pv3.y)<1.1;n.tag.hidden=!show;
  if(show){n.tag.style.left=((pv3.x+1)/2*canvas.clientWidth)+'px';n.tag.style.top=((1-pv3.y)/2*canvas.clientHeight)+'px';const s=n.o.name+' · '+(n.thanks>0?'謝謝！♪♪':'♪ 彈吉他');if(n.tag.textContent!==s)n.tag.textContent=s;}}
// --- far-off traffic that has nothing to do with the street: now and then an airliner crosses high overhead, and a sailing boat works its way along the horizon ---
const farFx=(function(){const wh=new THREE.MeshBasicMaterial({color:0xf2f4f6}),dk=new THREE.MeshBasicMaterial({color:0x39424e}),lamp=new THREE.MeshBasicMaterial({color:0xff3a2a}),sail=new THREE.MeshBasicMaterial({color:0xfaf6ea,side:THREE.DoubleSide}),hull=new THREE.MeshBasicMaterial({color:0x8a3b2a});
  const plane=new THREE.Group();{const M2=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);plane.add(q);return q;};const f=M2(new THREE.CylinderGeometry(1.5,1.5,26,10),wh,0,0,0);f.rotation.z=Math.PI/2;const nose=M2(new THREE.SphereGeometry(1.5,10,8),wh,13,0,0);nose.scale.x=2;
    const w=M2(new THREE.BoxGeometry(6,.35,30),wh,-1,-.4,0);M2(new THREE.BoxGeometry(3,.25,10),wh,-12,.3,0);const fin=M2(new THREE.BoxGeometry(4,4.2,.3),dk,-12,2.2,0);fin.rotation.z=-.35;[-6,6].forEach(z=>{const e=M2(new THREE.CylinderGeometry(.8,.8,3.4,8),dk,.5,-1.2,z);e.rotation.z=Math.PI/2;});
    plane.userData.lamp=M2(new THREE.SphereGeometry(.7,6,5),lamp,0,-1.7,0);}plane.visible=false;scene.add(plane);
  const boat=new THREE.Group();{const h=new THREE.Mesh(new THREE.BoxGeometry(7,1.1,2.2),hull);h.position.y=.4;boat.add(h);const mast=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,9,6),dk);mast.position.y=5;boat.add(mast);
    const sh=new THREE.Shape();sh.moveTo(.2,1.2);sh.lineTo(.2,9.2);sh.lineTo(4.4,1.2);sh.closePath();boat.add(new THREE.Mesh(new THREE.ShapeGeometry(sh),sail));const sh2=new THREE.Shape();sh2.moveTo(-.2,1.4);sh2.lineTo(-.2,7.6);sh2.lineTo(-3,1.4);sh2.closePath();boat.add(new THREE.Mesh(new THREE.ShapeGeometry(sh2),sail));}scene.add(boat);
  const tint=[[wh,0xf2f4f6],[dk,0x39424e],[sail,0xfaf6ea],[hull,0x8a3b2a]];
  return{tint,plane,boat,pt:rnd(20,70),pd:1,pz:0,bx:rnd(-150,150),bd:Math.random()<.5?1:-1,bz:-128};})();farFx.boat.scale.setScalar(1.35);
function updateFar(dt,t){const F=farFx,P=F.plane;
  {const k=1-.9*Math.min(1,Math.max(0,dark));if(F.k!==k){F.k=k;for(const q of F.tint)q[0].color.setHex(q[1]).multiplyScalar(k);}}                 // they are not lit by the sun, so dim them by hand as night falls
  if(!P.visible){F.pt-=dt;if(F.pt<=0&&!fogOn&&!storm){F.pd=Math.random()<.5?1:-1;F.pz=rnd(-190,120);P.position.set(-F.pd*520,rnd(120,160),F.pz);P.rotation.y=F.pd>0?0:Math.PI;P.visible=true;}}
  else{P.position.x+=F.pd*46*dt;P.userData.lamp.visible=dark>.4&&Math.floor(t*1.6)%2===0;if(Math.abs(P.position.x)>540){P.visible=false;F.pt=rnd(90,240);}}
  const B=F.boat;F.bx+=F.bd*1.3*dt;if(Math.abs(F.bx)>260){F.bd=-F.bd;F.bz=rnd(-150,-118);}B.position.set(F.bx,Math.sin(t*.9)*.12-.1,F.bz);B.rotation.set(Math.sin(t*.7)*.04,F.bd>0?0:Math.PI,Math.sin(t*.9+1)*.05);B.visible=!fogOn;}
// --- seagulls: a few of them wheel over the beach by day; a loud bang (thunder, fireworks) sends them off for a while ---
const gulls=[];let gullAway=0,gullCry=6;
{const wm=new THREE.MeshBasicMaterial({color:0xf2f2ee,side:THREE.DoubleSide}),wg=new THREE.PlaneGeometry(.55,.16);wg.translate(.275,0,0);
  for(let i=0;i<7;i++){const g=new THREE.Group(),L=new THREE.Mesh(wg,wm),R=new THREE.Mesh(wg,wm);L.rotation.x=R.rotation.x=-Math.PI/2;R.scale.x=-1;const lp=new THREE.Group(),rp=new THREE.Group();lp.add(L);rp.add(R);g.add(lp,rp);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.1,.07,.3),wm);g.add(b);scene.add(g);
    gulls.push({g,lp,rp,cx:rnd(-25,30),cz:WORLD.shore-rnd(2,18),r:rnd(5,11),y:rnd(7,13),a:rnd(0,6.28),w:rnd(.25,.45)*(i%2?1:-1),ph:rnd(0,6)});}}
// --- butterflies: on dry days they flutter over the park lawn, and gather at the flower beds once you have planted them ---
const flies=(function(){const cols=[0xffd24a,0xff8fb1,0xffffff,0x8fd0ff,0xffa64a,0xc9a3ff],out=[];
  for(let i=0;i<8;i++){const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:cols[i%6],side:THREE.DoubleSide}),wg=new THREE.PlaneGeometry(.09,.11);wg.translate(.045,0,0);
    const a=new THREE.Mesh(wg,mat),b=new THREE.Mesh(wg,mat);a.rotation.x=b.rotation.x=-Math.PI/2;const pa=new THREE.Group(),pb=new THREE.Group();pa.add(a);pb.add(b);pb.scale.x=-1;g.add(pa,pb);g.visible=false;scene.add(g);
    out.push({g,pa,pb,hx:17+((i*37)%90)/10,hz:16.5+((i*53)%70)/10,ph:i*1.7,x:20,z:19,y:1});}return out;})();
function updateFlies(dt,t){const show=seasonIdx<2&&dark<.45&&rain<.1&&windS<7&&Math.hypot(pos.x-21,pos.z-20)<45;
  flies.forEach((f,i)=>{f.g.visible=show;if(!show)return;const bed=stats.done.garden&&i<6?GARDEN[i%3]:null,hx=bed?bed[0]:f.hx,hz=bed?bed[1]:f.hz,rad=bed?.7:1.8;
    const tx=hx+Math.sin(t*.5+f.ph)*rad+Math.sin(t*1.7+f.ph*2)*.3,tz=hz+Math.cos(t*.4+f.ph*1.3)*rad+Math.cos(t*1.3+f.ph)*.3,ty=(bed?.5:.9)+Math.sin(t*2.1+f.ph)*.25+Math.sin(t*5+f.ph)*.06;
    const dx=tx-f.x,dz=tz-f.z;f.x+=dx*Math.min(1,dt*2);f.z+=dz*Math.min(1,dt*2);f.y+=(ty-f.y)*Math.min(1,dt*3);f.g.position.set(f.x,f.y,f.z);if(Math.hypot(dx,dz)>.01)f.g.rotation.y=Math.atan2(dx,dz);
    const w=Math.sin(t*22+f.ph)*.95;f.pa.rotation.z=w;f.pb.rotation.z=-w;});}
function updateGulls(dt,t){
  gullAway=Math.max(0,gullAway-dt);const show=dark<.6&&rain<.4&&gullAway<=0;
  for(const q of gulls){q.g.visible=show&&Math.hypot(q.cx-pos.x,q.cz-pos.z)<120;if(!q.g.visible)continue;
    q.a+=q.w*dt;const x=q.cx+Math.cos(q.a)*q.r,z=q.cz+Math.sin(q.a)*q.r;q.g.position.set(x,q.y+Math.sin(t*.5+q.ph)*.8,z);q.g.rotation.y=-q.a-(q.w>0?Math.PI:0);
    const f=Math.sin(t*5+q.ph)*.55;q.lp.rotation.z=f;q.rp.rotation.z=-f;}
  if(show){gullCry-=dt;if(gullCry<=0){gullCry=rnd(7,18);const q=gulls[Math.floor(Math.random()*gulls.length)],v=.12*hear(q.g.position.x,q.g.position.z,45);tone(1500,.16,v,'sawtooth',.7);setTimeout(()=>tone(1350,.22,v,'sawtooth',.75),190);}}}
function scareGulls(){if(gullAway<=0&&dark<.6)say('海鷗被嚇到，全部飛走了。過一會兒才會回來。',true);gullAway=40;pigeonScare('bang');}
// --- pigeons: a small flock pecks about on the ground by day. Anything quick or loud close by (you running, a car, the dog, a horn, thunder) sends them up; they wheel round and come down at their other place.
// Someone small, slow and quiet does not frighten them: crouch and keep still and they waddle over to your feet.
const PIG={spots:[[28,18.6],[22,4.6]],stand:[[28,20.4],[23.7,5]],at:0,state:'ground',t:0,dur:7,from:null,to:null,near:0,sayAt:-99,coo:4,why:'',feed:null,fedDay:-1};
let crumbs=0;   // handfuls of breadcrumbs in your pocket (five to a bag at the shop)
const crumbDots=(function(){const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0xf0dca8}),bg=new THREE.BoxGeometry(.03,.02,.03);for(let i=0;i<10;i++){const b=new THREE.Mesh(bg,m);b.position.set(Math.cos(i*2.4)*(.12+i*.035),.012,Math.sin(i*2.4)*(.12+i*.035));g.add(b);}g.visible=false;scene.add(g);return g;})();
const pigeons=(function(){const out=[],body=new THREE.SphereGeometry(.085,7,5),head=new THREE.SphereGeometry(.045,6,5),wg=new THREE.PlaneGeometry(.24,.11);wg.translate(.12,0,0);
  const cols=[0x8d939c,0x7c8590,0x9aa0a8,0x6f7781,0xb9bdc2,0x858c96,0x74707a],hm=new THREE.MeshLambertMaterial({color:0x4f6f6a}),bk=new THREE.MeshLambertMaterial({color:0xd9a441});
  for(let i=0;i<7;i++){const g=new THREE.Group(),bm=new THREE.MeshLambertMaterial({color:cols[i]}),wm=new THREE.MeshLambertMaterial({color:cols[i],side:THREE.DoubleSide});
    const b=new THREE.Mesh(body,bm);b.scale.set(.9,.8,1.5);b.position.y=.11;const tail=new THREE.Mesh(new THREE.BoxGeometry(.07,.015,.09),bm);tail.position.set(0,.12,-.15);
    const neck=new THREE.Group();neck.position.set(0,.15,.09);const h=new THREE.Mesh(head,hm);h.position.set(0,.06,.02);const beak=new THREE.Mesh(new THREE.BoxGeometry(.015,.012,.04),bk);beak.position.set(0,.055,.07);neck.add(h,beak);
    const lp=new THREE.Group(),rp=new THREE.Group(),L=new THREE.Mesh(wg,wm),R=new THREE.Mesh(wg,wm);L.rotation.x=R.rotation.x=-Math.PI/2;R.scale.x=-1;lp.add(L);rp.add(R);lp.position.set(.05,.15,0);rp.position.set(-.05,.15,0);lp.visible=rp.visible=false;
    g.add(b,tail,neck,lp,rp);g.visible=false;scene.add(g);const a=i*.9,r=.4+(i%3)*.45;
    out.push({g,neck,lp,rp,x:PIG.spots[0][0]+Math.cos(a)*r,z:PIG.spots[0][1]+Math.sin(a)*r,y:0,tx:0,tz:0,wait:i*.4,h:a,ph:i*1.3,ox:Math.cos(a)*r,oz:Math.sin(a)*r,sx:0,sz:0});}
  for(const q of out){q.tx=q.x;q.tz=q.z;}return out;})();
function pigeonScare(why){if(PIG.state!=='ground'||!pigeons[0].g.visible)return false;const c=PIG.spots[PIG.at],o=PIG.spots[1-PIG.at],now=performance.now()/1000;
  PIG.state='fly';PIG.t=0;PIG.from=c;PIG.to=o;PIG.near=0;PIG.why=why;PIG.feed=null;crumbDots.visible=false;stats.pigeonScare=(stats.pigeonScare||0)+1;for(const q of pigeons){q.sx=q.x;q.sz=q.z;}
  const v=.3*hear(c[0],c[1],30);noise(.5,900,1.2,v);setTimeout(()=>noise(.4,1200,1.5,v*.7),140);
  if(Math.hypot(c[0]-pos.x,c[1]-pos.z)<22&&now-PIG.sayAt>20){PIG.sayAt=now;say(why==='you'?'🕊 鴿子被你嚇得全部飛起來了！蹲下來（'+KEY.crouch+'）慢慢靠近，牠們就不怕。':why==='car'?'🕊 車子一靠近，鴿子全部飛走了，換個地方再下來。':why==='dog'?'🕊 小黃一衝過去，鴿子全部飛起來了！':why==='cat'?'🕊 小橘偷偷靠近，鴿子嚇得飛走了。':why==='honk'?'🕊 喇叭一響，鴿子全部嚇飛了。':why==='kid'&&PIG.who?'🕊 '+PIG.who.o.name+'衝進鴿群，鴿子全部飛起來了！':'🕊 鴿子被嚇到，全部飛起來了。',true);}
  return true;}
function pigeonNoise(x,z,rad){const c=PIG.spots[PIG.at];if(Math.hypot(c[0]-x,c[1]-z)<rad)pigeonScare('honk');}
function pigeonNear(){const c=PIG.spots[PIG.at];return PIG.state==='ground'&&pigeons[0].g.visible&&Math.hypot(c[0]-pos.x,c[1]-pos.z)<7;}
function pigeonFeedAt(fx,fz,t){PIG.feed={x:fx,z:fz,t};crumbDots.position.set(fx,0,fz);crumbDots.visible=true;for(const b of crumbDots.children)b.visible=true;for(const q of pigeons)q.wait=Math.min(q.wait,rnd(0,.8));}
ACT.chaseBirds={type:'chaseBirds',ap:[28,18.6],yaw:0,pose:'idle',label:'追鴿子',owner:-2701,room:null,house:null};   // a child charging into the flock to see them all go up
ACT.feedBirds={type:'feedBirds',ap:[28,20.4],yaw:Math.PI,pose:'idle',label:'在餵鴿子 🕊',owner:-2700,room:null,house:null};   // one neighbour at a time stands by the flock scattering crumbs
// sharing your crumbs with a child: they walk over (no running!) and feed the pigeons themselves, and do not charge at the flock that day
ACT.kidFeed={type:'kidFeed',ap:[26.4,19.4],yaw:0,pose:'idle',label:'在餵鴿子 🕊',owner:-2702,room:null,house:null};ACT.kidFeed2={type:'kidFeed',ap:[29.6,19.4],yaw:0,pose:'idle',label:'在餵鴿子 🕊',owner:-2703,room:null,house:null};   // room for two children, one each side
function kidFeedSpot(n){const c=PIG.spots[PIG.at],S=PIG.stand[PIG.at],a0=Math.atan2(S[1]-c[1],S[0]-c[0]);let best=null,bd=1e9;   // a place beside the flock, on the child's own side, away from where a grown-up stands to feed
  for(const da of[1.25,-1.25,2.4,-2.4]){const x=c[0]+Math.cos(a0+da)*1.9,z=c[1]+Math.sin(a0+da)*1.9;if(blocked(x,z)||roomAt(x,z)||people.some(m=>m!==n&&m.goal&&m.goal.id==='kidFeed'&&ACT[m.want]&&Math.hypot(ACT[m.want].ap[0]-x,ACT[m.want].ap[1]-z)<1.2))continue;const d=Math.hypot(x-n.pos.x,z-n.pos.z);if(d<bd){bd=d;best=[x,z];}}return best;}
function kidCrumbOk(n){if(!n.o.kid||crumbs<=0||ride||onBus||n.kidFeedDay===day||n.sick||n.hidden||n.lie||kidGame||seek||hide||PIG.state!=='ground'||!pigeons[0].g.visible||!n.goal||UMB_BUSY.includes(n.goal.id)||roomAt(n.pos.x,n.pos.z))return false;
  const c=PIG.spots[PIG.at];return Math.hypot(c[0]-n.pos.x,c[1]-n.pos.z)<40&&!!freeAct(n,'kidFeed');}
function kidCrumbGive(n){if(!kidCrumbOk(n))return false;const sp=kidFeedSpot(n);if(!sp){showTalk(n,'鴿子旁邊現在沒有地方站，等一下再去。');return false;}
  const c=PIG.spots[PIG.at];crumbs--;n.kidFeedDay=day;n.chaseDay=day;n.like=Math.min(5,n.like+.3);n.mood=Math.min(1,n.mood+.15);stats.kidCrumb=(stats.kidCrumb||0)+1;
  if(!n.resume&&n.goal.id!=='chaseBirds')n.resume=n.goal;setGoal(n,'kidFeed');{const A=ACT[n.want];A.ap=sp;A.yaw=Math.atan2(c[0]-sp[0],c[1]-sp[1]);}
  showTalk(n,'哇，謝謝！我要去餵鴿子！……我知道，要慢慢走，不能跑。');saveGame();return true;}
function crumbThrow(){if(ride||onBus||seat)return false;if(crumbs<=0){say('你身上沒有麵包屑。商店有賣（一袋 5 把，$8）。');return false;}if(!pigeonNear()){say('這附近沒有鴿子。白天到公園東邊的草地，或馬路對面的空地找找看。');return false;}
  if(PIG.feed){say('地上的麵包屑還沒吃完，等一下再撒。',true);return false;}
  const fx=pos.x-Math.sin(yaw)*1.5,fz=pos.z-Math.cos(yaw)*1.5;crumbs--;PIG.fedDay=day;pigeonFeedAt(fx,fz,12);stats.pigeonFed=(stats.pigeonFed||0)+1;
  say('🍞 你撒了一把麵包屑（還剩 '+crumbs+' 把）。鴿子咕咕咕地跑過來搶著吃！');saveGame();return true;}
function updatePigeons(dt,t){const c=PIG.spots[PIG.at],dP=Math.hypot(c[0]-pos.x,c[1]-pos.z),show=dark<.6&&rain<.4&&dP<90;
  if(!show){if(pigeons[0].g.visible)for(const q of pigeons)q.g.visible=false;if(PIG.state==='fly'){PIG.state='ground';PIG.at=1-PIG.at;const n=PIG.spots[PIG.at];for(const q of pigeons){q.x=q.tx=n[0]+q.ox;q.z=q.tz=n[1]+q.oz;q.y=0;}}return;}
  if(PIG.state==='fly'){PIG.t+=dt;const s0=Math.min(1,PIG.t/PIG.dur),s=s0*s0*(3-2*s0),F=PIG.from,T=PIG.to,dx=T[0]-F[0],dz=T[1]-F[1],L=Math.hypot(dx,dz)||1,px=-dz/L,pz=dx/L;
    for(let i=0;i<pigeons.length;i++){const q=pigeons[i],k=Math.sin(Math.PI*s),sw=Math.sin(2*Math.PI*s+q.ph*.3)*(3+i*.35)*k;
      const nx=q.sx+(T[0]+q.ox-q.sx)*s+px*sw,nz=q.sz+(T[1]+q.oz-q.sz)*s+pz*sw,ny=k*(5.5+(i%4)*.7)+Math.min(1,PIG.t*2)*.25*(1-s0);
      if(Math.hypot(nx-q.x,nz-q.z)>.002)q.h=Math.atan2(nx-q.x,nz-q.z);q.x=nx;q.z=nz;q.y=ny;q.g.visible=true;q.g.position.set(nx,ny,nz);q.g.rotation.y=q.h;q.neck.rotation.x=0;q.lp.visible=q.rp.visible=true;const f=Math.sin(t*19+q.ph)*.9;q.lp.rotation.z=f;q.rp.rotation.z=-f;}
    if(s0>=1){PIG.state='ground';PIG.at=1-PIG.at;for(const q of pigeons){q.y=0;q.tx=q.x;q.tz=q.z;q.wait=rnd(.3,2);q.lp.visible=q.rp.visible=false;}}
    return;}
  // on the ground: what would send them up?
  const sp=Math.hypot(vel.x,vel.z),d0=pets[0];let why='';
  if(ride){if(dP<7&&Math.abs(ride.v)>2)why='car';}else if(!onBus&&(dP<1.1&&sp>.6||dP<(PIG.fedDay===day?2.2:3.4)&&sp>2.4&&!crouch||dP<2.2&&jumpY>.05))why='you';
  if(!why&&d0&&Math.hypot(d0.x-c[0],d0.z-c[1])<2.6)why='dog';
  if(!why&&typeof cat==='object'&&cat&&Math.hypot(cat.x-c[0],cat.z-c[1])<2.2)why='cat';
  if(!why)for(const n of people){if(n.hidden||n.lie||((n.birdDay===day||n.kidFeedDay===day)&&Math.hypot(n.vx||0,n.vz||0)<1.6))continue;const d=Math.hypot(n.pos.x-c[0],n.pos.z-c[1]);if(d<.9||(d<2.4&&Math.hypot(n.vx||0,n.vz||0)>2.6)){why=n.goal&&n.goal.id==='chaseBirds'?'kid':'npc';PIG.who=n;break;}}
  if(why&&pigeonScare(why))return;
  // curious: you are crouched and still close by
  const curious=crouch&&!ride&&sp<.3&&dP<4.2;PIG.near=curious?PIG.near+dt:0;
  if(curious&&PIG.near>5&&!PIG.friend&&pigeons.filter(q=>Math.hypot(q.x-pos.x,q.z-pos.z)<1.1).length>=3){PIG.friend=true;stats.pigeonFriend=(stats.pigeonFriend||0)+1;say('🕊 你蹲著不動，鴿子一隻一隻走到你腳邊，咕咕咕地啄來啄去。');}
  if(!curious)PIG.friend=false;
  const F=PIG.feed;if(F){F.t-=dt;const left=Math.ceil(F.t/12*10);crumbDots.children.forEach((b,i)=>{b.visible=i<left;});if(F.t<=0){PIG.feed=null;crumbDots.visible=false;if(dP<20)say('🕊 鴿子把麵包屑吃光了，滿足地咕咕叫。',true);}}
  for(let i=0;i<pigeons.length;i++){const q=pigeons[i];q.g.visible=true;q.wait-=dt;const dx=q.tx-q.x,dz=q.tz-q.z,d=Math.hypot(dx,dz);
    if(d>.04){const st=Math.min(d,(F?.9:curious?.5:.35)*dt);q.x+=dx/d*st;q.z+=dz/d*st;q.h=Math.atan2(dx,dz);q.neck.rotation.x=Math.sin(t*14+q.ph)*.18;q.wait=Math.max(q.wait,rnd(.8,3));}   // walking: the head bobs
    else{q.neck.rotation.x=Math.max(0,Math.sin(t*6+q.ph))*1.1;                                       // pecking at the ground
      if(q.wait<=0){const cur=curious&&PIG.near>1.5,a=rnd(0,6.28),r=F?rnd(.08,.5):cur?rnd(.45,.95):rnd(.2,1.4),bx=F?F.x:cur?pos.x:c[0],bz=F?F.z:cur?pos.z:c[1];q.tx=bx+Math.cos(a)*r;q.tz=bz+Math.sin(a)*r;q.wait=F?rnd(.6,1.6):rnd(.8,3);}}
    q.g.position.set(q.x,0,q.z);q.g.rotation.y=q.h;}
  PIG.coo-=dt;if(PIG.coo<=0){PIG.coo=rnd(5,12);const v=.08*hear(c[0],c[1],14);tone(300,.18,v,'sine',1.25);setTimeout(()=>tone(280,.26,v,'sine',.85),200);}}

const pv3=new THREE.Vector3();
function updatePets(dt,t){
  for(const d of pets){
    const night=dark>.8,S=WORLD.street;d.think-=dt;if(d.carNo>0)d.carNo-=dt;
    {if(d.barkT>0)d.barkT-=dt;if(d.yawnT>0)d.yawnT-=dt;const Y=d.yawnT>0?Math.min(1,Math.sin(Math.PI*(1-d.yawnT/2))*1.4):0,B=d.barkT>0?Math.abs(Math.sin(d.barkT*18)):0,   // how far his mouth is open
      C=spill&&spill.dog&&spill.dog.d===d&&spill.dog.ph==='bring'?1:0,w=Math.max(Y*.75,B*.4,C*.3,d.win?.22:0);d.jaw.rotation.z+=(-w-d.jaw.rotation.z)*Math.min(1,dt*18);d.mouth=w;}
    const ow=d.owner;                                                         // after a fright in your car he trots home; the owner comforts him, then has a word with you
    if(ow&&!ow.hidden&&!ow.lie&&!ow.react&&!ow.riding&&!roomAt(ow.pos.x,ow.pos.z)){
      if(d.scareHome&&!d.inCar&&Math.hypot(ow.pos.x-d.x,ow.pos.z-d.z)<4.5){d.scareHome=false;ow.dogScareDay=day;stats.dogScareComfort=(stats.dogScareComfort||0)+1;react(ow,d.name+'，你怎麼一直發抖？乖、乖，沒事了……（輕輕摸摸頭）',2.8);}
      else if(ow.dogScareDay===day&&ow.dogScareTold!==day&&!ride&&Math.hypot(ow.pos.x-pos.x,ow.pos.z-pos.z)<5){ow.dogScareTold=day;ow.like=Math.max(-5,ow.like-.15);stats.dogScareTold=(stats.dogScareTold||0)+1;dogSorry={n:ow,d,until:performance.now()/1000+60};react(ow,d.name+'剛剛自己跑回來，一直在發抖。是坐你的車被撞到嚇到了嗎？下次載牠要開慢一點喔。',3.4);}}d.rest-=dt;d.happy-=dt;if(d.spin>0)d.spin=Math.max(0,d.spin-dt*1.1);
    if(d.carry){const b=d.carry;b.p.set(d.x+Math.cos(d.h)*.45,.5,d.z-Math.sin(d.h)*.45);b.v.set(0,0,0);b.mesh.position.copy(b.p);
      if(Math.hypot(pos.x-d.x,pos.z-d.z)<1.7||ride||b===held){b.held=b===held;b.kickBy=d.name;d.carry=null;d.happy=2;d.rest=3;bark(d);say('小黃把'+b.name+'撿回來給你了！');}}
    if(d.inCar){const r=d.inCar;                                             // riding in your car's front passenger seat
      if(d.wantOut&&(d.outT-=dt)<=0&&ride===r&&Math.abs(r.v)<.5){d.inCar=null;d.win=false;d.head.position.x=.36;d.head.rotation.x=0;d.wantOut=false;d.scare=0;const sh=Math.sin(r.h),ch=Math.cos(r.h);d.x=r.x+sh*1.5;d.z=r.z+ch*1.5;d.path=[];d.heel=0;d.called=0;d.carNo=120;d.scareHome=true;d.happy=0;d.think=0;d.rest=2;stats.dogCarOut=(stats.dogCarOut||0)+1;
        say('🐕 車一停，'+d.name+'就從窗戶跳下去，自己慢慢走開了。牠今天被嚇到了，等一下才會願意再坐車。');}
      else if(ride!==r){d.inCar=null;d.win=false;d.head.position.x=.36;d.head.rotation.x=0;d.wantOut=false;d.scare=0;const sh=Math.sin(r.h),ch=Math.cos(r.h);d.x=r.x+sh*1.5;d.z=r.z+ch*1.5;d.path=[];d.heel=60;d.happy=2;d.think=0;bark(d);say('🐕 '+d.name+'從車上跳下來，繼續跟著你。',true);}
      else{const sh=Math.sin(r.h),ch=Math.cos(r.h);d.x=r.x-.37*ch+.36*sh;d.z=r.z+.37*sh+.36*ch;d.h=r.h;d.path=[];d.vx=d.vz=0;d.mood='坐在副駕駛座兜風 🚗';
        d.g.position.set(d.x,.56+(d.happy>0?Math.abs(Math.sin(t*10))*.05:0),d.z);d.g.rotation.y=d.h;d.legs.forEach((L,i)=>{L.rotation.z=i<2?-.4:1.1;});d.head.rotation.z=d.scare?-.25:.15;
        const fast=Math.abs(r.v);d.cruise=d.scare?0:fast>5?(d.cruise||0)+dt:fast<2?0:(d.cruise||0);   // a steady run with no bumps: head out of the window, ears flapping
        d.win=d.cruise>4;if(d.win){d.g.rotation.y=d.h-1.25;d.g.position.x+=sh*.3;d.g.position.z+=ch*.3;d.g.position.y+=.06;d.head.position.x=.62;d.head.rotation.x=Math.sin(t*25)*.25;
          if(!d.winSaid){d.winSaid=true;d.happy=3;bark(d);stats.dogWindow=(stats.dogWindow||0)+1;say('🐕 '+d.name+'把頭伸出窗外，耳朵被風吹得啪啪啪，舌頭也吐出來了，好開心！',true);}
          d.winT=(d.winT||0)-dt;if(d.winT<=0){d.winT=.8;const a=people.find(n=>!n.o.kid&&!n.hidden&&!n.lie&&!n.react&&!n.riding&&n.dogWinDay!==day&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-d.x,n.pos.z-d.z)<9);
            if(a){a.dogWinDay=day;a.like=Math.min(5,a.like+.03);stats.dogWindowSeen=(stats.dogWindowSeen||0)+1;react(a,['哈哈，那隻狗狗把頭伸出窗外耶！','你看那隻狗，耳朵都被吹翻了～','好可愛，牠在兜風耶！'][Math.floor(Math.random()*3)],2.4);}}}
        else{d.head.position.x=.36;d.head.rotation.x=0;}
        d.tail.rotation.y=d.scare?Math.sin(t*30)*.08:Math.sin(t*(Math.abs(r.v)>3?12:4))*.6;if(d.scare)d.g.position.x+=Math.sin(t*40)*.01;d.g.visible=true;d.tag.hidden=true;
        d.waveT=(d.waveT||0)-dt;if(d.waveT<=0&&Math.abs(r.v)<7){d.waveT=1;   // children on the pavement spot him going by and wave (each child once a day)
          const k=people.find(n=>n.o.kid&&!n.hidden&&!n.lie&&!n.react&&!n.riding&&n.dogCarDay!==day&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-d.x,n.pos.z-d.z)<8);
          if(k){k.dogCarDay=day;k.like=Math.min(5,k.like+.05);d.happy=2;bark(d);stats.dogCarWave=(stats.dogCarWave||0)+1;react(k,['是小黃！小黃坐車耶！','小黃～～！（用力揮手）','哇，小黃在兜風！好好喔！'][Math.floor(Math.random()*3)],2.4,'wave');}}
        continue;}}
    if(d.bubT>0){d.bubT-=dt;d.think=Math.min(d.think,.5);if(!bubs.length||ride||onBus)d.bubT=0;}
    if(d.planeT>0){d.planeT-=dt;d.think=Math.min(d.think,.4);if(d.planeT<=0||!paperPl||!paperPl.land||paperPl.kid||ride||onBus||d.walk||d.lead||d.lost)planeDogDrop(d);}   // fetching your paper plane (57-plane.js)
    if(d.called>0){d.called-=dt;if(d.called<=0||ride||onBus)d.called=0;
      else if(Math.hypot(pos.x-d.x,pos.z-d.z)<1.8){d.called=0;d.happy=3;d.rest=4;d.think=1.5;d.mood='跑到你身邊了，搖尾巴！';bark(d);stats.whistleDog=(stats.whistleDog||0)+1;d.heel=60;stats.dogHeel=(stats.dogHeel||0)+1;say('🐕 '+d.name+'聽到口哨，一路跑到你腳邊，尾巴搖個不停！接下來牠會跟著你走一會兒。');}}
    if(d.heel>0&&!(d.carNo>0)&&ride&&ride===rides[0]&&ride.kind==='car'&&!d.inCar&&Math.hypot(ride.x-d.x,ride.z-d.z)<6){d.inCar=ride;d.winSaid=false;d.cruise=0;d.happy=3;bark(d);stats.dogCar=(stats.dogCar||0)+1;setTimeout(()=>say('🐕 '+d.name+'跳上副駕駛座，要跟你一起去兜風！'),1800);continue;}
    if(d.heel>0){d.heel-=dt;const o=d.owner,stop=ride||onBus||myRoom()||d.lost||d.walk||d.lead||dark>.8;      // after a whistle he trots along beside you for a minute, then goes home by himself
      if(d.heel<=0||stop){d.heel=0;d.think=0;say(stop?'🐕 '+d.name+'不能跟你'+(ride||onBus?'上車':myRoom()?'進屋':'走了')+'，自己慢慢走回家門口了。':'🐕 '+d.name+'跟你走了一段，現在自己跑回家門口了。',true);}
      else if(o&&!o.hidden&&!o.lie&&!o.react&&!o.guard&&d.heelThx!==day&&!roomAt(o.pos.x,o.pos.z)&&Math.hypot(o.pos.x-d.x,o.pos.z-d.z)<10){d.heelThx=day;o.like=Math.min(5,o.like+.1);stats.dogHeelThx=(stats.dogHeelThx||0)+1;react(o,d.name+'在跟著你走耶！牠平常只跟我走，看來牠很喜歡你。',2.6,'wave');}}
    if(d.think<=0){d.think=.6;let tx=d.home[0],tz=d.home[1],near=.4;d.mood=night?'睡覺 💤':'在門口等';d.tgt=null;
      if(d.lost){tx=d.lost[0];tz=d.lost[1];near=.5;d.mood='迷路了，嗚…';}                    // ran off and cannot find the way home (a job for you)
      else if(d.walk&&(ride||onBus)){tx=d.x;tz=d.z;d.mood='坐著等你下車';}                    // out on the lead with you: he will not chase a car
      else if(d.walk&&d.pull&&performance.now()/1000<d.pull[2]){const far=Math.hypot(pos.x-d.x,pos.z-d.z)>3;tx=far?d.x:d.pull[0];tz=far?d.z:d.pull[1];near=.5;d.mood='想追小橘！汪！';}   // straining after the cat, as far as the lead lets him
      else if(d.walk&&d.goTo){tx=d.goTo[0];tz=d.goTo[1];near=.5;d.mood='聞聞'+d.goTo[2]+' 🐾';}
      else if(d.lead){tx=pos.x;tz=pos.z;near=1.5;d.mood=d.walk?'跟你去散步':'跟著你回家';}
      else if(d.carry){tx=pos.x;tz=pos.z;near=1.4;d.mood='把球撿回來給你';d.near=near;d.path=findPath(d.x,d.z,tx,tz)||[];}
      else if(d.called>0&&!d.walk&&!night&&!ride&&!onBus){tx=pos.x;tz=pos.z;near=1.3;d.mood='聽到口哨，跑過來了！🎵';}   // you whistled for him
      else if(d.planeT>0&&paperPl&&paperPl.land){if(paperPl.dog===d){tx=pos.x;tz=pos.z;near=1.4;d.mood='把紙飛機叼回來給你 ✈️';}else{const q=paperPl.m.position;tx=q.x;tz=q.z;near=.35;d.mood='去撿紙飛機！✈️';}}
      else if(d.bubT>0&&bubs.length&&!d.walk&&!ride&&!onBus){const q=bubs[bubs.length-1].m.position;tx=q.x;tz=q.z;near=.3;d.mood='追泡泡！🫧';}   // soap bubbles: chase the nearest-blown one and jump at it
      else if(iceSplat&&!d.walk&&!night&&!roomAt(iceSplat.x,iceSplat.z)&&Math.hypot(iceSplat.x-d.x,iceSplat.z-d.z)<30){tx=iceSplat.x;tz=iceSplat.z;near=.4;d.mood='聞到冰淇淋了！🍦';}   // a dropped scoop: nothing else matters
      else
      if(!night){
        let ball=null,bd=9;if(d.rest<=0)for(const b of bodies){if(b.held||roomAt(b.p.x,b.p.z)||b.m>3)continue;const q=Math.hypot(b.p.x-d.x,b.p.z-d.z),sp=Math.hypot(b.v.x,b.v.z);if(q<bd&&(sp>.5||q<3.5)){bd=q;ball=b;}}
        const o=d.owner,pd=Math.hypot(pos.x-d.x,pos.z-d.z);
        if(ball&&d.heel>0&&Math.hypot(ball.p.x-pos.x,ball.p.z-pos.z)>8)ball=null;   // while he is with you he only chases a ball near you
        if(ball){tx=ball.p.x;tz=ball.p.z;near=.45;d.mood='追'+ball.name+'！';d.tgt=ball;d.chase+=.6;if(d.chase>14){d.chase=0;d.rest=9;}}       // gets tired of it after a while
        else{d.chase=Math.max(0,d.chase-.3);
          if(d.heel>0){tx=pos.x;tz=pos.z;near=1.4;d.mood='跟著你走 🐾';}
          else if(o&&!o.hidden&&!roomAt(o.pos.x,o.pos.z)){tx=o.pos.x;tz=o.pos.z;near=1.5;d.mood='跟著'+o.o.name;}
          else if(pd<6&&!ride&&!myRoom()){tx=pos.x;tz=pos.z;near=1.4;d.mood=heat?'對你叫：汪汪！':'想跟你玩';if(heat&&Math.random()<.4)bark(d);}}
      }
      d.near=near;const dist=Math.hypot(tx-d.x,tz-d.z);
      d.path=dist>near?(findPath(d.x,d.z,tx,tz)||[]):[];}
    const run=d.tgt?3.4:d.called?3.2:d.planeT>0?3.2:d.bubT>0?3:d.heel>0&&Math.hypot(pos.x-d.x,pos.z-d.z)>3.5?3:d.walk&&Math.hypot(pos.x-d.x,pos.z-d.z)>3.5?3:1.7;let moving=false;
    if(d.path.length){const q=d.path[0],dx=q[0]-d.x,dz=q[1]-d.z,L=Math.hypot(dx,dz),st=run*dt;
      const crossing=z=>z>S.z0&&z<S.z1;                                   // he waits at the kerb for cars, like the people do
      if(!crossing(d.z)&&crossing(q[1])&&cars.some(c=>c.on&&c.dir&&c.v>1&&(d.x-c.x)*c.dir>-2&&(d.x-c.x)*c.dir<c.v*3+4)){d.mood='等車子過';}
      else{if(L<=st){d.x=q[0];d.z=q[1];d.path.shift();}else{d.vx=dx/L*run;d.vz=dz/L*run;d.x+=dx/L*st;d.z+=dz/L*st;d.h+=angDiff(Math.atan2(-dz,dx),d.h)*(1-Math.exp(-dt*10));}
        moving=true;d.ph+=dt*run*5;}}
    if(!moving){d.vx=d.vz=0;}
    if(d.tgt){const b=d.tgt,q=Math.hypot(b.p.x-d.x,b.p.z-d.z);
      if(q<.55&&b.p.y<.6&&b.kickBy==='你'&&performance.now()/1000-b.kickAt<40&&!ride){d.carry=b;b.held=true;d.tgt=null;d.think=0;bark(d);}   // you threw it: he brings it back
      else if(q<.55&&b.p.y<.6){const kx=Math.cos(d.h),kz=-Math.sin(d.h);b.v.x+=kx*3;b.v.z+=kz*3;b.v.y+=1.5;b.kickBy=d.name;d.tgt=null;d.think=.9;if(Math.random()<.5)bark(d);}}   // nose-bumps the ball onward
    const lie=night&&!moving?1:0;d.lie+=(lie-d.lie)*(1-Math.exp(-dt*4));
    d.g.position.set(d.x,-.2*d.lie+(moving?Math.abs(Math.sin(d.ph))*.03:0)+(d.happy>0?Math.abs(Math.sin(t*10))*.08:0),d.z);d.g.rotation.y=d.h+(d.spin>0?(1-d.spin)*Math.PI*2:0);
    d.legs.forEach((L,i)=>{L.rotation.z=moving?Math.sin(d.ph+(i%3?Math.PI:0))*.6:d.lie*1.2*(i<2?-1:1);});
    if(d.pawT>0){d.pawT-=dt;d.mood='在跟你握手';}d.pawK=(d.pawK||0)+((d.pawT>0?1:0)-(d.pawK||0))*(1-Math.exp(-dt*8));d.g.rotation.z=.4*d.pawK;   // shaking hands: sits back on its haunches and holds one front paw out to you
    if(d.pawK>.01){d.legs[0].rotation.z=(1.25+Math.sin(t*9)*.12)*d.pawK;d.legs[2].rotation.z=d.legs[3].rotation.z=.9*d.pawK;}
    d.tail.rotation.y=Math.sin(t*(d.happy>0||d.mood==='想跟你玩'?14:3))*(d.happy>0?.9:.35);d.head.rotation.z=d.lie*-.4;
    const dp=Math.hypot(d.x-pos.x,d.z-pos.z);d.g.visible=dp<60;
    pv3.set(d.x,.95,d.z).project(camera);const show=dp<14&&pv3.z<1&&Math.abs(pv3.x)<1.1&&Math.abs(pv3.y)<1.1&&!myRoom();d.tag.hidden=!show;
    if(show){d.tag.style.left=((pv3.x+1)/2*canvas.clientWidth)+'px';d.tag.style.top=((1-pv3.y)/2*canvas.clientHeight)+'px';const s=d.name+' · '+d.mood;if(d.tag.textContent!==s)d.tag.textContent=s;}
  }
}

// --- the beach volleyball game: whoever is standing at the court passes the ball over the net. Stand on a free place (the white marks) and
//     you are in: when the ball comes to you, jump (Space) just as it arrives to send it back. Count how many passes in a row you keep up ---
const vball=new THREE.Mesh(new THREE.SphereGeometry(.11,14,10),new THREE.MeshStandardMaterial({color:0xf6f1e4,roughness:.55}));vball.castShadow=true;vball.visible=false;scene.add(vball);
{const pm=new THREE.MeshStandardMaterial({color:0xd8d8d8,roughness:.5,metalness:.4}),nm=new THREE.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.35,side:THREE.DoubleSide}),tm=new THREE.MeshStandardMaterial({color:0xf4f4f4,roughness:.7});
  for(const s2 of[-1,1]){const p2=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.45,8),pm);p2.position.set(VNET.x,1.22,VNET.z+s2*VNET.half);p2.castShadow=true;scene.add(p2);}
  const net=new THREE.Mesh(new THREE.PlaneGeometry(VNET.half*2,.8),nm);net.rotation.y=Math.PI/2;net.position.set(VNET.x,1.95,VNET.z);scene.add(net);
  const top=new THREE.Mesh(new THREE.BoxGeometry(.03,.06,VNET.half*2),tm);top.position.set(VNET.x,2.36,VNET.z);scene.add(top);
  const mk=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55});for(const k in ACT)if(ACT[k].type==='volley'){const m=new THREE.Mesh(new THREE.RingGeometry(.28,.36,18),mk);m.rotation.x=-Math.PI/2;m.position.set(ACT[k].ap[0],.03,ACT[k].ap[1]);scene.add(m);}}
const vg={from:null,to:null,t:0,dur:1.3,rest:2,rally:0,best:0,told:false,miss:0};
function vPlayers(){const L=[];for(const k in ACT){const A=ACT[k];if(A.type!=='volley')continue;const n=people.find(m=>m.act===k&&m.phase==='at'&&!m.hidden&&m.goal&&m.goal.id==='volley');
    if(n)L.push({n,x:A.ap[0],z:A.ap[1],side:A.side});else if(!ride&&!onBus&&!seat&&Math.hypot(pos.x-A.ap[0],pos.z-A.ap[1])<.75)L.push({me:true,x:pos.x,z:pos.z,side:A.side});}
  return L;}
function volleyStep(dt){const L=vPlayers(),d=Math.hypot(pos.x-VNET.x,pos.z-VNET.z);const meIn=L.find(q=>q.me);
  if(meIn&&!vg.told){vg.told=true;say('你站上排球場了！球飛過來的時候，在它快到的那一下按空白鍵跳起來，就會把球打回去。看你能來回幾次！');}
  if(!L.some(q=>q.side===0)||!L.some(q=>q.side===1)){vball.visible=false;vg.from=vg.to=null;if(!meIn)vg.rally=0;return;}
  vball.visible=d<70;
  if(!vg.to){vg.rest-=dt;if(vg.rest>0)return;const a=L[Math.floor(Math.random()*L.length)],B=L.filter(q=>q.side!==a.side);vg.from=a;vg.to=B[Math.floor(Math.random()*B.length)];vg.t=0;vg.dur=rnd(1.1,1.5);return;}
  vg.t+=dt;const k=Math.min(1,vg.t/vg.dur),f=vg.from,to=vg.to,fx=f.me?pos.x:f.n?f.n.pos.x:f.x,fz=f.me?pos.z:f.n?f.n.pos.z:f.z,tx=to.me?pos.x:to.n.pos.x,tz=to.me?pos.z:to.n.pos.z;
  vball.position.set(fx+(tx-fx)*k,1.6+Math.sin(k*Math.PI)*2.6,fz+(tz-fz)*k);
  if(to.me&&k>.72&&jumpY>.05&&!vg.hit){vg.hit=true;}                                   // you jumped as it came down: a good hit
  if(k<1)return;
  if(to.me){if(vg.hit){vg.rally++;stats.volleyBest=Math.max(stats.volleyBest||0,vg.rally);tone(523+vg.rally*20,.07,.12,'square');say('打回去了！連續 '+vg.rally+' 球'+(vg.rally===(stats.volleyBest)&&vg.rally>2?'（你的新紀錄！）':''),true);
      const B=L.filter(q=>q.side!==to.side);vg.from=to;vg.to=B[Math.floor(Math.random()*B.length)];vg.t=0;vg.hit=false;vg.dur=rnd(1.1,1.5);return;}
    vg.miss++;say('哎呀，沒接到！'+(vg.rally?'剛剛連續 '+vg.rally+' 球。':'')+'球快掉下來的時候按空白鍵跳。',true);vg.rally=0;vg.to=null;vg.rest=1.6;vg.hit=false;return;}
  const n=to.n;if(n&&!n.react)react(n,null,.4,'wave');if(Math.random()<.08&&!L.some(q=>q.me)){vg.to=null;vg.rest=1.8;if(n&&Math.random()<.5)react(n,'哎呀！',1,'startle');return;}   // now and then someone fluffs it
  const B=L.filter(q=>q.side!==to.side);vg.from=to;vg.to=B[Math.floor(Math.random()*B.length)];vg.t=0;vg.hit=false;vg.dur=rnd(1.1,1.5);}

// --- the flea market itself: blankets, odds and ends on them, and the lady who runs it. Click a blanket to see what is for sale ---
let fleaTold=-1;
const FLEA_ITEMS=[['umbrella','一把舊雨傘',8],['flashlight','一支二手手電筒',10],['kite','一個補過的風箏',15],['board','一塊有點刮傷的滑板',35]];
const fleaG=new THREE.Group();fleaG.visible=false;scene.add(fleaG);
const fleaSeller=(function(){const n=makePerson(person('二手攤的阿珠',1.58,0xe6b896,0x6a6a6a,0x8a5a9a,0x3a3a4a,0x222222,true,null,null,.9,.6,{}));
  n.root.position.set(FLEA.sellerAt[0],n.stand,FLEA.sellerAt[1]);n.root.rotation.y=Math.PI;n.root.visible=false;n.tag.hidden=true;return n;})();
{const cols=[0xc0392b,0x2e86c1,0xf1c40f,0x27ae60,0x8e44ad,0xe67e22,0xecf0f1,0x7f8c8d];let k=0;
  for(const [x,z] of FLEA.mats){const mat=new THREE.Mesh(new THREE.BoxGeometry(2,.03,1.2),new THREE.MeshStandardMaterial({color:k?0x3d6b8f:0x9b4a3a,roughness:.95}));mat.position.set(x,.015,z);mat.receiveShadow=true;fleaG.add(mat);
    for(let i=0;i<7;i++){const w=.12+((i*37+k*11)%5)*.04,h=.06+((i*17+k)%4)*.05,m=new THREE.Mesh(i%3?new THREE.BoxGeometry(w,h,w*.8):new THREE.CylinderGeometry(w*.5,w*.5,h,10),new THREE.MeshStandardMaterial({color:cols[(i+k*3)%cols.length],roughness:.6}));
      m.position.set(x-.8+(i%4)*.52+(k?.1:0),.03+h/2,z-.35+Math.floor(i/4)*.55);m.rotation.y=i*.7;m.castShadow=true;fleaG.add(m);}
    const hit=new THREE.Mesh(new THREE.BoxGeometry(2,.5,1.2),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(x,.25,z);hit.userData={tip:'點一下：看看二手攤賣什麼',act:()=>fleaMenu()};fleaG.add(hit);interact.push(hit);k++;}}
function fleaMenu(line){if(!fleaOn()){say('二手市集只在星期天早上 8 點到 12 點開（下雨不開）。');return;}if(Math.hypot(pos.x-27,pos.z-15.5)>5){say('走近一點再看。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🧺 二手市集（阿珠的攤子）';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  p.textContent=line||'阿珠：「來看看喔，都是鄰居不要的好東西，便宜賣！」你有 $'+cash+'。';
  const left=FLEA_ITEMS.filter(it=>!bag[it[0]]);
  for(const it of left)add(it[1]+' $'+it[2],()=>{if(cash<it[2]){fleaMenu('阿珠：「'+it[1]+'要 $'+it[2]+'，你的錢不太夠喔。」'+cashOnlyHint(it[2]));return;}cash-=it[2];stCash=cash;bag[it[0]]=true;actKey='';sfxCoin();stats.flea=(stats.flea||0)+1;
    showItems&&showItems();fleaMenu('阿珠：「謝謝！'+it[1]+'給你，好好用喔。」（放進背包了，按 '+ITEM[it[0]].key+' 拿出來）');});
  if(!left.length)p.textContent=(line?line+'\n':'')+'阿珠：「我這裡的東西你都有了耶！下個星期天再來看看。」';
  if(fishBag)add('把釣到的魚賣給阿珠 +$'+Math.round(fishBag*1.2)+'（比商店多兩成）',()=>{const v=Math.round(fishBag*1.2);fishBag=0;cash+=v;stCash=cash;sfxCoin();fleaMenu('阿珠：「好新鮮的魚！中午可以加菜了。」（+$'+v+'）');});
  add('只是看看',()=>{el.hidden=true;});}
function fleaStep(t){const on=fleaOn(),near=Math.hypot(pos.x-27,pos.z-16)<70;fleaG.visible=on&&near;fleaSeller.root.visible=on&&near;
  if(!on){fleaSeller.tag.hidden=true;return;}
  if(fleaTold!==day&&Math.hypot(pos.x-27,pos.z-16)<40){fleaTold=day;say('🧺 今天星期天，公園旁邊有二手市集！走過去點一下攤子，看看有什麼便宜的好東西。');}
  fleaSeller.J.neck.rotation.y=Math.sin(t*.7)*.5;fleaSeller.J.ar.rotation.x=-.4+Math.sin(t*1.9)*.15;
  pv3.set(FLEA.sellerAt[0],2,FLEA.sellerAt[1]).project(camera);const show=Math.hypot(FLEA.sellerAt[0]-pos.x,FLEA.sellerAt[1]-pos.z)<9&&pv3.z<1&&Math.abs(pv3.x)<1.1&&Math.abs(pv3.y)<1.1;fleaSeller.tag.hidden=!show;
  if(show){fleaSeller.tag.style.left=((pv3.x+1)/2*canvas.clientWidth)+'px';fleaSeller.tag.style.top=((1-pv3.y)/2*canvas.clientHeight)+'px';const s2='二手攤的阿珠 · 便宜賣喔！';if(fleaSeller.tag.textContent!==s2)fleaSeller.tag.textContent=s2;}}

// --- ring toss at the night market: a turntable with five pegs on the sand east of the food stalls. $10 buys three rings; click the table
//     where you want a ring to land. The table turns, so aim a little ahead of the peg. White pegs pay $8, blue $20, the gold one on the rim $50.
//     Neighbours come and play too. ---
const TOSS={x:33.2,z:-7.3,y:.82,R:.85,sx:33.2,sz:-9.5},HOOP_PEGS=[[.3,0,8],[.3,Math.PI,8],[.58,Math.PI/2,20],[.58,-Math.PI/2,20],[.78,.6,50]],HOOP_COST=10,HOOP_SPIN=.9,HOOP_T=.65;
let hoopLeft=0,hoopNpcT=2,hoopWonNow=0;const hoopFly=[],hoopRings=[],hoopTurn=new THREE.Group();
{const mat=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.8,emissive:e||0x000000}),add=(par,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o;},H=TOSS;
  add(scene,new THREE.CylinderGeometry(.1,.16,H.y,10),mat(0x6b4a33),H.x,H.y/2,H.z);add(scene,new THREE.CylinderGeometry(.45,.5,.06,16),mat(0x6b4a33),H.x,.03,H.z);   // the stand
  hoopTurn.position.set(H.x,H.y,H.z);scene.add(hoopTurn);
  add(hoopTurn,new THREE.CylinderGeometry(H.R,H.R,.05,36),mat(0xb5423a,0x220a08),0,0,0).receiveShadow=true;add(hoopTurn,new THREE.CylinderGeometry(H.R*.72,H.R*.72,.052,36),mat(0xf0e6cf,0x26221a),0,0,0);add(hoopTurn,new THREE.CylinderGeometry(H.R*.44,H.R*.44,.054,30),mat(0xb5423a,0x220a08),0,0,0);
  for(const p of HOOP_PEGS)add(hoopTurn,new THREE.CylinderGeometry(.03,.035,.24,10),mat(p[2]===50?0xf5c518:p[2]===20?0x4aa3df:0xf6f1e4,p[2]===50?0x5a4608:p[2]===20?0x102a3c:0x3a3832),Math.cos(p[1])*p[0],.145,Math.sin(p[1])*p[0]);
  add(scene,new THREE.CylinderGeometry(.035,.04,2.3,8),mat(0x6b4a33),H.x+1.25,1.15,H.z+.3);add(scene,new THREE.BoxGeometry(.26,.3,.26),lanternMat,H.x+1.25,2.1,H.z+.3);       // a lantern on a pole: it glows when the market is open
  const mk=new THREE.Mesh(new THREE.RingGeometry(.3,.38,20),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));mk.rotation.x=-Math.PI/2;mk.position.set(H.sx,.012,H.sz);scene.add(mk);   // where to stand
  const hit=new THREE.Mesh(new THREE.CylinderGeometry(H.R+.2,H.R+.2,.5,16),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(H.x,H.y+.1,H.z);scene.add(hit);
  hit.userData={get tip(){return!marketOn?'套圈圈（夜市開的時候才能玩）':hoopLeft>0?'點轉盤：往那裡丟一個圈圈（還有 '+hoopLeft+' 個）':'套圈圈：三個圈圈 $'+HOOP_COST+'（點一下投錢）';},act:hoopClick};interact.push(hit);}
ACT.hoop1={type:'hoopSpot',ap:[TOSS.sx+1.15,TOSS.sz+.25],yaw:0,pose:'window',label:'在套圈圈',owner:-1114,pub:true,market:true};
function hoopClear(){for(const m of hoopRings){if(m.parent)m.parent.remove(m);}hoopRings.length=0;}
function hoopPegAt(i,after){const p=HOOP_PEGS[i],a=hoopTurn.rotation.y+HOOP_SPIN*(after||0),lx=Math.cos(p[1])*p[0],lz=Math.sin(p[1])*p[0];return[TOSS.x+lx*Math.cos(a)+lz*Math.sin(a),TOSS.z-lx*Math.sin(a)+lz*Math.cos(a)];}   // where a peg is (or will be in a moment)
function hoopThrow(tx,tz,n){const m=new THREE.Mesh(new THREE.TorusGeometry(.115,.016,6,18),new THREE.MeshStandardMaterial({color:n?0x4fd06a:0xf2761d,roughness:.6,emissive:n?0x0c2a12:0x3a1a06}));m.rotation.x=Math.PI/2;
  const x0=n?n.pos.x:pos.x,z0=n?n.pos.z:pos.z;m.position.set(x0,1.25,z0);scene.add(m);hoopRings.push(m);while(hoopRings.length>9){const old=hoopRings.shift();if(old.parent)old.parent.remove(old);}
  hoopFly.push({m,x0,z0,tx,tz,t:0,n});if(!n){hoopLeft--;stats.hoopThrows=(stats.hoopThrows||0)+1;}noise(.12,2400,2,.06*hear(TOSS.x,TOSS.z,14));}
function hoopClick(){const H=TOSS,d=Math.hypot(pos.x-H.x,pos.z-H.z);
  if(!marketOn){say('套圈圈是夜市的攤位，現在沒開。週五、六、日晚上 6 點到 10 點再來（下雨不開）。');return;}
  if(ride||d>3.8){say('走近一點，站在沙灘上的白色圈圈那裡再丟。');return;}
  if(hoopLeft<=0){if(hoopFly.some(f=>!f.n))return;if(cash<HOOP_COST){say('套圈圈三個 $'+HOOP_COST+'，你的錢不夠。'+cashOnlyHint(HOOP_COST));return;}
    cash-=HOOP_COST;sfxCoin();hoopLeft=3;hoopWonNow=0;hoopClear();stats.hoopGames=(stats.hoopGames||0)+1;
    say('你投了 $'+HOOP_COST+'，拿到三個圈圈。點轉盤上你想丟的地方。轉盤會轉，所以要瞄木樁「等一下會轉到」的位置。白色 $8、藍色 $20、最外面金色 $50。');return;}
  if(d<1.7){say('太近了！退到白色圈圈那裡再丟，不然不算。',true);return;}
  const o=ray.ray.origin,dir=ray.ray.direction;if(dir.y>-.02)return;const t=(H.y+.05-o.y)/dir.y;let tx=o.x+dir.x*t,tz=o.z+dir.z*t;
  const far=Math.hypot(tx-H.x,tz-H.z);if(far>H.R+.6){tx=H.x+(tx-H.x)/far*(H.R+.6);tz=H.z+(tz-H.z)/far*(H.R+.6);}
  hoopThrow(tx+rnd(-.04,.04),tz+rnd(-.04,.04),null);}
function hoopLandOne(f){const H=TOSS,a=hoopTurn.rotation.y,dx=f.tx-H.x,dz=f.tz-H.z,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a),m=f.m;
  let got=-1;HOOP_PEGS.forEach((p,i)=>{if(got<0&&Math.hypot(lx-Math.cos(p[1])*p[0],lz-Math.sin(p[1])*p[0])<.125)got=i;});
  if(m.parent)m.parent.remove(m);m.rotation.set(Math.PI/2,0,0);
  if(got>=0){const p=HOOP_PEGS[got];hoopTurn.add(m);m.position.set(Math.cos(p[1])*p[0],.05+.035*hoopRings.filter(q=>q.userData.peg===got).length,Math.sin(p[1])*p[0]);m.userData.peg=got;tone(1320,.25,.2*hear(H.x,H.z,16),'sine');}
  else if(Math.hypot(lx,lz)<H.R-.05){hoopTurn.add(m);m.position.set(lx,.045,lz);}else{scene.add(m);m.position.set(f.tx,.03,f.tz);}
  if(f.n){if(got>=0)react(f.n,'套中了！耶——',2.4,'wave');return;}
  if(got>=0){const pay=HOOP_PEGS[got][2];cash+=pay;hoopWonNow+=pay;sfxCoin();stats.hoopWins=(stats.hoopWins||0)+1;stats.hoopWon=(stats.hoopWon||0)+pay;let msg='⭕ 套中了！'+(pay===50?'是最難的金色木樁，':pay===20?'藍色木樁，':'白色木樁，')+'獎金 $'+pay+'。';
    if(pay===50&&!stats.hoopGold){stats.hoopGold=1;addRep(1);msg+='旁邊的人都在拍手（名聲 +1）。';}
    const w=people.find(q=>!q.hidden&&!q.lie&&!q.react&&Math.hypot(q.pos.x-pos.x,q.pos.z-pos.z)<6);if(w)react(w,pay>=20?'哇！套中了！好厲害！':'套中了耶！',2.4,'wave');
    say(msg+(hoopLeft?'還有 '+hoopLeft+' 個圈圈。':'三個丟完了，這一局贏了 $'+hoopWonNow+'。再點一下可以再玩（$'+HOOP_COST+'）。'));}
  else say(hoopLeft?'沒套中。還有 '+hoopLeft+' 個圈圈——瞄木樁前面一點點。':'沒套中。三個丟完了'+(hoopWonNow?'，這一局贏了 $'+hoopWonNow:'，這一局沒有贏到錢')+'。再點一下可以再玩（$'+HOOP_COST+'）。',!!hoopLeft);}
function hoopStep(dt){dt=Math.min(dt,.1);if(marketOn&&!power.out)hoopTurn.rotation.y+=HOOP_SPIN*dt;   // the turntable has a motor: no power, it stands still

  for(let i=hoopFly.length-1;i>=0;i--){const f=hoopFly[i];f.t+=dt;const k=Math.min(1,f.t/HOOP_T);f.m.position.set(f.x0+(f.tx-f.x0)*k,1.25+(TOSS.y+.05-1.25)*k+.55*4*k*(1-k),f.z0+(f.tz-f.z0)*k);f.m.rotation.z+=dt*9;
    if(k>=1){hoopFly.splice(i,1);hoopLandOne(f);}}
  if(!marketOn){if(hoopLeft){hoopLeft=0;}return;}
  const n=people.find(q=>!q.hidden&&q.goal&&q.goal.id==='hoop'&&q.act===q.want&&q.phase==='at');if(!n){hoopNpcT=1.5;return;}             // a neighbour at the throwing mark has a go every few seconds
  hoopNpcT-=dt;if(hoopNpcT>0||n.react)return;hoopNpcT=rnd(2.8,4);
  if(Math.random()<.3){const q=hoopPegAt(Math.floor(Math.random()*4),HOOP_T);hoopThrow(q[0],q[1],n);}else{const a=rnd(0,6.28),r=rnd(.1,TOSS.R+.3);hoopThrow(TOSS.x+Math.cos(a)*r,TOSS.z+Math.sin(a)*r,n);}}

// --- a child at the skate park: once they reach the pad they roll up and down the middle lane on a little board, with a hop half way along.
//     Their place (ACT.skate1) is moved along every frame, and they follow it. ---
const KSK={z:20.4,xa:-58.8,xb:-45.2,v:3.2},kidSk={x:-58.8,dir:1,hop:-1,n:null,passes:0};
ACT.skate1={type:'skateSpot',ap:[KSK.xa,KSK.z],an:[KSK.xa,1,KSK.z],yaw:Math.PI/2,pose:'idle',label:'在溜滑板',owner:-1115,pub:true};
const kidDeck=new THREE.Mesh(new THREE.BoxGeometry(.62,.03,.18),new THREE.MeshStandardMaterial({color:0x2f9fb0,roughness:.7}));kidDeck.visible=false;kidDeck.castShadow=true;scene.add(kidDeck);
function kidSkateStep(dt){dt=Math.min(dt,.1);const K=kidSk,A=ACT.skate1,n=people.find(q=>!q.hidden&&q.goal&&q.goal.id==='skate'&&q.act==='skate1'&&q.act===q.want&&q.phase==='at');
  if(!n){if(K.n){K.n=null;kidDeck.visible=false;K.x=KSK.xa;K.dir=1;K.hop=-1;A.an[0]=KSK.xa;A.yaw=Math.PI/2;}return;}
  if(K.n!==n){K.n=n;K.x=n.pos.x;K.dir=1;K.hop=-1;K.passes=0;}
  if(!n.react||K.hop>=0){const x0=K.x;K.x+=K.dir*KSK.v*dt;if((x0+52)*(K.x+52)<=0&&K.hop<0){K.hop=0;if(K.passes%3===1&&!n.react&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<16)react(n,['看我跳！','嘿——咻！','我會跳了！'][K.passes%3],1.5,null);}   // a hop in the middle of the lane
    if(K.x>KSK.xb){K.x=KSK.xb;K.dir=-1;K.passes++;}else if(K.x<KSK.xa){K.x=KSK.xa;K.dir=1;K.passes++;}}
  let up=0;if(K.hop>=0){K.hop+=dt/.55;if(K.hop>=1)K.hop=-1;else up=.38*4*K.hop*(1-K.hop);}
  A.an[0]=K.x;A.an[1]=n.stand+.07+up;A.an[2]=KSK.z;A.yaw=K.dir>0?Math.PI/2:-Math.PI/2;
  kidDeck.visible=true;kidDeck.position.set(n.pos.x,.06+up,n.pos.z);kidDeck.rotation.z=up>0?K.dir*-.25*Math.cos(K.hop*Math.PI):0;}

// --- the big wheel: eight cabins that always hang level, lamps round the rim that come on at dusk. It turns from 9 in the morning to 10 at night
//     (not in a gale), and finishes the turn for anyone still aboard. Two neighbours at a time can ride; they get off after one turn. ---
const ferrisW=new THREE.Group(),ferrisCabs=[],ferrisLampMat=new THREE.MeshBasicMaterial({color:0x6a5a40}),ferrisSlots=[{k:'ferris1',n:null,g:0,turn:0,off:-.42,top:false},{k:'ferris2',n:null,g:0,turn:0,off:.42,top:false}];
{const W=FERRIS,steel=funGlow(new THREE.MeshStandardMaterial({color:0xe8e4da,roughness:.5,metalness:.3}),.55),red=funGlow(new THREE.MeshStandardMaterial({color:0xc8463a,roughness:.6})),none=new THREE.MeshBasicMaterial({visible:false});
  ferrisW.position.set(W.x,W.y,W.z);scene.add(ferrisW);
  const spoke=new THREE.CylinderGeometry(.035,.035,W.R,5),bar=new THREE.CylinderGeometry(.04,.04,1.5,6),rim=new THREE.TorusGeometry(W.R,.07,6,48),rim2=new THREE.TorusGeometry(W.R*.52,.04,5,32);
  for(const dz of[-.72,.72]){const r=new THREE.Mesh(rim,steel);r.position.z=dz;r.castShadow=true;ferrisW.add(r);const r2=new THREE.Mesh(rim2,steel);r2.position.z=dz;ferrisW.add(r2);
    for(let k=0;k<W.N;k++){const a=k*2*Math.PI/W.N,s=new THREE.Mesh(spoke,steel);s.position.set(Math.sin(a)*W.R/2,-Math.cos(a)*W.R/2,dz);s.rotation.z=a;ferrisW.add(s);}}
  for(let k=0;k<W.N;k++){const a=k*2*Math.PI/W.N,b=new THREE.Mesh(bar,steel);b.position.set(Math.sin(a)*W.R,-Math.cos(a)*W.R,0);b.rotation.x=Math.PI/2;ferrisW.add(b);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,2.3,14),red);hub.rotation.x=Math.PI/2;ferrisW.add(hub);
  const lamps=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),ferrisLampMat,32),mx=new THREE.Matrix4();
  for(let i=0;i<32;i++){const a=(i>>1)*Math.PI/8+Math.PI/16;mx.makeTranslation(Math.sin(a)*W.R,-Math.cos(a)*W.R,i&1?.8:-.8);lamps.setMatrixAt(i,mx);}ferrisW.add(lamps);
  const COL=[0xd8402f,0xf5c518,0x2f9fb0,0x4fa35a,0xe07a2f,0x7a5ab5,0xe36a9a,0x3f6fc8],gRoof=new THREE.BoxGeometry(1.56,.07,1.2),gTub=new THREE.BoxGeometry(1.46,.5,1.1),gPost=new THREE.BoxGeometry(.05,.92,.05),gHang=new THREE.BoxGeometry(.05,.3,.05),gSeat=new THREE.BoxGeometry(1.3,.06,.36);
  for(let k=0;k<W.N;k++){const g=new THREE.Group(),m=funGlow(new THREE.MeshStandardMaterial({color:COL[k],roughness:.55,side:THREE.DoubleSide}));
    const P=(geo,mat,x,y,z)=>{const b=new THREE.Mesh(geo,mat);b.position.set(x,y,z);g.add(b);return b;};
    P(gHang,steel,0,-.15,0);P(gRoof,m,0,-.3,0).castShadow=true;P(gTub,[m,m,none,m,m,m],0,-1.5,0).castShadow=true;P(gSeat,steel,0,-1.33,.3);   // the tub has no lid, so you can see in (and out)
    [[-.7,-.52],[.7,-.52],[-.7,.52],[.7,.52]].forEach(q=>P(gPost,steel,q[0],-.79,q[1]));
    scene.add(g);ferrisCabs.push(g);}
  ferrisSlots.forEach((s,i)=>{ACT[s.k]={type:'ferrisSpot',ap:[W.bx+(i?.75:-.75),W.bz+.15],an:[W.x+s.off,.72,W.z+.25],yaw:Math.PI,pose:'sit',label:'在坐摩天輪',owner:-1116-i,pub:true};});}
ACT.ferrisPal={type:'ferrisPalSpot',ap:[FERRIS.bx+.9,FERRIS.bz-.35],an:[FERRIS.x+.45,.72,FERRIS.z+.25],yaw:Math.PI,pose:'sit',label:'跟你一起坐摩天輪',owner:-1118,pub:true};
function ferrisPalStep(da,dt,p){const F=ferris,n=F.pal,A=ACT.ferrisPal;if(!n)return;
  if(n.hidden||!n.goal||n.goal.id!=='ferrisPal'||n.act!=='ferrisPal'){F.pal=null;return;}
  A.an[0]=p[0]+.45;A.an[1]=p[1]-1.75+.52;A.an[2]=FERRIS.z+.25;n.pos.x=A.an[0];n.pos.z=A.an[2];n.y=A.an[1];   // rides with the cabin exactly
  n.need.fun=Math.min(1,n.need.fun+dt*.03);F.palSay-=dt;
  const u=F.turn/(2*Math.PI),k=F.palN;
  if(F.palSay<=0&&!n.react&&k<5&&(k<2||(k===2?u>=.44:k===3?u>=.66:u>=.86))){F.palN++;F.palSay=k<1?7:5;                 // five things to say, in order: the top one waits for the top
    const line=[['哇，要上去了！','我好久沒坐摩天輪了。'][day%2],['越來越高了耶……','下面的人變得好小。'][day%2],dark>.4?'晚上的夕陽街好漂亮……謝謝你帶我來。':houses[n.home]?'你看你看，那是我家 '+houses[n.home].no+' 號的屋頂！':'從這裡什麼都看得到耶！',['海上那個是燈塔島吧？','風吹起來好舒服。'][day%2],'快到了。下次再一起來坐！'][k];
    n.react={say:line,t:3,pose:null};speak(n,line);
    if(k===2){const first=n.ferrisDay!==day;n.ferrisDay=day;n.like=Math.min(5,n.like+(first?.5:.1));n.mood=Math.min(1,n.mood+.2);if(first){addRep(0);say('🎡 '+n.o.name+'很開心，更喜歡你了。',true);}}}}
function ferrisStep(dt){dt=Math.min(dt,.1);const F=ferris,W=FERRIS;
  const riders=ferrisSlots.map(s=>people.find(q=>!q.hidden&&q.act===s.k&&q.act===q.want&&q.phase==='at'&&q.goal&&q.goal.id==='ferris')||null);
  const run=ferrisOpen()||F.on||riders.some(Boolean);                                         // nobody is ever left hanging at the top
  F.w+=((run?2*Math.PI/W.T:0)-F.w)*(1-Math.exp(-dt*1.2));const da=F.w*dt;F.a=(F.a+da)%(2*Math.PI);ferrisW.rotation.z=F.a;
  for(let k=0;k<W.N;k++){const p=ferrisPivot(k),g=ferrisCabs[k];g.position.set(p[0],p[1],W.z);g.rotation.z=Math.sin(F.a*7+k*1.9)*.025*Math.min(1,F.w*W.T/6);}
  {const k=run&&dark>.35&&!power.out?1:0;ferrisLampMat.color.setRGB(.42+k*5.2,.35+k*3.2,.25+k*1.1);
    F.glow+=((!power.out&&(run||bumpOpen())?Math.max(0,Math.min(1,(dark-.3)*2.5)):0)-F.glow)*(1-Math.exp(-dt*1.5));for(const m of FUN_GLOW)m.emissiveIntensity=F.glow*.42*m.userData.glow;}   // the paint of the wheel, its cabins, the bumper cars and their floor glows softly after dark while they are open
  ferrisSlots.forEach((s,i)=>{const A=ACT[s.k],n=riders[i];
    if(!n){s.n=null;s.g=ferrisLow();}
    else{if(s.n!==n){s.n=n;s.turn=0;s.top=false;}s.turn+=da;
      if(!s.top&&s.turn>Math.PI*.95){s.top=true;if(!n.react&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<30)react(n,n.o.kid?'好高喔——！我看到我家了！':['從上面看，夕陽街好漂亮。','哇，連燈塔都看得到。','風好涼，好舒服。'][i+day&1?0:(day%2)+1],2.6,null);}
      if(s.turn>=2*Math.PI){s.n=null;endGoal(n,true);return;}}
    const p=ferrisPivot(s.g);A.an[0]=p[0]+s.off;A.an[1]=p[1]-1.75+.52;A.an[2]=W.z+.25;});
  if(!F.on){if(F.pal)ferrisPalOff();return;}
  F.turn+=da;const p=ferrisPivot(F.g);pos.x=W.bx;pos.z=W.bz;vel.x=vel.z=0;ferrisPalStep(da,dt,p);
  camera.position.set(p[0]-(F.pal?.28:0),p[1]-1.75+1.16,W.z+.22);camera.rotation.set(pitch,yaw,0);camera.updateMatrixWorld();
  if(!F.top&&F.turn>Math.PI*.96){F.top=true;stats.ferrisTop=(stats.ferrisTop||0)+1;
    say(dark>.4?'🎡 到最高的地方了！整條夕陽街的路燈和窗戶都亮著，海上還有燈塔的光在轉。':'🎡 到最高的地方了！往前看是整條夕陽街、沙灘、碼頭，還有海上的燈塔島。'+(stats.ferrisTop===1?'（第一次坐到最高，鄰居對你的印象 +1）':''),true);if(stats.ferrisTop===1)rep++;}
  if(F.turn>=2*Math.PI&&!F.busy)ferrisOff(true);}

// --- the neighbour who goes out to look at the power box in a blackout carries a torch: a little black torch in the right hand with a faint beam.
//     Made only for whoever actually goes (so 29 people do not each carry one around hidden) ---
const torchBeamMat=new THREE.MeshBasicMaterial({color:0xfff0b8,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),torchBeamGeo=new THREE.ConeGeometry(.34,2,14,1,true),torchBodyGeo=new THREE.CylinderGeometry(.02,.024,.14,8);
function torchFor(n){if(n.torch)return n.torch;const g=new THREE.Group(),b=new THREE.Mesh(torchBodyGeo,M.black),beam=new THREE.Mesh(torchBeamGeo,torchBeamMat);
  b.position.set(0,-.37,.02);beam.position.set(0,-.44-1,.02);beam.renderOrder=3;g.add(b,beam);g.visible=false;n.J.er.add(g);n.torch=g;return g;}
ACT.powerSpot={type:'powerSpot',ap:[POWER.x+.3,POWER.z+.9],yaw:Math.PI,pose:'torch',label:'拿手電筒看電箱',owner:-1123,room:null};
// --- bumper cars: four round cars on the floor at the west end. The yellow one is yours. The other three are driven by whichever neighbours
//     have come to play; an empty car drives itself back to its place by the gate. Cars are discs that bounce off each other and off the kerb. ---
const bumpCars=[];
{const B=BUMP,COL=[0xf5c518,0xd8402f,0x2f9fb0,0x4fa35a],rub=new THREE.MeshStandardMaterial({color:0x17181c,roughness:.8}),steel=new THREE.MeshStandardMaterial({color:0xcfd2d6,roughness:.4,metalness:.6});
  const gBody=new THREE.CylinderGeometry(B.r-.08,B.r-.02,.3,18),gRing=new THREE.TorusGeometry(B.r-.04,.075,8,22),gBack=new THREE.BoxGeometry(.72,.42,.1),gPole=new THREE.CylinderGeometry(.018,.018,1.9,5),gWheel=new THREE.TorusGeometry(.13,.025,6,12),gNose=new THREE.BoxGeometry(.5,.16,.3);
  for(let i=0;i<4;i++){const g=new THREE.Group(),m=funGlow(new THREE.MeshStandardMaterial({color:COL[i],roughness:.35,metalness:.2}));
    const P=(geo,mat,x,y,z)=>{const b=new THREE.Mesh(geo,mat);b.position.set(x,y,z);g.add(b);return b;};
    P(gBody,m,0,.22,0).castShadow=true;P(gRing,rub,0,.14,0).rotation.x=Math.PI/2;P(gBack,m,0,.56,.42);P(gNose,m,0,.42,-.36);P(gPole,steel,0,1.3,.5);
    const w=P(gWheel,rub,0,.62,-.2);w.rotation.x=-.9;
    const pz=B.z0+1.5+i*1.95,px=B.x1-.85;g.position.set(px,.06,pz);g.rotation.y=Math.PI/2;scene.add(g);
    bumpCars.push({g,x:px,z:pz,h:Math.PI/2,v:0,kx:0,kz:0,px,pz,tx:px,tz:pz,tt:0,n:null,hitAt:-9});
    if(i)ACT['bump'+i]={type:'bumpSpot',ap:[B.x1+.8,pz],an:[px,.52,pz],yaw:-Math.PI/2,pose:'sit',label:'在開碰碰車',owner:-1119-i,pub:true};}
  for(const q of[[B.x0-.1,B.z0-.1],[B.x1+.1,B.z0-.1],[B.x0-.1,B.z1+.1],[B.x1+.1,B.z1+.1]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,3,8),steel);p.position.set(q[0],1.5,q[1]);scene.add(p);
    const l=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),ferrisLampMat);l.position.set(q[0],3.05,q[1]);scene.add(l);}}                                  // a lamp on each corner post: on after dark, with the big wheel's
let bumpClock=0;
function bumpStep(dt,f,s){dt=Math.min(dt,.1);const B=bump,W=BUMP,r=W.r,C=bumpCars,open=bumpOpen();bumpClock+=dt;
  C.forEach((c,i)=>{const A=i?ACT['bump'+i]:null,n=i?people.find(q=>!q.hidden&&q.act==='bump'+i&&q.act===q.want&&q.phase==='at'&&q.goal&&q.goal.id==='bump')||null:null;c.n=n;
    let want=0,turn=0;const mine=i===0&&B.on;
    if(mine){want=f>0?4.6*Math.min(1,f):f<0?-2.2:0;turn=-s*2.6;}
    else{const home=!n||n.goal.elapsed>=GOALS.bump.dur*.8||!open;                             // nobody in it, or their time is nearly up: back to its place by the gate
      if(home){c.tx=c.px;c.tz=c.pz;}else{c.tt-=dt;if(c.tt<=0||Math.hypot(c.tx-c.x,c.tz-c.z)<.8){c.tt=rnd(1.5,3.5);const o=C.filter(q=>q!==c&&(q.n||(q===C[0]&&B.on)));
          if(o.length&&Math.random()<.5){const q=o[Math.floor(Math.random()*o.length)];c.tx=q.x;c.tz=q.z;}else{c.tx=rnd(W.x0+1,W.x1-1);c.tz=rnd(W.z0+1,W.z1-1);}}}
      const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);
      if(home&&d<.25){want=0;let e=Math.PI/2-c.h;e=Math.atan2(Math.sin(e),Math.cos(e));turn=Math.max(-1.5,Math.min(1.5,e*3));}
      else{let e=Math.atan2(-dx,-dz)-c.h;e=Math.atan2(Math.sin(e),Math.cos(e));turn=Math.max(-2.3,Math.min(2.3,e*3.5));want=(Math.abs(e)<1.1?1:.3)*(home?Math.min(2.2,d*2+.3):3.3);}}
    c.h+=turn*dt;if(c.h>Math.PI)c.h-=2*Math.PI;else if(c.h<-Math.PI)c.h+=2*Math.PI;c.v+=(want-c.v)*(1-Math.exp(-dt*3));const k=Math.exp(-dt*3.2);c.kx*=k;c.kz*=k;
    let nx=c.x+(-Math.sin(c.h)*c.v+c.kx)*dt,nz=c.z+(-Math.cos(c.h)*c.v+c.kz)*dt,wall=false;
    if(nx<W.x0+r){nx=W.x0+r;c.kx=Math.abs(c.kx)*.5+.6;wall=true;}else if(nx>W.x1-r){nx=W.x1-r;c.kx=-Math.abs(c.kx)*.5-.6;wall=true;}
    if(nz<W.z0+r){nz=W.z0+r;c.kz=Math.abs(c.kz)*.5+.6;wall=true;}else if(nz>W.z1-r){nz=W.z1-r;c.kz=-Math.abs(c.kz)*.5-.6;wall=true;}
    if(wall){if(Math.abs(c.v)>1.5&&mine)noise(.08,140,2,.2);c.v*=-.3;c.tt=Math.min(c.tt,.3);}
    c.x=nx;c.z=nz;});
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=C[i],b=C[j];let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=r*2)continue;if(d<1e-4){dx=1;dz=0;d=1;}
    const ux=dx/d,uz=dz/d,push=(r*2-d)/2,clampX=v=>Math.max(W.x0+r,Math.min(W.x1-r,v)),clampZ=v=>Math.max(W.z0+r,Math.min(W.z1-r,v));
    a.x=clampX(a.x-ux*push);a.z=clampZ(a.z-uz*push);b.x=clampX(b.x+ux*push);b.z=clampZ(b.z+uz*push);
    const rel=(-Math.sin(a.h)*a.v+a.kx+Math.sin(b.h)*b.v-b.kx)*ux+(-Math.cos(a.h)*a.v+a.kz+Math.cos(b.h)*b.v-b.kz)*uz;
    if(rel<.7)continue;const J=rel*.55+1.1;a.kx-=ux*J;a.kz-=uz*J;b.kx+=ux*J;b.kz+=uz*J;a.v*=.35;b.v*=.35;
    if(rel<1.6||bumpClock-Math.max(a.hitAt,b.hitAt)<1)continue;a.hitAt=b.hitAt=bumpClock;                 // one bump, not one per frame while they are still touching
    noise(.1,170,2,.4*hear((a.x+b.x)/2,(a.z+b.z)/2,20));const me=B.on&&i===0,o=me?b:null,who=b.n||a.n;
    if(me){B.score+=o.n?2:1;if(o.n&&!o.n.react&&Math.random()<.6)react(o.n,o.n.o.kid?['哈哈哈，再來！','哇！被撞到了！','換我撞你！'][B.score%3]:['哎呀，你撞我！','哈哈，好玩。','看我的！'][B.score%3],1.5,null);}
    else if(who&&!who.react&&Math.random()<.3&&Math.hypot(who.pos.x-pos.x,who.pos.z-pos.z)<16)react(who,['碰！','哈哈哈！','撞到了！'][Math.floor(Math.random()*3)],1.2,null);}
  C.forEach((c,i)=>{c.g.position.set(c.x,.06,c.z);c.g.rotation.y=c.h;const n=c.n;if(!n)return;const A=ACT['bump'+i];
    A.an[0]=c.x+Math.sin(c.h)*.08;A.an[1]=.52;A.an[2]=c.z+Math.cos(c.h)*.08;A.yaw=c.h+Math.PI;n.pos.x=A.an[0];n.pos.z=A.an[2];n.y=A.an[1];});   // the driver goes exactly where the car goes
  C.forEach((c,i)=>{if(i&&!c.n){const A=ACT['bump'+i];A.an[0]=c.x;A.an[2]=c.z;A.yaw=c.h+Math.PI;}});
  if(!B.on)return;const c=C[0];B.t-=dt;yaw=c.h;pos.x=W.gx;pos.z=W.gz;vel.x=vel.z=0;
  camera.position.set(c.x+Math.sin(c.h)*.1,1.12,c.z+Math.cos(c.h)*.1);camera.rotation.set(-.12+pitch*.3,c.h,0);camera.updateMatrixWorld();
  if(B.t<=0&&!B.busy)bumpEnd(true);}
// --- shake hands: after three dog biscuits (ever) the dog has learned it. Stand right next to it and the action appears ---
const PAW_LEARN=3;
function pawOk(){const d=pets[0];return !!d&&!ride&&!onBus&&!seat&&!aloft&&!d.lost&&!d.inCar&&!d.carry&&!d.scare&&!(d.pawT>0)&&(stats.dogTreat||0)>=PAW_LEARN&&Math.hypot(d.x-pos.x,d.z-pos.z)<2.2;}
function dogShake(){if(!pawOk())return false;const d=pets[0],o=d.owner;d.pawT=2.4;d.rest=Math.max(d.rest||0,3);d.h=Math.atan2(-(pos.z-d.z),pos.x-d.x);d.mood='在跟你握手';bark(d);
  emote='five';emoteT=1.1;fiveArm=-.95;stats.dogShake=(stats.dogShake||0)+1;const first=d.pawDay!==day;d.pawDay=day;
  if(first&&o&&!o.hidden&&!o.lie&&!o.react&&Math.hypot(o.pos.x-d.x,o.pos.z-d.z)<12){o.like=Math.min(5,o.like+.2);stats.dogShakeSeen=(stats.dogShakeSeen||0)+1;react(o,d.name+'會握手了？是你教的嗎？好厲害！',2.6,'wave');}
  say('🐾 '+d.name+'坐下來，把一隻前腳搭在你手上。好乖！');actKey='';return true;}
ACTS.paw=['🐾 跟小黃握手',()=>dogShake()];
// --- second trick, after six biscuits: spin on the spot. A child close by is delighted ---
const SPIN_LEARN=6;
function spinOk(){const d=pets[0];return pawOk()&&(stats.dogTreat||0)>=SPIN_LEARN&&!(d.spin>0);}
function dogSpin(){if(!spinOk())return false;const d=pets[0];d.spin=1;d.happy=2.2;d.rest=Math.max(d.rest||0,2.5);d.mood='在轉圈圈給你看';bark(d);stats.dogSpin=(stats.dogSpin||0)+1;
  for(const k of people){if(!k.o.kid||k.hidden||k.lie||k.react||Math.hypot(k.pos.x-d.x,k.pos.z-d.z)>8)continue;react(k,'哇，'+d.name+'會轉圈圈！好厲害！',2.2,'wave');k.mood=Math.min(1,k.mood+.08);if(k.dogSpinDay!==day){k.dogSpinDay=day;k.like=Math.min(5,k.like+.1);}stats.dogSpinKid=(stats.dogSpinKid||0)+1;break;}
  say('🐾 你用手畫一個圈，'+d.name+'開心地原地轉了一圈！');actKey='';return true;}
ACTS.spin=['🐾 叫小黃轉圈圈',()=>dogSpin()];
