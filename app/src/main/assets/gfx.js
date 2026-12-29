/* GPU instancing, clearcoat, emissive, planar reflections, volumetric light, GPU particles, rigid bodies. */
/* fog must follow each instance */
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvec4 fw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFogW=(modelMatrix*fw).xyz;\n#endif';
const low=()=>S.gfx.q==2;
/* ---------- clearcoat ---------- */
[me,show3,ghost,model,...traffic,...ai].forEach(G=>G.traverse(o=>{const m=o.material;if(m&&m.isMeshPhysicalMaterial)Object.assign(m,{clearcoat:1,clearcoatRoughness:.03,clearcoatRoughnessMap:null,roughness:.5,metalness:.6,envMapIntensity:1.25,needsUpdate:true})}));
/* ---------- emissive ---------- */
const glowM=(c_,i=1)=>new THREE.MeshStandardMaterial({color:0x000000,emissive:c_,emissiveIntensity:i});
const brakeM=glowM(0xff1010,.6),neonM=glowM(0x27e8ff,1.2),lampM=glowM(0xffd9a0,1.5);
[me,show3].forEach(G=>{[-.93,.93].forEach(X=>mesh(Box(.04,.05,1.7),neonM,X,.3,.45,G));mesh(Box(.5,.09,.05),brakeM,0,.4,2.27,G);[-.96,.96].forEach(X=>mesh(Box(.09,.55,.04),brakeM,X,1.05,2.34,G))});
const lamps=[...Array(12)].map((_,i)=>{const G=new THREE.Group();scene.add(G);const s=i%2?1:-1;mesh(Box(.18,6,.18),railM,0,3,0,G);mesh(Box(1.6,.12,.18),railM,-s*.75,6,0,G);mesh(Box(.6,.16,.4),lampM,-s*1.45,5.9,0,G);G.side=s;return G});
/* ---------- volumetric light: soft additive beams ---------- */
const beamMat=(color,power)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,uniforms:{col:{value:new THREE.Color(color)},k:{value:power}},
  vertexShader:'varying vec3 n,e;varying float h;void main(){h=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 col;uniform float k;varying vec3 n,e;varying float h;void main(){float edge=pow(abs(dot(normalize(n),normalize(e))),2.2);gl_FragColor=vec4(col,k*edge*h*smoothstep(0.,.25,h+.1));}'});
const lampBeam=beamMat(0xffd9a0,.32),sunBeam=beamMat(0xffe2a8,.13);
const beams=lamps.map(G=>mesh(new THREE.ConeGeometry(2.6,5.8,24,1,true),lampBeam,-G.side*1.45,3,0,G));
const shafts=[...Array(7)].map((_,i)=>{const m=mesh(new THREE.CylinderGeometry(.5,2.6,30,20,1,true),sunBeam);m.rotation.z=-.55;m.rotation.x=-.12;return m});
[[-4.5,0x9fc4ff],[0,0xfff0d0],[4.5,0xffc78a]].forEach(([X,col])=>{const m=mesh(new THREE.ConeGeometry(2.4,11,32,1,true),beamMat(col,.2),X*.75,5.2,-1.5,hall);m.rotation.z=X*.06;m.userData.beam=1});
[...beams,...shafts,...hall.children.filter(o=>o.userData.beam)].forEach(m=>{m.castShadow=m.receiveShadow=false;m.userData.beam=1});
/* ---------- planar reflection on the showroom floor ---------- */
const rt2=new THREE.WebGLRenderTarget(512,256),hm=new THREE.PerspectiveCamera(),U2={refl2:{value:rt2.texture},res2:U.res};
const deck=hall.children.find(o=>o.geometry&&o.geometry.type=='CylinderGeometry'),ground=hall.children.find(o=>o.geometry&&o.geometry.type=='PlaneGeometry');
deck.material.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U2);sh.fragmentShader='uniform sampler2D refl2;uniform vec2 res2;\n'+sh.fragmentShader.replace('#include <encodings_fragment>','vec2 q=gl_FragCoord.xy/res2;q.y=1.-q.y;gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(refl2,q).rgb,.42*step(.5,normal.y));\n#include <encodings_fragment>')};deck.material.needsUpdate=true;
/* ---------- GPU instancing: originals move to a hidden layer, one draw call per shape ---------- */
const groups=new Map(),addInst=o=>{if(!o.isMesh||o.userData.beam)return;const k=o.geometry.type+JSON.stringify(o.geometry.parameters)+o.material.uuid;let g=groups.get(k);if(!g)groups.set(k,g={src:[]});g.src.push(o);o.layers.set(3)};
segs.forEach(G=>G.children.filter(o=>Math.abs(Math.abs(o.position.x)-9.7)<.01).forEach(addInst));[...traffic,...ai,...palms,...lamps,...Object.values(kits).flat()].forEach(G=>G.traverse(addInst));
groups.forEach(g=>{const a=g.src[0],m=g.mesh=new THREE.InstancedMesh(a.geometry,a.material,g.src.length);m.frustumCulled=false;m.castShadow=a.castShadow;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m)});
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
function syncInstances(){scene.updateMatrixWorld();groups.forEach(g=>{let n=0;for(const o of g.src)if(shown(o))g.mesh.setMatrixAt(n++,o.matrixWorld);g.mesh.count=n;g.mesh.instanceMatrix.needsUpdate=true})}
/* ---------- GPU particles: the shader moves them, the CPU only writes new ones ---------- */
const PV=`attribute vec3 vel,col;attribute vec4 info;uniform float t,sc,soft;varying vec3 vc;varying float va;void main(){float age=t-info.x,f=1.-age/info.y;if(age<0.||f<=0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
vec3 p=position+vel*age;p.y=max(.05,p.y-.5*info.w*age*age);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=info.z*mix(f,2.-f,soft)*sc/max(-m.z,1.);gl_Position=projectionMatrix*m;vc=col;va=f*mix(1.,.45,soft);}`,
PF='varying vec3 vc;varying float va;void main(){gl_FragColor=vec4(vc,smoothstep(.5,.1,length(gl_PointCoord-.5))*va);}';
function gpu(n,soft,blend,handle){const g=new THREE.BufferGeometry(),at={position:3,vel:3,col:3,info:4};for(const k in at){const b=new THREE.BufferAttribute(new Float32Array(n*at[k]),at[k]);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b)}
  const u={t:{value:10},sc:psc,soft:{value:soft}},pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:u,vertexShader:PV,fragmentShader:PF,transparent:true,depthWrite:false,blending:blend}));pts.frustumCulled=false;scene.add(pts);let i=0,dirty=false;const A=g.attributes;
  handle.emit=(X,Y,Z,vx,vy,vz,life,size,hex,grav=0)=>{const k=i++%n,c_=new THREE.Color(hex);A.position.setXYZ(k,X,Y,Z);A.vel.setXYZ(k,vx,vy,vz);A.col.setXYZ(k,c_.r,c_.g,c_.b);A.info.setXYZW(k,u.t.value,life,size,grav);dirty=true};
  handle.step=dt=>{u.t.value+=dt;if(dirty){for(const k in A)A[k].needsUpdate=true;dirty=false}}}
scene.children.filter(o=>o.isPoints).forEach(o=>o.visible=false);gpu(900,1,THREE.NormalBlending,smoke);gpu(1600,0,THREE.AdditiveBlending,glow);
/* drifting snow, dust or fireflies, fully computed on the GPU */
const aN=900,ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.BufferAttribute(Float32Array.from({length:aN*3},(_,i)=>i%3==0?Math.random()*60-30:i%3==1?Math.random()*14:Math.random()*90),3));
const AUni={t:{value:0},d:{value:0},fall:{value:0},size:{value:.06},col:{value:new THREE.Color(1,1,1)},sc:psc};
const air=new THREE.Points(ag,new THREE.ShaderMaterial({uniforms:AUni,transparent:true,depthWrite:false,vertexShader:'uniform float t,d,fall,size,sc;void main(){vec3 p=position;p.z=8.-mod(position.z-d,90.);p.y=mod(position.y-t*fall,14.);p.x+=sin(t+position.z)*.6;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=size*sc/max(-m.z,1.);gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 col;void main(){gl_FragColor=vec4(col,smoothstep(.5,.1,length(gl_PointCoord-.5))*.8);}'}));air.frustumCulled=false;scene.add(air);
/* ---------- rigid body physics (cannon.js): cones to knock over and crash debris ---------- */
const world=new CANNON.World();world.gravity.set(0,-22,0);world.broadphase=new CANNON.NaiveBroadphase();world.allowSleep=false;world.defaultContactMaterial.friction=.45;world.defaultContactMaterial.restitution=.3;
const floor=new CANNON.Body({mass:0,shape:new CANNON.Plane()});floor.quaternion.setFromEuler(-Math.PI/2,0,0);world.addBody(floor);
const bumper=new CANNON.Body({mass:0,type:CANNON.Body.KINEMATIC,shape:new CANNON.Box(new CANNON.Vec3(1.2,.5,2.3))});world.addBody(bumper);
const orange=mat('#ff6a13',.5),coneG=new THREE.ConeGeometry(.4,1.1,14);
function rigid(mesh_,half,mass){const b=new CANNON.Body({mass,shape:new CANNON.Box(new CANNON.Vec3(...half)),linearDamping:.12,angularDamping:.15});b.sleepSpeedLimit=.3;scene.add(mesh_);return{b,m:mesh_,on:false,life:0}}
const cones=[...Array(12)].map(()=>{const g=new THREE.Group();mesh(coneG,orange,0,0,0,g);mesh(Box(.8,.08,.8),carbonM,0,-.55,0,g);mesh(new THREE.CylinderGeometry(.19,.25,.18,14),white,0,0,0,g);return rigid(g,[.35,.59,.35],4)});
const debris=[...Array(36)].map((_,i)=>rigid(mesh(i%4?Box(.5,.12,.35):new THREE.CylinderGeometry(.4,.4,.35,16),i%4?(i%2?carbonM:me.paint):tyre),i%4?[.25,.06,.18]:[.4,.18,.4],i%4?3:8));
function put(o,X,Y,Z){const b=o.b;b.position.set(X,Y,Z);b.velocity.setZero();b.angularVelocity.setZero();b.quaternion.set(0,0,0,1);b.wakeUp();if(!o.on)world.addBody(b);o.on=true}
function drop(o){if(o.on)world.remove(o.b);o.on=false;o.m.visible=false}
let di=0,knock=0;function scatter(n,z){for(let i=0;i<n;i++){const o=debris[di++%debris.length];put(o,x*6+rnd(2),.8+Math.random(),z+rnd(1.5));o.b.velocity.set(rnd(14),4+Math.random()*9,-v/3.6*.5+rnd(8));o.b.angularVelocity.set(rnd(14),rnd(14),rnd(14));o.life=4}}
cones.forEach(o=>o.b.addEventListener('collide',e=>{if(e.body===bumper&&!o.hit){o.hit=true;knock++}}));
function resetBodies(){[...cones,...debris].forEach(drop);let z=-70;for(let i=0;i<cones.length;i+=3){const s=Math.random()<.5?-1:1;for(let k=0;k<3;k++){const o=cones[i+k];o.hit=false;put(o,s*(5.4-k*1.1),.6,z-k*3)}z-=110}}
let prevDmg=0,prevHits=0;
const updG=update;update=function(dt){const h=hits,was=dmg;updG(dt);if(cd>0||!run)return;
  if(hits>h)scatter(8,-2.5);if(was>0&&dmg==0&&safe>=1.9)scatter(30,0);
  const move=v/3.6*dt;cones.concat(debris).forEach(o=>{if(!o.on)return;o.b.position.z+=move;o.b.previousPosition.z+=move;o.b.interpolatedPosition.z+=move;o.b.aabbNeedsUpdate=true});
  bumper.position.set(x*6,.6,0);bumper.velocity.set(0,0,-v/3.6);bumper.aabbNeedsUpdate=true;world.step(dt);bumper.position.set(x*6,.6,0);
  if(knock){v*=Math.pow(.97,knock);boom(900,200,.2,.3*Math.min(2,knock));knock=0}
  cones.forEach((o,i)=>{if(o.on&&(o.b.position.z>12||o.b.position.y<-5)){const lead=Math.min(-150,...cones.filter(c_=>c_.on).map(c_=>c_.b.position.z))-90;o.hit=false;put(o,(i%2?1:-1)*(3.3+Math.random()*2),.6,lead)}});
  debris.forEach(o=>{if(o.on&&((o.life-=dt)<0||o.b.position.z>14))drop(o)})};
function placeBodies(){cones.concat(debris).forEach(o=>{o.m.visible=o.on&&o.b.position.z>-260&&!inLobby();if(!o.m.visible)return;const p=o.b.position,z=-p.z;o.m.position.set(p.x+off(z),p.y+hill(z),p.z);o.m.quaternion.copy(o.b.quaternion)})}
/* ---------- per-frame hook around the existing renderer ---------- */
const renderG=R.render.bind(R);
R.render=(s,cam_)=>{
  if(s===scene){if(cam_===mcam){const sc=MAPS[map].sc,dark=sc=='city'||MAPS[map].id=='N',t=performance.now()/1000;
      lamps.forEach((G,i)=>{G.visible=dark;const z=((i*24-d)%288+288)%288-12;place(G,G.side*1.72,z)});
      shafts.forEach((m,i)=>{m.visible=!dark&&!low();const z=((i*41-d)%287+287)%287+14;m.position.set(off(z)+(i%2?16:-4)+(i%3)*5,11,-z)});
      lampBeam.uniforms.k.value=low()?0:.32;brakeM.emissiveIntensity=braking||keys.ArrowDown?2.2:.5;neonM.emissive.set(S.accent);
      AUni.t.value=t;AUni.d.value=d;AUni.fall.value=sc=='pine'?2.6:.12;AUni.size.value=sc=='pine'?.11:dark?.09:.04;AUni.col.value.set(sc=='pine'?'#ffffff':dark?'#8fe9ff':sc=='cactus'?'#ffd9a0':'#fff2c0');ag.setDrawRange(0,low()?200:sc=='pine'?900:350);
      placeBodies();syncInstances()}
    return renderG(s,cam_)}
  if(s===hall&&cam_===hcam){neonM.emissive.set(S.accent);brakeM.emissiveIntensity=.9;
    if(!low()){hm.copy(hcam);hm.position.y=-hcam.position.y-.03;hm.lookAt(0,-.63,0);const hide_=[deck,ground,ring,...hall.children.filter(o=>o.userData.beam)];hide_.forEach(o=>o.visible=false);R.getDrawingBufferSize(U.res.value);R.setRenderTarget(rt2);renderG(hall,hm);R.setRenderTarget(null);hide_.forEach(o=>o.visible=true)}}
  return renderG(s,cam_)};
const startG=start;start=function(){startG();if(run)resetBodies()};
const lobbyG=lobby;lobby=function(){lobbyG();resetBodies();cones.concat(debris).forEach(drop)};
lobby();
