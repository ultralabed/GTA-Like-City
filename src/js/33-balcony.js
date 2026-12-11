// --- people on the apartment balconies: in the morning and the evening someone steps out (to stretch, to look at the sunset); wave (X) and they wave back ---
// They live in the flats you cannot go into yet, so they only ever stand at the railing; they are made on the first frame, once people's parts are ready.
const BALC=(()=>{const o=WORLD.outdoor.find(q=>q.type==='apartment');if(!o)return[];const fl=o.h/o.floors,x=o.x+o.w/2+.55;
  return[{f:1,z:o.z+o.cols[0],hours:[[7,8.5],[18.5,20.5]],o:person('2 樓的住戶阿芬',1.62,0xe8bf9c,0x2a1a12,0xd96f8a,0x3a4a6a,0x222222,true,null,null,.8,.5,{})},
         {f:2,z:o.z+o.cols[1],hours:[[6.5,7.5],[19,21.5]],o:person('3 樓的住戶老江',1.72,0xd8a983,0x9a9a9a,0x4f7a5a,0x33302c,0x1b1b1b,false,null,null,.7,.3,{})},
         {f:1,z:o.z+o.cols[1],hours:[[12,13.5],[21,22.5]],o:person('2 樓的住戶小鄭',1.76,0xe0b590,0x151010,0x3d6fb3,0x2b2b30,0x202020,false,null,null,.6,.7,{})},   // works late: a lunch break and a late evening out there
         {f:2,z:o.z+o.cols[0],hours:[[8,9.5],[16.5,18.5]],o:person('3 樓的住戶秀珠',1.58,0xf0c8a8,0x5a3a26,0xe0b84a,0x6a4a3a,0x2a2a2a,true,null,null,.9,.6,{})}]   // home in the afternoon: out under the washing line
    .map(b=>Object.assign(b,{x,y:b.f*fl+.07,n:null,out:false,waveT:0,wavedAt:-1e9}));})();
function balcOut(b){return !rainOn&&!typhoonNow()&&b.hours.some(h=>clock>=h[0]&&clock<h[1]);}
function balcStep(dt,t){for(const b of BALC){
  if(!b.n){const n=makePerson(b.o);interact[interact.length-1].userData={tip:'陽台上的'+b.o.name+'（太高了，跟對方揮揮手吧：按 X）',act:()=>say('👋 '+b.o.name+'在陽台上，聽不太到你說話。按 X 揮揮手打招呼吧！')};
    n.root.position.set(b.x,b.y+n.stand,b.z);n.root.rotation.y=Math.PI/2;if(n.tag)n.tag.hidden=true;b.n=n;}
  const n=b.n,was=b.out;b.out=balcOut(b);
  if(was&&!b.out&&rainOn&&b.hours.some(h=>clock>=h[0]&&clock<h[1]))balcRain(b);   // the rain sent them in
  else if(was&&!b.out&&!rainOn&&!typhoonNow()&&b.n.root.visible)balcBye(b);   // their time out there is up: a goodbye if you are close
  n.root.visible=b.out&&Math.hypot(b.x-pos.x,b.z-pos.z)<90;if(!n.root.visible)continue;const J=n.J;
  if(balcCatchStep(b,n,dt))continue;
  if(b.waveT>0){b.waveT-=dt;J.ar.rotation.set(-2.7,0,-.25+Math.sin(t*11)*.35);J.er.rotation.x=-.35;J.al.rotation.set(-.5,0,.1);J.el.rotation.x=-.6;}   // waving back
  else{J.ar.rotation.set(-.5,0,-.1);J.er.rotation.x=-.6;J.al.rotation.set(-.5,0,.1);J.el.rotation.x=-.6;}   // leaning on the railing, both hands on it
  J.neck.rotation.y=Math.sin(t*.3+b.f)*.45;}}   // looking up and down the street
// called from wave(): anyone out on a balcony within 35 m who has not waved in the last 30 s waves back (one line for all of them)
function balcWave(){const now=performance.now()/1000,who=[];let seen=0;if(roomAt(pos.x,pos.z))return 0;
  for(const b of BALC){if(!b.n||!b.n.root.visible||Math.hypot(b.x-pos.x,b.z-pos.z)>35)continue;seen++;if(now-b.wavedAt<30)continue;if(b.invite&&now<b.invite)stats.balcHiBack=(stats.balcHiBack||0)+1;b.invite=0;b.wavedAt=now;b.waveT=2.5;who.push(b.o.name);stats.balcWave=(stats.balcWave||0)+1;}
  if(who.length)say('👋 '+who.join('和')+'在陽台上看到你，也跟你揮揮手'+(clock<12?'：「早安啊！」':'：「晚安～今天的夕陽好漂亮！」'));
  else if(seen)say('陽台上的人剛剛已經跟你揮過手了。',true);
  return seen;}
// once a day each of them, seeing you pass below (8–30 m, out in the street), waves first; for 8 s a wave (X) or a friendly toot answers it
function balcHiStep(t){if(ride&&ride.kind==='boat'||onBus||aloft||roomAt(pos.x,pos.z))return;const now=performance.now()/1000;
  for(const b of BALC){if(!b.n||!b.n.root.visible||b.hiDay===day||now<(b.hiCheck||0))continue;b.hiCheck=now+1;const d=Math.hypot(b.x-pos.x,b.z-pos.z);if(d<8||d>30||Math.random()<.7)continue;
    b.hiDay=day;b.waveT=2.5;b.invite=now+8;stats.balcHi=(stats.balcHi||0)+1;
    say('👋 '+b.o.name+'在陽台上看到你，跟你揮揮手。（按 X 也跟對方揮手'+(ride&&ride.kind!=='bike'?'，或輕按喇叭打招呼':'')+'）');return;}}
// a horn under the balconies: a friendly toot when they have just waved to you; otherwise (once every 40 s) a complaint from up there
function balcHorn(r){if(r.kind==='bike')return;const now=performance.now()/1000;
  for(const b of BALC){if(!b.n||!b.n.root.visible||Math.hypot(b.x-r.x,b.z-r.z)>25)continue;
    if(b.invite&&now<b.invite){b.invite=0;b.wavedAt=now;b.waveT=2.5;stats.balcToot=(stats.balcToot||0)+1;say('📯 你輕輕按了喇叭跟'+b.o.name+'打招呼，對方在陽台上笑著又揮了揮手。');return;}
    if(now-(BALC.hornAt||-1e9)<40)return;BALC.hornAt=now;   // one complaint for the whole building, then 40 s of peace
    stats.balcHorn=(stats.balcHorn||0)+1;
    say('🗯️ '+b.o.name+'從陽台上探出頭：'+(clock<9?'「一大早的，喇叭按小聲一點啦！」':clock>=21?'「這麼晚了，別一直按喇叭啦！」':'「樓下的，喇叭按小聲一點喔！」'));return;}}
// throw a ball up to a balcony: whoever is out there catches it (within reach of their hands), holds it a moment and lobs it back down to you
// (or, if you have walked off, drops it into the street below). Only the light balls: nobody catches a chair.
function balcCatchStep(b,n,dt){const J=n.J;
  if(!b.ball){const now=performance.now();for(const q of bodies){if(q.held||q.r>.2||q.m>1||now<(q.balcFree||0))continue;const dy=q.p.y-b.y,onSlab=dy>-.05&&dy<.4&&q.v.length()<.5&&Math.abs(q.p.z-b.z)<1.2&&q.p.x>b.x-.6&&q.p.x<b.x+.45;   // flying past their hands, or lying on their balcony floor
      if(!onSlab&&(dy<.4||dy>2.3||Math.hypot(q.p.x-b.x,q.p.z-b.z)>1.15))continue;
      b.ball=q;b.ballT=1.3;q.held=true;q.v.set(0,0,0);q.w=0;stats.balcCatch=(stats.balcCatch||0)+1;
      say('🏀 '+b.o.name+(onSlab?'在陽台上撿起一顆'+q.name+'：「咦，誰的球掉到我家陽台了？」':'在陽台上接住了'+q.name+'！'+(clock<12?'「早上就這麼有精神啊！」':'「好球！接好喔，丟還給你～」')));break;}
    if(!b.ball)return false;}
  const q=b.ball;b.ballT-=dt;
  if(b.ballT>0){J.ar.rotation.set(-2.2,0,-.15);J.al.rotation.set(-2.2,0,.15);J.er.rotation.x=-.5;J.el.rotation.x=-.5;   // both hands up, holding it over the railing
    q.p.set(b.x+.45,b.y+1.75*n.root.scale.y+.35,b.z);q.mesh.position.copy(q.p);return true;}
  b.ball=null;q.held=false;q.kickBy='';q.balcFree=performance.now()+2500;   // just thrown: it leaves their hands before anyone can catch it again
  const g=GMODES[gIdx][0],T=1.4,far=Math.hypot(pos.x-b.x,pos.z-b.z)>25||onBus||roomAt(pos.x,pos.z);   // a lob that lands at your feet in 1.4 s
  const tx=far?b.x+3:pos.x,tz=far?b.z:pos.z,ty=far?q.r:1.1;q.v.set((tx-q.p.x)/T,(ty-q.p.y+.5*g*T*T)/T,(tz-q.p.z)/T);
  J.ar.rotation.set(-1.2,0,-.1);J.al.rotation.set(-.5,0,.1);if(!far)say('🏀 '+b.o.name+'把'+q.name+'丟回來給你了，快接住！',true);return true;}
// the rain starts while they are out: one of them calls it out (once per shower, if you are near enough to hear) on the way in
function balcRain(b){const now=performance.now()/1000;if(now-(BALC.rainAt||-1e9)<120||Math.hypot(b.x-pos.x,b.z-pos.z)>40)return;BALC.rainAt=now;stats.balcRain=(stats.balcRain||0)+1;
  say('☔ '+b.o.name+'在陽台上喊：'+(b.f===2&&b.z===BALC[3].z?'「下雨了！快收衣服～」':'「哎呀，下雨了！」')+'然後趕快進屋了。');}
// you up on the apartment roof: whoever is out on a balcony looks up and calls out to you (once a day)
function balcRoofStep(){if(!onRoofTop||aloft!==APT_ROOF||BALC.roofDay===day)return;const b=BALC.find(q=>q.n&&q.n.root.visible);if(!b)return;
  BALC.roofDay=day;b.waveT=2;stats.balcRoof=(stats.balcRoof||0)+1;say('🗯️ '+b.o.name+'從陽台探頭往上看：「咦，你在頂樓啊？風景很好吧！不過要小心，別太靠近邊邊喔。」');}
// the weekend fireworks go up while someone is out on a balcony and you are near: they cheer (once a night)
function balcFwStep(){if(!fwOn||BALC.fwDay===day)return;const b=BALC.find(q=>q.n&&q.n.root.visible&&Math.hypot(q.x-pos.x,q.z-pos.z)<50);if(!b)return;
  BALC.fwDay=day;b.waveT=3;stats.balcFw=(stats.balcFw||0)+1;say('🎆 '+b.o.name+'在陽台上拍手：「哇！放煙火了！從我家陽台看得最清楚！」');}
// going back in at the end of their time out: if you are within 30 m, a goodbye that fits the hour
function balcBye(b){if(Math.hypot(b.x-pos.x,b.z-pos.z)>30||roomAt(pos.x,pos.z))return;stats.balcBye=(stats.balcBye||0)+1;
  say('👋 '+b.o.name+'跟你揮揮手：'+(clock<11?'「我要去上班囉，你也加油！」':clock<15?'「午休結束，回去忙囉！」':clock<20?'「我進去煮飯囉，掰掰！」':'「我先進去囉，晚安！」'),true);}
