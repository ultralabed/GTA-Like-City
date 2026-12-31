// --- downtown: the shopping street on the north side of the south road. Each place here is a real room you walk into (its own door, window,
//     counter and clerk), built from the same walls as the houses. The first one is 夕陽食堂, a little diner: a hot set meal you can only eat there.
//     To add a place: one more line in TOWN, then whatever it sells. ---
const TOWN_AREA=WORLD.loop.strips[WORLD.loop.strips.length-1];   // the ground the shopping street stands on (you can walk and drive there)
const TOWN=[{id:'diner',name:'夕陽食堂',x:-20,z:65,w:8,d:6,ext:0xf2d3a2,accent:0xa8382c,hours:[7,22],icon:'🍜',menu:l=>dinerMenu(l),staff:['食堂老闆阿珠',1.62,0xe6b08a,0x2a1a14,0xc4453a,0x34303a],tip:'點一下：跟阿珠點餐'},
  {id:'boutique',name:'晚霞衣舖',x:-7,z:65,w:8,d:6,ext:0xe9d8e4,accent:0x6d3a68,hours:[10,21],icon:'👗',counter:[-4.6,63.8],menu:l=>boutiqueMenu(l),staff:['衣舖店長小雯',1.66,0xf0c4a0,0x4a2a1c,0x6d3a68,0x232328],tip:'點一下：跟小雯看衣服'},
  {id:'clinicB',name:'夕陽診所分院',x:6,z:65,w:8,d:6,ext:0xeef1ec,accent:0x2f7d5a,hours:[8.5,18],icon:'🏥',counter:[3.6,63.8],menu:l=>regMenu(l),staff:['分院護理師小琪',1.6,0xf0c4a0,0x2a1a14,0xf4f6f4,0x3c8f7a],tip:'點一下：跟小琪掛號',
    doctor:{x:8.4,z:63,staff:['分院王醫生',1.72,0xe6b08a,0x3a3a40,0xf7f7f2,0x34303a],tip:'點一下：給王醫生看診',menu:l=>doctorMenu(l)}},
  {id:'aptHall',name:'晚風公寓',x:19,z:65,w:8,d:6,ext:0xe6d6bf,accent:0x2d5a68,hours:[6,23],icon:'🏢',counter:[17,63.8],menu:l=>aptMenu(l),staff:['公寓管理員老陳',1.7,0xd9a074,0x6a6a6a,0x5a6b78,0x2e3038],tip:'點一下：跟老陳說話'},
  // the garage sits further back than the others, so there is room for a car on the concrete in front; dx = where its people door is
  {id:'garage',name:'夕陽修車廠',x:-34,z:63,w:10,d:6,dx:-3.4,ext:0xd5d9dc,accent:0x2b4f7a,hours:[8,19],icon:'🔧',counter:[-35.4,62],menu:l=>garageMenu(l),staff:['修車廠技師阿坤',1.74,0xc68e65,0x1c1a18,0x2f5d8a,0x2b3a55],tip:'點一下：跟阿坤說話'},
  // the petrol station's little shop, behind the canopy (the station's own name is on the canopy and the map, so no second map label)
  {id:'gasShop',name:'加油站小舖',x:-48,z:61,w:8,d:5,ext:0xdfe9e6,accent:0x1f6a6e,hours:[6,22],icon:'⛽',noLabel:true,counter:[-46.8,60],menu:l=>gasMenu(l),staff:['加油站店員阿芬',1.63,0xe6b08a,0x2a1a14,0x1f7f8c,0x2e3038],tip:'點一下：跟阿芬買東西'},
  // your own studio flat, bought from 老陳: no clerk, a narrow front, the door stays locked until it is yours (kept last so the other map labels do not move)
  {id:'suite',name:'晚風公寓套房',x:12.5,z:65,w:4,d:6,dx:0,ext:0xe6d6bf,accent:0x2d5a68,hours:[0,24],icon:'🛏️',win:[1.25,.45],signW:2.8,labelZ:-6}];
// clothes you can only get at the boutique (same shape as SHOP_WEAR: name, top, bottom, shoes, cut, price)
const TOWN_WEAR=[['天藍襯衫、米色長褲',0x8ecdf0,0xd8c9a4,0x7a5a3a,'shirt',95],['酒紅外套、灰褲子',0x8c2f45,0x55565e,0x1c1c22,'jacket',130],['芥末黃帽 T、墨綠褲子',0xd9a521,0x2f4a3c,0xf2f2f2,'hoodie',110],
  ['雅婷做的珊瑚色襯衫、白長褲',0xf0705c,0xf4f1ea,0x2f8f8a,'shirt',120]];   // x,z = middle of the room; the door faces the south road (+z)
const townAt={};for(const P of TOWN){if(P.dx==null)P.dx=-2.4;P.doorAt=[P.x+P.dx,P.z+P.d/2+.9];P.counter=P.counter||[P.x+.6,P.z-P.d/2+1.7];townAt[P.id]=P;}
// the petrol station at the west end: two pumps under a canopy (x, which way the pump's screen faces), painted bays to pull into.
// refuel() in 47-player.js takes these and the old pump by the park alike; washing, painting and tuning stay at the old one.
const GAS={x:-48,z:68.2},GAS_PUMPS=[[-50.5,Math.PI/2],[-45.5,-Math.PI/2]];
let townLight=null;
{const pc=cur,pr=root,T=WALL_T,A=TOWN_AREA,g=new THREE.Group();scene.add(g);root=g;cur=g;
  flat(A.x1-A.x0,74.2-A.z0,M.concrete,(A.x0+A.x1)/2,-.012,(A.z0+74.2)/2,1.4);                      // the pavement the whole street of shops stands on
  for(const P of TOWN){
    const H={no:0,lot:{tpl:'shop',forSale:false},mats:{ext:new THREE.MeshStandardMaterial({color:P.ext,bumpMap:plaster,bumpScale:.004,roughness:.9}),accent:new THREE.MeshStandardMaterial({color:P.accent,roughness:.6}),
        roof:new THREE.MeshStandardMaterial({color:P.accent,roughness:.8}),doorLeaf:new THREE.MeshStandardMaterial({color:P.accent,roughness:.45})}};
    const R={id:P.id,name:P.name,house:H,w:P.w,d:P.d,cx:P.x,cz:P.z,x0:P.x-P.w/2,x1:P.x+P.w/2,z0:P.z-P.d/2,z1:P.z+P.d/2,
      walls:{north:{mat:'wall'},east:{mat:'sage'},west:{mat:'sage'},south:{mat:'wall',open:[{kind:'door',c:P.dx,half:.6,y1:2.2}].concat(P.id==='garage'?[]:[{kind:'window',c:P.win?P.win[0]:1.2,half:P.win?P.win[1]:2,y0:.8,y1:2.2}])}}};
    H.rooms=[R];H.x0=R.x0-T;H.x1=R.x1+T;H.z0=R.z0-T;H.z1=R.z1+T;rooms.push(R);
    const fw=P.w+2*T,fd=P.d+2*T;cur=g;
    box(fw,T,fd,M.floor,P.x,-T/2,P.z);box(fw,T,fd,M.ceil,P.x,RH+T/2,P.z);box(fw+.4,.18,fd+.4,H.mats.roof,P.x,RH+T+.09,P.z);
    pboxes.push([H.x0-.2,H.x1+.2,RH,RH+T+.18,H.z0-.2,H.z1+.2]);
    for(const side of['north','east','south','west'])buildWall(R,side,R.walls[side]);
    cur=g;const front=R.z1+T;
    H.suite=P.id==='suite';
    box(fw,.5,.14,H.mats.roof,P.x,RH+.55,front-.05);                                                            // the board the name hangs on, above the roof edge
    {const c=cv(512,96),q=c.getContext('2d');q.fillStyle='#'+new THREE.Color(P.accent).getHexString();q.fillRect(0,0,512,96);q.strokeStyle='#fff0cc';q.lineWidth=5;q.strokeRect(6,6,500,84);
      q.fillStyle='#fff6dc';q.font='bold 60px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(P.name,256,51);
      const s=new THREE.Mesh(new THREE.PlaneGeometry(P.signW||4.2,(P.signW||4.2)*96/512),new THREE.MeshBasicMaterial({map:tex(c,false)}));s.position.set(P.x,RH+.62,front+.04);s.userData.dyn=true;g.add(s);}
    box(1.9,.08,.8,H.mats.accent,P.x+P.dx,2.42,front+.35);box(1.5,.05,.7,M.concrete,P.x+P.dx,.025,front+.3);      // a canopy and a step at the door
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
  // the boutique inside: three dressed mannequins, a tall fitting mirror, and the counter
  {const P=townAt.boutique,[cx,cz]=P.counter,back=P.z-P.d/2,solid=(x,z,w,d,h)=>{colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);pboxes.push([x-w/2,x+w/2,0,h,z-d/2,z+d/2]);};
    const hit=(w,h,d,x,y,z,tip,act)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));q.position.set(x,y,z);q.userData={dyn:true,tip,act};g.add(q);interact.push(q);};
    cur=g;
    box(2,1,.55,M.walnut,cx,.5,cz);box(2.15,.06,.68,M.linen,cx,1.03,cz);solid(cx,cz,2.15,.68,1.06);
    hit(2.15,1.2,.75,cx,.65,cz,'點一下：看衣服',()=>boutiqueMenu());
    TOWN_WEAR.forEach((W,i)=>{const mine=i===3,x=mine?P.x-3.4:P.x-3.1+i*1.15,z=mine?P.z+.6:back+.65,m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}),top=m(W[1]),bot=m(W[2]),shoe=m(W[3]);
      cyl(.32,.34,.05,M.walnut,x,.025,z,18);
      // the fourth is 雅婷's first piece: its stand waits empty until she has finished her lessons (see townStep)
      if(mine){const dn=new THREE.Group();dn.userData.dyn=true;g.add(dn);P.made=dn;cur=dn;}
      for(const k of[-1,1]){box(.13,.78,.16,bot,x+k*.09,.5,z);box(.14,.08,.26,shoe,x+k*.09,.09,z+.04);box(.09,.62,.11,top,x+k*.27,1.17,z);}
      box(.42,.64,.23,top,x,1.21,z);cyl(.05,.05,.1,M.linen,x,1.58,z,10);cyl(.12,.1,.24,M.linen,x,1.74,z,14);
      if(W[4]==='jacket')box(.1,.56,.02,M.trim,x,1.22,z+.12);else if(W[4]==='shirt')box(.03,.56,.02,M.trim,x,1.22,z+.12);else box(.24,.12,.12,top,x,1.55,z-.09);
      if(mine){box(.46,.07,.25,M.trim,x,1.02,z);cur=g;}   // a white sash, so hers stands out
      solid(x,z,.7,.6,1.85);hit(.72,1.9,.65,x,.95,z,mine?'點一下：看展示台':'點一下：試穿（'+W[0]+'）',mine?()=>{if(dreamDone('雅婷'))boutiqueMenu(null,i);else say('空的展示台。小雯說：「這裡留給新作品。」');}:()=>boutiqueMenu(null,i));});
    const mx=P.x+.7;box(1.02,2,.04,M.walnut,mx,1.05,back+.02);
    const mg=new THREE.PlaneGeometry(.86,1.82),uv=mg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
    const mm=new THREE.Mesh(mg,mirrorMat);mm.position.set(mx,1.06,back+.045);mm.userData={dyn:true,tip:'試衣鏡：看看自己',act:()=>boutiqueMenu()};g.add(mm);interact.push(mm);mirrors.push({mesh:mm,hw:.43,hh:.91});
  }
  // the clinic branch inside: the registration desk with the hours behind it, the doctor's desk and stool, an exam bed and a waiting bench
  {const P=townAt.clinicB,[cx,cz]=P.counter,D=P.doctor,back=P.z-P.d/2,solid=(x,z,w,d,h)=>{colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);pboxes.push([x-w/2,x+w/2,0,h,z-d/2,z+d/2]);};
    const hit=(w,h,d,x,y,z,tip,act)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));q.position.set(x,y,z);q.userData={dyn:true,tip,act};g.add(q);interact.push(q);};
    cur=g;
    box(2,1,.55,M.trim,cx,.5,cz);box(2.15,.06,.68,M.linen,cx,1.03,cz);solid(cx,cz,2.15,.68,1.06);box(.3,.22,.04,M.black,cx-.6,1.18,cz);
    hit(2.15,1.2,.75,cx,.65,cz,'點一下：掛號',()=>regMenu());
    box(1.3,.06,.7,M.walnut,D.x,.76,D.z+.75);for(const k of[-1,1])box(.08,.74,.6,M.steel,D.x+k*.58,.37,D.z+.75);solid(D.x,D.z+.75,1.3,.7,.8);
    box(.34,.24,.04,M.black,D.x+.35,.95,D.z+.7);hit(1.3,.5,.75,D.x,.95,D.z+.75,D.tip,D.menu);
    cyl(.22,.22,.08,M.coral,D.x,.47,D.z+1.55,14);cyl(.04,.05,.44,M.steel,D.x,.22,D.z+1.55,8);
    box(.8,.45,1.9,M.steel,9.5,.23,65.9);box(.82,.1,1.92,M.linen,9.5,.5,65.9);box(.6,.1,.4,M.trim,9.5,.6,65.2);solid(9.5,65.9,.82,1.92,.56);
    box(1.8,.08,.45,M.walnut,7.2,.45,67.55);for(const k of[-1,1])box(.08,.42,.4,M.black,7.2+k*.8,.21,67.55);box(1.8,.4,.06,M.walnut,7.2,.78,67.74);solid(7.2,67.55,1.8,.45,.5);
    const c=cv(512,192),q=c.getContext('2d');q.fillStyle='#1f4a38';q.fillRect(0,0,512,192);q.fillStyle='#8fd8b0';q.fillRect(30,66,60,20);q.fillRect(50,46,20,60);q.textAlign='center';q.textBaseline='middle';
    q.font='bold 40px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.fillText('掛號處',296,36);q.fillStyle='#e4efe6';q.font='32px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    q.fillText('看診　8:30–18:00',296,100);q.fillText('掛號 $15　預防針 $30',296,152);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.9),new THREE.MeshBasicMaterial({map:tex(c,false)}));b.position.set(cx+.3,1.95,back+.02);b.userData.dyn=true;g.add(b);
  }
  // the flats' lobby inside: the manager's desk, a wall of mailboxes (yours is the brass one), the to-let notice board and a bench
  {const P=townAt.aptHall,[cx,cz]=P.counter,back=P.z-P.d/2,solid=(x,z,w,d,h)=>{colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);pboxes.push([x-w/2,x+w/2,0,h,z-d/2,z+d/2]);};
    const hit=(w,h,d,x,y,z,tip,act)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));q.position.set(x,y,z);q.userData={dyn:true,tip,act};g.add(q);interact.push(q);};
    const sheet=(w,h,pw,ph,paint,x,y,z,ry)=>{const c=cv(pw,ph),q=c.getContext('2d');q.textAlign='center';q.textBaseline='middle';paint(q);const b=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(c,false)}));b.position.set(x,y,z);b.rotation.y=ry;b.userData.dyn=true;g.add(b);};
    cur=g;
    box(2,1,.55,M.walnut,cx,.5,cz);box(2.15,.06,.68,M.linen,cx,1.03,cz);solid(cx,cz,2.15,.68,1.06);box(.34,.06,.24,M.coral,cx-.6,1.09,cz);
    hit(2.15,1.2,.75,cx,.65,cz,'點一下：跟老陳說話',()=>aptMenu());
    const mx=20.6;box(3,1.38,.07,M.walnut,mx,1.25,back+.035);
    const gold=new THREE.MeshStandardMaterial({color:0xe0a828,roughness:.5}),tin=new THREE.MeshStandardMaterial({color:0x9aa6ac,roughness:.6});
    for(let r=0;r<3;r++)for(let k=0;k<6;k++){const x=mx-1.2+k*.48,y=.82+r*.43,mine=r===1&&k===2;box(.43,.38,.05,mine?gold:tin,x,y,back+.09);box(.2,.025,.01,M.black,x,y+.08,back+.12);}
    sheet(.36,.16,144,64,q=>{q.fillStyle='#8a2f22';q.fillRect(0,0,144,64);q.fillStyle='#fff6dc';q.font='bold 46px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.fillText('你的',72,34);},mx-.24,1.18,back+.125,0);
    sheet(1.2,.26,384,84,q=>{q.fillStyle='#2d5a68';q.fillRect(0,0,384,84);q.fillStyle='#fff6dc';q.font='bold 52px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.fillText('住戶信箱',192,44);},mx,2.12,back+.02,0);
    hit(3,1.4,.2,mx,1.25,back+.14,'點一下：開你的信箱',()=>aptMailbox());
    const ex=P.x+P.w/2;box(.05,1.1,1.5,M.walnut,ex-.025,1.5,65.4);
    sheet(1.36,.96,512,360,q=>{q.fillStyle='#f3ead2';q.fillRect(0,0,512,360);q.fillStyle='#8a2f22';q.font='bold 52px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.fillText('租屋公告',256,50);q.fillStyle='#2b2620';q.font='38px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
      q.fillText('套房　出售 $3000',256,140);q.fillText('兩房一廳　每週 $95',256,210);q.fillText('目前客滿',256,290);},ex-.06,1.5,65.4,-Math.PI/2);
    hit(.15,1.1,1.5,ex-.09,1.5,65.4,'點一下：看租屋公告',()=>aptBoard());
    box(1.6,.08,.45,M.walnut,21,.45,67.55);for(const k of[-1,1])box(.08,.42,.4,M.black,21+k*.7,.21,67.55);box(1.6,.4,.06,M.walnut,21,.78,67.74);solid(21,67.55,1.6,.45,.5);
    cyl(.2,.15,.38,M.coral,22.5,.19,62.5,12);cyl(.03,.03,.6,M.walnut,22.5,.65,62.5,6);for(const[dx,dy,dz]of[[0,1.05,0],[.14,.82,.05],[-.12,.9,-.06]]){const m=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshStandardMaterial({color:0x3f7a46,roughness:.9}));m.position.set(22.5+dx,dy,62.5+dz);g.add(m);}solid(22.5,62.5,.45,.45,1.2);
  }
  // your studio inside: a single bed along the east wall, a bedside lamp, a desk and stool under the west wall, a rug
  {const P=townAt.suite,back=P.z-P.d/2,solid=(x,z,w,d,h)=>{colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);pboxes.push([x-w/2,x+w/2,0,h,z-d/2,z+d/2]);};
    const std=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}),bx=P.x+1.3,bz=back+1.15;
    cur=g;
    box(1.04,.26,2.04,M.walnut,bx,.13,bz);box(.98,.2,1.98,M.linen,bx,.36,bz);box(1.02,.07,1.3,std(0x2d5a68),bx,.48,bz+.33);box(.62,.12,.38,M.trim,bx,.52,bz-.72);box(1.04,.9,.08,M.walnut,bx,.45,back+.08);solid(bx,bz,1.04,2.06,.5);
    box(.4,.5,.4,M.walnut,bx-.82,.25,back+.28);cyl(.03,.05,.22,M.brass,bx-.82,.61,back+.28,8);cyl(.11,.16,.16,new THREE.MeshBasicMaterial({color:0xffe6b0}),bx-.82,.79,back+.28,14);solid(bx-.82,back+.28,.4,.4,.5);
    box(.6,.06,1.1,M.walnut,P.x-1.65,.74,P.z-.4);for(const k of[-1,1])box(.5,.72,.06,M.black,P.x-1.65,.36,P.z-.4+k*.5);solid(P.x-1.65,P.z-.4,.6,1.1,.77);
    cyl(.19,.19,.07,M.coral,P.x-1.05,.46,P.z-.4,14);cyl(.04,.05,.44,M.black,P.x-1.05,.22,P.z-.4,8);
    flat(1.6,1.8,std(0xc4453a),P.x-.3,.006,P.z+.2);
    const q=new THREE.Mesh(new THREE.BoxGeometry(1.04,.5,2),new THREE.MeshBasicMaterial({visible:false}));q.position.set(bx,.5,bz);q.userData={dyn:true,tip:'點一下：在自己的套房睡覺',act:()=>{if(aptOwn&&!seat)lieDown();}};g.add(q);interact.push(q);
    ACT.suiteBed={type:'suiteBed',ap:[bx-.95,bz],an:[bx,.6,bz-.12],lie:true,pose:'lie',label:'在自己的套房睡覺 💤',owner:-2800,room:'suite',house:null,decorOff:true,
      q:new THREE.Quaternion().copy(lieQ)};
  }
  // the garage: a big roll-up door painted shut beside the people door and a concrete apron you can drive on; inside, a workbench, the tool wall,
  // a trolley jack under a spare wheel and a stack of tyres
  {const P=townAt.garage,[cx,cz]=P.counter,back=P.z-P.d/2,front=P.z+P.d/2+T,gx=P.x+1.2,solid=(x,z,w,d,h)=>{colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);pboxes.push([x-w/2,x+w/2,0,h,z-d/2,z+d/2]);};
    const std=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.7:r}),shut=std(0xb9c0c6,.5),red=std(0xc0392b,.5),tyre=std(0x1d1d20,.9),yellow=std(0xf2c230,.8),H=P.H;
    cur=g;
    for(const[z,face]of[[front,1],[P.z+P.d/2,-1]]){box(4.8,2.4,.05,shut,gx,1.2,z+face*.015);for(let y=.3;y<2.3;y+=.3)box(4.8,.025,.02,M.steel,gx,y,z+face*.045);
      for(const k of[-1,1])box(.14,2.5,.1,H.mats.accent,gx+k*2.47,1.25,z+face*.04);box(5.08,.14,.1,H.mats.accent,gx,2.47,z+face*.04);box(.5,.06,.06,M.black,gx,.55,z+face*.07);}
    flat(5.6,74-front,std(0x8b8883,.95),gx,-.008,(front+74)/2);for(const k of[-1,1])flat(.12,5.4,yellow,gx+k*2.1,-.004,front+3);flat(4.32,.12,yellow,gx,-.004,front+.5);
    box(2.2,.9,.6,H.mats.accent,cx,.45,cz);box(2.35,.08,.72,M.walnut,cx,.94,cz);solid(cx,cz,2.35,.72,.98);
    box(.34,.2,.22,red,cx-.75,1.08,cz);box(.22,.03,.03,M.black,cx-.75,1.21,cz);cyl(.1,.1,.18,M.steel,cx+.8,1.07,cz,12);
    const hit=new THREE.Mesh(new THREE.BoxGeometry(2.35,1.1,.8),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(cx,.6,cz);hit.userData={dyn:true,tip:'點一下：跟阿坤說話',act:()=>garageMenu()};g.add(hit);interact.push(hit);
    const tx=cx+1;box(3.2,1.3,.05,M.walnut,tx,1.6,back+.025);
    for(let i=0;i<7;i++){const x=tx-1.3+i*.3,len=.62-i*.05;box(.05,len,.04,M.steel,x,1.95-len/2,back+.07);box(.14,.1,.04,M.steel,x,1.97,back+.07);}                    // a row of spanners, big to small
    for(const[x,m]of[[tx+.95,red],[tx+1.3,yellow]]){box(.06,.5,.05,M.walnut,x,1.55,back+.07);box(.24,.12,.08,m,x,1.82,back+.08);}                                  // two hammers
    for(let i=0;i<5;i++)box(.07,.26,.05,i%2?red:yellow,tx-1.2+i*.28,1.15,back+.075);                                                                                // screwdrivers
    const jx=P.x+2.6,jz=P.z-.2;box(1.1,.14,.5,red,jx,.16,jz);for(const x of[-.42,.42])for(const z of[-.28,.28])box(.16,.16,.08,tyre,jx+x,.08,jz+z);            // the trolley jack
    box(.7,.09,.14,M.steel,jx-.12,.34,jz);cyl(.13,.13,.07,M.black,jx-.45,.42,jz,14);box(.06,.8,.06,M.steel,jx+.75,.55,jz);box(.08,.08,.34,M.black,jx+.75,.96,jz);solid(jx+.1,jz,1.5,.66,.5);
    for(let i=0;i<4;i++){cyl(.36,.36,.22,tyre,P.x+4.4,.11+i*.23,back+.6,18);cyl(.17,.17,.225,M.steel,P.x+4.4,.11+i*.23,back+.6,14);}solid(P.x+4.4,back+.6,.74,.74,.92);
    const c=cv(512,192),q=c.getContext('2d');q.fillStyle='#1d3550';q.fillRect(0,0,512,192);q.fillStyle='#fff0cc';q.textAlign='center';q.textBaseline='middle';
    q.font='bold 44px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.fillText('夕陽修車廠',256,42);q.font='34px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    q.fillText('營業　8:00–19:00',256,112);q.fillText('停車請停黃線內',256,162);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.72),new THREE.MeshBasicMaterial({map:tex(c,false)}));b.position.set(P.x-3.2,1.75,back+.02);b.userData.dyn=true;g.add(b);
  }
  // the station shop inside: the counter, shelves of snacks and oil, and the stack of spare fuel cans
  {const P=townAt.gasShop,[cx,cz]=P.counter,back=P.z-P.d/2,solid=(x,z,w,d,h)=>{colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);pboxes.push([x-w/2,x+w/2,0,h,z-d/2,z+d/2]);};
    const hit=(w,h,d,x,y,z,tip,act)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));q.position.set(x,y,z);q.userData={dyn:true,tip,act};g.add(q);interact.push(q);};
    const std=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7}),red=std(0xc0392b),teal=std(0x1f7f8c),gold=std(0xe0a828);
    cur=g;
    box(2,1,.55,teal,cx,.5,cz);box(2.15,.06,.68,M.linen,cx,1.03,cz);solid(cx,cz,2.15,.68,1.06);box(.3,.22,.04,M.black,cx-.6,1.18,cz);
    hit(2.15,1.2,.75,cx,.65,cz,'點一下：跟阿芬買東西',()=>gasMenu());
    const sx=P.x-P.w/2+.3;for(const y of[.4,.9,1.4]){box(.5,.05,2.2,M.walnut,sx,y,60.4);for(let i=0;i<6;i++)box(.24,.26,.22,[red,teal,gold][(i+Math.round(y*2))%3],sx,y+.16,59.55+i*.34);}   // shelves along the west wall
    for(const k of[-1,1])box(.5,1.45,.06,M.steel,sx,.725,60.4+k*1.13);solid(sx,60.4,.5,2.32,1.5);
    const ex=P.x+P.w/2-.35;box(.6,.3,1.6,M.walnut,ex,.15,61.6);
    for(let i=0;i<3;i++){const z=61.1+i*.5;box(.24,.46,.36,red,ex,.53,z);box(.06,.07,.2,M.black,ex,.8,z-.04);cyl(.04,.04,.09,M.black,ex,.8,z+.12,8);}
    solid(ex,61.6,.6,1.6,.85);hit(.65,.95,1.65,ex,.5,61.6,'點一下：看備用油桶',()=>gasMenu());
    const c=cv(512,192),q=c.getContext('2d');q.fillStyle='#14484b';q.fillRect(0,0,512,192);q.fillStyle='#fff0cc';q.textAlign='center';q.textBaseline='middle';
    q.font='bold 44px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.fillText('備用油桶　$25',256,56);q.font='34px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    q.fillText('半路沒油也不怕',256,120);q.fillText('每人限帶一桶',256,164);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.9),new THREE.MeshBasicMaterial({map:tex(c,false)}));b.position.set(cx-.4,1.95,back+.02);b.userData.dyn=true;g.add(b);
  }
  {const std=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.7:r}),teal=std(0x1f7f8c,.6),white=std(0xf4f1e8,.8),line=std(0xf4f1e8,.9),tar=std(0x77767a,.95);
    cur=g;
    flat(14,74-64.4,tar,GAS.x,-.008,(64.4+74)/2);
    for(const x of[-53,-48,-43]){for(const k of[-1,1])flat(.12,4.8,line,x+k*1.3,-.004,GAS.z);flat(2.72,.12,line,x,-.003,GAS.z-2.4);}   // three bays, open towards the road
    for(const[x,yaw]of GAS_PUMPS){const q=new THREE.Group();q.position.set(x,0,GAS.z);q.rotation.y=yaw;g.add(q);cur=q;PREFAB.pump();cur=g;
      colliders.push([x-.35,x+.35,GAS.z-.5,GAS.z+.5]);pboxes.push([x-.25,x+.25,0,1.8,GAS.z-.35,GAS.z+.35]);}
    for(const x of[-54.6,-41.4])for(const z of[65.2,71.2]){box(.24,3.7,.24,white,x,1.85,z);colliders.push([x-.14,x+.14,z-.14,z+.14]);pboxes.push([x-.12,x+.12,0,3.7,z-.12,z+.12]);}
    box(14,.28,7,white,GAS.x,3.84,68.2);box(14.1,.34,.1,teal,GAS.x,3.84,71.72);box(14.1,.34,.1,teal,GAS.x,3.84,64.68);for(const k of[-1,1])box(.1,.34,7,teal,GAS.x+k*7.02,3.84,68.2);
    pboxes.push([-55,-41,3.7,3.98,64.7,71.7]);
    for(const x of[-50.5,-45.5])box(1.6,.04,.9,new THREE.MeshBasicMaterial({color:0xfff0c8}),x,3.69,GAS.z,{shadow:false});   // lamps under the canopy
    const c=cv(512,96),q=c.getContext('2d');q.fillStyle='#1f6a6e';q.fillRect(0,0,512,96);q.strokeStyle='#fff0cc';q.lineWidth=5;q.strokeRect(6,6,500,84);
    q.fillStyle='#fff6dc';q.font='bold 58px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('夕陽加油站',256,51);
    const s=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.79),new THREE.MeshBasicMaterial({map:tex(c,false)}));s.position.set(GAS.x,4.14,71.8);s.userData.dyn=true;g.add(s);
  }
  // what stands inside each shop goes into its own group, drawn only when you come close (see townStep); walls, roof and signs stay
  g.updateMatrixWorld(true);
  for(const P of TOWN){const inner=new THREE.Group(),b=new THREE.Box3(),x0=P.x-P.w/2-.01,x1=P.x+P.w/2+.01,z0=P.z-P.d/2-.01,z1=P.z+P.d/2+.01;
    for(const o of g.children.slice()){if(!o.isMesh||o.userData.act)continue;b.setFromObject(o);if(b.min.x>=x0&&b.max.x<=x1&&b.min.z>=z0&&b.max.z<=z1&&b.max.y<RH)inner.add(o);}
    inner.userData.dyn=true;g.add(inner);weldStatic(inner);P.inner=inner;}
  weldStatic(g);townLight=new THREE.PointLight(0xffe6bc,0,9,2);townLight.position.set(TOWN[0].x,2.3,TOWN[0].z);scene.add(townLight);   // one lamp for the whole street: it goes to whichever shop you are near
  root=pr;cur=pc;}
const townOpen=P=>clock>=P.hours[0]&&clock<P.hours[1]&&!typhoonNow();
// the clerks and the lamp: called every frame
// (they stand under a roof all day, so their shadows are never worth drawing)
const noShade=c=>c.root.traverse(o=>{o.castShadow=false;});
function townStep(){
  carLotStep();
  let near=null,nd=30;
  for(const P of TOWN){const d=Math.hypot(P.x-pos.x,P.z-pos.z);if(d<nd){nd=d;near=P;}
    P.inner.visible=Math.hypot(Math.max(0,Math.abs(P.x-pos.x)-P.w/2),Math.max(0,Math.abs(P.z-pos.z)-P.d/2))<10;
    if(!P.staff)continue;
    if(!P.clerk){const S=P.staff,c=makePerson(person(S[0],S[1],S[2],S[3],S[4],S[5],0x151515,true,null,null,.8,.6,{}));
      interact[interact.length-1].userData={tip:P.tip,act:()=>P.menu()};c.root.position.set(P.counter[0]+.3,c.stand,P.counter[1]-.75);c.root.rotation.y=0;c.tag.hidden=true;noShade(c);P.clerk=c;}
    // a clerk is some twenty-five pieces: only drawn once you are close enough to make them out through the window
    P.clerk.root.visible=townOpen(P)&&d<14;P.clerk.hidden=!P.clerk.root.visible;
    const D=P.doctor;if(!D)continue;
    if(!D.who){const S=D.staff,c=makePerson(person(S[0],S[1],S[2],S[3],S[4],S[5],0x151515,true,null,null,.8,.6,{}));
      interact[interact.length-1].userData={tip:D.tip,act:D.menu};c.root.position.set(D.x,c.stand,D.z);c.root.rotation.y=0;c.tag.hidden=true;noShade(c);D.who=c;}
    D.who.root.visible=P.clerk.root.visible;D.who.hidden=P.clerk.hidden;}
  townAt.boutique.made.visible=townAt.boutique.inner.visible&&dreamDone('雅婷');
  neonStep();mainStarStep();
  if(near)townLight.position.set(near.x,2.3,near.z);townLight.intensity=near?.35+.9*dark:0;
  // trying something on ends when the menu goes away (closed, or taken over by another talk) or you leave the shop
  if(tryOn&&(!tryOn.p.isConnected||$('talk').hidden||ride||!inShop(townAt.boutique)||!townOpen(townAt.boutique))){if(tryOn.p.isConnected)$('talk').hidden=true;endTry();}
}
const inShop=P=>Math.abs(pos.x-P.x)<P.w/2&&Math.abs(pos.z-P.z)<P.d/2;
let tryOn=null;   // {was: the outfit you came in with, p: the line in the menu that belongs to this fitting}
function endTry(){if(!tryOn)return;const was=tryOn.was;tryOn=null;wear(was);say('你把試穿的衣服換下來了。');}
function boutiqueMenu(line,pick){const P=townAt.boutique;if(ride){say('先下車，走進衣舖再看衣服。');return;}
  if(!inShop(P)){say('走進衣舖裡，才能看衣服。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='👗 晚霞衣舖';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(!townOpen(P)){p.textContent='衣舖休息中。早上 10 點到晚上 9 點營業，颱風天不開。';add('好',()=>{el.hidden=true;});return;}
  const mine=i=>wearOwned.includes(SHOP_WEAR.length+i),id=i=>WEAR_FREE+SHOP_WEAR.length+i;
  if(pick!=null){const was=tryOn?tryOn.was:outfit;wear(id(pick));
    if(mine(pick)){tryOn=null;line='你換上了自己的「'+TOWN_WEAR[pick][0]+'」。';}
    else{tryOn={was,i:pick,p};line='小雯：「你穿起來很有精神！鏡子在旁邊，喜歡再買。」（試穿中：'+TOWN_WEAR[pick][0]+'）';}}
  else if(tryOn)tryOn.p=p;
  p.textContent=line||(dreamDone('雅婷')?'小雯：「歡迎！雅婷做的新衣服掛出來了，四套都可以試穿。」':'小雯：「歡迎！這三套只有我們店裡有，都可以試穿。」')+'你有 $'+cash+'。';
  if(tryOn){const i=tryOn.i,W=TOWN_WEAR[i],c=W[5];
    add('買下這套 $'+c,()=>{if(cardShort(c)){boutiqueMenu('小雯：「這套要 $'+c+' 喔，錢帶夠再來。」');return;}
      cash-=c;wearOwned.push(SHOP_WEAR.length+i);tryOn=null;sfxCoin();stats.boutique=(stats.boutique||0)+1;actKey='';saveGame();boutiqueMenu('小雯：「謝謝光臨！」這套是你的了，回家點衣櫃左邊的門也換得到。');});
    add('換回原本的衣服',()=>{endTry();boutiqueMenu();});}
  TOWN_WEAR.forEach((W,i)=>{if(tryOn&&tryOn.i===i||outfit===id(i)||i===3&&!mine(i)&&!dreamDone('雅婷'))return;add(mine(i)?'穿上：'+W[0]+'（已買）':'試穿：'+W[0]+' $'+W[5],()=>boutiqueMenu(null,i));});
  mainBoutiqueButtons(add);add('不用了，謝謝',()=>{endTry();el.hidden=true;});}
function dinerMenu(line){const P=townAt.diner;if(ride){say('先下車，走進食堂再點餐。');return;}
  if(Math.hypot(pos.x-P.counter[0],pos.z-P.counter[1])>4){say('走近櫃台一點，才能點餐。');return;}
  const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent='🍜 夕陽食堂';const p=document.createElement('p');el.append(h,p);
  const add=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};
  if(!townOpen(P)){p.textContent='食堂休息中。早上 7 點到晚上 10 點營業，颱風天不開。';add('好',()=>{el.hidden=true;});return;}
  p.textContent=line||'阿珠：「歡迎！現炒現吃最好吃。」你有 $'+cash+'。';
  const buy=(name,c,fn)=>add(name+' $'+c,()=>{if(cardShort(c)){dinerMenu('阿珠：「這個要 $'+c+' 喔，錢帶夠再來。」');return;}cash-=c;sfxCoin();fn();actKey='';saveGame();});
  buy('熱炒定食（在店裡吃：體力補滿，跑步 3 分鐘不累）',45,()=>{stam=1;buzzUntil=performance.now()+180000;stats.diner=(stats.diner||0)+1;dinerMenu('熱騰騰的定食上桌，你吃得一粒飯都不剩。（體力補滿，3 分鐘內跑步不會累）');});
  buy('外帶便當',32,()=>{food.bento++;stats.dinerOut=(stats.dinerOut||0)+1;dinerMenu('阿珠幫你把便當包好。（放進背包：按 I 可以自己吃，也可以送人）');});
  mainDinerButtons(add);eatsButtons(add);add('不用了，謝謝',()=>{el.hidden=true;});}
// the clinic branch: pay at the desk for a number, then walk over to the doctor. One number is good for one visit, today only.
// What you can only get here is the flu shot: for three days a soaking in the cold rain does not give you a cold.
let clinicReg=-1,fluShot=-9;const FLU_DAYS=3;
const fluSafe=()=>day>=fluShot&&day<fluShot+FLU_DAYS;
function clinicTalk(title,line){const el=$('talk');el.hidden=false;el.textContent='';talkN=null;const h=document.createElement('strong');h.textContent=title;const p=document.createElement('p');p.textContent=line;el.append(h,p);
  return(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=()=>{fn();canvas.focus({preventScroll:true});};el.appendChild(b);};}
function clinicReady(){const P=townAt.clinicB;if(ride){say('先下車，走進診所分院再看病。');return false;}
  if(!inShop(P)){say('走進診所分院裡，才能掛號看病。');return false;}
  if(!townOpen(P)){clinicTalk('🏥 夕陽診所分院','分院休息中。早上 8 點半到晚上 6 點看診，颱風天不開。')('好',()=>{$('talk').hidden=true;});return false;}
  return true;}
function regMenu(line){if(!clinicReady())return;const done=clinicReg===day;
  const add=clinicTalk('🏥 掛號櫃台',line||(done?'小琪：「你已經掛號了，直接去找王醫生就可以。」':'小琪：「你好，今天哪裡不舒服？先掛號，再讓王醫生看看。」你有 $'+cash+'。'));
  if(!done)add('掛號 $15',()=>{if(cardShort(15)){regMenu('小琪：「掛號費 $15，錢帶夠再來喔。」');return;}cash-=15;clinicReg=day;sfxCoin();stats.clinicB=(stats.clinicB||0)+1;actKey='';saveGame();regMenu('小琪：「掛好了，你是 '+(3+stats.clinicB)+' 號。往右邊走，王醫生在等你。」');});
  mainClinicButtons(add);add(done?'好':'不用了，謝謝',()=>{$('talk').hidden=true;});}
function doctorMenu(line){if(!clinicReady())return;
  if(!line&&clinicReg!==day){const add=clinicTalk('🏥 王醫生','王醫生：「請先到櫃台掛號喔。」');mainDoctorButtons(add);add('好',()=>{$('talk').hidden=true;});return;}
  const add=clinicTalk('🏥 王醫生',line||'王醫生：「請坐。今天想看什麼？」你有 $'+cash+'。');
  const done=t=>{clinicReg=-1;actKey='';saveGame();doctorMenu(t);};
  if(clinicReg===day){
    if(meCold)add('看感冒（掛號費已付）',()=>{meCold=null;stam=1;stats.clinicBCold=(stats.clinicBCold||0)+1;done('王醫生：「淋雨著涼了。藥拿回去吃，今天就會舒服了。」（感冒好了，體力回滿）');});
    else{add('健康檢查（掛號費已付）',()=>{stam=1;stats.clinicBCheck=(stats.clinicBCheck||0)+1;done('王醫生量了血壓、聽了心跳：「很健康！喝口水，休息一下就有精神了。」（體力回滿）');});
      if(!fluSafe())add('打感冒預防針 $30（'+FLU_DAYS+' 天淋雨不會感冒）',()=>{if(cardShort(30)){doctorMenu('王醫生：「預防針要 $30，錢帶夠再打。掛號還算數。」');return;}cash-=30;fluShot=day;soakLong=0;sfxCoin();stats.fluShot=(stats.fluShot||0)+1;done('王醫生：「好了，一點點痛而已。」（'+FLU_DAYS+' 天內淋雨不會感冒）');});}}
  mainDoctorButtons(add);add('謝謝醫生',()=>{$('talk').hidden=true;});}
// 晚風公寓's lobby: your own mailbox holds one new letter each game day (a neighbour's hello, sometimes with a little money in it);
// the notice board only tells you what the flats cost (none is free to rent).
let aptMailDay=-9;
const APT_LETTERS=[['「最近天氣多變，出門記得帶傘喔。」',0],['「上次謝謝你跟我打招呼，心情好了一整天。一點小意思，拿去喝飲料。」',10],['「傍晚的海邊很漂亮，有空去走走吧。」',0],
  ['「整理抽屜找到之前欠你的零錢，現在還你。」',6],['「市中心愈來愈熱鬧了，改天一起去食堂吃飯！」',0],['「我中了一點小獎，分你沾沾喜氣。」',15],['「晚上早點睡，不要太累了。」',0]];
function aptIn(){if(ride){say('先下車，走進公寓大廳再說。');return false;}if(!inShop(townAt.aptHall)){say('走進晚風公寓的大廳裡，才能用這個。');return false;}return true;}
const aptClose=()=>{$('talk').hidden=true;};
function aptMailbox(){if(!aptIn())return;
  if(aptMailDay===day){clinicTalk('📮 你的信箱','信箱是空的，明天再來看看。')('好',aptClose);return;}
  const L=people.filter(n=>!n.o.kid),who=L[(day*5+2)%L.length].o.name,[text,gift]=APT_LETTERS[day%APT_LETTERS.length];
  aptMailDay=day;cash+=gift;if(gift)sfxCoin();else sfxDoor(pos.x,pos.z);stats.aptMail=(stats.aptMail||0)+1;actKey='';saveGame();
  clinicTalk('📮 你的信箱',who+'寫給你的信：'+text+(gift?'（信封裡有 $'+gift+'，你現在有 $'+cash+'）':''))('收好了',aptClose);}
// the studio next door: bought once, kept in the save; the bed only counts when it is yours
const APT_PRICE=3000;let aptOwn=false;
function setAptOwn(v){aptOwn=v;ACT.suiteBed.decorOff=!v;}
function aptBuy(){if(!aptIn()||aptOwn||!townOpen(townAt.aptHall))return;
  if(cardShort(APT_PRICE)){aptMenu('老陳：「套房要 $3000 喔，錢存夠了再來。」');return;}
  cash-=APT_PRICE;setAptOwn(true);sfxCoin();stats.aptBuy=(stats.aptBuy||0)+1;actKey='';saveGame();aptMenu('老陳把鑰匙交給你：「恭喜！就是西邊隔壁那一間，床鋪好了，累了就去睡。」');}
function aptBoard(){if(!aptIn())return;
  clinicTalk('📋 租屋公告',aptOwn?'套房：已經是你的了（大廳西邊隔壁）。兩房一廳：每週 $95，目前客滿。':'套房：出售 $3000，找櫃台的老陳。兩房一廳：每週 $95，目前客滿。')('知道了',aptClose);}
function aptMenu(line){if(!aptIn())return;
  if(!townOpen(townAt.aptHall)){clinicTalk('🏢 晚風公寓','管理員下班了。早上 6 點到晚上 11 點在櫃台，颱風天不上班。信箱隨時可以開。')('好',aptClose);return;}
  const add=clinicTalk('🏢 晚風公寓',line||(aptMailDay===day?'老陳：「今天的信你拿過了。牆上有租屋公告，有興趣可以看看。」':'老陳：「回來啦！你的信箱好像有信喔，牆上黃銅色那一格。」'));
  mainAptButtons(add);if(!aptOwn)add('買套房 $3000',aptBuy);add('開我的信箱',()=>aptMailbox());add('看租屋公告',()=>aptBoard());add('沒事，再見',aptClose);}
// the garage: the mechanic says hello, tells you the hours, and fits what only this garage has: a coloured light under your own car.
// It is one flat glowing sheet just above the road (no real lamp, so it costs one draw), and it goes wherever the car goes.
let neonCol=-1,neonMesh=null;   // -1 = not fitted
const NEON=[['海水藍',0x28d8ff],['桃紅',0xff3fa4],['萊姆綠',0x6dff3a]],NEON_FIT=150,NEON_SWAP=20;
function neonStep(){
  if(neonCol<0){if(neonMesh)neonMesh.visible=false;return;}
  if(!neonMesh){const c=cv(256,160),q=c.getContext('2d');q.shadowColor='#fff';q.shadowBlur=34;q.shadowOffsetX=256;q.fillStyle='#fff';q.fillRect(44-256,40,168,80);q.fillRect(44-256,40,168,80);   // only the blurred shadow of a box drawn off the canvas: soft all round
    neonMesh=new THREE.Mesh(new THREE.PlaneGeometry(5.6,3.3),new THREE.MeshBasicMaterial({map:tex(c,false),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
    neonMesh.rotation.x=-Math.PI/2;neonMesh.position.y=.025;neonMesh.userData.dyn=true;}
  const g=rides[0].g;if(neonMesh.parent!==g)g.add(neonMesh);   // the car's model is swapped when you change its body or have it brought to you
  neonMesh.visible=true;neonMesh.material.color.setHex(NEON[neonCol][1]);neonMesh.material.opacity=.6+.35*dark;}
// your car counts as parked at the garage when it stands still within 8 m of the middle of the concrete in front
const onApron=r=>{const P=townAt.garage;return!r.away&&Math.abs(r.v)<.3&&Math.hypot(r.x-(P.x+1.2),r.z-70)<8;};
const neonCarHere=()=>onApron(rides[0]);
// 阿坤 makes the car and the motorbike as good as new, one at a time, when it stands on the concrete (the pump only gets them back to 70%)
const apronMoto=()=>rides.find(r=>r.kind==='moto'&&!r.scoot&&onApron(r));
const apronScoot=()=>!scooter.demo&&onApron(scooter);
const apronSport=()=>!sportsCar.demo&&onApron(sportsCar);
const apronTruck=()=>!truck.demo&&onApron(truck);
function fixMenu(line){const P=townAt.garage;if(ride||!inShop(P)||!townOpen(P)){garageMenu();return;}
  const sd=scooter.demo?0:scooter.dmg,rd=sportsCar.demo?0:sportsCar.dmg,td=truck.demo?0:truck.dmg;
  const add=clinicTalk('🔧 修車',line||(carDmg<=.02&&motoDmg<=.02&&sd<=.02&&rd<=.02&&td<=.02?'阿坤：「你的車都好好的，不用修。」':'阿坤：「汽車車況 '+Math.round((1-carDmg)*100)+'%，機車車況 '+Math.round((1-motoDmg)*100)+'%'+(scooter.demo?'':'，速克達車況 '+Math.round((1-sd)*100)+'%')+(sportsCar.demo?'':'，跑車車況 '+Math.round((1-rd)*100)+'%')+(truck.demo?'':'，小貨車車況 '+Math.round((1-td)*100)+'%')+'。要修的那一台停到門口的水泥坪上。」'));
  const job=(label,dmg,rate,here,fix,done)=>{if(dmg<=.02||!here())return;const c=Math.max(5,Math.ceil(dmg*rate));add(label+c,()=>{if(!here()){fixMenu();return;}
    if(cardShort(c)){fixMenu('阿坤：「修理要 $'+c+'，錢帶夠再來。」');return;}cash-=c;fix();sfxCoin();noise(.5,300,.8,.2);stats.garageFix=(stats.garageFix||0)+1;actKey='';saveGame();fixMenu(done);});};
  job('修汽車（恢復到 100%）$',carDmg,90,neonCarHere,()=>{carDmg=0;applyTune();},'阿坤敲敲打打了一陣：「汽車修好了，跟新的一樣。」');
  job('修機車（恢復到 100%）$',motoDmg,60,()=>!!apronMoto(),()=>{motoDmg=0;motoTune();},'阿坤敲敲打打了一陣：「機車修好了，跟新的一樣。」');
  job('修速克達（恢復到 100%）$',sd,60,apronScoot,()=>{scooter.dmg=0;scootTune(scooter);},'阿坤敲敲打打了一陣：「速克達修好了，跟新的一樣。」');
  job('修跑車（恢復到 100%）$',rd,90,apronSport,()=>{sportsCar.dmg=0;sportTune(sportsCar);},'阿坤敲敲打打了一陣：「跑車修好了，跟新的一樣。」');
  job('修小貨車（恢復到 100%）$',td,90,apronTruck,()=>{truck.dmg=0;sportTune(truck);},'阿坤敲敲打打了一陣：「小貨車修好了，跟新的一樣。」');
  add('回上一頁',()=>garageMenu());}
// a dead engine can be towed here: the car or motorbike is set down on the concrete, nose to the door
const TOW_HOME=20;
function towHome(r){const P=townAt.garage,car=r.kind==='car';r.x=P.x+1.2+(r===truck?-6:r===sportsCar?-3.2:car?-.7:r.scoot?3.2:1.9);r.z=car?70:69.5;r.h=Math.PI/2;r.v=0;r.g.position.set(r.x,0,r.z);r.g.rotation.set(0,r.h,0);if(car){parkT=0;parkTix=0;}}
function garageMenu(line){const P=townAt.garage;if(ride){say('先下車，走進修車廠再找阿坤。');return;}
  if(!inShop(P)){say('走進修車廠裡，才能跟阿坤說話。');return;}
  if(!townOpen(P)){clinicTalk('🔧 夕陽修車廠','修車廠打烊了。早上 8 點到晚上 7 點營業，颱風天不開。')('好',()=>{$('talk').hidden=true;});return;}
  const add=clinicTalk('🔧 夕陽修車廠',line||'阿坤：「喔，來啦！要看車嗎？」');
  mainGarageButtons(add);add('打聲招呼',()=>{stats.garage=(stats.garage||0)+1;actKey='';saveGame();garageMenu('阿坤放下扳手：「你好啊！我是阿坤，這間修車廠我顧的。車子有什麼事，停到門口來找我。」');});
  add('問營業時間',()=>garageMenu('阿坤：「早上 8 點開到晚上 7 點，颱風天休息。」'));
  add('修車',()=>fixMenu());
  add('底盤彩燈',()=>neonMenu());
  add('先走了，掰掰',()=>{$('talk').hidden=true;});}
const NEON_FIT_TXT=['加裝海水藍彩燈 $150','加裝桃紅彩燈 $150','加裝萊姆綠彩燈 $150'],NEON_SWAP_TXT=['換成海水藍 $20','換成桃紅 $20','換成萊姆綠 $20'],
  NEON_DONE_TXT=['阿坤鑽到車底忙了一陣：「好了，海水藍的，晚上很好看。」','阿坤鑽到車底忙了一陣：「好了，桃紅色的，整條街都會看你。」','阿坤鑽到車底忙了一陣：「好了，萊姆綠的，很有精神。」'];
function neonMenu(line){const P=townAt.garage;if(ride||!inShop(P)||!townOpen(P)){garageMenu();return;}
  const here=neonCarHere();
  const add=clinicTalk('🔧 底盤彩燈',line||(!here?'阿坤：「先把你的車開到門口的水泥坪停好，我才裝得到。」':neonCol<0?'阿坤：「車底裝一圈彩燈，三種顏色讓你挑。裝一次 $150，之後換色 $20。」':'阿坤：「彩燈還亮著呢。要換個顏色，還是拆掉？」'));
  if(here){const c=neonCol<0?NEON_FIT:NEON_SWAP;
    NEON.forEach((N,i)=>{if(i===neonCol)return;add(neonCol<0?NEON_FIT_TXT[i]:NEON_SWAP_TXT[i],()=>{if(!neonCarHere()){neonMenu();return;}
      if(cardShort(c)){neonMenu(c===NEON_FIT?'阿坤：「裝一組要 $150，錢帶夠再來。」':'阿坤：「換色要 $20，錢帶夠再來。」');return;}
      cash-=c;neonCol=i;neonStep();sfxCoin();stats.neon=(stats.neon||0)+1;actKey='';saveGame();neonMenu(NEON_DONE_TXT[i]);});});
    if(neonCol>=0)add('拆掉彩燈（免費）',()=>{neonCol=-1;neonStep();saveGame();neonMenu('阿坤把燈拆了下來：「想裝再來找我。」');});}
  add('回上一頁',()=>garageMenu());}
// the station shop sells what only it has: one spare can of petrol to carry (you can only hold one). When your car or scooter has run low
// anywhere, stand beside it and pour the can in.
let fuelCan=false;const CAN_PRICE=25,CAN_ADD=.35;
const pourCar=()=>fuelCan&&!ride&&!onBus&&!seat&&rides.find(r=>r.S.tank&&!r.S.water&&!r.away&&r.fuel<=.15&&Math.hypot(r.x-pos.x,r.z-pos.z)<3);
function pourCan(){const r=pourCar();if(!r)return;fuelCan=false;r.fuel=Math.min(1,r.fuel+CAN_ADD);sfxDoor(pos.x,pos.z);stats.canPoured=(stats.canPoured||0)+1;actKey='';saveGame();
  say('🛢️ 你把備用油倒進去了，'+r.S.name+'的油現在 '+Math.round(r.fuel*100)+'%。');}
function gasMenu(line){const P=townAt.gasShop;if(ride){say('先下車，走進加油站小舖再買東西。');return;}
  if(!inShop(P)){say('走進加油站小舖裡，才能買東西。');return;}
  if(!townOpen(P)){clinicTalk('⛽ 加油站小舖','小舖打烊了。早上 6 點到晚上 10 點營業，颱風天不開。加油機還是可以用。')('好',()=>{$('talk').hidden=true;});return;}
  const add=clinicTalk('⛽ 加油站小舖',line||(fuelCan?'阿芬：「你手上已經有一桶了。車子沒油的時候，站在車旁倒進去就好。」':'阿芬：「備用油桶 $25，一次只能帶一桶。半路沒油，下車站在車旁就能倒。」你有 $'+cash+'。'));
  mainGasButtons(add);
  if(!fuelCan)add('買備用油桶 $25',()=>{if(cardShort(CAN_PRICE)){gasMenu('阿芬：「一桶 $25，錢帶夠再來喔。」');return;}cash-=CAN_PRICE;fuelCan=true;sfxCoin();stats.gasShop=(stats.gasShop||0)+1;actKey='';saveGame();gasMenu('阿芬遞給你一桶油：「拿好喔，用掉了再來買。」');});
  add(fuelCan?'好':'不用了，謝謝',()=>{$('talk').hidden=true;});}
// its picture on the two maps
function townMap(g,X,Y,k,radar){for(const P of TOWN){g.fillStyle='#'+new THREE.Color(P.accent).getHexString();g.fillRect(X(P.x-P.w/2),Y(P.z-P.d/2),k*P.w,k*P.d);
  if(!radar&&!P.noLabel){g.fillStyle='#fff';g.fillText(cvT(P.icon+P.name),X(P.x),Y(P.z+(P.labelZ||(TOWN.indexOf(P)%2?5.5:0))));}}
  if(!radar){g.fillStyle='#fff';g.fillText(cvT('⛽夕陽加油站'),X(GAS.x),Y(GAS.z-3));}
  if(!radar&&stallOn()){g.fillStyle='#fff';g.fillText(cvT('🎀春嬌的小飾品'),X(STALL.x),Y(STALL.z-7));}
  carLotMap(g,X,Y,k,radar);}
