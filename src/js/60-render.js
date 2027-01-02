/* ---------- reflections: photograph the room itself and use it as the mirror image ---------- */
const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null,bakedKey='';
// reflections are re-photographed when you enter another room, or walk a good way down the street
function bakeKey(){const r=myRoom();return r?r.house.id+r.id:'out'+Math.round(pos.x/16)+','+Math.round(pos.z/16);}
function bakeEnv(){
  const hadDust=dust.visible;dust.visible=false;dyn.visible=false;scene.environment=null;
  M.water.visible=M.glass.visible=false;                              // mirror-like things can catch the sun so brightly that the photo breaks; leave them out
  const r=myRoom();bakedKey=bakeKey();                     // photograph the room you are standing in, or the street around you
  if(r)scene.position.set(-r.cx,-1.4,-r.cz);else scene.position.set(-pos.x,-1.6,-pos.z);scene.updateMatrixWorld(true);
  const rt=pmrem.fromScene(scene,.03,.05,500);
  scene.position.set(0,0,0);scene.updateMatrixWorld(true);dust.visible=hadDust;dyn.visible=true;M.water.visible=M.glass.visible=true;
  scene.environment=rt.texture;if(envRT)envRT.dispose();envRT=rt;
}

/* ---------- post-processing: bloom + film tone curve ---------- */
let composer=null,finalPass=null;
const canHDR=renderer.capabilities.isWebGL2&&(renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float'));
if(canHDR&&THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.ShaderPass&&THREE.RenderPass){
  // stencilBuffer is only asked for because it brings 24-bit depth; three gives a plain target 16 bits, too coarse to tell a
  // painted lane from the road under it ten metres away, so the two fought and whichever was drawn last won
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,stencilBuffer:true});
  composer=new THREE.EffectComposer(renderer,rt);
  composer.addPass(new THREE.RenderPass(scene,camera));
  composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(256,256),.5,.55,.95));
  finalPass=new THREE.ShaderPass({
    uniforms:{tDiffuse:{value:null},exposure:{value:1},time:{value:0},res:{value:new THREE.Vector2(1,1)}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform float exposure;uniform float time;uniform vec2 res;varying vec2 vUv;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
      void main(){vec2 c=vUv-0.5;float d=dot(c,c);vec2 o=c*d*0.006;
        vec3 col=vec3(texture2D(tDiffuse,vUv-o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+o).b);
        col*=exposure*(1.0-d*0.85);
        float l=dot(col,vec3(0.2126,0.7152,0.0722));
        col=mix(col,col*vec3(0.92,1.0,1.1),clamp(1.0-l*3.0,0.0,1.0)*0.35);
        col=aces(col);col=pow(col,vec3(1.0/2.2));
        float n=fract(sin(dot(vUv*res+time,vec2(12.9898,78.233)))*43758.5453);
        gl_FragColor=vec4(col+(n-0.5)*0.022,1.0);}`
  });
  composer.addPass(finalPass);
}else{
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputEncoding=THREE.sRGBEncoding;
}

function resize(){
  const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
  renderer.setPixelRatio(pr);renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.fov=w<h?82:68;camera.updateProjectionMatrix();
  if(composer){composer.setPixelRatio(pr);composer.setSize(w,h);finalPass.uniforms.res.value.set(w*pr,h*pr);}
}
addEventListener('resize',resize);resize();

// --- far-away houses: one piece instead of forty. A house more than ~48 m from the camera hides its real shell and shows a copy of it baked into a single
//     vertex-coloured mesh (plus one small unlit mesh for its lamps). The copy is made the first time it is needed, re-made if the shell gains or loses parts,
//     and re-coloured when a material changes colour (seasons, a repaint). Walk closer and the real shell comes back. ---
const FAR_ON=48,FAR_OFF=42,farAvg=new Map(),farStats={on:0,bakes:0,tints:0};let farT=0,farOff=false;
const farLit=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}),farGlow=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
function farMapAvg(tx){let a=farAvg.get(tx.uuid);if(a)return a;a=[.8,.8,.8];
  try{const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');g.drawImage(tx.image,0,0,8,8);const d=g.getImageData(0,0,8,8).data,lin=tx.encoding===THREE.sRGBEncoding;let r=0,gg=0,b=0;
    const f=v=>{v/=255;return lin?(v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)):v;};for(let i=0;i<d.length;i+=4){r+=f(d[i]);gg+=f(d[i+1]);b+=f(d[i+2]);}a=[r/64,gg/64,b/64];}catch(e){}
  farAvg.set(tx.uuid,a);return a;}
function farCount(H){let n=0;H.shell.traverse(m=>{if(m.isMesh)n++;});return n;}
function farBake(H){if(H.far){scene.remove(H.far.g);H.far.geos.forEach(g=>g.dispose());}
  H.shell.updateMatrixWorld(true);const parts=[[],[]];
  H.shell.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;const M=m.material;if(Array.isArray(M)||M.transparent||!M.color||!m.geometry.attributes.position)return;
    for(let q=m;q&&q!==H.shell;q=q.parent)if(!q.visible)return;parts[M.isMeshBasicMaterial?1:0].push(m);});
  const g=new THREE.Group(),geos=[],ranges=[];
  parts.forEach((list,bi)=>{if(!list.length)return;let tot=0;const gs=list.map(m=>{const ge=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();ge.applyMatrix4(m.matrixWorld);
      if(m.matrixWorld.determinant()<0){const sw=A=>{if(!A)return;const a=A.array;for(let i=0;i+8<a.length;i+=9)for(let k=0;k<3;k++){const t=a[i+3+k];a[i+3+k]=a[i+6+k];a[i+6+k]=t;}};sw(ge.attributes.position);sw(ge.attributes.normal);}   // a mirrored house: put the triangles back the right way round
      tot+=ge.attributes.position.count;return ge;});
    const P=new Float32Array(tot*3),N=new Float32Array(tot*3),C=new Float32Array(tot*3),G=new THREE.BufferGeometry();let o=0;
    gs.forEach((ge,i)=>{const c=ge.attributes.position.count;P.set(ge.attributes.position.array.subarray(0,c*3),o*3);if(ge.attributes.normal)N.set(ge.attributes.normal.array.subarray(0,c*3),o*3);ranges.push({G,M:list[i].material,o,c});o+=c;ge.dispose();});
    G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));
    const mesh=new THREE.Mesh(G,bi?farGlow:farLit);mesh.castShadow=!bi;mesh.receiveShadow=!bi;mesh.matrixAutoUpdate=false;g.add(mesh);geos.push(G);});
  g.visible=false;scene.add(g);H.far={g,geos,ranges,n:farCount(H),sig:''};farStats.bakes++;farTint(H);}
function farTint(H){const F=H.far;let sig='';for(const r of F.ranges)sig+=r.M.color.getHex().toString(36)+',';if(sig===F.sig)return;F.sig=sig;farStats.tints++;const col=new THREE.Color();
  for(const r of F.ranges){col.copy(r.M.color);if(r.M.map){const a=farMapAvg(r.M.map);col.r*=a[0];col.g*=a[1];col.b*=a[2];}const A=r.G.attributes.color.array;for(let i=r.o*3,e=(r.o+r.c)*3;i<e;i+=3){A[i]=col.r;A[i+1]=col.g;A[i+2]=col.b;}}
  F.geos.forEach(G=>{G.attributes.color.needsUpdate=true;});}
function farStep(dt){farT-=dt;if(farT>0)return;farT=.25;let baked=false,on=0;const cx=camera.position.x,cz=camera.position.z;
  for(const H of houses){if(!H.shell)continue;const d=houseDist(H,cx,cz),was=!!(H.far&&H.far.g.visible);let far=!farOff&&(was?d>FAR_OFF:d>FAR_ON);
    if(far&&(!H.far||H.far.n!==farCount(H))){if(baked)far=false;else{farBake(H);baked=true;}}   // at most one house is baked per tick, so nothing stutters
    if(far){farTint(H);on++;}
    if(H.far)H.far.g.visible=far;H.shell.visible=!far;}
  farStats.on=on;}
// one piece out of a whole group (a parked hire bike, a bike dock): same baking as the far houses, kept in the group's own coordinates
function flatBake(root){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),mt=new THREE.Matrix4(),list=[];
  root.traverse(m=>{if(!m.isMesh)return;const M=m.material;if(Array.isArray(M)||M.transparent||!M.color||M.isMeshBasicMaterial||!m.geometry.attributes.normal)return;for(let q=m;q&&q!==root;q=q.parent)if(!q.visible)return;list.push(m);});
  let tot=0;const gs=list.map(m=>{const ge=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();ge.applyMatrix4(mt.multiplyMatrices(inv,m.matrixWorld));tot+=ge.attributes.position.count;return ge;});
  const P=new Float32Array(tot*3),N=new Float32Array(tot*3),C=new Float32Array(tot*3),G=new THREE.BufferGeometry();let o=0;
  gs.forEach((ge,i)=>{const c=ge.attributes.position.count,M=list[i].material,a=M.map?farMapAvg(M.map):[1,1,1];P.set(ge.attributes.position.array.subarray(0,c*3),o*3);N.set(ge.attributes.normal.array.subarray(0,c*3),o*3);
    for(let k=o*3,e=(o+c)*3;k<e;k+=3){C[k]=M.color.r*a[0];C[k+1]=M.color.g*a[1];C[k+2]=M.color.b*a[2];}o+=c;ge.dispose();});
  G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));return G;}
