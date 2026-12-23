// --- the city past the edge of town: plain blocks 15 to 100 m out (inland to the south, and east and west along the coast), so the
//     street looks like part of a bigger city instead of ending at a wall. One instanced mesh (one draw call), fogged like everything
//     else; in the daytime grey-blue with pale windows, after dark some of the windows light up ---
const midCity=(()=>{const W=64,Hh=128,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=Hh;return c;};
  const cf=mk(),ce=mk(),f=cf.getContext('2d'),e=ce.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  f.fillStyle='#8a93a3';f.fillRect(0,0,W,Hh);e.fillStyle='#000';e.fillRect(0,0,W,Hh);
  for(let y=4;y<Hh-4;y+=10)for(let x=4;x<W-4;x+=10){f.fillStyle=r()<.5?'#b9c6d6':'#9fb0c4';f.fillRect(x,y,6,6);if(r()<.38){e.fillStyle=r()<.7?'#ffd38a':'#fff1c9';e.fillRect(x,y,6,6);}}
  const tf=new THREE.CanvasTexture(cf),te=new THREE.CanvasTexture(ce);for(const t of [tf,te])t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const lit={value:1};
  const mat=new THREE.MeshStandardMaterial({map:tf,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0,roughness:.9});
  mat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    { vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.0); vec3 wn=normalize(mat3(instanceMatrix)*normal);
      vUv = abs(wn.y)>.5 ? vec2(.02,.02) : vec2((abs(wn.x)>.5?wp.z:wp.x)/12.0, wp.y/36.0); }`);
    sh.uniforms.uLit=lit;sh.fragmentShader='uniform float uLit;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    { vec2 c=floor(vUv*vec2(6.4,12.8)); float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453); totalEmissiveRadiance*=step(h,uLit); }`);};   // each window has its own bedtime   // windows the same size on every block (6 across 12 m, a floor every 3 m); plain roofs
  const spots=[],B=WORLD.bounds,E=WORLD.east;
  const inTownish=(x,z,m)=>(x>B.x0-m&&x<B.x1+m&&z>B.z0-m&&z<B.z1+m)||(x>E.x0-m&&x<E.x1+m&&z>E.z0-m&&z<E.z1+m)||LP.strips.some(a=>x>a.x0-8&&x<a.x1+8&&z>a.z0-8&&z<a.z1+8);   // none on (or right against) the roads round the block
  const band=(x0,x1,z0,z1)=>{for(let x=x0;x<x1;x+=17)for(let z=z0;z<z1;z+=17){if(r()<.2)continue;const px=x+r()*6,pz=z+r()*6;if(inTownish(px,pz,16)||pz<WORLD.shore+6)continue;
    if((pz>-4&&pz<23)||(px>39&&px<66&&pz>55))continue;   // keep clear of the roads that carry on out of town (the traffic drives on to x ±105 and down the side street to z 110): the blocks line them instead
    const far=Math.min(1,Math.max(0,(Math.hypot(px,pz-10)-50)/90));spots.push([px,pz,9+r()*7,9+r()*7,10+r()*14+far*26]);}};   // further out, taller
  band(-150,150,42,125);band(-160,-76,-6,42);band(78,160,-6,42);
  const geo=new THREE.BoxGeometry(1,1,1),mesh=new THREE.InstancedMesh(geo,mat,spots.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  const tints=[0xffffff,0xf1e4d2,0xd9e2ef,0xe8d9d0,0xcfd6d6],col=new THREE.Color();
  spots.forEach((p,i)=>{q.setFromAxisAngle(v.set(0,1,0),(r()-.5)*.3);m4.compose(v.set(p[0],p[4]/2,p[1]),q,sc.set(p[2],p[4],p[3]));mesh.setMatrixAt(i,m4);mesh.setColorAt(i,col.set(tints[Math.floor(r()*tints.length)]));});
  mesh.castShadow=false;mesh.receiveShadow=false;scene.add(mesh);
  // a red warning light on top of the tallest blocks, blinking after dark
  const tall=spots.map((p,i)=>i).sort((a,b)=>spots[b][4]-spots[a][4]).slice(0,10),lampMat=new THREE.MeshBasicMaterial({color:0xff2a1a}),
    lamps=new THREE.InstancedMesh(new THREE.SphereGeometry(.45,8,6),lampMat,tall.length);
  tall.forEach((i,k)=>{const p=spots[i];m4.makeTranslation(p[0],p[4]+.5,p[1]);lamps.setMatrixAt(k,m4);});lamps.visible=false;scene.add(lamps);
  return{mesh,mat,lamps,lit,n:spots.length,spots};})();
// how many of the lit windows are still on: all of them in the evening, fewer and fewer after 11 pm, a few night owls until 5, then the early risers
function cityLit(h){return h>=23?1-.7*(h-23)/3:h<2?.77-.7*h/3:h<5?.3:h<7?.3+.3*(h-5)/2:1;}
function midCityStep(){townStep();if(CLINIC.plus)CLINIC.plus.emissiveIntensity=.15+.85*Math.min(1,Math.max(0,(dark-.3)*2));   // the clinic's green plus lights up after dark
  midCity.lit.value=cityLit(clock);midCity.mat.emissiveIntensity=Math.min(1,Math.max(0,(dark-.25)*1.6));midCity.lamps.visible=dark>.45&&performance.now()%1600<700;}   // windows come on as it gets dark; the roof lights blink
