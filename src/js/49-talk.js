/* ---------- talking, favours, money ---------- */
// Click a person to talk. You can say hello, ask what they are doing, offer help (they may give you a job),
// or give them a drink. Jobs pay money; being kind raises your name on the street, being a nuisance lowers it.
let cash=60,rep=0,drinks=0,stam=1,quest=null,talkN=null,mainDone=0,mainStage=0;const food={egg:0,bento:0,dish:0};   // food bought at the kiosk waits in the backpack: eat it later or give it to someone hungry
// heat: how much trouble you are in right now (0 to 3 stars). Each time you hit or scare someone it goes up;
// the patrol officer then comes after you, faster the more stars you have. Stay out of trouble for a while and it fades.
let heat=0,heatAt=0,saveNo=0;
function addRep(d){rep=Math.max(-9,Math.min(20,rep+d));if(d<0){heat=Math.min(3,heat+1);heatWhy='';heatAt=performance.now();say('有人看到了！巡邏員會來找你。'+'★'.repeat(heat));}}
let owedBank=0;function payOwed(due,quiet){const c=Math.min(cash,due),b=Math.min(bank,Math.max(0,due-c));cash-=c;bank-=b;owedBank=b;if(b){stats.bankFine=(stats.bankFine||0)+b;if(!quiet)setTimeout(()=>say('🏦 身上的錢不夠，$'+b+' 從你的戶頭扣。',true),1800);}return c+b;}   // money you owe (a fine, a dent, a bump): pocket first, then the account
function fine(n){const h=heat,first=h===1&&!stats.fined&&!stats.guardWarn,amt=first?0:payOwed(25*heat,true),fromBank=first?0:owedBank;heat=0;sfxBump();   // not enough in your pocket: the rest comes out of your account; the very first time, one star, only a talking-to
  if(first)stats.guardWarn=1;else stats.fined=(stats.fined||0)+1;const why=heatWhy==='speed'?'有人打電話說你開快車，嚇到走路的人。':heatWhy==='horn'?'有人說你半夜在街上按喇叭，把鄰居吵醒了。':heatWhy==='walk'?'有人看到你把車開上人行道。':'';heatWhy='';
  showTalk(n,why+'請注意安全，不要嚇到別人。'+(amt?'這次罰你 $'+amt+'。'+(fromBank?'（身上的錢不夠，$'+fromBank+' 從你的戶頭扣。）':''):first?'你是第一次，這次先口頭警告就好，不罰錢。':'這次先警告你。'),[['對不起，我會小心',closeTalk]]);
  say('你被巡邏員攔下來了（'+'★'.repeat(h)+'）'+(amt?'，罰了 $'+amt+'。':'。'));}
// --- the patrol car: with two stars or more while you are driving, it comes after you with its lights and siren going. Stop and you get a ticket; outrun it for long enough and it gives up (the stars stay). ---
const pcar=(function(){const m=carMesh(0xf1f0ea,'sedan');m.g.visible=false;m.rider.visible=true;const navy=new THREE.MeshStandardMaterial({color:0x1f2a44,roughness:.5}),red=new THREE.MeshBasicMaterial({color:0x330808}),blue=new THREE.MeshBasicMaterial({color:0x081433});
  const add3=(w,h,d,mat,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(x,y,z);m.g.add(b);return b;};
  add3(2.5,.2,1.8,navy,-.2,.7,0);add3(.24,.07,1.1,navy,m.roofX,m.roofY+.03,0);add3(.2,.1,.46,red,m.roofX,m.roofY+.1,-.3);add3(.2,.1,.46,blue,m.roofX,m.roofY+.1,.3);   // a navy band along the doors and a light bar on the roof
  return Object.assign(m,{x:0,z:0,h:0,v:0,on:false,lost:0,stopT:0,sir:0,doneT:0,offAt:-1e9,red,blue});})();
function ticket(){const amt=Math.min(cash,40*heat),h=heat;heat=0;cash-=amt;sfxBump();stats.tickets=(stats.tickets||0)+1;pcar.doneT=3;
  say('🚨 巡邏員下車開了一張罰單（'+'★'.repeat(h)+'）：'+(amt?'罰款 $'+amt+'。':'你身上沒錢，這次先警告。')+'「開車請遵守規則。」');}
// --- an ambulance: every few minutes one races down the middle of the main street with its siren going and its lights flashing.
//     Cars in both directions slow right down to let it through; people nearby stop and look ---
const amb=(function(){const m=carMesh(0xf6f6f2,'van');m.g.visible=false;m.rider.visible=true;const redS=new THREE.MeshStandardMaterial({color:0xd0202a,roughness:.5}),
  r1=new THREE.MeshBasicMaterial({color:0x330808}),r2=new THREE.MeshBasicMaterial({color:0x330808});const add3=(w,h,d,mat,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(x,y,z);m.g.add(b);return b;};
  add3(3.9,.16,2.02,redS,-.1,.78,0);add3(.08,.36,.36,redS,-1.9,1.3,0);add3(.08,.36,.1,redS,-1.92,1.3,0).scale.set(1,.28,3.6);   // a red band, and a cross on the back
  add3(.24,.12,.46,r1,m.roofX+.6,m.roofY+.08,-.3);add3(.24,.12,.46,r2,m.roofX+.6,m.roofY+.08,.3);
  return Object.assign(m,{x:0,z:0,h:0,v:0,on:false,next:rnd(150,300),dir:1,r1,r2,sirT:0,seen:false});})();
// a U-turn in the road: half a circle toward whichever side of the street has more room, as wide as the road lets it (about 3 s)
function ambUturn(c){const S=WORLD.street,mid=(S.z0+S.z1)/2,sg=c.z<mid?1:-1,room=sg>0?S.z1-.9-c.z:c.z-(S.z0+.9),r=Math.max(1.2,Math.min(2.8,room/2));
  c.turn={t:0,dur:2.2+r*.5,x0:c.x,dir0:c.dir,r,sg,zc:c.z+sg*r};c.v=0;}
function ambStep(dt,t){const c=amb,S=WORLD.street;
  clinicOut(dt);
  if(c.on&&c.toClinic&&!c.turn){const T=c.toClinic,d=(CLINIC.x-c.x)*c.dir,kz=S.z0+1.25,mid=(S.z0+S.z1)/2;   // carrying someone: pulls in at the kerb right by the clinic's doors
    if(T.stop>0){c.v=0;T.stop-=dt;if(T.stop<=0){const n=T.n;c.toClinic=null;c.v=6;CLINIC.out.push({n,t:60});stats.clinicIn=(stats.clinicIn||0)+1;}}
    else if(d<.6){c.v=Math.max(0,c.v-20*dt);if(c.v<.5){c.v=0;T.stop=5;sfxDoor(c.x,c.z);stats.ambClinic=(stats.ambClinic||0)+1;if(Math.hypot(c.x-pos.x,c.z-pos.z)<45)say('🏥 救護車停在夕陽診所門口，救護人員把'+T.n.o.name+'推進診所裡檢查。');}}
    else c.v=Math.min(12,Math.max(3,d*.7));
    c.z+=((d<35?kz:mid)-c.z)*Math.min(1,dt*1.2);}
  else if(c.on&&!c.forN&&!c.dodge){const mid=(S.z0+S.z1)/2;c.z+=(mid-c.z)*Math.min(1,dt*.8);}                                   // back out into the middle of the road
  if(!c.on){c.next-=dt;if(c.next>0||clock<6.5||clock>23)return;c.next=rnd(300,600);c.dir=Math.random()<.5?1:-1;c.x=c.dir>0?-75:120;c.z=(S.z0+S.z1)/2;c.h=c.dir>0?0:Math.PI;c.v=12;c.on=true;c.g.visible=true;c.seen=false;c.cap=12;c.blkT=0;c.blkSaid=0;c.dodge=false;c.pd0=0;return;}
  const fl=Math.floor(t*6)%2;c.r1.color.setRGB(fl?4:.2,.02,.02);c.r2.color.setRGB(fl?.2:4,.02,.02);
  if(c.turn){const T=c.turn;T.t+=dt;const k=Math.min(1,T.t/T.dur),a=(1-Math.cos(k*Math.PI))/2*Math.PI;   // halfway through a U-turn: round a half circle, slow at both ends
    c.x=T.x0+T.dir0*T.r*Math.sin(a);c.z=T.zc-T.sg*T.r*Math.cos(a);c.h=Math.atan2(-T.sg*Math.sin(a),T.dir0*Math.cos(a));c.v=0;
    c.g.position.set(c.x,0,c.z);c.g.rotation.y=c.h;c.wheels&&c.wheels.forEach(w=>w.rotation.z-=T.r*Math.PI/T.dur*dt/.34);
    for(const q of cars){if(!q.on||q===c)continue;const qx=q.X==null?q.x:q.X,qz=q.Z==null?q.z:q.Z,dx=c.x-qx,dz=c.z-qz,dd=Math.hypot(dx,dz);if(dd>20||Math.abs(qz-c.z)>6)continue;   // the cars coming up to it stop and wait for it to finish turning
      const h=q.g.rotation.y;if(dx*Math.cos(h)-dz*Math.sin(h)<1)continue;if(!(q.hold>0)){T.held=(T.held||0)+1;stats.ambTurnWait=(stats.ambTurnWait||0)+1;}q.hold=Math.max(q.hold||0,.3);}
    if(T.held&&!T.said&&Math.hypot(c.x-pos.x,c.z-pos.z)<40){T.said=true;say('🚑 救護車在馬路上掉頭，旁邊的車都停下來等它轉好。');}
    if(k>=1){c.turn=null;c.dir=-T.dir0;c.h=c.dir>0?0:Math.PI;c.v=2;c.cap=4;stats.ambTurn=(stats.ambTurn||0)+1;}
    c.sirT-=dt;if(c.sirT<=0){c.sirT=.42;tone(Math.floor(t/.42)%2?960:740,.4,.13*hear(c.x,c.z,70),'sawtooth');}return;}
  if(c.forN){const n=c.forN,d=(n.pos.x-c.x)*c.dir;if(c.stopT>0){c.v=0;c.stopT-=dt;if(c.stopT<=0){n.hidden=true;n.faint=false;n.ambOn=false;faintWho=null;c.forN=null;c.v=12;addRep(1);stats.firstAid=(stats.firstAid||0)+1;
        say('救護人員把'+n.o.name+'扶上救護車，送去夕陽診所檢查。你做得很好！（名聲 +1）');
        if(CLINIC.x!=null){n.inClinic=true;c.toClinic={n,stop:0};if((CLINIC.x-c.x)*c.dir<0)ambUturn(c);}   // the clinic is back the way it came: it turns round in the road
        else setTimeout(()=>{const H=houses[n.home];if(H){const r=H.rooms[0];n.pos.set(r.cx,0,r.cz);}n.hidden=false;n.like=Math.min(5,n.like+2);},60000);}}
    else if(d<3){c.v=Math.max(0,c.v-20*dt);if(c.v<.5){c.v=0;c.stopT=4;sfxDoor(c.x,c.z);}}else c.v=Math.min(12,Math.max(4,d*.8));}
  if(c.cap!=null)c.v=Math.min(c.v,c.cap);
  c.x+=c.dir*c.v*dt;c.g.position.set(c.x,0,c.z);c.g.rotation.y=c.h;c.wheels&&c.wheels.forEach(w=>w.rotation.z-=c.v*dt/.34);
  c.sirT-=dt;const near=hear(c.x,c.z,70);if(c.sirT<=0){c.sirT=.42;const hi=Math.floor(t/.42)%2;tone(hi?960:740,.4,.13*near,'sawtooth');}
  let vt=12;for(const k of cars){if(!k.on||k.bus&&k.dwell>0)continue;const kx=k.X==null?k.x:k.X,kz=k.Z==null?k.z:k.Z,d=(kx-c.x)*c.dir;if(d>-7&&d<40&&Math.abs(k.z-c.z)<6)k.yieldT=.4;   // everyone ahead, both ways, pulls over to the kerb and lets it by
    if(d>2&&d<13&&k.v>.3&&Math.abs(kz-c.z)-k.hw<.95)vt=Math.min(vt,d<6.5?0:5);}                                       // a car that has not got out of the way yet: the ambulance eases off rather than drive through it
  for(const n of people){if(n.hidden||n===c.forN)continue;const d=(n.pos.x-c.x)*c.dir;if(d>1&&d<18&&Math.abs(n.pos.z-c.z)<1.5&&!roomAt(n.pos.x,n.pos.z))vt=Math.min(vt,Math.max(0,(d-4)*1.6));}   // someone crossing in front: it waits for them
  {const out=!myRoom()&&!aloft&&!onBus&&!(ride&&ride.S.water),px=ride?ride.x:pos.x,pz=ride?ride.z:pos.z,pd=(px-c.x)*c.dir,lat=Math.abs(pz-c.z),hw=ride?ride.S.R:.3,inWay=out&&pd>1&&pd<18&&lat-hw<1.2;   // you, in the middle of the road in front of it
    // stuck behind you for 10 s (you may be boxed in by the cars that pulled up for it): it steers round you and creeps past
    c.dodge=out&&c.blkT>10&&pd>-6&&pd<18&&lat<3.5;
    if(c.dodge){const tz=Math.max(S.z0+.9,Math.min(S.z1-.9,pz+(pz<(S.z0+S.z1)/2?2.1:-2.1)));c.z+=(tz-c.z)*Math.min(1,dt*2);
      if(c.blkSaid<3){c.blkSaid=3;say('🚑 救護車繞過你，從旁邊慢慢開過去了。');}
      vt=Math.min(vt,lat-hw>=.8?3:0);}
    else if(inWay)vt=Math.min(vt,Math.max(0,(pd-(ride?ride.S.len:0)-4)*1.6));
    if(inWay&&c.v<1.5){c.blkT=(c.blkT||0)+dt;if(!c.blkSaid){c.blkSaid=1;sfxHonk(c.x,c.z);say('🚑 你擋到救護車了！快讓到路邊！',true);}
      if(c.blkT>7&&c.blkSaid<2){c.blkSaid=2;stats.ambBlock=(stats.ambBlock||0)+1;addRep(-1);say('🚑 你擋住救護車太久了，被記了一顆星。'+'★'.repeat(heat));}}
    if(out&&ride&&c.pd0>0&&pd<=0&&!c.blkSaid&&lat<9){const sp=Math.abs(ride.v||0);if(lat>=2.3&&sp<2.5){stats.ambYield=(stats.ambYield||0)+1;const first=c.thankDay!==day;c.thankDay=day;if(first)addRep(1);
        say('🚑 你靠邊停下來讓救護車先過，救護車司機跟你揮手說謝謝！'+(first?'（名聲 +1，一天一次）':''));}}
    c.pd0=out?pd:0;}
  c.cap=Math.max(0,(c.cap==null?12:c.cap)+Math.max(-16*dt,Math.min(6*dt,vt-(c.cap==null?12:c.cap))));if(c.forN||c.toClinic)c.v=Math.min(c.v,c.cap);else c.v=c.cap;
  if(!c.seen&&Math.hypot(c.x-pos.x,c.z-pos.z)<30){c.seen=true;say(ride?'🚑 救護車來了！慢下來，讓它先過。':'🚑 喔咿喔咿——救護車開過去了。',true);
    for(const n of people)if(!n.hidden&&!n.react&&!n.lie&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-c.x,n.pos.z-c.z)<25&&Math.random()<.5)react(n,n.o.kid?'哇，救護車！':['救護車…希望大家都平安。','是救護車，讓一讓。'][Math.floor(Math.random()*2)],1.8,null);}
  if(c.x<-80||c.x>125){c.on=false;c.g.visible=false;}}
// a minute (game time) after the ambulance took them in, the patient walks out of the clinic's doors, says they are fine, and goes on with their day
function clinicOut(dt){for(let i=CLINIC.out.length-1;i>=0;i--){const q=CLINIC.out[i];q.t-=dt;if(q.t>0)continue;CLINIC.out.splice(i,1);const n=q.n,D=CLINIC.door;n.inClinic=false;
    n.pos.set(D[0],0,D[1]);n.root.position.set(D[0],n.stand,D[1]);n.hidden=false;n.root.visible=true;n.tag.hidden=false;n.like=Math.min(5,n.like+2);n.yaw=0;begin(n);stats.clinicOut=(stats.clinicOut||0)+1;
    react(n,'醫生說沒事了，休息一下就好。謝謝大家幫忙！',3,'wave');if(Math.hypot(D[0]-pos.x,D[1]-pos.z)<40)say('🏥 '+n.o.name+'從夕陽診所走出來了，看起來好多了。');}}
// --- the parcel courier: now and then the driver of a car that has drawn in to the kerb gets out with a box, walks along the pavement and up the garden path,
//     leaves it by the front door and goes back to the car, which waits. Someone at home takes the parcel in a little later ---
const COURIER={n:null,car:null,H:null,path:null,i:0,st:0,t:0,box:null,ph:0,x:0,z:0,yaw:0},PARCELS=[];
function courierMake(){const n=makePerson(person('送貨員小凱',1.74,0xdcab85,0x1e1612,0xe8862a,0x2b3344,0x18181c,false,null,null,.8,.5,{}));COURIER.hit=interact.pop();COURIER.hit.userData={tip:'點一下：跟送貨員小凱說話',act:()=>courierTalk()};n.root.visible=false;n.tag.hidden=true;
  const b=parcelMesh();b.position.set(0,1.06-n.stand,.36);n.root.add(b);COURIER.box=b;COURIER.n=n;return n;}
function parcelMesh(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.36,.26,.3),new THREE.MeshStandardMaterial({color:0xb98b56,roughness:.9})),tp=new THREE.Mesh(new THREE.BoxGeometry(.37,.265,.06),new THREE.MeshStandardMaterial({color:0xe9dcc0,roughness:.7}));
  b.castShadow=true;g.add(b,tp);return g;}
const HOME1=houses.find(H=>H.no===1),ORDER_FEE=10;let mailOrder=null;
function myHome(){const HS=houses.find(H=>H.lot.forSale);return(homeOwned||homeRented)&&HS&&HS.front&&Math.abs(HS.front.dz)>.5?HS:HOME1;}   // where your parcels go: the house you bought or rent, else no. 1
const orderHome=O=>O&&houses[O.h]||myHome(),mineAt=()=>{const P=PARCELS.find(q=>q.mine);return P?P.H:myHome();};                                   // mailOrder: something you bought on the phone, on its way: {g: which of GOODS, t: seconds until a van sets off with it, late, car}
function parcelAt(H){const f=H.front,m=parcelMesh();m.position.set(f.x+f.dx*.35-f.dz*.98,.13,f.z+f.dz*.35+f.dx*.98);m.rotation.y=Math.atan2(f.dx,f.dz)+.2;scene.add(m);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.5,.4,.45),new THREE.MeshBasicMaterial({visible:false}));m.add(hit);interact.push(hit);const P={H,m,hit,t:0};PARCELS.push(P);H.parcel=P;return P;}
function parcelGone(P){scene.remove(P.m);const k=interact.indexOf(P.hit);if(k>=0)interact.splice(k,1);const i=PARCELS.indexOf(P);if(i>=0)PARCELS.splice(i,1);if(P.H.parcel===P)P.H.parcel=null;}
function mineParcel(g,H){const P=parcelAt(H||myHome());P.mine=true;P.g=g;P.hit.userData={get tip(){return'點一下：拆開你的包裹（'+GOODS[g][0]+'）'+(P.wet>.5?'——箱子淋濕了':'');},act:()=>openParcel(P)};stats.ordersCame=(stats.ordersCame||0)+1;return P;}
function openParcel(P){if(Math.hypot(P.m.position.x-pos.x,P.m.position.z-pos.z)>3.2){say('走近一點才能拆包裹。');return;}const G=GOODS[P.g],wet=P.wet>.5;parcelGone(P);G[2]();sfxCoin();stats.parcelOpen=(stats.parcelOpen||0)+1;
  say('📦 你拆開包裹：是你訂的「'+G[0]+'」！'+(wet?'箱子淋得濕答答的，還好裡面沒事。':'')+(/^家裡的/.test(G[0])?'（已經擺進家裡了）':'（放進背包了）'));saveGame();}
function orderMenu(line){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='📦 夕陽網購';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  const mine=PARCELS.find(P=>P.mine),L=GOODS.map((G,i)=>[G,i]).filter(q=>q[0][3]&&!q[0][3]());
  p.textContent=line||(mailOrder?'你訂的「'+GOODS[mailOrder.g][0]+'」正在路上，送到再訂下一樣。':mine?'你的包裹「'+GOODS[mine.g][0]+'」已經在 '+mine.H.no+' 號門口了，先去拆開吧。':L.length?'要訂什麼？送貨員會開車送到 '+myHome().no+' 號（你家）門口。（價錢已經加上運費 $'+ORDER_FEE+'）':'店裡的東西你都有了，沒有可以訂的。');
  if(!mailOrder&&!mine)for(const q of L){const G=q[0],cost=G[1]+ORDER_FEE;add(G[0]+' $'+cost,()=>{if(cardShort(cost)){orderMenu('錢不夠（要 $'+cost+'）。先去打工賺錢吧。');return;}
      cash-=cost;stCash=cash;mailOrder={g:q[1],h:myHome().id,t:rnd(40,90),late:0,car:null};stats.orders=(stats.orders||0)+1;sfxCoin();saveGame();orderMenu('訂好了：「'+G[0]+'」（$'+cost+'）。大約一兩分鐘後，送貨員會開車送到 '+myHome().no+' 號門口。');});}
  add('回手機',()=>{phoneMenu();});add('關掉',()=>{el.hidden=true;});}
const KEPT=[];let keptRepDay=-1;                                                                         // KEPT: parcels you are looking after for neighbours who were out: {h: house index, no, wet}
function parcelTaken(n){const H=houses[n.home],P=H&&H.parcel;if(!P||P.mine)return;const wet=P.wet>.5;parcelGone(P);stats.parcelIn=(stats.parcelIn||0)+1;stats.parcelWalk=(stats.parcelWalk||0)+1;if(wet)stats.parcelWet=(stats.parcelWet||0)+1;n.mood=Math.max(0,Math.min(1,n.mood+(wet?-.06:.08)));
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<12)react(n,wet?'哎呀，包裹都淋濕了……希望裡面沒事。':n.o.playful>.5?'耶，包裹到了！來看看是什麼。':'喔，我的包裹到了！',2.2,null);}
for(const H of houses){const f=H.front;if(!f||H.no===1||H.lot.tpl==='shop'||H.lot.forSale)continue;const ax=f.x+f.dx*1.0-f.dz*.45,az=f.z+f.dz*1.0+f.dx*.45,px=f.x+f.dx*.35-f.dz*.98,pz=f.z+f.dz*.35+f.dx*.98;   // where someone stands to pick a parcel up from beside their front door
  ACT['parcel'+H.id]={type:'parcel',ap:[ax,az],yaw:Math.atan2(px-ax,pz-az),pose:'pickup',label:'在門口拿包裹',house:H.id,owner:-1800-H.id,room:null};}
function parcelHome(H){return people.some(n=>n.home===H.id&&!n.hidden&&!n.visitor&&inHouse(n,H));}
function parcelTip(P){return parcelHome(P.H)?'包裹：'+P.H.no+' 號的'+(P.wet>.5?'，淋得濕答答的':'')+'（家裡有人，等一下就會出來拿）':'點一下：'+P.H.no+' 號沒人在家，幫他們把包裹先收著'+(rainOn?'（下雨了，包裹快淋濕了）':'');}
function parcelKeep(P){if(Math.hypot(P.m.position.x-pos.x,P.m.position.z-pos.z)>3.2){say('走近一點才拿得到包裹。');return;}
  if(parcelHome(P.H)){say(P.H.no+' 號家裡有人，他們等一下就會出來拿，不用幫忙收。');return;}if(KEPT.length>=2){say('你已經幫忙收著兩個包裹了，先交給鄰居再來吧。');return;}
  parcelGone(P);KEPT.push({h:P.H.id,no:P.H.no,wet:!!rainOn&&!(P.wet>.5),soaked:P.wet>.5});stats.parcelKeep=(stats.parcelKeep||0)+1;say('📦 你幫 '+P.H.no+' 號把包裹收著了。等他們回家，走到那一家的大人旁邊就會交給對方。');saveGame();}
function orderSave(){const mine=PARCELS.find(P=>P.mine);return mailOrder?{g:mailOrder.g,h:mailOrder.h,t:Math.max(0,mailOrder.t)}:mine?{g:mine.g,h:mine.H.id,door:1}:null;}
function orderLoad(o){if(!o||!GOODS[o.g])return;const OH=houses[o.h]&&houses[o.h].front?houses[o.h]:HOME1;if(o.door)mineParcel(o.g,OH);else mailOrder={g:o.g,h:OH.id,t:o.t||0,late:0,car:null};}
function orderCarPick(c,name){const O=mailOrder;if(!O||O.t>0||O.car&&O.car.on&&O.car.orderCar)return;const f=orderHome(O).front,S=WORLD.street,want=f.z>(S.z0+S.z1)/2?'east':'west';if(name!==want)return;   // the next ordinary car going the right way is the delivery van
  const dir=want==='east'?1:-1;let x=f.x+dir*2.1;if(x>-4.5&&x<8.5)x=dir>0?8.6:-4.6;c.parkX=x;c.orderCar=true;O.car=c;}
function courierTalk(line){const C=COURIER;if(!C.car||!C.n||!C.n.root.visible)return;if(Math.hypot(C.x-pos.x,C.z-pos.z)>4){say('走近一點再跟送貨員說話。');return;}
  C.hold=5;const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='📦 送貨員小凱';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  const carrying=C.box.visible&&C.st===1,back=()=>{C.box.visible=false;C.st=3;C.i=Math.max(0,C.i-1);};
  p.textContent=line||(!C.box.visible?'「送完了，我要趕下一家囉！」':C.mine?'「你好！我在送 '+C.H.no+' 號的包裹，是你家嗎？」':'「你好！我在送 '+C.H.no+' 號的包裹。」');
  if(carrying&&C.mine&&mailOrder)add('那是我訂的，直接給我吧',()=>{const G=GOODS[mailOrder.g];C.car.orderCar=false;mailOrder=null;G[2]();back();stats.parcelHand=(stats.parcelHand||0)+1;stats.ordersCame=(stats.ordersCame||0)+1;sfxCoin();saveGame();
    courierTalk('「原來是你訂的！來，請收好。」你拿到了「'+G[0]+'」。');});
  if(carrying&&!C.mine&&!parcelHome(C.H)&&KEPT.length<2)add(C.H.no+' 號沒人在家，我幫他們代收',()=>{KEPT.push({h:C.H.id,no:C.H.no,wet:!!rainOn});back();stats.parcelKeep=(stats.parcelKeep||0)+1;saveGame();
    courierTalk('「太好了，那就麻煩你轉交囉，謝謝！」（你幫 '+C.H.no+' 號收著包裹了）');});
  add('辛苦了！',()=>{el.hidden=true;C.hold=.8;stats.courierHi=(stats.courierHi||0)+1;say('送貨員小凱：「謝謝！你人真好。」');});
  add('沒事，你忙',()=>{el.hidden=true;C.hold=.3;});}
function courierStep(dt,t){const C=COURIER,S=WORLD.street,mid=(S.z0+S.z1)/2;
  if(KEPT.length&&!ride&&!onBus)for(let i=KEPT.length-1;i>=0;i--){const K=KEPT[i],n=people.find(m=>m.home===K.h&&!m.o.kid&&!m.visitor&&!m.hidden&&!m.lie&&!m.react&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<3.5&&!roomAt(m.pos.x,m.pos.z)===!myRoom());if(!n)continue;   // you meet someone from that house: here you are
    KEPT.splice(i,1);const first=keptRepDay!==day;keptRepDay=day;n.like=Math.min(5,n.like+.8);n.mood=Math.min(1,n.mood+.1);if(first)addRep(1);stats.parcelGiven=(stats.parcelGiven||0)+1;sfxCoin();
    react(n,K.soaked?'謝謝你幫我收著！雖然已經淋濕了，還是謝謝你。':K.wet?'下雨還幫我把包裹收起來，真是太謝謝你了！':'啊，是我的包裹！謝謝你幫我收著！',2.8,'wave');n.react.at={pos};say('📦 你把包裹交給'+n.o.name+'了。（好感上升'+(first?'，名聲 +1，一天一次':'')+'）');saveGame();}
  if(mailOrder){const O=mailOrder;if(O.t>0)O.t-=dt;else{O.late+=dt;if(O.car&&O.car.on&&O.car.dwellP>0&&C.car!==O.car)O.car.dwellP=Math.max(O.car.dwellP,4);                 // the van waits if the courier is still busy elsewhere
      if(O.late>150&&!(O.car&&C.car===O.car)){if(O.car)O.car.orderCar=false;mailOrder=null;const OH=orderHome(O);mineParcel(O.g,OH);say('📦 你訂的「'+GOODS[O.g][0]+'」已經放在 '+OH.no+' 號（你家）門口了。');}}}   // no van could come (night, storm, empty road): it turns up anyway
  for(let i=PARCELS.length-1;i>=0;i--){const P=PARCELS[i];{const w0=P.wet||0;P.wet=Math.max(0,Math.min(1,w0+(rainOn?dt/30:-dt/120)));if((P.wet>.5)!==(w0>.5))P.m.children[0].material.color.setHex(P.wet>.5?0x6b4f30:0xb98b56);}   // left out in the rain, the box soaks through and goes dark; it dries slowly afterwards
    if(P.mine)continue;P.t-=dt;if(P.t>0)continue;P.ready=true;                        // the bell has been heard: a grown-up who is in walks to the door for it (51-minds: the 'parcel' goal)
    if(people.some(n=>n.home===P.H.id&&n.goal&&n.goal.id==='parcel')){P.wait=0;continue;}P.wait=(P.wait||0)+dt;if(P.wait<60)continue;P.wait=40;     // nobody free to come (only children in, say): after a minute it is just taken in
    const who=people.find(n=>n.home===P.H.id&&!n.hidden&&!n.visitor&&!n.lie&&inHouse(n,P.H));if(!who)continue;
    parcelGone(P);stats.parcelIn=(stats.parcelIn||0)+1;if(!who.react&&Math.hypot(who.pos.x-pos.x,who.pos.z-pos.z)<12)react(who,who.o.kid?'包裹來了！是我的嗎？':'喔，我的包裹到了！',2.2,null);}
  if(!C.car){for(const c of cars){if(!c.on||!(c.dwellP>3)||c.courier===c.parkX)continue;c.courier=c.parkX;                                   // one decision each time a car draws in
      const mine=!!c.orderCar&&!!mailOrder&&mailOrder.car===c;if(!mine&&(clock<7.5||clock>20.5||Math.random()>(C.sure?1:.6)))continue;
      const cz=c.Z==null?c.z:c.Z,cx=c.X==null?c.x:c.X,south=cz>mid;let best=mine?orderHome(mailOrder):null,bd=14;
      if(!mine)for(const H of houses){const f=H.front;if(!f||Math.abs(f.dz)<.5||H.parcel||H.no===1||H.lot.tpl==='shop'||H.lot.forSale||(f.z>mid)!==south)continue;const d=Math.abs(f.x-cx);if(d<bd){bd=d;best=H;}}
      if(!best)continue;const f=best.front,wz=south?S.z1+.9:S.z0-.9,n=C.n||courierMake();
      C.car=c;C.H=best;C.mine=mine;C.path=[[cx,wz],[f.x,wz],[f.x+f.dx*.95,f.z+f.dz*.95]];C.i=0;C.st=1;C.x=cx;C.z=south?S.z1+.25:S.z0-.25;n.root.visible=true;C.box.visible=true;C.hold=0;if(!interact.includes(C.hit))interact.push(C.hit);sfxDoor(cx,cz);stats.courierOut=(stats.courierOut||0)+1;break;}
    if(!C.car)return;}
  const n=C.n,c=C.car,J=n.J;if(c.on&&c.dwellP>0)c.dwellP=Math.max(c.dwellP,1.5);                                                          // the car waits for its driver
  let walk=false,bend=0;
  if(C.hold>0){C.hold-=dt;C.yaw=Math.atan2(pos.x-C.x,pos.z-C.z);}                                                                          // you are talking to him: he stops and turns to you
  else if(C.st===1||C.st===3){const p=C.path[C.i],dx=p[0]-C.x,dz=p[1]-C.z,d=Math.hypot(dx,dz),stp=1.5*dt;
    if(d<=stp){C.x=p[0];C.z=p[1];C.i+=C.st===1?1:-1;if(C.st===1&&C.i>=C.path.length){C.st=2;C.t=2;}
      else if(C.st===3&&C.i<0){n.root.visible=false;n.tag.hidden=true;{const k=interact.indexOf(C.hit);if(k>=0)interact.splice(k,1);}sfxDoor(C.x,C.z);C.car=null;C.H=null;C.st=0;if(c.on&&c.dwellP>0)c.dwellP=1.2;return;}}   // back in the car, and off it goes
    else{C.x+=dx/d*stp;C.z+=dz/d*stp;C.yaw=Math.atan2(dx,dz);walk=true;}}
  else{C.t-=dt;const f=C.H.front;C.yaw=Math.atan2(-f.dx,-f.dz);bend=C.t<1.4&&C.t>.5?1:0;
    if(C.t<=.9&&C.box.visible){C.box.visible=false;tone(180,.08,.2*hear(C.x,C.z,18),'square');setTimeout(()=>tone(180,.08,.2*hear(C.x,C.z,18),'square'),160);
      if(C.mine&&mailOrder){const g=mailOrder.g;c.orderCar=false;mailOrder=null;mineParcel(g,C.H);say('📦 送貨員把你訂的「'+GOODS[g][0]+'」放在 '+C.H.no+' 號（你家）門口了，去拆開吧！');}
      else{const P=parcelAt(C.H);P.t=rnd(25,70);stats.parcels=(stats.parcels||0)+1;P.hit.userData={get tip(){return parcelTip(P);},act:()=>parcelKeep(P)};
        if(Math.hypot(C.x-pos.x,C.z-pos.z)<14)say('📦 送貨員把一個包裹放在 '+C.H.no+' 號門口，按了門鈴。',true);}}
    if(C.t<=0){C.st=3;C.i=C.path.length-2;}}
  C.ph+=walk?dt*7.2:0;const w=walk?Math.sin(C.ph):0,carry=C.box.visible,kk=1-Math.exp(-dt*12),to=(o,k,v)=>{o.rotation[k]+=(v-o.rotation[k])*kk;};
  n.root.position.set(C.x,n.stand+(walk?Math.abs(Math.cos(C.ph))*.02-.02:0),C.z);n.root.rotation.y=C.yaw;
  to(J.hl,'x',-w*.55);to(J.hr,'x',w*.55);to(J.kl,'x',walk?Math.max(0,Math.sin(C.ph+.9))*.9:bend*.5);to(J.kr,'x',walk?Math.max(0,Math.sin(C.ph+.9+Math.PI))*.9:bend*.5);
  to(J.al,'x',carry?-.8-bend*.5:w*.45);to(J.ar,'x',carry?-.8-bend*.5:-w*.45);to(J.el,'x',carry?-1.0:-.3);to(J.er,'x',carry?-1.0:-.3);to(J.spine,'x',bend?.6:.05);
  C.box.position.y=1.06-n.stand-bend*.5;liveBody(n,t,dt,walk,0,false,'n');
  pv3.set(C.x,2,C.z).project(camera);const show=Math.hypot(C.x-pos.x,C.z-pos.z)<10&&pv3.z<1&&Math.abs(pv3.x)<1.1&&Math.abs(pv3.y)<1.1&&!myRoom();n.tag.hidden=!show;
  if(show){n.tag.style.left=((pv3.x+1)/2*canvas.clientWidth)+'px';n.tag.style.top=((1-pv3.y)/2*canvas.clientHeight)+'px';const s2=n.o.name+' · '+(C.st===3?'回車上':'送包裹到 '+C.H.no+' 號');if(n.tag.textContent!==s2)n.tag.textContent=s2;}}
// --- the booth itself: a little hut with a lit window and a sign. Click it to turn yourself in (pay a fine and the stars go), hand in a wallet you found, or ask the way ---
const BOOTH={x:8.8,z:2.4};   // back from the kerb, so your car can pull straight out past it
const booth=(function(){const pc=cur;cur=scene;const B=BOOTH,wall=new THREE.MeshStandardMaterial({color:0xe8e2d2,roughness:.8}),trim=new THREE.MeshStandardMaterial({color:0x2c4a7a,roughness:.6}),
  glass=new THREE.MeshStandardMaterial({color:0x9fc7e6,roughness:.1,metalness:.1,emissive:0x000000});
  box(1.5,2.3,1.3,wall,B.x,1.15,B.z);box(1.62,.14,1.42,trim,B.x,2.37,B.z);box(1.1,.7,.04,glass,B.x,1.45,B.z+.66);box(1.2,.08,.12,trim,B.x,1.06,B.z+.7);
  const sc=cv(256,64),g=sc.getContext('2d');g.fillStyle='#2c4a7a';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('夕陽街巡守亭',128,34);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.32),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc)}));sign.position.set(B.x,2.08,B.z+.66);scene.add(sign);
  const lamp=new THREE.PointLight(0xfff0c8,0,6,2);lamp.position.set(B.x,2.1,B.z+1.1);scene.add(lamp);
  colliders.push([B.x-.75,B.x+.75,B.z-.65,B.z+.65]);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(1.6,2.4,1.4),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(B.x,1.2,B.z);hit.userData={tip:'點一下：巡守亭',act:()=>boothMenu()};scene.add(hit);interact.push(hit);
  cur=pc;return{glass,lamp};})();
function boothMenu(line){if(Math.hypot(pos.x-BOOTH.x,pos.z-BOOTH.z)>4){say('走近一點再跟巡守亭說話。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🏠 夕陽街巡守亭';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  const g=people.find(n=>n.guard),here=g&&!g.hidden&&Math.hypot(g.pos.x-BOOTH.x,g.pos.z-BOOTH.z)<6;
  p.textContent=line||(here?'巡邏員阿國：「有什麼事嗎？」':'巡守亭裡沒有人，桌上有一本登記簿和一支電話。（晚上 10 點以後阿國會在這裡守夜）');
  if(heat>0){const f=25*heat;add('自首：付罰款 $'+f+'，把星星清掉',()=>{if(cardShort(f)){boothMenu('你的錢不夠付罰款（要 $'+f+'）。先去打工賺錢吧。');return;}cash-=f;stCash=cash;heat=0;stats.surrender=(stats.surrender||0)+1;sfxCoin();
    boothMenu((here?'阿國：「':'你在登記簿上寫下名字，放了罰款。電話那頭的阿國說：「')+'好，知錯能改就好。以後小心一點喔。」（星星清掉了）');});}
  if(wallet.held&&wallet.n){add('把撿到的錢包交給巡守亭',()=>{const n=wallet.n;wallet.held=false;wallet.next=rnd(300,520);cash+=10;stCash=cash;n.like=Math.min(5,n.like+.8);addRep(1);stats.walletDesk=(stats.walletDesk||0)+1;
    boothMenu('「謝謝你！我會轉交給'+n.o.name+'。」（拿到 $10 的感謝金，名聲 +1）');});}
  add('問路（打開地圖）',()=>{el.hidden=true;if(!use.phone)toggleItem('phone');});
  add('沒事，謝謝',()=>{el.hidden=true;});}
function boothStep(){const night=dark>.45;booth.lamp.intensity=night?1.6:0;booth.glass.emissive.setHex(night?0x6a5a30:0x000000);}
// --- the 24-hour corner kiosk on the side street: a little shop with a lit glass front and a clerk who never closes. Handy at night when the main shop is shut ---
const KIOSK={x:61,z:16.6};
const kiosk=(function(){const pc=cur;cur=scene;const K=KIOSK,wall=new THREE.MeshStandardMaterial({color:0xf1efe8,roughness:.7}),band=new THREE.MeshStandardMaterial({color:0x2a9d6a,roughness:.5}),
  glass=new THREE.MeshStandardMaterial({color:0xcfe8f2,roughness:.08,metalness:.1,emissive:0x000000,transparent:true,opacity:.55});
  box(3.2,2.5,2.4,wall,K.x,1.25,K.z+.2);box(3.3,.36,2.5,band,K.x,2.32,K.z+.2);box(2.6,1.5,.05,glass,K.x,1.2,K.z-1.01);
  const sc=cv(256,64),g=sc.getContext('2d');g.fillStyle='#2a9d6a';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 32px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('夕陽便利亭 24H',128,34);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.32),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc)}));sign.position.set(K.x,2.32,K.z-1.06);sign.rotation.y=Math.PI;scene.add(sign);
  for(let i=0;i<4;i++)box(.55,.06,.3,new THREE.MeshStandardMaterial({color:[0xe85d4a,0xf2c14e,0x4aa3df,0x7bc96f][i],roughness:.6}),K.x-1+i*.66,.95+(i%2)*.4,K.z-.6);   // goods on the shelves behind the glass
  const light=new THREE.PointLight(0xf4fff8,0,8,2);light.position.set(K.x,1.8,K.z-1.6);scene.add(light);
  colliders.push([K.x-1.6,K.x+1.6,K.z-1,K.z+1.4]);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(3.2,2.5,2.5),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(K.x,1.25,K.z+.2);hit.userData={tip:'點一下：夕陽便利亭（24 小時）',act:()=>kioskMenu()};scene.add(hit);interact.push(hit);
  cur=pc;return{glass,light,clerk:null};})();
// --- the claw machine beside the convenience kiosk: $10 a go. The claw slides left and right; drop it on the toy that is wobbling.
// Four misses in a row and the next go is a sure thing (the owner's "guaranteed grab" note). Toys you win can be given to neighbours ---
const CLAW={x:KIOSK.x+2.45,z:KIOSK.z-.5};let plush=0;
const claw=(function(){const pc=cur;cur=scene;const C=CLAW,body=new THREE.MeshStandardMaterial({color:0xe8739a,roughness:.5}),trim=new THREE.MeshStandardMaterial({color:0xfff4d6,roughness:.5}),metal=new THREE.MeshStandardMaterial({color:0xb9bec6,roughness:.3,metalness:.7}),
  glass=new THREE.MeshStandardMaterial({color:0xdff3fa,roughness:.05,metalness:.1,transparent:true,opacity:.22,depthWrite:false});
  box(.95,.85,.85,body,C.x,.425,C.z);box(1,.28,.9,body,C.x,1.89,C.z);box(.9,.04,.8,trim,C.x,.87,C.z);box(.3,.2,.06,new THREE.MeshStandardMaterial({color:0x222228,roughness:.8}),C.x+.22,.5,C.z-.43);
  for(const sx of[-1,1])for(const sz of[-1,1])box(.05,.9,.05,trim,C.x+sx*.45,1.3,C.z+sz*.4);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.8),glass);gl.position.set(C.x,1.3,C.z);scene.add(gl);
  const sc=cv(256,64),g=sc.getContext('2d');g.fillStyle='#e8739a';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('夾娃娃 $10',128,34);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.9,.24),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc)}));sign.position.set(C.x,1.89,C.z-.46);sign.rotation.y=Math.PI;scene.add(sign);
  const toys=[],cols=[0xf2c14e,0x7bc96f,0x8ab6f2,0xf29ac0,0xffffff];
  for(let i=0;i<5;i++){const t=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:cols[i],roughness:.9}),bd=new THREE.Mesh(new THREE.SphereGeometry(.085,12,9),m),hd=new THREE.Mesh(new THREE.SphereGeometry(.062,12,9),m);hd.position.y=.115;t.add(bd,hd);
    for(const k of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.024,8,6),m);e.position.set(k*.045,.17,0);t.add(e);const eye=new THREE.Mesh(new THREE.SphereGeometry(.009,6,5),M.black);eye.position.set(k*.022,.125,-.057);t.add(eye);}
    t.userData.home=[C.x-.3+i*.15,.975,C.z+(i%2?.1:-.12)];t.position.set(t.userData.home[0],t.userData.home[1],t.userData.home[2]);scene.add(t);toys.push(t);}
  const rig=new THREE.Group(),rod=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,6),metal),head=new THREE.Group(),hub=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),metal);head.add(hub);
  for(let i=0;i<3;i++){const pr=new THREE.Mesh(new THREE.BoxGeometry(.012,.09,.012),metal),a=i*Math.PI*2/3;pr.position.set(Math.sin(a)*.045,-.05,Math.cos(a)*.045);pr.rotation.set(Math.cos(a)*.45,0,-Math.sin(a)*.45);head.add(pr);}
  rig.add(rod,head);rig.position.set(C.x,1.72,C.z);scene.add(rig);box(.86,.03,.04,metal,C.x,1.73,C.z);
  const light=new THREE.PointLight(0xffe6f2,0,4,2);light.position.set(C.x,1.6,C.z-.7);scene.add(light);
  colliders.push([C.x-.5,C.x+.5,C.z-.45,C.z+.45]);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.95,2,.85),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(C.x,1,C.z);hit.userData={tip:'點一下：夾娃娃機（一次 $10）',act:()=>clawPress()};scene.add(hit);interact.push(hit);
  cur=pc;return{rig,rod,head,toys,light,phase:'idle',x:0,dir:1,t:0,y:0,miss:0,target:0,got:null,near:false,sure:false};})();
function nearClaw(){return!ride&&!onBus&&!seat&&Math.hypot(pos.x-CLAW.x,pos.z-(CLAW.z-1.1))<1.5;}
function clawPress(){const c=claw;if(c.npc){say(c.npc.o.name+'正在夾娃娃，等對方玩完再換你。');return false;}if(c.phase==='move'){c.phase='drop';c.t=0;tone(520,.05,.1,'square');return true;}
  if(c.phase!=='idle')return false;if(ride||onBus||Math.hypot(pos.x-CLAW.x,pos.z-CLAW.z)>3.2){say('走近一點，站到夾娃娃機前面再玩。');return false;}
  if(cash<10){say('夾娃娃一次 $10，你的錢不夠。'+cashOnlyHint(10));return false;}
  cash-=10;stCash=cash;sfxCoin();stats.clawPlays=(stats.clawPlays||0)+1;c.phase='move';c.t=0;c.x=-.34;c.dir=1;c.y=0;c.got=null;c.sure=c.miss>=4;c.target=Math.floor(Math.random()*c.toys.length);actKey='';
  say('🕹️ 投了 $10。爪子在左右移動——等它到「一直抖的那隻娃娃」正上方，按 '+KEY.claw+'（或再點一下機器）放下爪子。'+(c.sure?'（保夾：這一次一定夾得到！）':''));return true;}
ACT.clawPlay={type:'claw',ap:[CLAW.x,CLAW.z-1.05],yaw:0,pose:'idle',label:'在夾娃娃 🕹️',owner:-2730,room:null,house:null};
function clawNpcStart(n){const c=claw;if(c.phase!=='idle')return false;c.phase='move';c.t=0;c.x=-.34;c.dir=1;c.y=0;c.got=null;c.sure=false;c.npc=n;c.npcDone=null;c.target=Math.floor(Math.random()*c.toys.length);c.npcAt=1.2+Math.random()*2.5;c.npcWin=Math.random()<(n.o.kid?.3:.4);stats.npcClawPlays=(stats.npcClawPlays||0)+1;return true;}
function clawStep(dt){const c=claw,C=CLAW;c.light.intensity=dark>.3?.9:0;
  if(c.phase!=='idle'){c.t+=dt;const T=c.toys[c.target];
    if(c.phase==='move'){c.x+=c.dir*.55*dt;if(c.x>.34){c.x=.34;c.dir=-1;}else if(c.x<-.34){c.x=-.34;c.dir=1;}T.rotation.z=.25*Math.sin(c.t*14);
      if(c.npc){const dx=Math.abs(C.x+c.x-T.position.x);if(c.t>9||(c.t>c.npcAt&&(c.npcWin?dx<.03:dx>.08&&dx<.2))){c.phase='drop';c.t=0;}}   // a neighbour playing: they let go when they think it is lined up
      else if(c.t>10||Math.hypot(pos.x-C.x,pos.z-C.z)>5){c.phase='drop';c.t=0;}}                 // you took too long (or walked off): it goes down by itself
    else if(c.phase==='drop'){c.y=Math.min(1,c.t/.7);if(c.t>=.7){const dx=Math.abs(C.x+c.x-T.position.x);T.rotation.z=0;c.got=c.sure||dx<.06?T:null;c.near=!c.got&&dx<.13;if(c.sure)c.x=T.position.x-C.x;c.phase='lift';c.t=0;if(!c.npc||Math.hypot(pos.x-C.x,pos.z-C.z)<14)tone(c.got?660:300,.06,.12,'square');}}
    else{c.y=Math.max(0,1-c.t/.8);if(c.got)c.got.position.set(C.x+c.x,.975+(1-c.y)*.46,C.z);else if(c.near)T.position.y=.975+Math.max(0,Math.sin(Math.min(1,c.t/.5)*Math.PI))*.12;
      if(c.t>=.8){c.phase='idle';const H=T.userData.home;T.position.set(H[0],H[1],H[2]);
        if(c.npc){if(c.got)plushHold(c.npc,c.target,60);c.npcDone={n:c.npc,res:c.got?'win':c.near?'near':'miss'};c.npc=null;c.got=null;actKey='';}
        else if(c.got){plush++;c.miss=0;stats.clawWins=(stats.clawWins||0)+1;sfxCoin();say('🧸 夾到了！娃娃掉進出口，你把它收進背包（現在有 '+plush+' 隻）。跟鄰居說話可以送給對方。');}
        else{c.miss++;stats.clawMiss=(stats.clawMiss||0)+1;sfxBump();say((c.near?'差一點點！娃娃被夾起來又滑掉了。':'爪子抓空了。')+(c.miss>=4?'機器上貼著一張紙：「保夾」——下一次一定夾得到。':'（連續 '+c.miss+' 次沒夾到；連續 4 次沒夾到，下一次保證夾到。）'));}
        c.got=null;actKey='';saveGame();}}}
  const L=.1+c.y*.48;c.rig.position.x=C.x+c.x;c.rod.scale.y=L;c.rod.position.y=-L/2;c.head.position.y=-L;}
const plushCols=[0xf2c14e,0x7bc96f,0x8ab6f2,0xf29ac0,0xffffff],plushMats=plushCols.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9})),plushGeo=[new THREE.SphereGeometry(.075,12,9),new THREE.SphereGeometry(.055,12,9),new THREE.SphereGeometry(.021,8,6),new THREE.SphereGeometry(.008,6,5)];
function plushFor(n,ci){const m=plushMats[(ci==null?n.o.name.charCodeAt(0)+day:ci)%5];if(n.toy){n.toy.children.forEach(k=>{if(!k.userData.eye)k.material=m;});return n.toy;}
  const g=new THREE.Group(),bd=new THREE.Mesh(plushGeo[0],m),hd=new THREE.Mesh(plushGeo[1],m);hd.position.y=.1;bd.castShadow=true;g.add(bd,hd);
  for(const k of[-1,1]){const e=new THREE.Mesh(plushGeo[2],m);e.position.set(k*.04,.15,0);g.add(e);const eye=new THREE.Mesh(plushGeo[3],M.black);eye.userData.eye=1;eye.position.set(k*.02,.11,.05);g.add(eye);}
  g.position.set(.02,-.3,.09);g.rotation.x=1.2;g.visible=false;n.J.er.add(g);n.toy=g;return g;}
function plushHold(n,ci,t){plushFor(n,ci);n.plushT=t||45;}
// a small bear made of the same parts (for your first-person hand and the kiosk's prize ledge)
function plushMesh(ci){const m=plushMats[ci%5],g=new THREE.Group(),bd=new THREE.Mesh(plushGeo[0],m),hd=new THREE.Mesh(plushGeo[1],m);hd.position.y=.1;g.add(bd,hd);
  for(const k of[-1,1]){const e=new THREE.Mesh(plushGeo[2],m);e.position.set(k*.04,.15,0);g.add(e);const eye=new THREE.Mesh(plushGeo[3],M.black);eye.position.set(k*.02,.11,.055);eye.scale.setScalar(1.25);g.add(eye);}const nose=new THREE.Mesh(plushGeo[3],M.black);nose.position.set(0,.095,.057);g.add(nose);return g;}
// in first person the bear you hug is at the bottom left of the view, looking up at you
const handBear=plushMesh(2);handBear.position.set(-.24,-.27,-.5);handBear.rotation.set(-.45,.45,0);handBear.scale.setScalar(.8);handBear.visible=false;hand.add(handBear);
// --- bears you sell to 小林 sit on a little ledge under the kiosk window as lottery prizes. Once a day in the afternoon a child near the kiosk
//     draws a ticket and wins one (it is the same bear: it goes from the ledge into the child's arms) ---
let kioskBears=0,kioskLotDay=-1,kioskLotT=0,kioskLotWho='';const kioskCheap={night:null,left:0};let kioskStamps=0;   // the kiosk's stamp card: one stamp a purchase, five for a free drink
const kioskLedge=(function(){const K=KIOSK,g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(1.7,.05,.22),new THREE.MeshStandardMaterial({color:0xd9c7a3,roughness:.7})));
  const sc=cv(128,40),c=sc.getContext('2d');c.fillStyle='#fff6d8';c.fillRect(0,0,128,40);c.fillStyle='#c0392b';c.font='bold 22px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🎟️ 抽獎',64,21);
  const card=new THREE.Mesh(new THREE.PlaneGeometry(.36,.11),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc)}));card.position.set(.68,.08,-.11);card.rotation.y=Math.PI;g.add(card);
  const bears=[];for(let i=0;i<4;i++){const b=plushMesh(i+(i>1?1:0));b.position.set(-.55+i*.34,.1,0);b.rotation.y=Math.PI;b.visible=false;g.add(b);bears.push(b);}
  g.position.set(K.x-.2,.8,K.z-1.15);g.visible=false;scene.add(g);return{g,bears};})();
function kioskLedgeShow(){kioskLedge.g.visible=kioskBears>0;kioskLedge.bears.forEach((b,i)=>b.visible=i<kioskBears);}
function kioskLotStep(dt){if(kioskBears<=0||kioskLotDay===day||clock<14||clock>19||rain>.3)return;if((kioskLotT-=dt)>0)return;kioskLotT=1;
  for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.sick||n.react||n.riding||n.plushT>0||n.plushDay===day||!n.goal||n.goal.id==='hideSeek'||n.goal.id==='sleep'||n.goal.id==='kioskLot'||roomAt(n.pos.x,n.pos.z))continue;   // one walking over on purpose draws when they get to the window
    if(Math.hypot(n.pos.x-KIOSK.x,n.pos.z-KIOSK.z+1)>10)continue;
    kioskLotDraw(n);return;}}
function kioskLotDraw(n){kioskBears--;kioskLotDay=day;kioskLotWho=n.o.name;n.plushDay=day;stats.kioskLot=(stats.kioskLot||0)+1;kioskLedgeShow();plushHold(n,null,70);react(n,'哇！我抽到小熊了！店員說是別人送來的耶！',3.4,'wave');
  if(Math.hypot(pos.x-KIOSK.x,pos.z-KIOSK.z)<16)say('🎟️ '+n.o.name+'在便利亭抽獎，抽中了一隻你賣給小林的小熊！'+(kioskBears?'窗口下面還有 '+kioskBears+' 隻。':'窗口下面的小熊都被抽完了。'),true);saveGame();}
// --- a dropped bear: a child walking about with a bear can drop it without noticing (once a day each, only one bear on the ground at a time,
//     and only near you). A few seconds later they notice and are upset. Walk over it to pick it up, then talk to them to give it back.
//     If they happen to walk past it themselves they pick it up. A bear left on the ground is gone the next day ---
let lostBear=null,lostBearHeld=null,lostBearT=0;
const bearCi=n=>n.toy?Math.max(0,plushMats.indexOf(n.toy.children[0].material)):0;
function lostBearDrop(n){const ci=bearCi(n),g=plushMesh(ci);g.position.set(n.pos.x,.07,n.pos.z);g.rotation.set(0,Math.random()*6,1.35);scene.add(g);
  n.plushT=0;if(n.toy)n.toy.visible=false;n.bearDropDay=day;lostBear={n,g,x:n.pos.x,z:n.pos.z,t:0,ci,day,said:0};stats.bearDropped=(stats.bearDropped||0)+1;
  if(Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<25)say('🧸 '+n.o.name+'走著走著，手上的小熊掉在地上了，對方好像沒發現。',true);}
function lostBearGone(){if(lostBear){scene.remove(lostBear.g);lostBear=null;}}
// --- a neighbour's shopping bag splits on the pavement and oranges roll everywhere: walk over them to help pick them up ---
let spill=null,spillAt=rnd(60,120),spillDay=-1;
const spillGeo=new THREE.SphereGeometry(.1,12,9),spillMat=new THREE.MeshStandardMaterial({color:0xff8c10,emissive:0x7a3000,roughness:.5});
function spillWho(){return people.find(n=>!n.o.kid&&!n.o.job&&!n.hidden&&!n.lie&&!n.react&&!n.riding&&!n.guard&&n.phase==='go'&&!roomAt(n.pos.x,n.pos.z)&&(d=>d>5&&d<16)(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)));}
function spillStart(n){if(spill)return false;n=n||spillWho();if(!n)return false;spillDay=day;const o=[];
  for(let i=0;i<5;i++){const a=Math.random()*6.28,sp=1.4+Math.random()*1.4,x=n.pos.x+Math.cos(a)*.3,z=n.pos.z+Math.sin(a)*.3;if(roomAt(x,z))continue;const m=new THREE.Mesh(spillGeo,spillMat);m.position.set(x,.1,z);m.castShadow=true;scene.add(m);o.push({m,x,z,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,got:0});}
  let rd=-1;for(let k=0;k<8;k++){const a=k*Math.PI/4;if(onAnyRoad(n.pos.x+Math.cos(a)*2.2,n.pos.z+Math.sin(a)*2.2)){rd=a;break;}}   // near the kerb, one of them heads for the road
  if(rd>=0&&o.length&&Math.random()<.6){o[0].vx=Math.cos(rd)*3.4;o[0].vz=Math.sin(rd)*3.4;}
  if(!o.length)return false;spill={n,o,t:30,mine:0,theirs:0,pick:3,dogT:1.5,dog:null};stats.spill=(stats.spill||0)+1;
  react(n,'啊！購物袋破了，橘子滾得到處都是！',2.2,'startle');tone(330,.12,.06,'triangle',-120);
  say('🍊 '+n.o.name+'的購物袋破了，橘子滾了一地！走到橘子旁邊就能幫忙撿起來。',true);return true;}
function spillNear(m){if(!spill)return null;let b=null,bd=1e9;for(const o of spill.o){if(o.got||onAnyRoad(o.x,o.z))continue;const d=Math.hypot(o.x-m.pos.x,o.z-m.pos.z);if(d<bd){bd=d;b=o;}}return b;}   // helpers keep off the road
function spillEnd(){const S=spill;spill=null;const H=S.help;
  if(H&&H.goal&&H.goal.id==='spillHelp'){endGoal(H,true);if(S.helpGot>0){H.need.fun=Math.min(1,H.need.fun+.1);stats.spillNpcHelp=(stats.spillNpcHelp||0)+1;stats.spillNpcDay=day;stats.spillNpcWho=H.o.name;stats.spillNpcFor=S.n.o.name;
    if(Math.hypot(pos.x-S.n.pos.x,pos.z-S.n.pos.z)<25)say('🤝 '+H.o.name+'幫'+S.n.o.name+'撿了 '+S.helpGot+' 顆橘子，'+S.n.o.name+'一直跟對方說謝謝。',true);
    if(!(S.mine>=2)){react(S.n,H.o.kid?'謝謝你，'+H.o.name+'！你好乖喔。':'謝謝你，'+H.o.name+'！還好有你幫忙。',2.4,'wave');S.n.react.at=H;}   // the owner turns to thank the passer-by (you get thanked first if you did more)
    react(H,H.o.kid?'不客氣！我抓橘子最快了！':'不客氣！小心拿好喔。',2,'wave');if(H.react)H.react.at=S.n;}}if(S.dog){S.dog.d.think=0;S.dog.d.path=[];}for(const o of S.o)scene.remove(o.m);const n=S.n,near=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<10&&!ride;
  if(S.mine>=2&&near){n.like=Math.min(5,n.like+(S.mine>=4?.3:.2));spillJuice={n,day};stats.spillHelp=(stats.spillHelp||0)+1;stats.spillOranges=(stats.spillOranges||0)+S.mine;
    react(n,S.mine>=4?'謝謝你！幾乎都是你撿的耶。來，這顆最甜的送你吃！':'謝謝你幫我撿橘子！還好有你。',3,'wave');
    if(S.mine>=4){stam=Math.min(1,stam+.1);say('🍊 '+n.o.name+'送你一顆橘子，你剝開吃掉了，酸酸甜甜的（體力 +10）。',true);}}
  else if(S.mine===1&&near){n.like=Math.min(5,n.like+.05);react(n,'謝謝你幫我撿了一顆！',2.2);}
  else if(!n.react)react(n,'呼，總算都撿回來了。',2);}
let spillJuice=null;   // whoever you helped most recently remembers it, and the next day brings you a cup of juice made from those oranges
const juiceCupGeo=new THREE.CylinderGeometry(.042,.033,.12,12,1,true),juiceGeo=new THREE.CylinderGeometry(.038,.031,.085,12),juiceCupMat=new THREE.MeshStandardMaterial({color:0xf4f8fb,roughness:.15,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),juiceMat=new THREE.MeshStandardMaterial({color:0xff7a00,roughness:.4,emissive:0x552200});
let myJuiceT=0,juiceLend=0;const JUICE_T=14;   // juiceLend: seconds your cup is in someone else's hand for a sip   // seconds left on the cup of orange juice in your own hand
function juiceFor(n){if(n.juiceCup)return n.juiceCup;const g=new THREE.Group(),c=new THREE.Mesh(juiceCupGeo,juiceCupMat),j=new THREE.Mesh(juiceGeo,juiceMat);   // a clear cup of orange juice, held up in the left hand
  j.position.y=-.015;j.castShadow=true;g.add(j,c);g.position.set(0,-.36,.05);g.visible=false;n.J.el.add(g);n.juiceCup=g;return g;}
function spillJuiceStep(){const J=spillJuice;if(!J||day<=J.day)return;const n=J.n;
  if(day>J.day+2||n.hidden){spillJuice=null;return;}
  if(clock<8||clock>20||ride||onBus||n.react||n.lie||n.riding||n.o.job&&n.phase==='work'||!!roomAt(pos.x,pos.z)!==!!roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>4)return;
  spillJuice=null;n.like=Math.min(5,n.like+.1);stam=Math.min(1,stam+.15);stats.spillJuice=(stats.spillJuice||0)+1;stats.spillJuiceDay=day;stats.spillJuiceWho=n.o.name;
  react(n,(day===J.day+1?'昨天':'前幾天')+'謝謝你幫我撿橘子！我把橘子打成果汁，這杯給你喝！',3.2,'give');n.juiceT=3.2;juiceFor(n);
  tone(660,.08,.05,'sine');setTimeout(()=>say('🧃 '+n.o.name+'記得你幫忙撿橘子，請你喝一杯現打的橘子汁，冰冰涼涼的（體力 +15）。',true),700);
  setTimeout(()=>{if(ride||onBus)return;juiceFor(me);myJuiceT=JUICE_T;},3000);}   // once they hand it over, the cup is in your hand and you drink it up
let juiceLook=0;
let myJuiceRun=0;
function juiceSpillMine(dt){if(myJuiceT<=0||ride||onBus||juiceLend>0){myJuiceRun=0;return false;}myJuiceRun=Math.hypot(vel.x,vel.z)>3?myJuiceRun+dt:0;   // like the ice cream: run, jump or fall in the water with a full cup and it goes everywhere
  const why=waterDepth()>1?'掉進水裡':jumpV>2?'一跳':myJuiceRun>1.2?'跑太快':'';if(!why)return false;myJuiceT=0;myJuiceRun=0;if(me.juiceCup)me.juiceCup.visible=false;stats.juiceSpill=(stats.juiceSpill||0)+1;sfxBump();
  if(why!=='掉進水裡')iceSplatAt(pos.x-Math.sin(yaw)*.5,pos.z-Math.cos(yaw)*.5,juiceMat);say(why==='掉進水裡'?'💧 橘子汁泡進水裡，整杯都沒了……':'嘩！你'+why+'，杯子裡的橘子汁整個灑到地上了……拿著飲料要慢慢走。');juiceSpillSeen();return true;}
// the nearest neighbour who saw it happen says something (a child gasps, a grown-up tells you to be careful)
function juiceSpillSeen(){let b=null,bd=7;for(const n of people){if(n.hidden||n.lie||n.riding||n.sleeping||(n.goal&&(n.goal.id==='sleep'||n.goal.id==='hideSeek'))||!!roomAt(n.pos.x,n.pos.z)!==!!roomAt(pos.x,pos.z))continue;const d=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);if(d<bd){b=n;bd=d;}}
  if(!b)return null;stats.juiceSpillSeen=(stats.juiceSpillSeen||0)+1;react(b,b.o.kid?'啊——！橘子汁灑光了！好可惜喔……':'哎呀，灑了！拿飲料走路要小心喔。',3,null);say('👀 '+b.o.name+'看到你把橘子汁灑了。',true);return b;}
function juiceEnvyStep(dt){if(juiceSpillMine(dt))return;if(myJuiceT<=1||ride||onBus||(juiceLook-=dt)>0)return;juiceLook=.7;   // a child close by sees the orange juice in your hand and wants some too
  for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.sick||n.react||n.riding||n.juiceEnvyDay===day||!n.goal||n.goal.id==='hideSeek'||n.goal.id==='sleep')continue;
    if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>4.5||!!roomAt(n.pos.x,n.pos.z)!==!!roomAt(pos.x,pos.z))continue;
    n.juiceEnvyDay=day;stats.juiceEnvy=(stats.juiceEnvy||0)+1;react(n,'哇，是橘子汁耶！看起來好好喝喔～',3,'wave');say('🧃 '+n.o.name+'看著你手上的橘子汁，眼睛亮亮的，好像也很想喝。跟'+n.o.name+'說話，可以分一口。',true);return n;}}
// let a neighbour (most likely the child who was staring at it) have a sip of your orange juice, once a day each
function juiceSipOk(n){return myJuiceT>3&&!ride&&!onBus&&!n.guard&&!n.sick&&!(n.juiceT>0)&&n.juiceSipDay!==day&&!n.scaredBy;}
function juiceSip(n){if(!juiceSipOk(n))return false;myJuiceT=Math.max(1.5,myJuiceT-4);n.juiceSipDay=day;juiceLend=2.4;juiceFor(n);n.juiceT=2.4;n.juiceSipping=true;n.juiceCup.children[0].scale.y=Math.max(.12,Math.min(1,myJuiceT/JUICE_T));n.like=Math.min(5,n.like+.3);n.mood=Math.min(1,n.mood+.1);stats.juiceSip=(stats.juiceSip||0)+1;tone(1175,.06,.1,'triangle');
  showTalk(n,n.o.kid?'哇！謝謝！酸酸甜甜的，好好喝喔！':'謝謝，那我喝一小口就好。嗯，好新鮮！');say('🧃 你分了一口橘子汁給'+n.o.name+'。對方喝完會把杯子還給你，杯子裡的橘子汁變少了一點。');return true;}
function spillStep(dt){spillJuiceStep();juiceEnvyStep(dt);
  if(!spill){if(spillDay===day)return;spillAt-=dt;if(spillAt>0)return;spillAt=rnd(40,90);if(dark>.5||rainOn||ride||onBus||myRoom()||clock<8||clock>18.5)return;if(Math.random()<.5)spillStart();return;}
  const S=spill,n=S.n;S.t-=dt;
  for(const o of S.o){const v=Math.hypot(o.vx,o.vz);if(o.got||v<.01)continue;          // they roll out from the bag, slowing down, and stop at walls
    const nx=o.x+o.vx*dt,nz=o.z+o.vz*dt;if(roomAt(nx,nz)){o.vx=o.vz=0;continue;}o.x=nx;o.z=nz;const k=Math.max(0,v-2.4*dt)/v;o.vx*=k;o.vz*=k;
    o.m.position.set(o.x,.1,o.z);o.m.rotation.x+=o.vz*dt/.1;o.m.rotation.z-=o.vx*dt/.1;}
  const dg=pets[0];S.dogT-=dt;                                                         // the dog trots over, picks one up in his mouth and brings it to you
  if(!S.dog&&S.dogT<=0&&!S.dogTried&&dg){S.dogTried=true;const free=!dg.inCar&&!dg.walk&&!dg.lead&&!dg.lost&&!dg.carry&&!dg.tgt&&!(dg.heel>0)&&!(dg.called>0)&&dark<.5;
    if(free&&Math.hypot(dg.x-n.pos.x,dg.z-n.pos.z)<15&&Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<15){const tg=S.o.filter(o=>!o.got).sort((a,b)=>Math.hypot(a.x-dg.x,a.z-dg.z)-Math.hypot(b.x-dg.x,b.z-dg.z))[0];if(tg){S.dog={d:dg,o:tg,ph:'go'};bark(dg);}}}
  if(S.dog){const D=S.dog,d=D.d,o=D.o;d.think=1;d.mood=D.ph==='go'?'追橘子！':'叼著橘子要拿給你';
    if(D.ph==='go'){if(o.got){S.dog=null;d.think=0;}else{d.path=[[o.x,o.z]];if(Math.hypot(o.x-d.x,o.z-d.z)<.5){o.got=3;D.ph='bring';}}}
    else{o.m.position.set(d.x+Math.cos(d.h)*.5,.42,d.z-Math.sin(d.h)*.5);
      if(ride||onBus||Math.hypot(pos.x-d.x,pos.z-d.z)>25){o.got=2;o.m.visible=false;S.theirs++;S.dog=null;d.think=0;}
      else if(Math.hypot(pos.x-d.x,pos.z-d.z)<1.3){o.m.visible=false;S.mine++;S.dog=null;d.think=1.5;d.path=[];d.happy=3;bark(d);stats.spillDog=(stats.spillDog||0)+1;
        say('🐕 '+d.name+'叼著一顆橘子跑過來，放在你腳邊，尾巴搖個不停！（算你撿的，'+S.mine+' 顆）',true);if(!n.react||n.react.pose==='bend')react(n,'哈哈，'+d.name+'也來幫忙撿橘子！',2.4);}
      else d.path=[[pos.x,pos.z]];}}
  for(const c of cars){if(!c.on||Math.abs(c.v)>.6||S.carSaid)continue;const fx=Math.cos(c.h),fz=-Math.sin(c.h);   // a car has pulled up for an orange in the road
    const q=S.o.find(o=>!o.got&&onAnyRoad(o.x,o.z)&&(d=>d>0&&d<7)((o.x-c.x)*fx+(o.z-c.z)*fz)&&Math.abs(-(o.x-c.x)*fz+(o.z-c.z)*fx)<1.8);
    if(q){S.carSaid=true;S.carWait=q;stats.spillCarStop=(stats.spillCarStop||0)+1;say('🚗 有一顆橘子滾到馬路上，車子停下來等，不想把它壓扁。快去把它撿起來吧！',true);}}
  if(!S.helpTried&&S.t<27){S.helpTried=true;   // a grown-up walking past stops to help
    const m=people.find(m=>m!==n&&m.phase==='go'&&!m.guard&&!m.visitor&&!m.hidden&&!m.lie&&!m.react&&!m.riding&&!(m.sick>0)&&m.goal&&!UMB_BUSY.includes(m.goal.id)&&m.goal.id!=='spillHelp'&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-n.pos.x,m.pos.z-n.pos.z)<12);
    if(m){S.help=m;S.helpGot=0;m.resume=m.goal;setGoal(m,'spillHelp');stats.spillNpcStop=(stats.spillNpcStop||0)+1;react(m,m.o.kid?'橘子跑掉了！我來抓！':'哎呀，橘子掉了！我來幫你撿。',1.4,'wave');if(Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<25)say('🍊 路過的'+m.o.name+'看到了，停下來幫'+n.o.name+'撿橘子。',true);}}
  if(S.help){const m=S.help;if(!m.goal||m.goal.id!=='spillHelp')S.help=null;else if(!m.react){const q=spillNear(m);if(q&&Math.hypot(q.x-m.pos.x,q.z-m.pos.z)<.6){q.got=2;q.m.visible=false;S.theirs++;S.helpGot++;tone(700,.05,.03,'sine');react(m,'',.8,'bend');}}}
  if(ride&&(ride.kind==='car'||ride.kind==='moto'||ride.kind==='bike')&&Math.abs(ride.v)>1)for(const o of S.o){if(o.got)continue;const bk=ride.kind==='bike',dx=o.x-ride.x,dz=o.z-ride.z,fx=Math.cos(ride.h),fz=-Math.sin(ride.h);   // you drove over one: it is squashed flat, and its owner is not pleased
    if(Math.abs(dx*fx+dz*fz)<(bk?.9:1.9)&&Math.abs(-dx*fz+dz*fx)<(bk?.3:.9)){o.got=4;if(bk)stats.spillFlatBike=(stats.spillFlatBike||0)+1;o.m.rotation.set(0,Math.random()*6.28,0);o.m.scale.set(1.5,.18,1.5);o.m.position.set(o.x,.02,o.z);S.theirs++;S.flat=(S.flat||0)+1;stats.spillFlat=(stats.spillFlat||0)+1;n.like=Math.max(-5,n.like-.1);
      tone(140,.12,.08,'sine');react(n,S.flat>1?(bk?'又一顆！騎車要看路啦……':'又一顆！開車要看路啦……'):'唉呀！我的橘子被壓扁了……',2.4);say('🍊 噗滋！你的'+(bk?'腳踏車輪子':'車輪')+'壓過一顆橘子，橘子扁扁地黏在'+(bk?'地上':'馬路上')+'。'+n.o.name+'看起來有點難過（好感 −0.1）。',true);if(S.carWait===o)S.carWait=null;}}
  if(!ride&&!onBus)for(const o of S.o)if(!o.got&&Math.hypot(pos.x-o.x,pos.z-o.z)<1.1){if(o===S.carWait){S.carWait=null;stats.spillRoad=(stats.spillRoad||0)+1;tone(520,.08,.05,'square');tone(520,.08,.05,'square');setTimeout(()=>say('📯 你把馬路上的橘子撿起來，司機按了兩聲短短的喇叭說謝謝，車子又開走了。',true),900);}o.got=1;o.m.visible=false;S.mine++;tone(880+S.mine*90,.06,.06,'sine');say('🍊 你撿起一顆橘子（'+S.mine+' 顆），等一下拿給'+n.o.name+'。',true);}
  const left=S.o.filter(o=>!o.got);if(!left.length&&S.dog&&S.t>-20)return;
  if(n.hidden||n.riding||!left.length||S.t<=0){spillEnd();return;}
  S.pick-=dt;const nr=left.reduce((a,b)=>Math.hypot(b.x-n.pos.x,b.z-n.pos.z)<Math.hypot(a.x-n.pos.x,a.z-n.pos.z)?b:a);
  if(S.pick<=0){S.pick=3;nr.got=2;nr.m.visible=false;S.theirs++;}                 // the owner gathers them up slowly, one every few seconds
  if(!n.react||n.react.pose==='bend')n.react={say:'',t:.6,pose:'bend',at:{pos:nr.m.position}};}
function lostBearStep(dt){const L=lostBear;
  if(!L){if((lostBearT-=dt)>0)return;lostBearT=.5;if(ride||onBus)return;
    for(const n of people)if(n.o.kid&&n.plushT>8&&n.phase==='go'&&!n.hidden&&!n.riding&&n.bearDropDay!==day&&lostBearHeld?.n!==n&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<35&&Math.random()<.5/45){lostBearDrop(n);return;}
    return;}
  if(L.day!==day){lostBearGone();return;}L.t+=dt;const n=L.n;
  if(!L.said&&L.t>4){L.said=1;n.mood=Math.max(0,n.mood-.05);if(!n.react)react(n,'咦？我的小熊呢？我的小熊不見了……',3.2,null);if(Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<25)say('😢 '+n.o.name+'發現小熊不見了，很難過。小熊掉在地上，你可以去撿起來還給對方。',true);}
  if(L.said&&!L.search&&L.t>25&&!n.hidden&&!n.lie&&!n.sick&&n.goal&&!['sleep','work','hideSeek','seekYou','clinic'].includes(n.goal.id)&&!roomAt(n.pos.x,n.pos.z)){   // nobody brought it back: they go and look for it themselves
    L.search=1;stats.bearSearch=(stats.bearSearch||0)+1;ACT.findBear.ap=[L.x+.5,L.z+.3];ACT.findBear2.ap=[L.x-.5,L.z+.3];n.resume=null;setGoal(n,'findBear');react(n,'我要回去找我的小熊……',2.4,null);}
  if(L.t>6&&!n.hidden&&Math.hypot(n.pos.x-L.x,n.pos.z-L.z)<1.4){lostBearGone();plushHold(n,L.ci,45);react(n,'啊！找到了！原來掉在這裡！',2.6,'wave');return;}   // they walked right past it: found it
  if(L.t>6&&(lostBearT-=dt)<=0){lostBearT=.4;   // a grown-up walking past picks it up: straight back to the child if they are near, otherwise to the kiosk's prize ledge
    for(const m of people){if(m.o.kid||m.guard||m.visitor||m.hidden||m.lie||m.sick||m.riding||m.react||roomAt(m.pos.x,m.pos.z)||Math.hypot(m.pos.x-L.x,m.pos.z-L.z)>1.3)continue;
      const dk=Math.hypot(m.pos.x-n.pos.x,m.pos.z-n.pos.z),near=dk<20&&!n.hidden&&!roomAt(n.pos.x,n.pos.z),you=Math.hypot(pos.x-L.x,pos.z-L.z)<25;lostBearGone();stats.bearHelped=(stats.bearHelped||0)+1;
      if(near){plushHold(n,L.ci,50);react(m,n.o.name+'，你的小熊掉了喔！拿去。',2.8,'wave');react(n,'謝謝！我都沒發現！',2.6,'wave');if(n.goal&&n.goal.id==='findBear')endGoal(n,true);if(you)say('🧸 '+m.o.name+'撿起小熊，還給了'+n.o.name+'。');}
      else{kioskBears++;kioskLedgeShow();react(m,'誰的小熊掉了？我拿去便利亭放好了。',2.8,null);if(you)say('🧸 '+m.o.name+'撿起小熊，拿去便利亭了。它會坐在窗口下面，給小朋友抽獎。');}
      return;}}
  if(!ride&&!onBus&&!aloft&&Math.hypot(pos.x-L.x,pos.z-L.z)<1.3){lostBearGone();lostBearHeld={n,ci:L.ci};sfxCoin();actKey='';say('🧸 你撿起一隻小熊娃娃。這是'+n.o.name+'掉的！走過去跟'+n.o.name+'說話，就可以還給對方。');}}
function lostBearGive(n){const H=lostBearHeld;if(!H||H.n!==n)return false;lostBearHeld=null;plushHold(n,H.ci,60);n.like=Math.min(5,n.like+(n.o.kid?.8:.4));n.mood=Math.min(1,n.mood+.25);
  stats.bearReturn=(stats.bearReturn||0)+1;sfxCoin();actKey='';showTalk(n,'我的小熊！我還以為不見了！謝謝你幫我撿回來！');say('🧸 你把小熊還給了'+n.o.name+'。對方緊緊抱著它，好開心。');return true;}
ACT.snsVisit={type:'snsVisit',ap:[0,0],yaw:0,pose:'idle',label:'來看照片裡的地方 📱',owner:-2734,room:null,house:null};
ACT.findBear={type:'findBear',ap:[0,0],yaw:0,pose:'idle',label:'在找不見的小熊 😢',owner:-2732,room:null,house:null};ACT.findBear2={...ACT.findBear,owner:-2733};   // two spots by the one bear on the ground, in case the last child to look is still standing on the first
// a child who knows there are bears on the ledge walks over on purpose in the afternoon (see the 'kioskLot' goal)
ACT.kioskLot={type:'kioskLot',ap:[KIOSK.x+.5,KIOSK.z-1.9],yaw:0,pose:'idle',label:'在便利亭抽獎 🎟️',owner:-2731,room:null,house:null};
let myPlushOut=false,plushLook=0;
function plushOut(on){if(on&&plush<=0)return false;myPlushOut=on;plushFor(me,2);actKey='';if(on){stats.plushOut=(stats.plushOut||0)+1;say('🧸 你把一隻小熊娃娃拿出來抱著。附近的小朋友可能會注意到。');}else say('你把小熊收回背包。');return true;}
let bearMeetT=0;
function bearMeetStep(dt){if((bearMeetT-=dt)>0)return;bearMeetT=1;   // two children both hugging a bear meet: they show each other (once a day for each pair)
  const K=people.filter(n=>n.o.kid&&n.plushT>3&&!n.hidden&&!n.lie&&!n.react&&!n.riding);
  for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=K[i],b=K[j];if(Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z)>3||!!roomAt(a.pos.x,a.pos.z)!==!!roomAt(b.pos.x,b.pos.z))continue;
    const key=[a.o.name,b.o.name].sort().join('+');if(bearMeets[key]===day)continue;bearMeets[key]=day;stats.bearMeet=(stats.bearMeet||0)+1;
    const col=n=>['黃色','綠色','藍色','粉紅色','白色'][bearCi(n)];
    react(a,'你看！我也有小熊！我的是'+col(a)+'的！',3,'wave');react(b,bearCi(a)===bearCi(b)?'哇，我們的一模一樣耶！':'我的是'+col(b)+'的！我們讓小熊做朋友！',3,'wave');a.mood=Math.min(1,a.mood+.05);b.mood=Math.min(1,b.mood+.05);
    if(Math.hypot(pos.x-a.pos.x,pos.z-a.pos.z)<15)say('🧸 '+a.o.name+'和'+b.o.name+'抱著小熊碰到了，互相給對方看自己的小熊。',true);return;}}
const bearMeets={};
function plushLookStep(dt){bearMeetStep(dt);handBear.visible=myPlushOut&&plush>0&&!third&&!ride&&!onBus&&!climb&&waterDepth()<.8;if(!myPlushOut)return;if(plush<=0||ride||onBus){myPlushOut=false;return;}if((plushLook-=dt)>0)return;plushLook=.8;
  for(const n of people){if(!n.o.kid||n.hidden||n.lie||n.sick||n.react||n.plushT>0||n.plushSeeDay===day||n.plushDay===day||!n.goal||n.goal.id==='hideSeek'||n.goal.id==='sleep')continue;
    if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<4.5&&!!roomAt(n.pos.x,n.pos.z)===!!roomAt(pos.x,pos.z)){n.plushSeeDay=day;stats.plushSeen=(stats.plushSeen||0)+1;react(n,'哇，好可愛的小熊！你在哪裡拿到的？',3.2,'wave');say('👀 '+n.o.name+'一直看著你的小熊。跟'+n.o.name+'說話，可以送給對方。',true);return;}}
  for(const n of people){if(n.o.kid||n.guard||n.visitor||n.hidden||n.lie||n.sick||n.react||n.riding||n.plushSeeDay===day||!(n.o.playful>.4)||!n.goal||n.goal.id==='sleep'||n.goal.id==='work')continue;   // a grown-up who likes a bit of fun smiles at it (once a day)
    if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<3.5&&!!roomAt(n.pos.x,n.pos.z)===!!roomAt(pos.x,pos.z)){n.plushSeeDay=day;n.like=Math.min(5,n.like+.1);stats.plushSeenAdult=(stats.plushSeenAdult||0)+1;react(n,n.o.playful>.7?'哈哈，抱著小熊散步啊？好可愛！我小時候也有一隻。':'喔，夾娃娃機夾到的嗎？手氣不錯喔。',3,n.o.playful>.7?'wave':null);return;}}}
function plushGive(n){if(plush<=0||n.plushDay===day)return false;const wish=n.clawLostDay===day;if(wish){n.clawLostDay=-1;stats.plushWish=(stats.plushWish||0)+1;}plush--;n.plushDay=day;n.like=Math.min(5,n.like+(n.o.kid?1.2:.5)+(wish?.3:0));n.mood=Math.min(1,n.mood+.2);stats.plushGift=(stats.plushGift||0)+1;sfxCoin();actKey='';plushHold(n,myPlushOut?2:null,60);if(plush<=0)myPlushOut=false;
  showTalk(n,wish?(n.o.kid?'哇！你怎麼知道我剛剛沒夾到！謝謝你！！':'哈哈，我剛剛才沒夾到，你就送我一隻。謝啦！'):n.o.kid?'哇！好可愛！我要抱著它睡覺！謝謝你！':'送我的？好可愛，謝謝你。我要放在窗邊。');say('🧸 你送了一隻娃娃給'+n.o.name+'。'+(plush?'背包裡還有 '+plush+' 隻。':''));saveGame();return true;}
// --- drive-thru: stop your car by the kiosk window (at the kerb or up on the pavement in front) and buy through the window without getting out ---
function nearDrive(){const r=ride;return!!r&&r.kind==='car'&&Math.abs(r.v)<1&&Math.hypot(r.x-KIOSK.x,r.z-(KIOSK.z-1))<6.5;}
function kioskMenu(line){const drive=nearDrive();if(ride&&ride.kind==='car'&&!drive){say(ride.kind==='car'?'把車停在便利亭窗口旁邊（停好、不要動）就可以用得來速。':'先下車，走到便利亭門口再買。');return;}
  if(!drive&&Math.hypot(pos.x-KIOSK.x,pos.z-KIOSK.z)>4.5){say('走近一點，到便利亭門口再買。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🏪 夕陽便利亭（24 小時）';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  const night=clock>=22||clock<6;p.textContent=line||(night&&(clock>=22||clock<2)&&!(kioskCheap.night===(clock>=22?day:day-1)&&kioskCheap.left<=0)?'💡 晚上 10 點以後便當打折。':'')+(drive?'🚗 小林從窗口探出頭：「歡迎光臨，得來速嗎？要什麼直接說，我拿給你。'+(night?'開夜車要小心喔。':''):'店員小林：「歡迎光臨！'+(night?'這麼晚還沒睡啊？':''))+(kioskBears?'窗口下面的小熊是抽獎用的，下午小朋友來就會抽。':'')+'」你有 $'+cash+'。';p.textContent+=' 〔集點卡 '+'●'.repeat(kioskStamps)+'○'.repeat(5-kioskStamps)+'：買一次蓋一個章，集滿 5 個送一罐飲料〕';
  const buy=(name,c,fn)=>add(name+(drive&&dtPaidOk()?'（'+dtPaid.who+'請客）':' $'+c),()=>{if(drive&&dtPaidOk()){const who=dtPaid.who;dtPaid=null;stats.dtPaidUse=(stats.dtPaidUse||0)+1;sfxCoin();fn();kioskMenu('🚗 小林：「'+who+'剛剛已經幫你付了喔！'+name+'拿去～」');saveGame();return;}
    if(cardShort(c)){kioskMenu('小林：「不好意思，'+name+'要 $'+c+'喔。」');return;}cash-=c;stCash=cash;sfxCoin();stats.kiosk=(stats.kiosk||0)+1;if(drive)stats.driveThru=(stats.driveThru||0)+1;kioskStamps++;fn();
    if(kioskStamps>=5){kioskStamps=0;drinks++;stats.kioskStampFull=(stats.kioskStampFull||0)+1;sfxBell();const P=el.querySelector('p');if(P)P.textContent=P.textContent.replace(/〔集點卡 [●○]+/,'〔集點卡 ○○○○○')+' 🎉 集點卡集滿 5 點了！小林送你一罐飲料。（放進背包，換了一張新的集點卡）';}saveGame();});
  if(drive&&quest&&quest.type==='ride'&&quest.in&&quest.dtAsked&&!quest.dtDone&&!quest.dtMiss)add((clock<11?'☕ 讓'+quest.from.o.name+'請你喝熱咖啡（免費）':'🥤 讓'+quest.from.o.name+'請你喝飲料（免費）'),()=>dtTreat());
  buy('一罐飲料',22,()=>{drinks++;actKey='';kioskMenu('小林：「飲料給你，要冰的喔。」（放進背包）');});
  buy('茶葉蛋',10,()=>{food.egg++;kioskMenu('小林幫你把茶葉蛋裝進小袋子。（放進背包：按 I 打開背包，可以自己吃，也可以送給肚子餓的人）');});
  const nk=clock>=22?day:clock<2?day-1:null;if(nk!==null&&kioskCheap.night!==nk){kioskCheap.night=nk;kioskCheap.left=2;}   // late at night the day's last boxed meals go cheap: two a night, 10 pm to 2 am
  if(nk!==null&&kioskCheap.left>0)buy('🏷️ 微波便當（晚上打折，剩 '+kioskCheap.left+' 個）',18,()=>{food.bento++;kioskCheap.left--;stats.kioskCheap=(stats.kioskCheap||0)+1;kioskMenu('小林撕了一張打折貼紙貼上去：「今天最後幾個了，算你便宜。」便當熱好了，裝進袋子。（放進背包）');});
  else buy('微波便當',30,()=>{food.bento++;kioskMenu('小林幫你把便當微波熱了，裝進袋子。（放進背包：按 I 打開背包，可以自己吃，也可以送人）');});
  if(plush>0)add('🧸 把一隻娃娃賣給小林（$5）',()=>{if(plush<=0){kioskMenu('你身上沒有娃娃了。');return;}plush--;if(plush<=0)myPlushOut=false;cash+=5;stCash=cash;stats.plushSold=(stats.plushSold||0)+1;kioskBears++;kioskLedgeShow();sfxCoin();actKey='';saveGame();kioskMenu((stats.plushSold===1?'小林：「喔，夾娃娃機的小熊！我們收，放在窗口下面給小朋友抽獎用。」':'小林：「謝謝，又一隻。我擺到窗口下面。」')+'（+$5，背包還有 '+plush+' 隻）');});
  if(!drive&&(food.egg||food.bento))add('🍽️ 在門口把便利亭買的食物吃掉',()=>{const k=food.bento?'bento':'egg';eatFood(k);kioskMenu(k==='bento'?'你坐在便利亭門口把便當吃光了。（體力補滿）':'你剝了一顆茶葉蛋，香香的。（體力恢復一點）');});
  if(!drive&&(stats.chalkLeft||0)<20)buy('🖍️ 一盒粉筆（可以畫 10 次）',6,()=>{stats.chalkLeft=(stats.chalkLeft||0)+10;stats.chalkBuy=(stats.chalkBuy||0)+1;actKey='';kioskMenu('小林：「粉筆給你。在外面的地上畫畫吧，下雨就會洗掉，不用擔心。」（到外面，右下角會出現「🖍️ 用粉筆畫畫」）');});
  if(!drive&&(stats.planeLeft||0)<20)buy('✈️ 一疊色紙（可以摺 10 架紙飛機）',5,()=>{stats.planeLeft=(stats.planeLeft||0)+10;stats.planeBuy=(stats.planeBuy||0)+1;actKey='';kioskMenu('小林：「色紙給你！摺成紙飛機，到外面丟丟看能飛多遠。」（右下角會出現「✈️ 丟紙飛機」）');});
  if(!drive&&(stats.bubbleLeft||0)<40)buy('🫧 泡泡水（可以吹 20 次）',8,()=>{stats.bubbleLeft=(stats.bubbleLeft||0)+20;stats.bubbleBuy=(stats.bubbleBuy||0)+1;actKey='';kioskMenu('小林：「泡泡水來囉！到外面吹，小朋友最喜歡了。」（右下角會出現「🫧 吹泡泡」）');});
  if(!drive&&!(myJuiceT>0))buy('🧃 一杯現榨橘子汁',12,()=>{juiceFor(me);myJuiceT=JUICE_T;juiceLend=0;stam=Math.min(1,stam+.35);stats.kioskJuice=(stats.kioskJuice||0)+1;actKey='';kioskMenu('小林切了兩顆橘子，榨成一杯橘子汁：「剛榨好的，慢慢喝，不要邊跑邊喝喔。」（體力恢復一點；拿在手上，可以分別人喝一口）');});
  buy('熱咖啡',16,()=>{stam=1;buzzUntil=performance.now()+90000;kioskMenu('一杯熱咖啡。接下來 90 秒跑步不太會累。');});
  if(!bag.umbrella)buy('一把透明雨傘',25,()=>{bag.umbrella=true;actKey='';showItems&&showItems();kioskMenu('小林：「最近天氣怪怪的，帶把傘比較安心。」（按 2 拿出來）');});
  add('不用了，謝謝',()=>{el.hidden=true;});}
function eatFood(k){if(!food[k])return false;food[k]--;stam=k==='egg'?Math.min(1,stam+.3):1;if(k==='dish')buzzUntil=performance.now()+60000;stats.ate=(stats.ate||0)+1;return true;}
function hungry(n){return n.need.food<.35;}
function giveFood(n,k){if(!food[k])return '';food[k]--;stats.gave=(stats.gave||0)+1;const was=hungry(n);n.need.food=Math.min(1,n.need.food+(k==='bento'?.7:.3)+(was?.2:0));
  n.like=Math.min(5,n.like+(was?2:1));n.mood=Math.min(1,n.mood+(was?.25:.1));addRep(was?1:0);
  if(k==='dish'){n.like=Math.min(5,n.like+1);addRep(1);return n.o.kid?'這是你自己煮的嗎？好好吃喔！':'你自己煮的？好香！'+(was?'我正好餓了，':'')+'吃起來就像家裡的味道，謝謝你。';}
  const what=k==='bento'?'便當':'茶葉蛋';return was?(n.o.kid?'哇！我肚子好餓喔，謝謝你！':'我正好肚子餓了！這個'+what+'來得剛剛好，謝謝你。'):(n.o.kid?'謝謝！我等一下再吃。':'謝謝你，我現在還不餓，等一下再吃。');}
// --- walking into a neighbour's house: whoever is awake in there notices you, and how they take it depends on how well they know you and the hour
let visitHouse=null;
function visitStep(){const r=myRoom(),H=r&&r.house;if(H===visitHouse)return;const from=visitHouse;visitHouse=H;
  if(!H||from===H||H.no===1||H.lot.tpl==='shop'||H.lot.forSale)return;const now=performance.now()/1000;if((H.visitAt||0)>now)return;
  const fam=people.filter(n=>houses[n.home]===H&&!n.hidden&&!n.lie&&!n.react&&inHouse(n,H)&&n.goal&&n.goal.id!=='sleep');if(!fam.length)return;
  const n=fam.sort((a,b)=>Math.hypot(a.pos.x-pos.x,a.pos.z-pos.z)-Math.hypot(b.pos.x-pos.x,b.pos.z-pos.z))[0];H.visitAt=now+60;stats.visits=(stats.visits||0)+1;
  const night=clock>=22||clock<6,asked=quest&&quest.from&&houses[quest.from.home]===H;
  if(asked)react(n,'你來幫忙啦！謝謝你。',2,'wave');
  else if(night){if(n.like>=3){n.teaAt=now+40;react(n,'嚇我一跳！原來是你啊。這麼晚了，要不要坐一下、喝杯茶？',2.6,'startle');}
    else{n.like=Math.max(-5,n.like-.3);react(n,'哇！你怎麼這麼晚跑進我家？嚇死我了。',2.4,'startle');}}
  else if(n.like>=2){if(!n.o.kid)n.teaAt=now+40;react(n,n.o.kid?'哇，你來我家玩！':'歡迎歡迎！進來坐，不用客氣。要喝杯茶嗎？',2.2,'wave');}
  else if(n.like<=-2){n.like=Math.max(-5,n.like-.2);react(n,'誰讓你進來的？請你出去。',2.2,'glare');}
  else react(n,n.o.kid?'你是誰？你要找我爸爸媽媽嗎？':'喔，你好……有什麼事嗎？',2,'idle');
  if(!night&&n.like>-2){const m=people.find(q=>houses[q.home]===H&&hungPhoto[q.o.name]&&!q.photoTold&&!q.hidden&&!q.lie&&inHouse(q,H)&&q.goal&&q.goal.id!=='sleep');   // someone whose photo you gave them shows you where it hangs (once)
    if(m){m.photoTold=true;setTimeout(()=>{const r2=myRoom();if(!m.hidden&&!m.lie&&inHouse(m,H)&&r2&&r2.house===H){react(m,m.o.kid?'你看你看！你幫我拍的照片在那裡！':'對了，你看！你幫我拍的那張照片，我夾在畫框上了。',2.8,'wave');stats.photoTold=(stats.photoTold||0)+1;}else m.photoTold=false;},2800);}}}
// --- a friend who gave you their key texts you from work: they left the TV or the lamp on. Let yourself in, switch it off, and they thank you.
let forgotDay=-1,forgot=null,tvLeft=null;
// --- the park basketball match: once 阿傑's chapter three is done, every Saturday 3 to 5 pm his team plays at the park hoop ---
const HOOP={x:19.2,z:23.4},GAME_TEAM=['阿傑','阿豪','大衛','阿寬'];let game={day:-1};
const gameOn=()=>!!stats.done['p3_阿傑']&&day%7===6&&clock>=15&&clock<17&&!rainOn&&!typhoonNow();
function gameW(n){if(!gameOn())return null;
  if(GAME_TEAM.includes(n.o.name))return[n.o.name,6,15,17,'hoops',n.o.name==='阿傑'?'今天是公園籃球賽！我先去熱身！':'籃球賽要開始了，我上場囉！'];
  if(n.o.kid||n.o.name==='秀蘭'||n.o.name==='老陳')return[n.o.name,6,15,17,'bench','公園有籃球賽，去幫他們加油！'];return null;}
function gameStep(dt){const near=Math.hypot(pos.x-HOOP.x,pos.z-HOOP.z)<10&&!ride;
  if(gameOn()){if(game.day!==day){game={day,base:baskets,last:baskets,my:0,seen:0,over:false,joined:false};say('🏀 公園籃球賽開始了！（星期六下午 3 點到 5 點，公園的球框）'+(near?'':'去幫阿傑加油吧！'));}
    if(near)game.seen+=dt;
    if(baskets>game.last){const got=baskets-game.last;game.last=baskets;if(near){game.my+=got;tone(784,.12,.12,'triangle');setTimeout(()=>tone(1047,.2,.12,'triangle'),120);
      let k=0;for(const n of people)if(!n.hidden&&!n.lie&&!n.react&&Math.hypot(n.pos.x-HOOP.x,n.pos.z-HOOP.z)<12&&k<3){k++;react(n,['好球！！','進了！太帥了！','再來一球！'][k-1],1.8,'wave');}}}
    return;}
  if(game.day===day&&!game.over){game.over=true;const J=people.find(n=>n.o.name==='阿傑');
    if(game.my>0){const pay=Math.min(game.my,3)*20;cash+=pay;stCash=cash;sfxCoin();addRep(1);stats.games=(stats.games||0)+1;if(J)J.like=Math.min(5,J.like+.8);
      say('🏀 比賽結束！你投進 '+game.my+' 球，大家都在講你（+$'+pay+'、名聲 +1）。');if(J&&!J.hidden)J.react={say:'你今天投得太準了！下星期六再來！',t:3,pose:'wave'};}
    else if(game.seen>=30){if(J)J.like=Math.min(5,J.like+.4);stats.games=(stats.games||0)+1;say('🏀 比賽結束了。阿傑很高興你來幫他加油。'+(J&&J.like<5?'（好感 +0.4）':''));}}}
function carryKind(){const q=quest;if(decorHeld&&!ride&&!onBus&&!seat)return 'box';if(!q||ride||onBus||seat)return null;   // what your hands are full of right now, for the third-person view
  if(q.type==='parcel')return 'box';if(q.type==='deliver'||q.type==='eats')return 'bag';if(q.type==='papers')return q.left&&q.left.length?'papers':null;
  if(q.type==='story'){const s=q.steps&&q.steps[q.i];return s&&s.carry||null;}return null;}
function jolt(k){const q=quest;if(carryKind()!=='cake')return;const was=q.squash||0;q.squash=Math.min(3,was+k);   // jumping (or swimming) with a cake box squashes the cake a little each time
  if(was<2&&q.squash>=2&&q.squash<3)say('🎂 蛋糕盒裡晃了一下……小心！再跳一次蛋糕就要歪了。');
  if(was<3&&q.squash>=3)say(waterDepth()>1?'🎂 糟糕，蛋糕盒泡到水了！蛋糕壓歪了，送到的時候會少拿一點錢。':'🎂 啪！蛋糕歪掉了……送到的時候會少拿一點錢。走路就好，不要跳。');}
const CARRY_SAY={box:['看起來好重，要不要幫忙？','又在幫人送東西啊？真勤勞。'],bag:['好香喔！是便當嗎？','那袋子裡是吃的嗎？聞起來好好吃。'],papers:['今天的報紙來了！','送報紙啊，辛苦了！'],
  cake:['哇，蛋糕！小心拿，不要跑喔。','那盒子綁著緞帶，是蛋糕嗎？'],board:['拿著棋盤，要去下棋嗎？','這棋盤好眼熟……是老王的吧？']};
let carrySaidAt=-1e9;
function carryHello(){const k=carryKind();if(!k||talkN)return;const now=performance.now()/1000;if(now-carrySaidAt<12)return;   // people you pass notice what you are carrying
  for(const n of people){if(n.hidden||n.lie||n.react||n.riding||n.like<-1||(n.carryAt||0)>now)continue;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>2.6)continue;
    const a=roomAt(n.pos.x,n.pos.z),b=myRoom();if((a&&a.house)!==(b&&b.house))continue;
    n.carryAt=now+120;carrySaidAt=now;const L=CARRY_SAY[k];react(n,n.o.kid?'那是什麼？給我看看！':L[Math.floor(Math.random()*L.length)],2.2,n.o.kid?'wave':null);stats.carrySeen=(stats.carrySeen||0)+1;return;}}
// how cosy your home is (0-5): one point for each thing you bought for it, one more once you have arranged them yourself
const DECOR_NAME={plant:'盆栽',art:'掛畫',tank:'金魚缸',lamp:'立燈',chair:'單人沙發'};
function cozy(){if(!homeOwned)return 0;return Object.keys(DECOR_NAME).filter(k=>decorOwn[k]).length+(Object.keys(decorAt).length?1:0);}
const DECOR_SAY={plant:['這盆栽養得好綠！你都怎麼澆水的？','有植物的房間，感覺空氣都變好了。'],art:['這幅畫好好看，在哪裡買的？','牆上掛一幅畫，整個客廳都不一樣了。'],
  tank:['金魚好可愛！牠們有名字嗎？','看金魚游來游去，心情都變好了。'],lamp:['這盞立燈好有質感。','立燈開起來好溫暖喔。'],
  chair:['這張單人沙發看起來好好坐！','這張單人沙發軟綿綿的，好舒服。']};
// the beach shower: you can rinse off too; the water runs while you or a neighbour is under it
let meSandy=-1;
function rinseMe(){const M0=marks.shower&&marks.shower[0];if(!M0||!SHOWER)return;if(ride){say('先下車再去沖水。');return;}
  {const u=people.find(n=>!n.hidden&&n.phase==='at'&&ACT[n.act]&&ACT[n.act].type==='rinse');if(u&&Math.hypot(pos.x-M0.x,pos.z-M0.z)<=4){const ah=people.filter(n=>!n.hidden&&n.goal&&(n.goal.id==='rinseQ'||n.goal.id==='rinseQ2'));SHOWER.myTurn=true;SHOWER.ahead=ah;   // neighbours already in line go first
    say(u.o.name+'正在沖水。'+(ah.length?'前面還有 '+ah.map(n=>n.o.name).join('、')+' 在排，你排在後面':'你在旁邊等一下，沖完就輪到你')+'（走開就不排了）。');return;}}
  if(Math.hypot(pos.x-M0.x,pos.z-M0.z)>1.8){say('走到沖水台下面再按一次。');return;}
  if(SHOWER.me>0)return;SHOWER.me=4;if(!third){const fx=$('showerFx');if(fx){fx.classList.add('on');clearTimeout(rinseMe.t);rinseMe.t=setTimeout(()=>fx.classList.remove('on'),3800);}}stats.rinseMe=(stats.rinseMe||0)+1;
  if(meSandy===day){meSandy=-1;stam=Math.min(1,stam+.2);say('嘩啦啦～身上的海水和沙子都沖掉了，好清爽！體力恢復一點。',true);}
  else say(clock>=11&&clock<16&&seasonIdx===1?'嘩啦啦～大熱天沖一下冷水，好涼快！':'嘩啦啦～水有點冰！',true);}
function showerStep(dt,t){if(!SHOWER)return;if(inSea(pos.x,pos.z))meSandy=day;SHOWER.me=Math.max(0,(SHOWER.me||0)-dt);
  if(SHOWER.myTurn){const M1=marks.shower[0],d=Math.hypot(pos.x-M1.x,pos.z-M1.z);if(d>4||ride)SHOWER.myTurn=false;   // you are waiting your turn: wander off and you lose your place
    else if((SHOWER.ahead||[]).some(n=>!n.hidden&&n.goal&&['rinse','rinseQ','rinseQ2'].includes(n.goal.id))){}   // someone who was in line before you has not had a turn yet: keep waiting
    else if(!people.some(n=>!n.hidden&&n.phase==='at'&&ACT[n.act]&&ACT[n.act].type==='rinse')){SHOWER.myTurn=false;stats.rinseWait=(stats.rinseWait||0)+1;pos.x=M1.x;pos.z=M1.z+.45;rinseMe();}}   // step onto the pad and rinse straight away, before anyone in the queue gets there
  const busy=SHOWER.me>0||people.some(n=>!n.hidden&&n.want&&ACT[n.want]&&ACT[n.want].type==='rinse');   // the one waiting in line steps up once the shower is free
  if(!busy)for(const n of people)if(!n.hidden&&n.goal&&n.goal.id==='rinseQ'&&n.phase==='at'&&!n.react){react(n,n.o.kid?'輪到我了！':'好，換我了。',1.2,null,()=>{if(n.goal&&n.goal.id==='rinseQ'){n.goal=null;setGoal(n,'rinse');}});stats.rinseQueue=(stats.rinseQueue||0)+1;break;}
  if(!people.some(n=>!n.hidden&&n.goal&&n.goal.id==='rinseQ'))for(const n of people)if(!n.hidden&&n.goal&&n.goal.id==='rinseQ2'&&n.phase==='at'&&!n.react){react(n,'往前一格。',1,null,()=>{if(n.goal&&n.goal.id==='rinseQ2'){n.goal=null;setGoal(n,'rinseQ');}});stats.rinseQueue2=(stats.rinseQueue2||0)+1;break;}   // the one at the back moves up when the front place frees
  const on=SHOWER.me>0||people.some(n=>!n.hidden&&n.phase==='at'&&ACT[n.act]&&ACT[n.act].type==='rinse');SHOWER.water.visible=on;
  if(on){SHOWER.water.children.forEach((m,i)=>{m.scale.x=m.scale.z=.7+.6*Math.abs(Math.sin(t*23+i*1.7));});const M0=marks.shower[0];SHOWER.snd=(SHOWER.snd||0)-dt;
    if(SHOWER.snd<=0&&Math.hypot(pos.x-M0.x,pos.z-M0.z)<14){SHOWER.snd=.45;noise(.5,2600,.9,.05);}}}
function guestDecorStep(){if(!homeOwned)return;const now=performance.now()/1000;   // a guest who has settled in looks around and says something about one of your things
  const ck=decorG.chair&&(decorG.chair.userData.acts||[])[0],chairFree=ck&&decorOwn.chair&&decorHeld!=='chair'&&!ACT[ck].decorOff&&!(seat&&seat.k===ck)&&!people.some(m=>m.want===ck&&!m.hidden);
  for(const n of people){if(n.hidden||!n.goal||n.goal.id!=='guest')continue;
    if(n.tryChair&&n.phase==='at'&&!n.react){n.tryChair=false;if(n.want===ck){react(n,['哇，真的好舒服！整個人陷進去了。','嗯～這張沙發坐起來剛剛好。'][Math.floor(Math.random()*2)],2.6,'wave');n.like=Math.min(5,n.like+.1);stats.chairTry=(stats.chairTry||0)+1;}continue;}   // they got up to try your armchair, and now they are in it
    if(n.phase!=='at'||n.decorSaid||n.react)continue;
    if(!n.guestAt){n.guestAt=now;continue;}if(now-n.guestAt<5)continue;n.decorSaid=true;n.guestAt=0;
    const own=Object.keys(DECOR_SAY).filter(k=>decorOwn[k]&&decorG[k]&&decorHeld!==k);if(!own.length){react(n,'你家好空喔，可以去商店買點擺設，盆栽啊、金魚缸啊。',2.6,null);continue;}
    if(chairFree&&n.want!==ck&&Math.random()<.5){react(n,'那張單人沙發看起來好好坐，我可以坐坐看嗎？',2.6,'wave',()=>{   // they get up, walk over and sit in it (if it is still free by then)
        if(decorOwn.chair&&!ACT[ck].decorOff&&!(seat&&seat.k===ck)&&!people.some(m=>m!==n&&m.want===ck&&!m.hidden)&&n.goal&&n.goal.id==='guest'){n.want=ck;n.tryChair=true;}});stats.decorPraise=(stats.decorPraise||0)+1;continue;}
    let k=own[0],best=1e9;for(const q of own){const g=decorG[q],d=Math.hypot(g.position.x-n.pos.x,g.position.z-n.pos.z);if(d<best){best=d;k=q;}}   // the thing nearest to where they are sitting
    const L=DECOR_SAY[k];let line=k==='lamp'&&(clock>=18||clock<6)?L[1]:L[Math.floor(Math.random()*L.length)];if(decorAt[k])line+='擺在這裡剛剛好！';
    react(n,line,2.8,'wave');stats.decorPraise=(stats.decorPraise||0)+1;}}
function forgotStep(){
  if(forgot){const H=forgot.H,fam=people.filter(n=>houses[n.home]===H);
    if(!H.S.tv&&!H.S.lamp){const n=forgot.n;forgot=null;cash+=30;stCash=cash;sfxCoin();fam.forEach(m=>m.like=Math.min(5,m.like+1));stats.forgot=(stats.forgot||0)+1;addRep(1);
      say('📱 '+n.o.name+'：「家裡的電視和燈都關好了？太感謝你了！這 $30 給你買飲料。」（'+H.no+'號一家都更喜歡你了）');return;}
    if(fam.some(n=>!n.hidden)){const n=forgot.n;tvLeft={H};forgot=null;say('📱 '+n.o.name+'：「我們回家了，電視還開著……沒關係啦，下次再麻煩你。」');}
    return;}
  if(tvLeft){const H=tvLeft.H,m=people.find(q=>houses[q.home]===H&&!q.hidden&&!q.lie&&inHouse(q,H));   // whoever gets in first sees the TV that was left on all day, and switches it off (unless someone has sat down to watch it)
    if(!H.S.tv)tvLeft=null;else if(m&&!people.some(q=>houses[q.home]===H&&!q.hidden&&ACT[q.act]&&ACT[q.act].type==='tv'&&q.phase==='at')){tvLeft=null;H.S.tv=false;applySwitches();stats.tvOffHome=(stats.tvOffHome||0)+1;
      if(!m.react)react(m,m.o.kid?'電視開了一整天耶！關掉關掉。':'咦，電視果然開了一整天……關掉關掉，好浪費電。',2.4,null);}}
  if(forgotDay===day||clock<9.5||clock>15||Math.random()>1/400)return;
  const Hs=houses.filter(H=>houseKeys[H.no]&&!H.S.tv&&!H.S.lamp);if(!Hs.length)return;
  const H=Hs[Math.floor(Math.random()*Hs.length)],fam=people.filter(n=>houses[n.home]===H);if(!fam.length||!fam.every(n=>n.hidden))return;
  const n=fam.filter(m=>!m.o.kid).sort((a,b)=>b.like-a.like)[0];if(!n)return;
  startForgot(H,n);}
function startForgot(H,n){forgotDay=day;H.S.tv=true;applySwitches();forgot={H,n};sfxBell();
  say('📱 '+n.o.name+'傳訊息：「我出門的時候忘記關'+H.no+'號家裡的電視了！你有我家的鑰匙，可以幫我進去關掉嗎？」（進門後點電視就能關）');}
// --- the speed camera: past it at over 40 km/h in anything with an engine and it flashes; a $30 ticket comes in the post (or straight out of your wallet if you have no home yet)
const SPEEDCAM={x:-18,lim:40};let camAt=0,camFlashT=0;
function camAhead(){const r=ride;if(!r||!r.S||!r.S.tank)return false;const S=WORLD.street;if(r.z<S.z0||r.z>S.z1)return false;const dx=SPEEDCAM.x-r.x,fx=Math.cos(r.h)*Math.sign(r.v||1);return Math.abs(dx)<35&&(Math.abs(dx)<2||dx*fx>0);}   // driving towards the camera on the main street, within 35 m
function speedCamStep(dt){if(camFlashT>0){camFlashT-=dt;const k=Math.max(0,camFlashT/.25);camFlashes.forEach(f=>{f.fl.intensity=k*9;f.lens.material.color.setHex(k>.1?0xffffff:0x223344);});}
  const r=ride;if(!r||!r.S||!r.S.tank||quest&&quest.type==='race')return;const S=WORLD.street;if(Math.abs(r.x-SPEEDCAM.x)>1.3||r.z<S.z0||r.z>S.z1)return;
  const kmh=Math.abs(r.v)*3.6,now=performance.now();if(kmh<=SPEEDCAM.lim+2||now-camAt<6000)return;camAt=now;camFlashT=.25;stats.camFines=(stats.camFines||0)+1;
  tone(2400,.05,.08,'square');const fine=30;
  if(homeOwned&&mailBox.length<6){mailBox.push({k:'bill',amt:fine,t:'超速罰單（'+Math.round(kmh)+' km/h，限速 40）'});const H=houses.find(h=>h.lot.forSale);if(H&&H.mailFlag)H.mailFlag.visible=true;say('📸 喀嚓！你開到 '+Math.round(kmh)+' km/h，被測速照相拍到了（這裡限速 40）。$'+fine+' 的罰單會寄到你家信箱。');}
  else{cash=Math.max(0,cash-fine);stCash=cash;say('📸 喀嚓！你開到 '+Math.round(kmh)+' km/h，被測速照相拍到了（這裡限速 40）。罰單 $'+fine+'，直接從錢包扣掉了。');}}
// --- the alarm clock on the bedside table: set what time it wakes you when you sleep (Z in a bed); it rings, and anyone at home says good morning
let alarmH=7;
function alarmMenu(){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='⏰ 鬧鐘';const p=document.createElement('p');el.append(h,p);
  p.textContent='現在設定 '+alarmH+' 點叫你起床。要改成幾點？';
  for(const t of [6,7,8,9]){const b=document.createElement('button');b.type='button';b.textContent=t+' 點'+(t===alarmH?'（現在）':t===6?'（早起看日出）':t===9?'（睡晚一點）':'');b.onclick=()=>{alarmH=t;el.hidden=true;tone(1760,.08,.08,'square');say('⏰ 鬧鐘改成 '+t+' 點了。躺到床上按 Z 睡覺，'+t+' 點會叫你起床。');canvas.focus({preventScroll:true});};el.appendChild(b);}
  const b=document.createElement('button');b.type='button';b.textContent='不改了';b.onclick=()=>{el.hidden=true;};el.appendChild(b);}
function alarmRing(){stats.alarms=(stats.alarms||0)+1;for(let i=0;i<3;i++){setTimeout(()=>tone(2093,.09,.1,'square'),i*420);setTimeout(()=>tone(2093,.09,.1,'square'),i*420+150);}
  const msg=$('phys').textContent;setTimeout(()=>say('⏰ 嗶嗶——嗶嗶——鬧鐘響了！'+msg),50);
  const r=myRoom(),H=r&&r.house;if(!H)return;const n=people.find(m=>inHouse(m,H)&&!m.lie&&!m.react&&m.like>=0);if(n)setTimeout(()=>{if(!n.react)react(n,n.o.kid?'早安！你也起床了喔！':'早安！睡得好嗎？',2,'wave');},1500);}
function kioskStep(t){if(!kiosk.clerk){const K=KIOSK,c=makePerson(person('便利亭店員小林',1.7,0xe3b48e,0x1c1410,0x2a9d6a,0x2b2b33,0x111111,false,null,null,.8,.6,{}));   // made on the first frame: people can only be built once their parts are ready
    interact[interact.length-1].userData={tip:'點一下：跟店員小林買東西',act:()=>kioskMenu()};c.root.position.set(K.x+.6,c.stand,K.z-.45);c.root.rotation.y=Math.PI;c.tag.hidden=true;kiosk.clerk=c;}
  const night=dark>.4;kiosk.light.intensity=night?2.2:.3;kiosk.glass.emissive.setHex(night?0x5a7468:0x000000);const c=kiosk.clerk;c.root.visible=Math.hypot(KIOSK.x-pos.x,KIOSK.z-pos.z)<60;
  if(c.root.visible){c.J.neck.rotation.y=Math.sin(t*.4)*.5;c.J.ar.rotation.x=-.5+Math.sin(t*1.3)*.1;}}
function patrolStep(dt,t){const c=pcar,r=ride,now=performance.now(),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  if(!c.on){if(heat>=2&&r&&r.S.tank&&onAnyRoad(r.x,r.z)&&!(quest&&quest.type==='race')&&now-c.offAt>20000){const S=WORLD.street,back=Math.cos(r.h)*Math.sign(r.v||1)>=0?-1:1;
      c.x=cl(r.x+back*46,-100,100);c.z=(S.z0+S.z1)/2;c.h=back<0?0:Math.PI;c.v=7;c.on=true;c.chase=(c.chase||0)+1;c.g.visible=true;c.lost=0;c.stopT=0;c.jamT=c.flowT=0;c.doneT=0;c.sir=0;say('🚨 巡邏車追來了！把車停下來，讓巡邏員開單（越多顆星罰越多）。想跑也可以：它只走馬路，開上草地、沙灘或開船離它遠一點，撐 9 秒就甩掉了。');}
    return;}
  const fl=Math.floor(t*5)%2;c.red.color.setRGB(fl?4:.2,.03,.03);c.blue.color.setRGB(.03,.06,fl?.2:4);
  if(c.doneT>0){c.doneT-=dt;c.v=Math.max(0,c.v-10*dt);if(c.doneT<=0){c.on=false;c.g.visible=false;c.offAt=now;}return;}
  const tx=r?r.x:pos.x,tz=r?r.z:pos.z,dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz),pv=r?Math.abs(r.v):Math.hypot(vel.x,vel.z);
  c.h+=cl(angDiff(Math.atan2(-dz,dx),c.h),-2.4*dt,2.4*dt);
  c.jamT=c.v<.5&&d>=10?(c.jamT||0)+dt:0;c.flowT=c.jamT>4?8:Math.max(0,(c.flowT||0)-dt);   // held up behind a car that has stopped to let it by: for a few seconds the traffic drives on, or the two would wait for each other, with the street shut behind them
  const top=(r?r.S.max:5)*1.06+.6,vt0=d>13?top:d>7.5?Math.min(top,pv+2):0;let vt=vt0;
  {const fx=Math.cos(c.h),fz=-Math.sin(c.h);for(const k of cars){if(!k.on)continue;const ax=k.x-c.x,az=k.z-c.z,f=ax*fx+az*fz,lat=-ax*fz+az*fx;
    if(f>-7&&f<40&&Math.abs(lat)<6&&!(k.bus&&k.dwell>0)&&!(c.flowT>0)){k.yieldT=.4;if(k.pcYield!==c.chase){k.pcYield=c.chase;stats.pcarYield=(stats.pcarYield||0)+1;}}   // siren on: the traffic ahead, both ways, pulls over to the kerb the way it does for the ambulance
    if(k.yieldT>0&&k.v<.4&&Math.abs(lat)>1)continue;   // already stopped at the side: it squeezes past
    if(f>0&&f<7+c.v*c.v/16&&Math.abs(lat)<1.7)vt=Math.min(vt,k.v*.9+Math.sqrt(Math.max(0,20*(f-5.8))));}}   // it does not drive through the traffic: it slows behind whatever is in front
  c.v+=cl(vt-c.v,-16*dt,5.5*dt);
  const nx=c.x+Math.cos(c.h)*c.v*dt,nz=c.z-Math.sin(c.h)*c.v*dt;if(onAnyRoad(nx,nz)||!onAnyRoad(c.x,c.z)){c.x=nx;c.z=nz;}else c.v=Math.max(0,c.v-20*dt);   // it keeps to the roads
  c.g.position.set(c.x,0,c.z);c.g.rotation.y=c.h;spinWheels(c,c.v,dt,0);carLights(c,false);
  c.lookT=(c.lookT||0)-dt;if(c.lookT<=0){c.lookT=1;const me=r?{x:r.x,z:r.z}:pos;   // people outside hear the siren: some stop and look (once each chase), and friends who see it is you say so
    for(const n of people){if(n.hidden||n.lie||n.riding||n.react||n.pcLook===c.chase||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-c.x,n.pos.z-c.z)>16)continue;n.pcLook=c.chase;if(Math.random()<.4)continue;
      const you=n.like>=2&&Math.hypot(n.pos.x-me.x,n.pos.z-me.z)<20;stats.pcarWatch=(stats.pcarWatch||0)+1;if(you){stats.pcarSeenYou=(stats.pcarSeenYou||0)+1;n.sawChase=day;}
      react(n,you?'欸？被巡邏車追的那個……不是你嗎？':n.o.kid?'哇！巡邏車！好酷喔！':n.guard?'同事在追人，大家站旁邊一點。':['咦？巡邏車在追誰啊？','警笛好大聲……發生什麼事了？'][Math.random()<.5?0:1],2.4,null);n.react.at={pos:c.g.position};}}
  c.sir-=dt;if(c.sir<=0){c.sir=.9;const v=.07*hear(c.x,c.z,70);tone(740,.42,v,'square');setTimeout(()=>tone(587,.42,v,'square'),450);}
  if(d<10&&pv<1){c.stopT+=dt;if(c.stopT>1.1&&c.v<.5)ticket();}else c.stopT=0;
  c.lost=d>(onAnyRoad(tx,tz)?60:24)?c.lost+dt:0;if(heat===0||c.lost>9){                           // on the road it sees you from far off; off the road (lawns, beach, sea) you only need to get 24 m clear
if(heat)say('你甩掉巡邏車了。不過星星還在，再被看到違規它會再來。');c.on=false;c.g.visible=false;c.offAt=now;}}
const SAVE_KEY='sunset-street-save-1';
function saveGame(){if(noSave)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify({aptOwn,dreams,trinket,mainDone,mainStage,mainT:+mainT.toFixed(1),mainGot,crates:crateSave(),goods:mainYardSave(),clinicReg,fluShot,aptMailDay,neonCol,fuelCan,coldWarm:!!(meCold&&meCold.warm),cold:meCold?meCold.day:null,coldDay:meColdDay,wetMe:+meWet.toFixed(2),stools:stoolSave(),chairs:chairSave(),trunk:trunkSave(),whistled:people.filter(n=>n.whistleDay!=null).map(n=>[n.o.name,n.whistleDay]),roofb:roofBallSave(),spillMem:[spillDay,spillJuice?[spillJuice.n.o.name,spillJuice.day]:null],dogScare:people.filter(n=>n.dogScareDay===day).map(n=>[n.o.name,day,n.dogScareTold===day?1:0]),dogHome:pets[0]&&pets[0].scareHome?day:null,carLocked:!!(rides[0]&&rides[0].locked&&!rides[0].away),danceDays:people.filter(n=>n.carDanceDay===day||n.carBobDay===day).map(n=>[n.o.name,n.carDanceDay===day?1:0,n.carBobDay===day?1:0,day]),woke:people.filter(n=>n.wokeDay!=null).map(n=>[n.o.name,n.wokeDay,n.wokeSaid?1:0]),honkMem:people.filter(n=>n.honkMem!=null).map(n=>[n.o.name,n.honkMem,n.honkMemSaid?1:0,n.hornHiDay==null?-1:n.hornHiDay]),peekDays:[kidCarDay,kidPeekDay,npcPeekDay],clock,cash,rep,drinks,plush,clawMiss:claw.miss,kioskBears,kioskLotDay,kioskLotWho,bearBack:lostBearHeld?[lostBearHeld.n.o.name,lostBearHeld.ci]:null,bearLost:lostBear?[lostBear.n.o.name,+lostBear.x.toFixed(2),+lostBear.z.toFixed(2),lostBear.ci,lostBear.day]:null,cheap:[kioskCheap.night,kioskCheap.left],stamps:kioskStamps,sns:[sns.f,sns.posts,sns.likes,sns.feed,sns.npc,sns.req],food,houseKeys,alarmH,stam,bag,order:orderSave(),kept:KEPT,share:shareSave(),hire:hireSave(),castle:castleSave(),kidc:kidCastleSave(),seajob:seaJobSave(),stk:stkSave(),air:airSave(),bank:bankSave(),tre:treSave(),derby:derbySave(),x:onRoofTop?aloft.fx:pos.x,z:onRoofTop?aloft.fz:aloft?WORLD.isle.z+2.5:pos.z,yaw,shop:shopSave(),rides:rides.filter(r=>!r.shop&&!r.work).map(r=>r.away?[valet.stopX,valet.busDir>0?LN.e:LN.w,valet.busDir>0?0:Math.PI,r.fuel]:[r.x,r.z,r.h,r.fuel]),third,outfit:tryOn?tryOn.was:outfit,mail:[mailDay,mailBox],typhoon:typhoonDay,catTrust:cat.trust,treats:dogTreats,crumbs,walkDay:dogWalkDay,kgDay:kidGameDay,catFedDay:cat.fedDay||0,wallet:wallet.held?wallet.n.o.name:'',litter:[litterBag,litterDone],wear:wearOwned,hairIdx,hairCol,sick:sickWho?[sickWho.o.name,sickWho.sick]:null,wp:waypoint?[waypoint.x,waypoint.z,waypoint.name]:null,day,fishBag,paintIdx,walks,REL,album,shells,gifted,iceCreams,fishGot,isleSeen,carUp,carKind,carDmg,motoDmg,carDirt,insUntil,safeM,fares,daily,waves,homeOwned,rent:[homeRented,rentDay],stallOwned,stallTill,stallSold,decorOwn,decorAt,starGot,raceBest,seaBest,jetBest,rivalWins,paperDay,stats,busTrips,taxiTrips,fishCount,baskets,likes:Object.fromEntries(people.map(n=>[n.o.name,n.like])),owe:people.filter(n=>n.owesDrink).map(n=>n.o.name),kidPlay:Object.fromEntries(people.filter(n=>n.seekDay!=null||n.hideDay!=null||n.kidFeedDay!=null||n.iceDay!=null||n.iceBiteDay!=null||n.plushDay!=null||n.clawDay!=null).map(n=>[n.o.name,[n.seekDay==null?-1:n.seekDay,n.hideDay==null?-1:n.hideDay,n.kidFeedDay==null?-1:n.kidFeedDay,n.iceDay==null?-1:n.iceDay,n.iceBiteDay==null?-1:n.iceBiteDay,n.plushDay==null?-1:n.plushDay,n.clawDay==null?-1:n.clawDay]])),pdaily:Object.fromEntries(people.map(n=>[n.o.name,[n.picDay,n.wayDay,n.sunPicDay,n.sunBuddyDay,n.sunSend,n.sunSent,n.sunThank?1:null]]).filter(e=>e[1].some(v=>v!=null))),fav:Object.fromEntries(people.filter(n=>n.favKnown||n.askLook!=null).map(n=>[n.o.name,[n.favKnown?1:0,n.askLook==null?-1:n.askLook]])),look:Object.fromEntries(people.filter(n=>n.lookSeen!=null).map(n=>[n.o.name,n.lookSeen])),sawChase:Object.fromEntries(people.filter(n=>n.sawChase!=null).map(n=>[n.o.name,n.sawChase])),scare:Object.fromEntries(people.filter(n=>n.scaredBy).map(n=>[n.o.name,[n.scaredBy.day,n.scaredBy.why,n.scaredBy.moto?1:0,n.scaredSaid?1:0]])),dents:homeCars().filter(P=>P.dent).map(P=>[P.m.owner,P.dentFee||30]),tvAsk:[forgotDay,forgot?[forgot.H.id,forgot.n.o.name]:null,tvLeft?tvLeft.H.id:null]}));}catch(e){}}
function loadGame(){try{const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(!d||typeof d.cash!=='number')return false;for(const k in dreams)delete dreams[k];for(const k in d.dreams||{}){const e=d.dreams[k];if(Array.isArray(e))dreams[k]=[e[0]|0,e[1]|0,e[2]|0];}trinket=[1,2].includes(d.trinket)?d.trinket:0;hatShow();mainDone=d.mainDone|0;mainStage=d.mainStage|0;mainT=+d.mainT||0;mainGot=d.mainGot|0;mainRestore();if(Array.isArray(d.stools))stoolLoad(d.stools);if(Array.isArray(d.chairs))chairLoad(d.chairs);if(Array.isArray(d.trunk))trunkLoad(d.trunk);if(Array.isArray(d.whistled))for(const e of d.whistled){const n=Array.isArray(e)&&people.find(m=>m.o.name===e[0]);if(n&&typeof e[1]==='number')n.whistleDay=e[1];}if(Array.isArray(d.roofb))roofBallLoad(d.roofb);
  if(Array.isArray(d.spillMem)){if(typeof d.spillMem[0]==='number')spillDay=d.spillMem[0];const J=d.spillMem[1],n=Array.isArray(J)&&people.find(m=>m.o.name===J[0]);spillJuice=n&&typeof J[1]==='number'?{n,day:J[1]}:null;}   // who still owes you a juice for the oranges
  if(Array.isArray(d.dogScare))for(const e of d.dogScare){const n=Array.isArray(e)&&people.find(m=>m.o.name===e[0]);if(n&&typeof e[1]==='number'){n.dogScareDay=e[1];if(e[2])n.dogScareTold=e[1];}}   // the owner still remembers you scared 小黃 today
  if(pets[0]&&typeof d.dogHome==='number'&&d.dogHome===d.day)pets[0].scareHome=true;meCold=typeof d.cold==='number'?{day:d.cold,warm:!!d.coldWarm}:null;meColdDay=typeof d.coldDay==='number'?d.coldDay:-1;clinicReg=typeof d.clinicReg==='number'?d.clinicReg:-1;fluShot=typeof d.fluShot==='number'?d.fluShot:-9;aptMailDay=typeof d.aptMailDay==='number'?d.aptMailDay:-9;neonCol=[0,1,2].includes(d.neonCol)?d.neonCol:-1;fuelCan=d.fuelCan===true;setAptOwn(d.aptOwn===true);meWet=typeof d.wetMe==='number'?Math.max(0,Math.min(1,d.wetMe)):0;soakSaid=meWet>.5;
  clock=d.clock;cash=d.cash;rep=d.rep;if(rides[0])rides[0].locked=!!d.carLocked;if(Array.isArray(d.danceDays))for(const[nm,dc,bb,dd]of d.danceDays){const n=people.find(m=>m.o.name===nm);if(n&&typeof dd==='number'){if(dc)n.carDanceDay=dd;if(bb)n.carBobDay=dd;}}if(Array.isArray(d.woke))for(const[nm,dd,sd]of d.woke){const n=people.find(m=>m.o.name===nm);if(n&&typeof dd==='number'){n.wokeDay=dd;n.wokeSaid=!!sd;}}if(Array.isArray(d.honkMem))for(const[nm,dd,sd,hh]of d.honkMem){const n=people.find(m=>m.o.name===nm);if(n&&typeof dd==='number'){n.honkMem=dd;n.honkMemSaid=!!sd;if(typeof hh==='number'&&hh>=0)n.hornHiDay=hh;}}if(Array.isArray(d.peekDays)){[kidCarDay,kidPeekDay,npcPeekDay]=d.peekDays.map(v=>typeof v==='number'?v:-1);}drinks=d.drinks||0;plush=d.plush||0;claw.miss=d.clawMiss||0;kioskBears=Math.max(0,Math.min(20,d.kioskBears|0));kioskLotDay=typeof d.kioskLotDay==='number'?d.kioskLotDay:-1;kioskLotWho=typeof d.kioskLotWho==='string'&&people.some(n=>n.o.name===d.kioskLotWho)?d.kioskLotWho:'';kioskLedgeShow();{const B=Array.isArray(d.bearBack)&&people.find(n=>n.o.name===d.bearBack[0]);lostBearHeld=B?{n:B,ci:(d.bearBack[1]|0)%5}:null;}
  lostBearGone();{const A=d.bearLost;const n=Array.isArray(A)&&people.find(m=>m.o.name===A[0]);if(n&&A[4]===day&&isFinite(A[1])&&isFinite(A[2])){const ci=(A[3]|0)%5,g=plushMesh(ci);g.position.set(A[1],.07,A[2]);g.rotation.set(0,1,1.35);scene.add(g);lostBear={n,g,x:A[1],z:A[2],t:8,ci,day,said:1};}}   // a bear left lying on the ground today is still there (the child already knows it is gone)
  if(Array.isArray(d.sns)){sns.f=Math.max(0,d.sns[0]|0);sns.posts=Math.max(0,d.sns[1]|0);sns.likes=Math.max(0,d.sns[2]|0);if(Array.isArray(d.sns[3]))sns.feed=d.sns[3].filter(q=>q&&typeof q==='object'&&Array.isArray(q.cm)).slice(-6);const rq=d.sns[5];if(rq&&typeof rq==='object'&&typeof rq.who==='string'&&SNS_REQ_SUBJ.includes(rq.subj))sns.req={who:rq.who,subj:rq.subj,day:rq.day|0,done:rq.done?1:0,warned:rq.warned?1:0};if(Array.isArray(d.sns[4]))sns.npc=d.sns[4].filter(q=>q&&typeof q==='object'&&typeof q.who==='string').slice(-5);}
  kioskStamps=Math.max(0,Math.min(4,d.stamps|0));if(Array.isArray(d.cheap)&&(d.cheap[0]===null||typeof d.cheap[0]==='number')){kioskCheap.night=d.cheap[0];kioskCheap.left=Math.max(0,Math.min(2,d.cheap[1]|0));}orderLoad(d.order);shareLoad(d.share);bankLoad(d.bank);treLoad(d.tre);derbyLoad(d.derby);castleLoad(d.castle);kidCastleLoad(d.kidc);seaJobLoad(d.seajob);stkLoad(d.stk);airLoad(d.air);KEPT.length=0;if(Array.isArray(d.kept))for(const K of d.kept)if(K&&houses[K.h])KEPT.push({h:K.h,no:K.no,wet:!!K.wet,soaked:!!K.soaked});for(const k in food)food[k]=d.food&&d.food[k]||0;if(d.houseKeys)Object.assign(houseKeys,d.houseKeys);if(d.alarmH>=6&&d.alarmH<=9)alarmH=d.alarmH;stam=d.stam;Object.assign(bag,d.bag);pos.x=d.x;pos.z=d.z;yaw=d.yaw;
  for(const n of people)if(d.likes&&d.likes[n.o.name]!=null)n.like=d.likes[n.o.name];
  if(d.third)setView(true);if(d.wear){wearOwned=d.wear.filter(k=>k>=0&&k<SHOP_WEAR.length+TOWN_WEAR.length);railSync();}if(d.outfit&&(d.outfit<WEAR_FREE||wearOwned.includes(d.outfit-WEAR_FREE)))wear(d.outfit);if(d.hairIdx!=null)setHair(d.hairIdx,d.hairCol||0);if(d.day)day=d.day;if(typeof d.typhoon==='number')typhoonDay=d.typhoon;if(typeof d.catTrust==='number')cat.trust=d.catTrust;if(typeof d.treats==='number')dogTreats=d.treats;if(typeof d.crumbs==='number'&&d.crumbs>=0)crumbs=Math.min(15,Math.floor(d.crumbs));if(typeof d.walkDay==='number')dogWalkDay=d.walkDay;if(typeof d.kgDay==='number')kidGameDay=d.kgDay;if(typeof d.catFedDay==='number'&&d.catFedDay>0)cat.fedDay=d.catFedDay;if(d.mail){mailDay=d.mail[0];mailBox=d.mail[1]||[];const H=houses.find(h=>h.lot.forSale);if(H&&H.mailFlag)H.mailFlag.visible=mailBox.length>0;}{const w=typeof d.wallet==='string'?people.find(n=>n.o.name===d.wallet):null;if(w){wallet.n=w;wallet.held=true;}}if(d.litter){litterBag=d.litter[0]||0;litterDone=d.litter[1]||0;litterTold=litterDone>0;}if(d.sick&&!sickWho){const n=typeof d.sick[0]==='string'?people.find(m=>m.o.name===d.sick[0]):null;if(n){n.sick=d.sick[1];sickWho=n;sickTold=true;}}if(d.wp){waypoint={x:d.wp[0],z:d.wp[1],name:d.wp[2]};wpBeam.position.set(d.wp[0],20,d.wp[1]);wpBeam.visible=true;}fishBag=d.fishBag||0;walks=d.walks||0;if(d.REL)Object.assign(REL,d.REL);if(d.stats&&d.stats.done&&d.stats.done.citizen)$('title').textContent='夕陽街 · 榮譽市民';if(d.album)Object.assign(album,d.album);shells=d.shells||0;if(d.gifted)Object.assign(gifted,d.gifted);iceCreams=d.iceCreams||0;if(d.fishGot)Object.assign(fishGot,d.fishGot);isleSeen=!!d.isleSeen;if(d.carUp)Object.assign(carUp,d.carUp);if(d.carKind&&d.carKind!=='sedan')setCarKind(d.carKind);carDmg=d.carDmg||0;motoDmg=d.motoDmg||0;motoTune();shopLoad(d.shop);carDirt=d.carDirt||0;insUntil=d.insUntil==null?-1:d.insUntil;safeM=d.safeM||0;showDirt();applyTune();fares=d.fares||0;if(d.daily&&d.daily.list)daily=d.daily;waves=d.waves||0;homeOwned=!!d.homeOwned;if(d.rent){homeRented=!!d.rent[0]&&homeOwned;rentDay=d.rent[1]||0;}stallOwned=!!d.stallOwned;stallTill=d.stallTill||0;stallSold=d.stallSold||0;if(d.decorOwn){Object.assign(decorOwn,d.decorOwn);if(d.decorAt)Object.assign(decorAt,d.decorAt);showDecor();}if(d.starGot)Object.assign(starGot,d.starGot);raceBest=d.raceBest||0;seaBest=d.seaBest||0;jetBest=d.jetBest||0;rivalWins=d.rivalWins||0;paperDay=d.paperDay||0;if(d.paintIdx)setPaint(d.paintIdx);if(d.stats)Object.assign(stats,d.stats),setTimeout(syncPhotos,0);busTrips=d.busTrips||0;taxiTrips=d.taxiTrips||0;if(Array.isArray(d.owe))for(const n of people)n.owesDrink=d.owe.includes(n.o.name);if(d.kidPlay&&typeof d.kidPlay==='object')for(const n of people){const v=d.kidPlay[n.o.name];if(Array.isArray(v)){if(typeof v[0]==='number'&&v[0]>=0)n.seekDay=v[0];if(typeof v[1]==='number'&&v[1]>=0)n.hideDay=v[1];if(typeof v[2]==='number'&&v[2]>=0){n.kidFeedDay=v[2];n.chaseDay=v[2];}if(typeof v[3]==='number'&&v[3]>=0)n.iceDay=v[3];if(typeof v[4]==='number'&&v[4]>=0)n.iceBiteDay=v[4];if(typeof v[5]==='number'&&v[5]>=0)n.plushDay=v[5];if(typeof v[6]==='number'&&v[6]>=0)n.clawDay=v[6];}}   // hide and seek already played today
    for(const PD of[d.pdaily||(d.daily&&!d.daily.list&&typeof d.daily==='object'?d.daily:null)])if(PD)for(const n of people){const v=PD[n.o.name];if(Array.isArray(v)){const k=['picDay','wayDay','sunPicDay','sunBuddyDay','sunSend','sunSent','sunThank'];k.forEach((f,i)=>{if(typeof v[i]==='number')n[f]=v[i];});}}if(d.fav&&typeof d.fav==='object')for(const n of people){const v=d.fav[n.o.name];if(Array.isArray(v)){n.favKnown=!!v[0];if(v[1]>=0)n.askLook=v[1];}}if(d.look&&typeof d.look==='object')for(const n of people){const v=d.look[n.o.name];if(typeof v==='string')n.lookSeen=v;}if(d.sawChase&&typeof d.sawChase==='object')for(const n of people){const v=d.sawChase[n.o.name];if(typeof v==='number')n.sawChase=v;}if(d.scare&&typeof d.scare==='object')for(const n of people){const q=d.scare[n.o.name];if(Array.isArray(q)&&['walk','speed','splash','ice','honk'].includes(q[1])){n.scaredBy={day:+q[0]||0,why:q[1],moto:!!q[2]};n.scaredSaid=!!q[3];}}fishCount=d.fishCount||0;baskets=d.baskets||0;
  (d.dents||[]).forEach(q=>{const P=parked.find(p=>p.m.owner===q[0]);if(P){P.dent=true;P.dentFee=q[1];dentShow(P,true);}else dreamDents[q[0]]=q[1];});   // a dent nobody owned up to is still there
  if(d.tvAsk&&d.tvAsk[0]===day){forgotDay=day;const f=d.tvAsk[1],H=f&&houses[f[0]],n=f&&people.find(m=>m.o.name===f[1]);   // a TV favour asked today is still waiting after a reload
    if(H&&n){forgot={H,n};H.S.tv=true;H.wantTv=false;applySwitches();}else if(d.tvAsk[2]!=null&&houses[d.tvAsk[2]]){const T=houses[d.tvAsk[2]];tvLeft={H:T};T.S.tv=true;T.wantTv=false;applySwitches();}}   // wantTv: so the house's own TV keeper does not switch it off on the first frame
  (d.rides||[]).forEach((q,i)=>{const r=rides[i];if(r&&!(i===1&&q[0]===3.3&&q[1]===3.3)){   /* a bicycle never moved from its old place, in your car's way, takes the new one */r.x=q[0];r.z=q[1];r.h=q[2];if(q[3]!=null)r.fuel=q[3];r.g.position.set(r.x,0,r.z);r.g.rotation.y=r.h;}});hireLoad(d.hire);crateLoad(d.crates);mainYardLoad(d.goods);return true;}catch(e){return false;}}
let noSave=false;
// --- your record: how far you have gone and what you have done; reaching a mark earns a badge and a little money ---
const stats={walk:0,drive:0,jobs:0,earned:0,done:{}};let stLast=null,stCash=null,stQuest=null;
const BADGES=[['walk1',()=>stats.walk>=500,'小小散步家：走了 500 公尺',20],['walk2',()=>stats.walk>=3000,'健走高手：走了 3 公里',60],
  ['drive1',()=>stats.drive>=1000,'新手駕駛：開（騎）了 1 公里',20],['drive2',()=>stats.drive>=8000,'老司機：開（騎）了 8 公里',80],
  ['job1',()=>stats.jobs>=1,'熱心鄰居：完成第 1 個任務',10],['job5',()=>stats.jobs>=5,'街上的好幫手：完成 5 個任務',50],['job15',()=>stats.jobs>=15,'夕陽街之星：完成 15 個任務',150],
  ['cab',()=>fares>=3,'小黃司機：載了 3 位客人',40],['tower',()=>stats.tower>=1,'登高望遠：爬上燈塔頂',40],['boss',()=>stallOwned,'小老闆：買下公園的小吃攤',0],['boss2',()=>(stats.stallCash||0)>=300,'生意興隆：從攤子收了 $300',60],
  ['bus',()=>busTrips>=1,'搭過公車了',5],['taxi',()=>taxiTrips>=1,'搭過計程車了',5],['taxi10',()=>taxiTrips>=10,'計程車常客：坐了 10 次計程車（司機都認得你了）',10],['lift5',()=>(stats.lifts||0)>=5,'好心司機：順路載了 5 次等公車的鄰居',20],['careful3',()=>(stats.careful||0)>=3,'禮貌駕駛：有 3 天開車經過路人都放慢、被道謝',15],['fish',()=>fishCount>=5,'釣魚達人：釣到 5 次',30],['hoop',()=>baskets>=3,'神射手：投進 3 球',30],
  ['stars',()=>Object.keys(starGot).length>=5,'小小探險家：找到 5 顆星星',30],
  ['aptRoof',()=>(stats.aptRoof||0)>=1,'鎮上最高的地方：爬上夕陽公寓的頂樓',15],['pigeon',()=>(stats.pigeonFriend||0)>=1,'鴿子的朋友：蹲著不動，讓鴿子走到你腳邊',10],['pigeonFed',()=>(stats.pigeonFed||0)>=5,'鴿子餐廳：餵鴿子吃了 5 把麵包屑',15],['kidHorn',()=>(stats.kidHonkOk||0)>=3,'喇叭好朋友：讓問你的小朋友按了 3 次喇叭',20],['carDJ',()=>(stats.carDance||0)>=5,'路邊 DJ：讓 5 個人聽到你車上的歌跳起舞',20],['beltPro',()=>(stats.belts||0)>=10&&!stats.beltFine,'安全駕駛：繫上安全帶 10 次，而且從來沒被開過安全帶罰單',20],['yawnKing',()=>(stats.yawnBest||0)>=3,'哈欠大王：打一個哈欠，就讓 3 個人以上跟著打哈欠',15],['whistleDog',()=>(stats.whistleDog||0)>=5,'一叫就來：吹口哨叫小黃，牠跑過來 5 次',15],['seekA',()=>(stats.seekFound||0)>=3,'眼睛很利：捉迷藏找到小朋友 3 次',15],['hideA',()=>(stats.hideWon||0)>=2,'躲貓貓大王：捉迷藏躲滿 80 秒沒被找到 2 次',20],['claw',()=>(stats.clawWins||0)>=1,'夾到了！：在夾娃娃機夾到第一隻娃娃',5],['plushGift',()=>(stats.plushGift||0)>=3,'娃娃大放送：送出 3 隻娃娃',15],['bearBack',()=>(stats.bearReturn||0)>=1,'失物招領：把小朋友弄丟的小熊撿起來還給對方',10],['drift100',()=>(stats.driftBest||0)>=100,'甩尾高手：一次甩尾拿到 100 分',20],['snsHit',()=>(stats.snsHit||0)>=1,'夕陽圈小網紅：一篇照片拿到 8 個讚',15],['snsReq3',()=>(stats.snsReq||0)>=3,'熱心攝影師：幫朋友拍到 3 張對方想要的照片',20],['dtFriend',()=>(stats.dtGift||0)+(stats.dtPayFwd||0)>=2,'得來速的好朋友：鄰居在得來速請你喝飲料或幫你付錢 2 次',10],['moveCar',()=>(stats.spotMoved||0)>=1,'好鄰居：鄰居按喇叭請你移車，你馬上就把車移走了',5],['parkPro',()=>(stats.parkTop||0)>=5,'停車高手：完美的路邊停車 5 次',10],['politeDrv',()=>(stats.letOut||0)+(stats.letPark||0)+(stats.paxSig||0)+(stats.yieldPed||0)+(stats.letThx||0)+(stats.flashGo||0)>=5,'有禮貌的駕駛：打方向燈讓別的車讓你、跟讓你的車道謝、停下來等鄰居停車、閃大燈讓鄰居先出去、停車讓人過馬路、載客時打方向燈，加起來 5 次',10],['beatBus3',()=>(stats.phoneLiftPick||0)>=3,'比公車還快：接到朋友的電話，3 次趕在公車之前把對方接上車',15],['driveThru',()=>(stats.driveThru||0)>=1,'得來速：開車停在便利亭窗口，不用下車就買到東西',5],['iceRun',()=>(stats.iceRun||0)>=3,'冰淇淋外送員：幫老闆送到 3 支冰淇淋',15],['iceBite',()=>(stats.iceBite||0)>=1,'好東西要分享：分一口冰淇淋給鄰居',5],['iceTreat',()=>(stats.iceTreat||0)>=1,'請客：請小朋友吃冰淇淋',5],['kidFeed',()=>(stats.kidFed||0)>=1,'小小餵鳥員：分麵包屑給小朋友，看小朋友自己餵鴿子',10],['roofHero',()=>(stats.roofBalls||0)>=2,'屋頂救球員：把卡在學校屋頂上的球還給小朋友 2 次',20],['roofCatchA',()=>(stats.roofCatch||0)>=1,'好球！：小朋友接住你從學校屋頂丟下來的球',10],['taxiSide',()=>(stats.taxiSide||0)>=1,'右轉進巷子：坐計程車去支線街',5],
  ['style',()=>(stats.clothes||0)>=1,'愛漂亮：在商店買了第一套新衣服',10],['style5',()=>(stats.clothes||0)>=5,'衣櫃滿滿：把商店的 5 套新衣服都買回家',80],['hair',()=>(stats.hair||0)>=6,'換個造型：在鏡子前換了 6 次髮型',10],
  ['swim',()=>!!stats.swimIsle,'游泳健將：不靠船，自己游到燈塔島',60],['clean',()=>(stats.litter||0)>=15,'環保小尖兵：撿了 15 個垃圾丟進垃圾桶',50],['push',()=>(stats.pushed||0)>=1,'路上的好幫手：幫拋錨的車推一把',15],['swingJ',()=>(stats.swingBest||0)>=4,'小飛人：從鞦韆上跳出 4 公尺遠',30],['wallet',()=>(stats.walletBack||0)>=1,'拾金不昧：把撿到的錢包還給失主',20],['soup',()=>(stats.soup||0)>=1,'暖心鄰居：送熱湯給感冒的鄰居',20],['honest',()=>(stats.crashPaid||0)>=1,'負責任的駕駛：撞到別人的車後，有停下來道歉',10],['valet',()=>(stats.valet||0)>=1,'一通電話車就來：請修車廠把車開過來',5],
  ['fish5',()=>Object.keys(fishGot).length>=5,'釣魚圖鑑收集一半（5 種）',40],
  ['ice',()=>iceCreams>=1,'吃到冰淇淋車的冰淇淋',5],
  ['isle',()=>isleSeen,'登上燈塔島',30],
  ['home',()=>homeOwned&&!homeRented,'有自己的家了',0],
  ['story10',()=>mainDone>=10,'夕陽街的自己人：主線 10 個任務全部完成',0],
  ['rich',()=>cash>=500,'小富翁：身上有 $500',0],['photo',()=>Object.keys(album).length>=4,'小小攝影師：相簿收集 4 張',30],['walk3',()=>walks>=3,'好夥伴：跟朋友散步 3 次',30],['shell',()=>shells>=15,'貝殼收藏家：撿了 15 個貝殼',30],['best',()=>Object.keys(gifted).length>=1,'有了第一個最好的朋友（♥♥♥♥♥）',0],['friend',()=>people.filter(n=>n.like>=3).length>=3,'好人緣：有 3 個好朋友（♥♥♥）',40],['story3',()=>Object.keys(PSTORIES3).every(k=>stats.done['p3_'+k]),'街坊的老朋友：陪 8 位鄰居走完故事第三章',150]];
// --- three small goals a day, picked fresh each morning ---
let waves=0;
const DAILY=[['fish','釣到 2 條魚',()=>fishCount,2],['walk','走路 400 公尺',()=>stats.walk,400],['drive','開車或騎車 800 公尺',()=>stats.drive,800],['hoop','投進 2 球',()=>baskets,2],
  ['job','完成 2 個任務',()=>stats.jobs,2],['bus','搭 1 次公車或計程車',()=>busTrips+taxiTrips,1],['cab','開車載 1 位客人',()=>fares,1],['wave','跟 4 個人揮手打招呼',()=>waves,4],['shell','在沙灘撿 3 個貝殼',()=>shells,3],['earn','賺到 $100',()=>stats.earned,100],
  ['swim','在深水游泳 60 公尺',()=>stats.swim||0,60],['litter','撿 3 個垃圾丟進垃圾桶',()=>stats.litter||0,3],['way','用導航標記走到 1 個地方',()=>stats.way||0,1],
  ['drift','開車甩尾 2 次（每次 20 分以上）',()=>stats.drifts||0,2],['snsPost','在夕陽圈貼 1 張照片',()=>sns.posts,1],['lift','開車順路載一位鄰居',()=>stats.lifts||0,1],['radio','載人時放對方最喜歡的電台',()=>(stats.radioSwitch||0)+(stats.radioFav||0),1],['snsLike','夕陽圈收到 6 個讚',()=>sns.likes,6],['park','完美的路邊停車 1 次（離路邊 30 公分內、車身擺正）',()=>stats.parkTop||0,1],['yieldPed','開車停下來讓人先過馬路 1 次（對方會跟你說謝謝）',()=>stats.yieldPed||0,1],['lock','下車後用車鑰匙把車鎖好 2 次',()=>stats.carLock||0,2]];
let daily={day:-1,list:[]};
function dailyStep(){
  if(daily.day!==day){const oldSnap=daily.snap;const pool=DAILY.slice().sort(()=>Math.random()-.5).slice(0,3);daily={day,list:pool.map(D=>({id:D[0],base:D[2](),done:false}))};
    if(saveNo>3){const d=day%7,ev=[];if(d===5||d===6||d===0)ev.push('晚上 6 點海邊有夜市');if(d===6||d===0)ev.push('晚上 8 點放煙火');if(!ev.length)ev.push('今天是平常日，大家白天去上班，街上比較安靜');
      const y=oldSnap||{jobs:stats.jobs,earned:stats.earned,fish:fishCount};const dj=stats.jobs-y.jobs,de=stats.earned-y.earned,df=fishCount-y.fish;
      say('📰 夕陽日報 · 週'+DOW[d]+'：'+ev.join('、')+'。'+(dj||de||df?'昨天你完成 '+dj+' 個任務、賺了 $'+de+(df?'、釣到 '+df+' 次':'')+'。':'')+'今天的挑戰：'+pool.map(D=>D[1]).join('、')+'（每個 $40）。');}
    daily.snap={jobs:stats.jobs,earned:stats.earned,fish:fishCount};}
  for(const d of daily.list){if(d.done)continue;const D=DAILY.find(q=>q[0]===d.id);if(!D)continue;if(D[2]()-d.base>=D[3]){d.done=true;cash+=40;stCash=cash;sfxCoin();
      const all=daily.list.every(q=>q.done);if(all){cash+=60;stCash=cash;}say('✅ 今日挑戰完成：'+D[1]+'！+$40'+(all?'。三個都完成了，再加 $60！':''));break;}}}
// --- shells on the beach: a few lie on the sand at any time; the sea leaves new ones, more after rain. Walk over one to pick it up ---
let shells=0,shellTold=false;
const SHELLS=[];{const g1=new THREE.SphereGeometry(.09,8,6),cols=[0xf6d7c8,0xf2e6d0,0xe8b9c4,0xd9c7e8];
  for(let i=0;i<7;i++){const m=new THREE.Mesh(g1,new THREE.MeshStandardMaterial({color:cols[i%4],roughness:.4}));m.scale.set(1.9,.8,1.6);m.visible=false;scene.add(m);SHELLS.push({m,on:false,t:rnd(2,30),pearl:false});}}
function shellStep(dt){const I=WORLD.isle;
  for(const s of SHELLS){if(!s.on){s.t-=dt*(wet>.3?2.5:1);if(s.t>0)continue;
      let x,z;if(Math.random()<.2){const a=rnd(0,6.28),r=I.r-rnd(.2,1.6);x=I.x+Math.cos(a)*r;z=I.z+Math.sin(a)*r;}else{x=rnd(-35,41);z=rnd(-12.2,-7.4);if(x>18.3&&x<22.1)x+=4.5;}
      if(blocked(x,z)){s.t=1;continue;}s.pearl=Math.random()<.06;s.m.material.color.setHex(s.pearl?0xffffff:[0xf6d7c8,0xf2e6d0,0xe8b9c4,0xd9c7e8][Math.floor(Math.random()*4)]);s.m.material.emissive.setHex(s.pearl?0x8899aa:0);
      s.m.position.set(x,.05,z);s.m.rotation.y=rnd(0,6);s.m.visible=true;s.on=true;continue;}
    if(ride||onBus||Math.hypot(s.m.position.x-pos.x,s.m.position.z-pos.z)>.9)continue;
    s.on=false;s.m.visible=false;s.t=rnd(35,90);shells++;const v=s.pearl?45:3+Math.floor(Math.random()*8);cash+=v;stCash=cash;tone(s.pearl?1568:1046,.12,.14,'triangle');
    say(s.pearl?'你撿到一顆珍珠！很少見，值 $45。':'你撿到一個貝殼（+$'+v+'）。'+(shellTold?'':'海浪會把新的貝殼沖上沙灘，下過雨之後特別多。燈塔島的沙灘上也有。'),!s.pearl);shellTold=true;}}
// --- litter: a few bits of rubbish blow onto the pavements and the park (more after a market night or a windy day). Walk over one to pick it up,
//     then walk up to any standing bin to throw away what you are carrying: a little money from the town, and a good name on the street ---
let litterBag=0,litterDone=0,litterTold=false;
const LITTER=[];{const can=new THREE.CylinderGeometry(.035,.035,.11,8),wad=new THREE.IcosahedronGeometry(.07,0),cols=[0xe8e2d4,0xd9634a,0x8fb4dc,0xe8c84a,0xf2efe8];
  for(let i=0;i<10;i++){const m=new THREE.Mesh(i%3?wad:can,new THREE.MeshStandardMaterial({color:cols[i%5],roughness:i%3?.95:.45,metalness:i%3?0:.15,flatShading:true}));if(i%3)m.scale.set(1,.62,.9);m.visible=false;m.castShadow=true;scene.add(m);LITTER.push({m,on:false,t:rnd(3,60)});}}
function litterStep(dt){const k=(marketOn?2:1)*(windS>4?2:1);
  for(const s of LITTER){if(!s.on){s.t-=dt*k;if(s.t>0)continue;
      const r=Math.random(),S=WORLD.street,x=r<.45?rnd(-34,43):r<.75?rnd(15,29):rnd(-33,40),z=r<.45?(Math.random()<.5?S.z0-rnd(.5,1.7):S.z1+rnd(.5,1.7)):r<.75?rnd(16,25):rnd(-11.5,-7.5);   // a pavement, the park, or the beach
      if(blocked(x,z)||roomAt(x,z)||Math.hypot(x-pos.x,z-pos.z)<6){s.t=2;continue;}s.m.position.set(x,.038,z);s.m.rotation.set(0,rnd(0,6),s.m.geometry.type==='CylinderGeometry'?Math.PI/2:0);s.m.visible=true;s.on=true;continue;}
    if(windS>5){s.m.position.x+=windX*dt*.02;s.m.rotation.y+=dt*2;}                                              // a strong wind nudges it along
    if(ride||onBus||Math.hypot(s.m.position.x-pos.x,s.m.position.z-pos.z)>.9)continue;
    s.on=false;s.m.visible=false;s.t=rnd(60,150);litterBag++;tone(784,.07,.1,'triangle');
    say('你撿起一個垃圾（手上有 '+litterBag+' 個）。'+(litterTold?'':'走到任何一個綠色垃圾桶旁邊，就會把手上的垃圾丟進去：每個 $2，名聲也會變好。'),litterTold);litterTold=true;}
  if(cans&&!ride&&!onBus)for(const b of bodies){if(b.kind!=='bin'||b.held||Math.hypot(b.p.x-pos.x,b.p.z-pos.z)>1.3)continue;   // empty cans you are carrying go in the first bin you pass
    if(tidyUp.set(0,1,0).applyQuaternion(b.mesh.quaternion).y<.8)continue;const n=cans;cans=0;stats.cansBinned=(stats.cansBinned||0)+n;tone(660,.06,.1,'triangle');say('你把 '+n+' 個空罐丟進垃圾桶。乾乾淨淨！',true);break;}
  if(litterBag&&!ride&&!onBus)for(const b of bodies){if(b.kind!=='bin'||b.held||Math.hypot(b.p.x-pos.x,b.p.z-pos.z)>1.3)continue;
    if(tidyUp.set(0,1,0).applyQuaternion(b.mesh.quaternion).y<.8){if(performance.now()-(b.toldAt||0)>6000){b.toldAt=performance.now();say('這個垃圾桶倒了，要先扶起來才能丟（點它一下踢正，或等鄰居來扶）。',true);}continue;}
    const n=litterBag,before=Math.floor(litterDone/5);litterBag=0;litterDone+=n;stats.litter=litterDone;cash+=n*2;stCash=cash;const up=Math.floor(litterDone/5)-before;if(up>0)rep=Math.min(20,rep+up);sfxCoin();
    say('你把 '+n+' 個垃圾丟進垃圾桶（+$'+n*2+'）。'+(up>0?'街上變乾淨了，大家都看在眼裡：名聲 +'+up+'。':'總共丟了 '+litterDone+' 個，每丟滿 5 個名聲 +1。'));break;}}
// --- after a typhoon: broken branches lie on the pavements and in the park. Walk over one to pick it up (you can carry three), then take them to
//     any green bin and leave them beside it for the rubbish truck: $6 a branch, and whoever sees you do it is grateful. Gone by themselves after two days ---
const BRANCHES=[];let branchBag=0,branchDone=0,branchDay=-9;
{const bark=new THREE.MeshStandardMaterial({color:0x5b4030,roughness:.95}),leaf=new THREE.MeshStandardMaterial({color:0x4f7a35,roughness:.9,flatShading:true}),
   stick=new THREE.CylinderGeometry(.035,.05,1.3,6),twig=new THREE.CylinderGeometry(.015,.025,.5,5),tuft=new THREE.IcosahedronGeometry(.22,0);
  for(let i=0;i<9;i++){const g=new THREE.Group(),a=new THREE.Mesh(stick,bark);a.rotation.z=Math.PI/2;a.position.y=.05;g.add(a);
    const t=new THREE.Mesh(twig,bark);t.position.set(.25,.07,.14);t.rotation.set(Math.PI/2,0,-.7);g.add(t);
    const l=new THREE.Mesh(tuft,leaf);l.position.set(.55,.12,.08);l.scale.set(1.2,.55,.9);g.add(l);const l2=new THREE.Mesh(tuft,leaf);l2.position.set(.42,.1,.36);l2.scale.set(.8,.45,.7);g.add(l2);
    g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.visible=false;scene.add(g);BRANCHES.push({g,on:false});}}
function scatterBranches(){branchDay=day;let n=0;for(const s of BRANCHES){for(let k=0;k<20;k++){const r=Math.random(),S=WORLD.street,x=r<.6?rnd(-34,43):rnd(15,29),z=r<.6?(Math.random()<.5?S.z0-rnd(.6,1.6):S.z1+rnd(.6,1.6)):rnd(16,25);
    if(blocked(x,z)||roomAt(x,z))continue;s.g.position.set(x,0,z);s.g.rotation.y=rnd(0,6.28);s.g.visible=true;s.on=true;n++;break;}}return n;}
function branchStep(){if(typhoonNow()&&branchDay!==day)scatterBranches();
  if(branchDay>=0&&day>branchDay+2){for(const s of BRANCHES)if(s.on){s.on=false;s.g.visible=false;}branchDay=-9;}                         // the town's crew clears whatever is left
  if(ride||onBus||onRoofTop)return;
  for(const s of BRANCHES){if(!s.on||branchBag>=3||Math.hypot(s.g.position.x-pos.x,s.g.position.z-pos.z)>1.1)continue;
    s.on=false;s.g.visible=false;branchBag++;noise(.25,600,.6,.12);say('你撿起一根被颱風吹斷的樹枝（手上抱著 '+branchBag+' 根'+(branchBag>=3?'，抱不下了':'')+'）。拿到綠色垃圾桶旁邊放好，清潔隊會收走：每根 $6。',true);}
  if(branchBag)for(const b of bodies){if(b.kind!=='bin'||b.held||Math.hypot(b.p.x-pos.x,b.p.z-pos.z)>1.4)continue;
    const n=branchBag;branchBag=0;branchDone+=n;stats.branches=branchDone;cash+=n*6;stCash=cash;sfxCoin();if(branchDone>=6&&!stats.branchRep){stats.branchRep=1;addRep(2);}
    const w=people.find(m=>!m.hidden&&!m.lie&&!m.react&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<9);if(w){w.like=Math.min(5,w.like+.4);react(w,w.o.kid?'哇，你把樹枝都撿走了，我可以出來玩了！':'謝謝你幫忙清樹枝，路上好走多了！',2.4,'wave');}
    const left=BRANCHES.filter(s=>s.on).length;say('你把 '+n+' 根樹枝放在垃圾桶旁邊（+$'+n*6+'）。'+(left?'街上還有 '+left+' 根。':'街上的樹枝都清乾淨了！')+(stats.branchRep===1&&branchDone>=6&&branchDone-n<6?'大家都看到你在幫忙：名聲 +2。':''));break;}}
// --- littering: drop an empty can in the street and whoever is out there and sees it tells you off; if the patrol officer sees, it is a fine ---
let cans=0,canTold=false;
function dropCan(){if(!cans)return;cans--;const s=LITTER.find(q=>!q.on&&q.m.geometry.type==='CylinderGeometry')||LITTER.find(q=>!q.on);
  if(s){s.m.position.set(pos.x-Math.sin(yaw)*1.3,.038,pos.z-Math.cos(yaw)*1.3);s.m.rotation.set(0,rnd(0,6),Math.PI/2);s.m.visible=true;s.on=true;s.t=0;}
  stats.littered=(stats.littered||0)+1;noise(.12,900,1.5,.15);
  const seen=myRoom()?[]:people.filter(m=>!m.hidden&&!m.lie&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<11);
  const g=seen.find(m=>m.guard);
  for(const m of seen){m.like=Math.max(-5,m.like-.3);if(!m.react)react(m,m.guard?'喂！亂丟垃圾要罰錢！':m.o.kid?'老師說不可以亂丟垃圾！':'欸！不要亂丟垃圾啦！',2,'glare');}
  if(g){const f=Math.min(cash,30);cash-=f;stCash=cash;stats.fines=(stats.fines||0)+1;sfxBump();say('巡邏員阿國當場看到你亂丟垃圾，開了一張罰單：$'+f+'。把罐子撿起來丟到垃圾桶吧。');}
  else if(seen.length){say(seen[0].o.name+(seen.length>1?'他們':'')+'都看到你亂丟垃圾了，大家對你的印象變差。');addRep(-1);}
  else say('你把空罐丟在地上…沒有人看到，可是街上變髒了。');}
// --- a dropped wallet: now and then someone walking along loses theirs. Pick it up and you choose: take it back to them, or keep the money ---
const wallet={m:new THREE.Mesh(new THREE.BoxGeometry(.17,.04,.12),new THREE.MeshStandardMaterial({color:0x7a4f2a,roughness:.55,emissive:0x3a2208,emissiveIntensity:.5})),n:null,on:false,held:false,t:0,next:rnd(120,260)};wallet.m.visible=false;wallet.m.castShadow=true;scene.add(wallet.m);
function walletDrop(force){const c=people.filter(n=>!n.hidden&&!n.lie&&!n.guard&&n.phase==='go'&&!n.react&&!roomAt(n.pos.x,n.pos.z)&&n!==buddy&&(force||(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>6&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<34)));
  if(!c.length||wallet.on||wallet.held)return null;const n=c[Math.floor(Math.random()*c.length)];wallet.n=n;wallet.on=true;wallet.t=170;wallet.m.position.set(n.pos.x,.03,n.pos.z);wallet.m.rotation.y=rnd(0,6);wallet.m.visible=true;
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<18)say('💼 '+n.o.name+'走著走著，錢包從口袋掉到地上了，對方沒有發現！');return n;}
function walletMenu(){const n=wallet.n,el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='💼 撿到一個錢包';const p=document.createElement('p');p.textContent='這是'+n.o.name+'的錢包，裡面有 $30。你要怎麼做？';el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  add('拿去還給'+n.o.name,()=>{el.hidden=true;say('你把錢包收好。找到'+n.o.name+'、點對方說話，就能還給對方。（手機的「現在可以做什麼？」可以幫你帶路）');});
  add('把裡面的錢收下',()=>{el.hidden=true;wallet.held=false;cash+=30;stCash=cash;n.mood=Math.max(0,n.mood-.15);stats.walletKept=(stats.walletKept||0)+1;wallet.next=rnd(300,520);sfxCoin();
    const seen=people.filter(m=>!m.hidden&&!m.lie&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<11);                     // anyone outdoors close by sees what you do
    if(seen.length){for(const m of seen){m.like=Math.max(-5,m.like-.4);if(!m.react)react(m,m.guard?'喂！那不是你的錢包吧？':'那是別人的錢包耶…',2,'glare');}say('你把 $30 收進自己口袋。可是'+seen[0].o.name+(seen.length>1?'他們':'')+'在旁邊都看到了！');addRep(-1);}
    else say('你把 $30 收進自己口袋，把空錢包丟了。沒有人看到，可是'+n.o.name+'發現錢包不見，很難過。');});}
function walletStep(dt){if(wallet.held)return;
  if(!wallet.on){wallet.next-=dt;if(wallet.next<=0){wallet.next=walletDrop()?1e9:20;}return;}
  wallet.t-=dt;if(wallet.t<=0){wallet.on=false;wallet.m.visible=false;wallet.next=rnd(240,480);return;}                       // nobody picked it up: the owner comes back for it later
  if(ride||onBus||Math.hypot(wallet.m.position.x-pos.x,wallet.m.position.z-pos.z)>.9)return;
  wallet.on=false;wallet.m.visible=false;wallet.held=true;tone(659,.1,.12,'triangle');walletMenu();}
function walletGive(n){wallet.held=false;wallet.next=rnd(300,520);cash+=15;stCash=cash;rep=Math.min(20,rep+1);n.like=Math.min(5,n.like+1.5);n.mood=Math.min(1,n.mood+.3);stats.walletBack=(stats.walletBack||0)+1;sfxCoin();
  showTalk(n,'我的錢包！我找了好久，還以為再也找不到了…裡面的錢一塊都沒少。太謝謝你了！這 $15 請你一定要收下。',[['不客氣',closeTalk]]);say(n.o.name+'拿回錢包，非常感謝你（+$15，好感 +1.5，名聲 +1）。',true);}
// --- a breakdown: now and then an ordinary car on the main street stalls and sits there with its hazard lights on.
//     Walk up to it and stay close for a couple of seconds to give it a push; otherwise it gets going again by itself after a while ---
let brokeNext=rnd(200,400),brokeCar=null,brokeT=0;
function breakdown(force){const c=cars.filter(q=>q.on&&!q.bus&&!q.taxi&&!q.van&&!q.truck&&!q.valet&&q.dir!==0&&!(q.hold>0)&&!q.passing&&Math.abs(q.x)<38&&(q.x<-8||q.x>10)&&q.v>3&&(force||Math.hypot(q.x-pos.x,q.z-pos.z)<60));
  if(!c.length||brokeCar)return null;const q=c[Math.floor(Math.random()*c.length)];q.hold=80;q.broke=true;brokeCar=q;brokeT=0;if(Math.hypot(q.x-pos.x,q.z-pos.z)<45)say('🚗 有一台車在馬路上拋錨了，閃著警示燈。走過去站在它旁邊，可以幫忙推一把（$20）；或是開你的車停到它旁邊按 J 接救車線（$35）。');return q;}
// ... or bring your own car alongside, stop, and press J: jump leads from your battery to theirs, three seconds, and it starts (better pay than a push)
let boostT=0;
const brokeAt=q=>[q.X==null?q.x:q.X,q.Z==null?q.z:q.Z];
const nearBroke=()=>{const q=brokeCar;if(!q||ride!==rides[0]||ride.kind!=='car'||Math.abs(ride.v)>1)return false;const b=brokeAt(q);return Math.hypot(b[0]-ride.x,b[1]-ride.z)<6.5;};
function jumpStart(){if(boostT>0)return;if(!brokeCar){say('附近沒有拋錨的車。');return;}if(!nearBroke()){say('把你的車開到拋錨的車旁邊停好（6 公尺內、車子停住），再按 J 接救車線。');return;}
  boostT=.001;actKey='';tone(180,.15,.1,'square');say('🔋 你拿出救車線，把兩台車的電池夾起來……車子停著別動，大約 3 秒。');}
function brokeTow(q){q.towing=true;if(q.tag)q.tag.hidden=true;q.hold=1e6;q.t=1e9;stats.brokeTowed=(stats.brokeTowed||0)+1;const b=brokeAt(q);q.x=b[0];q.z=b[1];q.X=q.Z=null;
  if(Math.hypot(b[0]-pos.x,b[1]-pos.z)<60)say('🚛 拋錨的車等了好久都沒人幫忙，拖吊車來把它拖走了。（下次可以去推一把，或用你的車接救車線）',true);
  towGo(q,[Math.sign(Math.cos(q.h))||1,0],c=>{towA.on=false;towA.obj=null;if(towTruck)towTruck.g.visible=false;c.g.rotation.set(0,c.h,0);c.g.position.y=0;c.on=false;c.g.visible=false;if(c.tag)c.tag.hidden=true;
    c.broke=false;c.towing=false;c.hold=0;c.t=rnd(15,30);if(brokeCar===c){brokeCar=null;brokeNext=rnd(260,460);}});
  q.g.rotation.set(0,q.h,0);}
function brokeStep(dt){const q=brokeCar;if(!q){boostT=0;brokeNext-=dt;if(brokeNext<=0)brokeNext=breakdown()?1e9:25;return;}
  if(q.towing)return;
  if(!q.on||!q.broke){brokeCar=null;boostT=0;brokeNext=rnd(260,460);return;}
  if(boostT>0){if(!nearBroke()){boostT=0;actKey='';say('救車線鬆掉了：車子要停在旁邊不能動。',true);}
    else if((boostT+=dt)>=3){boostT=0;actKey='';q.hold=1.2;q.broke=false;brokeCar=null;brokeNext=rnd(260,460);cash+=35;stCash=cash;addRep(1);stats.jumpStarts=(stats.jumpStarts||0)+1;sfxCoin();
      const b=brokeAt(q);sfxHonk(b[0],b[1]);setTimeout(()=>sfxHonk(b[0],b[1]),200);say('🔋 引擎「轟」的一聲發動了！司機按了兩下喇叭：「叭叭！謝謝你用你的車幫我接電，這 $35 給你！」（名聲 +1）');}
    return;}                                                         // it got going again without you
  if(q.hold<10&&!q.towing&&!towA.on){brokeTow(q);return;}if(q.towing)return;          // nobody came to help: the tow truck takes it away
  const d=Math.hypot((q.X==null?q.x:q.X)-pos.x,(q.Z==null?q.z:q.Z)-pos.z);if(ride||onBus||d>3.3){brokeT=0;return;}
  brokeT+=dt;if(brokeT<2)return;q.hold=1.2;q.broke=false;brokeCar=null;brokeNext=rnd(260,460);cash+=20;stCash=cash;rep=Math.min(20,rep+1);stats.pushed=(stats.pushed||0)+1;sfxCoin();
  say('你在後面用力一推——引擎「轟」一聲發動了！司機搖下車窗：「太感謝了！這 $20 請你喝飲料。」（名聲 +1）');}
// --- the big goal: become an honorary citizen of the street by doing a bit of everything ---
const CITIZEN=()=>[['做完四個故事任務',['bday','beach','lunch','bottle'].filter(k=>stats.done[k]).length,4],['買下自己的家',homeOwned&&!homeRented?1:0,1],['找到星星',Object.keys(starGot).length,8],['釣魚圖鑑',Object.keys(fishGot).length,7],
  ['相簿',Object.keys(album).length,6],['完成任務',stats.jobs,20],['交到好朋友（♥♥♥）',people.filter(n=>n.like>=3).length,4],['登上燈塔島',isleSeen?1:0,1],['計時賽拿到獎牌（陸上或海上）',(raceBest&&raceBest<=70?1:0)+(seaBest&&seaBest<=60?1:0),1]];
let citizenT=0;
function citizenStep(){if(citizenT>0){citizenT-=.25;if(citizenT<=0){fwForce=false;}}
  if(stats.done.citizen)return;const L=CITIZEN();if(L.some(c=>c[1]<c[2]))return;
  stats.done.citizen=1;cash+=500;stCash=cash;addRep(5);fwForce=true;citizenT=75;sfxBell();sfxCoin();$('title').textContent='夕陽街 · 榮譽市民';
  for(const n of people){if(n.hidden||n.lie)continue;n.like=Math.min(5,n.like+1);n.mood=1;if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<40)n.react={say:'恭喜你！你是我們的榮譽市民！',t:5,pose:'wave'};}
  say('🎉 你成為「夕陽街榮譽市民」了！九件大事全部完成。大家為你放煙火，還送你 $500。謝謝你讓這條街變得更好。');}
// --- going for a walk with a friend: they keep you company for a while, talk about what they see, and like you more for it ---
let buddy=null,buddyT=0,buddySay=0,walks=0,buddyRoof=false,buddyRoofSaid=false,buddyRoofNo=false;
function askWalk(n){if(buddy){showTalk(n,'你不是已經跟'+buddy.o.name+'在散步了嗎？');return;}
  if(n.mood<.4||n.goal.id==='work'||n.goal.id==='sleep'){showTalk(n,'現在不太方便，下次吧。');return;}
  if(rainOn&&!n.brolly){showTalk(n,'下雨耶，我沒帶傘。等雨停再去好不好？');return;}
  buddy=n;buddyRoof=false;buddyRoofNo=false;buddyCome=false;buddyT=100;buddySay=6;n.resume=null;setGoal(n,'hang');showTalk(n,'好啊！走吧，你帶路。',[['走吧',closeTalk]]);say(n.o.name+'要跟你一起散步。對方會跟著你走，大約一分半鐘。走到不同的地方，他會聊不同的事。');}
// --- phone a friend: anyone who likes you well enough (2 or more) will come and find you for a walk, wherever they are — unless they are at work, asleep, or it is pouring and they have no umbrella ---
let buddyCome=false,buddyUmb=false,buddyKid=false,buddyGuide=null;   // buddyKid: you are walking a child home from school
   // buddyUmb: you are walking them home under your umbrella
function phoneFriends(){return people.filter(n=>!n.guard&&!n.visitor&&!n.o.kid&&n.home>=0&&n.like>=2);}   // children have no phone
// the phone's to-do list: what you could go and do right now, worked out from the state of the game
function todoList(){const L=[],r=rides[0],SH=houses.find(h=>h.lot.tpl==='shop'),shop=SH&&SH.front?[SH.front.x,SH.front.z,'夕陽商店門口']:null,pump=[PUMP.x,PUMP.z+1.6,'加油機'],add=(t,at,gone)=>L.push({t,at:at||null,gone:gone||null});
  if(quest&&quest.type!=='main')add('▶ 正在做：'+quest.text,quest.type==='stock'?[PALLET.x,PALLET.z+.9,'商店後面的收貨處']:null);
  if(hire&&hire.job){const D=BIKE_DOCKS[hire.job.to];add('🚲 打工：把橘色的街角單車騎到'+D.name+'停好（$'+hire.job.pay+'，已經 '+Math.round((nowH()-hire.t0)*60)+' 分鐘）',[D.x,D.z,'街角單車'+D.name]);}
  else if(hire){const r=hireBike(),D=BIKE_DOCKS.filter(d=>d.n<DOCK_CAP).sort((a,b)=>Math.hypot(a.x-r.x,a.z-r.z)-Math.hypot(b.x-r.x,b.z-r.z))[0];add('🚲 你租的街角單車：已經 '+Math.round((nowH()-hire.t0)*60)+' 分鐘（$'+hireFee()+'）。'+(D?'最近有空位的是'+D.name+'，騎過去停好、下車就還了':'每一站都滿了，等一下再還'),D?[D.x,D.z,'街角單車'+D.name]:null);}
  else if(!ride){const D=BIKE_DOCKS.filter(d=>d.n>0).sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];if(D)add('🚲 街角單車：最近有車的是'+D.name+'（'+D.n+' 台，$'+HIRE_BASE+' 起）',[D.x,D.z,'街角單車'+D.name]);}
  if(gateOpen()&&!gateDuty.on)add('🦺 上學日早上 7:20–8:00：到夕陽小學門口按 F 當導護志工，跟小朋友說早安（$15 + 每個小朋友 $5）',[SCHOOL.gx,SCHOOL.gz,'夕陽小學門口']);
  if(insUntil-day===1)L.push({t:'🛡️ 汽車保險明天到期：到加油機旁邊的「車子改裝」續保（$'+insPrice()+' / 7 天）',at:[PUMP.x,PUMP.z,'加油機']});
  if(tire.flat)L.unshift({t:'🛞 你的車爆胎了：下車站在車旁邊按 F 換備胎（大約 5 秒）',at:[rides[0].x,rides[0].z,'爆胎的車']});
  if(tow.on)L.unshift({t:'🚛 你的車被拖吊了：拿手機打給修車廠，付 $'+(insured()?30:90)+' 把車領回來（要站在大馬路旁邊）'});
  if(!quest&&!rides[0].away)for(const w of liftWaiters().slice(0,2))add('🚏 '+w.o.name+'正在公車站等車：開你的車停到公車站旁邊（7 公尺內、停好），可以順路載對方一程',[w.pos.x,w.pos.z,w.o.name+'等車的公車站'],[()=>!liftWaiters().includes(w)&&!(quest&&quest.from===w),w.o.name+'已經不在公車站等了（可能坐上公車了），導航取消。']);
  const SR=sns.req;if(SR&&SR.day===day&&!SR.done){const at=snsReqAt(SR.subj);add('💌 幫'+SR.who+'拍一張「'+SR.subj+'」：按 P 拍照，再打開手機的夕陽圈貼出來（今天之內，謝禮 $'+SNS_REQ_PAY+'）',at,[()=>sns.req!==SR||!!SR.done||SR.day!==day,()=>SR.done?'照片已經送到'+SR.who+'那裡了，導航關掉。':'這張照片已經不用拍了，導航取消。']);}
  if(power.out&&!main9Dark())L.unshift({t:'⚡ 停電了！綠色電箱在 3 號前面的人行道上：走過去按 F，站 3 秒就修好（$30、名聲 +1）',at:[POWER.x,POWER.z+.9,'電箱']});
  if(!stats.trinket&&stallOn())add('🎀 春嬌的小飾品攤開張了（食堂和衣舖中間）：平日下午可以去買草帽',[STALL.x,STALL.z+1,'春嬌的小飾品']);
  if(!stats.diner&&townOpen(townAt.diner))add('🍜 市中心開了「夕陽食堂」（南邊那條路旁）：走進去吃一份熱炒定食，跑步 3 分鐘不會累',[townAt.diner.doorAt[0],townAt.diner.doorAt[1],'夕陽食堂']);
  if(!stats.boutique&&townOpen(townAt.boutique))add('👗 市中心的「晚霞衣舖」有三套別的地方買不到的衣服：走進去可以先試穿',[townAt.boutique.doorAt[0],townAt.boutique.doorAt[1],'晚霞衣舖']);
  if(!stats.clinicB&&townOpen(townAt.clinicB))add('🏥 市中心開了「夕陽診所分院」：掛號看醫生，也可以打感冒預防針',[townAt.clinicB.doorAt[0],townAt.clinicB.doorAt[1],'夕陽診所分院']);
  if(!stats.aptMail&&townOpen(townAt.aptHall))add('🏢 市中心的「晚風公寓」大廳有你的信箱：每天可以領一封鄰居寫來的信',[townAt.aptHall.doorAt[0],townAt.aptHall.doorAt[1],'晚風公寓']);
  if(!stats.gasShop&&townOpen(townAt.gasShop))add('⛽ 加油站後面開了小舖：可以買一桶備用油帶著，半路沒油也不怕',[townAt.gasShop.doorAt[0],townAt.gasShop.doorAt[1],'加油站小舖']);
  if(!stats.garage&&townOpen(townAt.garage))add('🔧 市中心最西邊開了「夕陽修車廠」：走進去跟技師阿坤打聲招呼',[townAt.garage.doorAt[0],townAt.garage.doorAt[1],'夕陽修車廠']);
  if(!stats.carLot&&townOpen(CARLOT))add('🚗 市中心最東邊開了「夕陽車行」：走過去跟業務員阿福打聲招呼',[CARLOT.door[0],CARLOT.door[1],'夕陽車行']);
  if(!stats.ferris&&ferrisOpen())add('🎡 街的最西邊有一座摩天輪：走到台階按 F，$3 坐一圈，可以從最高的地方看整條街'+(buddy?'（帶著朋友一起坐，對方會更喜歡你）':''),[FERRIS.bx,FERRIS.bz,'摩天輪']);
  if(!stats.bumpRides&&bumpOpen())add('🚗 海濱草地最西邊有碰碰車場：走到入口按 F，$5 開一分鐘，撞滿 15 下有獎券',[BUMP.gx,BUMP.gz,'碰碰車場']);
  if(!stats.jetRides&&!ride){const J=rides.find(r=>r.jet);if(J)add('🌊 碼頭西邊停著一台水上摩托車：走到碼頭上靠近它按 F 騎上去，比小船快很多',[19.4,J.z,'水上摩托車']);}
  if(derbyOn())add('🎣 釣魚比賽進行中（到中午 12 點）：'+(derbyMine()?'你目前最大的是'+derbyName+'（$'+derbyMine()+'）':'你還沒釣到魚')+'。碼頭外面和船上比較容易釣到大的',[WORLD.pier.x0+1.2,WORLD.pier.z1-2,'碼頭']);
  else if(day%7===5)add('🎣 明天（星期六）早上 9 點到 12 點有釣魚比賽，第一名 $'+DERBY_PRIZE[0]);
  if(bank>=100&&!stats.stkBuys)add('📈 戶頭有錢了：手機（Y）的行動銀行裡有「夕陽街小股市」。晴天多的時候冰淇淋車會漲，雨天多的時候雨傘行會漲');
  if(airJob)add('📸 空拍工作：用空拍機從 '+AIR_HIGH+' 公尺以上拍'+airJob.left.map(i=>AIR_SPOTS[i][0]).join('、'));else if(airCan())add('📸 你有空拍機：打開手機（Y）可以接小芳的空拍工作，三張照片 $'+(AIR_PAY*3+AIR_BONUS));
  if(seaJob)add('📦 海上快遞：還要送到'+seaJob.left.map(d=>d.name).join('、'));else if(!stats.courier&&stats.jetRides)add('📦 碼頭西邊的海上有個橘色浮標：開小船或水上摩托車靠過去，可以接「海上快遞」賺錢');
  if(treSpot>=0)add('🍾 瓶中信的謎語：「'+TRE_SPOTS[treSpot][2]+'」'+(day>treNoteDay?'（應該是在'+TRE_SPOTS[treSpot][3]+'）':'')+' 找地上的紅色 ✕');
  else if(treBottleOn())add('🍾 聽說今天早上有東西被沖上沙灘，沿著海邊走走看');
  else if(treKid&&treKidDay===day){const K=people.find(n=>n.o.name===treKid);add('🍾 '+treKid+'撿走了今天的瓶子：去找'+treKid+'說話，問能不能借你看（交情好會直接給，不然用一罐飲料換）',K&&!K.hidden?[K.pos.x,K.pos.z,treKid]:null);}
  if(bank>0)add('🏦 戶頭有 $'+bank+'，明天早上利息 +$'+bankDue()+(bankDue()<BANK_CAP&&cash>=100?'；身上的錢再存進去會更多':''),[BANK_AT[0],BANK_AT[1]-1.2,'提款機']);
  else if(cash>=150)add('🏧 身上有 $'+cash+'：存一些到商店旁邊的提款機，每天早上多 1% 利息',[BANK_AT[0],BANK_AT[1]-1.2,'提款機']);
  if(shopPartner)add('📈 你入股的夕陽商店：今天來了 '+shopSales+' 位客人，明天早上分你 $'+Math.min(SHARE_MAX,shopSales*SHARE_CUT)+(shopPromoDay===day?'（今天特賣中）':shop&&shopOpen()&&clock<18?'；去找小芳可以辦特賣':''),shop);
  else if(shop&&rep>=3&&cash>=SHARE_COST)add('💼 你的錢和名聲夠入股夕陽商店了（$'+SHARE_COST+'）：去找小芳談',shop);
  if(PARCELS.some(P=>P.mine)){const MH=mineAt();add('📦 你訂的包裹到了，在 '+MH.no+' 號（你家）門口，走過去點一下拆開',[MH.front.x,MH.front.z,MH.no+' 號門口的包裹']);}
  else if(mailOrder)add('📦 你網購的「'+GOODS[mailOrder.g][0]+'」正在路上，會送到 '+orderHome(mailOrder).no+' 號（你家）門口');
  for(const K of KEPT){const KH=houses[K.h];add('📦 你幫 '+K.no+' 號收著一個包裹：等他們回家，走到那一家的大人旁邊就會交給對方',KH&&KH.front?[KH.front.x,KH.front.z,K.no+' 號']:null);}
  if(forgot&&forgot.H.front)add('📺 幫'+forgot.n.o.name+'關掉'+forgot.H.no+'號家裡的電視（你有鑰匙）',[forgot.H.front.x,forgot.H.front.z,forgot.H.no+'號']);
  if(crash)add('⚠ 你剛撞到別人的車：把車停在旁邊 3 秒，就能道歉賠錢。');
  if(heat>0)add('⚠ 巡邏員在找你（'+'★'.repeat(heat)+'）：乖乖的一陣子，星星就會消失。');
  if(ride!==r&&!r.away&&onAnyRoad(r.x,r.z)&&Math.hypot(r.x-pos.x,r.z-pos.z)>=12)add('📝 你的車還停在馬路中間，停太久會被開罰單（$20）：去把它移到路邊。',[r.x,r.z,'你的車']);
  if(r.fuel<.2)add('⛽ 你的車快沒油了：開到加油機旁邊加油。',pump);
  if(carDmg>=.995)add('🔧 你的車熄火發不動了：拿手機打給修車廠，請阿坤來急救。');
  else if(carDmg>.3)add('🔧 你的車車況只剩 '+Math.round((1-carDmg)*100)+'%：開到修車廠的水泥坪，下車走進去找阿坤修。',[townAt.garage.doorAt[0],townAt.garage.doorAt[1],'夕陽修車廠']);
  if(motoDmg>=.995)add('🔧 你的機車熄火發不動了：拿手機打給修車廠，請阿坤來急救。');
  else if(motoDmg>.3)add('🔧 你的機車車況只剩 '+Math.round((1-motoDmg)*100)+'%：騎到修車廠的水泥坪，下車走進去找阿坤修。',[townAt.garage.doorAt[0],townAt.garage.doorAt[1],'夕陽修車廠']);
  if(!scooter.demo&&scooter.dmg>=.995)add('🔧 你的速克達熄火發不動了：拿手機打給修車廠，請阿坤來急救。');
  else if(!scooter.demo&&scooter.dmg>.3)add('🔧 你的速克達車況只剩 '+Math.round((1-scooter.dmg)*100)+'%：騎到修車廠的水泥坪，下車走進去找阿坤修。',[townAt.garage.doorAt[0],townAt.garage.doorAt[1],'夕陽修車廠']);
  if(!sportsCar.demo&&sportsCar.dmg>=.995)add('🔧 你的跑車熄火發不動了：拿手機打給修車廠，請阿坤來急救。');
  else if(!sportsCar.demo&&sportsCar.dmg>.3)add('🔧 你的跑車車況只剩 '+Math.round((1-sportsCar.dmg)*100)+'%：開到修車廠的水泥坪，下車走進去找阿坤修。',[townAt.garage.doorAt[0],townAt.garage.doorAt[1],'夕陽修車廠']);
  if(!truck.demo&&truck.dmg>=.995)add('🔧 你的小貨車熄火發不動了：拿手機打給修車廠，請阿坤來急救。');
  else if(!truck.demo&&truck.dmg>.3)add('🔧 你的小貨車車況只剩 '+Math.round((1-truck.dmg)*100)+'%：開到修車廠的水泥坪，下車走進去找阿坤修。',[townAt.garage.doorAt[0],townAt.garage.doorAt[1],'夕陽修車廠']);
  for(const d of daily.list){const D=DAILY.find(q=>q[0]===d.id);if(!D)continue;const now=Math.min(D[3],Math.max(0,D[2]()-d.base));add((d.done?'✅ 今日挑戰（完成了）：':'🎯 今日挑戰（$40）：')+D[1]+(d.done?'':'　目前 '+(D[3]>=50?Math.round(now):Math.floor(now))+' / '+D[3]));}
  {const nb=BRANCHES.filter(s=>s.on).length;if(branchBag)add('🌿 你抱著 '+branchBag+' 根樹枝：拿到綠色垃圾桶旁邊放好（每根 $6）。');else if(nb&&!typhoonNow())add('🌿 颱風吹斷的樹枝還有 '+nb+' 根在人行道和公園：撿起來拿去垃圾桶旁邊（每根 $6）。');}
  if(day%7===0&&clock<12)add('🧺 星期天早上 8 點到 12 點，公園旁邊有二手市集：便宜的雨傘、手電筒、風箏、滑板，魚也可以賣比較高的價錢。',[27,15,'二手市集']);
  {const T=weeklyToday().filter(W=>clock<W[3]);if(T.length)add('📅 今天（星期'+DAYNAME[day%7]+'）大家的固定行程：'+T.map(W=>W[0]+' '+Math.floor(W[2])+(W[2]%1?':30':'')+' 點'+GOALS[W[4]].label).join('、')+'。');}
  {const P0=partyHostOf(day);if(P0&&clock<21.5){const H=houses[P0.home],f=H.front;add('🎂 今天是'+P0.o.name+'的生日：'+(clock<18.5?'晚上 6 點半':'現在')+'在 '+H.no+' 號開派對'+(partyWished===day?'。':'，記得跟'+P0.o.name+'說生日快樂（帶飲料或魚當禮物更好）。'),f?[f.x,f.z,H.no+' 號的生日派對']:null);}}
  if(myBday())add('🎂 今天是你的生日！'+(homeOwned?(clock<21.5?'晚上 6 點半到 9 點半待在家裡，好朋友會來幫你慶生。':''):'朋友在路上遇到你會祝你生日快樂。'));
  if(!shopOpen()&&(clock>=20||clock<9))add('🏪 夕陽商店關門了；第二條馬路口的「夕陽便利亭」24 小時都開：飲料、便當、茶葉蛋、雨傘。',[KIOSK.x,KIOSK.z-1.8,'夕陽便利亭']);
  if(!quest){const P1=people.filter(n=>PSTORIES[n.o.name]&&!n.hidden&&n.like>=2.5&&!stats.done['p_'+n.o.name]).map(n=>n.o.name),
    P2=people.filter(n=>PSTORIES2[n.o.name]&&!n.hidden&&n.like>=3&&stats.done['p_'+n.o.name]&&!stats.done['p2_'+n.o.name]&&(stats.done['p_'+n.o.name+'_day']??-1)<day).map(n=>n.o.name);
    if(P1.length)add('💬 '+P1.slice(0,4).join('、')+(P1.length>4?'等人':'')+'好像有煩惱：跟他們聊天，問「你最近有什麼煩惱嗎？」');
    if(gameOn())add('🏀 公園籃球賽進行中（到 5 點）：去公園的球框旁邊幫阿傑加油，拿球投進去更好。',[HOOP.x,HOOP.z-2,'公園的籃球賽']);else if(stats.done['p3_阿傑']&&day%7===6&&clock<15)add('🏀 今天下午 3 點公園有籃球賽，阿傑邀你去看。',[HOOP.x,HOOP.z-2,'公園的籃球賽']);
    if(P2.length)add('💬 '+P2.join('、')+'的故事還有下文：跟他們聊天，問「上次之後還好嗎？」');
    const P3=people.filter(n=>PSTORIES3[n.o.name]&&!n.hidden&&n.like>=3.5&&stats.done['p2_'+n.o.name]&&!stats.done['p3_'+n.o.name]&&(stats.done['p2_'+n.o.name+'_day']??-1)<day).map(n=>n.o.name);
    if(P3.length)add('💬 '+P3.join('、')+'有新鮮事想跟你說（故事第三章）：跟他們聊天，問「最近又有什麼新鮮事嗎？」');}
  if(typhoonNow())add('🌀 今天颱風天：停班停課，商店沒開，公車和計程車都停駛。待在屋子裡最安全，雨傘拿出來會被吹翻。');else if(day===typhoonDay-1)add('🌀 明天有颱風：商店明天不開，今天先去買飲料。');
  if(homeOwned&&mailBox.length){const H=houses.find(h=>h.lot.forSale),f=H&&H.front;add('📬 你家信箱有 '+mailBox.length+' 封信'+(mailBox.some(m=>m.k==='bill')?'（有帳單要繳）':'')+'：走到門口的信箱點一下。',f?[f.x,f.z,'你家的信箱']:null);}
  if(brokeCar)add('🚗 馬路上有車拋錨了：走到它旁邊站 2 秒，幫忙推一把（$20，名聲 +1）；或開你的車停到它旁邊按 J 接救車線（$35）。',[brokeCar.x,brokeCar.z,'拋錨的車']);
  if(wallet.held){const n=wallet.n;add('💼 你撿到'+n.o.name+'的錢包：'+(n.hidden?'對方現在不在街上（可能在上班），等對方回來再還。':n.lie?'對方在睡覺，等對方醒來再還。':'找到對方、點對方說話就能還給對方。'),n.hidden?null:[n.pos.x,n.pos.z,n.o.name+'現在的位置']);}
  if(buddy&&buddyGuide)add('🧭 帶'+buddy.o.name+'走到'+buddyGuide.name+'（對方跟在你後面，走慢一點）。',[buddyGuide.x,buddyGuide.z,buddyGuide.name]);
  for(const n of people){if(n.lostTo&&buddy!==n&&!n.hidden)add('🧭 '+n.o.name+'迷路了，在問'+n.lostTo.name+'怎麼走：點對方說話，可以帶對方去。',[n.pos.x,n.pos.z,n.o.name+'現在的位置']);
    if(n.picAsk&&!n.hidden)add('📷 '+n.o.name+'想請你幫忙跟'+n.picAsk.spot.name+'拍照：按 P 打開相機，站近一點把對方（和'+n.picAsk.spot.name+'）放進畫面拍一張。',[n.pos.x,n.pos.z,n.o.name+'現在的位置']);}
  if(sickWho){const H=houses[sickWho.home],f=H.front;if(bag.soup)add('🤒 把熱湯送到 '+H.no+' 號，給感冒的'+sickWho.o.name+'（走進去，點床上的人）。',f?[f.x,f.z,H.no+' 號門口']:null);else add('🤒 '+sickWho.o.name+'感冒在家（'+H.no+' 號）：到公園的小吃攤買一碗熱湯（$15）去探望對方。',[23.5,14.6,'公園的小吃攤']);}
  if(!quest){const S=STORIES.find(S=>!stats.done[S.id]&&S.who());if(S)add('⭐ 故事任務「'+S.name+'」（$'+S.reward+'）：到商店櫃台找小芳'+(shopOpen()?'':'（她 9 點到 20 點才在）')+'。',shop);
    if(paperDay!==day)add('📰 送報紙（每家 $12，今天還沒送）：到商店櫃台接。',shop);
    add('📦 幫小芳搬貨到店後面（最多 $36，可以一直做）：到商店櫃台接。',shop);
    add('📦 送貨（$30 起）、幫鄰居搬家（要貨卡或廂型車）：到商店櫃台接。',shop);add('🚕 開車載客：坐進你的車按 K。',r.away?null:[r.x,r.z,'你的車']);}
  if(stallOwned&&stallTill>=20)add('🍡 你的小吃攤收銀機裡有 $'+Math.round(stallTill)+'，可以去收。',[23.5,14.6,'你的小吃攤']);
  if(!homeOwned){const H=houses.find(h=>h.lot.forSale);add('🏠 街上有一間房子在賣（$500）：存夠錢就能買下來當自己的家。',H&&H.front?[H.front.x,H.front.z,H.no+' 號（在賣的房子）']:null);}
  else if(!stallOwned)add('🍡 公園的小吃攤可以買（$800），之後每天都會幫你賺錢。',[23.5,14.6,'公園的小吃攤']);
  if(fishBag)add('🐟 你釣到的魚可以賣 $'+fishBag+'：拿到商店櫃台。',shop);
  {const n=LITTER.filter(s=>s.on).length;if(litterBag)add('🗑 你手上有 '+litterBag+' 個垃圾：走到綠色垃圾桶旁邊丟掉（每個 $2）。');else if(n)add('🗑 街上現在有 '+n+' 個垃圾：走過去就會撿起來，再丟進綠色垃圾桶（每個 $2，每 5 個名聲 +1）。');}
  const left=SHOP_WEAR.length-wearOwned.filter(k=>k<SHOP_WEAR.length).length;if(left)add('👕 商店衣服區還有 '+left+' 套新衣服沒買。',shop);
  const F=phoneFriends().filter(n=>!n.hidden&&!n.lie);if(F.length&&!buddy)add('📱 '+F[0].o.name+(F.length>1?'等 '+F.length+' 位朋友':'')+'現在有空，可以打電話約出來。');
  const nb=BADGES.filter(B=>!stats.done[B[0]]).length;if(nb)add('🏅 還有 '+nb+' 個成就沒拿到（設定 →「我的紀錄」看得到）。');
  L.unshift(mainTodo());
  if(busJob){const S=WORK_STOPS[busJob.at];L.unshift({t:S.todo,at:[S.x,S.z,S.name],gone:null});}
  else if(!quest){const S=[...HIRE_STOPS].sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];L.push({t:'🚌 開公車：走到大馬路的公車站牌旁邊按「上工開公車」，隨時可以下班。',at:[S.x,S.z,S.name],gone:null});}
  return L;}
function todoMenu(){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='📋 現在可以做什麼（點有 📍 的那一行，會幫你帶路）';el.appendChild(h);
  for(const it of todoList()){const p=document.createElement('p');p.textContent=it.t+(it.at?' 📍':'');p.style.fontSize='13px';p.style.lineHeight='1.35';
    if(it.at){p.style.cursor='pointer';p.style.textDecoration='underline dotted';p.onclick=()=>{el.hidden=true;setWaypoint(it.at[0],it.at[1],it.at[2]);if(it.gone&&waypoint)waypoint.gone=it.gone;canvas.focus({preventScroll:true});};}el.appendChild(p);}
  const b=document.createElement('button');b.type='button';b.textContent='好';b.onclick=()=>{el.hidden=true;canvas.focus({preventScroll:true});};el.appendChild(b);stats.todo=(stats.todo||0)+1;}
// --- the backpack: everything you are carrying, on one page. Use a thing from here, or give something to the person standing next to you ---
function giveFish(n){if(fishBag<5)return false;const v=Math.min(fishBag,12);fishBag-=v;n.like=Math.min(5,n.like+1.2);n.mood=Math.min(1,n.mood+.15);n.need.food=Math.min(1,n.need.food+.2);addRep(1);
  stats.gave=(stats.gave||0)+1;return true;}
function bagMenu(line){if(ride||onBus)return;const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🎒 背包';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  const rows=['💵 錢 $'+cash];
  for(const k of Object.keys(ITEM))if(bag[k])rows.push((k==='phone'?'📱 ':k==='flashlight'?'🔦 ':k==='umbrella'?'☂️ ':k==='board'?'🛹 ':'🪁 ')+ITEM[k].name+(use[k]?'（正在用）':'')+'　按 '+ITEM[k].key);
  if(bag.rod)rows.push('🎣 釣竿');if(drinks)rows.push('🥤 飲料 × '+drinks);if(plush)rows.push('🧸 夾到的娃娃 × '+plush+'（跟鄰居說話可以送給對方）');if(cans)rows.push('🥫 空罐 × '+cans+'（經過垃圾桶會丟掉）');if(bag.soup)rows.push('🍲 一碗熱湯（要送給感冒的鄰居）');if(food.egg)rows.push('🥚 茶葉蛋 × '+food.egg);{const ks=Object.keys(houseKeys).sort((a,b)=>a-b);if(ks.length)rows.push('🔑 備用鑰匙：'+ks.map(k=>k+'號').join('、'));}if(food.bento)rows.push('🍱 便當 × '+food.bento);if(food.dish)rows.push('🍲 自己煮的家常菜 × '+food.dish);
  if(fishBag)rows.push('🐟 釣到的魚（拿去商店可以賣 $'+fishBag+(fishBag>=5?'；也可以餵小橘一條':'')+'）');if(dogTreats)rows.push('🦴 狗餅乾 × '+dogTreats+'（點小黃餵牠，一天最多 3 塊）');if(crumbs)rows.push('🍞 麵包屑 × '+crumbs+'（走到鴿子旁邊按 B 撒給牠們吃）');const ph=Object.keys(album).length;if(ph)rows.push('📷 相簿裡有 '+ph+' 張照片');if(shells)rows.push('🐚 撿過 '+shells+' 個貝殼（已經換成錢了）');
  p.textContent=line||rows.join('\n');p.style.whiteSpace='pre-line';p.style.fontSize='13px';
  if(plush>0)add(myPlushOut?'🧸 把小熊收回背包':'🧸 拿出一隻小熊抱著',()=>{el.hidden=true;plushOut(!myPlushOut);});
  if(cans&&!myRoom())add('🥫 把空罐丟在地上（亂丟垃圾）',()=>{el.hidden=true;dropCan();});
  if(drinks)add('🥤 喝一罐飲料（體力補滿）',()=>{drinkUp();bagMenu('咕嚕咕嚕，體力補滿了！還剩 '+drinks+' 罐。');});
  if(food.dish)add('🍲 吃自己煮的菜（體力補滿，60 秒跑步不累）',()=>{eatFood('dish');bagMenu('自己煮的最好吃了！'+(food.dish?'還剩 '+food.dish+' 盤。':''));});
  if(food.bento)add('🍱 吃一個便當（體力補滿）',()=>{eatFood('bento');bagMenu('你把便當吃光了，好飽！'+(food.bento?'還剩 '+food.bento+' 個便當。':''));});
  if(food.egg)add('🥚 吃一顆茶葉蛋（體力恢復一點）',()=>{eatFood('egg');bagMenu('香香的茶葉蛋。'+(food.egg?'還剩 '+food.egg+' 顆。':''));});
  for(const k of Object.keys(ITEM))if(bag[k]&&k!=='phone'&&!(k==='umbrella'&&myRoom()))add((use[k]?'收起':'拿出')+ITEM[k].name,()=>{toggleItem(k);el.hidden=true;});
  const n=nearFolk(2.6).filter(n=>!n.react).sort((a,b)=>Math.hypot(a.pos.x-pos.x,a.pos.z-pos.z)-Math.hypot(b.pos.x-pos.x,b.pos.z-pos.z))[0];
  if(n){if(drinks)add('🎁 送'+n.o.name+'一罐飲料',()=>{drinks--;actKey='';n.like=Math.min(5,n.like+2);n.mood=Math.min(1,n.mood+.2);n.need.fun=Math.min(1,n.need.fun+.2);addRep(1);stats.gave=(stats.gave||0)+1;
      el.hidden=true;react(n,n.o.kid?'哇！是飲料！謝謝！':'哇，謝謝！你人真好。',2.4,'wave');});
    if(fishBag>=5)add('🎁 送'+n.o.name+'一條魚',()=>{giveFish(n);el.hidden=true;react(n,n.o.kid?'好大的魚！我要拿回家給媽媽看！':'一條魚！今天晚上可以煮魚湯了，謝謝你！',2.6,'wave');});
    for(const k of ['dish','bento','egg'])if(food[k])add('🎁 送'+n.o.name+(k==='dish'?'一盤你煮的菜':k==='bento'?'一個便當':'一顆茶葉蛋')+(hungry(n)?'（看起來肚子餓了）':''),()=>{const line=giveFood(n,k);el.hidden=true;react(n,line,2.6,'wave');});
    if(!drinks&&fishBag<5&&!food.egg&&!food.bento&&!food.dish)rows.push('（旁邊的'+n.o.name+'：你身上沒有可以送的東西。買飲料、便利亭的食物或釣魚，就可以送人了。）');}
  else if(drinks||fishBag>=5||food.egg||food.bento||food.dish){const q=document.createElement('p');q.style.fontSize='12px';q.textContent='想送東西給別人？走到對方旁邊再打開背包（按 I）。';el.appendChild(q);}
  if(!line)p.textContent=rows.join('\n');
  add('關上背包',()=>{el.hidden=true;});}
function phoneMenu(line){if(ride||onBus||aloft||ferris.on||bump.on)return;const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='📱 手機';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};const F=phoneFriends();
  p.textContent=line||(F.length?'要打給誰？（好感 2 以上的朋友才有留電話）':'你的通訊錄是空的。多跟鄰居聊天、幫忙、請喝飲料，變成朋友（好感 2 以上）他們就會留電話給你。');
  for(const n of F.slice(0,7))add(n.o.name+(n.hidden?(n.o.kid?'（上學中）':'（上班中）'):n.lie?'（睡覺中）':'')+' ♥'.repeat(Math.min(3,Math.floor(n.like/1.6))),()=>{sfxBell();
    if(buddy){phoneMenu(buddy===n?n.o.name+'：「我不是正在你旁邊嗎？哈哈。」':n.o.name+'：「你不是跟'+buddy.o.name+'在一起嗎？下次再約我。」');return;}
    if(n.hidden){phoneMenu('嘟——嘟——沒人接。'+n.o.name+(n.o.kid?'還在學校，放學再打。':'還在上班，下班再打。'));return;}
    if(n.lie||n.goal.id==='sleep'){n.like=Math.max(-5,n.like-.1);phoneMenu(n.o.name+'：「嗯…我在睡覺…明天再說好嗎…」（吵到對方了）');return;}
    if(n.mood<.4){phoneMenu(n.o.name+'：「我現在心情不太好，改天吧。」');return;}
    if(rainOn&&!n.brolly){phoneMenu(n.o.name+'：「外面在下'+(seasonIdx===3?'雪':'雨')+'，我沒有傘。等停了再約！」');return;}
    buddy=n;buddyRoof=false;buddyRoofNo=false;buddyCome=true;buddyT=240;buddySay=999;n.resume=null;n.react=null;setGoal(n,'hang');stats.calls=(stats.calls||0)+1;el.hidden=true;say('📱 '+n.o.name+'：「好啊，你在哪？我過去找你！」對方會走過來，然後陪你散步。');});
  add('📋 現在可以做什麼？',()=>{todoMenu();});
  add('🎒 打開背包',()=>{bagMenu();});
  add('📦 網購（送到你家門口，運費 $'+ORDER_FEE+'）',()=>{orderMenu();});
  add('🌅 夕陽圈（追蹤你的人 '+sns.f+'）'+(snsLive?'：貼文還在跑，'+snsLive.likes+' 個讚':lastShot&&!lastShot.posted?'：貼上剛剛拍的照片':''),()=>{snsMenu();});
  if(airJob)add('📸 空拍工作：還要拍'+airJob.left.map(i=>AIR_SPOTS[i][0]).join('、'),()=>{el.hidden=true;const S=AIR_SPOTS[airJob.left[0]];setWaypoint(S[1],S[2],S[0]);say('地圖上標好'+S[0]+'了。走到附近再放空拍機。');});
  else if(airCan())add('📸 接今天的空拍工作（三張 $'+(AIR_PAY*3+AIR_BONUS)+'）',()=>{el.hidden=true;airStart();});
  if(bank>0||stkValue()>0)add('🏦 行動銀行（戶頭 $'+bank+(stkValue()?'，股票 $'+stkValue():'')+'）',()=>{bankPhone();});
  if(treCount>0)add('🎁 尋寶收藏（'+Object.keys(treKeep).length+'/'+TRE_ITEMS.length+'）',()=>{treShow();});
  if(waypoint)add('📍 取消導航（'+waypoint.name+'）',()=>{el.hidden=true;setWaypoint(null);});
  if(faintWho&&!faintWho.ambOn)add('🚑 叫救護車：'+faintWho.o.name+'中暑了',()=>{el.hidden=true;callAmbFor(faintWho);});
  add(insured()?'🛡️ 汽車保險：還有 '+(insUntil-day)+' 天':'🛡️ 汽車保險：沒有保（到加油機旁邊的「車子改裝」買，$'+insPrice()+' / 7 天'+(safeM<SAFE_M?'，安全駕駛 '+Math.round(safeM)+'/'+SAFE_M+' 公尺':'')+'）',()=>phoneMenu(insured()?'修車廠：「你的保險還有 '+(insUntil-day)+' 天，車被拖走去領只要 $30（沒保要 $90），撞到別人的車保險付一半。」':'修車廠：「你現在沒有保險喔。車子開到加油機旁邊，打開改裝選單就可以買。」'));
  // a dead engine: the garage sends someone to get it going again, wherever it stands; only up to 20%, the rest is a proper repair
  const rescue=(label,kind,done)=>add(label,()=>{if(cardShort(30)){phoneMenu('修車廠：「急救要 $30，你的錢不夠。」');return;}cash-=30;sfxCoin();if(kind==='car'){carDmg=.8;applyTune();}else if(kind==='sport'){sportsCar.dmg=.8;sportTune(sportsCar);}else if(kind==='truck'){truck.dmg=.8;sportTune(truck);}else if(kind==='scoot'){scooter.dmg=.8;scootTune(scooter);}else{motoDmg=.8;motoTune();}stats.rescue=(stats.rescue||0)+1;saveGame();el.hidden=true;say(done);});
  if(carDmg>=.995&&!rides[0].away)rescue('修車廠：車子發不動了，請阿坤來急救（$30，車況回到 20%）','car','阿坤趕來弄了一下引擎：「能發動了！車況只有兩成，快去修車廠修好。」');
  if(motoDmg>=.995)rescue('修車廠：機車發不動了，請阿坤來急救（$30，車況回到 20%）','moto','阿坤趕來弄了一下引擎：「能發動了！車況只有兩成，快去修車廠修好。」');
  const sdead=!scooter.demo&&scooter.dmg>=.995;
  if(sdead)rescue('修車廠：速克達發不動了，請阿坤來急救（$30，車況回到 20%）','scoot','阿坤趕來弄了一下引擎：「能發動了！車況只有兩成，快去修車廠修好。」');
  const rdead=!sportsCar.demo&&sportsCar.dmg>=.995;
  if(rdead)rescue('修車廠：跑車發不動了，請阿坤來急救（$30，車況回到 20%）','sport','阿坤趕來弄了一下引擎：「能發動了！車況只有兩成，快去修車廠修好。」');
  const tdead=!truck.demo&&truck.dmg>=.995;
  if(tdead)rescue('修車廠：小貨車發不動了，請阿坤來急救（$30，車況回到 20%）','truck','阿坤趕來弄了一下引擎：「能發動了！車況只有兩成，快去修車廠修好。」');
  // or have it towed to the garage's concrete, ready to be repaired there
  const haul=(label,r)=>add(label,()=>{if(cardShort(TOW_HOME)){phoneMenu('修車廠：「拖車要 $20，你的錢不夠。」');return;}
    const P=townAt.garage;if(Math.hypot(pos.x-(P.x+1.2),pos.z-70)<3.5){phoneMenu('修車廠：「你先離開水泥坪一點，拖車才停得進去。」');return;}
    cash-=TOW_HOME;sfxCoin();towHome(r);stats.towHome=(stats.towHome||0)+1;saveGame();el.hidden=true;say('阿坤開拖車把它拖回修車廠門口的水泥坪了。走進修車廠找阿坤修理。');});
  if(carDmg>=.995&&!rides[0].away&&!towA.on&&!onApron(rides[0]))haul('修車廠：把熄火的汽車拖回修車廠（$20）',rides[0]);
  {const m=motoDmg>=.995&&!apronMoto()&&rides.filter(r=>r.kind==='moto'&&!r.scoot&&!r.away).sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];if(m)haul('修車廠：把熄火的機車拖回修車廠（$20）',m);}
  if(sdead&&!onApron(scooter))haul('修車廠：把熄火的速克達拖回修車廠（$20）',scooter);
  if(rdead&&!onApron(sportsCar))haul('修車廠：把熄火的跑車拖回修車廠（$20）',sportsCar);
  if(tdead&&!onApron(truck))haul('修車廠：把熄火的小貨車拖回修車廠（$20）',truck);
  add(tow.on?'修車廠：去拖吊場領車，開過來給我（$'+(insured()?30:90)+'）':'修車廠：把我的車開過來（$30）',()=>{sfxBell();const tw=tow.on,no=callCar();if(no){phoneMenu('修車廠：「'+no+'」');return;}el.hidden=true;say('📱 修車廠：「'+(tw?'好，我去拖吊場幫你領車，馬上開過去！」（$'+(insured()?'30，拖吊費保險付':'90')+'）':'好，馬上開過去！」（$30）')+'你的車會沿著大馬路開過來，停在你旁邊。');});
  add('掛斷',()=>{el.hidden=true;});}
// 夕陽圈: the town's own little photo app on your phone. The last picture you took can be posted; over the next half minute or so neighbours who are awake
// (grown-ups: children have no phone) like it and a few leave a comment. A good subject (the sunset, fireworks, a rainbow, the pets, people smiling) gets more likes;
// the same subject twice in a day gets fewer. Posting someone who did not want their picture taken upsets them, and they say so under the post.
let lastShot=null,snsLive=null;const sns={f:0,posts:0,likes:0,seen:{},feed:[],npc:[],req:null};
const SNS_PTS={'日落':3,'煙火':4,'彩虹':4,'轉動的摩天輪':2,'夜市的燈籠':2,'小橘（貓）':3,'小黃（狗）':3,'燈塔':2,'碼頭':1,'有人開的碰碰車':2,'籃球架':1,'夕陽商店':1};
const SNS_SAY={'日落':['好美的夕陽！','這是碼頭那邊嗎？好想去。'],'煙火':['煙火拍得好清楚！','我也在海邊看！'],'彩虹':['彩虹耶！快許願！'],'小橘（貓）':['小橘好可愛！','這隻貓我每天都看到～'],'小黃（狗）':['小黃又在搖尾巴了～','好想摸摸小黃！'],
  '轉動的摩天輪':['摩天輪轉起來好漂亮。'],'夜市的燈籠':['夜市！今天要去吃烤玉米。'],'燈塔':['燈塔好遠，你開船去的嗎？']};
// places a photo can send someone to: where to stand, and what they say when they get there
const SNS_SPOT={'日落':[()=>[20.2,-20.5],'哇，跟照片裡的夕陽一模一樣！'],'碼頭':[()=>[20.2,-19.5],'原來碼頭這麼長，照片拍得真好。'],'籃球架':[()=>[19.2,21.4],'看到你的照片，我也想來投幾球。'],
  '夜市的燈籠':[()=>marketOn?[27.3,-5.6]:null,'燈籠真的好漂亮！'],'小橘（貓）':[()=>[cat.x+.9,cat.z+.6],'小橘！我是看了照片來找你的～'],
  '轉動的摩天輪':[()=>[FERRIS.bx+1.4,FERRIS.bz-1.6],'從照片看就好想坐坐看摩天輪！'],'有人開的碰碰車':[()=>[BUMP.gx+1,BUMP.gz-1.2],'碰碰車！照片裡大家笑得好開心。'],
  '小黃（狗）':[()=>pets[0]?[pets[0].x+.9,pets[0].z+.6]:null,'小黃～我在照片上看過你！'],
  '夕陽商店':[()=>{const H=houses.find(h=>h.lot.tpl==='shop'),f=H&&H.front;return f?[f.x+f.dx*1.6,f.z+f.dz*1.6]:null;},'原來夕陽商店長這樣，進去逛逛吧。']};
function snsSend(s){const S=SNS_SPOT[s.subj];if(!S)return null;const at=S[0]();if(!at)return null;
  const m=snsAwake().filter(n=>n.like>=1&&!n.hidden&&!n.riding&&!n.lie&&!n.react&&!UMB_BUSY.includes(n.goal.id)&&!(n.cool.snsVisit>0)&&n!==buddy&&Math.hypot(n.pos.x-at[0],n.pos.z-at[1])<90).sort((a,b)=>b.like-a.like)[0];
  if(!m)return null;ACT.snsVisit.ap=at;m.snsLine=S[1];m.snsSubj=s.subj;m.resume=null;setGoal(m,'snsVisit');stats.snsSent=(stats.snsSent||0)+1;return m;}
// after looking: the big wheel, the bumper cars and the shop are things you can do, not just look at; they have a go if it is open
const SNS_NEXT={'轉動的摩天輪':['ferris','都走來了，我也去坐一圈！'],'有人開的碰碰車':['bump','我也要去開碰碰車！'],'夕陽商店':['shop','進去看看有什麼好買的。']};
function snsThen(n){const N=SNS_NEXT[n.snsSubj];n.snsSubj=null;if(!N||utility(n,N[0])<=-1)return null;n.resume=null;setGoal(n,N[0]);n.snsPostNext=N[0];react(n,N[1],2.2,'wave');stats.snsThen=(stats.snsThen||0)+1;
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<30)say('📱 '+n.o.name+'：「'+N[1]+'」');return N[0];}
// neighbours you are friends with post too, after a turn on the big wheel, the bumper cars, shopping or fishing; you can like it from the phone
const SNS_NPC={ferris:['🎡','從摩天輪最上面看下去，整條街都好小！'],bump:['🚗','碰碰車撞來撞去，笑到肚子痛。'],shop:['🛍️','在夕陽商店買到想要的東西了～'],fish:['🎣','今天在海邊釣魚，風好舒服。']};
let snsNpcAt=-1e9;
function snsNpcPost(n,was,force){const S=SNS_NPC[was];if(!S||n.guard||n.visitor||n.o.kid||n.like<1)return null;const now=performance.now()/1000;
  if(!force&&(now-snsNpcAt<60||Math.random()>.4))return null;snsNpcAt=now;
  const tag=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<15&&!n.hidden;
  const q={who:n.o.name,e:S[0],t:S[1],day,h:Math.floor(clock),m:Math.floor(clock%1*60),likes:1+Math.floor(Math.random()*4),liked:0,tag:tag?1:0,cm:[],grow:30,want:3+Math.floor(Math.random()*5)};sns.npc.push(q);if(sns.npc.length>5)sns.npc.shift();
  stats.snsNpc=(stats.snsNpc||0)+1;if(tag){sns.f++;stats.snsTag=(stats.snsTag||0)+1;}
  say('📱 夕陽圈：'+n.o.name+'貼了一張照片 '+S[0]+'「'+S[1]+'」'+(tag?'，還標註了你（追蹤你的人 +1）':'')+'（按 Y 打開手機可以按讚）');return q;}
// a friend's post keeps going for half a minute: more likes come in, and another neighbour may leave a word under it
const SNS_NPC_CM=['好好玩的樣子！','下次也揪我！','照片拍得好清楚～','看起來好開心！'];
function snsNpcStep(dt){for(const q of sns.npc){if(!(q.grow>0))continue;q.grow-=dt;if(q.likes<q.want&&Math.random()<dt*.25)q.likes++;
  if(q.cm&&!q.cm.length&&q.grow<15){const o=snsAwake().filter(n=>n.o.name!==q.who);const c=o[Math.floor(Math.random()*o.length)];if(c)q.cm.push([c.o.name,q.tag?'你們兩個一起去的喔？好好！':SNS_NPC_CM[Math.floor(Math.random()*SNS_NPC_CM.length)]]);}
  if(q.grow<=0)q.grow=0;}}
function snsLikeNpc(q){if(!q||q.liked)return null;q.liked=1;q.likes++;const n=people.find(p=>p.o.name===q.who);if(n){n.like=Math.min(5,n.like+.1);n.mood=Math.min(1,n.mood+.05);}
  stats.snsLikeOut=(stats.snsLikeOut||0)+1;return'👍 你幫'+q.who+'的照片按了讚。'+(n&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<12?q.who+'看了看手機，對你笑了一下。':'');}
function snsArrive(n){stats.snsVisit=(stats.snsVisit||0)+1;react(n,n.snsLine||'哇，真的跟照片一樣！',2.8,'wave');
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<30)say('📱 '+n.o.name+'看了你在夕陽圈貼的照片，自己走來這裡：「'+(n.snsLine||'哇，真的跟照片一樣！')+'」');}
// the 夕陽圈 page: post the last picture, and scroll back through your last six posts with their likes and comments
function snsMenu(line){if(ride||onBus||aloft||ferris.on||bump.on)return;const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🌅 夕陽圈';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  p.textContent=line||('追蹤你的人 '+sns.f+'・貼了 '+sns.posts+' 篇・一共 '+sns.likes+' 個讚');
  const R=sns.req;if(R&&R.day===day){const q=document.createElement('p');q.className='snsReq';q.textContent=R.done?'💌 今天幫'+R.who+'拍的'+R.subj+'已經送到了。':'💌 '+R.who+'想要一張「'+R.subj+'」的照片（今天之內貼出來，謝禮 $'+SNS_REQ_PAY+'）';el.appendChild(q);}
  if(lastShot&&!lastShot.posted&&!snsLive)add('📤 貼上剛剛拍的照片'+(lastShot.subj?'（'+lastShot.subj+'）':''),()=>{snsMenu(snsPost());});
  const box=document.createElement('div');box.className='snsFeed';box.style.cssText='flex:1 1 100%;width:100%;max-height:38vh;overflow-y:auto;margin:4px 0;text-align:left';
  for(const q of sns.feed.slice().reverse()){const d=document.createElement('p');d.style.margin='6px 0';const ago=day-q.day;
    d.textContent='📷 '+(q.subj||'隨手拍')+(q.posed&&q.posed.length?'（和'+q.posed.join('、')+'）':'')+'・'+(ago<=0?'今天':ago===1?'昨天':ago+' 天前')+' '+q.h+':'+String(q.m).padStart(2,'0')+'・👍 '+q.likes+(snsLive&&snsLive.post===q?'（還在增加）':'');
    for(const c of q.cm){const s=document.createElement('div');s.style.cssText='margin-left:1em;font-size:.92em;opacity:.85';s.textContent='💬 '+c[0]+'：'+c[1];d.appendChild(s);}box.appendChild(d);}
  if(!sns.feed.length){const d=document.createElement('p');d.textContent='還沒有貼過照片。按 P 打開相機、Enter 拍照，再回來這裡貼。';box.appendChild(d);}
  if(sns.npc.length){const t=document.createElement('p');t.style.cssText='margin:10px 0 4px;font-weight:bold';t.textContent='— 朋友的貼文 —';box.appendChild(t);
    for(const q of sns.npc.slice().reverse()){const d=document.createElement('p');d.style.margin='6px 0';const ago=day-q.day;
      d.textContent=q.e+' '+q.who+(q.tag?'（和你）':'')+'：「'+q.t+'」・'+(ago<=0?'今天':ago===1?'昨天':ago+' 天前')+' '+q.h+':'+String(q.m).padStart(2,'0')+'・👍 '+q.likes+(q.liked?'（你按過讚）':'');
      for(const c of q.cm||[]){const s=document.createElement('div');s.style.cssText='margin-left:1em;font-size:.92em;opacity:.85';s.textContent='💬 '+c[0]+'：'+c[1];d.appendChild(s);}
      if(!q.liked){const b=document.createElement('button');b.type='button';b.textContent='👍 按讚';b.style.marginLeft='.5em';b.onclick=()=>{snsMenu(snsLikeNpc(q));canvas.focus({preventScroll:true});};d.appendChild(b);}box.appendChild(d);}}
  el.appendChild(box);add('回手機',()=>{phoneMenu();});add('關掉',()=>{el.hidden=true;});}
function snsScore(s){let k=1+(SNS_PTS[s.subj]||0)+Math.min(3,s.posed.length)*1.5+(s.sun&&s.subj!=='日落'?2:0);if(s.subj&&sns.seen[s.subj]===day)k=Math.max(1,k-2);return k;}
function snsAwake(){return people.filter(n=>!n.guard&&!n.visitor&&!n.o.kid&&n.like>-1.5&&!n.lie&&n.goal.id!=='sleep');}
function snsPost(){const s=lastShot;if(snsLive)return'上一篇還在跑（'+snsLive.likes+' 個讚），等大家看完再貼下一篇。';if(!s||s.posted)return'夕陽圈：沒有新照片可以貼。先按 P 打開相機拍一張，再回來貼。';
  s.posted=true;const sc=snsScore(s),pool=snsAwake();if(s.subj)sns.seen[s.subj]=day;sns.posts++;
  const want=Math.min(pool.length,Math.max(0,Math.round(sc*1.6+sns.f*.15+Math.random()*2)));
  const fans=pool.slice().sort((a,b)=>b.like+Math.random()-a.like-Math.random());const cm=[];
  for(const nm of s.shy){const m=people.find(q=>q.o.name===nm&&!q.o.kid);if(m){m.like=Math.max(-5,m.like-.3);m.mood-=.05;cm.push([m,cm.length?'我那張頭髮好亂……可以刪掉嗎？':'欸，你怎麼把我那張貼上去了……我不是說不要拍嗎？',1]);}}
  for(const nm of s.posed){const m=people.find(q=>q.o.name===nm);if(m){m.like=Math.min(5,m.like+.15);if(!m.o.kid&&pool.includes(m))cm.push([m,'謝謝你把我拍得這麼好看！']);}}
  const L=SNS_SAY[s.subj]||['拍得不錯！','這是哪裡啊？','按讚！'];for(const m of fans){if(cm.length>=3)break;if(cm.some(c=>c[0]===m))continue;if(m.like>=1||Math.random()<.4){const t=L.concat(['拍得不錯！','這是哪裡啊？','按讚！']).find(x=>!cm.some(c=>c[1]===x));if(t)cm.push([m,t]);}}
  const R=sns.req,rn=R&&!R.done&&R.day===day&&s.subj===R.subj&&people.find(q=>q.o.name===R.who);let rq='';
  if(rn){R.done=1;cash+=SNS_REQ_PAY;rn.like=Math.min(5,rn.like+.3);rn.mood=Math.min(1,rn.mood+.1);stats.snsReq=(stats.snsReq||0)+1;const i=cm.findIndex(c=>c[0]===rn);if(i>=0)cm.splice(i,1);cm.unshift([rn,'就是這個！謝謝你幫我拍，我傳 $'+SNS_REQ_PAY+' 給你當謝禮！']);rq='💌 '+R.who+'要的'+R.subj+'照片送到了，對方傳了 $'+SNS_REQ_PAY+' 給你。';}
  const post={subj:s.subj||'',posed:s.posed.slice(),likes:0,cm:[],day,h:Math.floor(clock),m:Math.floor(clock%1*60)};sns.feed.push(post);if(sns.feed.length>6)sns.feed.shift();
  snsLive={s,post,t:0,likes:0,want,next:2+Math.random()*2,cm:cm.slice(0,3),cmAt:5,said:0};stats.snsPosts=(stats.snsPosts||0)+1;
  return rq+'📱 貼到「夕陽圈」了！'+(s.subj?'照片裡有'+s.subj+(s.posed.length?'，還有'+s.posed.join('、'):'')+'。':s.posed.length?'照片裡有'+s.posed.join('、')+'。':'')+'等一下大家就會來按讚、留言。';}
// once a day a friend asks on 夕陽圈 for a photo of something they can't get to today; post that subject before the day ends for a thank-you and $30
const SNS_REQ_SUBJ=['燈塔','碼頭','轉動的摩天輪','小橘（貓）','小黃（狗）','籃球架','夕陽商店','夜市的燈籠'],SNS_REQ_PAY=30;let snsReqT=0;
function snsReqAt(subj){if(subj==='燈塔')return[20.2,-19.5,'碼頭（看得到燈塔）'];const S=SNS_SPOT[subj],a=S&&S[0]();return a?[a[0],a[1],subj]:null;}
function snsReqStep(dt,force){snsReqT+=dt;if(!force&&snsReqT<1)return null;snsReqT=0;const R=sns.req;
  if(R&&R.day===day&&!R.done&&!R.warned&&clock>=19){R.warned=1;say('💌 提醒：'+R.who+'還在等那張「'+R.subj+'」的照片，今天晚上 12 點以前貼到夕陽圈就算數。');return null;}
  if(R&&R.day===day)return null;if(!force&&(clock<9||clock>17||Math.random()>1/90))return null;
  const fr=snsAwake().filter(n=>n.like>=1);if(!fr.length)return null;const n=fr[Math.floor(Math.random()*fr.length)];
  const L=SNS_REQ_SUBJ.filter(s=>s!=='夜市的燈籠'||marketOn);const subj=L[Math.floor(Math.random()*L.length)];
  sns.req={who:n.o.name,subj,day,done:0};stats.snsReqAsk=(stats.snsReqAsk||0)+1;
  say('📱 夕陽圈：'+n.o.name+'問：「今天走不開，有人可以幫我拍一張'+subj+'的照片嗎？」（拍好以後在夕陽圈貼出來，今天之內有效；手機的待辦事項可以幫你標在地圖上）');return sns.req;}
// once you have a few followers, people passing close by recognise you from 夕陽圈 (each one once a day, at most one every 40 s) and mention your latest post
let snsFameT=0,snsFameAt=-1e9;
function snsFameStep(dt){snsFameT+=dt;if(snsFameT<.5)return;snsFameT=0;if(sns.f<5||ride||onBus||aloft||myRoom()||performance.now()-snsFameAt<40000)return;
  const q=sns.feed[sns.feed.length-1];if(!q)return;
  const m=people.find(n=>!n.hidden&&!n.lie&&!n.react&&!n.riding&&!n.guard&&n.fameDay!==day&&n.like>-1&&n!==buddy&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<3.5);if(!m)return;
  m.fameDay=day;snsFameAt=performance.now();stats.snsFame=(stats.snsFame||0)+1;const ago=day-q.day,when=ago<=0?'今天':ago===1?'昨天':'之前',big=sns.f>=20;
  const t=m.o.kid?(big?'哇！你是夕陽圈很紅的那個人！我爸媽都有追蹤你！':'你是不是那個很會拍照的人？我在大人的手機上看過！')
    :q.posed&&q.posed.includes(m.o.name)?'我看到'+when+'那張照片了，我也在上面耶！':(big?'欸，你是夕陽圈的那個人！我每篇都有按讚喔。':'我有在夕陽圈追蹤你！')+(q.subj?when+'那張'+q.subj.replace(/（.*）/,'')+'拍得真好。':'');
  m.like=Math.min(5,m.like+.05);react(m,t,2.8,'wave');}
function snsStep(dt){snsFameStep(dt);snsNpcStep(dt);snsReqStep(dt);phoneLiftStep(dt);const L=snsLive;if(!L)return;L.t+=dt;
  while(L.likes<L.want&&L.t>=L.next){L.likes++;L.next+=1+Math.random()*2.5;}if(L.post)L.post.likes=L.likes;
  if(L.cm.length&&L.t>=L.cmAt){const [m,txt,bad]=L.cm.shift();L.said++;if(L.post)L.post.cm.push([m.o.name,txt,bad?1:0]);L.cmAt=L.t+7+Math.random()*4;say('💬 夕陽圈：'+m.o.name+'在你的照片下面留言：「'+txt+'」'+(bad?'（對方有點不高興）':''));}
  if(L.t>=Math.max(30,L.cmAt-4)&&!L.cm.length&&L.likes>=L.want){const add=Math.round(L.likes/3);sns.f+=add;sns.likes+=L.likes;snsLive=null;
    if(L.likes>=8)stats.snsHit=(stats.snsHit||0)+1;const go=L.likes>=3?snsSend(L.s):null;
    say(L.likes?'📱 夕陽圈：你的照片拿到 '+L.likes+' 個讚、'+L.said+' 則留言'+(add?'，追蹤你的人多了 '+add+' 個（現在 '+sns.f+' 人）':'')+'。'+(go?go.o.name+'留言說：「看了你的照片，我也想去看看！」':''):'📱 夕陽圈：這篇沒有人按讚……大家可能都睡了，白天再貼試試看。');}}
function buddyLine(n){const z=pos.z,x=pos.x;
  if(Math.hypot(x-FERRIS.x,z-FERRIS.z)<16)return ferrisOpen()?(n.ferrisDay===day?'剛剛的摩天輪好好玩。':'是摩天輪耶！我們一起去坐好不好？'):'摩天輪現在沒開，下次早點來坐。';
  if(onPier(x,z))return'站在碼頭上，好像走在海上一樣。';if(z<-6)return['海風好舒服。','你看，海鷗！','沙子跑進鞋子裡了，哈哈。'][Math.floor(Math.random()*3)];
  if(marketOn&&z<0&&x>20)return'夜市的烤玉米好香，要不要買一根？';if(fwOn)return'煙火好漂亮，跟你一起看真好。';
  if(Math.hypot(x-21,z-19)<8)return buskOn?'阿樂今天彈得不錯。':'公園的樹又長高了。';if(Math.hypot(x-35,z-17)<7)return'小芳的店什麼都有賣。';
  if(homeOwned&&Math.hypot(x+33.4,z-17)<7)return'這就是你家啊？門的顏色真好看。';if(dark>.7)return'晚上的街燈好漂亮。';if(wet>.4&&!rainOn)return'雨後的空氣好清新。';
  return['跟你散步很開心。','今天天氣不錯。','這條街住久了，每個人都認識。','你最近幫了大家好多忙。'][Math.floor(Math.random()*4)];}
// --- after school: a child who has just come out of the gate can be walked home (school days, 15:30 to 17:30) ---
function kidWalkOk(n){return!!(n&&n.o.kid&&n.home>=0&&!n.hidden&&!n.lie&&!buddy&&!quest&&n.like>-2&&!isWeekend()&&!(typeof typhoonNow==='function'&&typhoonNow())&&clock>=15.5&&clock<17.5
  &&n.kidHomeDay!==day&&houses[n.home]&&houses[n.home].front&&Math.hypot(n.pos.x-SCHOOL.gx,n.pos.z-SCHOOL.gz)<14);}
function kidWalkStart(n){if(!kidWalkOk(n))return false;const H=houses[n.home];buddy=n;buddyRoof=false;buddyRoofNo=false;buddyCome=false;buddyKid=true;buddyT=220;buddySay=6;n.resume=null;setGoal(n,'hang');if(typeof closeTalk==='function')closeTalk();
  n.react={say:'好耶！我家是 '+H.no+' 號，我帶你……不對，你帶我！',t:2.6,pose:'wave'};setWaypoint(H.front.x,H.front.z,H.no+'號（'+n.o.name+'家）');
  say('🎒 你陪'+n.o.name+'放學回家。慢慢走，帶小朋友走到 '+H.no+' 號家門口（不要坐車、不要走太遠）。');return true;}
function buddyStep(dt){const n=buddy;if(!n){buddyUmb=false;return;}if(ferris.pal===n||bump.on){buddyT=Math.max(buddyT,45);return;}const d=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);buddyT-=dt;buddySay-=dt;
  const end=(line,ok)=>{buddy=null;buddyRoof=false;if(buddyUmb||buddyKid||buddyGuide){buddyUmb=false;buddyKid=false;buddyGuide=null;setWaypoint(null);}n.react={say:line,t:3,pose:ok?'wave':null};n.cool={};if(ok){walks++;n.like=Math.min(5,n.like+.4);n.mood=Math.min(1,n.mood+.15);addRep(0);say('散步結束。'+n.o.name+'更喜歡你了。');}};
  if(buddyRoof){                                                     // your walking friend climbed the apartment ladder after you: they sit on the bench as long as you stay up there
    if(n.hidden||!n.goal||n.goal.id!=='roofview'){buddyRoof=false;buddy=null;return;}
    n.goal.elapsed=0;
    if(n.onRoof&&!buddyRoofSaid){buddyRoofSaid=true;buddyT+=30;n.roofAt=performance.now()/1000+300;n.like=Math.min(5,n.like+.2);n.mood=Math.min(1,n.mood+.1);stats.roofBuddy=(stats.roofBuddy||0)+1;
      n.react={say:n.like>=3?'哇……從這裡看，整條街都是我們的！謝謝你帶我上來。':'呼，爬上來了！好高喔，風好舒服。',t:3.2,pose:'wave'};say('🏢 '+n.o.name+'跟著你爬上公寓頂樓，坐在長椅上看風景。');}
    if(!onRoofTop){buddyRoof=false;buddyT=Math.max(buddyT,25);setGoal(n,'hang');n.react={say:'好，我們下去吧！',t:2,pose:null};return;}   // you went down: they climb down after you and keep walking with you
    if(buddyT<=0){buddyRoof=false;end('今天謝謝你帶我上來看風景，我再坐一下就下去！',true);}
    return;}
  if(n.hidden||n.lie||n.goal.id!=='hang'){buddy=null;if(buddyGuide){buddyGuide=null;setWaypoint(null);}return;}
  if(buddyCome){if(d<5){buddyCome=false;buddyT=100;buddySay=5;n.react={say:'嗨！我來了。走吧！',t:2.2,pose:'wave'};say(n.o.name+'到了！對方會跟著你散步，大約一分半鐘。');}else if(buddyT<=0){end('',false);say(n.o.name+'找不到你，先回去了。');return;}}   // phoned: still on the way over
  if(ride||onBus){end('你要坐車啊？那我先回去了，下次再走。',buddyT<60);return;}if(d>28&&!buddyCome){end('',false);say(n.o.name+'跟不上你，自己先回去了。');return;}
  if(buddyGuide){const P=buddyGuide;   // leading a lost visitor to the place they asked about
    if(Math.hypot(n.pos.x-P.x,n.pos.z-P.z)<7&&Math.hypot(pos.x-P.x,pos.z-P.z)<6){buddyGuide=null;buddy=null;n.cool={};setWaypoint(null);cash+=15;stCash=cash;sfxCoin();n.like=Math.min(5,n.like+.5);addRep(1);stats.guideDone=(stats.guideDone||0)+1;
      n.react={say:'就是這裡！'+P.name+'！謝謝你帶我來，這個給你買飲料。',t:3,pose:'wave'};n.react.at={pos};say('🧭 你把'+n.o.name+'帶到'+P.name+'了，對方塞給你 $15 說謝謝。（好感 +0.5、名聲 +1）');return;}
    if(buddyT<=0){end('走好久喔……我自己再找找看好了，還是謝謝你。',false);return;}
    if(d<4.5&&!n.react&&buddySay<=0){buddySay=rnd(9,14);n.react={say:['這條街好漂亮，夕陽好美。','我是第一次來這裡玩。','你住在這附近嗎？','還好有遇到你，不然我一定會迷路。','這邊的人都好親切喔。'][Math.floor(Math.random()*5)],t:2.8,pose:null};}
    return;}
  if(buddyKid){const H=houses[n.home],f=H&&H.front;
    if(f&&Math.hypot(n.pos.x-f.x,n.pos.z-f.z)<5&&Math.hypot(pos.x-f.x,pos.z-f.z)<3.5){buddyKid=false;buddy=null;n.cool={};n.kidHomeDay=day;n.like=Math.min(5,n.like+1);n.mood=Math.min(1,n.mood+.2);addRep(1);stats.kidWalks=(stats.kidWalks||0)+1;setWaypoint(null);
      const P=people.find(m=>m!==n&&m.home===n.home&&!m.o.kid&&!m.hidden&&!m.lie&&Math.hypot(m.pos.x-f.x,m.pos.z-f.z)<14);let tip='';
      if(P){cash+=20;sfxCoin();tip='，'+P.o.name+'塞給你 $20 說謝謝';P.like=Math.min(5,P.like+.5);P.react={say:'謝謝你陪'+n.o.name+'走回來，路上車多，我一直很擔心。',t:3.2,pose:'wave'};}
      n.react={say:'到家了！明天也可以一起走嗎？',t:3,pose:'wave'};say('🎒 你把'+n.o.name+'平安送到家了'+tip+'。（好感 +1、名聲 +1）');return;}
    if(buddyT<=0){end('走好久喔……我自己回家好了，掰掰！',false);return;}
    if(d<4.5&&!n.react&&buddySay<=0){buddySay=rnd(9,14);n.react={say:['今天老師說我字寫得很漂亮！','過馬路要看左右兩邊喔。','我肚子好餓，回家要吃點心。','你看，那隻貓！','我家快到了，就在前面。'][Math.floor(Math.random()*5)],t:2.8,pose:null};}
    return;}
  if(buddyUmb){const H=houses[n.home],f=H&&H.front;
    if(!use.umbrella&&rainOn){buddyUmb=false;end('哇，好冷！沒關係，我自己跑回家好了。',false);setWaypoint(null);return;}
    if(f&&Math.hypot(n.pos.x-f.x,n.pos.z-f.z)<5&&Math.hypot(pos.x-f.x,pos.z-f.z)<3.5){buddyUmb=false;buddy=null;n.cool={};n.like=Math.min(5,n.like+1.5);n.mood=Math.min(1,n.mood+.2);addRep(1);stats.umbrella=(stats.umbrella||0)+1;setWaypoint(null);
      n.react={say:n.o.kid?'到家了！謝謝你送我回來，我的頭髮都沒濕！':'到了！一點都沒淋濕，真的謝謝你。下次換我請你喝東西！',t:3,pose:'wave'};say('☂️ 你把'+n.o.name+'平安送到家了，對方一點都沒淋濕。（好感 +1.5、名聲 +1）');return;}
    if(buddyT<=0){buddyUmb=false;end('走好久喔……我自己跑回去好了，還是謝謝你！',false);setWaypoint(null);return;}
    if(d<4.5&&!n.react&&buddySay<=0){buddySay=rnd(10,15);n.react={say:['雨好大喔，幸好有你的傘。','小心地上有水坑。','你的傘好大，兩個人都撐得下耶。','我家快到了，就在前面。'][Math.floor(Math.random()*4)],t:2.8,pose:null};}
    return;}
  if(!onRoofTop)buddyRoofNo=false;
  else if(aloft===APT_ROOF&&!buddyRoofNo&&!buddyCome){buddyRoofNo=true;                              // you climbed the apartment ladder: your friend follows you up (grown-ups only, and only if the bench has room)
    if(n.o.kid)n.react={say:'那個梯子好高，我不敢爬……我在下面等你！',t:3,pose:null};
    else if(!freeAct(n,'roofview'))n.react={say:'上面的長椅好像坐滿了，我在下面等你。',t:3,pose:null};
    else{setGoal(n,'roofview');n.act=n.want;begin(n);buddyRoof=true;buddyRoofSaid=false;n.react={say:'等等我，我也要上去！',t:2.2,pose:'wave'};return;}}
  if(rainOn&&!n.brolly){end('下雨了！我先回家，改天再約。',buddyT<60);return;}
  if(buddyT<=0){end('今天謝謝你陪我，下次再約！',true);return;}
  if(d<4.5&&!n.react){n.need.fun=Math.min(1,n.need.fun+.012*dt*4);n.need.fit=Math.min(1,n.need.fit+.008*dt*4);if(buddySay<=0){buddySay=rnd(11,17);n.react={say:buddyLine(n),t:3.2,pose:null};n.like=Math.min(5,n.like+.05);}}}
// --- best friends: when someone likes you as much as they can, they give you something the next time you are close ---
const gifted={};
const GIFTS=[['一罐自己醃的梅子',()=>{drinks+=2;},'（背包多了 2 罐飲料）'],['一個紅包',()=>{cash+=120;},'（$120）'],['一張手寫的感謝卡和 $60',()=>{cash+=60;addRep(2);},'（名聲也變好了）'],['親手烤的餅乾',()=>{stam=1;cash+=40;},'（體力全滿，還塞給你 $40）']];
function giftStep(){if(ride||onBus||talkN||quest&&quest.type==='race')return;
  for(const n of people){if(n.hidden||n.lie||n.react||n.like<4.6||gifted[n.o.name]||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>4.5)continue;
    gifted[n.o.name]=1;const G=GIFTS[Object.keys(gifted).length%GIFTS.length];G[1]();stCash=cash;actKey='';sfxCoin();sfxBell();n.react={say:'這個送你，謝謝你一直這麼照顧我！',t:3.5,pose:'wave'};
    say('🎁 '+n.o.name+'把你當成最好的朋友，送你'+G[0]+G[2]+'。');return;}}
// --- a good name pays you back: with rep 6 or more, a neighbour who sees you in a fix helps out (once a day) ---
let helpDay=-1;
function helpStep(){if(rep<6||helpDay===day||onBus||talkN||quest&&quest.type==='race')return;
  const car=rides[0],dry=car.fuel<=.02&&Math.hypot(car.x-pos.x,car.z-pos.z)<7,soak=rain>.4&&!bag.umbrella&&!ride&&!myRoom(),tired=stam<.25&&!ride&&!seat;
  if(!dry&&!soak&&!tired)return;
  const n=people.find(m=>!m.hidden&&!m.lie&&!m.react&&!m.guard&&m.like>=0&&m.goal&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<6&&!roomAt(m.pos.x,m.pos.z));if(!n)return;
  helpDay=day;stats.helped=(stats.helped||0)+1;actKey='';sfxBell();n.like=Math.min(5,n.like+.3);
  if(dry){car.fuel=Math.max(car.fuel,.3);n.react={say:'沒油了？我家剛好有一桶，先加給你！',t:3.5,pose:'wave'};say('🤝 '+n.o.name+'看到你的車沒油，提了一桶油幫你加到 30%。你的名聲好，大家都願意幫你。');}
  else if(soak){bag.umbrella=true;n.react={say:'下這麼大的雨怎麼沒帶傘！這把給你。',t:3.5,pose:'wave'};say('🤝 '+n.o.name+'送你一把雨傘（按 2 撐開）。你的名聲好，大家都願意幫你。');}
  else{drinks++;n.react={say:'你看起來好累，這罐給你喝。',t:3.5,pose:'wave'};say('🤝 '+n.o.name+'看你很累，請你一罐飲料。你的名聲好，大家都願意幫你。');}}
// --- friends ring you too: now and then someone who likes you a lot asks you to come and join them. Turn up within two and a half minutes and you both feel better for it. ---
let invite=null,inviteAt=0;
function inviteWhy(n){const g=n.goal.id,r=roomAt(n.pos.x,n.pos.z);
  if(g==='eatout')return['我在吃東西，這裡的'+(marketOn?'烤玉米':'點心')+'好好吃，你要不要也來？','來了！坐下來一起吃。'];if(g==='fish')return['我在海邊釣魚，今天魚很多，快來看！','噓——魚快上鉤了。你看！'];
  if(g==='flowers')return['公園的花開得好漂亮，你一定要來看。','你看這朵！是不是很美？'];if(g==='kite')return['風好大，我在放風箏，快來！','你看飛多高！'];if(g==='picnic')return['我們在野餐，還有多的三明治，過來吧。','來，這個給你吃。'];
  {const W={sunsetpic:['我在碼頭拍夕陽，太陽快下山了，你快來！','你看！是不是好紅？我拍一張傳給你。'],roofview:['我在公寓頂樓，從這裡看得好遠喔，你爬上來看看！','你上來啦！你看，那邊就是摩天輪。'],
    mural:['後巷的壁畫好好看，我在這裡看，你要不要也來？','你看這一角，畫得好細喔。'],skate:['我在滑板場溜滑板，來看我表演！','看好喔——嘿！'],bump:['我在開碰碰車，一起來撞！','來啊，誰怕誰！'],
    ferris:['我在摩天輪這邊，要不要一起坐？','來了！上面看下去很漂亮喔。'],hoop:['夜市有套圈圈，我一直套不中，快來幫我！','你來試試看，好難喔！'],volley:['我在沙灘打排球，還少一個人！','好球！我們同一隊。'],
    listen:['街頭藝人在彈吉他，好好聽，過來一起聽。','噓，這首最好聽。'],swim:['我在海邊玩水，水好涼，你也來！','好舒服喔！'],washcar:['我在家門口洗車，洗得好累，來陪我聊天嘛。','你來啦！你看，亮晶晶的。'],
    flea:['二手市集有好多東西，我在這裡挖寶，你要不要來？','你看這個，好可愛！'],walkdog:['我在帶小黃散步，牠很想你喔！','小黃，你看誰來了！'],swing:['我在公園盪鞦韆，好久沒玩了，你也來！','好高喔！'],
    sandplay:['我在沙灘堆沙堡，來幫我！','這邊再加一座塔。'],castle:['沙灘上有一座好大的沙堡，快來看！','你看，是不是很厲害？']}[g];if(W)return W;}
  if(g==='watch')return['煙火要開始了，我在海邊幫你留了位置！','這裡這裡！快看！'];if(g==='bench'||g==='stroll')return['我在外面坐著吹風，沒事的話過來聊聊天？','你來啦，坐。'];
  if(r)return['我在家'+(g==='tv'?'看電視，這個節目好好笑':g==='read'?'看書，看到一段想跟你說':g==='dance'?'跳舞，一個人跳好無聊':'，有點無聊')+'，你要不要過來？門沒鎖。','你來了！快進來。'];
  return['我在外面，你有空嗎？過來找我聊聊。','嗨！真的來了。'];}
function inviteStep(){const now=performance.now()/1000;
  if(invite){const n=invite.n,d=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);
    if(n.hidden||n.lie){invite=null;return;}
    const rideOn=n.phase==='at'&&n.goal&&(n.goal.id==='ferris'||n.goal.id==='bump'),below=rideOn&&!ride&&!onBus&&(n.goal.id==='ferris'?Math.hypot(FERRIS.bx-pos.x,FERRIS.bz-pos.z)<5:pos.x>BUMP.x0-1.8&&pos.x<BUMP.x1+1.8&&pos.z>BUMP.z0-1.8&&pos.z<BUMP.z1+1.8);
    if(below){invite=null;inviteAt=now+rnd(200,330);n.like=Math.min(5,n.like+.5);n.mood=Math.min(1,n.mood+.2);n.need.fun=Math.min(1,n.need.fun+.2);stam=1;stats.visits=(stats.visits||0)+1;stats.rideWave=(stats.rideWave||0)+1;n.waveT=4;addRep(0);sfxBell();
      say(n.goal.id==='ferris'?'👋 你走到摩天輪下面，'+n.o.name+'在上面的車廂裡跟你揮手：「你來了！等我下去，換你上來坐！」（好感 +0.5，體力全滿）':'👋 你走到碰碰車場邊，'+n.o.name+'一邊開碰碰車一邊跟你揮手：「你看我！等一下換你來開！」（好感 +0.5，體力全滿）');return;}
    if(d<2.6&&!ride&&!onBus){invite=null;inviteAt=now+rnd(200,330);n.like=Math.min(5,n.like+.5);n.mood=Math.min(1,n.mood+.2);n.need.fun=Math.min(1,n.need.fun+.2);stam=1;stats.visits=(stats.visits||0)+1;addRep(0);sfxBell();n.react={say:invite0[1],t:3.2,pose:'wave',talk:true};
      say('你去找'+n.o.name+'了，對方很開心（好感 +0.5）。你們聊了一會兒，你也覺得精神都來了（體力全滿）。');if(n.goal&&n.goal.id==='sunsetpic')sunSend(n);return;}
    if(now>invite.until){invite=null;inviteAt=now+rnd(160,260);n.like=Math.max(-5,n.like-.1);say(n.o.name+'等不到你，傳訊息說：「沒關係，下次吧。」');}
    return;}
  if(now<inviteAt||quest||buddy||ride||onBus||aloft||ferris.on||bump.on||(seat&&seat.lie)||talkN||!$('talk').hidden)return;inviteAt=now+30;
  const F=people.filter(n=>!n.guard&&!n.visitor&&!n.o.kid&&n.home>=0&&n.like>=3&&!n.hidden&&!n.lie&&!n.react&&n.goal.id!=='work'&&n.goal.id!=='sleep'&&n.goal.id!=='trash'&&n.mood>.5&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>12);
  if(!F.length||Math.random()<.5)return;const n=F[Math.floor(Math.random()*F.length)];invite0=inviteWhy(n);invite={n,until:now+150};sfxBell();setTimeout(sfxBell,350);
  say('📱 '+n.o.name+'打電話來：「'+invite0[0]+'」（兩分半鐘內'+(n.goal.id==='ferris'?'走到摩天輪下面':n.goal.id==='bump'?'走到碰碰車場邊':'走到對方旁邊')+'；小雷達的橘點就是）');}
let invite0=['',''];
// --- the news station on the car radio: weather, what is on tonight, and the things that have happened on the street — including what you did ---
let newsAt=0,newsNo=0;
function newsLines(){const L=[],d=day%7,S=SEASONS[Math.max(0,seasonIdx)];
  if(day===typhoonDay-1)L.push('颱風警報：明天有颱風，停班停課，商店不開。今天先把需要的東西買好。');else if(typhoonNow())L.push('颱風天：風雨很大，停班停課，請大家待在家裡，不要靠近海邊。');
  L.push('氣象：'+forecast());L.push('現在是'+S.n+'天，再過 '+(3-day%3)+' 天換季。'+(seasonIdx===3?'天氣冷，出門記得圍圍巾；下雨的話會變成下雪。':seasonIdx===2?'公園的樹葉正漂亮，適合去走走。':seasonIdx===0?'花開了，公園有蝴蝶。':'天氣熱，冰淇淋車下午會來。'));
  L.push(d===5||d===6||d===0?(clock<18?'今天晚上 6 點到 10 點，海邊碼頭旁有夜市，賣烤玉米和珍珠奶茶。':clock<22?'夜市現在開著！在海邊碼頭旁邊。':'今天的夜市收攤了。'):'夜市在週五、週六、週日晚上才有，今天沒有。');
  L.push(clock<18.5?'清潔隊提醒：今天傍晚 6 點半垃圾車會來，請把垃圾拿到大馬路的路邊。':'今天的垃圾車已經來過了，明天傍晚再來。');
  L.push('交通：街上限速 40，請靠右行駛；路邊常有一位騎腳踏車的阿姨，請禮讓。');
  if(lostBear&&lostBear.day===day)L.push('尋物啟事：'+lostBear.n.o.name+'的小熊娃娃掉在街上了，看到的話請幫忙撿起來還給對方。');   // the kiosk and the claw machine's goings-on
  if(kioskLotDay===day&&kioskLotWho)L.push('社區快訊：今天便利亭的小熊抽獎，被'+kioskLotWho+'抽走了！'+(kioskBears?'窗口下面還有 '+kioskBears+' 隻。':''));
  else if(kioskBears>0)L.push('社區快訊：夕陽便利亭窗口下面有 '+kioskBears+' 隻小熊，下午 2 點到 7 點，小朋友可以免費抽一隻。');
  if(clock>=20||clock<2)L.push('便利亭：晚上 10 點到半夜 2 點，微波便當打折（一個晚上只有 2 個）。');
  if(heat>0)L.push('快訊：巡邏員正在找一位違規的駕駛，身上有 '+heat+' 顆星。請這位駕駛把車停好。');
  if(stats.tickets)L.push('路況：巡邏車到現在開出了 '+stats.tickets+' 張罰單。開車請守規矩。');
  if(stallOwned)L.push('地方新聞：公園小吃攤換了新老闆，到現在鄰居來吃了 '+stallSold+' 份，生意不錯。');else if(homeOwned)L.push('地方新聞：聽說公園小吃攤的老闆想退休，正在找人接手。');
  if(homeOwned)L.push('14 號搬來了新鄰居，歡迎！');else L.push('14 號的房子還在賣，$500。');
  if(stats.done.garden)L.push('公園新種的三塊花圃很受歡迎，每天都有人去看花。謝謝那位種花的鄰居。');
  if(stats.done.beach)L.push('沙灘上的垃圾被熱心的鄰居撿乾淨了，海龜很開心。');
  if(stats.tower)L.push('燈塔島的燈塔頂可以上去看風景，還有一支望遠鏡。');
  if(stats.moves)L.push('最近有人開著貨車幫鄰居搬家，已經搬了 '+stats.moves+' 趟。');
  if(fares>=2)L.push('街上多了一位熱心載人的駕駛，已經載了 '+fares+' 位鄰居。');
  if(stats.trash)L.push('清潔隊表揚：倒垃圾很準時的鄰居，謝謝配合。');
  if(rep>=6)L.push('好人好事：有一位鄰居名聲很好（+'+rep+'），大家都說這位鄰居很熱心。有困難的時候，街坊會主動幫忙。');else if(rep<=-3)L.push('居民反映：最近有人在街上不太守規矩，請多注意。');
  if(snowCover>.5)L.push('外面積雪了，公園有人堆了雪人。開車請小心。');
  if(carDirt>.7)L.push('生活小提醒：車子髒了載客會被嫌，加油站洗車只要 $8。');
  if(stats.driftHeat||stats.driftWarn)L.push('交通安全：巡邏員'+(stats.driftHeat?'已經為了街上甩尾記了 '+stats.driftHeat+' 筆':'最近口頭警告過在街上甩尾的駕駛')+'。想練車請去沒人的地方，馬路上有小朋友。');
  else if((stats.driftBest||0)>=40)L.push('街頭傳聞：有人在大馬路上甩尾，最高拿到 '+stats.driftBest+' 分，小朋友都看得目瞪口呆。');
  {const top=sns.feed.reduce((b,q)=>!b||q.likes>b.likes?q:b,null);if(top&&top.likes>=5)L.push('夕陽圈熱門：一張「'+(top.subj||'隨手拍').replace(/（.*）/,'')+'」的照片拿到 '+top.likes+' 個讚'+(top.cm.length?'，'+top.cm[0][0]+'留言說「'+top.cm[0][1]+'」':'')+'。這位攝影師現在有 '+sns.f+' 個人追蹤。');}
  {const R=sns.req;if(R&&R.done&&day-R.day<=1)L.push('暖心小故事：'+R.who+'沒空出門，在夕陽圈請大家幫忙拍「'+R.subj.replace(/（.*）/,'')+'」，結果真的有熱心的鄰居拍好送來了。');}
  if(stats.dtGiftDay!=null&&stats.dtGiftDay>=day-1)L.push('鄰里小事：'+stats.dtGiftWho+'說，'+(stats.dtGiftDay===day?'今天':'昨天')+'在便利亭得來速買東西時剛好遇到你走過來，就從車窗遞了一罐冰紅茶給你。「鄰居嘛，請一罐飲料而已！」');   // the drive-thru gift makes the local news
  if(stats.parkPraiseDay!=null&&stats.parkPraiseDay>=day-1)L.push('鄰里小事：'+stats.parkPraiseWho+'說，'+(stats.parkPraiseDay===day?'今天':'昨天')+'看到你一次就把車停進路邊，又貼又正。「離路邊不到一個拳頭，車身跟畫線一樣直，我要好好學一下！」');
  if(stats.spillNpcDay!=null&&stats.spillNpcDay>=day-1)L.push('好人好事：'+(stats.spillNpcDay===day?'今天':'昨天')+stats.spillNpcFor+'的購物袋破了，橘子滾了一地，剛好路過的'+stats.spillNpcWho+'停下來幫忙一顆一顆撿回來。「街上有這樣的鄰居真好！」');
  if(stats.spillJuiceDay!=null&&stats.spillJuiceDay>=day-1)L.push('鄰里小事：'+stats.spillJuiceWho+'說，前幾天購物袋破了，橘子滾了一地，還好有鄰居幫忙撿。'+(stats.spillJuiceDay===day?'今天':'昨天')+'用那些橘子打了果汁，請幫忙的人喝一杯。「好人有好報！」');
  if(stats.lockNagD!=null&&stats.lockNagD>=day-1)L.push('鄰里小事：'+stats.lockNagWho+'說，'+(stats.lockNagD===day?'今天':'昨天')+'晚上經過一台沒鎖的車，剛好車主就在旁邊，就提醒了一下。「晚上記得鎖車喔！」');
  if(stats.flashGoDay!=null&&stats.flashGoDay>=day-1)L.push('鄰里小事：'+stats.flashGoWho+'說，'+(stats.flashGoDay===day?'今天':'昨天')+'要從車位倒車出來的時候，有一台車特地停下來、閃一下大燈讓我先出去，開車的人就是你。「好有禮貌！」');
  if(stats.carDanceDay!=null&&stats.carDanceDay>=day-1)L.push('鄰里小事：'+(stats.carDanceDay===day?'今天':'昨天')+'有人把車停在路邊放歌，'+stats.carDanceWho+(stats.carDanceN>1?'和其他 '+(stats.carDanceN-1)+' 個人':'')+'聽到自己最喜歡的歌，就在旁邊跳起舞來'+(stats.carPartyDay===stats.carDanceDay?'，變成一場小舞會':'')+'。');
  if(stats.beltSavedDay!=null&&stats.beltSavedDay>=day-1)L.push('交通安全：'+(stats.beltSavedDay===day?'今天':'昨天')+'街上有一台車撞到東西，還好駕駛有繫安全帶，人沒事，只是嚇了一跳。巡邏員說：「上車第一件事，就是繫安全帶。」');
  else if(stats.carOuchDay!=null&&stats.carOuchDay>=day-1)L.push('交通安全：'+(stats.carOuchDay===day?'今天':'昨天')+'街上有一台車撞到東西，駕駛沒繫安全帶，撞到方向盤頭暈暈的。巡邏員提醒：再短的路也要繫安全帶。');
  if(stats.beltFineDay!=null&&stats.beltFineDay>=day-1)L.push('交通安全：巡邏員'+(stats.beltFineDay===day?'今天':'昨天')+'開了沒繫安全帶的罰單（$10）。開車前「喀」一聲扣好，就不會被罰了。');
  if(stats.yawnBigDay!=null&&stats.yawnBigDay>=day-1)L.push('鄰里趣聞：'+(stats.yawnBigDay===day?'今天':'昨天')+'有人在街上打了一個好大的哈欠，結果旁邊 '+stats.yawnBigN+' 個人一個接一個跟著打哈欠'+(stats.yawnBigWho?'，連'+stats.yawnBigWho+'都忍不住':'')+'。大家笑說：哈欠真的會傳染！');
  if(stats.hornNightDay===day&&stats.hornNightN)L.push('鄰里抱怨：昨晚半夜有人在街上按汽車喇叭或大聲放音樂，吵醒了 '+stats.hornNightN+' 位正在睡覺的鄰居。大家提醒：晚上要安靜一點，打招呼揮揮手就好。');
  if(stats.npcKidHonkDay!=null&&stats.npcKidHonkDay>=day-1)L.push('鄰里小事：'+(stats.npcKidHonkDay===day?'今天':'昨天')+stats.npcKidHonkOwner+'讓好奇的'+stats.npcKidHonkWho+'按了兩下自己車子的喇叭。'+stats.npcKidHonkWho+'說：「叭叭好大聲！」');
  if(stats.kidHonkOkDay!=null&&stats.kidHonkOkDay>=day-1)L.push('暖心小事：'+(stats.kidHonkOkDay===day?'今天':'昨天')+stats.kidHonkOkWho+'問一位車主可不可以按喇叭，車主笑著說好。孩子按了兩聲「叭叭」，開心了一整天。想試的小朋友，記得先問喔！');
  if(stats.kidHonkDay!=null&&stats.kidHonkDay>=day-1)L.push('鄰里小事：'+(stats.kidHonkDay===day?'今天':'昨天')+'有人聽到街上「叭叭」兩聲，原來是'+stats.kidHonkWho+'跑進一台沒鎖的車裡按喇叭。大家提醒：下車記得鎖車喔！');
  if(stats.yieldPedDay!=null&&stats.yieldPedDay>=day-1)L.push('鄰里小事：'+stats.yieldPedWho+'說，'+(stats.yieldPedDay===day?'今天':'昨天')+'過馬路的時候，有一台車特地停下來讓我先過，開車的人就是你。「現在這樣的司機不多了，真的很感動。」');   // the walker you stopped for tells everyone
  if(stats.letParkDay!=null&&stats.letParkDay>=day-1)L.push('鄰里小事：'+stats.letParkWho+'說，'+(stats.letParkDay===day?'今天':'昨天')+'開車回家倒車停進車位時，你在後面停下來耐心等。「沒有按喇叭催我，真的好有禮貌。」');   // the neighbour you waited for tells everyone   // a neighbour who saw your perfect parking tells everyone
  if(stats.spotDay!=null&&stats.spotDay>=day-1)L.push('鄰里小事：'+stats.spotWho+(stats.spotDay===day?'今天':'昨天')+(stats.spotHow==='gave'?'開車回家，發現自己家的車位被別人的車佔走了，只好先把車停在路上。「停車前看一下是不是別人家的車位嘛……」':'開車回家時，發現車位上停了別人的車，按了一下喇叭，對方馬上就把車移走了。「說一聲就好，大家都是鄰居嘛！」'));   // your car in a neighbour's space makes the local news
  if((stats.npcDriveThru||0)+(stats.driveThru||0)>=3)L.push('便利亭近況：店員小林說，最近開車來用得來速的人變多了'+((stats.npcDriveThru||0)?'，連住在第二條馬路的'+(stats.npcDtWho||'建宏')+'回家路上也會順路停一下，上次買了'+(stats.npcDtBuy||'一杯熱咖啡'):'')+'。「不用下車就買得到，很方便喔！」');
  if(stats.phoneLiftWho&&day-(stats.phoneLiftDay|0)<=1)L.push('交通小故事：'+stats.phoneLiftWho+'說，那天公車一直不來，打了通電話給朋友，朋友馬上開車過來接。「比公車還快耶！」');
  if((stats.radioHum||0)>=1)L.push('點歌時間：聽說有人搭朋友的車，聽到喜歡的歌就忍不住跟著哼。開車載人的時候，記得問問對方想聽哪一台喔。');
  return L;}
function newsStep(){if(!ride||ride.kind!=='car'||RADIO[radioIdx]!=='news')return;const now=performance.now();if(now<newsAt)return;newsAt=now+13000;
  const L=newsLines();tone(988,.12,.05,'sine');setTimeout(()=>tone(1319,.18,.05,'sine'),130);say('📻 '+L[newsNo++%L.length]);}
function trackStats(){
  dailyStep();giftStep();helpStep();stallStep();newsStep();inviteStep();shellStep(.25);litterStep(.25);parkStep(.25);walletStep(.25);brokeStep(.25);mailStep();roofStep();ladderHint();typhoonStep();branchStep();clerkStep();partyStep();audienceStep();dateStep();deliverStep();familyStep();myBdayStep();faintStep();forgotStep();visitStep();gameStep(.25);guestDecorStep();carryHello();if(waterDepth()>1)jolt(3);buddyStep(.25);citizenStep();tidyStep();stoolFetch();stoolNag();
  if(stLast){const d=Math.hypot(pos.x-stLast[0],pos.z-stLast[1]);if(d<12){if(ride)stats.drive+=d;else if(!onBus){if(waterDepth()>1)stats.swim=(stats.swim||0)+d;else stats.walk+=d;}}}stLast=[pos.x,pos.z];
  if(stCash!=null&&cash>stCash){stats.earned+=cash-stCash;if(stQuest&&!quest)stats.jobs++;}stCash=cash;stQuest=quest;
  for(const B of BADGES)if(!stats.done[B[0]]&&B[1]()){stats.done[B[0]]=1;cash+=B[3];stCash=cash;badgeQ.push({txt:'🏅 成就：'+B[2]+(B[3]?'！獎金 $'+B[3]+'。':'！'),t:performance.now()});}
  badgeShow();}
// achievements earned together are announced one after another (4 s apart) instead of the second wiping out the first; one also waits a moment
// (up to 8 s) after any other note, so the news that earned it (a catch, a goal) can be read first
let badgeQ=[],badgeAt=-1e9;
function badgeShow(){if(!badgeQ.length)return;const now=performance.now(),q=badgeQ[0];if(now-badgeAt<4000)return;if(now-sayAt<2500&&now-q.t<8000)return;
  badgeQ.shift();badgeAt=now;sfxCoin();say(q.txt+(badgeQ.length?'（還有 '+badgeQ.length+' 個新成就）':''));}
function showStats(){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;
  const h=document.createElement('strong');h.textContent='我的紀錄（第 '+day+' 天）';el.appendChild(h);
  const box=document.createElement('div');box.style.cssText='max-height:38vh;overflow:auto;margin:6px 0;flex:1 1 100%;width:100%';el.appendChild(box);
  const km=m=>m<1000?Math.round(m)+' 公尺':(m/1000).toFixed(1)+' 公里',n=BADGES.filter(B=>stats.done[B[0]]).length;
  for(const t of['走路：'+km(stats.walk),'開車和騎車：'+km(stats.drive),'完成任務：'+stats.jobs+' 個','總共賺到：$'+stats.earned,'搭公車 '+busTrips+' 次、計程車 '+taxiTrips+' 次','自己開車載客：'+fares+' 位','撿到的貝殼：'+shells+' 個','釣到 '+fishCount+' 次、投進 '+baskets+' 球','找到的星星：'+Object.keys(starGot).length+' / '+STARS.length,'— 今日挑戰（每個 $40，三個全過再 $60）—'].concat(daily.list.map(d=>{const D=DAILY.find(q=>q[0]===d.id);return(d.done?'✅ ':'⬜ ')+D[1]+(d.done?'':'（'+Math.min(D[3],Math.floor(D[2]()-d.base))+' / '+D[3]+'）');})).concat(['成就：'+n+' / '+BADGES.length])){const p=document.createElement('p');p.textContent=t;p.style.margin='2px 0';box.appendChild(p);}
  {const S=k=>stats[k]||0,L=[['☂️ 撐傘送人回家',S('umbrella'),'次'],['🍳 在家自己煮飯',S('cooked'),'次'],['🍱 吃自己的食物',S('ate'),'次'],['🎁 請別人吃東西',S('gave'),'次'],['🍵 去鄰居家喝茶',S('tea'),'次'],['🚪 去鄰居家拜訪',S('visits'),'次'],
      ['📸 在夕陽圈貼照片',sns.posts,'篇'],['👍 夕陽圈收到的讚',sns.likes,'個'],['👥 夕陽圈追蹤你的人',sns.f,'人'],['🌟 在街上被認出是夕陽圈的人',stats.snsFame||0,'次'],['🅿️ 路邊停車停得很好',stats.parkNice||0,'次'],['✨ 完美的路邊停車',stats.parkTop||0,'次'],['🔊 倒車雷達響',stats.radar||0,'次'],['🚚 箱型車倒車時嗶嗶叫',stats.vanBeep||0,'聲'],['🚶 聽到箱型車嗶嗶聲先讓開的人',stats.vanStep||0,'次'],['🚶 倒車時有人聽到嗶嗶聲讓開',stats.revPerson||0,'次'],['🔥 甩尾（20 分以上）',stats.drifts||0,'次'],['🔥 最高的一次甩尾',stats.driftBest||0,'分'],['👮 甩尾被巡邏員口頭警告',stats.driftWarn||0,'次'],['😆 甩尾時乘客玩得很開心',stats.paxDriftFun||0,'次'],['📻 剛好放到乘客最喜歡的電台',stats.radioFav||0,'次'],['📻 照乘客的意思換台',stats.radioSwitch||0,'次'],['🎵 乘客跟著收音機哼歌',stats.radioHum||0,'次'],['🎵 因為放對電台拿到的小費',stats.radioTip||0,'次'],['🚗 鄰居開車用得來速',stats.npcDriveThru||0,'次'],['🎁 排在鄰居後面，對方幫你付',stats.dtPayFwd||0,'次'],['🅿️ 佔到鄰居車位被按喇叭',stats.spotTaken||0,'次'],['🙏 聽到喇叭就幫鄰居移車',stats.spotMoved||0,'次'],['🥤 鄰居從車窗送你飲料',stats.dtGift||0,'罐'],['🥤 乘客在得來速請你喝飲料',stats.paxTreat||0,'次'],['📱 朋友打電話叫你去公車站接',stats.phoneRing||0,'次'],['📵 沒接到或拒接的電話',(stats.phoneMissed||0)+(stats.phoneDecline||0),'通'],['📞 回撥給朋友',stats.phoneCallback||0,'次'],['🚏 趕在公車之前接到朋友',stats.phoneLiftPick||0,'次'],['😨 甩尾嚇到乘客',stats.paxDriftScared||0,'次'],['⭐ 甩尾被巡邏員記一筆',stats.driftHeat||0,'次'],['🚶 鄰居看了你的照片跑去那裡',stats.snsVisit||0,'次'],['🎡 看完照片、自己也去玩或去逛的鄰居',stats.snsThen||0,'次'],['📲 朋友在夕陽圈貼的照片',stats.snsNpc||0,'張'],['👍 你幫朋友的照片按讚',stats.snsLikeOut||0,'次'],['🏷️ 朋友貼照片時標註你',stats.snsTag||0,'次'],['💌 幫朋友拍到想要的照片',stats.snsReq||0,'次'],['🔑 鄰居給你的備用鑰匙',Object.keys(houseKeys).length,'把'],['📺 幫鄰居關掉忘記關的電視',S('forgot'),'次'],['⏰ 被鬧鐘叫醒',S('alarms'),'次'],['🚑 叫救護車幫忙',S('firstAid'),'次'],['🚗 開碰碰車',S('bumpRides'),'次'],['🚗 碰碰車總共撞到',S('bumpHits'),'下'],['🚗 碰碰車一趟最多',S('bumpBest'),'下'],['⚡ 遇到停電',S('blackouts'),'次'],['⚡ 修好電箱',S('powerFixed'),'次'],['🔦 鄰居去看電箱時你修好的',S('powerHelped'),'次'],['🚦 停電時車子在路口先停再走',S('darkStops'),'次'],['🔋 開車幫拋錨的車接電',S('jumpStarts'),'次'],['🔔 聽到學校的鐘聲',S('bells'),'次'],['🎒 小朋友上學遲到',S('kidLate'),'次'],['🦺 當導護志工',S('gateDuty'),'次'],['🦺 導護時說早安的小朋友',S('gateKids'),'個'],['🚛 車子被拖吊',S('towed'),'次'],['🛡️ 保險幫你付的錢',S('insPaid'),'元'],['🚛 沒人幫忙、被拖走的拋錨車',S('brokeTowed'),'台'],['🛞 自己換備胎',S('tireChanges'),'次'],['🤝 鄰居幫你換輪胎',S('tireHelps'),'次'],['🚨 撞到停著的車、害它警報大響',S('alarms2'),'次'],['😴 警報吵醒的人',S('alarmWoke'),'個'],['📯 半夜按喇叭吵醒的人',S('hornWoke'),'個'],['📻 半夜車上音樂吵醒的人',S('radioWoke'),'個'],['🌙 聽到提醒就把收音機關掉',S('radioQuiet'),'次'],['🎶 聽到你車上的歌跳起舞的人',S('carDance'),'個'],['🔒 開車繫上安全帶',S('belts'),'次'],['🔔 沒繫安全帶被儀表板叮叮叫',S('beltChime'),'次'],['🙋 乘客提醒你繫安全帶',S('beltPax'),'次'],['👮 沒繫安全帶被巡邏員提醒',S('beltWarn'),'次'],['📝 沒繫安全帶被開罰單',S('beltFine'),'張'],['👍 繫好安全帶被巡邏員稱讚',S('beltGood'),'次'],['🔒 撞車時被安全帶保護',S('beltSaved'),'次'],['😵 撞車時沒繫安全帶頭暈',S('carOuch'),'次'],['🥱 打哈欠',S('yawns'),'次'],['🖍️ 用粉筆在地上畫畫',S('chalkDraw'),'次'],['🖍️ 小朋友來看粉筆畫',S('chalkKid'),'次'],['🖍️ 小朋友也跟著畫',S('chalkKidDraw'),'次'],['🖍️ 大人路過稱讚粉筆畫',S('chalkAdult'),'次'],['🖍️ 畫跳房子',S('hopDraw'),'次'],['🎉 跳房子跳到 6',S('hopDone'),'次'],['🎉 小朋友看你跳房子',S('hopKid'),'次'],['🎉 小朋友也跳完你畫的跳房子',S('hopKidDone'),'次'],['🌧️ 被雨沖掉的粉筆畫',S('chalkWashed'),'個'],['✈️ 丟紙飛機',S('planeThrow'),'次'],['✈️ 紙飛機飛最遠',S('planeBest'),'公尺'],['✈️ 小朋友說你的紙飛機飛好遠',S('planeKid'),'次'],['✈️ 小朋友幫你撿紙飛機',S('planeFetch'),'次'],['✈️ 接住丟回來的紙飛機',S('planeCatch'),'次'],['✈️ 自己撿回紙飛機',S('planePick'),'次'],['✈️ 小黃幫你叼回紙飛機',S('planeDog'),'次'],['✈️ 跟小朋友比紙飛機',S('planeDuel'),'次'],['✈️ 紙飛機比賽贏',S('planeDuelWin'),'次'],['🫧 吹泡泡',S('bubbleBlow'),'次'],['🫧 小朋友看到泡泡好開心',S('bubbleKid'),'次'],['🫧 小朋友跑來追泡泡',S('bubbleChase'),'次'],['🫧 被小朋友抓破的泡泡',S('bubblePop'),'顆'],['🫧 小黃追泡泡',S('bubbleDog'),'次'],['🫧 被小黃咬破的泡泡',S('bubbleDogPop'),'顆'],['🙌 跟鄰居擊掌',S('highFive'),'次'],['🙌 小孩看到也想擊掌',S('fiveMeToo'),'次'],['🙌 也跟那個小孩擊掌',S('fiveKid'),'次'],['🙁 小孩等不到擊掌',S('fiveMiss'),'次'],['😪 被你（或被傳染的人）傳染打哈欠',S('yawnCatch'),'個人'],['🐕 小狗也跟著你打哈欠',S('yawnDog'),'次'],['🎵 吹口哨',S('whistles'),'次'],['🐕 小黃聽到口哨跑過來',S('whistleDog'),'次'],['🐾 小黃跟著你走一段路',S('dogHeel'),'次'],['🐾 跟小黃握手',S('dogShake'),'次'],['🐾 主人看到小黃會握手',S('dogShakeSeen'),'次'],['🐾 叫小黃轉圈圈',S('dogSpin'),'次'],['🐾 小孩看到小黃轉圈圈',S('dogSpinKid'),'次'],['🚗 載小黃去兜風',S('dogCar'),'次'],['👋 小朋友看到小黃坐車，對牠揮手',S('dogCarWave'),'次'],['🍊 看到鄰居的購物袋破掉',S('spill'),'次'],['🍊 幫鄰居撿橘子',S('spillHelp'),'次'],['🍊 一共幫忙撿起的橘子',S('spillOranges'),'顆'],['🐕 小黃叼橘子來給你',S('spillDog'),'次'],['🚗 車子停下來等滾到馬路上的橘子',S('spillCarStop'),'次'],['📯 撿起馬路上的橘子，司機說謝謝',S('spillRoad'),'次'],['🧃 隔天鄰居請你喝橘子汁',S('spillJuice'),'杯'],['👀 小朋友看到你的橘子汁也想喝',S('juiceEnvy'),'次'],['🆘 用「脫困」離開卡住的地方',S('unstuck'),'次'],['🧃 分一口橘子汁給別人',S('juiceSip'),'次'],['💦 跑太快把橘子汁灑掉',S('juiceSpill'),'次'],['🏪 在便利亭買橘子汁',S('kioskJuice'),'杯'],['🍊 開車壓扁鄰居的橘子',S('spillFlat'),'顆'],['🚲 其中是騎腳踏車壓扁的',S('spillFlatBike'),'顆'],['🤝 路過的人停下來幫忙撿橘子',S('spillNpcHelp'),'次'],['😨 撞車嚇到車上的小黃',S('dogCarYelp'),'次'],['🚪 小黃被嚇到、停車就跳下去',S('dogCarOut'),'次'],['🤲 主人安慰被嚇到的小黃',S('dogScareComfort'),'次'],['🗣️ 主人請你載小黃開慢一點',S('dogScareTold'),'次'],['🙇 嚇到小黃後跟主人道歉',S('dogSorry'),'次'],['🐕 道歉後小黃不怕你了',S('dogSorryWag'),'次'],['🌬️ 小黃把頭伸出車窗吹風',S('dogWindow'),'次'],['😄 路人看到小黃把頭伸出車窗',S('dogWindowSeen'),'次'],['🧳 放東西進後車廂',S('trunkPut'),'次'],['📦 後車廂的東西被撞得咚咚響',S('trunkThump'),'次'],['🏀 鄰居看到你把他們家的籃球收進後車廂',S('trunkBallSeen'),'次'],['🙏 把籃球拿出來還給鄰居',S('trunkBallBack'),'次'],['😊 主人看到小黃跟著你，很開心',S('dogHeelThx'),'次'],['🧒 小朋友想學你吹口哨',S('whistleKid'),'次'],['🎶 小朋友學會吹口哨，吹給你聽',S('whistleTaught'),'次'],['🤫 晚上吹口哨被請小聲一點',S('whistleHush'),'次'],['🎉 車旁小舞會',S('carParty'),'次'],['🕺 在車上跟著一起搖擺',S('carDanceJoin'),'次'],['😆 看到車子跳舞大笑的小朋友',S('carBobKid'),'個'],['👏 看到車子跳舞拍手的大人',S('carBobFun'),'個'],['🤨 看到車子跳舞搖頭的大人',S('carBobTut'),'個'],['😪 隔天早上被抱怨吵醒',S('hornWokeMorn'),'次'],['🙇 為半夜按喇叭道歉',S('hornSorry'),'次'],['🥤 道歉時還送了飲料',S('hornSorryDrink'),'次'],['👮 半夜按喇叭被警告',S('hornWarn'),'次'],['⭐ 半夜按喇叭被記一筆',S('hornHeat'),'次'],['🎒 陪小朋友放學回家',S('kidWalks'),'次'],['🎡 坐摩天輪',S('ferris'),'次'],['🎡 坐到摩天輪最高點',S('ferrisTop'),'次'],['🎡 帶朋友一起坐摩天輪',S('ferrisPals'),'次'],['🛹 滑板場做的招式',S('skateTricks'),'個'],['🛹 滑板場一趟最高',S('skateBest'),'分'],['⭕ 夜市套圈圈玩了',S('hoopGames'),'局'],['⭕ 套中木樁',S('hoopWins'),'次'],['⭕ 套圈圈贏的錢',S('hoopWon'),'元'],['🌊 海上跳台',S('rampJumps'),'次'],['🌊 跳台飛最遠',S('rampBest'),'公尺'],['🌊 空中翻滾成功',S('rampTricks'),'次'],['🪂 滑翔翼飛行',S('glides'),'次'],['⭕ 滑翔翼穿過的圈圈',S('ringsGot'),'個'],['⭕ 三個圈圈全中',S('ringAll'),'趟'],['🪂 滑翔最遠',S('glideFar'),'公尺'],['🎯 滑翔翼降落在靶上',S('glideHits'),'次'],['📈 買過的股票',S('stkBuys'),'股'],['📈 賣股票一共賺（負的是賠）',S('stkGain'),'元'],['💳 刷提款卡付錢',S('cardPays'),'次'],['💳 刷卡一共付了',S('cardSum'),'元'],['📸 空拍工作完成',S('airJobs'),'次'],['📸 空拍照片',S('airShots'),'張'],['🛸 空拍機起飛',S('droneFlights'),'次'],['🛸 空拍機飛過最高',S('droneTop'),'公尺'],['👋 對空拍機揮手的人',S('droneWaves'),'人次'],['📦 海上快遞送完',S('courier'),'趟'],['⏱️ 海上快遞準時送完',S('courierFast'),'趟'],['🏎️ 稱讚你跑車的人',S('sportWows'),'人次'],['🏁 贏過紅色對手車',S('rivalWins'),'次'],['🚗 被紅色對手車贏',S('rivalLost'),'次'],['🏰 幫小孩拍沙堡',S('kidCastleHelp'),'下'],['🏰 蓋好的沙堡',S('castles'),'座'],['👀 停下來看沙堡的人',S('castleFans')+S('castleKids'),'人次'],['🎣 參加釣魚比賽',S('derbies'),'次'],['🏆 釣魚比賽第一名',derbyWins,'次'],['🌊 騎水上摩托車',S('jetRides'),'次'],['🌊 水上摩托車計時賽最佳',jetBest?+jetBest.toFixed(1):0,'秒'],['💦 騎水上摩托車噴到人',S('jetSplash'),'次'],['🍾 撿到瓶中信',S('bottles'),'個'],['🎁 照謎語找到小鐵盒',treCount,'個'],['🎁 鐵盒裡的小收藏',Object.keys(treKeep).length,'/ 8 樣'],['🎁 把多的小收藏送給鄰居',S('treGifts'),'次'],['💝 剛好送到對方最喜歡的',S('treFavs'),'次'],['🍾 跟小孩要到瓶中信',S('bottleAsk'),'次'],['🏧 到提款機存錢',S('bankIn'),'次'],['🏦 拿到的利息一共',bankGot,'元'],['📱 用手機從戶頭轉錢',S('bankWire'),'次'],['🏦 罰單和賠償從戶頭扣的錢',S('bankFine'),'元'],['🏦 戶頭最多有過',S('bankTop'),'元'],['🚲 租街角單車',S('hires'),'次'],['🚲 準時還車',S('hireBack'),'次'],['🚲 幫忙調度單車',S('hireJobs'),'次'],['🎫 買街角單車一日票',S('hirePass'),'次'],['🚲 幫缺車的站補車拿到',S('hireBonus'),'元'],['🚲 租車一共花了',S('hireSpent'),'元'],['💰 夕陽商店分紅一共',S('shopPaid'),'元'],['🛒 分紅最多那天的客人',S('shopBest'),'位'],['📣 辦特賣',S('shopPromo'),'次'],['🏀 去公園看或打籃球賽',S('games'),'次'],['🏠 家裡的溫馨度（0–5）',cozy(),'分'],['🪴 客人稱讚你家的擺設',S('decorPraise'),'次'],['🛋️ 客人試坐你的單人沙發',S('chairTry'),'次'],['🚗 鄰居開車經過按喇叭跟你打招呼',S('carWaves'),'次'],['🚦 鄰居倒車前先停下來讓車',S('carYield'),'次'],['🚦 鄰居開車停下來等紅燈',S('carRedStop'),'次'],['🖼️ 送鄰居照片',S('photoGift'),'張'],['🚗 撞到鄰居停著的車',S('dentPaid')+S('dentHidden'),'次'],['🙇 撞了車自己去道歉',S('dentConfess'),'次'],['💦 用水管噴到鄰居（開心／生氣）',S('hoseFun')+'／'+S('hoseOops'),''],['🚶 路人等你的車開過去才過馬路',S('npcWaitYou'),'次'],['🚶 擋在鄰居車子後面，被請借過',S('carWaitYou'),'次'],['🙇 鄰居被輕按喇叭、說抱歉讓開',S('npcShoo'),'次'],['🚿 在海邊沖水台沖水',S('rinseMe'),'次'],['🧽 幫鄰居洗車',S('washHelp'),'次'],['🚿 在家門口用水管洗自己的車',S('hoseWash'),'次'],['😴 在溫馨的家睡得特別好',S('cozySleep'),'次'],['📸 測速照相罰單',S('camFines'),'張'],['🅿️ 亂停車罰單',S('parkTickets'),'張'],['🚓 被巡邏車攔下開罰單',S('tickets'),'張'],['🛞 你急煞留下的煞車痕',S('skids'),'段'],['😱 害路上的車急煞',S('nearMiss'),'次'],['🚗 安全駕駛 2 公里',S('safeRuns'),'次'],['🛡️ 用安全駕駛折扣買保險',S('insDiscount'),'次'],['🏫 在學校區開太快',S('schoolFast'),'次'],['👋 小朋友謝謝你開慢慢',S('schoolThanks'),'次'],['⚠️ 打開雙黃燈',S('hazards'),'次'],['↔️ 自己打方向燈',S('manSig'),'次'],['↩️ 轉完彎方向燈自己跳掉',S('sigAuto'),'次'],['🙏 打方向燈後別的車停下來讓你開出去',S('letOut'),'次'],['🅿️ 停下來等鄰居倒車進車位',S('letPark'),'次'],['🙏 開出去後閃雙黃燈或按喇叭跟讓你的車道謝',S('letThx'),'次'],['📯 沒打方向燈就從路邊開出來被按喇叭',S('cutHonk'),'次'],['🚶 開車停下來讓人先過馬路',S('yieldPed'),'次'],['💡 停下來閃大燈讓鄰居先倒車出去',S('flashGo'),'次'],['🔒 下車後把車鎖好',S('carLock'),'次'],['🔑 晚上忘了鎖車被鄰居提醒',S('lockNag'),'次'],['📯 車沒鎖被小朋友跑進去按喇叭',S('kidHonk'),'次'],['🙇 小朋友的家人跑來跟你道歉',S('kidSorry'),'次'],['📢 用車鑰匙找車',S('findCar'),'次'],['🔒 小朋友拉車門，還好有鎖',S('kidLocked'),'次'],['👀 小朋友跑去看你的車',S('kidPeek'),'次'],['📯 你讓小朋友按喇叭',S('kidHonkOk'),'次'],['🙅 小朋友問了你沒答應',S('kidAskNo'),'次'],['😊 小朋友的家人來謝謝你',S('kidThx'),'次'],['🚗 看到鄰居讓小朋友按喇叭',S('npcKidHonk'),'次'],['👋 小朋友記得你讓對方按過喇叭',S('kidRemember'),'次'],['📯 小朋友認出你的喇叭聲',S('kidHornHi'),'次'],['🔒 小朋友聽到鎖車聲就不去了',S('kidPeekLock'),'次'],['🙂 載客時轉彎都打方向燈',S('paxSig'),'趟'],['🚕 坐計程車去支線街',S('taxiSide'),'次'],['🌙 半夜坐計程車（夜間加成）',S('taxiNight'),'次'],['🏷️ 計程車常客九折',S('taxiDisc'),'次'],['🏷️ 常客折扣省下',S('taxiSaved'),'元'],['💵 給計程車司機小費',S('taxiTips'),'次'],['💵 小費一共',S('taxiTipSum'),'元'],['⏳ 請計程車等你',S('taxiWait'),'次'],['🙅 鄰居想坐你請等的計程車',S('npcTaxiNo'),'次'],['🚗 順路載等公車的鄰居',S('lifts'),'次'],['😨 載鄰居時開太快嚇到對方',S('liftRough'),'次'],['🚪 鄰居嚇到半路下車',S('liftBail'),'次'],['💨 開快車嚇到路人',S('speedScare'),'次'],['📞 開快車被路人報警',S('speedHeat'),'次'],['🐢 開車經過路人放慢、被道謝',S('careful'),'次'],['💦 下雨天開快車濺濕路人',S('splashed'),'次'],['🚸 把車開上人行道',S('walkDrive'),'次'],['🛵 其中是騎機車',S('walkMoto'),'次'],['👮 開上人行道被巡邏員看到',S('walkHeat'),'次'],['🚓 路上的車靠邊讓巡邏車',S('pcarYield'),'台次'],['👀 停下來看巡邏車追你的人',S('pcarWatch'),'人次'],['👀 被開車嚇到的人認出你',S('grudgeMet'),'次'],['🙇 為開車嚇到人說對不起',S('sorryDrive'),'次'],['🏃 路人閃開你開上人行道的車',S('walkDodge'),'人次'],['👀 鄰居注意到你換了造型',S('lookNoticed'),'次'],['💇 好朋友稱讚你的新造型',S('lookPraise'),'次'],['👕 問鄰居「這樣穿好看嗎？」',S('askLook'),'次'],['💛 剛好穿了對方最喜歡的顏色',S('lookFav'),'次'],['🧭 遊客跟你問路',S('lostAsk'),'次'],['🗺️ 把迷路的遊客帶到目的地',S('guideDone'),'次'],['📷 幫鄰居拍照',S('picFor'),'次'],['🌅 鄰居到碼頭拍夕陽',S('sunPics'),'人次'],['🌇 跟鄰居一起拍夕陽',S('sunBuddy'),'次'],['🖼️ 好朋友送你的夕陽照片',S('sunPhoto'),'張'],['🌅 謝謝朋友送的夕陽照片',S('sunThanks'),'次'],['🪑 親手把小板凳還給主人',S('stoolGive'),'次'],['🪑 鄰居自己把小板凳拿回家',S('stoolFetch'),'次'],['🪑 鄰居特地出門找小板凳',S('stoolHunt'),'次'],['🪑 被追問小板凳什麼時候還',S('stoolNag'),'次'],['🪑 親手把木頭椅子還給主人',S('chairGive'),'次'],['🪑 鄰居把木頭椅子搬回家',S('chairFetch'),'次'],['🪑 被追問椅子什麼時候還',S('chairNag'),'次'],['🏢 跟陽台上的鄰居揮手',S('balcWave'),'次'],['🏀 陽台上的鄰居幫你接球',S('balcCatch'),'次'],['🗯️ 在陽台下按喇叭被唸',S('balcHorn'),'次'],['🪜 抓住梯子',S('ladderGrab'),'次'],['🪂 從梯子上放手跳下來',S('ladderDrop'),'次'],['🏫 爬上學校屋頂',S('schoolRoof'),'次'],['🎾 把屋頂上的球還給小朋友',S('roofBalls'),'顆'],['🙌 小朋友接住你從屋頂丟下來的球',S('roofCatch'),'次'],['🏃 小朋友跑過去接你丟的球',S('roofDash'),'次'],['⚽ 看到小朋友把球踢上學校屋頂',S('roofKickSeen'),'次'],['🧗 鄰居幫小朋友從學校屋頂拿下來的球',S('npcRoofBall'),'顆'],['👋 朋友在摩天輪、碰碰車上跟你揮手',S('rideWave'),'次'],['🙋 朋友遠遠地跟你揮手',S('farWave'),'次'],['🤚 你也揮手回去',S('waveBack'),'次'],['📯 先按喇叭、路人有準備沒被嚇到',S('hornWarned'),'次'],['👮 第一次被攔、只有口頭警告',S('guardWarn'),'次'],['↩️ 計程車在支線街迴轉',S('taxiUturn'),'次'],['🙋 鄰居等不到公車改坐計程車',S('npcTaxi'),'次'],['🏠 鄰居坐計程車回家',S('npcTaxiBack'),'次'],['🏢 爬上公寓頂樓',S('aptRoof'),'次'],['🪑 在頂樓長椅上坐坐',S('roofBench'),'次'],['🧗 鄰居爬上公寓頂樓看風景',S('npcRoof'),'次'],['👋 在頂樓遇到鄰居',S('roofMeet'),'次']];
    const p=document.createElement('p');p.textContent='— 街坊生活 —';p.style.margin='6px 0 2px';box.appendChild(p);
    for(const r of L){const q=document.createElement('p');q.textContent=r[0]+'：'+r[1]+' '+r[2];q.style.margin='2px 0';q.style.opacity=r[1]?1:.6;box.appendChild(q);}}
  for(const B of BADGES){const p=document.createElement('p');p.textContent=(stats.done[B[0]]?'🏅 ':'⬜ ')+B[2];p.style.opacity=stats.done[B[0]]?1:.6;p.style.margin='2px 0';box.appendChild(p);}
  {const L=CITIZEN(),ok=L.filter(c=>c[1]>=c[2]).length;const p=document.createElement('p');p.textContent='— 榮譽市民之路（'+ok+' / '+L.length+(stats.done.citizen?'，已達成 🎉':'，全部完成有大獎')+'）—';p.style.margin='6px 0 2px';box.appendChild(p);
    for(const c of L){const q=document.createElement('p');q.textContent=(c[1]>=c[2]?'✅ ':'⬜ ')+c[0]+(c[2]>1?'（'+Math.min(c[1],c[2])+' / '+c[2]+'）':'');q.style.margin='2px 0';q.style.opacity=c[1]>=c[2]?1:.7;box.appendChild(q);}}
  {const p=document.createElement('p');p.textContent='— 相簿（'+Object.keys(album).length+' / '+SHOTS.length+'，按 P 進拍照模式，每張 $25，全部拍齊再加 $250）—';p.style.margin='6px 0 2px';box.appendChild(p);
    const q=document.createElement('p');q.textContent=SHOTS.map(S=>(album[S[0]]?'📸':'⬜')+S[0]).join('　');q.style.margin='2px 0';box.appendChild(q);}
  {const PT=stats.portraits||{},ks=Object.keys(PT),N=people.filter(m=>!m.guard).length,g=ks.filter(k=>PT[k]===2).length;   // portraits of the neighbours who smiled for your camera
    const p=document.createElement('p');p.textContent='— 鄰居照片（'+ks.length+' / '+N+'，送出 '+g+' 張；對著鏡頭笑的人才拍得到）—';p.style.margin='6px 0 2px';box.appendChild(p);
    if(ks.length){const q=document.createElement('p');q.textContent=ks.map(k=>(PT[k]===2?'🖼️':'📷')+k).join('　');q.style.margin='2px 0';box.appendChild(q);}}
  {const p=document.createElement('p');p.textContent='— 釣魚圖鑑（'+Object.keys(fishGot).length+' / '+FISH.length+'，全部收集 $200）—';p.style.margin='6px 0 2px';box.appendChild(p);}
  for(const F of FISH){const p=document.createElement('p'),g2=fishGot[F[0]];p.textContent=g2?'🐟 '+F[0].replace(/^一[隻條]/,'')+' ×'+g2+(F[1]?'（$'+F[1]+'）':''):'❔ ？？？（線索：'+FISH_HINT[F[0]]+'）';p.style.opacity=g2?1:.6;p.style.margin='2px 0';box.appendChild(p);}
  const b=document.createElement('button');b.type='button';b.textContent='關閉';b.onclick=()=>{el.hidden=true;canvas.focus({preventScroll:true});};el.appendChild(b);}
$('bStats').onclick=showStats;
// --- "what next?": a short list of things you have not done yet, most useful first ---
const getGuide=()=>[
  [()=>PARCELS.some(P=>P.mine),'📦 你訂的包裹到了，在 '+mineAt().no+' 號（你家）門口。走過去點一下就能拆開。'],
  [()=>!!mailOrder,'📦 你網購的'+(mailOrder?'「'+GOODS[mailOrder.g][0]+'」':'東西')+'正在路上，送貨員會放在 '+orderHome(mailOrder).no+' 號（你家）門口。'],
  [()=>KEPT.length>0,'📦 你幫 '+KEPT.map(K=>K.no+' 號').join('、')+'收著包裹。等他們回家，走到那一家的大人旁邊就會交給對方。'],
  [()=>stats.jobs<1,'跟街上的人說話（點對方），選「需要幫忙嗎？」接第一個任務賺錢。'],
  [()=>stats.drive<50,'黃色的車停在 1 號前面，走過去按 F 上車，W A S D 開車。'],
  [()=>!bag.flashlight||!bag.umbrella,'手電筒和雨傘放在每間房子的大門旁邊，走近按 E 撿起來。'],
  [()=>paperDay!==day&&clock>=9&&clock<20,'去夕陽商店櫃台（8 號）接今天的「送報紙」，最多賺 $100。'],
  [()=>!stats.done.bday,'夕陽商店櫃台有「小芳有事想拜託你…」，是第一個有故事的任務（$120）。'],
  [()=>stats.done.bday&&!stats.done.beach,'回商店櫃台接第二個故事「淨灘日」（$90）。'],
  [()=>stats.done.beach&&!stats.done.lunch,'回商店櫃台接第三個故事「愛心便當」（$150）。'],
  [()=>stats.done.lunch&&!stats.done.bottle,'回商店櫃台接第四個故事「漂流瓶」，要開船（$200）。'],
  [()=>stats.done.bottle&&!stats.done.garden,'回商店櫃台接第五個故事「公園花圃」，種好的花會一直留著（$130）。'],
  [()=>stats.done.garden&&!stats.done.meteor,'回商店櫃台接第六個故事「流星之夜」，要等天黑、開船去燈塔島（$180）。'],
  [()=>stats.done.meteor&&!stats.done.bigday,'回商店櫃台接第七個故事「大日子」：幫要去面試的阿德打氣（$160）。'],
  [()=>busTrips+taxiTrips<1,'在公車站等公車停下來按 F 搭車（$5），或在大馬路邊按 T 招計程車。'],
  [()=>fishCount<1,'走到海邊或碼頭上按 G 釣魚，釣到的魚可以拿去商店賣。'],
  [()=>!isleSeen,'小船停在碼頭旁邊。開船往西北邊去，有一座燈塔島可以上去。'],
  [()=>!raceBest,'大馬路西邊有黑白格子旗，把車開過去按 B 可以比計時賽。'],
  [()=>!seaBest&&isleSeen,'碼頭盡頭外面的紅色浮標旁邊，開船按 B 可以比海上計時賽。'],
  [()=>!!stats.jetRides&&!jetBest,'騎水上摩托車到碼頭盡頭外面的紅色浮標旁邊按 B，可以比水上摩托車計時賽（金牌 21 秒）。'],
  [()=>!bag.board&&cash>=120,'你的錢夠買滑板了（商店 $120），溜起來比跑步快又不累。'],
  [()=>!homeOwned&&cash>=500,'你的錢夠買房子了！大馬路西南角黃色門的 14 號，點門就能買（$500）。'],
  [()=>!homeOwned&&cash<500,'存到 $500 可以買下 14 號當自己的家（現在有 $'+cash+'）。錢不夠也可以先租：一週 $'+RENT+'，點 14 號的門。'],
  [()=>homeRented,'你現在是租 14 號（每週 $'+RENT+'，帳單寄到信箱）。存到 $500 點門就能整個買下來，不用再繳房租。'],
  [()=>homeRented&&mailBox.some(m=>m.rent),'⚠️ 房租還沒繳！'+(()=>{const left=7-((day-rentDay)%7);return left<=1?'明天':'再 '+left+' 天';})()+'下一張帳單就會來，到時候還沒繳，房東會把 14 號的鑰匙收回去。打開 14 號門口的信箱就會繳（要 $'+RENT+'）。'],
  [()=>homeOwned&&!stallOwned,'下一個大目標：存 $800 買下公園的小吃攤（點攤子上的收銀機）。鄰居來吃東西，你就有收入。'],
  [()=>stallOwned&&stallTill>=60,'你的小吃攤錢箱裡有錢了，去公園點收銀機「收帳」。'],
  [()=>homeOwned&&Object.keys(decorOwn).length<4,'你有家了！商店現在多賣盆栽、掛畫、金魚缸、立燈，買來佈置客廳。盆栽、魚缸和立燈點一下就能抱起來，搬到家裡任何空的地方（按 E 放下）。'],
  [()=>carUp.eng<2&&cash>=160,'把車停在綠色加油機旁邊按 U，可以升級引擎讓車子更快。'],
  [()=>Object.keys(starGot).length<STARS.length,'地圖角落藏了 '+STARS.length+' 顆發亮的星星，你找到 '+Object.keys(starGot).length+' 顆了。兩顆要開船。'],
  [()=>Object.keys(fishGot).length<FISH.length,'釣魚圖鑑 '+Object.keys(fishGot).length+'/'+FISH.length+'。換地方、換白天晚上釣，會釣到不一樣的。'],
  [()=>daily.list.some(d=>!d.done),'今天的每日挑戰還沒做完，在「我的紀錄」可以看是哪三個。'],
  [()=>!isWeekend()&&day%7!==5,'週五、六、日晚上 6 點海邊有夜市；週六、日晚上 8 點有煙火。可以在設定把時間調快。'],
  [()=>Object.keys(album).length<4,'按 P 進拍照模式，再按 Enter 拍照。把燈塔、碼頭、商店這些景點拍下來可以收進相簿（每張 $25）。'],
  [()=>!bag.kite&&cash>=40,'商店有賣風箏（$40）。風大的時候到外面按 5 放風箏。'],
  [()=>!stats.bubbleBuy&&cash>=8,'便利亭有賣泡泡水（$8）。到外面吹泡泡，小朋友和小黃都會跑來追。'],
  [()=>!stats.planeBuy&&cash>=5,'便利亭有賣色紙（$5）。摺成紙飛機丟出去，看能飛多遠；跳起來丟、順著風丟，會飛得更遠。'],
  [()=>!stats.chalkBuy&&cash>=6,'便利亭有賣粉筆（$6）。可以在地上畫畫，還可以畫跳房子來跳。'],
  [()=>(stats.dogTreat||0)<6,'商店有賣狗餅乾。總共餵小黃 3 塊，牠就學會握手；餵到 6 塊學會轉圈圈。'],
  [()=>!stats.highFive&&people.some(n=>n.like>=1&&!n.hidden),'已經喜歡你的鄰居（有一顆愛心），走到對方旁邊，右下角可以按「🙌 擊掌」。'],
  [()=>shells<3,'沙灘上有小貝殼，走過去就能撿起來換錢。'],
  [()=>!stats.done.citizen,(()=>{const L=CITIZEN(),left=L.filter(c=>c[1]<c[2]);return'大目標：成為「榮譽市民」。九件大事還差 '+left.length+' 件'+(left[0]?'，例如：'+left[0][0]+(left[0][2]>1?'（'+left[0][1]+'/'+left[0][2]+'）':''):'')+'。在「我的紀錄」看全部。';})()],
  [()=>people.filter(n=>n.like>=3).length<3,'多跟同一個人聊天、幫對方的忙、請對方喝飲料，對方會變成你的好朋友（♥♥♥），之後會來你家作客。']];
function showGuide(){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;
  const h=document.createElement('strong');h.textContent='接下來可以做什麼？';el.appendChild(h);
  const box=document.createElement('div');box.style.cssText='max-height:42vh;overflow:auto;margin:6px 0;flex:1 1 100%;width:100%';el.appendChild(box);
  const L=getGuide().filter(g=>{try{return g[0]();}catch(e){return false;}}).slice(0,6);
  if(!L.length){const p=document.createElement('p');p.textContent='你幾乎什麼都做過了！可以挑戰計時賽的金牌，或是到處逛逛，看看居民今天在忙什麼。';box.appendChild(p);}
  L.forEach((g,i)=>{const p=document.createElement('p');p.textContent=(i+1)+'. '+g[1];p.style.margin='5px 0';box.appendChild(p);});
  {const d=day%7,now=h=>clock>=h[0]&&clock<h[1],T=[['夕陽商店（小芳顧店）','每天 9:00–20:00',true,[9,20]],['上班的人出門','平日大約 7:00–10:00',d>=1&&d<=5,[7,10]],['冰淇淋車','白天沒下雨時，每幾分鐘來一次',true,[6,18]],
      ['街頭藝人（公園）','週六、週日 14:00–17:30',d===6||d===0,[14,17.5]],['夜市（碼頭東邊）','週五、六、日 18:00–22:00',d===5||d===6||d===0,[18,22]],['煙火（海上）','週六、週日 20:00–21:00',d===6||d===0,[20,21]],['摩天輪（最西邊）','每天 9:00–22:00，風太大會停',windS<=7&&!typhoonNow(),[9,22]],['夕陽小學（支線街最上面）','週一到週五 8:00–15:30（導護志工 7:20–8:00）',d>=1&&d<=5&&!typhoonNow(),[8,15.5]],['碰碰車（最西邊）','每天 10:00–21:00，下雨休息',rain<.3&&!typhoonNow(),[10,21]],['大家睡覺','大約 22:00–7:00',true,[22,31]]];
    {const w=document.createElement('p');w.textContent='— 天氣預報 — '+forecast();w.style.margin='10px 0 2px';box.appendChild(w);}
    const hd=document.createElement('p');hd.textContent='— 街上的時間表（現在是週'+DOW[d]+' '+$('clk').textContent.replace(/^週. /,'')+'）—';hd.style.margin='10px 0 2px';box.appendChild(hd);
    for(const t of T){const on=t[2]&&(now(t[3])||(t[3][1]>24&&clock<t[3][1]-24));const p=document.createElement('p');p.textContent=(on?'🟢 ':t[2]?'⚪ ':'✖️ ')+t[0]+'：'+t[1]+(on?'（現在）':t[2]?'':'（今天沒有）');p.style.margin='2px 0';p.style.opacity=on?1:.7;box.appendChild(p);}}
  const b=document.createElement('button');b.type='button';b.textContent='關閉';b.onclick=()=>{el.hidden=true;canvas.focus({preventScroll:true});};el.appendChild(b);}
$('bGuide').onclick=showGuide;
// --- the full list of keys, grouped by what you are doing ---
const KEYS=[['走路','W A S D 走、Shift 跑、空白鍵 跳、V 換第一／第三人稱、滑鼠轉頭、Esc 放開滑鼠'],
  ['卡住了','⌫ 倒退鍵（或「設定」裡的「🆘 脫困」）：把你送回剛剛走過、不會卡住的地方；開車、騎車時是把車放回剛剛開過的地方。連按會送得更遠，最後會送你回家'],
  ['手上的東西','E 撿起／放下、點畫面 丟出去、1 手電筒、2 雨傘、3 喝飲料、4 滑板、5 風箏（要有風）、M 手機地圖'],
  ['手機','M 看地圖；Y 打電話給朋友（好感 2 以上），約對方過來陪你散步'],
  ['背包','I 打開背包：看身上帶了什麼、喝飲料、拿出手電筒；站在別人旁邊打開，可以送他飲料或一條魚'],
  ['表情動作','C 蹲下（走得慢又安靜，小橘不會怕你，蹲著摸牠更快變熟）、X 揮手（附近的人會回應）、J 跳舞（愛玩的人會跟你一起跳，動一下就停）'],
  ['坐和睡','Q 坐下／站起來、Z 躺下睡覺（時間會快轉）'],
  ['車子、機車、腳踏車、小船','F 上下車（船要靠岸才能下）、W 油門、S 煞車倒車、A D 轉彎、H 喇叭、L 遠光燈／近光燈（車和機車，天黑才有用）、0 戴／脫安全帽（機車）、R 收音機（只有車）、空白鍵 手煞車（車和機車，轉彎變急）'],
  ['開車載客','坐在車子裡按 K 接一位客人；開到客人附近停好，客人上車後載到目的地再停好'],
  ['加油機旁邊','C 加油、N 幫車子噴漆換顏色（$30）、U 改裝車子（升級引擎、省油裝置）'],
  ['計時賽','把車開到黑白格子旗旁邊按 B 開始，照順序穿過發亮的圈圈'],
  ['公車和計程車','公車停站時 F 上車（$5）、車上 F 按下車鈴或下車；T 招計程車，停在旁邊後 F 上車選目的地'],
  ['海邊','G 釣魚（岸邊，或船停著時）、咬了再按一次 G 拉起來'],
  ['跟人互動','點人 說話、接任務、請喝飲料；點門 開關、點球 踢、點電視和燈 開關、點衣櫃左門 換衣服、右門 換髮型、點櫃台 買東西和打工'],
  ['其他','6 在沙灘堆沙堡；7 在橘色浮標旁接海上快遞；8 放出／收回空拍機（在商店買）；9 在燈塔頂背上滑翔翼飛出去；走到西邊摩天輪的台階按 F 坐一圈（$3）；走到最西邊碰碰車場的入口按 F 開一分鐘碰碰車（$5）；晚上停電時走到 3 號前面人行道上的綠色電箱按 F 修好（$30）；開船或騎水上摩托車從西邊衝上海灣東邊的橘色跳台會飛起來（水上摩托車在空中按住空白鍵可以翻一圈）；P 拍照模式（裡面按 Enter 拍一張，拍到景點會收進相簿）；設定裡可以調時間、天氣、重力、聲音、音樂、畫質、小地圖、我的紀錄'],
  ['遊戲手把','左搖桿 走路／轉方向盤；右搖桿 轉視角；RT 油門（走路時＝點準心對著的東西）、LT 煞車；A 跳／手煞車（在梯子或燈塔旁＝爬上爬下）、B 蹲下、X 上下車、Y 手機；LB 喇叭、RB 跑步；十字鍵：上 換視角、下 坐下、左 收音機、右 招計程車；Back 地圖、Start 釣魚、按下右搖桿 撿起／放下。對話框打開時：十字鍵選按鈕、A 確定、B 關掉']];
function showKeys(){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;
  const h=document.createElement('strong');h.textContent='操作說明'+(isTouch?'（手機：用右下角的按鈕，下面是鍵盤的按法）':'');el.appendChild(h);
  const box=document.createElement('div');box.style.cssText='max-height:42vh;overflow:auto;margin:6px 0;flex:1 1 100%;width:100%';el.appendChild(box);
  for(const K of KEYS){const p=document.createElement('p');const b=document.createElement('b');b.textContent=K[0]+'：';p.append(b,K[1]);p.style.margin='4px 0';box.appendChild(p);}
  const b=document.createElement('button');b.type='button';b.textContent='關閉';b.onclick=()=>{el.hidden=true;canvas.focus({preventScroll:true});};el.appendChild(b);}
$('bHelp').onclick=()=>{showHint();showKeys();};
// --- three save slots, besides the save that keeps itself up to date: keep a copy of today's game, and go back to it whenever you like ---
const SLOT_KEY=i=>'sunset-street-slot-'+i;
function slotInfo(i){try{const d=JSON.parse(localStorage.getItem(SLOT_KEY(i))||'null');if(!d||typeof d.cash!=='number')return null;return d;}catch(e){return null;}}
function slotSave(i){saveGame();try{const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(!d)return false;d.slotAt=Date.now();localStorage.setItem(SLOT_KEY(i),JSON.stringify(d));return true;}catch(e){return false;}}
function slotLoad(i){const d=slotInfo(i);if(!d)return false;try{localStorage.setItem(SAVE_KEY,JSON.stringify(d));}catch(e){return false;}noSave=true;try{location.reload();}catch(e){}return true;}
function slotMenu(line){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='💾 存檔格子';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  p.textContent=line||'遊戲每 10 秒會自己存一次（只有一份）。想留住現在的進度，就存到一個格子裡；之後隨時可以讀回來。';
  for(let i=1;i<=3;i++){const d=slotInfo(i),q=document.createElement('p');q.style.fontSize='13px';
    q.textContent='格子 '+i+'：'+(d?'第 '+((d.day||0)+1)+' 天 '+String(Math.floor(d.clock)).padStart(2,'0')+':'+String(Math.floor(d.clock%1*60)).padStart(2,'0')+'，$'+d.cash+'，名聲 '+(d.rep||0)+(d.homeOwned?'，有自己的家':'')+(d.slotAt?'（'+new Date(d.slotAt).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 存的）':''):'空的');el.appendChild(q);
    add('存到格子 '+i+(d?'（蓋掉舊的）':''),()=>{slotMenu(slotSave(i)?'存好了！現在的進度放在格子 '+i+'。':'存不起來（瀏覽器不讓這個網頁存東西）。');});
    if(d)add('讀格子 '+i,()=>{slotMenu('確定要讀格子 '+i+' 嗎？現在沒存到格子裡的進度會不見。');const el2=$('talk');[...el2.querySelectorAll('button')].forEach(b=>b.remove());
      const y=document.createElement('button');y.type='button';y.textContent='確定，讀格子 '+i;y.onclick=()=>{if(!slotLoad(i))slotMenu('讀不到格子 '+i+'。');};el2.appendChild(y);
      const no=document.createElement('button');no.type='button';no.textContent='不要';no.onclick=()=>slotMenu();el2.appendChild(no);});}
  add('關掉',()=>{el.hidden=true;});}
$('bSlots').onclick=()=>{slotMenu();};
$('bReset').onclick=()=>{noSave=true;try{localStorage.removeItem(SAVE_KEY);}catch(e){}try{location.reload();}catch(e){}};
// the two bars beside the speedometer, for anything with a petrol tank (the car and the motorbikes; boats have neither bar)
const condOf=r=>r.kind==='car'?1-(r.shop?r.dmg:carDmg):r.kind==='moto'?1-(r.scoot?r.dmg:motoDmg):1;                      // bicycles never wear out
function gaugeStep(){const r=ride&&ride.S.tank&&!ride.S.water?ride:null;$('gauges').hidden=!r;if(!r)return;
  for(const[id,v]of[['gFuel',r.fuel],['gCond',condOf(r)]]){const row=$(id),n=Math.round(Math.max(0,Math.min(1,v))*100);row.querySelector('b').style.width=n+'%';row.querySelector('em').textContent=n+'%';row.classList.toggle('low',n<25);}}
function hudStats(){$('cash').textContent='$'+cash+'　名聲 '+(rep>0?'+':'')+rep+'　體力 '+Math.round(stam*100)+(heat?'　'+'★'.repeat(heat):'');
  if(heat&&performance.now()-heatAt>45000){heat--;heatAt=performance.now();}              // 45 quiet seconds take one star away
  if(++saveNo%40===0)saveGame();                                                          // the game saves itself every 10 seconds or so
  const q=$('quest');q.hidden=!quest&&!seaJob&&!drone.on&&!airJob&&!glide.on&&!ferris.on&&!bump.on&&!power.out&&!gateDuty.on;if(!quest&&seaJob)q.textContent=seaJobText();else if(!quest&&drone.on)q.textContent=droneText()+(airJob?'｜'+airText():'');else if(!quest&&airJob)q.textContent=airText()+'（放出空拍機去拍）';if(quest)q.textContent=quest.type==='race'?quest.text:(quest.type==='seek'||quest.type==='hide')?'🙈 '+quest.text:'任務：'+quest.text+'（做完給 $'+quest.reward+'）';if(power.out&&!quest&&!seaJob&&!drone.on&&!airJob)q.textContent=powerText();if(gateDuty.on&&!quest)q.textContent=gateText();if(glide.on)q.textContent=glideText();if(ferris.on)q.textContent=ferrisText();if(bump.on)q.textContent=bumpText();
  rideQuest();owedStep();umbStep();grudgeStep();lookStep();farWaveStep();lostStep();picAskStep();speedPassStep();parcelQuest();moveQuest();paperQuest();stockStep();askFavor();storyQuest();dogQuest();dogWalkStep();seekStep();hideStep();kidGameStep();waterQuest();trackStats();
  $('speed').hidden=!ride;if(ride)$('speed').textContent=Math.round(Math.abs(ride.v)*3.6)+' km/h'+(camAhead()?'　📸 測速 40'+(Math.abs(ride.v)*3.6>42?' 慢一點！':''):'');
  gaugeStep();
  if(ride){const sz=ride.S.tank&&szHours()&&inSchoolZone(ride.x,ride.z),lim=!ride.S.tank||ride.S.water||!onAnyRoad(ride.x,ride.z)||(quest&&quest.type==='race')?0:sz?20:40,kmh=Math.abs(ride.v)*3.6,over=lim>0&&kmh>lim+2;   // over the limit: the speedometer turns red and says what the limit is
    if(over||sz)$('speed').textContent+='　限速 '+lim+(over?' ⬇':'');$('speed').classList.toggle('over',over);}
  if(talkN&&(talkN.hidden||talkN.lie||Math.hypot(talkN.pos.x-pos.x,talkN.pos.z-pos.z)>4.2))closeTalk();}
// a hot summer midday (11:00 to 15:00, no rain), out in the sun and still on the move with no breath left: first a warning to find shade and a drink;
// keep going and you faint from the heat. Someone calls the ambulance and you wake up at 夕陽診所 with a drip in your arm and a small bill
let heatT=0,heatWarned=false,heatBusy=false;
// a tree's leafy top throws a round shadow about 1.7 m wide per unit of size; standing under it, the midday sun can't get you
const _tw=new THREE.Vector3();
function treeShade(x,z){for(const T of treeTops){if(!T.g.parent||!T.g.parent.visible)continue;if(T.wx==null){T.g.getWorldPosition(_tw);T.wx=_tw.x;T.wz=_tw.z;}
  const r=1.7*(T.s||1),dx=x-T.wx,dz=z-T.wz;if(dx*dx+dz*dz<r*r)return T;}return null;}
const _cv=new THREE.Vector3();
function coverShade(x,z){for(const C of COVERS){if(!C.m.parent||!C.m.parent.visible)continue;C.m.updateWorldMatrix(true,false);_cv.set(x,0,z);C.m.worldToLocal(_cv);if(_cv.x>C.x0&&_cv.x<C.x1&&_cv.z>C.z0&&_cv.z<C.z1)return C;}return null;}
const shadeAt=(x,z)=>treeShade(x,z)||coverShade(x,z);
let shadeSaid=false;
// you in the rain: with no umbrella, nothing over your head and no roof of a car or a room around you, you slowly get soaked (about 40 s);
// under a bus stop or an awning, indoors, or in a car it stops; once the rain is over (and faster indoors) you dry off again
let meWet=0,soakSaid=false,soakNpcSaid=false,treeBoltSaid=false,treeRainSaid=false;
// stay soaked too long in autumn or winter and you catch a cold: you sneeze now and then and can't get your strength above three quarters,
// until the clinic gives you medicine ($15) or a night's sleep (the next day) puts it right
let soakLong=0,meCold=null,sneezeT=30;
function coldStep(dt){
  if(meWet>.8&&(seasonIdx===2||seasonIdx===3)&&!myRoom()&&!fluSafe()){soakLong+=dt;if(soakLong>45&&!meCold&&meColdDay!==day){meCold={day};meColdDay=day;stats.meCold=(stats.meCold||0)+1;say('🤧 哈啾！你在冷冷的雨裡淋太久，感冒了。體力只能回到七成五；去夕陽診所看醫生（$15），或睡一覺到明天就會好。',true);}}
  else soakLong=Math.max(0,soakLong-dt*.5);
  if(!meCold)return;
  if(day!==meCold.day){meCold=null;stats.meColdSleep=(stats.meColdSleep||0)+1;say('😊 睡了一覺，感冒好了！',true);return;}
  stam=Math.min(stam,meCold.warm?.9:.75);sneezeT-=dt;
  if(sneezeT<=0){sneezeT=(40+Math.random()*50)*(meCold.warm?2:1);stats.meSneeze=(stats.meSneeze||0)+1;say('🤧 哈啾！',true);
    const n=people.find(m=>!m.hidden&&!m.react&&!m.lie&&!m.riding&&m.like>=0&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<4&&!!roomAt(m.pos.x,m.pos.z)===!!myRoom());
    if(n)react(n,n.o.kid?'哇，好大聲的噴嚏！':['保重喔！','你感冒了嗎？去診所看看吧。','多喝熱水、早點睡喔。'][Math.floor(Math.random()*3)],1.8,null);}}
let meColdDay=-1;
// soaked clothes and hair look darker and a little shiny. Remembers each material's dry colour, and if something else changes it (a new outfit, a new hair colour) takes that as the new dry colour
function wetTint(m,w){const u=m.userData;if(!u.wa||!m.color.equals(u.wa))u.wb=m.color.clone();if(u.r0==null)u.r0=m.roughness;
  m.color.copy(u.wb).multiplyScalar(1-.4*w);m.roughness=u.r0*(1-.45*w);u.wa=(u.wa||new THREE.Color()).copy(m.color);}
let wetShown=0;
function wetLook(){if(meWet===0&&wetShown===0)return;const Q=me.mats;for(const k of['top','bot','pale','deep','hair'])if(Q[k])wetTint(Q[k],meWet);wetShown=meWet;}
function soakStep(dt){const out=!myRoom()&&!onBus&&!(ride&&(ride.kind==='car'||ride.kind==='bus'))&&!aloft||(aloft&&onRoofTop);const cov=coverShade(pos.x,pos.z);
  const exposed=rain>.5&&out&&!use.umbrella&&!cov,tree=exposed&&!ride&&!!treeShade(pos.x,pos.z);   // under a tree the leaves catch most of the drops: you get wet three times slower
  if(tree&&storm&&!treeBoltSaid){treeBoltSaid=true;stats.treeBolt=(stats.treeBolt||0)+1;say('⚡ 打雷的時候不要躲在樹下！閃電喜歡打在高高的東西上，站在樹下很危險。快去公車亭、棚子下面，或進屋子裡。',true);}
  else if(tree&&!storm&&!treeRainSaid){treeRainSaid=true;stats.treeRain=(stats.treeRain||0)+1;say(seasonIdx===3?'🌳 樹枝幫你擋掉大部分的雪，身上濕得比較慢（慢三倍）。':'🌳 樹葉幫你擋掉大部分的雨，淋濕的速度慢三倍。可是水珠還是會從葉子滴下來，要完全不濕得找屋頂。',true);}
  if(rain<.05){treeBoltSaid=false;treeRainSaid=false;}
  if(exposed)meWet=Math.min(1,meWet+dt/(tree?120:40));else meWet=Math.max(0,meWet-dt/(myRoom()?50:rain>.5?240:120));
  if(meWet>.5&&!soakSaid){soakSaid=true;stats.soaked=(stats.soaked||0)+1;let near=null,nd=60;                                   // point the way to the nearest roof you can stand under
    for(const C of COVERS){if(!C.m.parent||!C.m.parent.visible)continue;C.m.updateWorldMatrix(true,false);_cv.set((C.x0+C.x1)/2,0,(C.z0+C.z1)/2+.25);C.m.localToWorld(_cv);const d=Math.hypot(_cv.x-pos.x,_cv.z-pos.z);if(d<nd){nd=d;near={x:_cv.x,z:_cv.z,what:C.what};}}
    const mark=near&&!waypoint&&!quest&&!buddy&&!ride;if(mark){waypoint={x:near.x,z:near.z,name:'躲雨：'+near.what,shelterWp:true};wpBeam.position.set(near.x,20,near.z);wpBeam.visible=true;stats.soakWp=(stats.soakWp||0)+1;}
    say('🌧️ 你淋得濕答答的！'+(bag.umbrella?'按 2 打開雨傘，或':'')+(near?'躲到最近的'+near.what+'（離你 '+Math.round(nd)+' 公尺'+(mark?'，紫色的光那裡':'')+'），':'快躲到公車亭、攤子的棚子下面，')+'或進屋子裡。',true);}
  if(waypoint&&waypoint.shelterWp&&(cov||rain<.3||myRoom())){waypoint=null;wpBeam.visible=false;}                         // made it under cover (or it stopped): the marker goes away by itself
  if(meWet>.6&&!soakNpcSaid&&exposed){const n=people.find(m=>!m.hidden&&!m.react&&!m.lie&&!m.riding&&m.like>=0&&!roomAt(m.pos.x,m.pos.z)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<4);
    if(n){soakNpcSaid=true;stats.soakNpc=(stats.soakNpc||0)+1;react(n,n.o.kid?'哇，你全身都濕了！跟落湯雞一樣！':n.brolly?'哎呀，你怎麼沒帶傘？全身都濕了，小心感冒喔。':'你也沒帶傘啊？快去躲雨吧，別感冒了。',2.2,null);}}
  wetLook();
  if(meWet<.05&&soakSaid){soakSaid=false;soakNpcSaid=false;if(!rainOn||myRoom())say('👕 衣服乾了。',true);}}
function heatStep(dt,want){const shade=seasonIdx===1&&shadeAt(pos.x,pos.z);
  if(shade&&heatT>0&&!shadeSaid&&!heatBusy){shadeSaid=true;stats.treeShade=(stats.treeShade||0)+1;say(shade.what?'⛱️ 躲在'+shade.what+'下面涼快多了。在這裡休息一下，頭就不暈了。':'🌳 樹蔭下涼快多了。在這裡休息一下，頭就不暈了。',true);}
  if(!shade&&heatT===0)shadeSaid=false;
  const hot=seasonIdx===1&&clock>=11&&clock<15&&!rainOn&&!myRoom()&&!aloft&&!ride&&!seat&&CLINIC.door&&!shade;
  if(hot&&stam<=.02&&want>.1)heatT+=dt;else{heatT=Math.max(0,heatT-dt*(shade?4:2));if(heatT===0)heatWarned=false;}
  if(heatT>4&&!heatWarned){heatWarned=true;stats.heatWarn=(stats.heatWarn||0)+1;say('☀️ 好熱……頭好暈。快停下來，找陰涼的地方坐一下、喝個飲料！',true);}
  if(heatT>12&&!heatBusy)heatFaint();}
function heatFaint(){heatBusy=true;heatT=0;heatWarned=false;stats.heatFaint=(stats.heatFaint||0)+1;canvas.style.transition='opacity .8s';canvas.style.opacity=0;vel.x=vel.z=0;
  setTimeout(()=>{const D=CLINIC.door,fee=Math.min(cash,30);cash-=fee;pos.x=D[0]+1.2;pos.z=D[1]+.6;yaw=Math.PI;pitch=-.05;vel.x=vel.z=0;stam=.8;canvas.style.opacity=1;heatBusy=false;
    say('🏥 你在大太陽下中暑昏倒了，路人幫你叫了救護車。你在夕陽診所醒過來，醫生幫你打了點滴：「天氣熱要多喝水、多休息喔！」'+(fee?'（醫藥費 −$'+fee+'）':'（你身上沒錢，醫生說這次先不用付）'));},1600);}
// running uses up your breath; walking, and especially sitting, brings it back
let swimNote=0,swamAt=-1e9,swimOut=0,raftAt=-1e9;
function moveSpeed(dt,want){const wd=waterDepth();
  if(onRaft(pos.x,pos.z,-.3)&&performance.now()-swamAt<3000&&performance.now()-raftAt>60000){raftAt=performance.now();stats.raft=(stats.raft||0)+1;say('你爬上浮台了。站在上面休息，體力會慢慢回來，再游下一段。');}
  if(!stats.swimIsle&&onIsle(pos.x,pos.z,0)&&performance.now()-swamAt<5000){stats.swimIsle=1;say('你不靠船，自己游到燈塔島了！在島上坐一下，等體力回來再游回去。');}
  if(wd>.05){const deep=wd>1;stam=Math.max(0,Math.min(1,stam+(deep&&want>.1?-.035:.03)*dt));               // swimming is tiring; floating still is not
    if(deep&&performance.now()-swimNote>30000){swimNote=performance.now();say('你在游泳。游泳很累，體力快沒了就回岸邊。');}
    if(deep&&want>.1)swamAt=performance.now();
    if(deep&&stam<=0){if(pos.z<WORLD.shore-15||!inTown(pos.x,pos.z,0)){swimOut+=dt;                       // worn out a long way from the beach: the lifeguard comes for you
        if(swimOut>5){swimOut=0;pos.x=Math.max(WB.x0+3,Math.min(WB.x1-3,pos.x));pos.z=WORLD.shore+1.2;vel.x=vel.z=0;stam=.25;stats.rescued=(stats.rescued||0)+1;say('你游得太遠，沒力氣了。救生員划著小艇把你載回沙灘。休息一下，體力滿了再出發吧。');}
        else if(performance.now()-swimNote>4000){swimNote=performance.now();say('你沒力氣了，游不動！撐住，救生員看到你了…');}}
      else{vel.z+=2.2*dt;if(performance.now()-swimNote>4000){swimNote=performance.now();say('太累了，海浪把你慢慢推回岸邊。');}}}
    else swimOut=0;
    return 1.9*(1-.5*Math.min(1,wd/1.3));}
  if(boarding()){stam=Math.max(0,Math.min(1,stam+.04*dt));return 4.6;}                              // on the skateboard: quick, and your legs get a rest
  const run=(keys.ShiftLeft||keys.ShiftRight||runLock||pad.run||(!crouch&&Math.hypot(joy.x,joy.y)>.93))&&want>.1&&stam>0&&!ride&&!seat&&!climb&&!underRail()&&!carrying();   // crouched, pushing the phone stick all the way does not stand you up
  heatStep(dt,want);soakStep(dt);coldStep(dt);
  if(run&&crouch){crouch=false;actKey='';}
  stam=Math.max(0,Math.min(1,stam+(run?(performance.now()<buzzUntil?-.035:-.09):seat?.14:.05)*dt));return run?3.3:crouch?.95:1.9;}
function buyDrink(){if(power.out){say('⚡ 停電了，販賣機黑黑的，按鈕按了沒反應。');stats.vendDark=(stats.vendDark||0)+1;return;}if(cardShort(20)){say('飲料一罐 $20，你的錢不夠。幫鄰居做事可以賺錢。');return;}
  cash-=20;drinks++;sfxCoin();actKey='';say('你買了一罐飲料（剩 $'+cash+'）。按右下角「喝飲料」補體力，或在聊天時請別人喝。');}
function drinkUp(){if(!drinks)return;drinks--;stam=1;actKey='';cans++;say('咕嚕咕嚕。體力補滿了，可以繼續跑。'+(cans===1&&!canTold?'手上留下一個空罐：經過垃圾桶就會丟進去。':''));canTold=true;}
function describe(n){const g=n.goal,G=GOALS[g.id],pr=progress(n);
  let low='energy';for(const k in NEED_ZH)if(n.need[k]<n.need[low])low=k;
  const feel={food:'我肚子餓了。',energy:'我有點累了。',fun:'我好無聊。',fit:'我想動一動。',calm:'我想安靜一下。',care:'我還有家事沒做。'}[low];
  return(n.phase==='at'?'我在'+G.label+(pr>=0?'，做了 '+Math.round(pr*100)+'% 了。':'。'):'我正要去'+G.label+'。')+(n.need[low]<.35?feel:'其他都還好。');}
// 「最近在忙什麼？」: where they work and when, from the same data that sends them out of the door, plus their savings goal
const hhmm=t=>Math.floor(t)+':'+String(Math.round(t%1*60)).padStart(2,'0');
// the two who are retired
const HOME_BUSY={'老陳':'我退休啦。最近忙著整理這幾十年的老照片，想給街坊做一本相簿。','秀蘭':'我退休了。最近在織一條長圍巾，冬天以前要織好送人。'};
function busyTalk(n){const S=n.o.shift;if(!S)return HOME_BUSY[n.o.name]||'我現在沒有上班，日子過得很悠閒。';
  const a=hhmm(S[0]),b=hhmm(S[1]),off=typhoonNow()?'今天颱風，不用出門。':isWeekend()&&!n.o.job?'今天放假。':'';
  if(n.o.kid)return'我在上學呀！星期一到星期五，'+a+' 去，'+b+' 放學。'+off;
  if(n.o.job==='shop')return'我在夕陽商店顧店，每天 '+a+' 到 '+b+'。'+off+dreamTalk(n,TOWN_OUT[n.o.name]||{});
  const J=TOWN_JOBS[n.o.name];if(J)return'我在'+J.shop+'上班，平日 '+a+' 到 '+b+(J.bus?'，搭南線公車到南路站再走過去。':hasBike(n.o.name)?'，騎腳踏車過去。':'，走路過去。')+off+dreamTalk(n,J);
  const O=TOWN_OUT[n.o.name]||{at:'街外'},how=Object.values(ACT).some(A=>A.only===n.o.name&&A.type==='exit')?'自己開車去':'搭公車去';
  return'我在'+O.at+(S[0]>S[1]?'上夜班，平日 '+a+' 到隔天 '+b:'上班，平日 '+a+' 到 '+b)+'，'+how+'。'+off+dreamTalk(n,O);}
function dreamTalk(n,J){if(!J.dream)return'';const d=dreams[n.o.name],got=(d||[0])[0],[what,need]=dreamGoal(J,d);
  if(J.trip&&d&&d[2]&&!tripBack(n.o.name))return day<d[2]?'旅行的錢存夠了，明天就出發！':'旅行的錢存夠了，今天出發！';
  if(dreamDone(n.o.name))return J.done;
  if(J.deco&&d&&d[2])return J.after;
  return(d&&d[2]&&J.got||'')+'我在存錢'+what+'，存了 '+got+(got<need?' 天，還差 '+(need-got)+' 天。':' 天，存夠了！');}
function offer(n){                                                          // think of something this person would like done
  const others=people.filter(m=>m!==n&&m.home>=0&&!m.hidden&&m.home!==n.home);     // only people with an address can get a letter
  if(others.length&&Math.random()<.3){const to=others[Math.floor(Math.random()*others.length)];
    return{type:'letter',from:n,to,reward:50,text:'把'+n.o.name+'的信拿給 '+houses[to.home].no+' 號的'+to.o.name,ask:'可以幫我把這封信拿給 '+houses[to.home].no+' 號的'+to.o.name+'嗎？'};}
  if(Math.random()<.5){const D=[['公園',19.5,11.3],['夕陽商店',36.5,11.3],['街的西邊',-30,7.8],['街的東邊',41,11.3]].filter(d=>Math.hypot(d[1]-n.pos.x,d[2]-n.pos.z)>14),d=D[Math.floor(Math.random()*D.length)];
    return{type:'ride',from:n,dest:d,reward:60,text:'開車載'+n.o.name+'去'+d[0]+'（客人會走到你的黃色車旁邊等你，上車後就會坐進來）',ask:'你有車對吧？可以載我去'+d[0]+'嗎？我走去你的車那邊等你。'};}
  const pl=Object.values(ACT).filter(A=>A.type==='plant'&&A.house===n.home).slice(0,2);
  if(pl.length&&Math.random()<.3)return{type:'water',from:n,plants:pl,done:0,t:0,last:0,reward:30+15*pl.length,text:'幫'+n.o.name+'家（'+houses[n.home].no+' 號）的 '+pl.length+' 盆盆栽澆水：走進屋子，站在盆栽旁邊等一下',
    ask:'我今天好忙，可以幫我家的盆栽澆水嗎？我家是 '+houses[n.home].no+' 號，有 '+pl.length+' 盆，站在旁邊澆一下就好。'};
  if(n.o.name==='春嬌'&&Math.random()<.5){const d=MIMI_AT[Math.floor(Math.random()*MIMI_AT.length)];   // her shy cat has slipped out again
    return{type:'cat',from:n,at:d,got:false,reward:80,text:'找咪咪：有人看到她在'+d[0]+'（她很怕生，蹲下 C 慢慢靠近才不會嚇跑她）',ask:'我家的咪咪溜出去了，有人看到她在'+d[0]+'！她很膽小，你要蹲下來慢慢靠近喔。可以幫我帶她回來嗎？'};}
  const dg=pets[0];
  if(dg&&dg.owner===n&&!dg.carry&&dark<.7&&Math.random()<.7){const S=LOST_AT.filter(d=>!blocked(d[1],d[2])&&Math.hypot(d[1]-dg.home[0],d[2]-dg.home[1])>14),d=S[Math.floor(Math.random()*S.length)];
    if(d)return{type:'dog',from:n,at:d,reward:70,text:'找走丟的小黃：有人看到牠在'+d[0]+'（找到牠，牠會跟著你走回來）',ask:'小黃跑不見了！有人說看到牠在'+d[0]+'。可以幫我把牠帶回來嗎？',
      start(){dg.x=d[1];dg.z=d[2];dg.path=[];dg.think=0;dg.lost=[d[1],d[2]];dg.lead=false;}};}
  if(Math.random()<.5){const S=LOST_AT.filter(d=>!blocked(d[1],d[2])&&Math.hypot(d[1]-n.pos.x,d[2]-n.pos.z)>8),d=S[Math.floor(Math.random()*S.length)],thing=['鑰匙','錢包','手錶'][Math.floor(Math.random()*3)];
    if(d)return{type:'find',from:n,at:d,thing,reward:55,text:'幫'+n.o.name+'找'+thing+'：好像掉在'+d[0]+'（走過去找會發亮的小東西）',ask:'我的'+thing+'不見了，好像掉在'+d[0]+'。可以幫我找嗎？'};}
  if(n.need.food<.6&&Math.random()<.6||Math.random()<.25)return{type:'drink',from:n,reward:45,text:'幫'+n.o.name+'買一罐飲料（販賣機或商店 $20），拿回來給對方',ask:'我好渴，可是走不開。可以幫我買一罐飲料嗎？錢我會加倍還你。'};
  const kind=Math.random()<.5?'tennis':'basket',name=BALLS[kind][0];
  return{type:'ball',from:n,kind,reward:40,text:'拿一顆'+name+'給'+n.o.name,ask:'我想要一顆'+name+'，可以幫我拿一顆過來嗎？'};}
// --- a lost thing: it lies somewhere outside and glints; walk up to it to pick it up, then take it back ---
const LOST_AT=[['公園的長椅附近',20.6,17.6],['海邊的沙灘上',6,-9.4],['西邊的公車站附近',-20.2,4.9],['籃球架下面',19.2,21.9],['東邊的公車站附近',13.2,14.2],['商店門口',35.5,14.6]];
const lostG=new THREE.Group();lostG.visible=false;scene.add(lostG);
{const m=new THREE.Mesh(new THREE.BoxGeometry(.14,.05,.09),new THREE.MeshStandardMaterial({color:0xd8a93a,metalness:.8,roughness:.3}));m.position.y=.04;m.castShadow=true;lostG.add(m);
 const sp=new THREE.Mesh(new THREE.OctahedronGeometry(.07),new THREE.MeshBasicMaterial({color:new THREE.Color(4,3.2,1.2)}));sp.position.y=.5;lostG.add(sp);lostG.userData.sp=sp;}
function findQuest(){const q=quest,st=!!q&&q.type==='story'&&q.i<q.steps.length,on=st||(!!q&&q.type==='find'&&!q.got);lostG.visible=on;if(!on)return;
  const box=lostG.children[0];
  if(st){const s2=q.steps[q.i],sp2=lostG.userData.sp;box.material.color.setHex(s2.col||0xd8a93a);box.scale.setScalar(s2.big||1.6);lostG.position.set(s2.at[0],s2.y||0,s2.at[1]);sp2.position.y=.55+Math.sin(performance.now()/333)*.08;sp2.rotation.y=performance.now()/500;return;}   // the thing to pick up (or the spot to put it down) for this step of a story
  box.material.color.setHex(0xd8a93a);box.scale.setScalar(1);
  const t=performance.now()/1000,sp=lostG.userData.sp;lostG.position.set(q.at[1],0,q.at[2]);sp.position.y=.45+Math.sin(t*3)*.08;sp.rotation.y=t*2;
  if(!ride&&!onBus&&Math.hypot(pos.x-q.at[1],pos.z-q.at[2])<1.5){q.got=true;lostG.visible=false;sfxCoin();q.text='把'+q.thing+'拿回去給'+q.from.o.name;say('你找到'+q.from.o.name+'的'+q.thing+'了！拿回去給對方。');}}
// --- the dog has run off: find him, he follows you, walk him back to his owner or his own front door ---
function dogQuest(){const q=quest;if(!q||q.type!=='dog')return;const d=pets[0],n=q.from;
  if(!q.got){if(!ride&&!onBus&&Math.hypot(pos.x-d.x,pos.z-d.z)<2.6){q.got=true;d.lost=null;d.lead=true;d.think=0;d.happy=2.5;bark(d);q.text='帶小黃回去找'+n.o.name+'（牠會跟著你；走到'+n.o.name+'旁邊或牠家門口）';say('你找到小黃了！牠搖著尾巴跟著你。帶牠回家吧。');}return;}
  const atOwner=!n.hidden&&Math.hypot(d.x-n.pos.x,d.z-n.pos.z)<3.5,atHome=Math.hypot(d.x-d.home[0],d.z-d.home[1])<3;
  if(atOwner||atHome){d.lead=false;d.happy=3;bark(d);
    if(atOwner)finishQuest(n,'小黃！你跑去哪裡了！謝謝你把牠帶回來！');else{quest=null;cash+=q.reward;addRep(2);n.like=Math.min(5,n.like+2);sfxCoin();say('小黃回到家門口了！任務完成，'+n.o.name+'留了 $'+q.reward+' 謝謝你。');}}}
// --- walking the dog for his owner (once a day): the lead goes on, he trots after you, you take him to three places he likes to sniff, then bring him back.
//     He will not get in a car, he cannot keep up if you run off, and rain or nightfall cuts the walk short ---
let dogWalkDay=-1;
const WALK_STOPS=[[19.9,17.2,'公園的長椅'],[24.6,15.4,'小吃攤旁邊'],[35.6,14.8,'商店門口'],[6,-8.2,'沙灘'],[-21,4.9,'公車亭'],[14.3,14.1,'公車站牌']];
function dogWalkOk(n){const d=pets[0];return !!d&&d.owner===n&&!quest&&dogWalkDay!==day&&dark<.5&&rain<.3&&!d.lost&&!d.lead&&!d.carry&&!(n.goal&&n.goal.id==='walkdog')&&n.like>-1&&Math.hypot(d.x-pos.x,d.z-pos.z)<25;}
function dogWalkStart(n){const d=pets[0],k=day%WALK_STOPS.length,stops=[0,1,2].map(i=>WALK_STOPS[(k+i*2)%WALK_STOPS.length]);dogWalkDay=day;
  quest={type:'walk',from:n,stops,i:0,sniff:0,reward:25,text:'帶小黃散步：先去'+stops[0][2]+'（1/3）'};d.lead=true;d.walk=true;d.goTo=null;d.think=0;d.happy=2.5;bark(d);stats.dogWalkStart=(stats.dogWalkStart||0)+1;closeTalk();
  say('🐕 你牽起小黃的繩子。帶牠去 3 個牠愛聞的地方：先去'+stops[0][2]+'（小雷達的橘點）。走慢一點，牠的腿很短；牠也不敢坐車。');saveGame();}
function dogWalkEnd(d){d.lead=false;d.walk=false;d.goTo=null;d.pull=null;d.think=0;}
function dogWalkStep(){const q=quest,d=pets[0];if(!q||q.type!=='walk'){if(d&&d.walk)dogWalkEnd(d);return;}
  const n=q.from,now=performance.now()/1000,dt=Math.min(.6,now-(q.last||now)),pd=Math.hypot(pos.x-d.x,pos.z-d.z),N=q.stops.length,riding=!!ride||onBus;q.last=now;
  if(riding){if(!q.toldRide){q.toldRide=true;say('🐕 小黃不敢坐車，坐在原地等你。下來用走的，牠才會跟。');}}else q.toldRide=false;
  {const c=cat,cd=Math.hypot(c.x-d.x,c.z-d.z);                                                                       // the cat: he spots her, strains at the lead and barks; she bolts to another of her places
    if(!riding&&cd<6&&pd<6&&!(q.catAt>now)&&!c.homeNight&&!roomAt(c.x,c.z)){q.catAt=now+45;d.pull=[c.x,c.z,now+3];d.think=0;d.happy=2.5;bark(d);setTimeout(()=>bark(d),350);stats.dogPull=(stats.dogPull||0)+1;
      c.follow=0;catGo(c,(c.at+1+Math.floor(Math.random()*(CAT_AT.length-1)))%CAT_AT.length,true);
      say('🐕 小黃看到小橘，用力拉著繩子想追過去：「汪！汪！」小橘一溜煙跑掉了。抓緊繩子，等牠冷靜下來。');}}
  if(!riding&&pd>10){if(!q.toldFar){q.toldFar=true;stats.dogWalkFar=(stats.dogWalkFar||0)+1;say('🐕 小黃跟不上了（在你後面 '+Math.round(pd)+' 公尺）！停下來等牠一下。');}}else if(pd<4)q.toldFar=false;
  if(q.i===0&&(rain>.5||dark>.8)){dogWalkEnd(d);quest=null;dogWalkDay=-1;stats.dogWalkOff=(stats.dogWalkOff||0)+1;                       // nothing walked yet: no pay, he trots home by himself, ask again later
    say((rain>.5?'🌧️ 下雨了':'🌙 天黑了')+'，還沒開始走小黃就想回家了。牠自己跑回去，這次沒有酬勞；改天再帶牠。');return;}
  if(q.i<N&&(rain>.5||dark>.8)){q.reward=Math.round(q.reward*q.i/N);q.i=N;q.cut=true;d.goTo=null;q.text='帶小黃回去找'+n.o.name+'（或牠家門口）';stats.dogWalkCut=(stats.dogWalkCut||0)+1;
    say((rain>.5?'🌧️ 下雨了':'🌙 天黑了')+'，小黃想回家。散步提早結束，直接帶牠回去就好（酬勞會少一點：$'+q.reward+'）。');}
  if(q.i<N){const s=q.stops[q.i],ps=Math.hypot(pos.x-s[0],pos.z-s[1]);d.goTo=!riding&&ps<5&&pd<8?s:null;
    if(d.goTo&&Math.hypot(d.x-s[0],d.z-s[1])<1.1){if(q.sniff===0)say('🐕 小黃在'+s[2]+'聞來聞去… 等牠一下。');q.sniff+=dt;
      if(q.sniff>=3){q.i++;q.sniff=0;d.goTo=null;d.happy=2;d.think=0;bark(d);stats.dogSniff=(stats.dogSniff||0)+1;sfxCoin();
        if(q.i<N){q.text='帶小黃散步：再去'+q.stops[q.i][2]+'（'+(q.i+1)+'/'+N+'）';say('小黃聞夠了，搖搖尾巴。下一站：'+q.stops[q.i][2]+'。');}
        else{q.text='帶小黃回去找'+n.o.name+'（或牠家門口）';say('3 個地方都聞過了！小黃走得很開心。帶牠回去找'+n.o.name+'吧。');}}}
    else q.sniff=0;return;}
  if(riding)return;
  const atOwner=!n.hidden&&pd<6&&Math.hypot(d.x-n.pos.x,d.z-n.pos.z)<3.5,atHome=Math.hypot(d.x-d.home[0],d.z-d.home[1])<3;
  if(atOwner||atHome){dogWalkEnd(d);d.happy=3;bark(d);n.walkedDog=day+(clock<12?.1:.2);n.cool.walkdog=1;stats.dogWalk=(stats.dogWalk||0)+1;
    if(atOwner)finishQuest(n,q.cut?'這麼快就回來了？也好，'+(rain>.3?'淋雨會感冒':'天黑了')+'。謝謝你帶牠出去！':'小黃看起來好開心！謝謝你帶牠去散步，這是一點心意。');
    else{quest=null;cash+=q.reward;addRep(1);n.like=Math.min(5,n.like+1);sfxCoin();say('小黃回到家門口，趴下來休息了。散步完成，'+n.o.name+'留了 $'+q.reward+' 謝謝你。');}saveGame();}}
// --- hide and seek with one of the children: you cover your eyes and count to ten while the child runs off to hide; then you have 110 seconds to find them.
//     No name tag and no dot on the little map while they hide; a giggle when you are close, and a hint about the direction if it takes long ---
let seek=null;
ACT.hideSeek={type:'hideSeek',ap:[0,10],yaw:0,pose:'pickup',label:'躲起來了 🙈',owner:-2600,room:null,house:null,shared:true};
const SEEK_AT=[['公車亭後面',-21.6,3.6],['商店後面的牆角',33.4,23.8],['公園的長椅後面',20.4,18.2],['沙灘的漂流木旁邊',-9,-8.4],['販賣機旁邊',-6.3,3.6],['小吃攤旁邊',24.6,15.4]];
const seekEye=document.createElement('div');seekEye.hidden=true;seekEye.style.cssText='position:fixed;inset:0;z-index:40;background:#0b0d14;color:#fff;display:flex;align-items:center;justify-content:center;font-size:56px;font-weight:700;pointer-events:none;text-align:center';document.body.appendChild(seekEye);
function seekOk(n){return !!n.o.kid&&!quest&&!seek&&!hide&&!kidGame&&n.seekDay!==day&&dark<.5&&rain<.3&&!ride&&!onBus&&!n.hidden&&!n.lie&&!roomAt(n.pos.x,n.pos.z)&&!roomAt(pos.x,pos.z)&&n.like>-1&&n.goal&&!UMB_BUSY.includes(n.goal.id);}
function seekSpots(n){const L=SEEK_AT.map(q=>[q[0],q[1],q[2]]);for(const k in ACT){const A=ACT[k];if(A.type==='shade'&&!A.decorOff)L.push(['樹下',A.ap[0],A.ap[1]]);}
  return L.filter(q=>{const d=Math.hypot(q[1]-n.pos.x,q[2]-n.pos.z);return d>9&&d<42&&Math.hypot(q[1]-pos.x,q[2]-pos.z)>8&&!roomAt(q[1],q[2])&&!blocked(q[1],q[2]);});}
function seekStart(n,pick){const L=seekSpots(n);if(!L.length){showTalk(n,'這附近沒有地方可以躲…… 換個地方再玩好不好？');return false;}
  const sp=pick||L[Math.floor(Math.random()*L.length)];ACT.hideSeek.ap=[sp[1],sp[2]];n.seekDay=day;seek={n,sp,state:'count',end:performance.now()/1000+10,t:0,gig:0,hints:0,last:performance.now()/1000};stats.seekGames=(stats.seekGames||0)+1;closeTalk();
  seekEye.hidden=false;seekEye.textContent='🙈 1';say('🙈 你遮住眼睛開始數：1、2、3……數到 10 才可以睜開！');
  react(n,'好！你數到 10，不可以偷看喔！',.9,'wave',()=>{if(!seek||seek.n!==n)return;n.resume=n.goal;setGoal(n,'hideSeek');});return true;}
function seekEnd(){const n=seek.n;seek=null;seekEye.hidden=true;if(quest&&quest.type==='seek')quest=null;if(n.goal&&n.goal.id==='hideSeek')endGoal(n,true);}
function seekStep(){const S=seek;if(!S)return;const n=S.n,now=performance.now()/1000,dt=Math.min(2,now-S.last);S.last=now;                 // real seconds: the count must take ten of them however slowly the game is running
  if(S.state==='count'){const left=S.end-now;if(!S.ext)seekEye.textContent='🙈 '+Math.min(10,Math.max(1,Math.ceil(10-left)));
    if(left>0)return;if(!S.ext&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<8){S.ext=true;S.end=now+6;seekEye.textContent='🙈 還沒躲好…';stats.seekExt=(stats.seekExt||0)+1;return;}   // still right beside you (held up at the kerb, say): count a little longer
    S.state='seek';seekEye.hidden=true;quest={type:'seek',from:n,reward:0,text:'捉迷藏：找出'+n.o.name+'躲在哪裡'};say('數完了！'+n.o.name+'躲好了。到處找找看，靠近的時候會聽到偷笑的聲音。');return;}
  if(!quest||quest.type!=='seek'||!n.goal||n.goal.id!=='hideSeek'||n.hidden||n.lie){const gone=!n.goal||n.goal.id!=='hideSeek';seekEnd();if(gone)say(n.o.name+'不玩了，跑去做別的事了。');return;}
  if(rain>.5||dark>.8){const why=rain>.5?'下雨了':'天黑了';seekEnd();react(n,why+'，不玩了啦！我在這裡！',2.2,'wave');say('🙈 '+why+'，捉迷藏結束。'+n.o.name+'自己跑出來了。');return;}
  S.t+=dt;S.gig-=dt;const dx=n.pos.x-pos.x,dz=n.pos.z-pos.z,d=Math.hypot(dx,dz);
  if(d<2.3&&!ride&&!onBus){const secs=Math.round(S.t),onRun=n.phase==='go',where=S.sp[0];stats.seekFound=(stats.seekFound||0)+1;if(!(stats.seekBest<=secs))stats.seekBest=secs;n.like=Math.min(5,n.like+.5);n.mood=Math.min(1,n.mood+.2);sfxCoin();seekEnd();
    react(n,onRun?'啊！我還沒躲好啦！':'哇！被你找到了！再玩一次嘛！',2.6,'startle');say(onRun?'🎉 抓到了！'+n.o.name+'還沒躲好就被你追上了（'+secs+' 秒）。':'🎉 找到了！'+n.o.name+'躲在'+where+'，你花了 '+secs+' 秒。');return;}
  if(d<9&&S.gig<=0){S.gig=6;const v=.12*Math.max(.3,1-d/9);tone(1320,.07,v,'sine');setTimeout(()=>tone(1568,.07,v,'sine'),90);setTimeout(()=>tone(1320,.09,v,'sine'),190);
    if(!S.near){S.near=true;stats.seekGiggle=(stats.seekGiggle||0)+1;say('嘻嘻…… 你聽到偷笑的聲音，很近了！');}}
  if(S.hints<2&&S.t>(S.hints?75:40)){S.hints++;const f=-Math.sin(yaw)*dx-Math.cos(yaw)*dz,r=Math.cos(yaw)*dx-Math.sin(yaw)*dz,dir=Math.abs(f)>Math.abs(r)?(f>0?'前面':'後面'):(r>0?'右邊':'左邊');S.dir=dir;
    say('💡 提示：風把笑聲吹過來，好像是從你的'+dir+'傳來的（大約 '+Math.round(d/5)*5+' 公尺）。');}
  if(S.t>110){stats.seekLost=(stats.seekLost||0)+1;n.like=Math.min(5,n.like+.2);const where=S.sp[0];seekEnd();react(n,'你找不到我！我贏了！',2.6,'wave');say('⏰ 時間到！'+n.o.name+'從'+where+'跑出來：「你找不到我！我贏了！」');}}
// --- hide and seek the other way round: the child counts to ten with covered eyes while YOU hide, then looks behind one hiding place after another for 80 seconds.
// You stay hidden as long as something solid is between you and the child (a house, a kiosk, a parked car; when you crouch, even a fence or a post will do). Running close by gives you away by the sound.
let hide=null;
ACT.seekYou={type:'seekYou',ap:[0,10],yaw:0,pose:'peek',label:'在找你 👀',owner:-2601,room:null,house:null,shared:true};
function sightClear(ax,az,bx,bz,low){const d=Math.hypot(bx-ax,bz-az),N=Math.max(1,Math.ceil(d/.3));
  for(let i=1;i<N;i++){const k=i/N,x=ax+(bx-ax)*k,z=az+(bz-az)*k;if(roomAt(x,z))return false;
    for(const c of colliders)if(x>c[0]&&x<c[1]&&z>c[2]&&z<c[3]&&(low||Math.min(c[1]-c[0],c[3]-c[2])>=.9))return false;
    for(const r of rides)if(r!==ride&&(low||r.kind!=='moto')&&Math.hypot(x-r.x,z-r.z)<1)return false;}
  return true;}
function hideOk(n){return !!n.o.kid&&!quest&&!seek&&!hide&&!kidGame&&n.hideDay!==day&&dark<.5&&rain<.3&&!ride&&!onBus&&!n.hidden&&!n.lie&&!roomAt(n.pos.x,n.pos.z)&&!roomAt(pos.x,pos.z)&&n.like>-1&&n.goal&&!UMB_BUSY.includes(n.goal.id);}
function hideSpots(S){const L=SEEK_AT.map(q=>[q[0],q[1],q[2]]);for(const k in ACT){const A=ACT[k];if(A.type==='shade'&&!A.decorOff)L.push(['樹下',A.ap[0],A.ap[1]]);}
  return L.filter(q=>Math.hypot(q[1]-S.x0,q[2]-S.z0)<45&&!roomAt(q[1],q[2]));}
function hideFoul(S){return ride||onBus?'坐車跑掉不算啦！':roomAt(pos.x,pos.z)?'躲在屋子裡不算啦！':onRoofTop||aloft?'爬那麼高不算啦！':Math.hypot(pos.x-S.x0,pos.z-S.z0)>45?'你跑太遠了啦！':'';}
function hideStart(n){const now=performance.now()/1000;n.hideDay=day;ACT.seekYou.ap=[n.pos.x,n.pos.z];ACT.seekYou.pose='peek';ACT.seekYou.label='遮著眼睛數數 🙈';ACT.seekYou.yaw=n.yaw||0;
  hide={n,state:'count',end:now+12,t:0,last:now,x0:n.pos.x,z0:n.pos.z,seen:[],lookT:0,walkT:0,heardAt:0,closeAt:0,at:null,going:false};stats.hideGames=(stats.hideGames||0)+1;closeTalk();
  quest={type:'hide',from:n,reward:0,text:'捉迷藏：快去躲！'+n.o.name+'在數 1'};say('🙈 換你躲！'+n.o.name+'遮住眼睛數到 10。躲到房子、攤子或車子後面；蹲下來（'+KEY.crouch+'）更不容易被看到。');
  react(n,'好！我數到 10，你快去躲！',.9,'wave',()=>{if(!hide||hide.n!==n||hide.going)return;hide.going=true;n.resume=n.goal;setGoal(n,'seekYou');});return true;}
function hideEnd(){const n=hide.n;hide=null;if(quest&&quest.type==='hide')quest=null;ACT.seekYou.pose='peek';if(n.goal&&n.goal.id==='seekYou')endGoal(n,true);}
function hideNext(S){const n=S.n;let L=hideSpots(S).filter(q=>!S.seen.includes(q[1]+','+q[2]));if(!L.length){S.seen=[];L=hideSpots(S);}if(!L.length)return false;
  const T=S.tgt||pos;let b=null,bs=1e9;for(const q of L){const s=Math.hypot(q[1]-n.pos.x,q[2]-n.pos.z)+.5*Math.hypot(q[1]-T.x,q[2]-T.z);if(s<bs){bs=s;b=q;}}   // the nearest place not looked at yet, with a child's hunch for where you went
  S.seen.push(b[1]+','+b[2]);S.at=b;S.lookT=0;S.walkT=0;ACT.seekYou.ap=[b[1],b[2]];ACT.seekYou.pose='idle';n.act=n.want='seekYou';begin(n);return true;}
function hideStep(){const S=hide;if(!S)return;const n=S.n,now=performance.now()/1000,dt=Math.min(2,now-S.last);S.last=now;       // real seconds, like the other way round
  if(!quest||quest.type!=='hide'||n.hidden||n.lie||(S.going&&(!n.goal||n.goal.id!=='seekYou'))){hideEnd();say(n.o.name+'不玩了，跑去做別的事了。');return;}
  if(rain>.5||dark>.8){const why=rain>.5?'下雨了':'天黑了';hideEnd();react(n,why+'，不玩了啦！你出來吧！',2.2,'wave');say('🙈 '+why+'，捉迷藏結束。');return;}
  const d=Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z);
  if(S.state==='count'){const left=S.end-now,num=Math.min(10,Math.max(1,Math.ceil(10-left*10/12)));if(!S.ext)quest.text='捉迷藏：快去躲！'+n.o.name+'在數 '+num;
    if(!S.ext&&!n.react&&num>=3&&num<10&&num-(S.said||0)>=3){S.said=num;speak(n,(num-2)+'、'+(num-1)+'、'+num+'……');}                 // counting out loud, three numbers at a time
    if(left>0)return;
    if(!S.going){S.going=true;n.react=null;n.resume=n.goal;setGoal(n,'seekYou');}
    if(!S.ext&&(n.act!=='seekYou'||n.phase!=='at')){S.ext=true;S.end=now+5;return;}                    // still getting down from the swing, say: give them a moment
    S.state='seek';S.t=0;ACT.seekYou.label='在找你 👀';quest.text='捉迷藏：別被'+n.o.name+'找到（還要躲 80 秒）';react(n,'10！躲好了沒？我來找你了！',1.2,'wave');
    say('👀 '+n.o.name+'數完了，開始找你。有東西擋在中間、或是在背後，就看不到你；蹲著更安全，跑步的聲音會被聽到。');return;}
  S.t+=dt;const foul=hideFoul(S);
  if(foul){stats.hideFoul=(stats.hideFoul||0)+1;hideEnd();react(n,foul,2.4,'glare');say('🙈 '+n.o.name+'：「'+foul+'」這一場不算。');return;}
  const low=crouch,sp=Math.hypot(vel.x,vel.z),front=d<.01||((pos.x-n.pos.x)*Math.sin(n.yaw)+(pos.z-n.pos.z)*Math.cos(n.yaw))/d>.17;   // the child only sees what is in front (80 degrees to each side)
  if(d<1.6||(front&&d<(low?5:10)&&sightClear(n.pos.x,n.pos.z,pos.x,pos.z,low))){const secs=Math.round(S.t);stats.hideFound=(stats.hideFound||0)+1;n.like=Math.min(5,n.like+.3);n.mood=Math.min(1,n.mood+.2);sfxCoin();hideEnd();
    react(n,secs<4?'你根本沒躲嘛！找到了！':'找到你了！哈哈！',2.6,'wave');say(secs<4?'👀 '+n.o.name+'一睜開眼睛就看到你了。下次要躲到東西後面喔。':'👀 被'+n.o.name+'找到了！你躲了 '+secs+' 秒。');return;}
  if(S.t>80){stats.hideWon=(stats.hideWon||0)+1;n.like=Math.min(5,n.like+.5);n.mood=Math.min(1,n.mood+.1);sfxCoin();hideEnd();react(n,'我找不到你…… 你贏了！出來啦！',2.8,'wave');say('🏆 80 秒到了，'+n.o.name+'找不到你，你贏了！');return;}
  quest.text='捉迷藏：別被'+n.o.name+'找到（還要躲 '+Math.max(0,Math.ceil(80-S.t))+' 秒）';
  if(sp>2.6&&!low&&d<9&&now-S.heardAt>8){S.heardAt=now;stats.hideHeard=(stats.hideHeard||0)+1;S.at=['有聲音的地方',pos.x,pos.z];S.lookT=0;S.walkT=0;ACT.seekYou.ap=[pos.x,pos.z];ACT.seekYou.pose='idle';n.act=n.want='seekYou';begin(n);
    react(n,'我聽到腳步聲了！',1.2,'startle');say('👂 糟糕，'+n.o.name+'聽到你跑步的聲音，往這邊過來了！（用走的或蹲著就沒有聲音）');return;}
  if(d<6&&now-S.closeAt>12){S.closeAt=now;stats.hideClose=(stats.hideClose||0)+1;if(!front)stats.hideBehind=(stats.hideBehind||0)+1;say('🤫 噓…… '+n.o.name+'就在旁邊（'+Math.round(d)+' 公尺），'+(front?'還沒看到你！':'背對著你，沒看到！'));}
  if(!S.at){hideNext(S);return;}
  if(n.phase==='at'&&n.act==='seekYou'){if(!S.lookT)S.yaw0=n.yaw;S.lookT+=dt;ACT.seekYou.yaw=S.yaw0+Math.min(1,S.lookT/3)*Math.PI*2;   // turns right round once, looking
    if(S.lookT>3.4){speak(n,'不在'+S.at[0]+'……');hideNext(S);}}
  else{S.walkT+=dt;if(S.walkT>60)hideNext(S);}}                                                        // cannot get there: try the next place
// --- the two children play hide and seek with each other, once a day when both are outside and free. One counts, the other runs off to hide; the seeker goes round the hiding places just as in your own game.
// You can watch, promise the hider to keep quiet, or whisper the hiding place to the seeker (which the hider will not thank you for).
let kidGame=null,kidGameDay=-1;
function kidGameOk(){if(kidGame||seek||hide||kidGameDay===day||dark>=.5||rain>=.3||clock<10||clock>=18.5)return null;
  const K=people.filter(n=>n.o.kid&&!n.hidden&&!n.lie&&!n.react&&!n.riding&&n.goal&&!UMB_BUSY.includes(n.goal.id)&&!roomAt(n.pos.x,n.pos.z)&&!(quest&&quest.from===n));
  if(K.length<2)return null;const a=K[0],b=K[1];if(Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z)>30||Math.hypot(a.pos.x-pos.x,a.pos.z-pos.z)>45)return null;return day%2?[a,b]:[b,a];}   // they take turns at being 'it', day by day
function kidGameStart(A,B,pick){const L=hideSpots({x0:A.pos.x,z0:A.pos.z}).filter(q=>{const d=Math.hypot(q[1]-B.pos.x,q[2]-B.pos.z);return d>8&&d<40;});if(!L.length)return false;
  const sp=pick||L[Math.floor(Math.random()*L.length)],now=performance.now()/1000;kidGameDay=day;ACT.hideSeek.ap=[sp[1],sp[2]];ACT.seekYou.ap=[A.pos.x,A.pos.z];ACT.seekYou.pose='peek';ACT.seekYou.label='遮著眼睛數數 🙈';ACT.seekYou.yaw=A.yaw||0;
  kidGame={n:A,a:A,b:B,tgt:B.pos,sp,state:'count',end:now+10,t:0,last:now,x0:A.pos.x,z0:A.pos.z,seen:[],lookT:0,walkT:0,at:null,told:false};stats.kidGames=(stats.kidGames||0)+1;
  A.resume=A.goal;setGoal(A,'seekYou');B.resume=B.goal;setGoal(B,'hideSeek');speak(A,'我當鬼！1、2、3……');speak(B,'不可以偷看喔！');
  if(Math.hypot(A.pos.x-pos.x,A.pos.z-pos.z)<25)say('🙈 '+A.o.name+'和'+B.o.name+'在玩捉迷藏：'+A.o.name+'當鬼，正在數數。');return true;}
function kidGameEnd(){const G=kidGame;kidGame=null;ACT.seekYou.pose='peek';for(const n of[G.a,G.b])if(n.goal&&(n.goal.id==='seekYou'||n.goal.id==='hideSeek'))endGoal(n,true);}
function kidTell(n){const G=kidGame;if(!G||G.a!==n||G.told||G.state!=='seek')return;G.told=true;G.at=[G.sp[0],G.sp[1],G.sp[2]];G.lookT=0;G.walkT=0;ACT.seekYou.ap=[G.sp[1],G.sp[2]];ACT.seekYou.pose='idle';n.act=n.want='seekYou';begin(n);
  n.like=Math.min(5,n.like+.2);G.b.like=Math.max(-5,G.b.like-.3);stats.kidTold=(stats.kidTold||0)+1;closeTalk();react(n,'真的嗎？謝謝！',1.2,'wave');say('🤫 你偷偷告訴'+n.o.name+'：'+G.b.o.name+'躲在'+G.sp[0]+'。（'+G.b.o.name+'知道了會不高興。）');}
function kidGameStep(){if(!kidGame){const K=kidGameOk();if(K)kidGameStart(K[0],K[1]);return;}
  const G=kidGame,A=G.a,B=G.b,now=performance.now()/1000,dt=Math.min(2,now-G.last),near=Math.hypot(A.pos.x-pos.x,A.pos.z-pos.z)<25;G.last=now;
  if(A.hidden||A.lie||B.hidden||B.lie||!A.goal||A.goal.id!=='seekYou'||!B.goal||B.goal.id!=='hideSeek'){kidGameEnd();return;}
  if(rain>.5||dark>.8){kidGameEnd();react(A,(rain>.5?'下雨了':'天黑了')+'，不玩了！出來吧！',2.2,'wave');return;}
  if(G.state==='count'){if(now<G.end)return;if(!G.ext&&(A.act!=='seekYou'||A.phase!=='at')){G.ext=true;G.end=now+5;return;}
    if(!G.ext2&&Math.hypot(A.pos.x-B.pos.x,A.pos.z-B.pos.z)<8){G.ext2=true;G.end=now+6;return;}                          // the hider has hardly got away yet: count a little longer
    G.state='seek';ACT.seekYou.label='在找'+B.o.name+' 👀';react(A,'10！我來找你了！',1.2,'wave');return;}
  G.t+=dt;const d=Math.hypot(A.pos.x-B.pos.x,A.pos.z-B.pos.z),front=d<.01||((B.pos.x-A.pos.x)*Math.sin(A.yaw)+(B.pos.z-A.pos.z)*Math.cos(A.yaw))/d>.17;
  if(d<1.8||(front&&d<7&&sightClear(A.pos.x,A.pos.z,B.pos.x,B.pos.z,B.phase==='at'))){const secs=Math.round(G.t),told=G.told;stats.kidFound=(stats.kidFound||0)+1;kidGameEnd();
    react(A,'找到你了！',2.4,'wave');react(B,told?'不公平！一定有人偷偷說！':B.phase==='go'?'啊！我還沒躲好啦！':'哇！被找到了！',2.4,told?'glare':'startle');if(near)say('👀 '+A.o.name+'找到'+B.o.name+'了（'+secs+' 秒）'+(told?'——是你偷偷說的。':'。'));return;}
  if(G.t>75){stats.kidHid=(stats.kidHid||0)+1;const where=G.sp[0];kidGameEnd();react(B,'你找不到我！我贏了！',2.6,'wave');react(A,'好啦，你贏了。',2.2,null);if(near)say('⏰ '+A.o.name+'找不到，'+B.o.name+'從'+where+'跑出來：「我贏了！」');return;}
  if(!G.at){hideNext(G);return;}
  if(A.phase==='at'&&A.act==='seekYou'){if(!G.lookT)G.yaw0=A.yaw;G.lookT+=dt;ACT.seekYou.yaw=G.yaw0+Math.min(1,G.lookT/3)*Math.PI*2;if(G.lookT>3.4){speak(A,'不在'+G.at[0]+'……');hideNext(G);}}
  else{G.walkT+=dt;if(G.walkT>60)hideNext(G);}}
// --- watering a neighbour's plants: stand beside each pot for a moment ---
function waterQuest(){const q=quest;if(!q||q.type!=='water')return;const now=performance.now()/1000,dt=Math.min(.6,now-(q.last||now));q.last=now;
  const A=q.plants[q.done],near=!ride&&Math.hypot(pos.x-A.ap[0],pos.z-A.ap[1])<1.5;
  if(!near){q.t=0;return;}
  if(q.t===0){say('你拿起澆水壺幫盆栽澆水… 站著不要走開。');noise(.5,1800,.5,.08);}
  q.t+=dt;if(q.t<2.5)return;
  q.t=0;q.done++;sfxCoin();
  if(q.done<q.plants.length){q.text='還有 '+(q.plants.length-q.done)+' 盆要澆（在同一間房子裡）';say('這一盆澆好了！植物喝了水才會長大。還有 '+(q.plants.length-q.done)+' 盆。');return;}
  const n=q.from;quest=null;cash+=q.reward;addRep(2);n.like=Math.min(5,n.like+2);n.mood=Math.min(1,n.mood+.15);n.need.care=Math.min(1,n.need.care+.5);
  say('盆栽都澆好了！任務完成，'+n.o.name+'把 $'+q.reward+' 放在桌上給你。');}
// --- each good friend has a little trouble of their own: ask「你最近有什麼煩惱嗎？」once they like you a lot, and help them out (once each) ---
// --- second chapters: a day after you helped them, four of your friends have something more (it follows on from the first) ---
const PSTORIES2={
  '老陳':{name:'老歌的唱片',reward:90,intro:'收音機修好以後，我好想再聽一首年輕時的老歌……聽說星期天早上的二手市集有舊唱片。你可以幫我去找找看嗎？',
    steps:()=>[{at:[27,15],r:3,col:0x222222,big:1,when:()=>fleaOn(),wait:'老歌的唱片 1/1：二手市集只有星期天早上 8 點到 12 點才開，到時候再去',text:'老歌的唱片 1/1：去公園旁邊的二手市集找舊唱片（星期天早上）',done:'阿珠：「這張？很老了喔，就算你便宜一點。」唱片封面上寫著〈夕陽之歌〉。'}],
    ask:'我找到〈夕陽之歌〉的唱片了',thanks:'就是這首！……我年輕的時候，就是聽著這首歌在海邊散步的。謝謝你，真的。'},
  '秀蘭':{name:'送風鈴',reward:70,intro:'貝殼風鈴做好了！我多做了一個，想送給住在第二條馬路的雅婷。你可以幫我送過去嗎？',
    steps:()=>{const H=houses.find(h=>people.some(n=>n.o.name==='雅婷'&&houses[n.home]===h))||houses[0],f=H.front;return[{at:[f.x+f.dx*.9,f.z+f.dz*.9],col:0xffd9e6,big:1.2,carry:'box',text:'送風鈴 1/1：把秀蘭的貝殼風鈴送到 '+H.no+' 號（雅婷家）門口',done:'你把風鈴掛在雅婷家門口，風一吹，叮叮噹噹。'}];},
    ask:'風鈴送到雅婷家了',thanks:'雅婷剛剛打電話來說好喜歡！謝謝你幫我跑一趟。'},
  '阿傑':{name:'找隊友',reward:60,intro:'我想組一隊打籃球，聽說阿豪也很會打。你可以幫我去他家問問看嗎？',
    steps:()=>{const H=houses.find(h=>people.some(n=>n.o.name==='阿豪'&&houses[n.home]===h))||houses[0],f=H.front;return[{at:[f.x+f.dx*.9,f.z+f.dz*.9],col:0xe0692a,big:1.2,text:'找隊友 1/1：去 '+H.no+' 號（阿豪家）問他要不要一起打球',done:'阿豪家門上貼著紙條：「打籃球？好啊！週末公園見。——阿豪」'}];},
    ask:'阿豪說他要一起打球',thanks:'太好了！這下我們有兩個人了，再找幾個就能比賽！'},
  '小美':{name:'加班的晚餐',reward:60,intro:'又要加班了……晚餐來不及吃。你可以幫我去便利亭買一個微波便當嗎？',
    steps:()=>[{at:[61,14.5],r:3,col:0xf2c14e,big:1,text:'加班的晚餐 1/1：去第二條馬路口的夕陽便利亭買微波便當',done:'小林把便當微波好：「趁熱吃喔！」'}],
    ask:'妳的便當買來了',thanks:'哇，還熱熱的！有你這個朋友真好。'},
  '大衛':{name:'第一次釣魚',reward:70,intro:'我照你說的去碼頭了，可是忘記買魚餌……你可以幫我去夕陽商店拿一包魚餌，再拿到碼頭盡頭給我放在桶子裡嗎？',
    steps:()=>{const SH=houses.find(h=>h.lot.tpl==='shop'),f=SH&&SH.front||{x:34.5,z:12,dx:0,dz:-1};return[
      {at:[f.x+f.dx*.9,f.z+f.dz*.9],r:2.4,col:0x8a6a3a,big:1,text:'第一次釣魚 1/2：去夕陽商店門口拿一包魚餌',done:'小芳把一包魚餌塞給你：「大衛要開始釣魚啦？幫我跟對方說加油！」'},
      {at:[20.2,-22.6],r:2.4,col:0x7fc4e8,big:1.2,carry:'bag',text:'第一次釣魚 2/2：把魚餌放進碼頭盡頭的小水桶',done:'你把魚餌放進水桶旁邊。水面下一群小魚游過去，好像在等著。'}];},
    ask:'魚餌已經放在碼頭的水桶旁邊了',thanks:'太棒了！我剛剛釣到人生第一條魚，雖然很小，我還是把牠放回去了。謝謝你！'},
  '莉莉':{name:'補草帽',reward:65,intro:'草帽找回來了，可是帽緣被風扯破一點點……秀蘭的手很巧，你可以幫我把帽子拿去給她補嗎？',
    steps:()=>{const H=houses.find(h=>people.some(n=>n.o.name==='秀蘭'&&houses[n.home]===h))||houses[0],f=H.front;return[{at:[f.x+f.dx*.9,f.z+f.dz*.9],col:0xe8d38a,big:1.2,carry:'bag',text:'補草帽 1/1：把莉莉的草帽拿到 '+H.no+' 號（秀蘭家）門口',done:'秀蘭接過帽子：「這個簡單，我順便幫她縫一條小緞帶。」'}];},
    ask:'秀蘭幫妳把帽子補好了',thanks:'還多了一條緞帶！比原本的還漂亮，我好喜歡。謝謝你們兩個！'},
  '淑芬':{name:'照著食譜做蛋糕',reward:60,intro:'還書的時候老闆說那道蛋糕很好做，我想試試看！可是家裡沒有雞蛋了，你可以幫我去便利亭買一盒嗎？',
    steps:()=>[{at:[61,14.5],r:3,col:0xf4e2c0,big:1,text:'照著食譜做蛋糕 1/1：去第二條馬路口的夕陽便利亭買一盒雞蛋',done:'小林：「雞蛋要小心拿，不要打破喔！」'}],
    ask:'雞蛋買來了，一顆都沒破',thanks:'謝謝！蛋糕烤好第一塊給你。……雖然有一點點焦，可是很香對吧？'},
  '老王':{name:'夜裡的棋局',reward:65,intro:'上次你幫我問了阿國，可是我的棋盤太重了，走不動……你可以晚上幫我把棋盤拿到巡守亭給他嗎？他說晚上值班時才有空。',
    steps:()=>[{at:[BOOTH.x,BOOTH.z+1.6],r:2.2,col:0x6a4a2a,big:1,when:()=>clock>=20||clock<5,wait:'夜裡的棋局 1/1：阿國晚上 8 點以後才在巡守亭值班，到時候再拿過去',carry:'board',text:'夜裡的棋局 1/1：晚上把老王的棋盤拿到巡守亭給阿國',done:'阿國把棋盤擺好：「叫老王快來，今天晚上我不會讓他的！」'}],
    ask:'棋盤送到了，阿國在等你',thanks:'哈哈，那我現在就去！你也一起來看吧，看我怎麼贏他。'}};
const doorOf=name=>{const H=houses.find(h=>people.some(n=>n.o.name===name&&houses[n.home]===h))||houses[0],f=H.front;return{H,at:[f.x+f.dx*.9,f.z+f.dz*.9]};};
const PSTORIES3={   // chapter three: opens the day after chapter two, for good friends (like 3.5+)
  '老陳':{name:'海邊的老歌',reward:110,intro:'那張唱片我聽了好多遍……我想在夕陽下的海邊放給大家聽。可是收音機的電池沒電了。你可以幫我去便利亭買電池，傍晚再把收音機放到沙灘上嗎？',
    steps:()=>[{at:[61,14.5],r:3,col:0x333333,big:1,text:'海邊的老歌 1/2：去夕陽便利亭買兩顆電池',done:'小林：「要給老陳的收音機用啊？那台很老了，兩顆就夠。」'},
      {at:[8,-10.5],r:3,col:0xd9623f,big:1.2,when:()=>clock>=16.5&&clock<19.5,wait:'海邊的老歌 2/2：要等傍晚 4 點半到 7 點半，夕陽出來的時候，再把收音機放到沙灘上',carry:'box',text:'海邊的老歌 2/2：傍晚把老陳的收音機放到沙灘上',done:'收音機傳出〈夕陽之歌〉，海浪聲好像在跟著打拍子，路過的人都停下來聽。',fx:()=>{[523,659,784,659,587,523,440,523].forEach((f,i)=>setTimeout(()=>tone(f,.32,.07,'triangle'),i*380));   // a little old tune
        for(const n of people)if(!n.hidden&&!n.lie&&!n.riding&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<16)react(n,n.o.kid?'這首歌好好聽喔！':'這首老歌……好懷念啊。',3,'dance');}}],
    ask:'收音機在沙灘上放〈夕陽之歌〉了',thanks:'……聽到了嗎？跟以前一模一樣。謝謝你讓這首歌又回到海邊。'},
  '阿傑':{name:'第一場比賽',reward:90,intro:'我們湊到四個人了！想在公園辦一場小小的籃球比賽。你可以幫我把海報貼在便利亭，再去球場把球框的網子綁好嗎？',
    steps:()=>{const h={x:19.2,z:22.3};return[{at:[KIOSK.x-1.6,KIOSK.z-2],r:2.4,col:0xe0692a,big:1,carry:'papers',text:'第一場比賽 1/2：把比賽海報貼在夕陽便利亭旁邊',done:'海報貼好了：「週末下午，公園籃球賽，歡迎來加油！」小林說他也要去看。'},
      {at:[h.x,h.z],r:2.6,col:0xffffff,big:1.2,text:'第一場比賽 2/2：去公園球場，把球框的網子綁好',done:'你把鬆掉的網子一格一格綁回去。現在投進去會「唰」一聲了！'}];},
    ask:'海報貼好了，網子也綁好了',thanks:'太帥了！比賽那天你一定要來，我投進第一球就指著你！'},
  '小美':{name:'升職的點心',reward:80,intro:'跟你說，我升職了！想謝謝一直幫我的小芳。你可以幫我去公園小吃攤拿訂好的點心，再送到夕陽商店給她嗎？',
    steps:()=>{const SH=houses.find(h=>h.lot.tpl==='shop'),f=SH&&SH.front||{x:34.5,z:12,dx:0,dz:-1};return[{at:[23.5,14.6],r:2.6,col:0xf2c14e,big:1,text:'升職的點心 1/2：去公園的小吃攤拿小美訂好的點心',done:'老闆遞給你一盒還溫溫的點心：「小美訂的，上面那顆是送她的！」'},
      {at:[f.x+f.dx*.9,f.z+f.dz*.9],r:2.4,col:0xffd9e6,big:1.2,carry:'bag',text:'升職的點心 2/2：把點心送到夕陽商店給小芳',done:'小芳打開盒子：「哇！小美升職了？幫我跟她說恭喜！」'}];},
    ask:'點心送到了，小芳說恭喜妳',thanks:'嘿嘿，謝謝你！以後我比較早下班了，可以常常在街上遇到你。'},
  '大衛':{name:'清晨的位子',reward:85,intro:'碼頭的阿伯們說清晨的魚最多，邀我明天參加釣魚比賽！可是好位子一下就被占走……你可以清晨 5 點到 8 點之間，先去碼頭盡頭幫我占位子嗎？',
    steps:()=>[{at:[20.2,-22.6],r:2.4,col:0x7fc4e8,big:1.2,when:()=>clock>=5&&clock<8,wait:'清晨的位子 1/1：要清晨 5 點到 8 點才能占位子，先去睡一覺（可以用床頭櫃的鬧鐘）',text:'清晨的位子 1/1：清晨到碼頭盡頭幫大衛占位子',done:'你把大衛的小板凳放在碼頭盡頭。海面上一片霧，遠遠的燈塔還亮著。'}],
    ask:'碼頭最好的位子幫你占到了',thanks:'真的嗎！那我今天一定要釣到一條大的，釣到了第一個拿給你看！'},
  '淑芬':{name:'分蛋糕',reward:75,intro:'這次的蛋糕烤成功了，一點都沒焦！我想分給老陳和老王，他們以前常常幫我。你可以幫我各送一塊過去嗎？',
    steps:()=>{const a=doorOf('老陳'),b=doorOf('老王');return[{at:a.at,col:0xf4e2c0,big:1,carry:'cake',text:'分蛋糕 1/2：把一塊蛋糕送到 '+a.H.no+' 號（老陳家）門口',done:'老陳咬了一口：「嗯！比外面買的還好吃，幫我謝謝淑芬。」'},
      {at:b.at,col:0xf4e2c0,big:1,carry:'cake',text:'分蛋糕 2/2：把另一塊蛋糕送到 '+b.H.no+' 號（老王家）門口',done:'老王：「蛋糕？那我下棋的時候配著吃，一定贏！」'}];},
    ask:'蛋糕都送到了，他們都說好吃',thanks:'太好了！下次我想學做麵包，到時候第一個給你吃。',thanksBad:'聽說蛋糕有點歪掉了？哈哈，沒關係，味道一樣好！下次走路小心一點喔。'},
  '秀蘭':{name:'市集的風鈴攤',reward:95,intro:'雅婷說好多人想要貝殼風鈴，叫我去二手市集擺攤！可是我的貝殼不夠了。你可以幫我去沙灘找漂亮的貝殼，星期天早上再幫我把攤子擺好嗎？',
    steps:()=>[{at:[-5,-10.5],r:3,col:0xffd9e6,big:1,text:'市集的風鈴攤 1/2：去沙灘幫秀蘭找漂亮的貝殼',done:'你在沙子裡找到幾個粉紅色、亮亮的小貝殼，放進口袋裡。'},
      {at:[27,15],r:3,col:0xe8c66a,big:1.2,when:()=>fleaOn(),wait:'市集的風鈴攤 2/2：二手市集只有星期天早上 8 點到 12 點才開，到時候再去幫秀蘭擺攤',carry:'box',text:'市集的風鈴攤 2/2：星期天早上去二手市集，幫秀蘭把風鈴攤擺好',done:'風鈴一掛上去就叮叮噹噹響，馬上有人停下來問：「這個怎麼賣？」',
        fx:()=>{[1568,1760,2093,1760].forEach((f,i)=>setTimeout(()=>tone(f,.4,.05,'sine'),i*260));}}],
    ask:'風鈴攤擺好了，大家都在看',thanks:'一個早上就賣掉一半！下次做新的，第一個送你。'},
  '莉莉':{name:'夕陽下的照片',reward:80,intro:'帽子補好以後，我好想戴著它拍一張照片。聽說傍晚碼頭盡頭的夕陽最漂亮……你可以幫我去那裡拍一張嗎？',
    steps:()=>[{at:[20.2,-22.6],r:2.6,col:0xff9a5a,big:1.2,when:()=>clock>=16.5&&clock<19.5,wait:'夕陽下的照片 1/1：要等傍晚 4 點半到 7 點半，夕陽出來的時候，再去碼頭盡頭拍',text:'夕陽下的照片 1/1：傍晚去碼頭盡頭，幫莉莉拍一張戴草帽的照片',done:'喀嚓！照片裡莉莉的草帽被夕陽照成金黃色，後面是燈塔和大海。',
      fx:()=>{tone(1800,.04,.08,'square');setTimeout(()=>tone(1200,.05,.06,'square'),60);}}],
    ask:'照片拍好了，妳看',thanks:'哇……這是我拍過最好看的照片！我要把它貼在房間裡。'},
  '老王':{name:'公園的棋桌',reward:85,intro:'跟阿國下了幾盤以後，我想教小朋友下棋。你可以幫我去家裡拿棋盤，白天擺到公園的長椅旁邊嗎？小朋友放學會經過那裡。',
    steps:()=>{const a=doorOf('老王');return[{at:a.at,col:0x6a4a2a,big:1,text:'公園的棋桌 1/2：去 '+a.H.no+' 號（老王家）門口拿棋盤',done:'老王的棋盤好重，上面的格子已經磨得有點淡了。'},
      {at:[19.5,15.2],r:2.6,col:0x6a4a2a,big:1.2,when:()=>clock>=9&&clock<18,wait:'公園的棋桌 2/2：小朋友白天才會在公園，早上 9 點到晚上 6 點之間再把棋盤擺過去',carry:'board',text:'公園的棋桌 2/2：白天把棋盤擺到公園的長椅旁邊',done:'你把棋盤擺好，旁邊立刻圍了幾個好奇的小朋友。',
        fx:()=>{for(const n of people)if(n.o.kid&&!n.hidden&&!n.lie&&!n.riding&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<20)react(n,'這是什麼？我也要玩！',2.6,'wave');}}];},
    ask:'棋盤擺好了，小朋友都圍過來了',thanks:'好！今天就從「馬怎麼走」開始教。你也一起來學吧！'}};
const PSTORIES={
  '老陳':{name:'老收音機',reward:70,intro:'我那台老收音機不會響了，聽說商店的小芳會修。可以幫我拿去給她看看嗎？修好再拿回來給我。',
    steps:()=>[{at:[31.9,18.7],col:0x8a5a34,big:1.2,when:()=>shopOpen(),wait:'老收音機 1/1：商店現在沒開，等小芳顧店（9 點到 20 點）再拿去',carry:'box',text:'老收音機 1/1：拿去夕陽商店的櫃台給小芳修',done:'小芳敲一敲、轉一轉：「好了！」收音機又唱起歌來。拿回去給老陳吧。'}],
    ask:'你的收音機修好了',thanks:'又聽得到我最愛的老歌了！年輕人，謝謝你。'},
  '秀蘭':{name:'風鈴的貝殼',reward:60,intro:'我想做一個貝殼風鈴掛在窗邊。可以幫我去沙灘找兩個地方的漂亮貝殼嗎？',
    steps:()=>[{at:[-9,-8.6],col:0xffd9e6,big:1,text:'風鈴的貝殼 1/2：去沙灘西邊撿粉紅色的貝殼',done:'你撿到一顆粉紅色、亮亮的貝殼。'},{at:[12,-9.6],col:0xfff2c8,big:1,text:'風鈴的貝殼 2/2：去沙灘東邊撿白色的貝殼',done:'白色貝殼也找到了！拿去給秀蘭吧。'}],
    ask:'你要的貝殼找到了',thanks:'好漂亮！風一吹會叮叮噹噹的，我會想起你。'},
  '阿傑':{name:'不見的籃球',reward:50,intro:'我昨天在公園投籃，球不知道滾到哪裡去了……可能在籃球架後面的草叢。你可以幫我找找嗎？',
    steps:()=>[{at:[19.4,24.4],col:0xe0692a,big:1.6,text:'不見的籃球 1/1：去公園籃球架後面的草叢找阿傑的球',done:'草叢裡有一顆橘色的籃球，上面寫著「阿傑」。'}],
    ask:'你的籃球在這裡',thanks:'就是它！這顆球陪我很久了。下次一起來投籃！'},
  '小美':{name:'兩杯咖啡',reward:60,intro:'我今天要加班，好想喝第二條馬路那家咖啡攤的咖啡……你可以幫我買兩杯回來嗎？一杯請你。',
    steps:()=>[{at:[58.3,33.9],r:3.4,col:0x6b4a2f,big:1,text:'兩杯咖啡 1/1：去第二條馬路的咖啡攤，買兩杯咖啡',done:'老闆裝好兩杯熱咖啡：「一杯給小美對吧？」'}],
    ask:'你的咖啡買來了',thanks:'太好了，有咖啡就有力氣！這杯是你的，乾杯！'},
  '大衛':{name:'今天的魚',reward:55,intro:'我想學釣魚，可是不知道今天魚多不多。你可以幫我去碼頭盡頭看看嗎？',
    steps:()=>[{at:[20.2,-22.6],r:2.4,col:0x7fc4e8,big:1.2,text:'今天的魚 1/1：走到碼頭盡頭看看水裡的魚',done:'你往水裡看：一群銀色的小魚游來游去，今天魚很多！回去告訴大衛。'}],
    ask:'碼頭今天魚很多喔',thanks:'真的嗎？那我明天一早就去！謝謝你幫我看。'},
  '莉莉':{name:'被吹走的帽子',reward:60,intro:'剛剛風好大，我的草帽被吹走了，好像飛到碼頭旁邊的沙灘上……可以幫我找找嗎？',
    steps:()=>[{at:[17.2,-11.4],col:0xe8d38a,big:1.4,text:'被吹走的帽子 1/1：去碼頭旁邊的沙灘找莉莉的草帽',done:'找到了！草帽卡在沙灘上的漂流木旁邊，有點沙沙的。'}],
    ask:'你的草帽找到了',thanks:'就是這頂！這是我媽媽送我的，謝謝你！'},
  '阿明':{name:'掉了的鑰匙',reward:55,intro:'糟糕，我家的鑰匙好像掉在西邊的公車站了……我現在走不開，你可以幫我找找嗎？',
    steps:()=>[{at:[-21,4.9],col:0xd8b04a,big:1,text:'掉了的鑰匙 1/1：去西邊的公車站找阿明的鑰匙',done:'長椅底下有一串亮亮的鑰匙，上面掛著小熊吊飾。'}],
    ask:'你的鑰匙在這裡',thanks:'太好了！不然我今天晚上就進不了家門了。謝啦！'},
  '佩佩':{name:'半夜的茶葉蛋',reward:45,intro:'我好想吃茶葉蛋喔……第二條馬路口的便利亭有賣。你可以幫我買一顆嗎？',
    steps:()=>[{at:[61,14.5],r:3,col:0x8a5a34,big:1,text:'半夜的茶葉蛋 1/1：去第二條馬路口的夕陽便利亭買茶葉蛋',done:'店員小林幫你裝了一顆熱熱的茶葉蛋：「小心燙喔。」'}],
    ask:'茶葉蛋買來了',thanks:'哇，還是熱的！你真是好人。'},
  '志明':{name:'卡住的足球',reward:50,intro:'我的足球踢太高，卡在公園的鞦韆架那邊了。我太矮拿不到，你可以幫我嗎？',
    steps:()=>{const A=Object.values(ACT).find(A=>A.type==='swing');const p=A?A.ap:[22,21];return[{at:[p[0],p[1]],r:2.4,col:0xf4f4f4,big:1.4,text:'卡住的足球 1/1：去公園的鞦韆架拿志明的足球',done:'你跳起來把足球拍下來了！'}];},
    ask:'你的足球拿下來了',thanks:'謝啦！下次我們一起踢球。'},
  '美玲':{name:'最愛的飲料',reward:40,intro:'我最愛喝的那款飲料不知道還有沒有在賣……你可以幫我去販賣機看看嗎？',
    steps:()=>[{at:[-6.3,4.4],r:2.4,col:0x4aa3df,big:1,text:'最愛的飲料 1/1：去大馬路上的販賣機看看',done:'販賣機最上面一排，美玲最愛的蜜桃汽水還在賣！'}],
    ask:'妳最愛的汽水還有賣喔',thanks:'太好了！我等一下就去買兩罐。'},
  '雅婷':{name:'忘記的雨傘',reward:45,intro:'我昨天把雨傘忘在巡守亭了，今天好像會下雨……你可以幫我去拿回來嗎？',
    steps:()=>[{at:[BOOTH.x,BOOTH.z+1.6],r:2.2,col:0x7a3a6a,big:1.2,text:'忘記的雨傘 1/1：去 1 號和 3 號中間的巡守亭拿雅婷的雨傘',done:'巡守亭門口的傘架上，有一把紫色的雨傘，掛著「雅婷」的名牌。'}],
    ask:'妳的雨傘在這裡',thanks:'謝謝你！這樣下雨就不怕了。'},
  '阿寬':{name:'今天的油價',reward:45,intro:'我等一下要開車去很遠的地方，想先知道加油站今天的油價。你可以幫我去看看嗎？',
    steps:()=>[{at:[PUMP.x,PUMP.z+1.6],r:2.6,col:0xd9534f,big:1.2,text:'今天的油價 1/1：去加油站看看今天的油價',done:'加油機上的小牌子寫著今天的價格，你記下來了。'}],
    ask:'我幫你看了油價',thanks:'謝謝，這樣我就知道要準備多少錢了。'},
  '小寶':{name:'紙飛機',reward:20,intro:'我的紙飛機飛到沙灘上了！我不能自己去海邊……你可以幫我撿回來嗎？我把存錢筒的零錢給你！',
    steps:()=>[{at:[5,-9.2],col:0xf4f4f4,big:1,text:'紙飛機 1/1：去沙灘撿小寶的紙飛機',done:'沙灘上有一架有點濕的紙飛機，翅膀上畫著一顆星星。'}],
    ask:'你的紙飛機找到了',thanks:'耶！我要讓它飛得更高！謝謝哥哥姊姊！'},
  '妞妞':{name:'不見的彈珠',reward:20,intro:'我最漂亮的藍色彈珠滾到籃球架下面了……那邊大人在打球我不敢過去。你可以幫我撿嗎？',
    steps:()=>[{at:[19.2,22.6],r:2.2,col:0x4aa3df,big:.8,text:'不見的彈珠 1/1：去公園籃球架下面找妞妞的藍色彈珠',done:'籃球架旁邊的草裡，有一顆藍藍亮亮的彈珠。'}],
    ask:'妳的彈珠在這裡',thanks:'是我的寶貝彈珠！謝謝你～這個零錢給你！'},
  '阿豪':{name:'漏氣的球',reward:45,intro:'我的排球漏氣了，加油站有打氣機。你可以幫我拿去打氣嗎？',
    steps:()=>[{at:[PUMP.x,PUMP.z+1.6],r:2.6,col:0xf6f1e4,big:1,text:'漏氣的球 1/1：拿阿豪的排球去加油站打氣',done:'噗噗噗——排球又鼓鼓的了。'}],
    ask:'你的球打好氣了',thanks:'太好了，週末可以去沙灘打排球了！'},
  '建宏':{name:'借的梯子',reward:50,intro:'我想修屋頂，聽說商店後面有一把梯子。你可以幫我去看看它還在不在嗎？',
    steps:()=>[{at:[ROOF.fx,ROOF.fz],r:2.2,col:0x9a9a9a,big:1.2,text:'借的梯子 1/1：去夕陽商店後面看看梯子還在不在',done:'梯子好好地靠在商店後牆上。回去告訴建宏。'}],
    ask:'梯子還在商店後面喔',thanks:'好，那我改天去借！謝謝你跑一趟。'},
  '俊傑':{name:'晨跑路線',reward:50,intro:'我想開始晨跑，可是不知道從碼頭跑到燈塔對面的沙灘要多久。你可以幫我跑一次看看嗎？',
    steps:()=>[{at:[20.2,-14],r:2.4,col:0x7bc96f,big:1,text:'晨跑路線 1/2：從碼頭入口出發',done:'好，從這裡開始！往西邊的沙灘跑。'},{at:[-22,-9.4],r:2.6,col:0x7bc96f,big:1,text:'晨跑路線 2/2：跑到西邊的沙灘',done:'到了！呼……這段路剛好可以晨跑。回去告訴俊傑。'}],
    ask:'我幫你跑過了，路線不錯',thanks:'謝謝！明天早上我就開始跑！'},
  '淑芬':{name:'借來的書',reward:45,intro:'我跟咖啡攤老闆借了一本食譜，忘記還了。你可以幫我拿去還嗎？',
    steps:()=>[{at:[58.3,33.9],r:3.4,col:0xc0392b,big:1,text:'借來的書 1/1：把淑芬的食譜拿去還給咖啡攤老闆',done:'老闆接過食譜：「謝謝，裡面那道蛋糕很好做喔！」'}],
    ask:'書已經還了',thanks:'太好了，我一直記掛著這件事。謝謝你！'},
  '怡君':{name:'海邊的日落',reward:50,intro:'我想畫一幅海邊的日落，可是不知道哪裡看最漂亮。你可以幫我去燈塔對面的碼頭盡頭看看嗎？',
    steps:()=>[{at:[20.2,-22.6],r:2.4,col:0xff8a5c,big:1.2,when:()=>clock>=17&&clock<19.5,wait:'海邊的日落 1/1：要等傍晚 5 點到 7 點半太陽下山的時候再去看',text:'海邊的日落 1/1：傍晚的時候去碼頭盡頭看日落',done:'太陽慢慢沉進海裡，天空變成橘色和紫色。回去告訴怡君。'}],
    ask:'碼頭盡頭看日落最漂亮',thanks:'我就知道！明天我就帶畫架去畫。'},
  '老王':{name:'下棋的朋友',reward:45,intro:'我想找人下棋，聽說巡守亭的阿國也會下。你可以幫我去問問看嗎？',
    steps:()=>[{at:[BOOTH.x,BOOTH.z+1.6],r:2.2,col:0x2c4a7a,big:1,text:'下棋的朋友 1/1：去巡守亭問問看阿國會不會下棋',done:'巡守亭的登記簿上寫著：「阿國：會下棋，晚上值班時歡迎來挑戰。」'}],
    ask:'阿國說他會下棋',thanks:'太好了！今天晚上我就去找他殺一盤。'}};
const STORIES=[
  {id:'bday',menu:'小芳有事想拜託你…',reward:120,who:()=>pets[0]&&pets[0].owner,name:'生日驚喜',
    intro:w=>'噓——今天是'+w.o.name+'的生日！我想給對方一個驚喜，可是我要顧店走不開。你可以幫我跑三個地方嗎？做完我給你 $120。',
    steps:w=>{const H=houses[w.home],f=H.front;return[
      {at:[23.5,14.6],col:0xf6e7d0,big:2.4,text:'生日驚喜 1/3：去公園旁邊的小吃攤拿蛋糕',done:'老闆把蛋糕交給你：「小心拿，不要晃到喔！」'},
      {at:[2.6,-10.6],col:0xffc7d9,big:1,text:'生日驚喜 2/3：去海邊的釣竿架旁邊，撿一顆漂亮的貝殼當禮物',done:'你在沙灘上找到一顆會發亮的貝殼，放進口袋。'},
      {at:[f.x+f.dx*.9,f.z+f.dz*.9],text:'生日驚喜 3/3：把蛋糕和貝殼悄悄放在 '+H.no+' 號門口',done:'你把蛋糕和貝殼放在門口。現在去找'+w.o.name+'，跟對方說話！'}];},
    ask:'生日快樂！門口有驚喜喔',thanks:'哇！蛋糕！還有貝殼！你們還記得我的生日…謝謝你，真的謝謝！',cheer:w=>'生日快樂，'+w.o.name+'！🎂',end:w=>w.o.name+'好開心。'},
  {id:'beach',menu:'小芳：海邊需要幫忙…',reward:90,who:()=>people.find(n=>n.guard),name:'淨灘日',
    intro:w=>'昨天風好大，沙灘上被吹來好多垃圾，海龜吃到會生病。'+w.o.name+'一個人撿不完。你可以去幫忙撿四個地方嗎？撿完去跟他說一聲，我請你 $90。',
    steps:w=>[[-13,-9.8,'一個塑膠袋'],[-3,-11.2,'兩個寶特瓶'],[9,-10,'一團釣魚線'],[17,-11,'一個破掉的保麗龍箱']].map((q,k)=>({at:[q[0],q[1]],col:[0xdfe9ef,0x7fc4e8,0x59d07a,0xf2f2f2][k],big:[1.8,1.6,1.2,3][k],text:'淨灘日 '+(k+1)+'/4：沿著沙灘走，撿起垃圾（小雷達橘點的位置）',done:'你撿起'+q[2]+'，放進袋子。'+(k<3?'':'沙灘乾淨了！去找'+w.o.name+'。')})),
    ask:'沙灘的垃圾我都撿好了',thanks:'太好了！沙灘乾淨，海裡的動物才安全。謝謝你這麼熱心。',cheer:()=>'謝謝你幫忙撿垃圾！',end:w=>'沙灘變乾淨了。'},
  {id:'lunch',menu:'小芳：想請你送便當…',reward:150,who:()=>people.find(n=>n.o.job),name:'愛心便當',
    intro:w=>'街上有三位鄰居今天不方便出門。小吃攤老闆做了三個熱便當要送給他們，可是沒有人手。你可以幫忙送嗎？有一家在第二條馬路那邊，比較遠，開車或騎車比較快。送完回來跟我說，我給你 $150。',
    steps:w=>{const door=no=>{const H=houses.find(h=>h.no===no),f=H.front;return[f.x+f.dx*.9,f.z+f.dz*.9];};return[
      {at:[23.5,14.6],col:0xf2b25a,big:2.6,text:'愛心便當 1/4：去公園旁邊的小吃攤拿三個便當',done:'老闆把三個熱騰騰的便當交給你：「趁熱送喔！」'},
      {at:door(7),col:0xf2b25a,big:1.6,carry:'bag',text:'愛心便當 2/4：送到 7 號門口（大馬路最西邊）',done:'你把便當放在 7 號門口，按了門鈴。屋裡有人說：「謝謝你！」'},
      {at:door(2),col:0xf2b25a,big:1.6,carry:'bag',text:'愛心便當 3/4：送到 2 號門口（大馬路南邊）',done:'2 號的便當送到了。還剩最後一個，在第二條馬路。'},
      {at:door(10),col:0xf2b25a,big:1.6,carry:'bag',text:'愛心便當 4/4：送到 10 號門口（第二條馬路上）',done:'三個便當都送完了！回夕陽商店找'+w.o.name+'。'}];},
    ask:'便當都送到了',thanks:'太謝謝你了！他們剛剛都打電話來說便當好好吃。夕陽街有你真好。',cheer:()=>'謝謝你幫忙送便當！',end:w=>'三位鄰居都吃到熱便當了。'},
  {id:'bottle',menu:'小芳：海上好像有東西…',reward:200,who:()=>people.find(n=>n.guard),name:'漂流瓶',
    intro:w=>'今天早上有客人說，碼頭外面的海上漂著一個玻璃瓶，裡面好像有紙條！我好想知道寫什麼，可是我不會開船。你可以開船去撈回來嗎？船停在碼頭旁邊。找到什麼就拿去給'+w.o.name+'看，他最懂海上的事。做完我給你 $200。',
    steps:w=>[
      {at:[34,-40],r:6,col:0x9fe0c8,big:1.4,text:'漂流瓶 1/3：開船到碼頭東北邊的海上，撈起漂流瓶（靠近發亮的地方，慢下來）',done:'你撈起瓶子，裡面的紙條寫著：「往西北邊開，有一座燈塔島，島上有一個舊木箱，是我小時候藏的。」'},
      {at:[-52.5,-47],col:0x8a5a34,big:3.2,text:'漂流瓶 2/3：照紙條說的，往西北邊開到燈塔島，把船停在島邊，上島找舊木箱',done:'找到了！木箱裡有一張發黃的照片，是好多年前的夕陽街，還有一枚舊硬幣。'},
      {at:[20.2,-22.6],r:2.4,col:0xd8a93a,big:1.2,text:'漂流瓶 3/3：把船開回碼頭，下船走到碼頭盡頭',done:'你帶著瓶子和木箱回到碼頭。去找'+w.o.name+'，給對方看。'}],
    ask:'你看我在海上找到什麼',thanks:'這…這是我小時候跟朋友一起藏的！我都忘了。照片上這個小孩就是我。謝謝你把它找回來，這枚硬幣送你當紀念。',cheer:()=>'哇，是好久以前的夕陽街！',end:w=>w.o.name+'看著老照片，眼睛紅紅的。'},
  {id:'garden',menu:'小芳：公園想種花…',reward:130,who:()=>people.slice().sort((a,b)=>b.o.calm-a.o.calm)[0],name:'公園花圃',
    intro:w=>'公園只有草，有點單調。'+w.o.name+'一直說想要有花。我這裡有三包花種子，你可以幫忙種在公園裡嗎？種子要先澆水才會發芽，所以先去加油站旁邊的水龍頭裝水。種好跟'+w.o.name+'說一聲，我給你 $130。花會一直開在那裡喔。',
    steps:w=>[{at:[27.2,14.6],col:0x7fc4e8,big:1.5,text:'公園花圃 1/4：去加油機旁邊裝一桶水',done:'你裝了滿滿一桶水。提著去公園吧。'}].concat(GARDEN.map((g,k)=>({at:[g[0],g[1]+.9],col:g[2],big:1.4,text:'公園花圃 '+(k+2)+'/4：到公園，把'+g[3]+'種子種下去（小雷達橘點的位置）',done:'你挖了小洞、放種子、澆水。'+g[3]+'馬上冒出來了！'+(k<2?'':'三塊花圃都種好了，去找'+w.o.name+'。')}))),
    ask:'公園的花我種好了',thanks:'真的嗎？我剛剛就覺得公園怎麼香香的！以後散步都看得到花了，謝謝你。',cheer:()=>'公園有花了，好漂亮！',end:w=>'公園多了三塊花圃，會一直開著。'},
  {id:'meteor',menu:'小芳：今晚有流星…',reward:180,who:()=>people.slice().sort((a,b)=>b.o.playful-a.o.playful)[0],name:'流星之夜',
    intro:w=>'新聞說今天晚上有流星！'+w.o.name+'好想看，可是街上路燈太亮看不到。燈塔島那邊最暗。你可以帶我的相機，晚上開船去島上拍一張流星的照片嗎？相機放在碼頭盡頭的箱子上。要等天黑（晚上 8 點以後）才拍得到。拍到拿給'+w.o.name+'看，我給你 $180。',
    steps:w=>[
      {at:[20.2,-22.6],r:2.4,col:0x30343c,big:1.2,text:'流星之夜 1/3：走到碼頭盡頭，拿小芳的相機',done:'你拿到相機了。開船去西北邊的燈塔島，等天黑。'},
      {at:[-52.5,-47],col:0xfff2a8,big:1.6,when:()=>dark>.75,fx:()=>meteorNow(true),wait:'流星之夜 2/3：你到燈塔島了，但是天還太亮。等到晚上 8 點以後（可以在島上坐著等，或回家睡到晚上）',text:'流星之夜 2/3：天黑以後，開船到燈塔島，上島拍流星',done:'咻——！一顆好亮的流星劃過天空，你按下快門。拍到了！'},
      {at:[20.2,-22.6],r:2.4,col:0x30343c,big:1.2,text:'流星之夜 3/3：把船開回碼頭，下船走到碼頭盡頭',done:'你回到碼頭了。去找'+w.o.name+'，給對方看照片。'}],
    ask:'你看，我拍到流星了',thanks:'哇——！真的是流星！尾巴好長！我要把這張貼在房間牆上。謝謝你半夜還跑那麼遠！',cheer:()=>'是流星耶！好亮！',end:w=>w.o.name+'抱著照片跳來跳去。'},
  {id:'bigday',menu:'小芳：阿德明天要面試…',reward:160,who:()=>people.find(n=>n.o.name==='阿德'),name:'大日子',
    intro:w=>w.o.name+'明天要去城裡面試新工作，他好緊張，昨天晚上都睡不著。我想幫他打打氣！我在店裡的衣服區幫他留了一件帥氣的西裝外套，你可以幫我拿給他嗎？再到第二條馬路的咖啡攤，買一杯熱咖啡讓他提神。兩樣都放在他家門口（13 號），然後跟他說一聲。做完我給你 $160。',
    steps:w=>{const H=houses[w.home],f=H.front;return[
      {at:[31.9,18.7],col:0x1f2a44,big:1.2,when:()=>shopOpen(),wait:'大日子 1/3：商店現在沒開（小芳早上 9 點到晚上 8 點在），等開門再進去拿外套',text:'大日子 1/3：走進夕陽商店，到牆邊的衣服區拿小芳留的西裝外套',done:'你從衣架上拿下一件用袋子包好的西裝外套，上面貼著紙條：「給'+w.o.name+'，加油！」'},
      {at:[58.3,33.9],r:3.4,col:0x6b4a2f,big:1,text:'大日子 2/3：到第二條馬路的咖啡攤，拿一杯熱咖啡（小芳已經付過錢了）',done:'咖啡攤老闆把熱咖啡裝好：「是給'+w.o.name+'的吧？幫我跟對方說加油！」'},
      {at:[f.x+f.dx*.9,f.z+f.dz*.9],col:0x1f2a44,big:1.4,text:'大日子 3/3：把外套和咖啡放在 '+H.no+' 號門口',done:'你把外套掛在門把上，咖啡放在旁邊。現在去找'+w.o.name+'，跟對方說話！'}];},
    ask:'門口有東西要給你，面試加油',thanks:'這件外套…還有咖啡？大家都在幫我加油啊。我本來好緊張，現在覺得一定可以！謝謝你，也幫我謝謝小芳。',cheer:w=>w.o.name+'，面試加油！',end:w=>w.o.name+'把外套穿起來，站得直直的。'},
  {id:'kite',menu:'小芳：屋頂上卡了一個風箏…',reward:100,who:()=>ROOF&&people.find(n=>n.o.kid&&n.home>=0),name:'屋頂上的風箏',
    intro:w=>'剛剛風好大，'+w.o.name+'在公園放的風箏被吹走了，掉在我們商店的屋頂上！'+w.o.name+'哭得好傷心。屋頂太高，小孩子不能爬。商店後面有一把梯子，你可以幫忙爬上去拿下來嗎？拿到就送去'+w.o.name+'家，我給你 $100。',
    steps:w=>{const H=houses[w.home],f=H.front;return[
      {at:[(ROOF.x0+ROOF.x1)/2,ROOF.z0+1.6],y:ROOF.y,col:0xe0503a,big:2.2,when:()=>onRoofTop&&aloft===ROOF,wait:phoneL('屋頂上的風箏 1/2：風箏在屋頂上，站在店裡面拿不到。繞到商店後面，在梯子下面按 L 爬上去'),
        text:phoneL('屋頂上的風箏 1/2：繞到夕陽商店後面，爬梯子（按 L）上屋頂，拿卡住的紅色風箏'),done:phoneL('你把風箏拿起來了！線纏在冷氣機上，你慢慢把它解開。好，現在從梯子下去（回到矮牆的缺口按 L）。')},
      {at:[f.x+f.dx*.9,f.z+f.dz*.9],col:0xe0503a,big:1.6,text:'屋頂上的風箏 2/2：把風箏送到 '+H.no+' 號門口（'+w.o.name+'家）',done:'你把風箏靠在門邊。現在去找'+w.o.name+'，跟對方說話！'}];},
    ask:'你的風箏我從屋頂拿下來了',thanks:'我的風箏！你爬到屋頂上去拿的嗎？好厲害！我下次會把線抓緊一點。謝謝你！',cheer:w=>w.o.name+'的風箏回來了！',end:w=>w.o.name+'抱著風箏笑了。'}];
// --- the park flower beds: they grow as you plant them in the 'garden' story, and then stay for good ---
const GARDEN=[[16.6,22.6,0xff6f91,'粉紅色的花'],[26.3,19.9,0xffd24a,'黃色的花'],[17.5,17.5,0xb48cff,'紫色的花']],gardenBeds=[];
{const soil=new THREE.MeshStandardMaterial({color:0x5a3d28,roughness:1}),stemM=new THREE.MeshStandardMaterial({color:0x3f8f45,roughness:.8}),stemG=new THREE.CylinderGeometry(.015,.02,.3,5),headG=new THREE.SphereGeometry(.07,7,5),d=new THREE.Object3D();
  for(const g of GARDEN){const G=new THREE.Group();G.position.set(g[0],0,g[1]);G.visible=false;const bed=new THREE.Mesh(new THREE.CylinderGeometry(.75,.8,.08,14),soil);bed.position.y=.04;bed.receiveShadow=true;G.add(bed);
    const st=new THREE.InstancedMesh(stemG,stemM,12),hd=new THREE.InstancedMesh(headG,new THREE.MeshStandardMaterial({color:g[2],roughness:.6}),12);
    for(let i=0;i<12;i++){const a=i*2.4,r=.12+.05*i,h=.8+.5*((i*7)%5)/5;d.position.set(Math.cos(a)*r,.08+.15*h,Math.sin(a)*r);d.scale.set(1,h,1);d.updateMatrix();st.setMatrixAt(i,d.matrix);d.position.y=.08+.3*h+.03;d.scale.setScalar(.8+.4*((i*3)%4)/4);d.updateMatrix();hd.setMatrixAt(i,d.matrix);}
    hd.castShadow=true;G.add(st,hd);scene.add(G);gardenBeds.push(G);}}
function gardenStep(){const q=quest,on=q&&q.type==='story'&&q.S.id==='garden';gardenBeds.forEach((G,i)=>{G.visible=!!stats.done.garden||!!on&&q.i>i+1;});}
// --- a little story in steps: go to each place in turn, then talk to the person it is all for ---
function storyQuest(){gardenStep();const q=quest;if(!q||q.type!=='story')return;
  if(q.i>=q.steps.length){q.text=q.S.name+'：去找'+q.who.o.name+'，跟對方說話'+(q.who.hidden?'（對方現在不在街上，可能去上班了，等對方回來）':'');return;}
  const s=q.steps[q.i];
  if(ride&&Math.abs(ride.v)>(s.r?4:2)||onBus||Math.hypot(pos.x-s.at[0],pos.z-s.at[1])>(s.r||2.2))return;
  if(s.when&&!s.when()){q.text=s.wait;return;}
  q.i++;sfxCoin();say(s.carry==='cake'&&(q.squash||0)>=3?'蛋糕盒打開……奶油歪到一邊了。「沒關係啦，還是很好吃！」':s.done);if(s.fx)s.fx();q.text=q.i<q.steps.length?q.steps[q.i].text:q.S.name+'：去找'+q.who.o.name+'，跟對方說話';}
// --- ten hidden stars: tucked away at the edges of the map (two of them out at sea), to reward looking around ---
const STARS=[[-36,-9.5],[31,-10],[-36.9,-4],[40.5,21],[52.5,70],[21.5,24.5],[-21,3],[8,24],[72,-52],[-50.5,-58.5],[32.2,29.6]],starGot={},starM=[];
{const geo=new THREE.OctahedronGeometry(.28),mat=new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,2.6,.6)});
  STARS.forEach((p,i)=>{const m=new THREE.Mesh(geo,mat);m.position.set(p[0],1.1,p[1]);m.scale.y=1.5;scene.add(m);starM.push(m);});}
function starStep(){const t=performance.now()/1000;let n=0;
  STARS.forEach((p,i)=>{const m=starM[i];if(starGot[i]){m.visible=false;n++;return;}
    const d=Math.hypot(pos.x-p[0],pos.z-p[1]);m.visible=d<70;if(!m.visible)return;m.rotation.y=t*1.6+i;m.position.y=1.1+Math.sin(t*2+i)*.12;
    if(d<1.7&&!onBus){starGot[i]=1;n++;m.visible=false;cash+=20;sfxCoin();tone(1320,.25,.2,'triangle');
      const all=Object.keys(starGot).length>=STARS.length;if(all&&!stats.starPrize){stats.starPrize=1;cash+=300;addRep(2);}   // the big prize only once (a star added later does not pay it twice)
      say('⭐ 你找到一顆藏起來的星星！（'+Object.keys(starGot).length+'/'+STARS.length+'，+$20）'+(all?' 全部找齊了！大獎 $300！':p[1]<-20?' 這顆要開船才拿得到。':''));}});}
// --- things for your home, from the shop ---
const decorOwn={};
// things you have not bought are hidden AND out of the way (no invisible obstacle). The plant can be carried to another free spot: click it.
function decorInit(g){if(g.userData.home)return;g.userData.home=[g.position.x,g.position.z];g.userData.rot0=g.rotation.y;g.userData.cols0=(g.userData.cols||[]).map(c=>c.slice());g.userData.pbs0=(g.userData.pbs||[]).map(c=>c.slice());}
function decorPut(g,x,z,solid,q){const h=g.userData.home,dx=x-h[0],dz=z-h[1];q=((q||0)%4+4)%4;g.position.x=x;g.position.z=z;g.rotation.y=g.userData.rot0+q*Math.PI/2;
  const turn=(x0,x1,z0,z1)=>{let a=[x0-h[0],z0-h[1]],b=[x1-h[0],z1-h[1]];for(let i=0;i<q;i++){a=[a[1],-a[0]];b=[b[1],-b[0]];}   // a quarter turn about the thing's own spot
    return[Math.min(a[0],b[0])+x,Math.max(a[0],b[0])+x,Math.min(a[1],b[1])+z,Math.max(a[1],b[1])+z];};
  (g.userData.cols||[]).forEach((c,i)=>{const o=g.userData.cols0[i];if(solid){const r=turn(o[0],o[1],o[2],o[3]);c[0]=r[0];c[1]=r[1];c[2]=r[2];c[3]=r[3];}else c[0]=c[1]=c[2]=c[3]=1e9;});
  (g.userData.pbs||[]).forEach((c,i)=>{const o=g.userData.pbs0[i];if(solid){const r=turn(o[0],o[1],o[4],o[5]);c[0]=r[0];c[1]=r[1];c[4]=r[2];c[5]=r[3];}else c[0]=c[1]=c[4]=c[5]=1e9;});
  const tp=(px,pz)=>{let a=[px-h[0],pz-h[1]];for(let i=0;i<q;i++)a=[a[1],-a[0]];return[a[0]+x,a[1]+z];};   // and the seat on it
  for(const k of g.userData.acts||[]){const A=ACT[k];A.decorOff=!solid;A.ap=tp(A.ap0[0],A.ap0[1]);if(A.an0){const b=tp(A.an0[0],A.an0[2]);A.an=[b[0],A.an0[1],b[1]];}if(A.yaw0!=null)A.yaw=A.yaw0+q*Math.PI/2;}}
function plantSpots(){const g=decorG.plant,h=g.userData.home,R0=roomAt(h[0],h[1]),out=[h];if(!R0)return out;
  for(let x=R0.x0+.45;x<=R0.x1-.44;x+=.55)for(let z=R0.z0+.45;z<=R0.z1-.44;z+=.55){
    if(Math.hypot(x-h[0],z-h[1])<.6||colliders.some(c=>x>c[0]-.36&&x<c[1]+.36&&z>c[2]-.36&&z<c[3]+.36))continue;
    if(doors.some(d=>{const c=d.shut;return x>c[0]-1&&x<c[1]+1&&z>c[2]-1&&z<c[3]+1;}))continue;
    if(Object.values(ACT).some(A=>A.ap&&!A.decorOff&&Math.hypot(A.ap[0]-x,A.ap[1]-z)<.6))continue;
    out.push([x,z]);}
  return out;}
function showDecor(){for(const k in decorG){const g=decorG[k],on=!!decorOwn[k];decorInit(g);g.visible=on;let at=g.userData.home;
    if(decorAt[k])at=decorAt[k];else if(k==='plant'&&on){decorPut(g,at[0],at[1],false);const L=plantSpots();at=L[(decorOwn[k]-1)%L.length]||at;}
    if(decorHeld===k){g.visible=false;decorPut(g,at[0],at[1],false);if(g.userData.hit)g.userData.hit.layers.set(1);continue;}
    decorPut(g,at[0],at[1],on,decorAt[k]&&decorAt[k][2]);if(g.userData.hit)g.userData.hit.layers.set(on?0:1);}}
// pick up a plant, the fish tank or the floor lamp (click it), carry it, and press E to put it down anywhere free in your home
const MOVABLE={plant:'盆栽',tank:'金魚缸',lamp:'立燈',chair:'單人沙發'},decorAt={};let decorHeld=null;
function liftDecor(k){const g=decorG[k];if(!decorOwn[k]||decorHeld)return;if(held){say('你手上已經拿著東西了，先放下（E）。');return;}
  const sat=(g.userData.acts||[]).find(a=>seat&&seat.k===a||people.some(n=>n.want===a&&!n.hidden&&(n.phase==='at'||Math.hypot(n.pos.x-ACT[a].ap[0],n.pos.z-ACT[a].ap[1])<1.3)));
  if(sat){say(seat&&seat.k===sat?'你正坐在上面呢，先站起來。':'有人正坐在'+MOVABLE[k]+'上，等對方起來再搬。');return;}
  if(Math.hypot(pos.x-g.position.x,pos.z-g.position.z)>3){say('走近一點才搬得動'+MOVABLE[k]+'。');return;}
  decorHeld=k;g.visible=false;decorPut(g,g.userData.home[0],g.userData.home[1],false);if(g.userData.hit)g.userData.hit.layers.set(1);sfxBump();
  for(const a of g.userData.acts||[])for(const m of people)if(m.want===a&&m.goal&&!m.hidden){m.resume=null;setGoal(m,m.goal.id);}   // anyone on their way to sit in it picks another spot
  say('你把'+MOVABLE[k]+'抱起來了。走到家裡想放的地方，按 E（或「放下」）放在你前面。');}
function decorSpotOk(k,x,z,q){const g=decorG[k],R=roomAt(x,z),H=roomAt(g.userData.home[0],g.userData.home[1]);
  if(!R||!H||R.house!==H.house)return '只能放在你家裡面。';
  if(x<R.x0+.3||x>R.x1-.3||z<R.z0+.3||z>R.z1-.3)return '太靠牆了，往房間中間一點。';
  if(colliders.some(c=>x>c[0]-.3&&x<c[1]+.3&&z>c[2]-.3&&z<c[3]+.3))return '那裡已經有東西了，換個空一點的地方。';
  {const h=g.userData.home;for(const o of g.userData.cols0||[]){let a=[o[0]-h[0],o[2]-h[1]],b=[o[1]-h[0],o[3]-h[1]];for(let i=0;i<(q||0);i++){a=[a[1],-a[0]];b=[b[1],-b[0]];}   // the whole footprint, turned the way it will face
    const r=[Math.min(a[0],b[0])+x,Math.max(a[0],b[0])+x,Math.min(a[1],b[1])+z,Math.max(a[1],b[1])+z];
    if(r[0]<R.x0+.05||r[1]>R.x1-.05||r[2]<R.z0+.05||r[3]>R.z1-.05)return '轉這個方向會碰到牆，換個方向或位置。';
    if(colliders.some(c=>c[0]<1e8&&r[0]<c[1]-.02&&r[1]>c[0]+.02&&r[2]<c[3]-.02&&r[3]>c[2]+.02))return '這樣擺會碰到旁邊的家具，換個方向或位置。';}}
  if(doors.some(d=>{const c=d.shut;return x>c[0]-.9&&x<c[1]+.9&&z>c[2]-.9&&z<c[3]+.9;}))return '放在門口會擋路，換個地方。';
  for(const a of g.userData.acts||[]){const S=ACT[a],h=g.userData.home;let v=[S.ap0[0]-h[0],S.ap0[1]-h[1]];for(let i=0;i<(q||0);i++)v=[v[1],-v[0]];const sx=v[0]+x,sz=v[1]+z;   // there has to be room to sit down in it
    if(sx<R.x0+.3||sx>R.x1-.3||sz<R.z0+.3||sz>R.z1-.3||colliders.some(c=>c[0]<1e8&&sx>c[0]-.15&&sx<c[1]+.15&&sz>c[2]-.15&&sz<c[3]+.15))return '這樣前面沒有位置坐，把它轉個方向或往外拉一點。';}
  if(Object.values(ACT).some(A=>A.ap&&!A.decorOff&&A.decor!==k&&A.house===H.house.id&&Math.hypot(A.ap[0]-x,A.ap[1]-z)<.55))return '那裡是大家要站或坐的地方，換個地方。';
  return '';}
function dropDecor(){const k=decorHeld;if(!k)return;const x=pos.x+Math.sin(meYaw)*.85,z=pos.z+Math.cos(meYaw)*.85,q=(Math.round((meYaw+Math.PI)/(Math.PI/2))%4+4)%4,why=decorSpotOk(k,x,z,q);
  if(why){say('放不下：'+why);return false;}
  decorHeld=null;decorAt[k]=[+x.toFixed(2),+z.toFixed(2),q];showDecor();sfxBump();stats.decorMoved=(stats.decorMoved||0)+1;say('你把'+MOVABLE[k]+'放好了。'+(stats.decorMoved===1?'不喜歡的話，再點它一下就能搬走。':''));return true;}
for(const k in MOVABLE){const g=decorG[k];if(!g)continue;const hit=new THREE.Mesh(new THREE.BoxGeometry(k==='tank'?1:k==='chair'?.85:.6,k==='chair'?1:1.3,k==='tank'?.5:k==='chair'?1:.6),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=.65;
  hit.userData={tip:'點一下：把'+MOVABLE[k]+'抱起來，搬到家裡別的地方',act:()=>liftDecor(k)};g.add(hit);g.userData.hit=hit;interact.push(hit);}
showDecor();
// --- a home of your own: number 14 is for sale ---
let homeOwned=false;
// renting it first: $60 a week. The rent comes as a bill in its letterbox; leave two weeks unpaid and the landlord takes the key back
let homeRented=false,rentDay=0;const RENT=60;
function homeMenu(H,line){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🏠 '+H.no+' 號'+(homeRented?'（你租的）':'（出售中）');const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  p.textContent=line||(homeRented?'房東說：「錢存夠了嗎？$500 這間就整個賣給你，以後不用再繳房租。」你有 $'+cash+'。':'門上貼著牌子：「出售 $500，也可以租，一週 $60。」你有 $'+cash+'。');
  add('買下來 $500',()=>{if(cardShort(500)){homeMenu(H,'買下來要 $500，你現在有 $'+cash+'，還差 $'+(500-cash)+'。'+(homeRented?'':'錢不夠的話，可以先租。'));return;}
    const was=homeRented;cash-=500;homeOwned=true;homeRented=false;mailBox=mailBox.filter(m=>!m.rent);if(H.mailFlag)H.mailFlag.visible=mailBox.length>0;closeTalk();sfxCoin();sfxBell();saveGame();
    say(was?'恭喜！'+H.no+' 號現在整個是你的了，以後不用再繳房租。':'恭喜！你買下 '+H.no+' 號了，這裡是你的家。門可以開了；裡面有床可以睡、衣櫃可以換衣服。搭計程車也可以直接說「回家」。');});
  if(!homeRented)add('先租下來（一週 $'+RENT+'）',()=>{if(cardShort(RENT)){homeMenu(H,'租一週要先付 $'+RENT+'，你現在只有 $'+cash+'。');return;}
    cash-=RENT;homeOwned=true;homeRented=true;rentDay=day;stats.rentPaid=(stats.rentPaid||0)+RENT;closeTalk();sfxCoin();sfxBell();saveGame();
    say('你租下 '+H.no+' 號了！第一週的 $'+RENT+' 已經付了。以後每 7 天信箱會收到房租帳單，記得去信箱繳；兩張沒繳，房東就會把鑰匙收回去。存到 $500 可以直接買下來。');});
  else add('先開門就好',()=>{closeTalk();let D=null,bd=3;for(const d of doors){const e=Math.hypot(d.x-H.front.x,d.z-H.front.z);if(e<bd){bd=e;D=d;}}if(D)D.user=D.t<.5;});
  add('算了',closeTalk);}
function buyHome(H){if(Math.hypot(H.front.x-pos.x,H.front.z-pos.z)>4){say('走近一點才看得到門上的出售牌。');return;}homeMenu(H);}
// --- a lift for a neighbour: stop your car by a bus stop where someone you know is waiting, and they ask to come along (no money, but they like you for it) ---
// neighbours waiting at a bus stop right now who would accept a lift from you (nearest first)
function liftWaiters(){return people.filter(n=>{const A=ACT[n.act];return A&&A.bus&&n.phase==='at'&&!n.hidden&&!n.o.kid&&!n.guard&&!(TOWN_JOBS[n.o.name]&&n.goal.id==='work')&&n.liftDay!==day&&n.like>=0&&taxi.fare!==n;}).sort((a,b)=>Math.hypot(a.pos.x-pos.x,a.pos.z-pos.z)-Math.hypot(b.pos.x-pos.x,b.pos.z-pos.z));}
const LIFT_D=[['公園',19.5,11.3],['夕陽商店',36.5,11.3],['街的西邊',-30,7.8],['街的東邊',41,11.3]];
// a good friend stuck at a bus stop rings you while you are out driving: drive over and pick them up before the bus comes
let plT=0,plDay=-1;
function phoneLiftStep(dt,force){plT+=dt;if(!force&&plT<1)return null;plT=0;if(plDay===day||quest||!ride||ride.kind!=='car'||ride!==rides[0]||clock<7||clock>=20||talkN||!$('talk').hidden)return null;
  const c=liftWaiters().filter(n=>n.like>=2&&!n.react&&Math.hypot(n.pos.x-ride.x,n.pos.z-ride.z)>25);if(!c.length||(!force&&Math.random()>1/45))return null;
  const n=c[0],D=LIFT_D.filter(d=>Math.hypot(d[1]-n.pos.x,d[2]-n.pos.z)>16);if(!D.length)return null;const d=D[(day+n.o.name.length)%D.length];plDay=day;n.liftDay=day;
  phoneCall(n,d);return n;}
// the call itself: a ringing card with answer / decline; left ringing for 12 seconds it becomes a missed call
let plCall=null,plBack=null;   // plBack: the call you missed or declined, which you can still return for 90 seconds
function phoneCall(n,d){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const tok=plCall={n,d};stats.phoneRing=(stats.phoneRing||0)+1;
  const h=document.createElement('strong');h.textContent='📱 '+n.o.name+' 來電中……';const p=document.createElement('p');p.textContent='手機在響！是'+n.o.name+'打來的。';el.append(h,p);
  const add=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  add('📞 接聽',()=>phoneAnswer(tok,true));add('🔕 拒接',()=>phoneAnswer(tok,false));
  const ring=k=>{if(plCall!==tok||k>=4)return;sfxRing();setTimeout(()=>{if(plCall===tok)sfxRing();},800);setTimeout(()=>ring(k+1),2600);};ring(0);
  setTimeout(()=>{if(plCall!==tok)return;plCall=null;const s=$('talk').querySelector('strong');if(s&&s.textContent.includes(' 來電中'))$('talk').hidden=true;stats.phoneMissed=(stats.phoneMissed||0)+1;plBack={n,d,until:performance.now()+9e4};actKey='';say('📵 未接來電：'+n.o.name+'。（對方會自己等公車；90 秒內可以按右邊的「回撥」打回去）');},12000);}
function phoneAnswer(tok,yes){if(!tok||plCall!==tok)return null;plCall=null;closeTalk();const n=tok.n,d=tok.d;
  if(!yes){stats.phoneDecline=(stats.phoneDecline||0)+1;plBack={n,d,until:performance.now()+9e4};actKey='';say('🔕 你按了拒接。'+n.o.name+'傳訊息：「沒關係，在忙吧？我再等公車就好～」（90 秒內改變主意，可以按「回撥」）');return'no';}
  const A=ACT[n.act];if(quest||!A||!A.bus||n.hidden){say('📱 '+n.o.name+'：「啊，公車剛好來了！我先上車囉，謝謝你～」');return'gone';}
  return phoneAccept(n,d);}
function phoneBackOk(){if(plBack&&performance.now()>plBack.until)plBack=null;return!!plBack&&!!ride&&ride.kind==='car'&&!quest;}
function phoneCallback(){if(!phoneBackOk())return null;const n=plBack.n,d=plBack.d;plBack=null;actKey='';stats.phoneCallback=(stats.phoneCallback||0)+1;sfxBell();
  const A=ACT[n.act];if(!A||!A.bus||n.hidden||n.phase!=='at'){n.like=Math.min(5,n.like+.05);say('📞 你回撥給'+n.o.name+'。'+n.o.name+'：「我已經搭上公車了啦！不過謝謝你還打回來～」');return'gone';}
  say('📞 你回撥給'+n.o.name+'：「剛剛沒接到，你還在等公車嗎？我去載你！」');setTimeout(()=>{if(!quest)phoneAccept(n,d,true);},1200);return'yes';}
function phoneAccept(n,d,back){quest={type:'ride',from:n,dest:d,reward:0,lift:true,phone:true,text:'開車去公車站接'+n.o.name+'，再載對方去'+d[0]+'（公車先來的話，對方就先搭公車走了）'};stats.phoneLift=(stats.phoneLift||0)+1;
  setWaypoint(n.pos.x,n.pos.z,'在公車站等你的'+n.o.name);say('📱 '+n.o.name+'：「'+(back?'還在等！太好了，那我在公車站等你，要去':'公車等好久都不來……你在開車嗎？可以來公車站載我去')+d[0]+(back?'。':'嗎？')+'」（導航已經設好，趕在公車來之前到喔）');return'yes';}
function liftAsk(n){n.liftDay=day;const D=LIFT_D.filter(d=>Math.hypot(d[1]-n.pos.x,d[2]-n.pos.z)>16);if(!D.length)return;
  const d=D[(day+n.o.name.length)%D.length];quest={type:'ride',from:n,dest:d,reward:0,lift:true,text:'順路載'+n.o.name+'去'+d[0]+'（把車停在對方旁邊 5 公尺內，對方就會上車）'};
  react(n,n.goal&&n.goal.id==='work'?'是你啊！公車一直不來，可以順路載我去'+d[0]+'嗎？我上班快遲到了。':'是你啊！可以順路載我去'+d[0]+'嗎？',3,'wave');
  say('🚗 '+n.o.name+'想搭你的便車去'+d[0]+'。把車停近一點讓對方上車，不想載就直接開走。');stats.liftAsk=(stats.liftAsk||0)+1;}
// --- lending your umbrella: hand it to a neighbour stuck in the rain; they walk off under it and give it back the next time you meet once the rain is over ---
function umbLend(n){n.umCloth.color.setHex(0x1f6a6e);bag.umbrella=false;use.umbrella=false;showItems();bag.umbLent=n.o.name;bag.umbLentDay=day;n.umbLoan=true;n.brolly=true;n.like=Math.min(5,n.like+1);n.mood=Math.min(1,n.mood+.15);stats.umbLend=(stats.umbLend||0)+1;closeTalk();
  n.react={say:'真的可以嗎？太謝謝你了！下次見面一定還你。',t:2.8,pose:'wave',after:()=>{if(n.goal&&(n.goal.id==='shelter'||n.goal.id==='treeWait')){n.resume=null;endGoal(n,false);}}};
  say('☂️ 你把雨傘借給'+n.o.name+'了，對方可以撐著傘走了。你自己現在會淋雨！等'+(seasonIdx===3?'雪':'雨')+'停了再遇到，對方會把傘還你。');saveGame();}
function umbBack(n,asked){n.umCloth.color.set(n.umCol);bag.umbrella=true;bag.umbLent='';n.umbLoan=false;n.brolly=false;n.like=Math.min(5,n.like+.5);addRep(1);stats.umbBack=(stats.umbBack||0)+1;showItems();
  if(asked==='came'){drinks++;stats.umbCameBack=(stats.umbCameBack||0)+1;react(n,'找到你了！你的傘還你。那天多虧有你，這罐飲料請你喝。',3,'wave');say('☂️ '+n.o.name+'特地走過來把雨傘還給你（按 2 撐開），還請你喝一罐飲料。對方更喜歡你了。');saveGame();return;}
  react(n,asked?'啊，對！你的傘，還給你。那天真的謝謝你。':'等一下！你的傘還你。那天多虧有你，不然我就淋成落湯雞了。',2.8,'wave');say('☂️ '+n.o.name+'把雨傘還給你了（按 2 撐開）。對方更喜歡你了。');saveGame();}
// the borrower spots you once the rain is over and walks over with the umbrella (instead of waiting until you happen to bump into each other)
const UMB_BUSY=['work','sleep','party','trash','washline','parcel','powerCheck','stoolHunt','visit','guest','lift','hang','catch','clinic','dinner','date','umbRet','fiveCome','spillHelp','hideSeek','seekYou','kidFeed','carPeek','iceVan','iceWait','claw','kioskLot','findBear','snsVisit','ferris','ferrisPal','bump','swim','skate','patrol','booth','rinse','rinseQ','rinseQ2','atm','atmQ','drive','roofball','roofview','volley'];
function umbCome(n,d){if(d>30||onBus||seat||aloft||ferris.on||bump.on||roomAt(pos.x,pos.z)||performance.now()<(n.umbTryAt||0))return;
  if(!n.goal||n.guard||n.visitor||n.riding||n.onRoof||n.climbH>0||n.carryStool||n.sick>0||onShift(n)||UMB_BUSY.includes(n.goal.id)||(roomAt(n.pos.x,n.pos.z)&&d>14))return;
  n.umbTryAt=performance.now()+6e4;stats.umbCome=(stats.umbCome||0)+1;
  react(n,'啊，是你！等我一下，我把傘拿過去還你！',1.8,'wave',()=>{if(!n.umbLoan||rainOn||!n.goal||n.hidden||n.lie||UMB_BUSY.includes(n.goal.id))return;n.resume=n.goal;setGoal(n,'umbRet');});
  say('☂️ '+n.o.name+'看到你了，正要走過來還你雨傘。在原地等一下吧！',true);}
function umbStep(){if(!bag.umbLent)return;const n=people.find(m=>m.o.name===bag.umbLent);if(!n){bag.umbrella=true;bag.umbLent='';return;}   // whoever has it moved away: it turns up again
  if(!n.umbLoan){n.umbLoan=true;n.brolly=true;n.umCloth.color.setHex(0x1f6a6e);}                                  // after loading a saved game they are still carrying it
  const d=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);if(rainOn||ride||n.hidden||n.react||n.lie||talkN===n)return;
  if(d>3){if(!(n.goal&&n.goal.id==='umbRet'))umbCome(n,d);return;}umbBack(n,n.goal&&n.goal.id==='umbRet'?'came':false);}
// a wet-day lift: you stop your car by a bus shelter where a neighbour is waiting out the rain, and they ask you to drive them home
function shelterLiftAsk(n){n.shLift=true;const H=houses[n.home],F=H.front,d=[H.no+' 號（'+n.o.name+'家）',F.x+F.dx*5.5,F.z+F.dz*5.5];
  quest={type:'ride',from:n,dest:d,reward:0,lift:true,rain:true,tree:!!n.goal&&n.goal.id==='treeWait',text:'下雨天，順路載'+n.o.name+'回家（把車停在對方旁邊 5 公尺內，對方就會上車）'};
  react(n,'是你啊！雨這麼大，可以順路載我回家嗎？',3,'wave');
  say('🚗 '+n.o.name+'在躲雨，想搭你的便車回家（'+H.no+' 號）。把車停近一點讓對方上車，不想載就直接開走。');stats.shelterLift=(stats.shelterLift||0)+1;}
// how you drive with a neighbour in the car: too fast for a few seconds, or a bump, and they get scared (at most twice a ride); a calm ride gets a word of praise at the end
function liftDrive(q,n,car){const now=performance.now()/1000,dt=Math.min(2,now-(q.dAt||now));q.dAt=now;if(q.dmg0==null){q.dmg0=carDmg;q.smoothT=0;q.fastT=0;}
  const fast=Math.abs(car.v)>car.S.max*.82;q.fastT=fast?q.fastT+dt:Math.max(0,q.fastT-dt);const bump=carDmg>q.dmg0+.001||!!crash;q.dmg0=carDmg;
  if(!fast&&!bump&&Math.abs(car.v)>1)q.smoothT+=dt;
  if((q.scared||0)>=2||now<(q.scareAt||0))return;
  if(bump||q.fastT>2.5){q.scared=(q.scared||0)+1;q.scareAt=now+6;q.fastT=0;q.smoothT=0;stats.liftScared=(stats.liftScared||0)+1;
    if(q.scared>1){q.wantOut=true;q.text='停車讓'+n.o.name+'下車（對方被嚇到了）';}
    say('😨 '+n.o.name+'：「'+(q.scared>1?(bump?'又撞到了！':'太快了太快了！')+'拜託停車，讓我在這裡下車！':bump?'哇！撞到了啦！你小心一點！':'開慢一點啦，我有點怕……')+'」');}}
// speeding past people on foot: anyone within a few metres of your car going flat out flinches and calls out (once in a while each); grown-ups like you a little less, kids just think it is fast
let speedLog=[];
let heatWhy='';                                                                          // what the last star was for: the officer says so
let carefulN=0,carefulDay=-1;
let passSeg=null;                                                                        // where the car was at the last check: people anywhere along the stretch it covered since then count as passed, not only those right beside it now (slow frames poll rarely)
function passD(n,r){const x=n.pos.x,z=n.pos.z;if(!passSeg)return Math.hypot(x-r.x,z-r.z);const ax=passSeg[0],az=passSeg[1],dx=r.x-ax,dz=r.z-az,L=dx*dx+dz*dz;if(L<1e-4||L>1600)return Math.hypot(x-r.x,z-r.z);
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L));return Math.hypot(x-ax-dx*t,z-az-dz*t);}
function carefulPass(r){if(carefulDay===day)return;const now=performance.now()/1000;   // slowing right down past people on foot: after five such passes in a day, someone notices
  const n=people.find(n=>!n.hidden&&!n.lie&&!n.riding&&!n.o.kid&&!n.guard&&!((n.careAt||0)>now)&&!roomAt(n.pos.x,n.pos.z)&&passD(n,r)<4);if(!n)return;
  n.careAt=now+30;if(++carefulN<5){if(carefulN===3)say('🐢 你經過路人時有放慢速度，大家都看在眼裡（3/5）。');return;}carefulN=0;carefulDay=day;rep=Math.min(20,rep+1);stats.careful=(stats.careful||0)+1;n.like=Math.min(5,n.like+.3);
  if(!n.react)react(n,'謝謝你開這麼慢！走在路邊好安心，你真有禮貌。',2.8,'wave');say('🚗 你今天開車經過路人時都放慢速度，'+n.o.name+'跟你道謝。名聲 +1');}
function speedPassStep(){const r=ride;if(!r||(r.kind!=='car'&&r.kind!=='moto')){passSeg=null;walkT=0;walkLast=0;return;}try{walkDrive(r);speedPass(r);}finally{passSeg=[r.x,r.z];}}
// driving along the sidewalk of the main street (not just across it into a driveway): after a couple of seconds whoever is nearby on foot tells you off; a patrol guard who sees it adds a star
let walkT=0,walkLast=0,walkSaidAt=-99;
// which sidewalk a point is on: the two along the main street and the two along the side street (not the asphalt mouth of the junction); h = the way to the houses, ax = the way the sidewalk runs
const WALKS={n:{h:[0,-1],ax:'x'},s:{h:[0,1],ax:'x'},sw:{h:[-1,0],ax:'z'},se:{h:[1,0],ax:'z'}};
function walkSide(x,z){if(z>ST.z0-ST.walk-.3&&z<ST.z0-.25)return'n';if(z>ST.z1+.25&&z<ST.z1+ST.walk+.3)return x>JX0-.2&&x<JX1+.2?'':'s';
  if(z>=ST.z1+ST.walk+.3&&z<ST.z1+130){if(x>JX0-ST.walk-.3&&x<JX0-.25)return'sw';if(x>JX1+.25&&x<JX1+ST.walk+.3)return'se';}return'';}
// a car or motorbike coming along the sidewalk: anyone on foot in its way steps sideways out of the path, towards the houses rather than into the road (unless already nearly clear on the road side), and says so once
function walkDodgeStep(dt){const r=ride;if(!r||(r.kind!=='car'&&r.kind!=='moto')||Math.abs(r.v)<2)return;const half=r.kind==='moto'?1.3:1.9;const w=walkSide(r.x,r.z);if(!w)return;const hd=WALKS[w].h;const sg=Math.sign(r.v),fx=Math.cos(r.h)*sg,fz=-Math.sin(r.h)*sg,px=-fz,pz=fx;
  for(const n of people){if(n.hidden||n.lie||n.riding||roomAt(n.pos.x,n.pos.z))continue;const dx=n.pos.x-r.x,dz=n.pos.z-r.z,a=dx*fx+dz*fz;if(a<-2.5||a>9)continue;const lat=dx*px+dz*pz;if(Math.abs(lat)>=half){n.dodgeSide=0;n.dodgeFlip=false;n.roadWait=false;continue;}
    if(!n.dodgeSide){n.dodgeSide=Math.abs(lat)>1.2?Math.sign(lat):Math.sign(px*hd[0]+pz*hd[1])||1;const now=performance.now()/1000;
      if(!((n.dodgeAt||0)>now)){n.dodgeAt=now+10;stats.walkDodge=(stats.walkDodge||0)+1;if(!n.react)react(n,n.o.kid?(r.kind==='moto'?'哇！機車來了，快閃開！':'哇！車子來了，快閃開！'):n.guard?'喂！小心一點！':'哇！差點被撞到！',1.6,null);}}
    const k=3.4*Math.min(dt,.1)*n.dodgeSide,nx=n.pos.x+px*k,nz=n.pos.z+pz*k;
    if(roadBusy(nx,nz)){if(!n.roadWait){n.roadWait=true;stats.dodgeRoadWait=(stats.dodgeRoadWait||0)+1;if(!n.react||(n.dodgeAt||0)>performance.now()/1000)react(n,n.o.kid?'馬路上有車，我不敢過去……':'馬路上有車在開，我沒地方閃了！',1.8,null);}continue;}   // stepping off the kerb into the road with traffic coming: they would rather stay put
    if(npcSolid(nx,nz)){if(!n.dodgeFlip){n.dodgeFlip=true;n.dodgeSide=-n.dodgeSide;stats.dodgeFlip=(stats.dodgeFlip||0)+1;}continue;}   // a hedge, pot or wall that way: try the other side once, otherwise they just stand pressed against it
    n.pos.x=nx;n.pos.z=nz;}}
const roadBusy=(x,z)=>onAnyRoad(x,z)&&cars.some(c=>c.on&&Math.hypot(c.x-x,c.z-z)<8);
const npcSolid=(x,z)=>{for(const c of colliders)if(x>c[0]-.25&&x<c[1]+.25&&z>c[2]-.25&&z<c[3]+.25)return true;return false;};
function walkDrive(r){const now=performance.now()/1000,dt=walkLast?Math.min(3,now-walkLast):0;walkLast=now;
  const w=walkSide(r.x,r.z),ddx=passSeg?Math.abs(r.x-passSeg[0]):0,ddz=passSeg?Math.abs(r.z-passSeg[1]):0,along=!!w&&!!passSeg&&walkSide(passSeg[0],passSeg[1])===w&&(WALKS[w].ax==='x'?ddx>=ddz:ddz>=ddx);   // on the same sidewalk at the last check too, and moving along the street, not across it
  if(Math.abs(r.v)<2||!along){walkT=0;return;}walkT+=dt;if(walkT<2||now-walkSaidAt<30)return;walkSaidAt=now;walkT=0;
  stats.walkDrive=(stats.walkDrive||0)+1;const moto=r.kind==='moto',V=moto?'機車':'車子',VV=moto?'把機車騎上':'把車開上';if(moto)stats.walkMoto=(stats.walkMoto||0)+1;
  const near=people.filter(n=>!n.hidden&&!n.lie&&!n.riding&&(!n.react||(n.dodgeAt||0)>now)&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-r.x,n.pos.z-r.z)<12).sort((a,b)=>(b.guard?1:0)-(a.guard?1:0)||Math.hypot(a.pos.x-r.x,a.pos.z-r.z)-Math.hypot(b.pos.x-r.x,b.pos.z-r.z));
  const n=near[0];
  if(n&&n.guard){react(n,'喂！人行道是給人走的，'+V+(moto?'快騎下去！':'快開下去！'),2.6,null);rep=Math.max(-9,rep-1);heat=Math.min(3,heat+1);heatAt=performance.now();heatWhy='walk';stats.walkHeat=(stats.walkHeat||0)+1;
    say('👮 '+n.o.name+'看到你'+VV+'人行道！名聲 -1 '+'★'.repeat(heat)+(heat>=2?'（兩顆星以上，巡邏車會來追你）':''));return;}
  if(n){if(n.o.kid)react(n,'哇，'+V+'跑到人行道上來了！',2.2,null);else{n.like=Math.max(-2,n.like-.25);if(!n.guard)scared(n,'walk',moto);react(n,['這裡是人行道耶！'+V+(moto?'不能騎上來啦！':'不能開上來啦！'),'嚇我一跳！人行道是走路的地方！'][stats.walkDrive%2],2.4,null);}}
  if(stats.walkDrive===1)say('🚸 你'+VV+'人行道了！走路的人會嚇到、會不高興；被巡邏員看到還會加一顆星。'+V+'要在馬路上'+(moto?'騎':'開')+'喔。');}
function speedPass(r){if(r.kind==='car'&&Math.abs(r.v)>1&&Math.abs(r.v)<r.S.max*.35)carefulPass(r);if(Math.abs(r.v)<r.S.max*.8)return;const now=performance.now()/1000,K=r.kind==='moto'?'騎':'開';
  for(const n of people){if(n.hidden||n.lie||n.riding||n.react||(n.passAt||0)>now||roomAt(n.pos.x,n.pos.z)||passD(n,r)>4)continue;
    n.passAt=now+20;stats.speedScare=(stats.speedScare||0)+1;if(n.iceT>0&&!n.guard){npcIceDrop(n,r.kind==='moto');continue;}
    if(n.o.kid)react(n,['哇！好快喔！',r.kind==='moto'?'咻——！那台機車好快！':'咻——！那台車好快！'][Math.floor(now)%2],2,'wave');
    else if(!rainOn&&now-hornAt<3){stats.hornWarned=(stats.hornWarned||0)+1;react(n,'聽到喇叭了，我站旁邊等你過。',2,null);}   // you honked just before: they heard you coming and stepped aside, not scared (rain still splashes)
    else{const splash=rainOn;n.like=Math.max(-2,n.like-(splash?.35:.2));if(!n.guard)scared(n,splash?'splash':'speed',r.kind==='moto');if(splash)stats.splashed=(stats.splashed||0)+1;speedLog=speedLog.filter(t=>t>now-60);speedLog.push(now);if(speedLog.length>=3){speedLog=[];rep=Math.max(-9,rep-1);heat=Math.min(3,heat+1);heatAt=performance.now();stats.speedHeat=(stats.speedHeat||0)+1;heatWhy='speed';const caller=n.o.name;setTimeout(()=>say('📞 好幾個路人被你'+(K==='騎'?'騎快車':'的快車')+'嚇到，'+caller+'打電話報警了！名聲 -1 '+'★'.repeat(heat)+(heat>=2?'（兩顆星以上，巡邏車會來追你）':'（再這樣'+K+'，巡邏車就會來）')),1200);}react(n,splash?['哇！水都濺到我身上了！','我的衣服全濕了啦！下雨天'+K+'慢一點！'][Math.floor(now)%2]:n.guard?'喂！這裡有人在走路，'+K+'慢一點！':['哇！'+K+'那麼快幹嘛！','嚇死我了！'+K+'慢一點啦！','小心一點！差點撞到人了！'][Math.floor(now)%3],2.4,null);}
    if(!(stats.speedScare>1))say('你'+K+'太快經過路人身邊，對方被嚇了一跳。'+K+'快車會讓鄰居不太高興喔。');return;}}
// people your driving frightened remember it until the next day: meet them on foot and they bring it up (once); say sorry in the talk menu and they forgive you a little
function scared(n,why,moto){n.scaredBy={day,why,moto};n.scaredSaid=false;}
function scareWhat(S){const v=S.moto?'騎機車':'開車';return S.why==='honk'?'按喇叭太近，害你的冰淇淋掉了':S.why==='ice'?v+'太快，害你的冰淇淋掉了':S.why==='walk'?(S.moto?'把機車騎上人行道':'把車開上人行道'):S.why==='splash'?v+'太快，把水濺到你身上':v+'太快從你旁邊衝過去';}
function grudgeStep(){if(ride)return;
  for(const n of people){if(n.sawChase==null)continue;if(n.sawChase<day-1){n.sawChase=null;continue;}   // a friend who saw the patrol car chasing you asks after you when you next meet on foot
    if(n.hidden||n.react||n.lie||n.riding||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>3)continue;const when=n.sawChase<day?'昨天':'剛剛';n.sawChase=null;stats.chaseAsk=(stats.chaseAsk||0)+1;if(!heat)n.like=Math.min(5,n.like+.1);
    react(n,(heat?'我'+when+'看到巡邏車在追你耶！現在還有 '+heat+' 顆星，你要不要乖乖去讓巡邏員開單？':'我'+when+'看到巡邏車在追你耶！還好沒事了，以後要守規矩喔。'),3,'wave');n.react.at={pos};return;}
  for(const n of people){const S=n.scaredBy;if(!S)continue;if(S.day<day-1){n.scaredBy=null;continue;}
    if(n.scaredSaid||n.hidden||n.react||n.lie||n.riding||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>3)continue;n.scaredSaid=true;stats.grudgeMet=(stats.grudgeMet||0)+1;
    react(n,'欸，'+(S.day===day?'剛剛':'昨天')+scareWhat(S).replace('你','我')+'的是你吧？很危險耶！',3,null);n.react.at={pos};
    if(!(stats.grudgeMet>1))say('👀 '+n.o.name+'認出你了——剛剛被你的'+(S.moto?'機車':'車')+'嚇到的就是對方。走過去按「說話」，可以跟對方說對不起。');return;}}
function sorryDrive(n){const S=n.scaredBy;n.scaredBy=null;n.scaredSaid=true;stats.sorryDrive=(stats.sorryDrive||0)+1;
  if((S.why==='ice'||S.why==='honk')&&cash>=10){cash-=10;stCash=cash;n.like=Math.min(5,n.like+.6);n.mood=Math.min(1,n.mood+.1);stats.icePaid=(stats.icePaid||0)+1;sfxCoin();showTalk(n,n.o.kid?'真的嗎？那我下次冰淇淋車來再買！謝謝。':'好啦，有心就好。下次開慢一點喔。');say('🙇 你跟'+n.o.name+'說了對不起，還賠了 $10 的冰淇淋錢（好感 +0.6）。');saveGame();return;}
  n.like=Math.min(5,n.like+.3);
  showTalk(n,n.like>=1?'知道就好啦，下次小心一點喔。':S.why==='splash'?'衣服濕了很難受耶……好啦，下次慢一點。':'嗯……下次真的要小心，路上有小孩子。');say('🙇 你跟'+n.o.name+'說了對不起，對方的氣消了一點（好感 +0.3）。');}
// neighbours notice a new look: each one remembers how you looked the last time they were right next to you, and says something the first time they meet you looking different
const lookSig=()=>outfit+'/'+hairIdx+'/'+hairCol;let lookAt=0;
function lookStep(){if(ride)return;const now=performance.now()/1000;if(now-lookAt<4)return;const sig=lookSig(),[o,hi,hc]=sig.split('/').map(Number),rp=roomAt(pos.x,pos.z);
  for(const n of people){if(n.hidden||n.lie||n.riding||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>3.5||roomAt(n.pos.x,n.pos.z)!==rp)continue;
    if(n.lookSeen==null){n.lookSeen=sig;continue;}if(n.lookSeen===sig||n.react)continue;
    const [po,phi,phc]=String(n.lookSeen).split('/').map(Number),hair=phi!==hi||phc!==hc,cloth=po!==o;n.lookSeen=sig;if(!hair&&!cloth)continue;lookAt=now;stats.lookNoticed=(stats.lookNoticed||0)+1;
    const what=hair&&cloth?'整個人都不一樣了':hair?'換髮型了':'穿新衣服';let line;
    if(cloth&&!n.guard&&n.like>-1&&TOP_FAM[o]===favOf(n)){const f=favOf(n);line=n.o.kid?'哇！你穿'+f+'色耶！我最喜歡'+f+'色了！':'咦，你穿'+f+'色！這是我最喜歡的顏色耶，好好看！';n.like=Math.min(5,n.like+.15);stats.lookFavSeen=(stats.lookFavSeen||0)+1;}
    else if(n.o.kid)line=hair&&cloth?'哇！你整個人都變了，我差點認不出來！':hair?'哇，你的頭髮變了！好好玩！':'哇，你的新衣服好好看！';
    else if(n.guard)line='喔，'+(hair&&cloth?'換了一身新造型':hair?'換髮型':'換衣服')+'啦？差點沒認出來。';
    else if(n.like>=2){line=hair&&cloth?'哇，你今天整個人都不一樣了！很適合你耶！':hair?'你換髮型了？很適合你耶！':'新衣服喔？很好看！';n.like=Math.min(5,n.like+.1);stats.lookPraise=(stats.lookPraise||0)+1;}
    else if(n.like<=-1)line=hair?'……換了髮型喔。':'……穿新衣服喔。';
    else line=hair&&cloth?'咦？是你喔！'+what+'，我差點認不出來。':hair?'咦，你'+what+'？':'咦，你'+what+'喔？';
    react(n,line,2.6,n.like>=2||n.o.kid?'wave':null);n.react.at={pos};
    if(!(stats.lookNoticed>1))say('👀 '+n.o.name+'注意到你'+what+'。每個人第一次看到你的新樣子都會說一句，很要好的朋友還會稱讚你（好感 +0.1）。');return;}}
// "do I look nice?": every neighbour has a favourite colour; ask them about your outfit and they tell you what they think (and, if they like you enough, what colour they love)
const TOP_FAM=['黃','紅','綠','白','紫','藍','灰','卡其','綠','橘','粉紅','黑','藍','藍','紅','黃'],FAVS=['黃','紅','綠','白','紫','藍','橘','粉紅','黑'];
const favOf=n=>{let h=7;for(const ch of n.o.name)h=(h*31+ch.charCodeAt(0))%9973;return FAVS[h%FAVS.length];};
function askLook(n){n.askLook=day;stats.askLook=(stats.askLook||0)+1;const fav=favOf(n),mine=TOP_FAM[outfit]||'',hit=mine===fav;let line;
  if(hit){n.like=Math.min(5,n.like+.2);n.favKnown=true;stats.lookFav=(stats.lookFav||0)+1;line=n.o.kid?'好看！是'+fav+'色耶！我最喜歡'+fav+'色了！':n.guard?'嗯，'+fav+'色很精神，我也喜歡。':'好看！'+fav+'色是我最喜歡的顏色，你穿起來很適合。';
    say('💛 '+n.o.name+'最喜歡'+fav+'色——你今天剛好穿'+fav+'色的衣服，對方很開心（好感 +0.2）。');}
  else if(n.o.kid||n.like>=.5){n.favKnown=true;line=n.o.kid?'好看啊！可是我最喜歡'+fav+'色！':'很好看啊！不過說真的，我自己最喜歡'+fav+'色的衣服。';
    say('👕 你知道了：'+n.o.name+'最喜歡'+fav+'色。下次穿'+fav+'色的衣服再來問，對方會很開心。'+(FAVS.indexOf(fav)>=6||fav==='黑'?'（'+fav+'色的衣服要去商店買。）':''));}
  else line=n.guard?'我在巡邏，這個不太懂……還不錯吧。':'嗯……還可以吧。';
  showTalk(n,line);}
// --- a visitor who has lost the way stops you and asks; walk them there (they follow you like a walking friend) or just point the way ---
const WAY_SPOTS=()=>[{name:'摩天輪',x:FERRIS.bx,z:FERRIS.bz},{name:'碰碰車場',x:BUMP.gx,z:BUMP.gz},{name:'滑板場',x:-52,z:20.6},{name:'夕陽小學',x:SCHOOL.gx,z:SCHOOL.gz},{name:'夕陽公寓',x:46.6,z:69.2}];
let wayNext=performance.now()/1000+rnd(90,200);
function lostStep(){const now=performance.now()/1000;
  for(const n of people)if(n.lostTo&&(now-n.lostAt>45||n.hidden)&&buddy!==n){n.lostTo=null;}
  if(now<wayNext||ride||onBus||buddy||quest||clock<8||clock>=20||rainOn)return;
  const n=people.find(m=>m.visitor&&!m.hidden&&!m.lie&&!m.react&&!m.riding&&m.wayDay!==day&&!roomAt(m.pos.x,m.pos.z)&&!roomAt(pos.x,pos.z)&&Math.hypot(m.pos.x-pos.x,m.pos.z-pos.z)<6);if(!n)return;
  const far=WAY_SPOTS().filter(P=>Math.hypot(P.x-n.pos.x,P.z-n.pos.z)>30);if(!far.length)return;const P=far[Math.floor(Math.random()*far.length)];
  wayNext=now+rnd(240,420);n.wayDay=day;n.lostTo=P;n.lostAt=now;stats.lostAsk=(stats.lostAsk||0)+1;
  react(n,'不好意思，請問'+P.name+'怎麼走？我好像迷路了……',3.2,'wave');n.react.at={pos};
  say('🧭 '+n.o.name+'迷路了，在問'+P.name+'怎麼走。點對方「說話」，可以帶對方過去（會有小費），或只告訴對方方向。');}
function guideStart(n){const P=n.lostTo;if(!P||buddy||quest)return;n.lostTo=null;buddy=n;buddyRoof=false;buddyRoofNo=false;buddyCome=false;buddyKid=false;buddyGuide=P;buddyT=240;buddySay=6;n.resume=null;setGoal(n,'hang');if(typeof closeTalk==='function')closeTalk();
  stats.guideStart=(stats.guideStart||0)+1;n.react={say:'真的嗎？太好了，謝謝你！我跟著你走。',t:2.6,pose:'wave'};setWaypoint(P.x,P.z,P.name+'（帶'+n.o.name+'去）');
  say('🧭 帶'+n.o.name+'走到'+P.name+'。用走的，對方會跟在你後面（不要坐車、不要走太快）。');}
function guideLeftText(){const n=buddy,P=buddyGuide;if(!n||!P)return null;const d=Math.hypot(P.x-pos.x,P.z-pos.z),f=Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z);   // the top-left line while you lead a lost visitor
  return'🧭 帶'+n.o.name+'去'+P.name+' · '+(d<8?'快到了':'還有大約 '+Math.max(5,Math.round(d/5)*5)+' 公尺')+(f>10?' · '+n.o.name+'跟不太上，走慢一點':'');}
function guideTell(n){const P=n.lostTo;n.lostTo=null;n.like=Math.min(5,n.like+.1);stats.guideTell=(stats.guideTell||0)+1;showTalk(n,'喔，往那邊走就對了？好，謝謝你！我自己慢慢走過去。');}
// --- "could you take my picture?": a neighbour standing near a landmark asks you to photograph them with it (photo mode, P) ---
const PHOTO_SPOTS=()=>[{name:'摩天輪',p:[FERRIS.x,FERRIS.y,FERRIS.z]},{name:'碼頭',p:[20.2,.5,-19]},{name:'籃球架',p:[19.2,2.5,23.4]},{name:'夕陽小學',p:[SCHOOL.x,3,SCHOOL.z]},{name:'夕陽公寓',p:[43.8,5,69.2]}];
let picNext=performance.now()/1000+rnd(120,260);const PV=new THREE.Vector3();
function picAskStep(){const now=performance.now()/1000;
  for(const n of people)if(n.picAsk&&now-n.picAsk.at>75){n.picAsk=null;}
  if(now<picNext||ride||onBus||quest||clock<8||clock>=18.5||rainOn||people.some(n=>n.picAsk))return;
  for(const n of people){if(n.hidden||n.lie||n.react||n.riding||n.guard||n.o.kid||n.picDay===day||n.like<0||buddy===n||roomAt(n.pos.x,n.pos.z)||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>6)continue;
    const S=PHOTO_SPOTS().find(q=>Math.hypot(q.p[0]-n.pos.x,q.p[2]-n.pos.z)<25);if(!S)continue;
    picNext=now+rnd(300,480);n.picDay=day;n.picAsk={at:now,spot:S};stats.picAsk=(stats.picAsk||0)+1;
    react(n,'不好意思，可以幫我跟'+S.name+'拍一張照嗎？',3,'wave');n.react.at={pos};
    say('📷 '+n.o.name+'想請你幫忙拍照。按 P（或右下角相機）打開拍照模式，站在 7 公尺內把對方放進畫面，'+(S.name)+'也拍進去更好，按 Enter 或「拍一張」。');return;}}
// a good friend who promised to send you their sunset picture does: a card in your letterbox the next morning, or straight to your phone if you have no home
function sunThanks(n){if(!n.sunThank)return;n.sunThank=false;n.like=Math.min(5,n.like+.15);stats.sunThanks=(stats.sunThanks||0)+1;
  showTalk(n,n.o.kid?'不客氣！下次我們再一起去看！':['你喜歡就好！那天的夕陽真的很漂亮。','不客氣！下次天氣好，我們再一起去碼頭拍。','嘿嘿，我拍了好多張，挑了最好看的那張給你。'][Math.floor(Math.random()*3)]);
  say('🌅 你謝謝'+n.o.name+'送的夕陽照片，對方很開心（好感 +0.15）。');}
function sunSend(n){if(n.sunSend===day||n.sunSent===day)return;n.sunSent=day;stats.sunPhoto=(stats.sunPhoto||0)+1;
  if(homeOwned)n.sunSend=day;else setTimeout(()=>{n.sunThank=true;say('📱 '+n.o.name+'把剛剛在碼頭拍的夕陽照片傳到你的手機了：「送你！今天的夕陽好美。」下次見到對方，可以跟對方說聲謝謝。');},3500);}
// called from snap(): you photographed the sunset standing next to a neighbour who is doing the same at the pier
function sunsetBuddy(ok){if(!ok)return'';for(const n of people){const A=!n.hidden&&n.phase==='at'&&ACT[n.act];if(!A||A.type!=='sunsetpic'||n.sunBuddyDay===day||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>8)continue;
    n.sunBuddyDay=day;n.shotAt=performance.now()/1000;n.like=Math.min(5,n.like+.15);stats.sunBuddy=(stats.sunBuddy||0)+1;react(n,n.like>=2?'你也在拍！我們拍到同一個夕陽耶，等一下互相傳照片！':'喔，你也在拍夕陽啊？今天的真的很漂亮。',3,'wave');n.react.at={pos};if(n.like>=2)sunSend(n);
    return '🌅 你跟'+n.o.name+'一起拍了夕陽，對方更喜歡你一點了。';}return'';}
// called from snap(): did this picture catch someone who asked for one?
function picFor(){const now=performance.now()/1000;for(const m of people){const A=m.picAsk;if(!A||m.hidden)continue;
    const d=Math.hypot(m.pos.x-camera.position.x,m.pos.z-camera.position.z);if(d>7)continue;PV.set(m.pos.x,1.2,m.pos.z).project(camera);if(PV.z>1||Math.abs(PV.x)>.8||Math.abs(PV.y)>.9)continue;
    {PV.set(m.pos.x-camera.position.x,1.2-camera.position.y,m.pos.z-camera.position.z);const L=PV.length();shotRay.set(camera.position,PV.divideScalar(L));shotRay.far=Math.max(.3,L-.6);
      if(bigBlocked(camera.position.x,camera.position.z,m.pos.x,m.pos.z)||shotRay.intersectObjects(shotBlock,true).some(h=>h.object.visible&&h.object.material&&!h.object.material.transparent))continue;}   // a wall (or the flats, the school) in the way: they are not in the picture
    PV.set(A.spot.p[0],A.spot.p[1],A.spot.p[2]).project(camera);const both=PV.z<=1&&Math.abs(PV.x)<.95&&Math.abs(PV.y)<.95;
    m.picAsk=null;m.shotAt=now;m.react=null;const tip=both?10:5;cash+=tip;stCash=cash;sfxCoin();m.like=Math.min(5,m.like+(both?.4:.25));stats.picFor=(stats.picFor||0)+1;if(both)stats.picBoth=(stats.picBoth||0)+1;
    react(m,both?'哇，連'+A.spot.name+'都拍進去了！拍得好好看，謝謝你！':'謝謝你！嗯……'+A.spot.name+'好像沒拍到，不過我很喜歡這張！',3,'wave');
    return '📷 幫'+m.o.name+'拍好照片了'+(both?'，'+A.spot.name+'也在照片裡':'')+'，對方給你 $'+tip+'。';}
  return '';}
// the neighbour you are giving a lift chats on the way (two things at most), and one who promised you a drink brings it the next time you meet on foot
// riding with you, a passenger has a favourite station: a few seconds in they say so (pleased if it is already on, or ask you to press R); switch to it and they thank you
function radioFav(n){if(n.o.kid)return'day';if((n.o.playful||0)>.6)return'drive';if((n.o.patience||0)>.85)return'news';let h=0;for(const ch of n.o.name)h+=ch.charCodeAt(0);return['dusk','beach','shop'][h%3];}
function radioName(k){return k==='news'?'夕陽街新聞台':k?TRACKS[k].name:'關掉';}
function radioPax(q,n){const now=performance.now()/1000;if(q.radAt==null){q.radAt=now+6;return null;}if(now<q.radAt)return null;const fav=radioFav(n),st=RADIO[radioIdx];
  if(q.radDone){if(st===fav){if(fav!=='news'&&now>=(q.humAt||0)){const first=!q.humAt;q.humAt=now+22;if(!first){stats.radioHum=(stats.radioHum||0)+1;say('🎵 '+n.o.name+'跟著收音機哼起歌來：「♪ 啦～啦啦～ ♪」');return'hum';}}return null;}
    if(!q.radGrump){q.radGrump=1;n.like=Math.max(-5,n.like-.05);stats.radioGrump=(stats.radioGrump||0)+1;say('📻 '+n.o.name+'：「欸，剛剛那台「'+radioName(fav)+'」很好聽耶……」');return'grump';}return null;}
  if(!q.radAsked){q.radAsked=1;q.radAt=now+2;
    if(st===fav){q.radDone=1;n.like=Math.min(5,n.like+.15);stats.radioFav=(stats.radioFav||0)+1;say('📻 '+n.o.name+'：「哇，是「'+radioName(fav)+'」！這台我最喜歡了。」');return'fav';}
    stats.radioAsk=(stats.radioAsk||0)+1;say('📻 '+n.o.name+'：「'+(st?'我比較喜歡聽「'+radioName(fav)+'」，可以換台嗎？':'好安靜喔，可以開收音機聽「'+radioName(fav)+'」嗎？')+'」（按 R 換台）');return'ask';}
  if(st===fav){q.radDone=1;n.like=Math.min(5,n.like+.15);stats.radioSwitch=(stats.radioSwitch||0)+1;say('📻 '+n.o.name+'：「就是這台！謝謝你～」');return'switched';}return null;}
function liftChat(q,n){const now=performance.now()/1000;if(q.chatAt==null){q.chatAt=now+3;q.chatN=0;return;}if(q.chatN>=2||now<q.chatAt)return;q.chatAt=now+9;
  const L=q.chatN===0?(n.goal&&n.goal.id==='work'?['還好遇到你，不然今天一定遲到。','這班公車常常誤點，下次我要早一點出門。']:['你的車坐起來好舒服。','平常都坐公車，好久沒坐朋友的車了。'])
    :[rainOn?'下雨天還好有你載，不然鞋子都濕了。':dark>.5?'晚上的街燈好漂亮喔。':'今天天氣真好，開車兜風最舒服了。','你開車好穩，一點都不晃。'];
  const t=L[(day+q.chatN)%L.length];q.chatN++;stats.liftChat=(stats.liftChat||0)+1;say('🚗 '+n.o.name+'：「'+t+'」');}
function owedStep(){if(ride)return;for(const n of people){if(!n.owesDrink||n.hidden||n.react||n.lie||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>3)continue;
    n.owesDrink=false;drinks++;stats.liftDrink=(stats.liftDrink||0)+1;react(n,'上次謝謝你載我！這罐飲料請你喝。',2.6,'wave');say('🥤 '+n.o.name+'送你一罐飲料，謝謝你上次的便車（背包多了 1 罐飲料）。');return;}}
// --- driving for hire: in your car, take a call; someone on the street wants a lift ---
let fares=0;
function startFare(){if(!ride||ride.kind!=='car'){say('要坐在車子裡才能接載客的工作。');return;}if(quest){say('你現在有別的任務，先做完。');return;}
  const D=[['公園',19.5,11.3],['夕陽商店',36.5,11.3],['街的西邊',-30,7.8],['街的東邊',41,11.3],['碼頭',20.2,-9.5]];
  const c=people.filter(n=>!n.hidden&&!n.lie&&!n.guard&&!n.o.job&&n.home>=0&&n.like>-2&&n.goal&&n.goal.id!=='work'&&n.goal.id!=='sleep'&&n.goal.id!=='lift');
  if(!c.length){say('現在沒有人要叫車。晚一點再試試。');return;}
  const wetDay=rainOn,stuck=wetDay?c.filter(n=>sheltering(n)&&houses[n.home].front&&Math.hypot(houses[n.home].front.x-n.pos.x,houses[n.home].front.z-n.pos.z)>16):[];   // rain: people stuck under a bus shelter call first, and they want to go home
  const n=stuck.length?stuck[Math.floor(Math.random()*stuck.length)]:c[Math.floor(Math.random()*c.length)],ds=D.filter(d=>Math.hypot(d[1]-n.pos.x,d[2]-n.pos.z)>16&&d[0]!=='碼頭'),H=houses[n.home],
    d=stuck.length?[H.no+' 號（'+n.o.name+'家）',H.front.x+H.front.dx*5.5,H.front.z+H.front.dz*5.5]:ds[Math.floor(Math.random()*ds.length)]||D[0];
  const dist=Math.hypot(d[1]-n.pos.x,d[2]-n.pos.z);quest={type:'ride',from:n,dest:d,reward:Math.round((18+dist*.63)*(carKind==='van'?1.3:1)*(taxiNight()?1.2:1)*(wetDay?1.3:1)),fare:true,wet:wetDay,text:'載客：去接'+n.o.name+'（客人會走到你的車旁邊），載客人去'+d[0]};
  if(wetDay){stats.rainFare=(stats.rainFare||0)+1;if(stuck.length)stats.rainFareShelter=(stats.rainFareShelter||0)+1;}
  sfxBell();actKey='';say('叮！'+n.o.name+(stuck.length?'在公車亭躲雨，叫車回家（'+H.no+' 號）':'叫車，要去'+d[0])+'。把車開到客人附近停好，客人會自己走過來上車。車錢 $'+quest.reward+(taxiNight()?'（夜間加兩成）':'')+(wetDay?(seasonIdx===3?'（下雪天加三成）':'（雨天加三成）'):'')+'。');}
// --- people who know you a little will call you over themselves when they need a hand ---
let favorAt=0;
function askFavor(){const now=performance.now()/1000;if(quest||talkN||ride||onBus||seat||emote||now<favorAt||!$('talk').hidden)return;favorAt=now+8;
  if(myRoom())return;
  for(const n of people){if(n.hidden||n.lie||n.react||n.guard||n.o.kid||n.like<1||n.mood<.4||!n.goal||n.goal.id==='work'||n.goal.id==='sleep'||n.goal.id==='guest'||(n.askedAt&&n.askedAt>now-240))continue;
    if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>5.5||roomAt(n.pos.x,n.pos.z)||Math.random()>.35)continue;
    n.askedAt=now;favorAt=now+75;const q=offer(n);sfxBell();
    showTalk(n,'欸，等一下！'+q.ask,[['好，我幫你',()=>{quest=q;if(q.start)q.start();showTalk(n,'太好了，謝謝！做完我給你 $'+q.reward+'。');}],['現在不行，抱歉',()=>{n.mood-=.03;showTalk(n,'沒關係，你忙。');}]]);
    say(n.o.name+'叫住你，好像有事想拜託你。');return;}}
// --- the paper round: once a day, five front doors in any order ---
let paperDay=0;
function paperQuest(){const q=quest;if(!q||q.type!=='papers')return;const left=Math.ceil((q.until-performance.now())/1000);
  for(const H of q.left){const f=H.front;if(Math.hypot(f.x+f.dx*.8-pos.x,f.z+f.dz*.8-pos.z)<2.6&&(!ride||Math.abs(ride.v)<3)&&!onBus){
    q.left=q.left.filter(h=>h!==H);q.got++;cash+=12;sfxCoin();noise(.12,500,1,.2);say('啪！報紙丟到 '+H.no+' 號門口了（+$12）。'+(q.left.length?'還剩 '+q.left.length+' 家。':''));break;}}
  if(!q.left.length){const bonus=left>0?40:0;quest=null;cash+=bonus;addRep(1);say(bonus?'報紙全部準時送完！再加獎金 $40。明天還可以再來送。':'報紙送完了，可是超過時間，沒有獎金。明天再試試看。');return;}
  if(left<-120){quest=null;say('報紙太晚送了，剩下的小芳自己送。今天的送報工作結束。');return;}
  q.text='送報紙到 '+q.left.map(h=>h.no).join('、')+' 號門口（已送 '+q.got+'/'+q.n+'）'+(left>0?'，獎金時間還剩 '+left+' 秒':'，已超過獎金時間');q.reward=q.left.length*12;}
function ballFor(q){return bodies.find(b=>b.kind===q.kind&&(b===held||Math.hypot(b.p.x-q.from.pos.x,b.p.z-q.from.pos.z)<2.2));}
function finishQuest(n,line){const q=quest;quest=null;q.from.like=Math.min(5,q.from.like+2);if(n!==q.from)n.like=Math.min(5,n.like+1);cash+=q.reward;addRep(2);n.mood=Math.min(1,n.mood+.2);sfxCoin();
  say('任務完成！你拿到 $'+q.reward+'，名聲變好了。');showTalk(n,line);}
function closeTalk(){if(talkN&&talkN.react&&talkN.react.talk)talkN.react.t=0;talkN=null;$('talk').hidden=true;}
function showTalk(n,line,opts){
  speak(n,line);readAloud(line);talkN=n;const el=$('talk');el.hidden=false;el.textContent='';
  const h=document.createElement('strong');h.textContent=n.o.name+' '+moodFace(n)+(n.like>0?' '+'♥'.repeat(Math.min(5,Math.round(n.like))):n.like<=-2?' （不太喜歡你）':'');const p=document.createElement('p');p.textContent=line;el.append(h,p);
  if(!n.react||n.react.talk)n.react={say:'在跟你說話',t:45,pose:null,talk:true};       // they stop and face you while you talk
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(opts){opts.forEach(o=>add(o[0],o[1]));return;}
  if(rep<=-4){add('好吧…',closeTalk);return;}
  add('嗨！',()=>{n.mood=Math.min(1,n.mood+.03);showTalk(n,n.mood>.6?['嗨！今天天氣不錯。','嗨！很高興看到你。','你好啊！'][Math.floor(Math.random()*3)]:n.mood>.38?'嗯，你好。':'…嗯。');});
  add('你在做什麼？',()=>showTalk(n,describe(n)));
  if(!n.guard&&!n.visitor&&n.home>=0)add('最近在忙什麼？',()=>showTalk(n,busyTalk(n)));
  if(!n.guard&&!n.visitor&&!n.o.job&&n.home>=0&&n.like>=2&&buddy!==n)add('要不要一起去走走？',()=>askWalk(n));
  if(rainOn&&use.umbrella&&!n.brolly&&!buddy&&!quest&&!n.guard&&!n.visitor&&n.home>=0&&n.like>-2&&!roomAt(n.pos.x,n.pos.z)&&houses[n.home].front)add('☂️ 要不要一起撐傘？我送你回家',()=>{
    const H=houses[n.home];buddy=n;buddyRoof=false;buddyRoofNo=false;buddyCome=false;buddyUmb=true;buddyT=200;buddySay=6;n.resume=null;setGoal(n,'hang');closeTalk();
    n.react={say:n.o.kid?'好啊！謝謝你！我家是 '+H.no+' 號。':'真的嗎？太好了，我正愁沒帶傘。我家是 '+H.no+' 號。',t:2.6,pose:'wave'};setWaypoint(H.front.x,H.front.z,H.no+'號（'+n.o.name+'家）');
    say('☂️ '+n.o.name+'躲到你的傘下了。慢慢走，帶對方走到 '+H.no+' 號家門口（傘要一直拿著）。');});
  if(dogWalkOk(n))add('🐕 我幫你帶小黃去散步（每天一次，$25）',()=>dogWalkStart(n));
  if(rainOn&&use.umbrella&&!n.brolly&&!bag.umbLent&&!buddy&&!n.guard&&!n.visitor&&n.home>=0&&n.like>-2&&!roomAt(n.pos.x,n.pos.z))add('☂️ 這把傘借你，改天再還我',()=>umbLend(n));
  if(bag.umbLent===n.o.name)add('☂️ 我的傘可以還我了嗎？',()=>{closeTalk();umbBack(n,true);});
  if(kidWalkOk(n))add('🎒 放學了，我陪你走回家',()=>kidWalkStart(n));
  if(!n.guard&&!n.visitor&&n.home>=0)add('你跟誰比較好？',()=>{const R2=relOf(n),b=R2.best,w=R2.worst;showTalk(n,(b&&rel(n,b)>=1?'我跟'+b.o.name+'最好'+(b.home===n.home?'，我們住一起嘛。':'，常常一起聊天。'):'我跟大家都還好，沒有特別熟的。')+(w&&rel(n,w)<=-1?'至於'+w.o.name+'…我們不太合，見面常常講沒兩句就不高興。':'街上的人我都不討厭。'));});
  if(quest&&quest.type==='letter'&&quest.to===n)add('這是'+quest.from.o.name+'給你的信',()=>finishQuest(n,'啊，謝謝你特地送來！'));
  else if(quest&&quest.type==='ball'&&quest.from===n){const b=ballFor(quest);
    if(b)add('你要的'+b.name+'我拿來了',()=>{if(b===held)putDown();finishQuest(n,'太好了，謝謝你！');});
    else add('你要的東西是什麼？',()=>showTalk(n,'我想要一顆'+BALLS[quest.kind][0]+'。拿在手上或放在我旁邊都可以。'));}
  else if(quest&&quest.type==='find'&&quest.from===n){
    if(quest.got)add('你的'+quest.thing+'我找到了',()=>finishQuest(n,'你找到了！太感謝你了！'));
    else add('你的'+quest.thing+'掉在哪裡？',()=>showTalk(n,'好像掉在'+quest.at[0]+'。它會亮亮的，走近就看得到。'));}
  else if(quest&&quest.type==='drink'&&quest.from===n){
    if(drinks)add('你要的飲料買來了',()=>{drinks--;actKey='';n.need.food=Math.min(1,n.need.food+.25);finishQuest(n,'啊，好涼！謝謝你，這是飲料錢和跑腿費。');});
    else add('哪裡買得到飲料？',()=>showTalk(n,'公園旁邊有販賣機，夕陽商店也有賣，一罐 $20。'));}
  else if(quest&&quest.type==='story'&&quest.who===n){
    if(quest.i>=quest.steps.length)add(quest.S.ask,()=>{const q=quest,S=q.S,bad=(q.squash||0)>=3;quest=null;stats.done[S.id]=1;if(S.personal)stats.done[S.id+'_day']=day;if(bad)q.reward=Math.round(q.reward*.7);cash+=q.reward;addRep(3);n.like=Math.min(5,n.like+3);n.mood=1;sfxCoin();
      for(const m of people)if(m!==n&&!m.hidden&&!m.lie&&Math.hypot(m.pos.x-n.pos.x,m.pos.z-n.pos.z)<25){m.react={say:S.cheer(n),t:3,pose:'wave'};m.like=Math.min(5,m.like+.5);}
      say('任務完成！'+S.end(n)+(S.personal?n.o.name:'小芳')+'給你 $'+q.reward+(bad?'（蛋糕壓歪了，少給一點）':'')+'，附近的鄰居也都看到了。');showTalk(n,bad&&S.thanksBad||S.thanks);});
    else add('（事情還沒做完，等一下再說）',closeTalk);}
  else if(quest&&quest.type==='water'&&quest.from===n)add('盆栽在哪裡？',()=>showTalk(n,'在我家 '+houses[n.home].no+' 號裡面，綠綠的那幾盆。門沒鎖，直接進去就好。'));
  else if(quest&&quest.type==='cat'&&quest.from===n)add('咪咪在哪裡？',()=>showTalk(n,quest.got?'她不是跟著你嗎？帶她到我家門口就好。':'有人說看到她在'+quest.at[0]+'。記得蹲下來慢慢靠近喔，她很膽小。'));
  else if(quest&&quest.type==='walk'&&quest.from===n)add('小黃要帶去哪裡？',()=>showTalk(n,quest.i<quest.stops.length?'牠喜歡去'+quest.stops.map(q=>q[2]).join('、')+'聞一聞。現在該去'+quest.stops[quest.i][2]+'。':'都走完了？那把牠帶到我旁邊就好。'));
  else if(quest&&quest.type==='dog'&&quest.from===n)add('小黃在哪裡？',()=>showTalk(n,quest.got?'牠不是跟著你嗎？帶牠過來就好。':'有人說看到牠在'+quest.at[0]+'。'));
  else if(n.goal&&n.goal.id==='feedBirds'&&n.phase==='at')add('🕊 你也喜歡鴿子嗎？',()=>{if(n.crumbDay!==day&&crumbs<15){n.crumbDay=day;crumbs++;n.like=Math.min(5,n.like+.15);stats.crumbGift=(stats.crumbGift||0)+1;showTalk(n,'喜歡啊，看牠們吃東西心情就好。來，分你一把麵包屑，你也餵餵看（按 '+KEY.crumb+'）。');saveGame();}else showTalk(n,'牠們認得我喔，我一來就圍過來。');});
  else if(kidGame&&kidGame.a===n){const G=kidGame;if(G.state==='seek'&&!G.told)add('🤫 偷偷告訴'+n.o.name+'：'+G.b.o.name+'躲在'+G.sp[0],()=>kidTell(n));add('你在玩什麼？',()=>showTalk(n,G.state==='count'?'捉迷藏！我當鬼，正在數數，不要吵我啦！':'捉迷藏！我在找'+G.b.o.name+'，你有沒有看到？'));}
  else if(kidGame&&kidGame.b===n)add('🤐 好，我不說',()=>{if(!kidGame||kidGame.b!==n)return;if(!kidGame.hush){kidGame.hush=true;n.like=Math.min(5,n.like+.1);stats.kidHush=(stats.kidHush||0)+1;}showTalk(n,'噓——我在躲'+kidGame.a.o.name+'，謝謝你不說！');});
  else if(seekOk(n)||hideOk(n)){if(seekOk(n))add('🙈 來玩捉迷藏！你躲我找',()=>seekStart(n));if(hideOk(n))add('🙈 捉迷藏：換我躲，你來找我',()=>hideStart(n));add('你在玩什麼？',()=>{n.like=Math.min(5,n.like+.1);showTalk(n,'我在外面玩！等一下要不要一起玩捉迷藏？');});}
  else if(n.o.kid)add('你在玩什麼？',()=>{n.like=Math.min(5,n.like+.1);showTalk(n,n.goal.id==='ball'?'我在踢球！你看我踢多遠！':n.goal.id==='hoops'?'我在投籃，可是籃框好高喔。':n.goal.id==='kite'?'放風箏！風好大，快飛起來了！':n.goal.id==='tv'?'我在看卡通。':n.goal.id==='work'?'我要去上學了，會遲到啦！':n.goal.id==='snack'?'我在吃點心，媽媽說吃完才能出去玩。':'我在想等一下要玩什麼。');});
  else if(!quest)add('需要幫忙嗎？',()=>{if(n.mood<.35||n.like<=-2){showTalk(n,'現在不用，謝謝。');return;}const q=offer(n);
    showTalk(n,q.ask,[['好，我幫你',()=>{quest=q;if(q.start)q.start();showTalk(n,'謝謝！做完我給你 $'+q.reward+'。');}],['下次吧',()=>showTalk(n,'沒關係。')]]);});
  if(n.goal&&n.goal.id==='iceVan'&&n.o.kid&&n.phase==='at'&&iceVan.on&&iceVan.dwell>0)add('🍦 我請你吃冰淇淋（$10）',()=>iceTreat(n));
  if(kidCrumbOk(n))add('🍞 分你一把麵包屑，去餵鴿子吧（要慢慢走）',()=>kidCrumbGive(n));
  if(iceBiteOk(n))add('🍦 分你吃一口冰淇淋',()=>iceBite(n));
  if(juiceSipOk(n))add('🧃 分你喝一口橘子汁',()=>juiceSip(n));
  if(lostBearHeld&&lostBearHeld.n===n)add('🧸 這是你掉的小熊，還給你',()=>lostBearGive(n));
  if(plush>0&&n.plushDay!==day&&!n.guard)add('🧸 送你一隻娃娃（你有 '+plush+' 隻）',()=>plushGive(n));
  if(quest&&quest.type==='iceRun'&&quest.from===n&&myIceT>0)add('🍦 冰淇淋車老闆請我送這支給你',()=>iceRunGive(n));
  {const P=parked.find(q=>q.owner===n&&!q.away);if(P)add('可以載我一程嗎？',()=>liftMenu(n,P));}
  if(n.o.name==='春嬌'&&stallKeeper()&&Math.hypot(pos.x-STALL.x,pos.z-STALL.z)<=3.5)add('🎀 看看你的小飾品',()=>stallMenu());
  if(tripBack(n.o.name))add('🎁 旅行好玩嗎？',()=>{const first=!stats.souvenir;if(first){stats.souvenir=1;stam=1;n.like=Math.min(5,n.like+.5);saveGame();}
    showTalk(n,'好玩！海好藍喔。門口那盆小棕櫚就是帶回來的。'+(first?'這盒鳳梨酥給你吃。（體力補滿了）':''));});
  {const P=homeCars().find(q=>q.owner===n&&q.dent);if(P)add('🙇 對不起，我剛剛不小心撞到你的車……',()=>dentConfess(n,P));}
  if(n.lostTo&&buddy!==n){if(!buddy&&!quest)add('🧭 我帶你去'+n.lostTo.name,()=>guideStart(n));add('👉 跟對方說'+n.lostTo.name+'怎麼走',()=>guideTell(n));}
  if(held&&held.kind==='stool'&&held.house===n.home)add('🪑 把小板凳還給你',()=>stoolGive(n));
  if(held&&held.kind==='chair'&&held.house===n.home&&!n.o.kid)add('🪑 把木頭椅子還給你',()=>stoolGive(n));   // a grown-up takes the chair back (too big for the kids)
  if(n.sunThank)add('🌅 謝謝你送我的夕陽照片！',()=>sunThanks(n));
  if(n.askLook!==day)add('👕 我今天這樣穿好看嗎？'+(n.favKnown?'（對方最喜歡'+favOf(n)+'色）':''),()=>askLook(n));
  if(n.scaredBy&&n.scaredBy.day>=day-1)add(n.scaredBy.why==='ice'||n.scaredBy.why==='honk'?'🙇 對不起，害你的冰淇淋掉了'+(cash>=10?'，我賠你 $10':''):'🙇 對不起，剛剛'+scareWhat(n.scaredBy)+'，嚇到你了',()=>sorryDrive(n));
  if(n.goal&&n.goal.id==='washcar'&&n.phase==='at'&&n.washHelp!==day)add('🧽 我來幫你一起洗車！',()=>washHelp(n));
  if(stats.portraits&&stats.portraits[n.o.name]===1)add('🖼️ 這是我幫你拍的照片，送給你！',()=>givePhoto(n));
  {const P=PSTORIES2[n.o.name];if(P&&!quest&&n.like>=3&&stats.done['p_'+n.o.name]&&!stats.done['p2_'+n.o.name]&&(stats.done['p_'+n.o.name+'_day']??-1)<day)add('上次之後還好嗎？還有什麼需要幫忙的嗎？',()=>{const S={id:'p2_'+n.o.name,name:P.name,reward:P.reward,ask:P.ask,thanks:P.thanks,personal:true,cheer:()=>'你真是個好鄰居！',end:()=>n.o.name+'的心願完成了。'};
    showTalk(n,P.intro,[['好，交給我！',()=>{quest={type:'story',S,who:n,reward:P.reward,i:0,steps:P.steps()};quest.text=quest.steps[0].text;closeTalk();say('任務開始：'+quest.text+'。小雷達的橘點會帶路。');}],['下次吧',()=>showTalk(n,'沒關係，有空再說。')]]);});}
  {const P=PSTORIES3[n.o.name];if(P&&!quest&&n.like>=3.5&&stats.done['p2_'+n.o.name]&&!stats.done['p3_'+n.o.name]&&(stats.done['p2_'+n.o.name+'_day']??-1)<day)add('最近又有什麼新鮮事嗎？',()=>{const S={id:'p3_'+n.o.name,name:P.name,reward:P.reward,ask:P.ask,thanks:P.thanks,thanksBad:P.thanksBad,personal:true,cheer:()=>'你真的是夕陽街最好的鄰居！',end:()=>n.o.name+'的故事第三章完成了。'};
    showTalk(n,P.intro,[['好，交給我！',()=>{quest={type:'story',S,who:n,reward:P.reward,i:0,steps:P.steps()};quest.text=quest.steps[0].text;closeTalk();say('任務開始：'+quest.text+'。小雷達的橘點會帶路。');}],['下次吧',()=>showTalk(n,'沒關係，有空再說。')]]);});}
  {const P=PSTORIES[n.o.name];if(P&&!quest&&n.like>=2.5&&!stats.done['p_'+n.o.name]&&!n.guard)add('你最近有什麼煩惱嗎？',()=>{const S={id:'p_'+n.o.name,name:P.name,reward:P.reward,ask:P.ask,thanks:P.thanks,personal:true,cheer:()=>'你真是個好鄰居！',end:()=>n.o.name+'的煩惱解決了。'};
    showTalk(n,P.intro,[['好，交給我！',()=>{quest={type:'story',S,who:n,reward:P.reward,i:0,steps:P.steps()};quest.text=quest.steps[0].text;closeTalk();say('任務開始：'+quest.text+'。小雷達的橘點會帶路。');}],['下次吧',()=>showTalk(n,'沒關係，有空再說。')]]);});}
  if(fishBag>=5)add('送你一條我釣的魚',()=>{if(!giveFish(n)){showTalk(n,'咦，魚呢？');return;}showTalk(n,n.o.kid?'好大的魚！我要拿回家給媽媽看！':'一條魚！今天晚上可以煮魚湯了，謝謝你！');});
  if(partyHostOf(day)===n&&partyWished!==day)add((drinks||fishBag>=5)?'生日快樂！這是送你的禮物 🎁':'生日快樂！🎂',()=>{partyWished=day;const gift=drinks?'drink':fishBag>=5?'fish':null;
    if(gift==='drink'){drinks--;actKey='';}else if(gift==='fish')fishBag-=Math.min(fishBag,12);n.like=Math.min(5,n.like+(gift?2:1));n.mood=1;stats.bdays=(stats.bdays||0)+1;
    if(gift){stam=1;addRep(1);}showTalk(n,gift?(partyHost()===n?'哇，還有禮物！謝謝你來參加我的派對！來，吃一塊蛋糕。（你吃了蛋糕，體力補滿了）':'謝謝你記得我的生日，還送我禮物！晚上來派對，我留一塊蛋糕給你。'):'謝謝你！'+(partyHost()===n?'很高興你來了，隨便坐喔。':'晚上 6 點半來我家玩喔！'));});
  {const H=houses[n.home];if(H&&n.like>=4&&!n.o.kid&&!n.visitor&&H.no!==1&&H.lot.tpl!=='shop'&&!H.lot.forSale&&!houseKeys[H.no])add('🔑 收下'+n.o.name+'家的備用鑰匙（'+H.no+'號）',()=>{houseKeys[H.no]=true;stats.keys=(stats.keys||0)+1;sfxCoin();showTalk(n,'你常常幫我們，我們都把你當家人了。這是我家的備用鑰匙，門鎖著的時候也可以進來坐坐，記得幫我們關好門喔！');});}
  if((n.teaAt||0)>performance.now()/1000&&inHouse(n,houses[n.home]))add('好啊，來喝杯茶 🍵',()=>{n.teaAt=0;stam=Math.min(1,stam+.4);n.like=Math.min(5,n.like+.5);n.mood=Math.min(1,n.mood+.1);n.need.fun=Math.min(1,n.need.fun+.15);stats.tea=(stats.tea||0)+1;sfxBell();
    showTalk(n,(clock>=22||clock<6?'這麼晚了，喝點不會睡不著的麥茶好了。':'這是朋友從山上帶來的烏龍茶，你喝喝看。')+'……你們坐著聊了一會兒，覺得好放鬆。（體力恢復一點、好感 +0.5）');});
  for(const k of ['dish','bento','egg'])if(food[k])add((k==='dish'?'請你吃我煮的菜':k==='bento'?'請你吃便當':'請你吃茶葉蛋')+(hungry(n)?'（你看起來肚子餓了）':''),()=>{showTalk(n,giveFood(n,k));});
  {const it=treSpare(n);if(it)add('🎁 送你一個「'+it+'」（我有多的）',()=>treGift(n));}
  if(treKidHas(n))add('🍾 你撿到的瓶子可以借我看嗎？'+(n.like>=1?'':drinks>0?'（用一罐飲料換）':''),()=>treAsk(n));
  if(drinks&&!(quest&&quest.type==='drink'&&quest.from===n))add('請你喝飲料',()=>{if(!drinks){showTalk(n,'咦，你的飲料呢？');return;}drinks--;actKey='';n.like=Math.min(5,n.like+2);n.mood=Math.min(1,n.mood+.2);n.need.fun=Math.min(1,n.need.fun+.2);addRep(1);showTalk(n,'哇，謝謝！你人真好。');});
  add('再見',closeTalk);
}
// --- a lift from a neighbour who owns a car: free, once a day, but only friends get one ---
let liftDay=-1;
function liftMenu(n,P){
  if(n.like<2){showTalk(n,'呃…我們還不太熟耶，下次吧。（多跟'+n.o.name+'聊天、幫忙、請喝飲料，變成朋友就會載你）',[['好吧',closeTalk]]);return;}
  if(liftDay===day){showTalk(n,'今天載過你一次了啦，明天再說。',[['好',closeTalk]]);return;}
  const ds=TAXI_TO.concat([['支線街（公車站旁邊）',47.6,43.5]]).filter(D=>D[2]!=null?Math.hypot(D[1]-pos.x,D[2]-pos.z)>12:Math.abs(D[1]-pos.x)>9||pos.z>16);   // a friend's car can also take you down the side street (free, once a day)
  showTalk(n,'好啊，朋友嘛！上車，要去哪裡？',ds.map(D=>[D[0],()=>doLift(n,P,D)]).concat([['不用了，謝謝',closeTalk]]));}
function hoseWash(H){if(!homeOwned){say('這是 14 號的水管，要先買下或租下這間房子才能用。');return;}if(ride){say('先下車，再拉水管洗車。');return;}
  const c=rides[0],hx=H.hose[0],hz=H.hose[1];if(Math.hypot(c.x-hx,c.z-hz)>9){say('水管拉不到那麼遠：先把你的車開到家門口（9 公尺內）再洗。');return;}
  if(carDirt<.1){say('車子還很乾淨，不用洗。');return;}
  if(hoseOn)return;hoseOn={t:0,c};say('嘩——你拉出水管開始沖車子……（走開就停）');}
// the hose wash you can watch: an arc of water from your hands to the car, foam building up on it, then a rinse and it sparkles
let hoseOn=null,hoseG=null;
const hoseWet=[];   // dark wet patches the hose leaves on the ground: under the car, and wherever you sprayed the ground; they dry in about half a minute
function wetPatch(x,z,k){let w=hoseWet.find(q=>Math.hypot(q.x-x,q.z-z)<1.2);
  if(!w){if(hoseWet.length>=4){const o=hoseWet.shift();scene.remove(o.m);}const m=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshStandardMaterial({color:0x0b0f14,roughness:.05,transparent:true,opacity:0,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(x,.034,z);m.renderOrder=1;scene.add(m);w={x,z,m,k:0,r:.8};hoseWet.push(w);}
  w.k=Math.min(1,w.k+k);w.r=Math.min(2.6,w.r+k*.9);}
// someone looking at the alley mural says what they think of it, if you are close enough to hear (once per visit)
const MURAL_LINES=[['這幅夕陽畫得真好，跟傍晚的海一模一樣。','是誰畫的呢？顏色好溫暖。','每次走到這裡都忍不住停下來看。'],['哇，太陽好大顆！','我也想畫一幅！','這是我們家前面的海耶！']];
const STEP_LINES=['聽說這棟公寓快整修好了，到時候會有新鄰居搬來！','坐在這裡看車子開來開去，還滿有趣的。','以前這裡是一間雜貨店，你知道嗎？'];   // what someone sitting on the apartment step says as you come by
// the washing on the house lines: when it starts to rain it stays out until someone takes it in (the family, after a while, or you)
const WASH_C=new THREE.Color(),WASH_M4=new THREE.Matrix4(),WASH_P=new THREE.Vector3(),WASH_S=new THREE.Vector3(),WASH_Q0=new THREE.Quaternion();
function washPieces(H,k){const w=H.wash;if(w.k===k||!LAUNDRY_IM)return;w.k=k;for(let i=0;i<4;i++){const j=w.i0+i,b=LAUNDRY[j],on=i<k;WASH_M4.compose(WASH_P.set(b[3],b[4],b[5]),WASH_Q0,on?WASH_S.set(b[0],b[1],b[2]):WASH_S.set(0,0,0));LAUNDRY_IM.setMatrixAt(j,WASH_M4);}LAUNDRY_IM.instanceMatrix.needsUpdate=true;}   // how many of the 4 pieces are on the line
function washShow(H,on){H.wash.out=on;washPieces(H,on?4:0);}
function washFolk(H){return people.filter(n=>n.home===H.id&&!n.visitor);}
function washName(H){const f=washFolk(H);return f.length?f.map(n=>n.o.name).join('和'):H.no+' 號';}
function washTip(H){return rainOn&&H.wash.out?'點一下：下雨了！幫'+washName(H)+'家把衣服收進去':H.wash.out?washName(H)+'家的曬衣繩，'+((H.wash.wet||0)>.3?'衣服濕答答的，要曬好一陣子才會乾':'衣服在風裡飄'):'曬衣繩上的衣服已經收進去了';}
function washTake(H){const w=H.wash;
  if(!w.out){say(rainOn?'衣服已經收進去了，不會淋濕。':'衣服收進去了，等太陽出來一陣子就會再曬出來。');return;}
  if(!rainOn){say(washName(H)+'家的衣服曬得香香的，還不用收。');return;}
  washShow(H,false);stats.washHelp=(stats.washHelp||0)+1;tone(880,.06,.08,'triangle');
  w.need=null;const first=w.helped!==day;w.helped=day;if(first)addRep(1);
  const dry=w.soak<12,near=washFolk(H).find(n=>!n.hidden&&!n.lie&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<14);
  if(near){react(near,dry?'謝謝你幫我收衣服！差點就淋濕了。':'謝謝你！雖然有點濕了，還是幫了大忙。',2.8,'wave');near.like=Math.min(5,(near.like||0)+1);}
  say('你幫'+washName(H)+'家把曬衣繩上的衣服收進門廊下了'+(dry?'，衣服幾乎沒淋濕。':'，有一點濕了，但總比淋一整場雨好。')+(first?' 名聲 +1':''));}
function houseWashStep(dt){
  for(const n of people)if(n.goal&&n.goal.id==='washline'&&n.phase==='at'&&n.act===n.want){const H=houses[n.home],w=H&&H.wash;if(!w||!w.need)continue;   // someone at the line: the pieces come down (or go up) one at a time while they work
    const f=Math.min(1,n.goal.elapsed/GOALS.washline.dur);washPieces(H,w.need==='in'?4-Math.floor(f*4):Math.ceil(f*4));}
  for(const H of houses){const w=H.wash;if(!w)continue;
  if(w.rain!==rainOn){w.rain=rainOn;w.t=rainOn?rnd(40,110):rnd(30,90);w.soak=0;}   // the family notices the rain (or the sun) only after a while
  if(rainOn&&w.out)w.soak+=dt;
  {const wet0=w.wet||0;w.wet=w.out?Math.max(0,Math.min(1,wet0+(rainOn?dt/25:-dt/90))):wet0;const lv=Math.round(w.wet*8);   // washing left in the rain soaks through and looks darker; hung out in the dry it slowly comes back
    if(lv!==(w.wetLv||0)&&LAUNDRY_IM&&LAUNDRY_IM.instanceColor){w.wetLv=lv;for(let i=0;i<4;i++){const j=w.i0+i;WASH_C.set(LAUNDRY[j][6]).multiplyScalar(1-lv/8*.45);LAUNDRY_IM.setColorAt(j,WASH_C);}LAUNDRY_IM.instanceColor.needsUpdate=true;}}
  if(w.out!==rainOn){w.need=null;w.wait=0;continue;}   // nothing to do: already in when it rains, already out when it is dry
  if(!w.need&&(w.t-=dt)<=0){w.need=rainOn?'in':'out';w.wait=0;}   // somebody in the family notices, and one of them walks out to the line (51-minds: the 'washline' goal)
  if(w.need&&(w.wait+=dt)>90&&!people.some(n=>n.goal&&n.goal.id==='washline'&&n.home===H.id)){washShow(H,!rainOn);w.need=null;if(rainOn)stats.washSoaked=(stats.washSoaked||0)+1;}}}   // nobody free to go out (all at work, asleep...): someone indoors does it in the end
function washlineDone(n){const H=houses[n.home],w=H&&H.wash;if(!w||!w.need)return;const inNow=w.need==='in';washShow(H,!inNow);w.need=null;
  stats[inNow?'washIn':'washOut']=(stats[inNow?'washIn':'washOut']||0)+1;if(inNow&&w.soak>25)stats.washSoaked=(stats.washSoaked||0)+1;
  react(n,inNow?(w.soak>25?'哎呀，衣服都淋濕了，要重洗了！':'呼，趕上了，衣服沒怎麼濕。'):'出太陽了，衣服再拿出來曬！',2.2,null);}
for(const H of houses)if(H.wash)ACT['washline'+H.id]={type:'washline',ap:H.wash.ap,yaw:H.wash.yaw,pose:'unpeg',label:'在曬衣繩邊收衣服',house:H.id,owner:-1600-H.id,room:null};
const WASH_Q=new THREE.Quaternion(),WASH_V=new THREE.Vector3();
function muralStep(){for(const g of APT_WASH){g.visible=!rainOn&&windS<9;if(!g.visible)continue;   // the washing comes in when it rains, or when the wind is typhoon-strong
  g.getWorldQuaternion(WASH_Q);WASH_V.set(windX,0,windZ).applyQuaternion(WASH_Q.invert());   // the wind as the washing line sees it: only the part across the line swings the cloth out
  const fl=Math.min(.28,.03+windS*.03),sp=2+windS*.35;
  for(const pv of g.userData.cloth||[]){const lean=Math.max(-1.1,Math.min(1.1,WASH_V.x*.1));pv.rotation.z=lean+Math.sin(carClock*sp+pv.userData.ph)*fl;pv.rotation.x=Math.sin(carClock*sp*.7+pv.userData.ph*2)*fl*.4;}}
for(const n of people){const A=!n.hidden&&n.phase==='at'&&ACT[n.act];if(A&&A.type==='sunsetpic'){if(n.sunPicAt!==day){n.sunPicAt=day;stats.sunPics=(stats.sunPics||0)+1;}   // someone photographing the sunset from the pier
    if(!n.sunSaid&&!n.react&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<8){n.sunSaid=true;const L=n.like>=2?['你也來看夕陽啊？我拍一張傳給你！','今天的夕陽好紅喔，你看！']:['哇……今天的夕陽好漂亮，我要拍下來。','喀嚓！嗯……再拍一張好了。','這條街最美的就是這個時候了。'];react(n,L[Math.floor(Math.random()*L.length)],2.8,null);if(n.like>=2)sunSend(n);}continue;}
  if(n.sunPicAt===day)n.sunPicDay=day;if(n.sunSaid)n.sunSaid=false;}
for(const n of people){const A=!n.hidden&&n.phase==='at'&&ACT[n.act],mural=A&&A.type==='mural',step=A&&A.label==='坐在公寓門口的台階上';
  if(!mural&&!step){n.muralSaid=false;continue;}if(n.muralSaid||n.react||Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>(step?5:8))continue;
  n.muralSaid=true;const L=step?STEP_LINES:MURAL_LINES[n.o.kid?1:0];react(n,L[Math.floor(Math.random()*L.length)],2.8,null);stats[step?'stepTalk':'muralTalk']=(stats[step?'stepTalk':'muralTalk']||0)+1;}}
function hoseSpray(lx,lz){const now=performance.now()/1000;   // whoever is in the stream of water reacts: on a hot summer day it is fun, otherwise they are cross
  for(const n of people){if(n.hidden||n.lie||(n.sprayAt&&now-n.sprayAt<20))continue;const dx=n.pos.x-pos.x,dz=n.pos.z-pos.z,a=dx*lx+dz*lz,side=Math.abs(dx*lz-dz*lx);
    if(a<.6||a>5||side>.9)continue;n.sprayAt=now;const hot=seasonIdx===1&&clock>=11&&clock<17&&!rainOn;
    if(hot){n.need.fun=Math.min(1,(n.need.fun||0)+.15);n.like=Math.min(5,n.like+.1);n.mood=Math.min(1,n.mood+.05);react(n,n.o.kid?'哇哈哈，好涼！再噴我！':'哇，好涼快！大熱天這樣剛剛好。',2.4,'wave');stats.hoseFun=(stats.hoseFun||0)+1;}
    else{n.like=Math.max(-5,n.like-.25);n.mood=Math.max(0,n.mood-.05);react(n,seasonIdx===3?'好冰！冬天還拿水噴人，太過分了吧！':'喂！不要噴我啦，衣服都濕了！',2.6,'glare');stats.hoseOops=(stats.hoseOops||0)+1;}
    break;}}
function hoseStep(dt,t){for(const w of hoseWet){w.k=Math.max(0,w.k-dt/30);w.m.material.opacity=.62*w.k;w.m.scale.setScalar(w.r*(.6+.4*w.k));w.m.visible=w.k>.01;}
  if(!hoseOn){if(hoseG)hoseG.visible=false;return;}const c=hoseOn.c;
  if(!hoseG){hoseG=new THREE.Group();hoseG.drops=[];const wm=new THREE.MeshBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.7,depthWrite:false});
    for(let i=0;i<16;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.045,6,4),wm);hoseG.add(d);hoseG.drops.push(d);}hoseG.foam=[];
    for(let i=0;i<14;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.07+.04*((i*5)%3),8,6),foamMat);hoseG.foam.push(f);}scene.add(hoseG);}
  if(hoseG.foamOn!==c){hoseG.foam.forEach((f,i)=>{if(f.parent)f.parent.remove(f);f.position.set(-1.4+2.8*((i*.37)%1),1+.3*((i*.61)%1),-.65+1.3*((i*.83)%1));c.g.add(f);});hoseG.foamOn=c;}
  hoseOn.t+=dt;let T=hoseOn.t;const away=Math.hypot(pos.x-c.x,pos.z-c.z)>9||ride;
  if(away){hoseOn=null;hoseG.visible=false;hoseG.foam.forEach(f=>f.visible=false);say('你走開了，水管自己捲回去。車子只洗了一半。');return;}
  const lx=-Math.sin(yaw),lz=-Math.cos(yaw),dc=Math.max(1,Math.hypot(c.x-pos.x,c.z-pos.z)),cx=(c.x-pos.x)/dc,cz=(c.z-pos.z)/dc,hit=lx*cx+lz*cz>Math.cos(.6)||dc<2.2;   // the water goes where you face; only spray on the car counts
  if(!hit){hoseOn.t=Math.max(0,hoseOn.t-dt);T=hoseOn.t;hoseOn.miss=(hoseOn.miss||0)+dt;if(hoseOn.miss>1.2&&!hoseOn.told){hoseOn.told=1;say('水噴到地上了：轉過去對準車子沖。');}}else hoseOn.miss=0;
  hoseG.visible=true;const ax=pos.x+lx*.35,az=pos.z+lz*.35,ay=1.05+(jumpY||0),bx=hit?c.x:pos.x+lx*Math.min(dc,4.5),bz=hit?c.z:pos.z+lz*Math.min(dc,4.5),by=hit?1.15:0;   // from your hands to the car (or the ground), with a sag in the middle
  hoseG.drops.forEach((d,i)=>{const u=((i/16)+T*1.6)%1;d.position.set(ax+(bx-ax)*u,ay+(by-ay)*u+Math.sin(u*Math.PI)*.55,az+(bz-az)*u);d.scale.setScalar(.7+.6*Math.sin(t*19+i));d.visible=third||u>.22;});   // in first person the drops right at your eyes would look huge
  const fk=T<1.6?T/1.6:T<2.6?1:Math.max(0,1-(T-2.6)/.6);hoseG.foam.forEach((f,i)=>{f.visible=fk>.04;f.scale.setScalar(fk*(.8+.3*Math.sin(t*3+i)));});   // soap builds up, then rinses off
  if(!hit)hoseSpray(lx,lz);   // spraying off the car: a neighbour standing in the way gets wet
  wetPatch(hit?c.x:bx,hit?c.z:bz,dt*.45);   // water running off the car, or pooling where it hits the ground
  hoseOn.snd=(hoseOn.snd||0)-dt;if(hoseOn.snd<=0){hoseOn.snd=.5;noise(.5,1800,.7,.05);}
  if(T>=3.2){hoseOn=null;hoseG.visible=false;hoseG.foam.forEach(f=>f.visible=false);carDirt=0;showDirt();sparkle(c.x,c.z,c.h);stam=Math.max(0,stam-.1);stats.hoseWash=(stats.hoseWash||0)+1;say('你拉出水管，自己把車子刷得亮晶晶的！不用花錢，只是有點累。',true);}}
// the print tucked into the corner of the picture on their wall at home: a little drawing of them, in their own colours
const hungPhoto={};
function hangPhoto(n){if(hungPhoto[n.o.name])return true;const H=houses.find(h=>h.id===n.home);if(!H||!H.arts||!H.arts.length)return false;
  const k=Object.values(hungPhoto).filter(q=>q.H===H).length,A=H.arts[k%H.arts.length],c=document.createElement('canvas');c.width=96;c.height=128;const g=c.getContext('2d'),hex=v=>'#'+v.toString(16).padStart(6,'0');
  g.fillStyle='#fbf8f0';g.fillRect(0,0,96,128);const gr=g.createLinearGradient(0,6,0,100);gr.addColorStop(0,'#8cc4ec');gr.addColorStop(1,'#f3d9a8');g.fillStyle=gr;g.fillRect(6,6,84,94);
  g.fillStyle=hex(n.o.top);g.beginPath();g.ellipse(48,104,30,26,0,Math.PI,0);g.fill();
  g.fillStyle=hex(n.o.skin);g.beginPath();g.arc(48,52,17,0,7);g.fill();
  g.fillStyle=hex(n.o.hair);g.beginPath();g.arc(48,48,18,Math.PI*1.02,-.02);g.fill();if(n.o.long){g.fillRect(30,46,6,26);g.fillRect(60,46,6,26);}
  g.fillStyle='#2a1a14';g.fillRect(41,52,3,3);g.fillRect(52,52,3,3);g.strokeStyle='#8a3a2a';g.lineWidth=2;g.beginPath();g.arc(48,58,6,.25,Math.PI-.25);g.stroke();
  g.fillStyle='#4a3a30';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText(n.o.name,48,121);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.267),new THREE.MeshStandardMaterial({map:t,roughness:.7,color:0xcfcfcf}));
  m.rotation.set(0,Math.PI,k%2?-.14:.14);m.position.set(k%2?-.24:.24,1.2,-.045);A.add(m);hungPhoto[n.o.name]={H,m};stats.photoHung=Object.keys(hungPhoto).length;return true;}
function syncPhotos(){const PT=stats.portraits||{};for(const k in PT)if(PT[k]===2){const n=people.find(m=>m.o.name===k);if(n)hangPhoto(n);}}
// a print of the photo you took of them: they keep it, and like you a little more
function givePhoto(n){stats.portraits[n.o.name]=2;stats.photoGift=(stats.photoGift||0)+1;n.like=Math.min(5,n.like+.5);n.mood=Math.min(1,n.mood+.1);
  const line=n.o.kid?'哇！是我耶！我要拿給爸爸媽媽看！':n.o.playful>.55?'哈哈，我笑得好開心！要貼在冰箱上。':n.like>=3?'拍得真好，謝謝你。我會好好收著。':'喔…謝謝，拍得還不錯嘛。';
  showTalk(n,line);react(n,line,2.4,'wave');sfxCoin();const hung=hangPhoto(n);say('你把照片送給了'+n.o.name+'。'+n.o.name+'很開心，更喜歡你了。'+(hung?'照片會夾在'+n.o.name+'家牆上那幅畫的角落。':''),true);}
function washHelp(n){closeTalk();n.washHelp=day;canvas.style.transition='opacity .45s';canvas.style.opacity=0;   // you grab a sponge: the job is done in half the time, and they are pleased
  setTimeout(()=>{canvas.style.opacity=1;stam=Math.max(0,stam-.1);n.like=Math.min(5,n.like+.5);addRep(1);stats.washHelp=(stats.washHelp||0)+1;
    if(n.goal&&n.goal.id==='washcar')endGoal(n,true);{const P=parked.find(q=>q.owner===n);if(P&&!P.away)sparkle(P.c.g.position.x,P.c.g.position.z,P.c.g.rotation.y);}react(n,n.like>=3?'兩個人洗快多了！車子亮晶晶的，謝啦！':'哇，謝謝你幫忙！洗得好乾淨。',2.4,'wave');
    say('你拿起海綿幫'+n.o.name+'把車子洗得亮晶晶的。'+n.o.name+'更喜歡你了，名聲 +1。',true);},520);}
function doLift(n,P,D){liftDay=day;closeTalk();const far=Math.abs(D[1]-pos.x);sfxDoor(pos.x,pos.z);canvas.style.transition='opacity .45s';canvas.style.opacity=0;
  setTimeout(()=>{let z=5.1;if(D[2]!=null)z=D[2];else for(const c of[5.1,4.8,14.2,14.6,5.5])if(!blocked(D[1],c,.3)){z=c;break;}
    pos.x=D[1];pos.z=z;vel.x=vel.z=0;clock=(clock+.04+far*.0015)%24;envDirty=true;n.like=Math.min(5,n.like+.2);stats.lifts=(stats.lifts||0)+1;sfxDoor(pos.x,pos.z);canvas.style.opacity=1;
    say(n.o.name+'開車把你載到'+D[0]+'，揮揮手就開回家了。不用錢——朋友真好！（一天一次）');},520);}
function sickTalk(n){if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>3.4){say('太遠了，走到床邊再跟'+n.o.name+'說話。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent=n.o.name+' 🤒';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(bag.soup){p.textContent='咳咳…是你啊。我感冒了，頭好暈，沒辦法起來…';
    add('我帶了熱湯給你',()=>{bag.soup=false;n.sick=Math.min(n.sick,1.2);n.like=Math.min(5,n.like+1.5);n.mood=Math.min(1,n.mood+.3);rep=Math.min(20,rep+1);stats.soup=(stats.soup||0)+1;sfxCoin();el.hidden=true;
      say(n.o.name+'：「熱湯！好香…喝下去整個人都暖起來了。謝謝你特地來看我，我很快就會好的。」（好感 +1.5，名聲 +1）');});}
  else{p.textContent='咳咳…我感冒了，今天沒辦法出門。喉嚨好痛，好想喝一碗熱熱的湯…';add('我去幫你買',()=>{el.hidden=true;say('公園的小吃攤有賣熱湯（$15）。買到再回來找'+n.o.name+'。');});}
  add('好好休息',()=>{el.hidden=true;});}
function talk(n){
  if(n.faint&&!ride){faintTalk(n);return;}
  if(n.sick>0&&!ride){sickTalk(n);return;}
  if(wallet.held&&wallet.n===n&&!ride&&!n.lie){if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>3.4){say('太遠了，走近一點再把錢包還給'+n.o.name+'。');return;}walletGive(n);return;}
  if(n.lie||ride||n.react&&!n.react.talk){notify(n,'greet');return;}          // asleep, or busy reacting to something: just a wave
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>3.4){say('太遠了，走近一點再跟'+n.o.name+'說話。');return;}
  if(n.like<=-4){showTalk(n,'我不想跟你說話。你上次那樣對我。',[['對不起',()=>{n.like+=.5;showTalk(n,'…下次小心一點。',[['好',closeTalk]]);}],['走開',closeTalk]]);return;}
  n.like=Math.min(5,n.like+.15);                                            // just stopping to talk helps a little
  showTalk(n,rep<=-4?'我不想跟你說話。你最近太誇張了。':n.like>=3?'嗨，老朋友！今天好嗎？':n.mood>.6?'嗨！有什麼事嗎？':n.mood>.38?'嗯？':'…什麼事？');
}
// --- the shop ---
const shopOpen=()=>people.some(n=>!n.hidden&&ACT[n.act]&&ACT[n.act].type==='serve'&&n.phase==='at');
const GOODS=[['飲料',20,()=>{drinks++;}],['手電筒',60,()=>{bag.flashlight=true;},()=>bag.flashlight],['雨傘',50,()=>{bag.umbrella=true;},()=>bag.umbrella],['滑板',120,()=>{bag.board=true;},()=>bag.board],['好釣竿',90,()=>{bag.rod=true;},()=>bag.rod],['風箏',40,()=>{bag.kite=true;},()=>bag.kite],['空拍機',150,()=>{bag.drone=true;actKey='';},()=>bag.drone],
  ['家裡的盆栽',40,()=>{decorOwn.plant=1;showDecor();},()=>!homeOwned||decorOwn.plant],['家裡的掛畫',60,()=>{decorOwn.art=1;showDecor();},()=>!homeOwned||decorOwn.art],['家裡的金魚缸',90,()=>{decorOwn.tank=1;showDecor();},()=>!homeOwned||decorOwn.tank],['家裡的立燈',70,()=>{decorOwn.lamp=1;showDecor();},()=>!homeOwned||decorOwn.lamp],['家裡的單人沙發',80,()=>{decorOwn.chair=1;showDecor();},()=>!homeOwned||decorOwn.chair],
  ['狗餅乾（一包 3 塊，給小黃吃）',15,()=>{dogTreats+=3;},()=>dogTreats>=9],
  ['麵包屑（一袋 5 把，給鴿子吃）',8,()=>{crumbs+=5;},()=>crumbs>=15]];   // new things go at the end: a parcel on order remembers its place in this list
// a good name gets you a discount at the counter; a bad one costs you extra
const shopOff=()=>rep>=10?.8:rep>=5?.9:rep<=-4?1.2:1;
// --- street-corner hire bikes: three docks. Pay to unlock one, ride it anywhere, and park it at any dock with a free slot to give it back ---
const HIRE_BASE=5,HIRE_STEP=2,HIRE_MAX=40,HIRE_LOST=15;
let hireSeenT=-1e9,hire=null,hireT=0,hireMade=false,hireLife=0,hireFullSaid=0;
const hireBike=()=>rides.find(r=>r.share),nowH=()=>day*24+clock;
function hireFee(){if(!hire)return 0;if(hire.job)return nowH()-hire.t0>3?HIRE_MAX:0;   // a rebalancing job: the ride is free, but only for three hours
  const m=(nowH()-hire.t0)*60;return Math.min(HIRE_MAX,(hire.pass?0:HIRE_BASE)+Math.max(0,Math.ceil((m-60)/30))*HIRE_STEP);}
function hireSlot(D,k){const o=(k-1)*.8;return[D.x+Math.sin(D.h)*o,D.z+Math.cos(D.h)*o];}
function hireShow(){if(!hireMade)return;for(const D of BIKE_DOCKS)D.bikes.forEach((b,k)=>{b.visible=k<D.n;});}
function hireMake(){hireMade=true;const tm=bikeMesh(false),orange=new THREE.MeshStandardMaterial({color:0xff8a1f});cur=scene;tm.g.traverse(q=>{if(q.isMesh&&q.material.color&&q.material.color.getHex()===0xff5fa8)q.material=orange;});tm.g.position.set(0,0,0);tm.g.rotation.set(0,0,0);
  const bg=flatBake(tm.g);scene.remove(tm.g);
  const tmp=new THREE.Group(),bx=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c}));m.position.set(x,y,z);tmp.add(m);};   // drawn with the bikes pointing along +x
  bx(.07,.07,2.6,0x8a9099,.78,.42,0);[-1.2,-.4,.4,1.2].forEach(z=>bx(.07,.42,.07,0x8a9099,.78,.21,z));bx(.3,1.35,.14,0xff8a1f,.78,.675,1.62);bx(.32,.3,.16,0xf4f1e8,.78,1.12,1.62);bx(2.1,.03,3.6,0xb9bcc2,.05,.015,.15);
  const dg=flatBake(tmp);
  for(const D of BIKE_DOCKS){const g=new THREE.Group();g.position.set(D.x,0,D.z);g.rotation.y=D.h;scene.add(g);const dm=new THREE.Mesh(dg,farLit);dm.castShadow=dm.receiveShadow=true;g.add(dm);
    D.bikes=[-1,0,1].map(k=>{const b=new THREE.Mesh(bg,farLit);b.castShadow=true;b.position.set(0,0,k*.8);g.add(b);return b;});
    const hit=new THREE.Mesh(new THREE.BoxGeometry(2,1.4,3.5),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(.1,.7,.15);g.add(hit);interact.push(hit);hit.userData={get tip(){return hireTip(D);},act:()=>{hireMenu(D);}};D.g=g;}
  hireShow();}
function hireTip(D){return hire?'街角單車'+D.name+'：把租的車騎到這裡停好、下車，就會自動還車（'+(D.n<DOCK_CAP?'有空位':'現在停滿了')+'）':D.n>0?'點一下：租一台街角單車（'+D.name+'還有 '+D.n+' 台；先付 $'+HIRE_BASE+' 騎 1 小時，之後每半小時 $'+HIRE_STEP+'）':'街角單車'+D.name+'：現在沒有車可以租';}
function hireRent(D){if(ride)return'先下車再租。';if(Math.hypot(pos.x-D.x,pos.z-D.z)>4.5)return'走近一點才能租車。';if(hire)return'你已經租了一台街角單車，先把它還回任何一站。';if(D.n<=0)return'🚲 '+D.name+'現在沒有車可以租，別站可能還有。';if(hirePassDay!==day&&cash<HIRE_BASE)return'租車要先付 $'+HIRE_BASE+'，你的錢不夠。';
  const r=hireBike();D.n--;const s=hireSlot(D,D.n);const pass=hirePassDay===day,pre=pass?0:HIRE_BASE;cash-=pre;sfxCoin();r.away=false;r.x=s[0];r.z=s[1];r.h=D.h;r.v=0;r.g.position.set(r.x,0,r.z);r.g.rotation.set(0,r.h,0);r.g.visible=true;hire={t0:nowH(),from:D.id,paid:pre,out:false,pass};stats.hires=(stats.hires||0)+1;hireShow();
  return'🚲 嗶！'+D.name+'的街角單車解鎖了（'+(pass?'一日票：第一個小時免費':'先付 $'+HIRE_BASE+'，可以騎 1 小時')+'）。走到橘色的車旁邊按 F 騎上去，先按 S 倒退離開欄杆；騎到任何一站停好、下車，就會自動還車。';}
// a job for the bike company: one dock has plenty and another is nearly empty, so ride one across (twice a day at most)
const HIRE_PASS=12;let hirePassDay=-1;
function hirePass(){if(hirePassDay===day)return'你已經有今天的一日票了。';if(cardShort(HIRE_PASS))return'一日票要 $'+HIRE_PASS+'，你的錢不夠。';cash-=HIRE_PASS;hirePassDay=day;stats.hirePass=(stats.hirePass||0)+1;sfxCoin();return'🎫 買好了！今天每次租街角單車，第一個小時都免費（超過的時間一樣每半小時 $'+HIRE_STEP+'）。';}
let hireJobDay=-1,hireJobN=0;
function hireJob(D,T2){if(ride)return'先下車。';if(Math.hypot(pos.x-D.x,pos.z-D.z)>4.5)return'走近一點。';if(hire)return'你手上已經有一台街角單車了。';if(D.n<=0)return'🚲 '+D.name+'現在沒有車。';if(hireJobDay===day&&hireJobN>=2)return'今天已經幫忙調度兩次了，明天再來。';
  if(hireJobDay!==day){hireJobDay=day;hireJobN=0;}hireJobN++;const r=hireBike();D.n--;const s=hireSlot(D,D.n);r.away=false;r.x=s[0];r.z=s[1];r.h=D.h;r.v=0;r.g.position.set(r.x,0,r.z);r.g.rotation.set(0,r.h,0);r.g.visible=true;hire={t0:nowH(),from:D.id,paid:0,out:false,job:{to:T2.id,pay:20}};hireShow();
  return'🚲 打工開始：把這台橘色的車騎到'+T2.name+'停好（不用付租金）。送到給 $20，1 小時內送到再加 $10。手機的清單可以帶路。';}
function hireMenu(D){if(hire||ride||Math.hypot(pos.x-D.x,pos.z-D.z)>4.5){say(hire?hireTip(D):hireRent(D));return;}
  const T2=D.n>=2?BIKE_DOCKS.filter(d=>d!==D&&d.n<=1).sort((a,b)=>a.n-b.n)[0]:null;const job=T2&&!(hireJobDay===day&&hireJobN>=2),pass=hirePassDay===day;if(D.n<=0){say(hireRent(D));return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='街角單車 '+D.name;const p=document.createElement('p');p.textContent=(job?'這一站車比較多，'+T2.name+'快沒車了。要幫忙騎一台過去嗎？':D.name+'還有 '+D.n+' 台車。')+(pass?'你有今天的一日票。':'');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{el.hidden=true;fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  add(pass?'租一台（一日票：第一個小時免費）':'租一台自己騎（$'+HIRE_BASE+' 起）',()=>say(hireRent(D)));if(!pass)add('買今天的一日票（$'+HIRE_PASS+'：今天每次租車，第一個小時都免費）',()=>say(hirePass()));if(job)add('打工：把一台車騎到'+T2.name+'（$20，1 小時內送到再加 $10）',()=>say(hireJob(D,T2)));add('不用了',()=>{});}
function hireAway(){const r=hireBike();r.away=true;r.v=0;r.x=0;r.z=400;r.g.position.set(0,0,400);r.g.visible=false;}
function hireBack(D,lost){if(hire.job){const J=hire.job,mins=Math.round((nowH()-hire.t0)*60),ok=!lost&&D.id===J.to,fast=ok&&mins<=60,pay=ok?J.pay+(fast?10:0):0;
    if(lost)cash=Math.max(0,cash-HIRE_LOST);else if(ok){cash+=pay;stats.hireJobs=(stats.hireJobs||0)+1;stats.hireJobPay=(stats.hireJobPay||0)+pay;}
    D.n=Math.min(DOCK_CAP,D.n+1);hireAway();hire=null;hireShow();sfxCoin();
    say(lost?'🚲 要調度的車太久沒送到，工作人員自己來牽走了，扣你 $'+HIRE_LOST+'。':ok?'🚲 調度完成！車送到'+D.name+'了，工錢 $'+pay+(fast?'（送得很快，多 $10）。':'。'):'🚲 你把車停到'+D.name+'了，可是要送的是'+BIKE_DOCKS[J.to].name+'，這次沒有工錢。');return;}
  const fee=hireFee()+(lost?HIRE_LOST:0),extra=Math.max(0,fee-hire.paid),mins=Math.round((nowH()-hire.t0)*60);cash=Math.max(0,cash-extra);const bonus=!lost&&D.n===0&&D.id!==hire.from?3:0;if(bonus){cash+=bonus;stats.hireBonus=(stats.hireBonus||0)+bonus;}   // bringing a bike to an empty dock earns a little thank-you
  D.n=Math.min(DOCK_CAP,D.n+1);hireAway();stats.hireSpent=(stats.hireSpent||0)+fee;if(!lost)stats.hireBack=(stats.hireBack||0)+1;hire=null;hireShow();sfxCoin();
  say(lost?'🚲 你租的街角單車太久沒還，工作人員把它牽回'+D.name+'了：租金 $'+(fee-HIRE_LOST)+' 加上調度費 $'+HIRE_LOST+'。':'🚲 還車成功（'+D.name+'）：騎了 '+mins+' 分鐘，一共 $'+fee+(extra>0?'（再付 $'+extra+'）。':'。')+(bonus?'這一站剛好沒車，謝謝你補車，回饋 $'+bonus+'。':''));}
function hireStep(dt){if(!hireMade)hireMake();if(hire&&ride&&ride.share)hire.out=true;hireT-=dt;if(hireT>0)return;hireT=.3;
  if(nowH()>hireLife){hireLife=nowH()+rnd(.8,2);const D=BIKE_DOCKS[Math.floor(Math.random()*BIKE_DOCKS.length)],tot=BIKE_DOCKS.reduce((s,d)=>s+d.n,0);   // the docks have a life of their own: someone takes one, someone brings one back (never at the dock you are standing by)
    if(Math.hypot(pos.x-D.x,pos.z-D.z)>25&&clock>6.5&&clock<22&&!(D.id===0&&D.n>0&&D.n<DOCK_CAP)){const up=D.n<=0?1:D.n>=DOCK_CAP?-1:Math.random()<.5?1:-1;
      if(up>0?tot<6&&(!hire||BIKE_DOCKS.some(d=>d!==D&&d.n<DOCK_CAP)||D.n+1<DOCK_CAP):tot>3){D.n+=up;hireShow();}}}
  {const HR=cyclists.find(c=>c.hireRider),D=BIKE_DOCKS[0],farMe=Math.hypot(pos.x-D.x,pos.z-D.z)>30;   // the park dock is the real thing: when a visitor takes a bike you can meet them riding it up and down the main street, and it is back in the dock when they are done (they only set off and come back while you are not close enough to see the swap)
    if(HR&&!HR.out){if(nowH()>HR.next&&D.n>0&&farMe&&dark<.6&&rain<.3&&clock>7&&clock<18.5){HR.out=true;D.n--;hireShow();HR.dir=Math.random()<.5?1:-1;HR.x=D.x;HR.v=0;HR.back=nowH()+rnd(1.5,3.5);stats.hireRiders=(stats.hireRiders||0)+1;}}
    else if(HR&&nowH()>HR.back&&farMe&&Math.abs(HR.x-D.x)<3&&D.n<DOCK_CAP&&(!hire||D.n+1<DOCK_CAP||BIKE_DOCKS.some(d=>d!==D&&d.n<DOCK_CAP))){HR.out=false;D.n++;hireShow();HR.next=nowH()+rnd(1,3);HR.x=200;HR.m.g.visible=false;HR.tag.hidden=true;}}
  if(!hire)return;const r=hireBike();
  if(!hire.warned&&hire.job&&(nowH()-hire.t0)*60>=50){hire.warned=true;say('🚲 再 10 分鐘就超過 1 小時了，快把車送到'+BIKE_DOCKS[hire.job.to].name+'才有多的 $10。');}
  if(!hire.warned&&(nowH()-hire.t0)*60>=50&&hireFee()<=HIRE_BASE){hire.warned=true;say('🚲 街角單車：再 10 分鐘就滿 1 小時了，之後每半小時多 $'+HIRE_STEP+'。');}
  if(ride===r){hire.out=true;const now=performance.now();if(Math.abs(r.v)>1&&now-hireSeenT>40000){const n=people.find(q=>!q.hidden&&!q.react&&!q.lie&&!q.guard&&q.phase!=='go'&&q.goal&&q.goal.id!=='sleep'&&!roomAt(q.pos.x,q.pos.z)&&Math.hypot(q.pos.x-r.x,q.pos.z-r.z)<7);   // someone standing outside notices the orange bike
      if(n){hireSeenT=now;stats.hireSeen=(stats.hireSeen||0)+1;react(n,n.o.kid?'橘色腳踏車好帥！':['喔，你也騎街角單車啊！','街角單車很方便吧，我上次也租過。','騎慢一點喔，記得還車！'][stats.hireSeen%3],2,'wave');}}return;}
  if(hireFee()>=HIRE_MAX){hireBack(BIKE_DOCKS.find(d=>d.n<DOCK_CAP)||BIKE_DOCKS[hire.from],true);return;}
  if(!hire.out)return;const D=BIKE_DOCKS.find(d=>Math.hypot(r.x-d.x,r.z-d.z)<2.8);if(!D)return;
  if(D.n<DOCK_CAP)hireBack(D);else if(performance.now()-hireFullSaid>15000){hireFullSaid=performance.now();say('🚲 '+D.name+'停滿了，沒有空位。請把車還到別站。');}}
const hireSave=()=>{const r=hireBike();const HR=cyclists.find(c=>c.hireRider);return{n:BIKE_DOCKS.map(d=>Math.min(DOCK_CAP,d.n+(d.id===0&&HR&&HR.out?1:0))),r:hire?{t0:hire.t0,from:hire.from,paid:hire.paid,out:hire.out?1:0,x:r.x,z:r.z,h:r.h,job:hire.job||null,pass:hire.pass?1:0}:null,j:[hireJobDay,hireJobN,hirePassDay]};};
function hireLoad(o){o=o||{};{const HR=cyclists.find(c=>c.hireRider);if(HR&&HR.out){HR.out=false;HR.x=200;HR.m.g.visible=false;HR.tag.hidden=true;}}BIKE_DOCKS.forEach((d,i)=>{d.n=Array.isArray(o.n)&&o.n[i]!=null?Math.max(0,Math.min(DOCK_CAP,o.n[i]|0)):[2,1,2][i];});const r=hireBike(),q=o.r;
  if(Array.isArray(o.j)){hireJobDay=o.j[0]|0;hireJobN=o.j[1]|0;hirePassDay=o.j[2]==null?-1:o.j[2]|0;}else{hireJobDay=-1;hireJobN=0;hirePassDay=-1;}
  if(q&&typeof q.t0==='number'){hire={t0:q.t0,from:q.from|0,paid:q.job?0:q.paid==null?HIRE_BASE:q.paid,out:!!q.out,pass:!!q.pass,job:q.job&&typeof q.job.to==='number'&&BIKE_DOCKS[q.job.to]?{to:q.job.to,pay:q.job.pay||20}:null};r.away=false;r.x=q.x;r.z=q.z;r.h=q.h||0;r.v=0;r.g.position.set(r.x,0,r.z);r.g.rotation.set(0,r.h,0);r.g.visible=true;}else{hire=null;hireAway();}hireShow();}
// --- a share in the shop: pay once to be the shopkeeper's partner. Every neighbour who really finishes shopping counts, and next morning you get a cut for each of them ---
// --- the Saturday fishing contest: 9 to 12, you against three neighbours; the biggest single catch (by what the shop would pay for it) wins.
//     The neighbours' catches are settled when the results are read out at noon. A board stands at the foot of the pier all morning. ---
const DERBY_PRIZE=[80,40,20],DERBY_POOL=[[8,'一條小魚'],[15,'一條鯛魚'],[15,'一條鯛魚'],[30,'一條大魚'],[30,'一條大魚'],[35,'一隻章魚']];
let derbyBest=0,derbyName='',derbyBestDay=-1,derbyDone=-1,derbyAnn=-1,derbySign=null,derbyWins=0;
const derbyDay=()=>day%7===6,derbyOn=()=>derbyDay()&&clock>=9&&clock<12&&!typhoonNow(),derbyMine=()=>derbyBestDay===day?derbyBest:0;
let derbyRC=null,derbyRCDay=-1;function derbyRivals(){if(derbyRC&&derbyRCDay===day)return derbyRC;derbyRCDay=day;return derbyRC=derbyRivals0();}   // worked out once a day
function derbyRivals0(){const A=people.filter(n=>n.home>=0&&!n.o.kid&&!n.guard&&!n.visitor&&!n.o.job).sort((a,b)=>((a.o.name.charCodeAt(0)*7+day*13)%31)-((b.o.name.charCodeAt(0)*7+day*13)%31)).slice(0,3);
  return A.map((n,i)=>{const F=DERBY_POOL[(n.o.name.charCodeAt(0)+n.o.name.length*3+day*5+i)%DERBY_POOL.length];return{n,name:n.o.name,v:F[0],f:F[1]};});}
function derbyCatch(F){if(!derbyOn()||F[1]<=derbyMine())return'';derbyBest=F[1];derbyName=F[0];derbyBestDay=day;return' 🎣 釣魚比賽：這是你今天最大的一條（$'+F[1]+'）！中午 12 點公布名次。';}
function derbyResult(){derbyDone=day;const R=derbyRivals(),mine=derbyMine(),L=R.map(r=>({name:r.name,v:r.v,f:r.f,n:r.n}));if(mine>0)L.push({name:'你',v:mine+.5,f:derbyName,me:true});   // a tie goes to you
  L.sort((a,b)=>b.v-a.v);const at=L.findIndex(q=>q.me),txt=L.slice(0,3).map((q,i)=>'第 '+(i+1)+' 名 '+q.name+'（'+q.f+'）').join('、');
  if(at<0){say('🎣 釣魚比賽結束！'+txt+'。你這次沒有釣到魚，下星期六再來。');return;}
  const pay=at<3?DERBY_PRIZE[at]:0;cash+=pay;stats.derbies=(stats.derbies||0)+1;if(at===0){derbyWins++;addRep(2);}if(pay)sfxCoin();
  for(const q of R){if(q.n.hidden||Math.hypot(q.n.pos.x-pos.x,q.n.pos.z-pos.z)>12||q.n.react)continue;react(q.n,at===0?'哇，你釣到的最大！恭喜！':'下次再比一次！',2.2,null);break;}
  say('🎣 釣魚比賽結束！'+txt+'。'+(at===0?'你是第一名！獎金 $'+pay+'，名聲 +2。':at<3?'你是第 '+(at+1)+' 名，獎金 $'+pay+'。':'你是第 '+(at+1)+' 名，這次沒有獎金。'));}
function derbyStep(){const on=derbyDay()&&clock>=6&&clock<12.5&&!typhoonNow();
  if(on&&!derbySign){const cv=document.createElement('canvas');cv.width=128;cv.height=160;const g=cv.getContext('2d');g.fillStyle='#1f6fa8';g.fillRect(0,0,128,160);g.strokeStyle='#fff4d6';g.lineWidth=6;g.strokeRect(7,7,114,146);g.fillStyle='#fff4d6';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('釣魚',64,58);g.fillText('比賽',64,104);g.font='bold 22px sans-serif';g.fillText('9 - 12 點',64,138);
    const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;const m=new THREE.MeshStandardMaterial({map:tx,roughness:.8}),G=new THREE.Group();
    for(const sd of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.66,.03),m);b.position.set(0,.34,sd*.11);b.rotation.x=-sd*.3;b.castShadow=true;G.add(b);}G.scale.setScalar(1.3);G.position.set(WORLD.pier.x0-.9,0,WORLD.pier.z1+1.3);scene.add(G);derbySign=G;}
  if(derbySign)derbySign.visible=on;
  if(derbyOn()&&derbyAnn!==day){derbyAnn=day;say('🎣 今天是星期六！早上 9 點到 12 點有釣魚比賽：到海邊、碼頭或開船出去釣魚，釣到最大的一條就贏（第一名 $'+DERBY_PRIZE[0]+'）。中午公布名次。');}
  if(derbyDay()&&clock>=12&&derbyDone!==day&&!typhoonNow()&&(derbyAnn===day||derbyBestDay===day))derbyResult();}
const derbySave=()=>({b:derbyBest,n:derbyName,bd:derbyBestDay,dn:derbyDone,an:derbyAnn,w:derbyWins});function derbyLoad(o){o=o||{};derbyBest=o.b||0;derbyName=o.n||'';derbyBestDay=o.bd!=null?o.bd:-1;derbyDone=o.dn!=null?o.dn:-1;derbyAnn=o.an!=null?o.an:-1;derbyWins=o.w||0;}
// --- a message in a bottle: each morning a bottle washes up on the beach with a riddle in it; the riddle names a place on the street
//     where a little tin is hidden under a small red cross on the ground. One riddle at a time; a day later the note gets a plainer hint. ---
const TRE_SPOTS=[[19.5,17.5,'坐下來看花的長椅，往後面找一找。','公園的長椅後面'],[19.2,22.5,'球飛進圈圈的地方，正下方。','公園的籃框下面'],
  [-10.1,28.4,'巷子裡，太陽永遠不下山的那面牆前面。','後巷的壁畫前面'],[-25,14.3,'車子比誰快的地方，格子旗的腳邊。','計時賽起點的旗子旁邊'],
  [29.2,14.6,'車子肚子餓的時候來的地方，機器的後面。','加油機的後面'],[41.5,18.3,'賣東西的店往東走，最大的那棵樹下。','夕陽商店東邊的樹下'],
  [-8.7,4.7,'大馬路北邊，會吐出冰飲料的箱子旁邊。','北邊人行道的販賣機旁邊'],[46.6,39.6,'往南的公車等人的地方，站牌的後面。','旁邊街的公車站後面']];
const TRE_SHORE=[-18,-6,4,10,27,34];let treSpot=-1,treNoteDay=-1,treCount=0,treMade=null,treNearSaid=false,treGot=0;
const treBottleOn=()=>treSpot<0&&treNoteDay!==day&&clock>=6,treBottleAt=()=>[TRE_SHORE[(day*5+2)%TRE_SHORE.length],-11.4],trePrize=()=>30+((treSpot*3+treCount)%5)*10;
function treMake(){const B=new THREE.Group(),glass=new THREE.MeshStandardMaterial({color:0x3f9f6a,emissive:0x1d5a3a,roughness:.25,transparent:true,opacity:.88}),inv=new THREE.MeshBasicMaterial({visible:false});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.26,10),glass),neck=new THREE.Mesh(new THREE.CylinderGeometry(.03,.05,.12,8),glass),cork=new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,.05,8),new THREE.MeshStandardMaterial({color:0xb98a55})),note=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.18,8),new THREE.MeshBasicMaterial({color:0xf4ead2}));
  neck.position.y=.19;cork.position.y=.27;const tilt=new THREE.Group();tilt.add(body,neck,cork,note);tilt.rotation.z=1.25;tilt.position.y=.12;tilt.scale.setScalar(1.45);B.add(tilt);
  const bh=new THREE.Mesh(new THREE.BoxGeometry(.9,.6,.9),inv);bh.position.y=.3;B.add(bh);bh.userData={tip:'點一下：撿起沖上岸的瓶子',act:()=>{const m=treTake();if(m)say(m);}};interact.push(bh);scene.add(B);
  const X=new THREE.Group(),red=new THREE.MeshBasicMaterial({color:0xb5382c});for(const r of [.785,-.785]){const m=new THREE.Mesh(new THREE.BoxGeometry(.5,.02,.09),red);m.rotation.y=r;m.position.y=.03;X.add(m);}
  const xh=new THREE.Mesh(new THREE.BoxGeometry(1,.5,1),inv);xh.position.y=.25;X.add(xh);xh.userData={tip:'點一下：把記號下面挖開看看',act:()=>{const m=treDig();if(m)say(m);}};interact.push(xh);scene.add(X);treMade={B,X};}
function treStep(){if(!treMade)treMake();const {B,X}=treMade;
  if(treBottleOn()){const [x,z]=treBottleAt();B.position.set(x,0,z);B.visible=Math.hypot(pos.x-x,pos.z-z)<70;}else{B.position.y=-50;B.visible=false;}
  if(treSpot>=0){const S=TRE_SPOTS[treSpot],d=Math.hypot(pos.x-S[0],pos.z-S[1]);X.position.set(S[0],0,S[1]);X.visible=d<9||(drone.on&&Math.hypot(drone.x-S[0],drone.z-S[1])<28);                    // the cross only shows once you are close: you have to work out where to look
    if(d<1.8&&!ride&&!treNearSaid){treNearSaid=true;say('地上有一個小小的紅色 ✕ 記號……點一下把它挖開。');}}else{X.position.y=-50;X.visible=false;treNearSaid=false;}}
function treNote(){if(treSpot<0)return;const S=TRE_SPOTS[treSpot],el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🍾 瓶中信';const p=document.createElement('p');
  p.textContent='瓶子裡有一張捲起來的紙條：「'+S[2]+'」'+(day>treNoteDay?'（想了一天，你覺得應該是在'+S[3]+'。）':'')+' 到那裡找地上的紅色 ✕ 記號。';el.append(h,p);
  const b=document.createElement('button');b.type='button';b.textContent='把紙條收好';b.onclick=()=>{el.hidden=true;canvas.focus({preventScroll:true});};el.appendChild(b);}
function treTake(){if(!treBottleOn())return'';const [x,z]=treBottleAt();if(ride)return'先下車，再走過去撿。';if(Math.hypot(pos.x-x,pos.z-z)>3.2)return'走近一點才撿得到瓶子。';
  treSpot=(day*3+treCount)%TRE_SPOTS.length;treNoteDay=day;treNearSaid=false;stats.bottles=(stats.bottles||0)+1;sfxCoin();treNote();return'';}
function treDig(){if(treSpot<0)return'';const S=TRE_SPOTS[treSpot];if(ride)return'先下車，再走過去挖。';if(Math.hypot(pos.x-S[0],pos.z-S[1])>2.6)return'走近一點才挖得到。';
  const k=trePrize();cash+=k;treGot+=k;treCount++;treSpot=-1;sfxCoin();const it=trePick(),fresh=!treKeep[it];treKeep[it]=(treKeep[it]||0)+1;const have=Object.keys(treKeep).length,full=fresh&&have===TRE_ITEMS.length;if(full){cash+=150;stats.treFull=1;}
  const n=people.find(n=>!n.hidden&&!n.lie&&!n.react&&n.goal&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<8);if(n)react(n,n.o.kid?'哇！是寶藏嗎？給我看給我看！':'咦，你挖到什麼好東西？',2.2,null);
  return'🎁 找到了！土裡有一個小鐵盒，裡面有 $'+k+'，還有一個「'+it+'」'+(fresh?'【新的！收藏 '+have+'/'+TRE_ITEMS.length+'】':'（這個你已經有了）')+'。'+(full?'八樣小東西全部收集完成！大獎 $150！':'')+(treNoteDay===day?'明天早上再去沙灘看看有沒有新的瓶子。':'沙灘上說不定又有新的瓶子了。');}
// every tin also holds a little keepsake: eight kinds to collect (mostly a new one each time, now and then a double), and a prize for the full set
const TRE_ITEMS=['舊硬幣','玻璃彈珠','生鏽的小鑰匙','貝殼項鍊','泛黃的老照片','小錫兵','船錨徽章','藏寶圖的一角'];let treKeep={};
function trePick(){const no=TRE_ITEMS.filter(q=>!treKeep[q]);if(no.length&&treCount%4!==0)return no[(day+treCount)%no.length];return TRE_ITEMS[(day*3+treCount)%TRE_ITEMS.length];}   // treCount has already been counted up: the 4th, 8th... tin may hold a double
function treShow(){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong'),have=Object.keys(treKeep).length;h.textContent='🎁 尋寶收藏（'+have+'/'+TRE_ITEMS.length+'）';const p=document.createElement('p');
  p.textContent=TRE_ITEMS.map(q=>treKeep[q]?'✓ '+q+(treKeep[q]>1?' ×'+treKeep[q]:''):'？？？').join('　')+'。'+(TRE_ITEMS.some(q=>treKeep[q]>1)?'有多的可以在聊天時送給鄰居，每個人最喜歡的不一樣。':'')+(have===TRE_ITEMS.length?'全部收集完成了！':'照瓶中信的謎語挖到小鐵盒，裡面就會有。八樣收集完有大獎 $150。');el.append(h,p);
  const b=document.createElement('button');b.type='button';b.textContent='關掉';b.onclick=()=>{el.hidden=true;canvas.focus({preventScroll:true});};el.appendChild(b);}
// doubles are for giving away: everyone on the street has one keepsake they like best (children are fond of marbles and tin soldiers)
const treFav=n=>n.o.kid?TRE_ITEMS[n.o.name.charCodeAt(0)%2?1:5]:TRE_ITEMS[(n.o.name.charCodeAt(0)*7+n.o.name.charCodeAt(n.o.name.length-1)*3+n.o.name.length)%TRE_ITEMS.length];
const treSpare=n=>{const D=TRE_ITEMS.filter(q=>treKeep[q]>1);if(!D.length)return null;const f=treFav(n);return D.includes(f)?f:D[0];};
function treGift(n){const it=treSpare(n);if(!it){showTalk(n,'咦？你不是說有東西要給我嗎？');return;}const fav=it===treFav(n);treKeep[it]--;n.like=Math.min(5,n.like+(fav?2.5:1));n.mood=Math.min(1,n.mood+(fav?.3:.12));if(fav)addRep(1);
  stats.treGifts=(stats.treGifts||0)+1;if(fav)stats.treFavs=(stats.treFavs||0)+1;n.treSaw=n.treSaw||{};n.treSaw[it]=1;
  showTalk(n,fav?(n.o.kid?'哇——'+it+'！我最想要這個了！謝謝你！':'這是……'+it+'？我從小就想要一個，真的要給我嗎？謝謝你！'):(n.o.kid?'給我的嗎？謝謝！':'喔，'+it+'，挺有意思的，謝謝你。')+'（其實我比較喜歡'+treFav(n)+'。）');}
// a child who finds the bottle first keeps it for the day: ask for a look (a friend just hands it over; otherwise a drink buys it)
let treKid=null,treKidDay=-1;const treKidHas=n=>treKid===n.o.name&&treKidDay===day&&treSpot<0;
function treKidTake(n){if(!treBottleOn())return;treKid=n.o.name;treKidDay=day;treNoteDay=day;stats.bottleLost=(stats.bottleLost||0)+1;react(n,'哇！瓶子裡面有紙條耶！',2.2,null);
  if(!roomAt(pos.x,pos.z)||Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<40)say('👀 '+n.o.name+'在沙灘上撿到今天的瓶子，拿走了。去問問看能不能借你看。',true);}
function treGive(n,line){treKid=null;treSpot=(day*3+treCount)%TRE_SPOTS.length;treNoteDay=day;treNearSaid=false;stats.bottles=(stats.bottles||0)+1;stats.bottleAsk=(stats.bottleAsk||0)+1;sfxCoin();
  showTalk(n,line+' 紙條上寫著：「'+TRE_SPOTS[treSpot][2]+'」',[['謝謝你！',closeTalk]]);}
function treAsk(n){if(!treKidHas(n)){showTalk(n,'瓶子？我沒有瓶子啊。');return;}
  if(n.like>=1){n.like=Math.min(5,n.like+.2);treGive(n,'好啊，給你！上面的字我看不太懂。');return;}
  if(drinks>0){drinks--;n.like=Math.min(5,n.like+1);treGive(n,'用飲料換？成交！');return;}
  showTalk(n,'嗯……這是我撿到的耶。你拿一罐飲料來跟我換好不好？',[['好，我去買',closeTalk]]);}
const treSave=()=>({s:treSpot,d:treNoteDay,c:treCount,g:treGot,k:treKid,kd:treKidDay,i:treKeep});function treLoad(o){treSpot=o&&o.s>=0&&o.s<TRE_SPOTS.length?o.s:-1;treNoteDay=o&&o.d!=null?o.d:-1;treCount=o&&o.c||0;treGot=o&&o.g||0;treKid=o&&o.k||null;treKeep={};if(o&&o.i)for(const q of TRE_ITEMS)if(o.i[q]>0)treKeep[q]=o.i[q];treKidDay=o&&o.kd!=null?o.kd:-1;treNearSaid=false;}
// --- the cash machine (夕陽儲蓄機) outside the shop: put money in, take it out; every morning the account grows by 1% (at most $20).
//     Neighbours use it too, one at a time: if somebody is standing at it you wait your turn. ---
const BANK_AT=[31.6,15.75],BANK_RATE=.01,BANK_CAP=20;let bank=0,bankGot=0,bankYest=0,bankOpenT=-1e9;
const bankUser=()=>people.find(n=>n.act==='atm1'&&n.want==='atm1'&&n.phase==='at'&&!n.hidden);
const bankBusy=()=>{const el=$('talk');return !el.hidden&&!!el.firstChild&&el.firstChild.textContent==='🏧 夕陽儲蓄機';};                       // you have the menu open: nobody walks up behind you
const bankNear=()=>!ride&&Math.hypot(pos.x-BANK_AT[0],pos.z-BANK_AT[1])<3.2;
function bankTip(){const u=bankUser();return u?u.o.name+'正在用提款機，等一下再來':'點一下：用提款機（身上 $'+cash+'，戶頭 $'+bank+'）';}
function bankPut(k){k=Math.min(Math.floor(k),cash);if(k<=0)return'你身上沒有錢可以存。';cash-=k;bank+=k;stats.bankIn=(stats.bankIn||0)+1;stats.bankTop=Math.max(stats.bankTop||0,bank);sfxCoin();return'🏧 存了 $'+k+'。戶頭現在有 $'+bank+'，明天早上會多 $'+bankDue()+' 利息。';}
function bankTake(k){k=Math.min(Math.floor(k),bank);if(k<=0)return'戶頭裡沒有錢可以領。';bank-=k;cash+=k;stats.bankOut=(stats.bankOut||0)+1;sfxCoin();return'🏧 領了 $'+k+'。戶頭還有 $'+bank+'，身上有 $'+cash+'。';}
function bankDue(){return Math.min(BANK_CAP,Math.floor(bank*BANK_RATE));}
function bankDayEnd(){const k=bankDue();bankYest=k;if(!k)return'';bank+=k;bankGot+=k;stats.bankTop=Math.max(stats.bankTop||0,bank);return' 🏦 戶頭利息 +$'+k+'（戶頭有 $'+bank+'）。';}
function bankMenu(){const u=bankUser();if(ride){say('先下車，再走過去用提款機。');return;}if(!bankNear()){say('走近一點才能用提款機。');return;}
  if(power.out){say('⚡ 停電了，提款機的螢幕是黑的，不能存錢也不能領錢。電來了再來吧。');return;}
  if(u){say(u.o.name+'正在用提款機，排在後面等一下。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;bankOpenT=performance.now();const h=document.createElement('strong');h.textContent='🏧 夕陽儲蓄機';const p=document.createElement('p');
  p.textContent='身上 $'+cash+'，戶頭 $'+bank+'。戶頭裡的錢每天早上多 1%（存滿 $100 才有 $1，一天最多 $'+BANK_CAP+'）。'+(bankGot?'到現在一共拿到 $'+bankGot+' 利息。':'');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{el.hidden=true;const m=fn();if(m){say(m);bankMenu();}canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(cash>=50)add('存 $50',()=>bankPut(50));if(cash>=200)add('存 $200',()=>bankPut(200));if(cash>0)add('身上的 $'+cash+' 全部存進去',()=>bankPut(cash));
  if(bank>=50)add('領 $50',()=>bankTake(50));if(bank>=200)add('領 $200',()=>bankTake(200));if(bank>0)add('戶頭的 $'+bank+' 全部領出來',()=>bankTake(bank));add('離開',()=>'');}
let atmSaidT=-1e9;function atmDone(n){n.atmDay=day;stats.atmSeen=(stats.atmSeen||0)+(Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<9?1:0);
  if(Math.hypot(pos.x-n.pos.x,pos.z-n.pos.z)<7&&!roomAt(pos.x,pos.z)&&performance.now()-atmSaidT>30000){atmSaidT=performance.now();say(n.o.name+'：「'+['領好了，等一下去買東西。','這個月要省一點花了……','好了，換你用吧！'][(day+n.o.name.length)%3]+'」',true);}}
const BANK_FEE=3;function bankWire(k){if(bank<k+BANK_FEE)return'戶頭的錢不夠轉 $'+k+'（還要 $'+BANK_FEE+' 手續費）。';bank-=k+BANK_FEE;cash+=k;stats.bankWire=(stats.bankWire||0)+1;sfxCoin();return'📱 從戶頭轉了 $'+k+' 到身上（手續費 $'+BANK_FEE+'）。戶頭還有 $'+bank+'。';}
function bankPhone(line){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🏦 行動銀行';const p=document.createElement('p');
  p.textContent=(line?line+' ':'')+'身上 $'+cash+'，戶頭 $'+bank+'，明天早上利息 +$'+bankDue()+'。用手機把錢從戶頭轉到身上，每次手續費 $'+BANK_FEE+'；到提款機領不用手續費，存錢也要到提款機。';el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  for(const k of [50,200])if(bank>=k+BANK_FEE)add('轉 $'+k+' 到身上（手續費 $'+BANK_FEE+'）',()=>bankPhone(bankWire(k)));
  add('📈 夕陽街小股市'+(stkValue()?'（股票值 $'+stkValue()+'）':''),()=>stkMenu());
  add('📍 帶我去提款機',()=>{el.hidden=true;setWaypoint(BANK_AT[0],BANK_AT[1]-1.2,'提款機');});add('關掉',()=>{el.hidden=true;});}
// someone waiting behind you while you have the machine's menu open: a polite word first, then they give up and come back later
let bankNagT=0,bankNagN=0;const bankQueue=()=>people.find(n=>n.act==='atmQ1'&&n.want==='atmQ1'&&n.phase==='at'&&!n.hidden);
function bankStep(dt){if(!bankBusy()){bankNagT=0;bankNagN=0;return;}const q=bankQueue();if(!q||q.react)return;bankNagT+=dt;
  if(bankNagN===0&&bankNagT>6){bankNagN=1;react(q,q.o.patience<.5?'欸，你好了沒？後面有人在等耶。':'不好意思，你用好了嗎？',2.2,null);stats.atmHog=(stats.atmHog||0)+1;}
  else if(bankNagN===1&&bankNagT>20){bankNagN=2;react(q,'我等一下再來好了……',2,null,()=>{q.cool.atmQ=.6;q.cool.atm=.5;q.resume=null;endGoal(q,false);});}}
const bankSave=()=>({b:bank,g:bankGot,y:bankYest});function bankLoad(o){bank=o&&o.b>0?Math.floor(o.b):0;bankGot=o&&o.g||0;bankYest=o&&o.y||0;}
// --- aerial photos for the shop's postcard rack: once a day, three places to photograph from the air. Fly the drone over the yellow beam,
//     at least 10 metres up, and hold it steady for a moment: click. Paid per photo, and a little more for the set. ---
const AIR_SPOTS=[['碼頭',20.2,-18],['公園的籃球場',19.2,22.5],['夕陽商店',34.5,19.6],['街尾的賽車旗',-25,14.3],['南邊的公車站',46.6,39.6],['沙灘淋浴間',-13.5,-8.2],['彩繪牆',-10.1,28.4],['加油機',28,13.5]],AIR_PAY=25,AIR_BONUS=25,AIR_HIGH=10;
let airJob=null,airDay=-1,airBeams=null,airHintAt=-1e9;
const airPick=()=>{const k=(day*3+1)%AIR_SPOTS.length;return [0,3,5].map(d=>(k+d)%AIR_SPOTS.length);};
const airCan=()=>!!bag.drone&&!airJob&&airDay!==day;
function airStart(){if(!bag.drone){say('要先有空拍機（夕陽商店賣 $150）。');return;}if(airJob){say('空拍工作還沒做完：還要拍'+airJob.left.map(i=>AIR_SPOTS[i][0]).join('、')+'。');return;}
  if(airDay===day){say('今天的空拍工作做過了，明天小芳會再想三個地方。');return;}
  airDay=day;airJob={left:airPick(),hold:0,pay:0};sfxBell();stats.airStarts=(stats.airStarts||0)+1;
  say('📸 小芳想做夕陽街的明信片，請你從空中拍三個地方：'+airJob.left.map(i=>AIR_SPOTS[i][0]).join('、')+'。走到附近、放出空拍機（8），飛到黃色光柱上面、高度 '+AIR_HIGH+' 公尺以上，停穩一下就會拍。每張 $'+AIR_PAY+'，三張拍完再加 $'+AIR_BONUS+'。');}
function airMake(){airBeams=[];for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,34,10,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,2.1,.4),transparent:true,opacity:.28,fog:false,side:THREE.DoubleSide,depthWrite:false}));m.visible=false;scene.add(m);airBeams.push(m);}}
const airText=()=>'空拍工作：還要拍'+airJob.left.map(i=>AIR_SPOTS[i][0]).join('、');
function airStep(dt){if(!airBeams)airMake();const J=airJob;airBeams.forEach((m,i)=>{const S=J&&AIR_SPOTS[J.left[i]];m.visible=!!S;if(S)m.position.set(S[1],17,S[2]);});if(!J)return;
  if(day!==airDay){airJob=null;say('昨天的空拍工作過期了。今天可以再接新的。',true);return;}
  if(!drone.on){J.hold=0;return;}const D=drone,k=J.left.findIndex(i=>Math.hypot(D.x-AIR_SPOTS[i][1],D.z-AIR_SPOTS[i][2])<7);if(k<0){J.hold=0;return;}
  const now=performance.now(),hint=t=>{if(now-airHintAt>5000){airHintAt=now;say(t,true);}};
  if(D.y<AIR_HIGH){J.hold=0;hint('再飛高一點（'+AIR_HIGH+' 公尺以上）才拍得到全景。');return;}
  if(Math.hypot(D.vx,D.vz,D.vy)>2.5){J.hold=0;hint('就是這裡！放開按鍵，讓空拍機停穩一下。');return;}
  J.hold+=dt;if(J.hold<1.2)return;J.hold=0;const S=AIR_SPOTS[J.left.splice(k,1)[0]];J.pay+=AIR_PAY;cash+=AIR_PAY;stCash=cash;noise(.06,3200,1.5,.25);tone(1760,.06,.12,'square');sfxCoin();stats.airShots=(stats.airShots||0)+1;
  if(J.left.length){say('📸 喀嚓！拍到'+S[0]+'了（+$'+AIR_PAY+'）。還要拍：'+J.left.map(i=>AIR_SPOTS[i][0]).join('、')+'。');return;}
  cash+=AIR_BONUS;stCash=cash;airJob=null;stats.airJobs=(stats.airJobs||0)+1;addRep(1);sfxBell();
  say('📸 喀嚓！三張都拍好了，一共賺到 $'+(J.pay+AIR_BONUS)+'（含全套獎金 $'+AIR_BONUS+'）。小芳：「好漂亮，明信片一定很好賣！」（名聲 +1）明天還有新的地方要拍。');}
const airSave=()=>({d:airDay,l:airJob?airJob.left:null,p:airJob?airJob.pay:0});
function airLoad(o){airJob=null;airDay=-1;if(o){airDay=o.d==null?-1:o.d;if(Array.isArray(o.l)&&o.l.length&&airDay===day){const l=o.l.filter(i=>Number.isInteger(i)&&i>=0&&i<AIR_SPOTS.length).slice(0,3);if(l.length)airJob={left:l,hold:0,pay:o.p||0};}}}
// --- the little stock board in the banking app: three local businesses. Prices move once a day, at midnight, on what the day was like:
//     the ice-cream van does well on a dry day and badly on a wet one, the umbrella works the other way round, the shop likes weekends.
//     Bought and sold from your account. Prices always drift back towards normal, so nothing runs away. ---
const STK=[{k:'ice',name:'阿冰冰淇淋車',base:20,why:'晴天賣得好，下雨天沒人買'},{k:'bro',name:'晴雨傘行',base:15,why:'下雨天大家搶著買傘，晴天沒生意'},{k:'shp',name:'夕陽商店',base:40,why:'比較穩，週末人多會漲一點'}],STK_MAX=40;
let stk={p:STK.map(S=>S.base),ch:[0,0,0],own:[0,0,0],paid:[0,0,0],wet:0,all:0,note:''};
const stkValue=()=>STK.reduce((a,S,i)=>a+stk.own[i]*stk.p[i],0);
function stkStep(dt){stk.all+=dt;if(rainOn)stk.wet+=dt;}
function stkDayEnd(){const wet=stk.all>20?stk.wet/stk.all:0,rainy=wet>.3,dry=wet<.08,we=isWeekend(),winter=seasonIdx===3,old=stk.p.slice();   // called just after the day has turned: `day` is already the new one
  const mv=[rainy?-rnd(.08,.14):dry?rnd(.05,.11)-(winter?.06:0):rnd(-.03,.03),rainy?rnd(.08,.15):dry?-rnd(.04,.09):rnd(-.03,.03),(we?rnd(.01,.04):rnd(-.02,.025))-(rainy?.01:0)];
  STK.forEach((S,i)=>{let q=stk.p[i]*(1+mv[i]);q+=(S.base-q)*.1;q=Math.max(S.base*.45,Math.min(S.base*2.2,q));stk.p[i]=Math.max(1,Math.round(q));stk.ch[i]=stk.p[i]-old[i];});
  stk.note=rainy?'昨天下了很多雨':dry?'昨天是大晴天':'昨天天氣普通';stk.wet=0;stk.all=0;
  if(!stk.own.some(v=>v>0))return'';return' 📈 股市（'+stk.note+'）：'+STK.map((S,i)=>stk.own[i]?S.name+' $'+stk.p[i]+'（'+(stk.ch[i]>=0?'+':'')+stk.ch[i]+'）':'').filter(Boolean).join('、')+'。';}
function stkBuy(i,n){const S=STK[i],cost=stk.p[i]*n;if(stk.own[i]+n>STK_MAX)return'一家最多只能有 '+STK_MAX+' 股。';if(bank<cost)return'戶頭的錢不夠（'+n+' 股要 $'+cost+'，戶頭只有 $'+bank+'）。先到提款機存錢。';
  bank-=cost;stk.own[i]+=n;stk.paid[i]+=cost;stats.stkBuys=(stats.stkBuys||0)+n;sfxCoin();return'買了 '+n+' 股'+S.name+'，花 $'+cost+'。';}
function stkSell(i){const S=STK[i],n=stk.own[i];if(!n)return'你沒有'+S.name+'的股票。';const got=stk.p[i]*n,gain=got-stk.paid[i];bank+=got;stk.own[i]=0;stk.paid[i]=0;stats.stkGain=(stats.stkGain||0)+gain;stats.stkSells=(stats.stkSells||0)+1;stats.bankTop=Math.max(stats.bankTop||0,bank);sfxCoin();
  return'賣掉 '+n+' 股'+S.name+'，拿回 $'+got+'（'+(gain>=0?'賺 $'+gain:'賠 $'+(-gain))+'），錢進戶頭了。';}
function stkMenu(line){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='📈 夕陽街小股市';const p=document.createElement('p');
  p.textContent=(line?line+' ':'')+'戶頭 $'+bank+'，股票現在值 $'+stkValue()+'。價錢每天半夜變一次'+(stk.note?'（'+stk.note+'）':'')+'。'+STK.map((S,i)=>S.name+' $'+stk.p[i]+(stk.ch[i]?'（'+(stk.ch[i]>0?'▲':'▼')+Math.abs(stk.ch[i])+'）':'')+(stk.own[i]?'，你有 '+stk.own[i]+' 股（買的時候共 $'+stk.paid[i]+'）':'')+'：'+S.why).join('；')+'。';el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  STK.forEach((S,i)=>{for(const n of [1,5])if(bank>=stk.p[i]*n&&stk.own[i]+n<=STK_MAX)add('買 '+n+' 股'+S.name+' $'+stk.p[i]*n,()=>stkMenu(stkBuy(i,n)));if(stk.own[i])add('賣掉全部'+S.name+'（'+stk.own[i]+' 股，$'+stk.own[i]*stk.p[i]+'）',()=>stkMenu(stkSell(i)));});
  add('回行動銀行',()=>bankPhone());add('關掉',()=>{el.hidden=true;});}
const stkSave=()=>({p:stk.p,c:stk.ch,o:stk.own,d:stk.paid,w:Math.round(stk.wet),a:Math.round(stk.all),n:stk.note});
function stkLoad(o){stk={p:STK.map(S=>S.base),ch:[0,0,0],own:[0,0,0],paid:[0,0,0],wet:0,all:0,note:''};if(!o||!Array.isArray(o.p))return;const num=(a,i,lo,hi,d)=>{const v=a&&+a[i];return v>=lo&&v<=hi?Math.round(v):d;};
  STK.forEach((S,i)=>{stk.p[i]=num(o.p,i,1,S.base*3,S.base);stk.ch[i]=num(o.c,i,-99,99,0);stk.own[i]=num(o.o,i,0,STK_MAX,0);stk.paid[i]=stk.own[i]?num(o.d,i,0,1e5,0):0;});stk.wet=+o.w||0;stk.all=+o.a||0;stk.note=typeof o.n==='string'?o.n.slice(0,12):'';}
// --- your bank card: where the till takes cards (shops, the kiosk, vending machines, the bus, taxis, the pump, the town hall), whatever your pocket
//     is short of comes straight out of your account. Street stalls, the ice-cream van and the busker's hat are cash only. ---
function cardShort(c){if(cash>=c)return false;const need=c-cash;
  if(power.out){stats.cardDown=(stats.cardDown||0)+1;setTimeout(()=>say('⚡ 停電了，刷卡機沒有電，只能付現金（身上有 $'+cash+'）。'),1200);return true;}   // a blackout: the card reader is dead too
  if(bank<need)return true;bank-=need;cash+=need;stCash=cash;stats.cardPays=(stats.cardPays||0)+1;stats.cardSum=(stats.cardSum||0)+need;sfxCoin();
  setTimeout(()=>say('💳 身上的錢不夠，差的 $'+need+' 刷提款卡從戶頭付了（戶頭剩 $'+bank+'）。'),1200);return false;}
const cashOnlyHint=c=>cash<c&&cash+bank>=c?'（這裡只收現金。你戶頭裡有 $'+bank+'，可以先去商店旁的提款機領。）':'';
const SHARE_COST=400,SHARE_CUT=5,SHARE_MAX=150,PROMO_COST=20;let shopPartner=false,shopSales=0,shopYest=-1,shopYestPay=0,shopPromoDay=-1,shopSaidT=0;
function shopSold(n){shopSales++;if(shopPartner&&shopPromoDay===day&&!n.react&&performance.now()-shopSaidT>20000&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<14){shopSaidT=performance.now();
  react(n,n.o.kid?'今天糖果比較便宜耶！':['今天特賣，買到賺到！','特賣真划算，明天還有嗎？','便宜的時候多買一點。'][shopSales%3],2,'wave');}}
function shopDayEnd(){const k=shopSales;shopSales=0;if(!shopPartner)return'';const pay=Math.min(SHARE_MAX,k*SHARE_CUT);shopYest=k;shopYestPay=pay;if(!pay)return' 💼 夕陽商店昨天沒有客人，今天沒有分紅。';
  cash+=pay;stats.shopPaid=(stats.shopPaid||0)+pay;stats.shopBest=Math.max(stats.shopBest||0,k);sfxCoin();return' 💰 夕陽商店昨天來了 '+k+' 位客人，分給你 $'+pay+'。';}
function shareText(){return'今天到現在來了 '+shopSales+' 位客人（明天早上分你 $'+Math.min(SHARE_MAX,shopSales*SHARE_CUT)+'）。'+(shopYest>=0?'昨天 '+shopYest+' 位，分了 $'+shopYestPay+'。':'')+'到現在一共分到 $'+(stats.shopPaid||0)+'。'+(shopPromoDay===day?'今天正在特賣。':'');}
function shareBuy(){if(shopPartner)return'你已經是合夥人了。';if(rep<3)return'小芳：「入股啊……等街坊更認識你一點再說吧。」（名聲要 3 以上，現在是 '+rep+'）';if(cardShort(SHARE_COST))return'小芳：「入股要 $'+SHARE_COST+' 喔，你現在只有 $'+cash+'。」';
  cash-=SHARE_COST;shopPartner=true;stats.shopShare=1;sfxCoin();return'小芳：「太好了，合夥人！以後每一位來買東西的客人，我都分你 $'+SHARE_CUT+'，每天早上算給你。」';}
function sharePromo(){if(!shopPartner)return'';if(shopPromoDay===day)return'今天已經在特賣了。';if(cardShort(PROMO_COST))return'宣傳費要 $'+PROMO_COST+'，你的錢不夠。';cash-=PROMO_COST;shopPromoDay=day;stats.shopPromo=(stats.shopPromo||0)+1;sfxCoin();
  return'小芳在門口貼了「今日特賣」。今天街坊會比較想來逛。';}
let promoSign=null;   // the little red board by the shop door on a sale day
function promoSignStep(){const on=shopPartner&&shopPromoDay===day;if(!promoSign){if(!on)return;const SH=houses.find(h=>h.lot.tpl==='shop'),f=SH&&SH.front;if(!f)return;
  const cv=document.createElement('canvas');cv.width=128;cv.height=160;const g=cv.getContext('2d');g.fillStyle='#c4352b';g.fillRect(0,0,128,160);g.strokeStyle='#fff4d6';g.lineWidth=6;g.strokeRect(7,7,114,146);g.fillStyle='#fff4d6';g.font='bold 46px sans-serif';g.textAlign='center';g.fillText('今日',64,70);g.fillText('特賣',64,126);
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;const m=new THREE.MeshStandardMaterial({map:tx,roughness:.8}),G=new THREE.Group();
  for(const s of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.66,.03),m);b.position.set(0,.34,s*.11);b.rotation.x=-s*.3;b.castShadow=true;G.add(b);}
  G.position.set(f.x+f.dx*1.3+f.dz*1.3,0,f.z+f.dz*1.3-f.dx*1.3);G.scale.setScalar(1.2);G.rotation.y=Math.atan2(f.dx,f.dz);scene.add(G);promoSign=G;}
  promoSign.visible=on;}
const shareSave=()=>({p:shopPartner?1:0,s:shopSales,y:shopYest,yp:shopYestPay,pd:shopPromoDay});
function shareLoad(o){o=o||{};shopPartner=!!o.p;shopSales=o.s|0;shopYest=o.y==null?-1:o.y|0;shopYestPay=o.yp|0;shopPromoDay=o.pd==null?-1:o.pd|0;}
function shopMenu(line){
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;
  const h=document.createElement('strong');h.textContent='夕陽商店';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(!shopOpen()){p.textContent='店員不在，現在沒辦法結帳。小芳早上 9 點到晚上 8 點顧店。';add('好',()=>{el.hidden=true;});return;}
  const off=shopOff();p.textContent=line||'歡迎光臨！你有 $'+cash+'。'+(off<1?'你是街上的好鄰居，全部打 '+(off*10)+' 折！':off>1?'…你最近名聲不太好，東西貴兩成。':'')+'想買什麼？';
  for(const G of GOODS){if(G[3]&&G[3]())continue;const c=Math.round(G[1]*off);add(G[0]+' $'+c+(off<1?'（原價 $'+G[1]+'）':''),()=>{if(cardShort(c)){shopMenu('錢不夠喔。'+G[0]+'要 $'+c+'，你只有 $'+cash+'。');return;}
    cash-=c;G[2]();sfxCoin();actKey='';shopMenu('謝謝！'+G[0]+'給你。你還有 $'+cash+'。');});}
  for(const S of STORIES){if(quest||stats.done[S.id])continue;const who=S.who();if(!who)continue;add(S.menu,()=>{
    shopMenu(S.intro(who));const el2=$('talk');[...el2.querySelectorAll('button')].forEach(b=>b.remove());
    const mk=(t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;el2.appendChild(b);};
    mk('好，交給我！',()=>{quest={type:'story',S,who,reward:S.reward,i:0,steps:S.steps(who)};quest.text=quest.steps[0].text;el2.hidden=true;say('任務開始：'+quest.text+'。小雷達的橘點會帶路。');});
    mk('現在沒空',()=>{el2.hidden=true;});});break;}                                   // one story on offer at a time
  if(!shopPartner)add('💼 入股夕陽商店（$'+SHARE_COST+'，以後每位客人分你 $'+SHARE_CUT+'）',()=>{shopMenu(shareBuy());});
  else{add('📈 看看店裡的生意',()=>{shopMenu('小芳翻開帳本：'+shareText());});if(shopPromoDay!==day&&clock<18)add('📣 今天辦特賣（宣傳費 $'+PROMO_COST+'，客人會變多）',()=>{shopMenu(sharePromo());});}
  if(!quest&&clerkDay!==day&&clock<18.5)add('打工：幫小芳顧櫃台一個半小時（每天一次）',()=>{clerkDay=day;quest={type:'clerk',until:clock+1.5,served:0,earned:0,text:''};clerkText();el.hidden=true;
    say('小芳：「太好了，我腰好痠，正想休息一下！你站在櫃台後面，客人逛完會來結帳，幫他們結帳就好（按 F）。一位客人 $10，結滿 3 位再多 $15。」');});
  if(!quest&&paperDay!==day)add('打工：送報紙（每天一次）',()=>{const hs=houses.filter(h=>h.front&&h.lot.tpl!=='shop').sort(()=>Math.random()-.5).slice(0,5);
    paperDay=day;quest={type:'papers',left:hs,n:hs.length,got:0,until:performance.now()+170000,reward:0,text:''};paperQuest();el.hidden=true;
    say('送報紙：把報紙送到 '+hs.map(h=>h.no).join('、')+' 號門口，順序隨便。每家 $12；170 秒內全部送完再加 $40。騎腳踏車或溜滑板比較快。');});
  if(!quest&&PALLET)add('打工：幫小芳搬 3 箱貨到店後面（最多 $36）',()=>{if(!stockStart()){shopMenu('小芳：「門口現在堆不下，等一下再來搬。」');return;}el.hidden=true;
    say('小芳：「門口那 3 箱貨，幫我一箱一箱搬到店後面的棧板上。一箱 $8，一路都沒撞到東西再多給 $12。」');});
  if(quest&&quest.type==='stock')add('不搬了（剩下的小芳自己搬）',()=>{el.hidden=true;say(stockStop(false));});
  if(!quest)add('打工：幫鄰居搬家'+(carKind==='pickup'||carKind==='van'?'':'（要先有貨卡或廂型車）'),()=>{if(carKind!=='pickup'&&carKind!=='van'){shopMenu('搬家的箱子很多，轎車和掀背車放不下。把車停在加油機旁邊按 U，可以換成貨卡或廂型車（$320）。');return;}
    const hs=houses.filter(h=>h.front&&h.lot.tpl!=='shop').sort(()=>Math.random()-.5),A=hs[0],B=hs.find(h=>h!==A&&Math.hypot(h.front.x-A.front.x,h.front.z-A.front.z)>20)||hs[1],far=Math.hypot(B.front.x-A.front.x,B.front.z-A.front.z);
    quest={type:'move',from:A,to:B,house:A,stage:0,reward:Math.round(70+far*1.2),text:'',t0:0,dmg0:0,broke:false};moveQuest();el.hidden=true;
    say('小芳：「'+A.no+' 號有一批箱子要搬到 '+B.no+' 號。把你的'+CAR_SHOP[carKind][0]+'開到 '+A.no+' 號門口停好，他們會幫忙搬上車。路上開慢一點，撞到的話箱子會摔壞！」');});
  if(!quest)add('打工：幫忙送貨',()=>{const hs=houses.filter(h=>h.front&&h.lot.tpl!=='shop'),H=hs[Math.floor(Math.random()*hs.length)];
    const far=Math.hypot(H.front.x-pos.x,H.front.z-pos.z),secs=Math.round(25+far*1.6);                 // enough time on a bike, tight on foot
    quest={type:'parcel',house:H,until:performance.now()+secs*1000,secs,reward:30,text:''};parcelQuest();el.hidden=true;
    say('小芳：「麻煩把這個包裹送到 '+H.no+' 號門口，'+secs+' 秒內送到有獎金！」');});
  if(fishBag)add('賣掉釣到的魚 +$'+fishBag,()=>{cash+=fishBag;const v=fishBag;fishBag=0;sfxCoin();shopMenu('這些魚很新鮮！$'+v+' 給你。你現在有 $'+cash+'。');});
  add('不買了',()=>{el.hidden=true;});
}
// --- giving someone a lift ---
// Park your car next to them and they get in; drive to the place and stop, and they get out and pay you.
// a passenger who spots the kiosk on the way asks you to pull into the drive-thru: they treat you to a drink
function dtPax(q,n,car){if(q.dtDone||q.dtMiss||n.o.kid||n.like<0)return null;const d=Math.hypot(car.x-KIOSK.x,car.z-(KIOSK.z-1));
  if(!q.dtAsked){if(d<30&&clock>=7&&clock<22&&q.dest&&!/便利亭/.test(q.dest[0])){q.dtAsked=1;stats.paxDtAsk=(stats.paxDtAsk||0)+1;say('🥤 '+n.o.name+'：「'+(q.phone?'你特地跑來接我，一定要讓我請你！前面便利亭有得來速，停一下好不好？':'前面那間便利亭有得來速耶！停一下好不好？我請你喝飲料～')+'」（把車停在便利亭窗口旁邊，按 E）');return'ask';}return null;}
  if(d>45){q.dtMiss=1;say('🥤 '+n.o.name+'：「啊，開過頭了……沒關係，下次再請你！」');return'miss';}return null;}
// you wait in your car behind a neighbour at the drive-thru window: they say sorry, and a friend pays for your next drive-thru item
let dtPaid=null;
function dtPaidOk(){return!!dtPaid&&performance.now()<dtPaid.until;}
function dtQueue(n,P){if(P.dtQ)return false;P.dtQ=true;stats.dtQueue=(stats.dtQueue||0)+1;
  if(n.like>=2){dtPaid={who:n.o.name,until:performance.now()+120000};stats.dtPayFwd=(stats.dtPayFwd||0)+1;n.like=Math.min(5,n.like+.05);sfxHonk(P.c.g.position.x,P.c.g.position.z);
    say('🚗 '+n.o.name+'從車窗伸出手跟你揮一揮：「讓你等啦！你的那份我先付了，等一下跟小林說一聲就好～」（得來速下一樣東西免費，2 分鐘內有效）');}
  else say('🚗 '+n.o.name+'從車窗回頭點點頭：「不好意思，讓你等一下，馬上好～」');return true;}
function dtWalkUp(n,P){if(P.dtQ)return false;P.dtQ=true;stats.dtWalkUp=(stats.dtWalkUp||0)+1;
  if(n.like>=2&&!n.o.kid){drinks++;stats.dtGift=(stats.dtGift||0)+1;stats.dtGiftDay=day;stats.dtGiftWho=n.o.name;sfxCoin();say('🚗 '+n.o.name+'從車窗探出頭：「欸，你也在這裡！我多買了一罐冰紅茶，這罐給你～」（飲料 +1，放進背包）');}
  else say('🚗 '+n.o.name+'從車窗跟你點點頭：「你好～我買完就走，不會擋你太久。」');return true;}
function dtTreat(){const q=quest;if(!q||q.type!=='ride'||!q.in||!q.dtAsked||q.dtDone||q.dtMiss)return false;const n=q.from,am=clock<11;q.dtDone=1;if(am){stam=1;buzzUntil=performance.now()+90000;}else drinks++;n.like=Math.min(5,n.like+.2);n.mood=Math.min(1,n.mood+.05);stats.paxTreat=(stats.paxTreat||0)+1;sfxCoin();actKey='';saveGame();
  kioskMenu(am?n.o.name+'從副駕駛座把錢遞給小林：「兩杯熱咖啡，一杯給司機！早上要提提神～」（你喝了熱咖啡：接下來 90 秒跑步不太會累，一毛錢都沒花）':n.o.name+'從副駕駛座把錢遞給小林：「兩罐飲料，一罐給司機！謝謝你載我～」（飲料放進背包，你一毛錢都沒花）');return true;}
// a paying rider rates the ride: every knock takes 15% off the fare (three at most), and a smooth ride inside the time adds 20%
const farePar=q=>Math.round(25+Math.hypot(q.dest[1]-q.from.pos.x,q.dest[2]-q.from.pos.z)*.5);
function fareDrive(q,car){const now=performance.now()/1000;q.rideT=(q.rideT||0)+Math.min(2,now-(q.rideAt||now));q.rideAt=now;
  const hit=car.bumped>0;if(hit&&!q.hitNow){q.hits=(q.hits||0)+1;say('😣 '+q.from.o.name+'：「哎喲！撞到了啦。」');}q.hitNow=hit;}
function fareScore(q){const hits=q.hits||0,late=q.rideT>q.par,stars=Math.max(1,5-hits-(late?1:0)),money=hits?-Math.round(q.reward*.15*Math.min(3,hits)):late?0:Math.round(q.reward*.2);
  cash+=money;stats.fareStars=(stats.fareStars||0)+stars;stats.fareRated=(stats.fareRated||0)+1;
  return'評價 '+'★'.repeat(stars)+'☆'.repeat(5-stars)+'。'+(hits?'路上撞到 '+hits+' 次，車錢扣 $'+(-money)+'。':late?'開得很穩，可是有點慢，沒有快速獎金。':'又穩又快，多給你 $'+money+'！');}
function rideQuest(){const q=quest;if(!q||q.type!=='ride')return;const n=q.from,car=ride&&ride.kind==='car'?ride:null;
  if(!q.in&&q.phone){if(car&&!q.near&&Math.abs(car.v)<3&&Math.hypot(car.x-n.pos.x,car.z-n.pos.z)<14)q.near=1;   // close enough: now they walk over to the car
    if(car&&!q.waved&&!n.hidden&&Math.hypot(car.x-n.pos.x,car.z-n.pos.z)<22){q.waved=1;stats.phoneWave=(stats.phoneWave||0)+1;react(n,'在這裡！在這裡～',2.6,'wave');}   // they spot your car coming and wave you over
    if(n.hidden&&!n.riding){quest=null;if(waypoint&&/等你的/.test(waypoint.name)){waypoint=null;wpBeam.visible=false;}stats.phoneLiftBus=(stats.phoneLiftBus||0)+1;say('📱 '+n.o.name+'傳訊息給你：「公車來了，我先搭公車囉！還是謝謝你～」');return;}
    if(car&&Math.abs(car.v)<.6&&Math.hypot(car.x-n.pos.x,car.z-n.pos.z)<5.5){q.in=true;n.riding=true;n.hidden=true;n.root.visible=false;n.react=null;closeTalk();sfxDoor(car.x,car.z);if(waypoint&&/等你的/.test(waypoint.name)){waypoint=null;wpBeam.visible=false;}
      n.like=Math.min(5,n.like+.2);stats.phoneLiftPick=(stats.phoneLiftPick||0)+1;stats.phoneLiftDay=day;stats.phoneLiftWho=n.o.name;q.text='載'+n.o.name+'去'+q.dest[0]+'（到了就停車）';say(n.o.name+'上車了：「你真的來了！謝謝你特地來接我～去'+q.dest[0]+'。」');}
    return;}
  if(!q.in){if(q.lift&&(n.hidden||!car||Math.hypot(car.x-n.pos.x,car.z-n.pos.z)>25)){quest=null;if(!n.hidden)react(n,q.rain?'沒關係，我再躲一下好了。':'沒關係，我再等公車好了。',2.4);say(n.hidden?n.o.name+'坐公車走了。':q.rain?'你開走了，'+n.o.name+'繼續躲雨。':'你開走了，'+n.o.name+'繼續等公車。');
      if(q.rain&&!n.hidden&&rainOn&&freeAct(n,q.tree&&!storm?'treeWait':'shelter')){n.resume=null;setGoal(n,q.tree&&!storm?'treeWait':'shelter');}return;}   // back under the roof to wait it out
    if(n.hidden&&!n.riding){quest=null;say(n.o.name+'等不及先走了，任務取消。');return;}
    if(car&&Math.abs(car.v)<.6&&Math.hypot(car.x-n.pos.x,car.z-n.pos.z)<(q.lift?5.5:3.6)){q.in=true;n.riding=true;n.hidden=true;n.root.visible=false;n.react=null;closeTalk();sfxDoor(car.x,car.z);
      q.text='載'+n.o.name+'去'+q.dest[0]+'（到了就停車）';say(n.o.name+'上車了：「麻煩你了，去'+q.dest[0]+'。」');
      if(q.fare){q.par=farePar(q);q.text='載'+n.o.name+'去'+q.dest[0]+'（'+q.par+' 秒內到又不撞車，多給兩成）';}}
    return;}
  if(q.fare&&car)fareDrive(q,car);
  if(q.lift&&q.in&&car)liftDrive(q,n,car);if(q.lift)liftChat(q,n);if(car){radioPax(q,n);dtPax(q,n,car);}
  if(!car){n.riding=false;n.hidden=false;n.root.visible=true;n.phase='go';n.act=n.want;begin(n);quest=null;say('你下車了，'+n.o.name+'也下車自己走。任務取消。');return;}
  if(q.lift&&q.wantOut&&Math.abs(car.v)<.6){const fx=Math.cos(car.h),fz=-Math.sin(car.h);n.riding=false;n.hidden=false;n.root.visible=true;n.pos.set(car.x-fz*1.8,0,car.z+fx*1.8);n.phase='go';n.act=n.want;begin(n);sfxDoor(car.x,car.z);   // scared twice: they get out here and walk
    quest=null;n.like=Math.max(-2,n.like-1);stats.liftBail=(stats.liftBail||0)+1;n.react={say:'呼……我還是自己走過去好了。',t:2.8,pose:null};say(n.o.name+'下車自己走了，好像被你的開車嚇到了。');return;}
  if(Math.abs(car.v)<.6&&Math.hypot(car.x-q.dest[1],car.z-q.dest[2])<5){
    const fx=Math.cos(car.h),fz=-Math.sin(car.h);n.riding=false;n.hidden=false;n.root.visible=true;n.pos.set(car.x-fz*1.8,0,car.z+fx*1.8);n.phase='go';n.act=n.want;begin(n);
    quest=null;cash+=q.reward;if(q.fare)fares++;addRep(q.fare?1:2);n.like=Math.min(5,n.like+(q.fare?.5:2));n.mood=Math.min(1,n.mood+.2);sfxCoin();sfxDoor(car.x,car.z);n.react={say:'到了，謝謝你！',t:2.5,pose:'wave'};
    let tip='';const score=q.fare?fareScore(q):'';if(q.fare){if(carDirt<.25){const t=Math.max(2,Math.round(q.reward*.25));cash+=t;tip='車子乾淨又舒服，多給你 $'+t+' 小費！';}else if(carDirt>.7)tip='客人下車時拍了拍褲子：「你的車該洗了…」';
      if(q.radDone&&RADIO[radioIdx]===radioFav(n)){cash+=3;stats.radioTip=(stats.radioTip||0)+1;tip+='一路上都在放客人最喜歡的「'+radioName(radioFav(n))+'」，多給你 $3 點歌小費！';}}
    {const pk=parkKerb(car);if(pk&&pk.ok&&!pk.zebra&&pk.g>-.25&&pk.g<=.6&&pk.a<=10){stats.paxPark=(stats.paxPark||0)+1;   // pulled up neatly at the kerb: they step straight out onto the pavement
      if(q.fare){cash+=3;tip+='車子停得又貼又正，客人直接踩上人行道：「停得真好，下車好安全！」多給你 $3。';}else{n.like=Math.min(5,n.like+.1);say('🅿️ 你把車停得又貼又正，'+n.o.name+'一開門就踩上人行道，不用走到馬路上（好感 +0.1）。');}}}
    if((q.sigTurns||0)>=2){stats.paxSig=(stats.paxSig||0)+1;if(q.fare){cash+=2;tip+='一路上轉彎都有先打方向燈，客人說：「坐你的車好安心。」多給你 $2。';}else n.like=Math.min(5,n.like+.1);}   // you indicated before at least two turns on the way
    if(q.lift){stats.lifts=(stats.lifts||0)+1;const rough=q.scared||0;
      if(rough){n.like=Math.max(-2,n.like-.5*Math.min(2,rough)-.5);stats.liftRough=(stats.liftRough||0)+1;n.react={say:'到了…謝謝你。不過下次開慢一點，我心臟受不了。',t:3,pose:null};say('你把'+n.o.name+'載到'+q.dest[0]+'了。'+n.o.name+'下車時腳有點軟，好感少加了一點。');return;}
      if(q.smoothT>8){n.like=Math.min(5,n.like+.5);stats.liftSmooth=(stats.liftSmooth||0)+1;}
      if(n.like>=3)n.owesDrink=true;n.react={say:n.like>=3?'謝謝你！你真是好鄰居，下次請你喝飲料！':q.smoothT>8?'謝謝你！你開車好穩，坐起來好舒服。':'謝謝你順路載我！幫了大忙。',t:2.8,pose:'wave'};say('你把'+n.o.name+'載到'+q.dest[0]+'了。'+n.o.name+'很開心，更喜歡你了。');return;}
    say('任務完成！'+n.o.name+'下車了，給你 $'+q.reward+'。'+score+tip);}
}
// --- the snack stall in the park can become yours. Then every neighbour who eats there puts money in the till, and a trickle comes from passers-by while it is open; you call in to collect it. ---
let stallOwned=false,stallTill=0,stallClock=-1,stallSold=0;
function stallEarn(x){if(!stallOwned)return;stallTill=Math.min(250,stallTill+x);}
function stallStep(){if(stallClock<0){stallClock=clock;return;}const dh=(clock-stallClock+24)%24;stallClock=clock;if(!stallOwned||dh>1)return;
  if(clock>=10&&clock<20&&!rainOn)stallEarn(dh*8*(1+Math.max(0,rep)/20));}                          // passers-by: a little every hour it is open, more if people think well of you
let buzzUntil=0;
function clothesMenu(line){
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;
  const h=document.createElement('strong');h.textContent='夕陽商店 · 衣服區';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(!shopOpen()){p.textContent='店員不在，現在沒辦法結帳。小芳早上 9 點到晚上 8 點顧店。';add('好',()=>{el.hidden=true;});return;}
  const off=shopOff(),left=SHOP_WEAR.map((W,i)=>i).filter(i=>!wearOwned.includes(i));
  if(!left.length){p.textContent=line||'架上的衣服你全都買走了！回家點衣櫃左邊的門就能換著穿。';add('好',()=>{el.hidden=true;});return;}
  p.textContent=line||'買了會馬上穿上，之後在家裡的衣櫃也換得到。你有 $'+cash+'。'+(off<1?'好鄰居打 '+(off*10)+' 折！':off>1?'…你最近名聲不太好，貴兩成。':'');
  for(const i of left){const W=SHOP_WEAR[i],c=Math.round(W[5]*off);add(W[0]+' $'+c,()=>{if(cardShort(c)){clothesMenu('錢不夠喔。「'+W[0]+'」要 $'+c+'，你只有 $'+cash+'。');return;}
    cash-=c;wearOwned.push(i);wear(WEAR_FREE+i);railSync();sfxCoin();stats.clothes=(stats.clothes||0)+1;actKey='';clothesMenu('很好看！你換上了「'+W[0]+'」。'+(third?'':'按 V 可以看看自己。')+'你還有 $'+cash+'。');});}
  add('不買了',()=>{el.hidden=true;});
}
// the fridge: in your own home it is yours to raid (a bite to eat fills you up, a few times a day); a friend lets you; anyone else minds
let fridgeDay=-1,fridgeN=0;
// --- cooking: at the hob in your own home, cook a fish stew from your catch or noodles from the fridge. It takes a few seconds (the pan steams),
//     and the dish goes in your backpack: eat it yourself, or give it to a neighbour (home cooking pleases anyone, hungry or not)
let cooking=0;
function cookMenu(H){if(Math.hypot(camera.position.x-pos.x,camera.position.z-pos.z)>9)return;const r=myRoom();if(!r||r.house!==H){say('走進屋子裡，站到爐子前面才能煮。');return;}
  if(H.lot.forSale&&!homeOwned){say('這間房子還沒有人住。買下它（$500）當你的家，就可以在這裡煮飯。');return;}
  if(!(H.lot.forSale&&homeOwned)){const n=people.find(m=>m.home===H.id&&!m.hidden&&inHouse(m,H)&&!m.lie);say('這是'+(n?n.o.name:H.no+'號')+'家的廚房，不好意思亂用。買了自己的家（14 號）以後，就可以在家裡煮飯。');return;}
  if(performance.now()<cooking){say('鍋子裡還在煮，等一下……');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🍳 你家的廚房';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(fridgeDay!==day){fridgeDay=day;fridgeN=0;}
  p.textContent='要煮什麼？煮好的菜會放進背包，可以自己吃，也可以送人。';
  const go=(what,use)=>{use();el.hidden=true;cooking=performance.now()+4000;const A=Object.values(ACT).find(A=>A.type==='cook'&&A.house===H.id);if(A)A.cookUntil=cooking;
    stats.cooked=(stats.cooked||0)+1;say('🍳 滋滋滋……你在煮'+what+'，香味飄出來了。');let k=0;const iv=setInterval(()=>{tone(90+Math.random()*60,.08,.05,'sawtooth');if(++k>12)clearInterval(iv);},300);
    setTimeout(()=>{food.dish++;sfxBell();say('🍲 '+what+'煮好了！放進背包了（按 I 打開背包，可以吃，也可以送給鄰居）。');},4000);};
  if(fishBag>=5)add('🐟 煮魚湯（用掉釣到的魚）',()=>go('魚湯',()=>{fishBag-=Math.min(fishBag,12);}));
  else add('🐟 煮魚湯（要先去海邊釣魚）',()=>{p.textContent='你身上沒有魚。去海邊釣魚（按 G），釣到的魚就可以拿來煮。';});
  if(fridgeN<3)add('🍜 煮一碗湯麵（用冰箱的材料，今天還能 '+(3-fridgeN)+' 次）',()=>go('湯麵',()=>{fridgeN++;}));
  else add('🍜 煮湯麵（冰箱今天空了）',()=>{p.textContent='冰箱今天的材料用完了，明天會再補滿。';});
  add('不煮了',()=>{el.hidden=true;});}
function fridge(H){if(Math.hypot(camera.position.x-pos.x,camera.position.z-pos.z)>9)return;sfxDoor(pos.x,pos.z);
  if(H.lot.forSale){if(!homeOwned){say('這間房子還沒有人住，冰箱是空的。');return;}if(fridgeDay!==day){fridgeDay=day;fridgeN=0;}
    if(fridgeN>=3){say('冰箱裡今天的東西被你吃完了。明天會再補滿，或去小吃攤、商店買吃的。');return;}fridgeN++;stam=1;stats.fridge=(stats.fridge||0)+1;say('你打開自己家的冰箱，拿了點東西吃。體力全滿！（今天還能再拿 '+(3-fridgeN)+' 次）');return;}
  const own=people.filter(n=>n.home===H.id),home=own.filter(n=>!n.hidden&&!n.lie&&roomAt(n.pos.x,n.pos.z)&&roomAt(n.pos.x,n.pos.z).house===H),best=own.reduce((m,n)=>Math.max(m,n.like),-9);
  if(best>=3){stam=Math.min(1,stam+.5);say((home[0]||own[0]).o.name+'家的冰箱。你們是好朋友，對方說過想吃什麼自己拿。你拿了一顆水果吃，體力恢復了一半。');return;}
  if(home.length){const n=home[0];n.like=Math.max(-5,n.like-.3);if(!n.react)react(n,'欸！那是我家的冰箱耶。',2,'glare');say('這是'+n.o.name+'家的冰箱，對方就在旁邊看著你…跟對方變成好朋友（好感 3 以上）才可以拿。');}
  else say('這是別人家的冰箱，主人不在，不能亂拿。跟住在這裡的人變成好朋友（好感 3 以上）才可以拿。');}
// --- the post: once you own a home, letters arrive in its letterbox every morning. A friend's thank-you card (sometimes with a little money in it),
//     the utility bill every other day, and the street's flyer with tomorrow's news. Open the letterbox to read them; bills are paid as you read ---
let mailDay=-1,mailBox=[];
function mailStep(){if(!homeOwned||mailDay===day||clock<8)return;mailDay=day;const add=m=>{if(mailBox.length<6)mailBox.push(m);};
  if(homeRented&&day>rentDay&&(day-rentDay)%7===6&&mailBox.some(m=>m.rent)&&!mailBox.some(m=>m.warn))add({k:'flyer',warn:true,t:'房東的催繳信',line:'房租已經晚了快一個星期囉。明天下一張帳單到的時候還沒繳，我就要把鑰匙收回來了。——房東 敬上'});   // a last warning, the day before
  if(homeRented&&day>rentDay&&(day-rentDay)%7===0){const late=mailBox.filter(m=>m.rent).length;
    if(late>=1){evict();return;}                                                                  // last week's rent is still in the box: the landlord comes for the key
    mailBox.push({k:'bill',amt:RENT,t:'房租帳單（一週）',rent:true});say('📬 這週的房租帳單（$'+RENT+'）寄到你家信箱了。');}
  if(day%2===0)add({k:'bill',amt:18+(stallOwned?6:0),t:'水電費帳單'});
  const fr=people.filter(n=>!n.guard&&!n.visitor&&!n.o.kid&&n.home>=0&&n.like>=3);if(fr.length&&Math.random()<.65){const n=fr[Math.floor(Math.random()*fr.length)];
    add({k:'card',from:n.o.name,gift:Math.random()<.5?10+Math.floor(Math.random()*3)*5:0,t:n.o.name+'寄來的卡片',
      line:['謝謝你常常幫忙，街上有你真好。','上次聊天很開心，改天再一起去海邊！','天氣變了，記得多穿一點。','我種的花開了，有空來看看。'][Math.floor(Math.random()*4)]});}
  for(const n of people)if(n.sunSend!=null&&n.sunSend<day){n.sunSend=null;n.sunThank=true;add({k:'card',from:n.o.name,gift:0,t:n.o.name+'寄來的夕陽照片',line:'那天在碼頭拍的夕陽，洗了一張送你！貼在牆上很好看喔。'});}
  if(myBday())for(const n of people.filter(n=>!n.guard&&!n.visitor&&n.home>=0&&n.like>=2).slice(0,3))add({k:'card',from:n.o.name,gift:10,t:n.o.name+'寄來的生日卡',line:'生日快樂！祝你天天開心，夕陽街有你真好。'});
  add({k:'flyer',t:'夕陽街小報',line:(day===typhoonDay-1?'🌀 明天颱風要來！停班停課，請待在家裡，把陽台的東西收好。':typhoonNow()?'🌀 今天颱風天，停班停課，不要出門。':'')+(day%7===4||day%7===5?'週末快到了：週五、六、日晚上 6 點海邊有夜市，週六、日晚上 8 點放煙火。':'今天是平常日，大家白天去上班。')+'天氣：'+forecast().replace(/。$/,'')+'。'});
  {const H=houses.find(h=>h.lot.forSale);if(H&&H.mailFlag)H.mailFlag.visible=mailBox.length>0;}}
function evict(){const H=houses.find(h=>h.lot.forSale);homeOwned=false;homeRented=false;decorHeld=null;mailBox=[];if(H&&H.mailFlag)H.mailFlag.visible=false;
  for(const n of people)if(n.goal&&n.goal.id==='guest'&&!n.hidden){n.resume=null;setGoal(n,'window');}
  if(seat)standUp();const r=myRoom(),inside=r&&H&&r.house===H;if(inside){const f=H.front;pos.x=f.x+f.dx*1.6;pos.z=f.z+f.dz*1.6;vel.x=vel.z=0;}   // the landlord walks you out to the doorstep
  showDecor();stats.evicted=(stats.evicted||0)+1;sfxBell();say('😢 兩週的房租都沒繳，房東把 '+(H?H.no:14)+' 號的鑰匙收回去了'+(inside?'，還請你先到門外。':'。')+'你買的擺設還放在裡面，再租或買下來就能回去。');saveGame();}
function mailbox(H){if(Math.hypot(camera.position.x-pos.x,camera.position.z-pos.z)>9)return;
  if(!H.lot.forSale){const own=people.find(n=>houses[n.home]===H&&!n.o.kid);say('這是'+(own?own.o.name+'家':'別人家')+'的信箱，不能亂開。');return;}
  if(!homeOwned){say('這間房子還沒有人住，信箱是空的。');return;}
  sfxDoor(pos.x,pos.z);if(!mailBox.length){say('信箱是空的。每天早上 8 點以後會有新的信。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='📬 你的信（'+mailBox.length+' 封）';el.appendChild(h);
  let paid=0,gifts=0,short=0;const keep=[];
  for(const m of mailBox){const p=document.createElement('p');p.style.fontSize='13px';p.style.lineHeight='1.4';
    if(m.k==='bill'){if(cash>=m.amt){cash-=m.amt;paid+=m.amt;if(m.rent)stats.rentPaid=(stats.rentPaid||0)+m.amt;p.textContent='🧾 '+m.t+'：$'+m.amt+'（已經付好了）';}else{short+=m.amt;keep.push(m);p.textContent='🧾 '+m.t+'：$'+m.amt+'——你的錢不夠，先放回信箱，有錢再來繳。';}}
    else if(m.k==='card'){if(m.gift){cash+=m.gift;gifts+=m.gift;}p.textContent='💌 '+m.t+'：「'+m.line+'」'+(m.gift?'卡片裡夾了 $'+m.gift+'。':'');}
    else p.textContent=(m.warn?'✉️ ':'📰 ')+m.t+'：'+m.line;
    el.appendChild(p);}
  mailBox=keep;stCash=cash;stats.mail=(stats.mail||0)+1;if(paid)stats.bills=(stats.bills||0)+paid;H.mailFlag&&(H.mailFlag.visible=mailBox.length>0);
  const b=document.createElement('button');b.type='button';b.textContent='好';b.onclick=()=>{el.hidden=true;canvas.focus({preventScroll:true});};el.appendChild(b);
  if(paid||gifts)sfxCoin();}
// --- a shift behind the shop counter: stand at the till, and whoever has been browsing comes to pay; check each one out (F). While you are on,
//     the street is told the shop is busy, so more people drop in. Leave the shop and the shift ends there ---
let clerkDay=-1;
function clerkSpot(){const SH=houses.find(h=>h.lot.tpl==='shop');for(const k in ACT){const A=ACT[k];if(A.type!=='serve')continue;const r=roomAt(A.ap[0],A.ap[1]);if(r&&r.house===SH)return A;}return null;}
function clerkText(){const q=quest;if(!q||q.type!=='clerk')return;const left=Math.max(0,Math.round((q.until-clock)*60));q.text='顧櫃台：已經結帳 '+q.served+' 位（$'+q.earned+'），還有 '+left+' 分鐘'+(clerkCustomer()?'。有客人在等結帳，按 F！':'');}
function clerkCustomer(){const q=quest;if(!q||q.type!=='clerk'||ride||onBus||seat)return null;const A=clerkSpot();if(!A||Math.hypot(pos.x-A.ap[0],pos.z-A.ap[1])>2.2)return null;
  return people.find(n=>!n.hidden&&!n.react&&n.goal&&n.goal.id==='shop'&&n.phase==='at'&&n.clerkPaid!==q.until)||null;}
function clerkServe(){const n=clerkCustomer();if(!n)return;const q=quest;n.clerkPaid=q.until;q.served++;q.earned+=10;cash+=10;stCash=cash;sfxCoin();n.like=Math.min(5,n.like+.3);
  react(n,n.o.kid?'我要買這個糖果！謝謝哥哥姊姊！':['謝謝，下次再來！','你是新來的店員嗎？做得很好喔。','麻煩幫我裝袋，謝謝。'][q.served%3],2,'wave',()=>{if(n.goal&&n.goal.id==='shop')endGoal(n,true);});
  say('叮！你幫'+n.o.name+'結帳了（+$10）。',true);clerkText();}
function clerkStep(){const q=quest;if(!q||q.type!=='clerk')return;clerkText();const r=myRoom(),SH=houses.find(h=>h.lot.tpl==='shop');
  const left=!r||r.house!==SH,done=clock>=q.until||clock<q.until-2;if(!left&&!done)return;
  const bonus=!left&&q.served>=3?15:0;cash+=bonus;stCash=cash;quest=null;stats.clerk=(stats.clerk||0)+1;stats.served=(stats.served||0)+q.served;if(q.served>=3)addRep(1);sfxBell();
  const xf=people.find(n=>n.o.name==='小芳');if(xf)xf.like=Math.min(5,xf.like+(q.served?.8:0));
  say((left?'你離開商店了，今天的打工就到這裡。':'時間到了！小芳回來接手了。')+'你幫 '+q.served+' 位客人結帳，賺了 $'+(q.earned+bonus)+(bonus?'（包含做得好的 $15 獎金）':'')+'。'+(q.served?'小芳：「謝謝你，明天也可以再來喔！」':'小芳：「今天客人比較少，沒關係。」'));}
// --- timed delivery: the food stall needs a hot lunch box taken to someone's door. The box cools as you go: get there fast for a good tip.
//     Up to three runs a day. Running, a bike or a car all help; arrive slowly enough to hand it over ---
let deliverN=0,deliverDay=-1;
function deliverStart(){if(deliverDay!==day){deliverDay=day;deliverN=0;}const st=[23.5,16.2];
  const hs=houses.filter(h=>h.front&&!h.lot.forSale&&h.lot.tpl!=='shop'&&Math.hypot(h.front.x-st[0],h.front.z-st[1])>15).sort(()=>Math.random()-.5);const H=hs[0];if(!H)return;
  const dist=Math.hypot(H.front.x-st[0],H.front.z-st[1]),lim=Math.round(25+dist*1.15),own=people.find(n=>houses[n.home]===H&&!n.o.kid);
  quest={type:'deliver',house:H,who:own,t0:performance.now(),lim,reward:15,text:''};deliverN++;deliverStep();
  say('老闆：「這個便當要送到 '+H.no+' 號'+(own?'給'+own.o.name:'')+'！趁熱送，'+lim+' 秒內到，越快小費越多。」騎車或開車比較快喔。');}
function deliverStep(){const q=quest;if(!q||q.type!=='deliver')return;const H=q.house,f=H.front,left=q.lim-(performance.now()-q.t0)/1000,hot=Math.max(0,Math.min(1,left/q.lim));
  q.text='外送熱便當到 '+H.no+' 號：'+(left>0?'還有 '+Math.ceil(left)+' 秒（熱度 '+Math.round(hot*100)+'%）':'便當涼掉了，還是送過去吧');
  if(Math.hypot(f.x+f.dx*.8-pos.x,f.z+f.dz*.8-pos.z)>2.6||onBus||(ride&&Math.abs(ride.v)>3))return;
  const tip=left>0?Math.round(5+20*hot):0,pay=left>0?15:8;cash+=pay+tip;stCash=cash;quest=null;sfxCoin();stats.deliveries=(stats.deliveries||0)+1;
  if(q.who){q.who.like=Math.min(5,q.who.like+(left>0?.6:-.1));}if(left>0&&hot>.5)addRep(1);
  say(left>0?'叮咚！'+(q.who?q.who.o.name:H.no+' 號')+'：「哇，還熱熱的！謝謝！」（$'+pay+' + 小費 $'+tip+'）'+(deliverN<3?'回小吃攤還可以再接。':'今天的外送做完了。'):
    (q.who?q.who.o.name:H.no+' 號')+'：「嗯…有點涼了。」（只拿到 $'+pay+'，沒有小費）');}
// --- doorbells: ring and whoever is at home comes to the door, in whatever mood the hour and you have put them in ---
function ringBell(H){const f=H.front;if(Math.hypot(f.x-pos.x,f.z-pos.z)>3.2){say('走到門口才按得到門鈴。');return;}
  tone(988,.25,.16,'sine');setTimeout(()=>tone(784,.4,.16,'sine'),260);
  if(H.lot.forSale){say(homeOwned?'這是你家，直接開門進去就好。':'叮咚～這間房子沒有人住（門上貼著出售的牌子）。');return;}
  const now=performance.now()/1000,again=H.rangAt&&now-H.rangAt<25;H.rangAt=now;stats.bells=(stats.bells||0)+1;
  const inside=people.filter(n=>houses[n.home]===H&&!n.hidden&&roomAt(n.pos.x,n.pos.z)&&roomAt(n.pos.x,n.pos.z).house===H);
  if(!inside.length){const out=people.some(n=>houses[n.home]===H&&n.hidden);setTimeout(()=>say('叮咚～沒有人來開門。'+(out?'大家好像都出門上班、上學去了。':'可能出去外面了。')),900);return;}
  const n=inside.find(m=>!m.lie)||inside[0],night=clock>=22||clock<7,name=n.o.name;let line,pose='wave',open=false;
  if(again){n.like=Math.max(-5,n.like-.3);n.mood=Math.max(0,n.mood-.08);line='好啦好啦，不要一直按！';pose='glare';}
  else if(n.lie){n.mood=Math.max(0,n.mood-.15);n.like=Math.max(-5,n.like-(night?.3:.1));line=night?'……誰啊？現在幾點了啦…':'我在睡午覺耶……什麼事？';pose='glare';if(n.goal&&n.goal.id==='sleep'&&night){}else open=true;}
  else if(night){line='這麼晚了，有什麼急事嗎？';pose=null;open=true;}
  else if(n.like>=2){line='是你啊！要進來坐坐嗎？';n.like=Math.min(5,n.like+.1);open=true;}
  else if(n.like<=-1){line='……你又要幹嘛？';pose='glare';open=true;}
  else{line=n.o.kid?'誰呀～？我去開門！':'來了來了～有什麼事嗎？';open=true;}
  setTimeout(()=>{if(!n.react)react(n,line,2.2,pose);say(name+'（在屋裡）：「'+line+'」');
    if(open&&!again)setTimeout(()=>{if(Math.hypot(f.x-pos.x,f.z-pos.z)<4&&$('talk').hidden&&!n.lie){n.react=null;n.pos.set(f.x-f.dx*.8,0,f.z-f.dz*.8);if(n.y!=null)n.y=0;if(n.act&&ACT[n.act])begin(n);talk(n);}},1800);},900);}
// --- heatstroke: on a hot summer afternoon someone out in the sun gets dizzy and has to stop. Give them a drink, help them into the shade,
//     or phone for the ambulance (it comes and stops for them). Left alone, they slowly come round by themselves ---
let faintAt=0,faintWho=null;
function faintStep(){const now=performance.now()/1000;
  if(faintWho){const n=faintWho;if(!n.faint){faintWho=null;return;}n.faintT-=.25;if(!n.react)react(n,n.faintT>20?'頭好暈……好熱……':'好像……好一點了……',3,'bend');
    if(n.faintT<=0&&!n.ambOn){n.faint=false;faintWho=null;react(n,'呼……好多了。下次要記得多喝水。',2.4,null);}return;}
  if(now<faintAt||seasonIdx!==1||clock<12||clock>16||rainOn||dark>.3)return;faintAt=now+rnd(240,420);
  const c=people.filter(n=>!n.hidden&&!n.lie&&!n.react&&!n.guard&&!n.o.kid&&!n.riding&&n.phase==='go'&&!roomAt(n.pos.x,n.pos.z)&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)<35&&Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>4);
  if(!c.length)return;const n=c[Math.floor(Math.random()*c.length)];n.faint=true;n.faintT=75;faintWho=n;stats.faints=(stats.faints||0)+1;
  react(n,'頭好暈……好熱……',3,'bend');say('⚠️ '+n.o.name+'在大太陽下頭暈、走不動了！走過去跟對方說話幫幫忙（給他喝飲料、扶他到陰涼處），或用手機叫救護車。');}
function faintHelp(n,how){n.faint=false;faintWho=null;n.like=Math.min(5,n.like+(how==='drink'?2:1.5));n.mood=Math.min(1,n.mood+.2);addRep(1);stats.firstAid=(stats.firstAid||0)+1;sfxCoin();
  for(const m of people)if(m!==n&&!m.hidden&&!m.lie&&!m.react&&Math.hypot(m.pos.x-n.pos.x,m.pos.z-n.pos.z)<12)react(m,'還好有你在！',1.8,'wave');}
function faintTalk(n){const el=$('talk');el.hidden=false;el.textContent='';talkN=n;const h=document.createElement('strong');h.textContent=n.o.name+' 🥵';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(Math.hypot(n.pos.x-pos.x,n.pos.z-pos.z)>3.4){el.hidden=true;say('走近一點才能幫'+n.o.name+'。');return;}
  p.textContent=n.o.name+'臉紅紅的、滿頭大汗：「頭好暈……太陽好大……」';
  if(drinks)add('🥤 給對方喝一罐飲料',()=>{drinks--;actKey='';faintHelp(n,'drink');el.hidden=true;react(n,'咕嚕咕嚕……啊，活過來了！謝謝你，你救了我。',2.6,'wave');say('你讓'+n.o.name+'慢慢喝水，臉色好多了。（好感 +2、名聲 +1）');});
  add('🌳 扶對方到陰涼的地方坐一下',()=>{faintHelp(n,'shade');el.hidden=true;n.pos.x+=(Math.random()-.5)*1.2;react(n,'坐在樹蔭下好多了……謝謝你扶我過來。',2.6,null);say('你扶'+n.o.name+'到陰涼的地方，陪對方休息一下。（好感 +1.5、名聲 +1）');});
  add('📞 幫忙叫救護車',()=>{el.hidden=true;callAmbFor(n);});
  add('等一下再來',()=>{el.hidden=true;talkN=null;});}
function callAmbFor(n){if(amb.on&&amb.forN){say('救護車已經在路上了。');return;}const S=WORLD.street;amb.forN=n;n.ambOn=true;amb.dir=n.pos.x>0?-1:1;amb.x=Math.max(-78,Math.min(122,amb.dir>0?n.pos.x-70:n.pos.x+70));amb.z=(S.z0+S.z1)/2;amb.h=amb.dir>0?0:Math.PI;amb.v=12;amb.on=true;amb.g.visible=true;amb.seen=true;amb.stopT=0;
  say('📞 你打給救護車：「這裡有人中暑了！」救護車馬上出發，喔咿喔咿——');stats.ambCalls=(stats.ambCalls||0)+1;}
function buyCoffee(){if(cardShort(12)){say('咖啡一杯 $12，你的錢不夠。');return;}cash-=12;stam=1;buzzUntil=performance.now()+90000;sfxCoin();stats.coffee=(stats.coffee||0)+1;if(meCold&&!meCold.warm){meCold.warm=true;stats.coffeeCold=(stats.coffeeCold||0)+1;say('你買了一杯熱咖啡（$12）。熱熱的喝下去，喉嚨舒服多了：感冒還沒好，可是體力可以回到九成、比較少打噴嚏了。');return;}say('你買了一杯熱咖啡（$12）。好香！體力全滿，接下來 90 秒跑步不太會累。');}
function eatSnack(free){if(!free){if(cardShort(15)){say('點心一份 $15，你的錢不夠。');return false;}cash-=15;}stam=Math.min(1,stam+.6);sfxCoin();return true;}
function buySnack(){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;
  const h=document.createElement('strong');h.textContent=stallOwned?'你的小吃攤':'公園小吃攤';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(stallOwned){const t=Math.floor(stallTill);p.textContent='老闆好！到現在鄰居來吃了 '+stallSold+' 份。錢箱裡有 $'+t+'。（鄰居每來吃一次你賺 $8；白天開店時路過的客人也會買一點；錢箱最多放 $250，記得來收）';
    if(t>0)add('收帳 $'+t,()=>{cash+=t;stallTill-=t;stats.stallCash=(stats.stallCash||0)+t;sfxCoin();el.hidden=true;say('你從錢箱拿了 $'+t+'。當老闆真不錯！');});
    add('吃一份（老闆免費）',()=>{eatSnack(true);el.hidden=true;say('你吃了一份自己攤子的點心。體力恢復了一些。');});}
  else{p.textContent='老闆：「要吃點什麼？」你有 $'+cash+'。'+(homeOwned?'老闆小聲說：「我想退休了。$800 這個攤子就讓給你，以後鄰居來吃東西，錢都是你的。」':'');
    add('買一份點心 $15',()=>{if(eatSnack(false)){el.hidden=true;say('你買了一份點心吃掉了（剩 $'+cash+'）。體力恢復了一些。');}});
    if(homeOwned)add('買下這個攤子 $800',()=>{if(cardShort(800)){say('買攤子要 $800，你只有 $'+cash+'。多接任務、打工、開車載客存錢吧。');return;}cash-=800;stallOwned=true;stallTill=0;stallSold=0;sfxCoin();sfxBell();el.hidden=true;saveGame();
      say('恭喜！小吃攤是你的了。鄰居來吃東西你就有收入，記得常常回來點「收帳」。');});}
  if(!quest&&deliverN<3)add('打工：外送熱便當（限時，今天還能送 '+(3-deliverN)+' 次）',()=>{deliverStart();el.hidden=true;});
  if(sickWho&&!bag.soup){const c=stallOwned?0:15;add('外帶一碗熱湯'+(c?' $'+c:'（老闆免費）')+'：給感冒的'+sickWho.o.name,()=>{if(cardShort(c)){say('熱湯一碗 $'+c+'，你的錢不夠。');return;}cash-=c;bag.soup=true;if(c)sfxCoin();el.hidden=true;
    say('你買了一碗熱湯，用蓋子蓋好。趁熱送到 '+houses[sickWho.home].no+' 號給'+sickWho.o.name+'吧（走進去，點床上的人）。');});}
  add('離開',()=>{el.hidden=true;});}
// --- a job that needs a big vehicle: carry a neighbour's boxes from one house to another without bumping them about ---
const moveBoxes=(function(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xc9a26a,roughness:.9}),tp=new THREE.MeshStandardMaterial({color:0x8a6a3a,roughness:.9});
  [[-.95,1.2,-.38,.5],[-1.52,1.22,.3,.56],[-1.22,1.64,-.02,.42]].forEach(q=>{const b=new THREE.Mesh(new THREE.BoxGeometry(q[3],q[3]*.8,q[3]),m);b.position.set(q[0],q[1],q[2]);b.rotation.y=q[0];b.castShadow=true;g.add(b);
    const t=new THREE.Mesh(new THREE.BoxGeometry(q[3]*.18,.012,q[3]*1.01),tp);t.position.set(q[0],q[1]+q[3]*.4,q[2]);t.rotation.y=q[0];g.add(t);});g.visible=false;return g;})();
function moveQuest(){const q=quest,car=rides[0],on=!!q&&q.type==='move';if(moveBoxes.parent!==car.g)car.g.add(moveBoxes);moveBoxes.visible=on&&q.stage===1&&carKind==='pickup';if(!on)return;
  if(carKind!=='pickup'&&carKind!=='van'){quest=null;say('你把車換掉了，箱子放不下。搬家任務取消。');return;}
  if(q.stage===1&&carDmg>q.dmg0+.02&&!q.broke){q.broke=true;say('碰！車上的箱子摔到了…搬家要開慢一點。（工資會少三成）');}
  q.text=q.stage===0?'搬家：把車開到 '+q.from.no+' 號門口停好，等箱子搬上車':'搬家：把箱子載到 '+q.to.no+' 號門口停好'+(q.broke?'（有箱子摔到了）':'（開慢一點，別撞到）');
  const f=q.house.front,near=ride===car&&Math.abs(car.v)<.6&&Math.hypot(car.x-f.x,car.z-f.z)<9.5,now=performance.now();
  if(!near){q.t0=0;return;}if(!q.t0){q.t0=now;say(q.stage===0?'到了。鄰居開始把箱子搬上車，等一下…':'到了。大家一起把箱子搬下車，等一下…');sfxDoor(car.x,car.z);return;}if(now-q.t0<2600)return;
  if(q.stage===0){q.stage=1;q.house=q.to;q.t0=0;q.dmg0=carDmg;moveBoxes.visible=carKind==='pickup';sfxDoor(car.x,car.z);say('三個箱子都搬上車了！載去 '+q.to.no+' 號。小雷達的橘色圈圈是目的地。');return;}
  const pay=Math.round(q.reward*(q.broke?.7:1));quest=null;moveBoxes.visible=false;cash+=pay;addRep(2);sfxCoin();stats.moves=(stats.moves||0)+1;
  say('搬完了！'+q.to.no+' 號的鄰居說謝謝，'+(q.broke?'可是有箱子摔到，工資只有 $'+pay+'。':'工資 $'+pay+'，箱子一個都沒壞。'));}
// --- delivery work for the shop: get the parcel to a front door before the clock runs out ---
function parcelQuest(){const q=quest;if(!q||q.type!=='parcel')return;const left=Math.ceil((q.until-performance.now())/1000),f=q.house.front;
  q.text='把包裹送到 '+q.house.no+' 號門口，還剩 '+Math.max(0,left)+' 秒';
  if(Math.hypot(f.x+f.dx*.8-pos.x,f.z+f.dz*.8-pos.z)<2.4&&(!ride||Math.abs(ride.v)<1)){const bonus=left>0?Math.round(left/q.secs*40):0,pk=carKind==='pickup'&&Math.hypot(rides[0].x-pos.x,rides[0].z-pos.z)<14?Math.round((q.reward+bonus)*.4):0;quest=null;cash+=q.reward+bonus+pk;addRep(1);sfxCoin();
    say((left>0?'準時送到！工資 $'+q.reward+'，加上獎金 $'+bonus+'。':'送到了，可是遲到了。只有工資 $'+q.reward+'，沒有獎金。')+(pk?'開貨卡來送，多賺 $'+pk+'！':''));}
  else if(left<-60){quest=null;say('包裹太晚了，小芳找別人送了。任務取消。');}
}
// --- first-time tips: one at a time, so the big things you can do are not missed ---
const TIPS=['想跑步：按住 Shift，或按右下角的「跑」。','想開車：黃色的車就停在 1 號房子前面，走到旁邊按 F。粉紅色腳踏車在門的另一邊。','想睡覺：走進任何一間房子的臥室，在床邊按 Z。時間會快轉到早上。',
  '點一下人可以說話、接任務賺錢。點門可以開門。','按 V 可以看到自己。按 M 打開地圖。更多功能在左上角「設定」。'];
let tipNo=0;
function nextTip(){if(tipNo>=TIPS.length)return;if(!$('phys').hidden){setTimeout(nextTip,3000);return;}   // wait until the note area is free, so a tip never hides real news
  say('小提示 '+(tipNo+1)+'/'+TIPS.length+'：'+TIPS[tipNo]);tipNo++;setTimeout(nextTip,9000);}
setTimeout(nextTip,5000);
