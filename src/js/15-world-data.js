/* ---------- world data ---------- */
// Everything that makes THIS street this street. Change the numbers and the world changes;
// nothing below this file knows where a sofa or a house is. Units are metres; x is along the street, z is across it.
//
// TEMPLATES: a house design, drawn once. A room:  x,z = its middle, measured from the middle of the house.  w,d = inside size.
//   walls: one entry per side. mat = material name. inner:true = the other side of this wall is another room.
//          open = holes:  {kind:'window', c, half, y0, y1}   c = where along the wall (the room's own x or z)
//                         {kind:'door',   c, half, y1}       a real door. front:true = the front door of the house
//          a side set to null has no wall of its own: the room next door already built it.
//   furniture: measured from the middle of the room. rot = quarter turns (0, 1, 2, 3).
// WORLD.lots: where copies of a template stand. flip:true turns the whole house around to face the other way.
const TEMPLATES={
  cottage:{
    rooms:[
      {id:'living',name:'客廳',x:0,z:0,w:6,d:5,
        walls:{
          north:{mat:'wall',open:[{kind:'window',c:0,half:1.7,y0:.45,y1:2.45}]},
          east:{mat:'accent',inner:true,open:[{kind:'door',c:.2,half:.45,y1:2.1}]},
          south:{mat:'wall',open:[{kind:'window',c:-1.75,half:.6,y0:.95,y1:2.1},{kind:'door',c:1.9,half:.45,y1:2.1,front:true}]},
          west:{mat:'wall'}},
        furniture:[
          {type:'rug',x:-.95,z:.3},
          {type:'tvConsole',x:-3,z:.3},
          {type:'sofa',x:.45,z:.3},
          {type:'coffeeTable',x:-1,z:.3},
          {type:'bookshelf',x:3,z:-1.05},
          {type:'art',x:-.3,z:2.5,seed:0},
          {type:'plant',x:-2.4,z:-1.9},
          {type:'lampCorner',x:-2.45,z:1.95},
          {type:'neon',x:-3,z:-1.45,rot:2},
          {type:'kitchen',x:3,z:1.58},                                   // a kitchenette on the wall between the bedroom door and the front door
          {type:'item',kind:'flashlight',x:-2.72,y:.545,z:.15},        // things you can take and use
          {type:'item',kind:'umbrella',x:2.78,z:2.28},
          // places on the open floor where people do things
          {type:'spot',kind:'window',x:-.5,z:-1.95,yaw:Math.PI,pose:'window',label:'看海'},
          {type:'spot',kind:'window',x:.6,z:-1.95,yaw:Math.PI,pose:'window',label:'看海'},
          {type:'spot',kind:'stretch',x:1.6,z:-1.55,yaw:Math.PI,pose:'stretch',label:'伸展'},
          {type:'spot',kind:'dance',x:-1.85,z:-.95,yaw:Math.PI/2,pose:'dance',label:'跳舞'},
          {type:'spot',kind:'dance',x:-.9,z:-1.25,yaw:-2.2,pose:'dance',label:'跳舞'},
          {type:'spot',kind:'ball',chase:true,pose:'idle',label:'踢籃球'}
        ]},
      {id:'bedroom',name:'臥室',x:5.16,z:-.5,w:4,d:4,
        walls:{
          north:{mat:'wall',open:[{kind:'window',c:0,half:1.1,y0:.75,y1:2.3}]},
          east:{mat:'sage'},south:{mat:'wall'},
          west:null},                                               // the living room's east wall is this room's west wall
        furniture:[
          {type:'rug',x:-.6,z:.3,w:1.6,d:2.2},
          {type:'bed',x:.88,z:-.3,rot:1},
          {type:'nightstand',x:1.72,z:-1.44},
          {type:'wardrobe',x:-.9,z:2},
          {type:'lampCorner',x:1.3,z:1.35},
          {type:'plant',x:-1.55,z:-1.55},
          {type:'art',x:.9,z:2,seed:1},
          {type:'spot',kind:'window',x:-.4,z:-1.5,yaw:Math.PI,pose:'window',label:'看海'},
          {type:'spot',kind:'bedside',x:.3,z:1.05,yaw:Math.PI,pose:'idle',pub:true,label:'探病'}       // where a visitor stands when someone in this bed is ill
        ]}
    ],
    balls:[                                                         // 'all' houses get every ball, 'few' get the first two
      {kind:'basket',x:1.7,z:-1.9},{kind:'tennis',x:4.2,z:.6},
      {kind:'beach',x:-1.6,z:1.3},{kind:'bowl',x:2.3,z:.4},
      {kind:'tennis',x:-1.9,z:-.6},{kind:'tennis',x:-1.7,z:-.95},{kind:'tennis',x:-.85,y:.445,z:.75},
      {kind:'orb',x:2.55,z:1.3}
    ],
    stools:[{x:-.35,z:1.95}],
    chairs:[{x:.8,z:2}]},                                            // a wooden chair with a back, by the south wall: push it, kick it over, pick it up                                       // a light wooden stool in the living room: a physics object you can bump, kick or knock over
  // a little shop: one big room with a counter, shelves and a wide front window
  shop:{
    rooms:[
      {id:'shop',name:'店裡',x:0,z:0,w:7,d:6,
        walls:{
          north:{mat:'wall'},east:{mat:'sage'},west:{mat:'sage'},
          south:{mat:'wall',open:[{kind:'door',c:-2.3,half:.5,y1:2.1,front:true},{kind:'window',c:1,half:1.7,y0:.6,y1:2.3}]}},
        furniture:[
          {type:'counter',x:1.6,z:-1.7},
          {type:'bookshelf',x:-3.5,z:-1.6,rot:2},{type:'bookshelf',x:-3.5,z:.2,rot:2},
          {type:'rack',x:-.6,z:.3},{type:'rack',x:1.4,z:1.2},
          {type:'lampCorner',x:2.5,z:-2.5},
          {type:'art',x:-1,z:-3,seed:0,rot:2},
          {type:'clothesRail',x:3.25,z:.9},                               // outfits you can buy
          {type:'item',kind:'umbrella',x:-2.9,z:2.6}
        ]}
    ],
    balls:[]}
};
// a person: looks, working hours (shift, or null for none), bedtime, and character
const person=(name,h,skin,hair,top,bottom,shoe,long,shift,bed,patience,playful,w)=>({name,h,skin,hair,top,bottom,shoe,long,shift,bed,patience,playful,w});
const WORLD={
  name:'夕陽街',
  h:2.8,                                                           // ceiling height, same in every room
  clock:17.4,
  bounds:{x0:-64,x1:45,z0:-26,z1:31},                               // (z up to 31: the back alley behind the south row of houses)
  alley:{x0:-38,x1:33,z0:27.2,z1:30.2,fence:26.3,gates:[-31.5,-18,-4,10,21]},                               // as far as anyone can walk
  east:{x0:40.3,x1:67,z0:-8,z1:74},                                 // the strip with the junction and the side street
  side:{x0:49,x1:56},                                              // the side street runs south from the main street between these x
  shore:-12.5,
  // the block: two more roads that close the ring with the main street (north) and the side street (east): one running south from the
  // main street at the far west, one along the top of the block. strips = the ground they add to what you can walk and drive on.
  loop:{zebraMain:-65.5,zebraWest:16.5,zebraSide:72.5,zebraSouth:45.2,   // zebra crossings at the two new junctions (an x, a z, a z, an x)
    west:{x0:-75,x1:-68},south:{z0:76,z1:83},strips:[{x0:-78,x1:-58,z0:0,z1:86},{x0:-78,x1:67,z0:68,z1:86},{x0:-56,x1:36,z0:58,z1:72}]},
  isle:{x:-48,z:-52,r:10},                                            // the lighthouse island, out to the north-west: only a boat gets you there
  pier:{x0:19,x1:21.4,z0:-24.6,z1:-12.2},
  rafts:[[-36,-30,1.7],[-12,-30,1.7],[22,-36,1.7]],                 // wooden swimming rafts moored in the bay: x, z, half-width. Somewhere to climb out and get your breath back                           // a wooden pier out over the sea
  zebra2:27.5,                                                       // the z of the zebra crossing on the side street                                                     // the sea starts here (everything with a smaller z is water)
  street:{z0:6,z1:13,walk:2},                                      // the road runs along x between z0 and z1, with a sidewalk on each side
  start:{x:-5.5,z:5.1,yaw:-1.2,pitch:-.03},
  rides:[{kind:'car',x:-1.2,z:4.15,h:-.028},{kind:'bike',x:4.1,z:2.45,h:0},{kind:'moto',x:-9.4,z:15.7,h:Math.PI/2},{kind:'boat',x:22.7,z:-17.5,h:Math.PI/2}],   // things you can ride. h = which way it points (0 is along +x)                                       // your car, parked by the kerb. h = which way it points (0 is along +x)                        // where you stand when the page opens
  parkSpots:[{x:-18.1,z:1.7,h:-Math.PI/2},{x:-14.3,z:19,h:Math.PI/2},{x:22.88,z:1.7,h:-Math.PI/2}],   // where a vehicle you buy is parked: side yards off the road and the pavement, to one side of the washing lines
  lots:[
    {no:1,tpl:'cottage',x:0,z:0,ext:0xe9dccb,accent:0x1c4a50,roof:0x3a3140,door:0xd9623f,balls:'all',people:[
      person('小美',1.64,0xe8b996,0x2a1a16,0xd9623f,0xe9dfcf,0xf4f0e8,true,[9,17],[22,8],.8,.4,{energy:1,fun:.9,fit:.7,calm:1.2,care:1.2}),
      person('阿傑',1.78,0xc98f68,0x15110f,0x1f6a6e,0x27304a,0x202024,false,[22,6],[8,16],.35,.9,{energy:1,fun:1.2,fit:1.2,calm:.7,care:.6})]},
    {no:3,tpl:'cottage',x:13.5,z:0,ext:0xcfdfd9,accent:0x7a3b4a,roof:0x2f3b3a,door:0x1f6a6e,balls:'few',people:[
      person('老陳',1.68,0xd9a57e,0xc9c5be,0x6b7a4a,0x4a4038,0x3a2a20,false,null,[21,6],.95,.2,{energy:1,fun:.7,fit:.6,calm:1.5,care:1.4}),
      person('秀蘭',1.56,0xe6b594,0xd8d2cc,0x8a4a6a,0x3b3550,0x2a2030,true,null,[21,6],.9,.3,{energy:1,fun:.9,fit:.8,calm:1.3,care:1.5})]},
    {no:5,tpl:'cottage',x:-13.5,z:0,ext:0xe8cfc0,accent:0x3b4a7a,roof:0x40302c,door:0xe0a45c,balls:'few',people:[
      person('小安',1.6,0xf0c8a8,0x3a2418,0xf2c23d,0x2b3a67,0xffffff,true,[8,15],[22,7],.5,.85,{energy:1,fun:1.3,fit:1.1,calm:.7,care:.7}),
      Object.assign(person('小寶',1.2,0xefc7a6,0x2a1c14,0xe0503a,0x34486a,0xf4f4f4,false,[8,15.5],[20.5,7],.4,1,{energy:1.1,food:1.1,fun:1.6,fit:1.4,calm:.6,care:.5}),{kid:true})]},   // 小安's son: off to school on the bus in the morning, out playing after
    {no:2,tpl:'cottage',x:-4,z:19,flip:true,ext:0xd9d3e6,accent:0x4a3b5a,roof:0x33303d,door:0x2b3a67,balls:'few',people:[
      person('大衛',1.82,0xb87f5a,0x1a1412,0xb5533a,0x3a3a3a,0x151515,false,[7,16],[22,6],.6,.6,{energy:1,fun:1,fit:1.3,calm:.8,care:.8}),
      person('莉莉',1.66,0xf2d0b4,0x7a4a22,0x7fb8a6,0xf0e8dc,0xd9623f,true,[13,21],[0,9],.7,.5,{energy:1,fun:1.1,fit:.9,calm:1,care:1.1})]},
    {no:4,tpl:'cottage',x:10,z:19,flip:true,ext:0xe6dfc8,accent:0x5a4a2a,roof:0x3d3630,door:0x7a3b4a,balls:'few',people:[
      person('阿明',1.74,0xcf9a72,0x241a14,0x3b4a7a,0x6a5a48,0x2a2420,false,[10,19],[23,8],.45,.7,{energy:1,fun:1.1,fit:1,calm:.9,care:.9})]},
    {no:7,tpl:'cottage',x:-27,z:0,ext:0xdfe6cf,accent:0x2a5a3a,roof:0x35382c,door:0x7a2c5a,balls:'few',people:[
      person('阿豪',1.76,0xbf8a62,0x1c1410,0xe0a45c,0x2a2a30,0x101010,false,[8,17],[23,7],.5,.75,{energy:1,fun:1.2,fit:1.2,calm:.8,care:.7}),
      person('佩佩',1.6,0xf0c9aa,0x3a2016,0xb5a0d9,0xe8e0d0,0x7a2c5a,true,[10,18],[23,8],.8,.5,{energy:1,fun:1,fit:.8,calm:1.2,care:1.2})]},
    {no:9,tpl:'cottage',x:27,z:0,ext:0xf0dcc8,accent:0x6a3a2a,roof:0x3a2f2a,door:0x2a5a3a,balls:'few',people:[
      Object.assign(person('小芳',1.62,0xeec3a2,0x2a1810,0xff8a5c,0x2b3a67,0xffffff,true,[9,20],[23,7],.85,.5,{energy:1,fun:1,fit:.8,calm:1.1,care:1.1}),{job:'shop'})]},   // 小芳 works in the shop instead of leaving the street
    {no:6,tpl:'cottage',x:-18,z:19,flip:true,ext:0xcfd8e6,accent:0x5a2a3a,roof:0x2c3038,door:0xe0a45c,balls:'few',people:[
      person('志明',1.72,0xc99a74,0x16120f,0x5a7a4a,0x3a3028,0x1a1a1a,false,[9,18],[23,7],.6,.6,{energy:1,fun:1.1,fit:1,calm:.9,care:.8}),
      person('春嬌',1.58,0xf2ceb0,0x4a2a18,0xd9623f,0x34405a,0xf4f0e8,true,[14,22],[1,9],.7,.6,{energy:1,fun:1.2,fit:.9,calm:1,care:1})]},
    // houses on the side street face it: turn 1 faces east, turn 3 faces west
    {no:10,tpl:'cottage',x:43.6,z:31,turn:1,ext:0xe6d2c2,accent:0x2a4a6a,roof:0x3a3238,door:0x1f6a6e,balls:'few',people:[
      person('建宏',1.75,0xc7946c,0x18120e,0x4a6a8a,0x2a2a30,0x151515,false,[8,17],[23,7],.6,.5,{energy:1,food:1,fun:1,fit:1,calm:1,care:.9}),
      person('美玲',1.6,0xf0cbb0,0x33201a,0xe07a9a,0xe6ddd0,0xf4f0e8,true,[9,16],[22,7],.8,.5,{energy:1,food:1,fun:1,fit:.8,calm:1.2,care:1.2})]},
    {no:12,tpl:'cottage',x:43.6,z:45.5,turn:1,ext:0xd2dccf,accent:0x6a4a2a,roof:0x2f3530,door:0xe0a45c,balls:'few',people:[
      person('小凱',1.68,0xd9a57e,0x201610,0x6ab0e0,0x34405a,0xffffff,false,[8,15],[22,7],.4,.9,{energy:1,food:1.1,fun:1.3,fit:1.2,calm:.7,care:.6})]},
    {no:11,tpl:'cottage',x:61.5,z:24,turn:3,ext:0xe9dcc0,accent:0x4a2a4a,roof:0x383038,door:0x7a2c5a,balls:'few',people:[
      person('雅婷',1.63,0xeec6a6,0x2a1a14,0x8ad0b0,0x2b3a67,0xd9623f,true,[10,18],[23,8],.7,.6,{energy:1,food:1,fun:1.1,fit:.9,calm:1,care:1.1}),
      person('俊傑',1.8,0xba8560,0x141010,0xd9d0c0,0x3a3a3a,0x202020,false,[7,15],[22,6],.5,.7,{energy:1,food:1.1,fun:1.1,fit:1.3,calm:.8,care:.7})]},
    {no:14,tpl:'cottage',x:-31.5,z:19,flip:true,ext:0xf3ead8,accent:0x2f6f8a,roof:0x3a3f4a,door:0xf2c23d,balls:'few',forSale:true,people:[],
      extra:[{type:'spot',kind:'guest',x:2.2,z:-.2,yaw:-Math.PI/2,pose:'window',pub:true,label:'在你家作客'},{type:'spot',kind:'guest',x:1.5,z:-1.4,yaw:-Math.PI/2,pose:'window',pub:true,label:'在你家作客'},
        {type:'plant',x:2.1,z:-2.05,decor:'plant'},{type:'art',x:.95,z:2.5,seed:4,decor:'art'},{type:'tank',x:.4,z:2.15,rot:2,decor:'tank'},{type:'lampCorner',x:-2.5,z:-2.05,decor:'lamp'},{type:'armchair',x:1.68,z:.1,rot:3,decor:'chair'}]},   // things you can buy for it; hidden until you do   // empty: you can buy this one
    {no:8,tpl:'shop',x:34.5,z:19.6,flip:true,ext:0xffd9a8,accent:0x1c4a50,roof:0x7a2c2c,door:0x1f6a6e,balls:'few',people:[]},
    // two more homes further down the side street (they stand where two of the far-off apartment blocks used to be)
    {no:13,tpl:'cottage',x:61.5,z:39.5,turn:3,ext:0xdfe6d2,accent:0x6a3a2a,roof:0x34302c,door:0xc4553b,balls:'few',people:[
      person('阿德',1.77,0xc48f66,0x1a1410,0x3f6f5a,0x2c2c34,0x1a1a1a,false,[8,17],[23,7],.6,.5,{energy:1,food:1.1,fun:1,fit:1.1,calm:1,care:.9}),
      person('淑芬',1.59,0xefc9ac,0x3a2218,0xb48cff,0x3a4466,0xf2efe8,true,[10,17],[22,7],.8,.6,{energy:1,food:1,fun:1.1,fit:.8,calm:1.3,care:1.2})]},
    {no:15,tpl:'cottage',x:43.6,z:60,turn:1,ext:0xe8d8c6,accent:0x2f5f6a,roof:0x3a2f33,door:0x3f8a5a,balls:'few',people:[
      person('小雨',1.64,0xf1ccb2,0x2a1810,0xf2c23d,0x34486a,0xffffff,true,[9,16],[23,8],.6,.8,{energy:1,food:1,fun:1.3,fit:1.1,calm:.8,care:.9}),
      Object.assign(person('妞妞',1.12,0xf3d2b8,0x3a2218,0xf2a0b8,0x7a4ab0,0xffffff,true,[8,15.5],[20,7],.5,.95,{energy:1.1,food:1,fun:1.5,fit:1.2,calm:.8,care:.7}),{kid:true})]},   // 小雨's daughter
    // one more home on the east side of the side street, where the tall apartment block used to stand
    {no:17,tpl:'cottage',x:61.5,z:55,turn:3,ext:0xe2d6e6,accent:0x4a5a2a,roof:0x3b3340,door:0x2f6f8a,balls:'few',people:[
      person('家豪',1.75,0xd0a07a,0x1c1612,0x4f7fb8,0x3a3f4a,0x2a2420,false,[9,18],[23,7],.55,.6,{energy:1,food:1.1,fun:1,fit:1.2,calm:.9,care:.8}),
      person('怡君',1.61,0xf0cdb0,0x2a1a12,0xe8c84a,0x8a4a6a,0xf2efe8,true,[11,16],[22.5,7.5],.75,.75,{energy:1,food:1,fun:1.2,fit:.9,calm:1.1,care:1.3})]}
  ],
  // people who do not live here: they walk in from one end of the street, do something, and walk out the other end
  visitors:[
    Object.assign(person('阿寬',1.8,0xb98a62,0x101010,0xf25c3d,0x1c1c22,0xf4f4f4,false,null,[23,6],.5,.8,{energy:1,fun:1,fit:1.6,calm:.8,care:.5}),{jog:true}),   // 阿寬 is out for a run: he moves at jogging speed outdoors
    person('婷婷',1.62,0xf0cfb2,0x5a3418,0x9ad0c2,0x34405a,0xe8e0d0,true,null,[23,6],.75,.5,{energy:1,fun:1,fit:.9,calm:1.4,care:.5}),
    person('老王',1.7,0xd2a078,0x8a8a8a,0x5a4a6a,0x2a2a2a,0x1a1a1a,false,null,[23,6],.9,.2,{energy:1,fun:1,fit:.8,calm:1.5,care:.5})
  ],
  // the patrol officer: walks the street all day. If you keep being a nuisance he comes over and fines you.
  guard:person('巡邏員阿國',1.8,0xc9966e,0x1a1a1a,0x1d2a4a,0x1d2a4a,0x101010,false,null,null,.9,.1,{energy:1,fun:1,fit:1,calm:1,care:1}),
  balls:[{kind:'basket',x:19.2,z:20.6}],                             // balls lying around outside
  props:[{kind:'bin',x:-20.5,z:29.7},{kind:'bin',x:14.5,z:29.7},{kind:'cone',x:29.6,z:13.7},{kind:'cone',x:30.7,z:13.7},{kind:'cone',x:31.8,z:13.7},{kind:'cone',x:29.6,z:14.6},{kind:'cone',x:-9.5,z:5.4},{kind:'cone',x:-8.4,z:5.4},     // street clutter that can be knocked about
    {kind:'bin',x:7.2,z:4.7},{kind:'bin',x:-16.5,z:4.7},{kind:'bin',x:13.5,z:14.4},{kind:'box',x:38.2,z:14.3},{kind:'box',x:38.7,z:14.4},{kind:'box',x:38.4,z:14.8}],
  outdoor:[
    // big buildings along the side street (you cannot go inside these)
    
    {type:'school',x:62.3,z:69,w:7,d:9,h:6.5,col:0xf0e2c4},
    {type:'clinic',x:61.5,z:-3.2,w:8,d:6,h:6,col:0xeef1ec},      // 夕陽診所: on the grass north of the main road, east of the junction, doors facing the road   // 夕陽小學: the street's children walk here on school days (it stands where a plain block used to)
    {type:'apartment',x:43.8,z:69.2,w:5.4,d:7.4,h:10.5,floors:3,cols:[-2,2],col:0xe6d6bf,sign:'夕陽公寓'},   // a three-storey block of flats at the top of the side street, balconies facing the road
    // a power box on each of the other three roads too (they matter only in mission 9, 59-story.js)
    {type:'powerBox',x:10,z:84.4,rot:2,road:'south'},{type:'powerBox',x:-66.6,z:44,rot:3,road:'west'},{type:'powerBox',x:56.9,z:42,rot:3,road:'side'},
    // lamps along the two roads that close the block
    ...[24,46,66].flatMap(z=>[{type:'streetLamp',x:-76.2,z,rot:1},{type:'streetLamp',x:-66.8,z:z===66?74.8:z+10,rot:3}]),   // (the last one stands back on the pavement: at z 76 it was in the gutter, on the inside of the turn into the west road)
    ...[-56,-32,-8,16,40].flatMap(x=>[{type:'streetLamp',x:x===-32?-27.5:x,z:74.8},...(x+12<47?[{type:'streetLamp',x:x+12,z:84.2,rot:2}]:[])]),   // (the one at -32 stands a little east, clear of the garage's driveway)
    {type:'streetLamp',x:48.2,z:22,rot:1},{type:'streetLamp',x:48.2,z:40,rot:1},{type:'streetLamp',x:56.8,z:31,rot:3},{type:'streetLamp',x:56.8,z:52,rot:3},
    // trees
    {type:'tree',x:-15.6,z:3.4},{type:'tree',x:-8.4,z:3.5,s:.85},{type:'tree',x:6.6,z:2.2,s:.9},{type:'tree',x:18.6,z:3.4},{type:'tree',x:36.6,z:2.8,s:1.15},{type:'tree',x:-35.8,z:-2.5,s:1.1},{type:'tree',x:40.5,z:-3,s:.9},
    {type:'tree',x:-13.5,z:15.8,s:.9},{type:'tree',x:41.5,z:17,s:1},{type:'tree',x:4.4,z:15.7,s:.85},
    {type:'tree',x:17,z:19.5,s:1.1},{type:'tree',x:21.5,z:23},{type:'tree',x:25.5,z:17.5,s:.9},{type:'tree',x:25,z:22,s:1.2},
    // street lamps: their arm reaches over the road
    {type:'spot',kind:'stroll',x:-35.5,z:28.7,yaw:Math.PI/2,pose:'window',shared:true,label:'在後巷散步'},{type:'spot',kind:'stroll',x:30.5,z:28.7,yaw:-Math.PI/2,pose:'stretch',shared:true,label:'在後巷散步'},   // the two ends of the alley: somewhere to walk to
    {type:'spot',kind:'mural',x:-11.4,z:29.3,yaw:0,pose:'window',shared:true,label:'在後巷看壁畫'},{type:'spot',kind:'mural',x:-8.8,z:29.4,yaw:0,pose:'window',shared:true,label:'在後巷看壁畫'},   // the sunset mural on the alley wall
    {type:'streetLamp',x:-24,z:30.7,rot:2},{type:'streetLamp',x:3,z:30.7,rot:2},{type:'streetLamp',x:25,z:30.7,rot:2},   // three lamps along the back alley
    {type:'streetLamp',x:-30,z:5.8},{type:'streetLamp',x:30,z:5.8},{type:'streetLamp',x:42,z:5.8},{type:'streetLamp',x:-19.5,z:5.8},{type:'streetLamp',x:-6,z:5.8},{type:'streetLamp',x:6,z:5.8},{type:'streetLamp',x:18,z:5.8},
    {type:'streetLamp',x:-36,z:13.2,rot:2},{type:'streetLamp',x:-24,z:13.2,rot:2},{type:'streetLamp',x:36,z:13.2,rot:2},{type:'streetLamp',x:-12,z:13.2,rot:2},{type:'streetLamp',x:0,z:13.2,rot:2},{type:'streetLamp',x:12,z:13.2,rot:2},{type:'streetLamp',x:24,z:13.2,rot:2},{type:'speedCam',x:-18,z:13.35,rot:2},
    // the little park
    {type:'vending',x:16.2,z:15.75,rot:2},{type:'vending',x:-7.4,z:3.45},
    {type:'pump',x:28,z:13.5,rot:2},
    {type:'atm',x:31.6,z:15.75,rot:2},                                    // the cash machine on the pavement west of the shop door
    {type:'parking',x:-34.8,z:1.1,owner:'阿豪'},
    {type:'parking',x:.9,z:17.9,owner:'大衛',south:true,col:0xc4553b},
    {type:'parking',x:45.4,z:50.7,rot:1,owner:'建宏',side:true,col:0x3f8f5a},     // on the side street, between the two houses south of the bus stop: 建宏's green car pulls out onto the side street and heads south out of town     // and one between numbers 2 and 4, on the other side of the road: 大衛's red car                         // a parking space beside number 7: its owner drives to work
    {type:'flag',x:-25,z:13.5},                                         // the start line of the time trial                                    // the petrol pump: stop your car beside it
    {type:'stall',x:23.5,z:16.2,rot:2},{type:'stall',x:25.2,z:-7.6,market:1},{type:'stall',x:29.4,z:-7.6,market:2},{type:'stall',x:59.9,z:33.9,rot:3,cafe:true},   // the last two are the night market, down by the beach
    {type:'hoop',x:19.2,z:23.4,rot:2},
    {type:'bench',x:19.5,z:16.4},{type:'bench',x:22.6,z:19.6,rot:3},
    // the west end, past house 1: a seaside lawn with a pavilion, benches looking out to sea, a few trees, lamps and a drinks machine
    {type:'gazebo',x:-52,z:-1.2},{type:'bench',x:-52,z:-.7,rot:2},{type:'bench',x:-45.5,z:-4.6,rot:2},{type:'bench',x:-42.2,z:-4.6,rot:2},{type:'bumpArena',x:-59.6,z:-.2},
    {type:'tree',x:-44,z:1.5,s:1.1},{type:'tree',x:-42.3,z:17.2},{type:'tree',x:-62.4,z:21,s:1.15},{type:'tree',x:-62,z:15.9,s:.9},{type:'tree',x:-62.6,z:27.2,s:1.05},{type:'ferrisBase',x:-52,z:28.3},
    {type:'streetLamp',x:-42,z:5.8},{type:'streetLamp',x:-54,z:5.8},{type:'streetLamp',x:-48,z:13.2,rot:2},{type:'streetLamp',x:-60,z:13.2,rot:2},
    {type:'vending',x:-41.6,z:3.45},{type:'powerBox',x:-9.2,z:4.3,road:'main'},{type:'blanket',x:-47.5,z:-3.6},{type:'bench',x:-52,z:15.4},
    {type:'spot',kind:'stroll',x:-55,z:-5.4,yaw:Math.PI,pose:'window',shared:true,label:'在海濱草地看海'},{type:'spot',kind:'stroll',x:-49,z:-5.4,yaw:Math.PI,pose:'window',shared:true,label:'在海濱草地看海'},
    // bus stops: where people leave for work and come back
    {type:'busStop',x:-21.8,z:4.7,dir:-1},                           // dir = which way that stop's bus is heading (-1 = toward -x)
    {type:'busStop',x:15,z:14.3,rot:2,dir:1},
    {type:'busStop',x:47.9,z:38.2,rot:1,dir:2},                         // the south line's stop on the side street (dir 2)
    {type:'busStop',x:4,z:74.6,dir:3},                                   // and its stop on the south road (dir 3): only you get on here, neighbours do not use it to go to work
    // where the patrol officer walks to
    {type:'spot',kind:'patrol',x:-31,z:5,yaw:1.57,pose:'window',shared:true,label:'巡邏'},{type:'spot',kind:'patrol',x:38,z:14.3,yaw:-1.57,pose:'window',shared:true,label:'巡邏'},{type:'spot',kind:'patrol',x:-16,z:5,yaw:1.57,pose:'window',shared:true,label:'巡邏'},{type:'spot',kind:'patrol',x:14,z:5,yaw:-1.57,pose:'window',shared:true,label:'巡邏'},
    {type:'spot',kind:'patrol',x:-14,z:14,yaw:1.57,pose:'window',shared:true,label:'巡邏'},{type:'spot',kind:'patrol',x:20,z:14.4,yaw:0,pose:'window',shared:true,label:'巡邏'},
    {type:'spot',kind:'catch',chase:true,catch:true,pose:'idle',shared:true,label:'找你談談'},
    {type:'spot',kind:'lift',chase:true,lift:true,pose:'idle',shared:true,label:'等你開車載'},
    {type:'spot',kind:'hang',chase:true,hang:true,pose:'idle',shared:true,label:'跟你一起散步'},
    {type:'spot',kind:'umbRet',chase:true,umbRet:true,pose:'idle',shared:true,label:'去還你雨傘'},
    {type:'spot',kind:'fiveCome',chase:true,umbRet:true,five:true,pose:'idle',shared:true,label:'想跟你擊掌'},
    {type:'spot',kind:'spillHelp',chase:true,spillHelp:true,pose:'idle',shared:true,label:'幫忙撿橘子'},   // a passer-by stops to help pick up a neighbour's spilled oranges   // whoever borrowed your umbrella walks over to hand it back
    // places to walk to
    // beside the three flower beds (they only exist once you have planted them in the 'garden' story)
    {type:'spot',kind:'flowers',x:16.6,z:23.8,yaw:Math.PI,pose:'window',shared:true,label:'在公園賞花'},{type:'spot',kind:'flowers',x:17.8,z:22.6,yaw:-Math.PI/2,pose:'window',shared:true,label:'在公園賞花'},{type:'spot',kind:'flowers',x:26.3,z:21.0,yaw:Math.PI,pose:'window',shared:true,label:'在公園賞花'},{type:'spot',kind:'flowers',x:27.4,z:19.9,yaw:-Math.PI/2,pose:'window',shared:true,label:'在公園賞花'},{type:'spot',kind:'flowers',x:17.5,z:18.6,yaw:Math.PI,pose:'window',shared:true,label:'在公園賞花'},{type:'spot',kind:'flowers',x:18.6,z:17.5,yaw:-Math.PI/2,pose:'window',shared:true,label:'在公園賞花'},
    {type:'spot',kind:'watch',x:-9,z:-8.6,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看煙火'},{type:'spot',kind:'watch',x:-6,z:-9.4,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看煙火'},{type:'spot',kind:'watch',x:-2.5,z:-8.8,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看煙火'},{type:'spot',kind:'watch',x:0.5,z:-9.6,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看煙火'},{type:'spot',kind:'watch',x:4.5,z:-8.7,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看煙火'},{type:'spot',kind:'watch',x:7,z:-9.5,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看煙火'},{type:'spot',kind:'watch',x:10.5,z:-8.8,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看煙火'},{type:'spot',kind:'watch',x:13.5,z:-9.4,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看煙火'},
    {type:'blanket',x:23.6,z:21.2},{type:'blanket',x:-6.5,z:-8.6,rot:1},{type:'blanket',x:12.5,z:-8.9},
    {type:'swing',x:27.6,z:23.6,rot:2},{type:'shower',x:-13.5,z:-8.2},                  // a beach shower on the sand, for rinsing off after a swim
                                     // a swing set in the corner of the park
    {type:'spot',kind:'swimSpot',x:-18,z:-11.6,an:[0,.14,-4.4],yaw:0,pose:'wade',label:'在海裡玩水'},{type:'spot',kind:'swimSpot',x:-15.5,z:-11.6,an:[0,.14,-5.6],yaw:Math.PI*.8,pose:'wade',label:'在海裡玩水'},   // into the sea for a dip on a hot day (the anchor is out in the water)
    {type:'spot',kind:'swimSpot',x:15.5,z:-11.6,an:[0,.14,-4.6],yaw:.4,pose:'wade',label:'在海裡玩水'},{type:'spot',kind:'swimSpot',x:30,z:-11.6,an:[0,.14,-5.2],yaw:-.5,pose:'wade',label:'在海裡玩水'},
    {type:'spot',kind:'kiteSpot',x:-22,z:-9.4,yaw:Math.PI,pose:'fish',label:'在沙灘放風箏'},{type:'spot',kind:'kiteSpot',x:33.5,z:-9.6,yaw:Math.PI,pose:'fish',label:'在沙灘放風箏'},
    {type:'spot',kind:'sunsetpic',x:19.6,z:-21.4,yaw:Math.PI,pose:'idle',label:'在碼頭用手機拍夕陽'},{type:'spot',kind:'sunsetpic',x:20.9,z:-20.6,yaw:Math.PI,pose:'idle',label:'在碼頭用手機拍夕陽'},   // the end of the pier at sunset: neighbours with a phone come to take a picture
    {type:'spot',kind:'fishing',x:20.2,z:-23.7,yaw:Math.PI,pose:'fish',shared:true,label:'在碼頭釣魚'},{type:'rod',x:20.2,z:-24.3},
    {type:'spot',kind:'stroll',x:19.6,z:-20,yaw:Math.PI/2,pose:'window',shared:true,label:'在碼頭上看海'},
    {type:'spot',kind:'fishing',x:2.6,z:-11.5,yaw:Math.PI,pose:'fish',shared:true,label:'在海邊釣魚'},{type:'rod',x:2.6,z:-12.1},
    {type:'spot',kind:'fishing',x:-11.5,z:-11.5,yaw:Math.PI,pose:'fish',shared:true,label:'在海邊釣魚'},{type:'rod',x:-11.5,z:-12.1},
    {type:'spot',kind:'hoops',x:19.2,z:20.9,yaw:0,pose:'shoot',shared:true,label:'在公園投籃'},
    {type:'spot',kind:'stroll',x:8.8,z:-7.6,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看海'},
    {type:'spot',kind:'stroll',x:-4.7,z:-7.6,yaw:Math.PI,pose:'window',shared:true,label:'在海邊看海'},
    {type:'spot',kind:'stroll',x:21.5,z:17.6,yaw:.6,pose:'stretch',shared:true,label:'在公園伸展'}
  ]
};
const RH=WORLD.h,WALL_T=.16,WB=WORLD.bounds;
// make the real houses: one copy of the template per lot, moved (and turned around if flip is set)
// A lot can turn its house in quarter turns (turn: 0-3; flip:true is the same as turn:2), so houses can face any street.
// turnPt carries a point measured from the middle of the house around by q quarter turns (the same way furniture is turned).
const turnPt=(x,z,q)=>{const c=[1,0,-1,0][q],s=[0,1,0,-1][q];return[x*c+z*s,-x*s+z*c];};
const SIDES=['north','east','south','west'],SIDE_DIR={north:[0,-1],east:[1,0],south:[0,1],west:[-1,0]};
const sideOf=(x,z)=>Math.abs(x)>Math.abs(z)?(x>0?'east':'west'):(z>0?'south':'north');
const houses=WORLD.lots.map((L,i)=>{
  const T=TEMPLATES[L.tpl],q=L.turn!=null?L.turn:L.flip?2:0;
  const H={id:i,no:L.no,lot:L,S:{lamp:false,tv:false,neon:true},dev:{lamps:[],tvs:[],neons:[]},basket:null,mats:{}};
  H.rooms=T.rooms.map(R=>{const W={north:null,east:null,south:null,west:null};
    for(const t of SIDES){const src=R.walls[t];if(!src)continue;
      const d=SIDE_DIR[t],nd=turnPt(d[0],d[1],q),side=sideOf(nd[0],nd[1]),horiz=t==='north'||t==='south';
      W[side]=Object.assign({},src,{open:(src.open||[]).map(o=>{                               // a hole keeps its place on the wall as the wall moves round
        const p=horiz?turnPt(o.c,d[1]*R.d/2,q):turnPt(d[0]*R.w/2,o.c,q);return Object.assign({},o,{c:side==='north'||side==='south'?p[0]:p[1]});})});}
    const c=turnPt(R.x,R.z,q),cx=L.x+c[0],cz=L.z+c[1],w=q%2?R.d:R.w,d=q%2?R.w:R.d;
    return{id:R.id,name:R.name,house:H,w,d,walls:W,cx,cz,x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,
      furniture:R.furniture.concat(R.id==='living'&&L.extra||[]).map(it=>{const p=turnPt(it.x||0,it.z||0,q);return Object.assign({},it,{x:p[0],z:p[1],rot:(it.rot||0)+q});})};});
  H.stools=(T.stools||[]).map(b=>{const p=turnPt(b.x,b.z,q);return{x:L.x+p[0],z:L.z+p[1]};});
  H.chairs=(T.chairs||[]).map(b=>{const p=turnPt(b.x,b.z,q);return{x:L.x+p[0],z:L.z+p[1]};});
  H.balls=(L.balls==='all'?T.balls:T.balls.slice(0,2)).map(b=>{const p=turnPt(b.x,b.z,q);return Object.assign({},b,{x:L.x+p[0],z:L.z+p[1]});});
  H.x0=Math.min(...H.rooms.map(r=>r.x0))-WALL_T;H.x1=Math.max(...H.rooms.map(r=>r.x1))+WALL_T;
  H.z0=Math.min(...H.rooms.map(r=>r.z0))-WALL_T;H.z1=Math.max(...H.rooms.map(r=>r.z1))+WALL_T;
  return H;
});
const onIsle=(x,z,m)=>Math.hypot(x-WORLD.isle.x,z-WORLD.isle.z)<WORLD.isle.r-(m||0);
const onRaft=(x,z,m)=>WORLD.rafts.some(r=>Math.abs(x-r[0])<r[2]-(m||0)&&Math.abs(z-r[1])<r[2]-(m||0));
const onPier=(x,z,m)=>{const P=WORLD.pier;m=m||0;return x>P.x0+m&&x<P.x1-m&&z>P.z0+m&&z<P.z1+1;};
const rooms=houses.flatMap(H=>H.rooms);
let onRoofTop=false;function myRoom(){return onRoofTop?null:roomAt(pos.x,pos.z);}   // the room YOU are in: up on a flat roof you are outdoors, even though the shop is right under your feet
function roomAt(x,z){for(const r of rooms)if(x>=r.x0-WALL_T&&x<=r.x1+WALL_T&&z>=r.z0-WALL_T&&z<=r.z1+WALL_T)return r;return null;}   // doorways count as inside
// the town proper (where everybody lives and walks), plus a strip to the east with the junction and the side street, for you and your vehicles
const EB=WORLD.east,JX0=WORLD.side.x0,JX1=WORLD.side.x1;
const LP=WORLD.loop,AREAS=[WB,EB,...LP.strips];
const BB={x0:Math.min(...AREAS.map(a=>a.x0)),x1:Math.max(...AREAS.map(a=>a.x1)),z0:Math.min(...AREAS.map(a=>a.z0)),z1:Math.max(...AREAS.map(a=>a.z1))};   // a box around everything
function inTown(x,z,m){return x>WB.x0+m&&x<WB.x1-m&&z>WB.z0+m&&z<WB.z1-m;}
function inWorld(x,z,m){return inTown(x,z,m)||AREAS.some(a=>x>a.x0+m&&x<a.x1-m&&z>a.z0+m&&z<a.z1-m);}
function houseDist(H,x,z){return Math.hypot(Math.max(H.x0-x,0,x-H.x1),Math.max(H.z0-z,0,z-H.z1));}
