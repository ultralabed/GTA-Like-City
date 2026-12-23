// --- downtown: the shopping street on the north side of the south road. Each place here is a real room you walk into (its own door, window,
//     counter and clerk), built from the same walls as the houses. The first one is 夕陽食堂, a little diner: a hot set meal you can only eat there.
//     To add a place: one more line in TOWN, then whatever it sells. ---
const TOWN_AREA=WORLD.loop.strips[WORLD.loop.strips.length-1];   // the ground the shopping street stands on (you can walk and drive there)
const TOWN=[{id:'diner',name:'夕陽食堂',x:-20,z:65,w:8,d:6,ext:0xf2d3a2,accent:0xa8382c,hours:[7,22],icon:'🍜'}];   // x,z = middle of the room; the door faces the south road (+z)
const townAt={};for(const P of TOWN){P.doorAt=[P.x-2.4,P.z+P.d/2+.9];P.counter=[P.x+.6,P.z-P.d/2+1.7];townAt[P.id]=P;}
let townLight=null;
{const pc=cur,pr=root,T=WALL_T,A=TOWN_AREA,g=new THREE.Group();scene.add(g);root=g;cur=g;
  flat(A.x1-A.x0,74.2-A.z0,M.concrete,(A.x0+A.x1)/2,-.012,(A.z0+74.2)/2,1.4);                      // the pavement the whole street of shops stands on
  for(const P of TOWN){
    const H={no:0,lot:{tpl:'shop',forSale:false},mats:{ext:new THREE.MeshStandardMaterial({color:P.ext,bumpMap:plaster,bumpScale:.004,roughness:.9}),accent:new THREE.MeshStandardMaterial({color:P.accent,roughness:.6}),
        roof:new THREE.MeshStandardMaterial({color:P.accent,roughness:.8}),doorLeaf:new THREE.MeshStandardMaterial({color:P.accent,roughness:.45})}};
    const R={id:P.id,name:P.name,house:H,w:P.w,d:P.d,cx:P.x,cz:P.z,x0:P.x-P.w/2,x1:P.x+P.w/2,z0:P.z-P.d/2,z1:P.z+P.d/2,
      walls:{north:{mat:'wall'},east:{mat:'sage'},west:{mat:'sage'},south:{mat:'wall',open:[{kind:'door',c:-2.4,half:.6,y1:2.2},{kind:'window',c:1.2,half:2,y0:.8,y1:2.2}]}}};
    H.rooms=[R];H.x0=R.x0-T;H.x1=R.x1+T;H.z0=R.z0-T;H.z1=R.z1+T;rooms.push(R);
    const fw=P.w+2*T,fd=P.d+2*T;cur=g;
    box(fw,T,fd,M.floor,P.x,-T/2,P.z);box(fw,T,fd,M.ceil,P.x,RH+T/2,P.z);box(fw+.4,.18,fd+.4,H.mats.roof,P.x,RH+T+.09,P.z);
    pboxes.push([H.x0-.2,H.x1+.2,RH,RH+T+.18,H.z0-.2,H.z1+.2]);
    for(const side of['north','east','south','west'])buildWall(R,side,R.walls[side]);
    cur=g;const front=R.z1+T;
    box(fw,.5,.14,H.mats.roof,P.x,RH+.55,front-.05);                                                            // the board the name hangs on, above the roof edge
    {const c=cv(512,96),q=c.getContext('2d');q.fillStyle='#'+new THREE.Color(P.accent).getHexString();q.fillRect(0,0,512,96);q.strokeStyle='#fff0cc';q.lineWidth=5;q.strokeRect(6,6,500,84);
      q.fillStyle='#fff6dc';q.font='bold 60px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(P.name,256,51);
      const s=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.79),new THREE.MeshBasicMaterial({map:tex(c,false)}));s.position.set(P.x,RH+.62,front+.04);s.userData.dyn=true;g.add(s);}
    box(1.9,.08,.8,H.mats.accent,P.x-2.4,2.42,front+.35);box(1.5,.05,.7,M.concrete,P.x-2.4,.025,front+.3);      // a canopy and a step at the door
    box(1.7,.05,1.7,new THREE.MeshBasicMaterial({color:0xfff0c8}),P.x,RH-.03,P.z,{shadow:false});              // a ceiling lamp panel
    P.H=H;
  }
  // the diner inside: a counter with the menu board behind it, and two tables with stools
  {const P=townAt.diner,cz=P.counter[1],solid=(x,z,w,d,h)=>{colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);pboxes.push([x-w/2,x+w/2,0,h,z-d/2,z+d/2]);};
    cur=g;
    box(3.6,1,.55,M.walnut,P.counter[0],.5,cz);box(3.8,.06,.68,M.linen,P.counter[0],1.03,cz);solid(P.counter[0],cz,3.8,.68,1.06);
    for(const dx of[-1.2,-.4]){cyl(.2,.22,.22,M.steel,P.counter[0]+dx,1.17,cz,14);cyl(.21,.21,.03,M.black,P.counter[0]+dx,1.29,cz,14);}   // two soup pots
    for(const[tx,tz]of[[P.x-1.3,P.z+.9],[P.x+2.2,P.z+.9]]){box(1.1,.06,.8,M.walnut,tx,.74,tz);box(.1,.72,.1,M.black,tx,.36,tz);solid(tx,tz,1.1,.8,.77);
      cyl(.12,.09,.08,M.trim,tx-.2,.81,tz,12);for(const k of[-1,1]){cyl(.19,.19,.07,M.coral,tx+k*.85,.46,tz,14);cyl(.04,.05,.44,M.black,tx+k*.85,.22,tz,8);}}
    const c=cv(512,192),q=c.getContext('2d');q.fillStyle='#2b2018';q.fillRect(0,0,512,192);q.fillStyle='#fff3d6';q.textAlign='center';q.textBaseline='middle';
    q.font='bold 40px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.fillText('今日菜單',256,34);q.font='34px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    q.fillText('熱炒定食　$45',256,100);q.fillText('外帶便當　$32',256,152);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.98),new THREE.MeshBasicMaterial({map:tex(c,false)}));b.position.set(P.x+.6,1.95,P.z-P.d/2+.02);b.userData.dyn=true;g.add(b);
    const hit=new THREE.Mesh(new THREE.BoxGeometry(3.8,1.2,.75),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(P.counter[0],.65,cz);hit.userData={dyn:true,tip:'點一下：點餐',act:()=>dinerMenu()};g.add(hit);interact.push(hit);
  }
  weldStatic(g);townLight=new THREE.PointLight(0xffe6bc,0,9,2);townLight.position.set(TOWN[0].x,2.3,TOWN[0].z);scene.add(townLight);   // one lamp for the whole street: it goes to whichever shop you are near
  root=pr;cur=pc;}
const townOpen=P=>clock>=P.hours[0]&&clock<P.hours[1]&&!typhoonNow();
// the clerks and the lamp: called every frame
function townStep(){
  const P=townAt.diner,d=Math.hypot(P.x-pos.x,P.z-pos.z);
  if(!P.clerk){const c=makePerson(person('食堂老闆阿珠',1.62,0xe6b08a,0x2a1a14,0xc4453a,0x34303a,0x151515,true,null,null,.8,.6,{}));
    interact[interact.length-1].userData={tip:'點一下：跟阿珠點餐',act:()=>dinerMenu()};c.root.position.set(P.counter[0]+.5,c.stand,P.counter[1]-.75);c.root.rotation.y=0;c.tag.hidden=true;P.clerk=c;}
  P.clerk.root.visible=townOpen(P)&&d<45;P.clerk.hidden=!P.clerk.root.visible;
  townLight.intensity=d<30?.35+.9*dark:0;
}
function dinerMenu(line){const P=townAt.diner;if(ride){say('先下車，走進食堂再點餐。');return;}
  if(Math.hypot(pos.x-P.counter[0],pos.z-P.counter[1])>4){say('走近櫃台一點，才能點餐。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🍜 夕陽食堂';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(!townOpen(P)){p.textContent='食堂休息中。早上 7 點到晚上 10 點營業，颱風天不開。';add('好',()=>{el.hidden=true;});return;}
  p.textContent=line||'阿珠：「歡迎！現炒現吃最好吃。」你有 $'+cash+'。';
  const buy=(name,c,fn)=>add(name+' $'+c,()=>{if(cardShort(c)){dinerMenu('阿珠：「這個要 $'+c+' 喔，錢帶夠再來。」');return;}cash-=c;sfxCoin();fn();actKey='';saveGame();});
  buy('熱炒定食（在店裡吃：體力補滿，跑步 3 分鐘不累）',45,()=>{stam=1;buzzUntil=performance.now()+180000;stats.diner=(stats.diner||0)+1;dinerMenu('熱騰騰的定食上桌，你吃得一粒飯都不剩。（體力補滿，3 分鐘內跑步不會累）');});
  buy('外帶便當',32,()=>{food.bento++;stats.dinerOut=(stats.dinerOut||0)+1;dinerMenu('阿珠幫你把便當包好。（放進背包：按 I 可以自己吃，也可以送人）');});
  add('不用了，謝謝',()=>{el.hidden=true;});}
// its picture on the two maps
function townMap(g,X,Y,k,radar){for(const P of TOWN){g.fillStyle='#'+new THREE.Color(P.accent).getHexString();g.fillRect(X(P.x-P.w/2),Y(P.z-P.d/2),k*P.w,k*P.d);
  if(!radar){g.fillStyle='#fff';g.fillText(cvT(P.icon+P.name),X(P.x),Y(P.z));}}}
