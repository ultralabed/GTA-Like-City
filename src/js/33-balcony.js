// --- people on the apartment balconies: in the morning and the evening someone steps out (to stretch, to look at the sunset); wave (X) and they wave back ---
// They live in the flats you cannot go into yet, so they only ever stand at the railing; they are made on the first frame, once people's parts are ready.
const BALC=(()=>{const o=WORLD.outdoor.find(q=>q.type==='apartment');if(!o)return[];const fl=o.h/o.floors,x=o.x+o.w/2+.55;
  return[{f:1,z:o.z+o.cols[0],hours:[[7,8.5],[18.5,20.5]],o:person('2 樓的住戶阿芬',1.62,0xe8bf9c,0x2a1a12,0xd96f8a,0x3a4a6a,0x222222,true,null,null,.8,.5,{})},
         {f:2,z:o.z+o.cols[1],hours:[[6.5,7.5],[19,21.5]],o:person('3 樓的住戶老江',1.72,0xd8a983,0x9a9a9a,0x4f7a5a,0x33302c,0x1b1b1b,false,null,null,.7,.3,{})}]
    .map(b=>Object.assign(b,{x,y:b.f*fl+.07,n:null,out:false,waveT:0,wavedAt:-1e9}));})();
function balcOut(b){return !rainOn&&!typhoonNow()&&b.hours.some(h=>clock>=h[0]&&clock<h[1]);}
function balcStep(dt,t){for(const b of BALC){
  if(!b.n){const n=makePerson(b.o);interact[interact.length-1].userData={tip:'陽台上的'+b.o.name+'（太高了，跟對方揮揮手吧：按 X）',act:()=>say('👋 '+b.o.name+'在陽台上，聽不太到你說話。按 X 揮揮手打招呼吧！')};
    n.root.position.set(b.x,b.y+n.stand,b.z);n.root.rotation.y=Math.PI/2;if(n.tag)n.tag.hidden=true;b.n=n;}
  const n=b.n;b.out=balcOut(b);n.root.visible=b.out&&Math.hypot(b.x-pos.x,b.z-pos.z)<90;if(!n.root.visible)continue;const J=n.J;
  if(b.waveT>0){b.waveT-=dt;J.ar.rotation.set(-2.7,0,-.25+Math.sin(t*11)*.35);J.er.rotation.x=-.35;J.al.rotation.set(-.5,0,.1);J.el.rotation.x=-.6;}   // waving back
  else{J.ar.rotation.set(-.5,0,-.1);J.er.rotation.x=-.6;J.al.rotation.set(-.5,0,.1);J.el.rotation.x=-.6;}   // leaning on the railing, both hands on it
  J.neck.rotation.y=Math.sin(t*.3+b.f)*.45;}}   // looking up and down the street
// called from wave(): anyone out on a balcony within 35 m who has not waved in the last 30 s waves back (one line for all of them)
function balcWave(){const now=performance.now()/1000,who=[];let seen=0;if(roomAt(pos.x,pos.z))return 0;
  for(const b of BALC){if(!b.n||!b.n.root.visible||Math.hypot(b.x-pos.x,b.z-pos.z)>35)continue;seen++;if(now-b.wavedAt<30)continue;b.wavedAt=now;b.waveT=2.5;who.push(b.o.name);stats.balcWave=(stats.balcWave||0)+1;}
  if(who.length)say('👋 '+who.join('和')+'在陽台上看到你，也跟你揮揮手'+(clock<12?'：「早安啊！」':'：「晚安～今天的夕陽好漂亮！」'));
  else if(seen)say('陽台上的人剛剛已經跟你揮過手了。',true);
  return seen;}
