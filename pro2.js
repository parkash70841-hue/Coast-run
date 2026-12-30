/* F1 cars, rooms as the friend system, 3D loading, controller/keyboard/mouse, combat arena and theme. */
/* ---------- F1 bodies for every car ---------- */
RIDES.Sunburst[2]='#d99a1f';
const shapes=body;
body=function(G,k){if(G.ride===k)return;G.ride=k;const keep=G.children.filter(o=>cracks.includes(o)||flames.includes(o)||o.material===neonM||o.material===brakeM);f1(G);keep.forEach(o=>G.add(o))};
[me,show3,model].forEach(g=>g.ride=null);SKILLS.Sunburst[0]='Repair';
if(S.accent=='#35d6ff'||S.accent=='#e8b45a')S.accent='#35d6ff';
/* ---------- colour theme ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
:root{--hot:#35d6ff}
#lobby{background:linear-gradient(90deg,#070b1ce6,#0000 26%,#0000 62%,#0a0a24e6)}
#lobby #prof,#lobby #wallet span,#panel{background:linear-gradient(135deg,#101a38f5,#0a1026f2)}
#panel{border:1px solid #35d6ff55;border-top:2px solid #35d6ff;box-shadow:0 0 40px #2f7bff55}
#lobby #nav button{background:linear-gradient(90deg,#17265acc,#17265a00);border-left-color:#35d6ff}#nav svg{stroke:#7fe6ff}
#play .mapcard,#play .row button{border-color:#35d6ff99}.mapcard small,.tiles b,.c{color:#7fe6ff}
#panel [data-a^=claim],#panel [data-a^=up],#panel [data-a=buyb],#panel [data-x],#panel [data-n],#panel [data-z]{background:linear-gradient(100deg,#6ff3ff,#2f7bff);color:#06102a;border:0}
#play #start{color:#04102a;box-shadow:0 0 24px #2f7bff}#play #arenaBtn{border-color:#8b5cff;background:linear-gradient(100deg,#5b2cff88,#c02cff55)}
#play [data-a=multi]{flex:2;border-color:#35d6ff;background:#2f7bff44}
#load{background:none!important}#load::after{background:linear-gradient(0deg,#04071af0,#0000 50%)}
#radar{position:absolute;left:12px;top:10px;width:96px;height:96px;border-radius:50%;background:#06101ccc;border:1px solid #35d6ff;box-shadow:0 0 12px #000a}
#feed{position:absolute;right:12px;top:52px;text-align:right;font-size:12px;text-shadow:0 1px 3px #000;pointer-events:none}
#cross{position:absolute;left:50%;top:44%;width:26px;height:26px;margin:-13px;border:2px solid #fff9;border-radius:50%;transition:transform .08s,border-color .08s}#cross.hit{border-color:#ff3b4a;transform:scale(1.5) rotate(45deg);border-radius:0}
#hurt{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px 30px #e0102a;opacity:0;transition:opacity .4s}
button.pf{outline:3px solid #fff!important}</style>`);
/* ---------- friends = live rooms (no more ghost codes) ---------- */
$('nav').querySelector('[data-a=friends]')?.remove();friend=false;code='';
const online=typeof NET!=='undefined';
if(!online){PANELS.multi=()=>show('PLAY WITH FRIENDS','<p>Live rooms need the Android app. This browser preview blocks the connection between players.</p>');
  if(!$('nav').querySelector('[data-a=multi]'))$('nav').insertAdjacentHTML('beforeend','<button data-a="multi"><span>Multiplayer</span></button>')}
const lobbyP=lobby;lobby=function(){friend=false;lobbyP();const row_=$('play').querySelector('.row');row_.querySelectorAll('[data-a^=mode]').forEach(b=>b.remove());row_.insertAdjacentHTML('afterbegin','<button data-a="multi">Play with friends</button>');$('code')?.remove()};
const finP=finish;finish=function(){finP();$('panel').querySelectorAll('p').forEach(p=>{p.innerHTML=p.innerHTML.replace(/<br>Your challenge code:.*$/s,'')})};
/* ---------- 3D loading screen ---------- */
const ls=new THREE.Scene();ls.background=new THREE.Color(0x04071a);ls.environment=scene.environment;
const lcar=makeCar('#1f6bff');scene.remove(lcar);f1(lcar);ls.add(lcar);ls.add(new THREE.HemisphereLight(0x9fd8ff,0x201040,1.2));
const gates=[...Array(14)].map((_,i)=>mesh(new THREE.TorusGeometry(5,.07,6,6),i%2?neonM:blade,0,1,-i*6,ls));
const lcam=new THREE.PerspectiveCamera(48,2,.1,200);
/* ---------- arena: realistic surfaces, explosives, effects ---------- */
const asphalt2=tex(512,512,q=>{q.fillStyle='#2b2d31';q.fillRect(0,0,512,512);specks(q,512,512,14000,['#3a3d42','#1c1e21','#45474b']);for(let i=0;i<40;i++)blob(q,Math.random()*512,Math.random()*512,8+Math.random()*30,5+Math.random()*16,'#0004')},true);asphalt2.repeat.set(5,5);
pit.children.filter(o=>o.geometry&&o.geometry.type=='CircleGeometry'&&o.geometry.parameters.radius>=50).forEach(o=>o.material=mat('#ffffff',.55,.25,{map:asphalt2,bumpMap:asphalt2,bumpScale:.04}));
const steel=(c_)=>{const t=tex(256,128,q=>{q.fillStyle=c_;q.fillRect(0,0,256,128);for(let i=0;i<256;i+=16){q.fillStyle='#0006';q.fillRect(i,0,6,128);q.fillStyle='#fff2';q.fillRect(i+8,0,3,128)}specks(q,256,128,900,['#5a3018','#0008'])},true);return mat('#ffffff',.45,.7,{map:t,bumpMap:t,bumpScale:.08})};
const boxes=[steel('#7a2a20'),steel('#1f4a6b'),steel('#4d5a33')];
pit.children.filter(o=>o.geometry&&o.geometry.type=='BoxGeometry').forEach((o,i)=>{if(o.geometry.parameters.width==4.4)o.material=boxes[i%3];if(o.geometry.parameters.width==4.5)o.material=carbonM});
const hazard=tex(128,32,q=>{q.fillStyle='#151515';q.fillRect(0,0,128,32);q.fillStyle='#e8a200';for(let i=-32;i<128;i+=32){q.beginPath();q.moveTo(i,32);q.lineTo(i+16,32);q.lineTo(i+48,0);q.lineTo(i+32,0);q.fill()}},true);hazard.repeat.set(48,1);
put_(new THREE.CylinderGeometry(61.8,61.8,1.6,96,1,true),mat('#ffffff',.7,.2,{map:hazard,side:THREE.DoubleSide}),0,.8,0);
const barrels=[[12,12],[-12,-12],[12,-12],[-12,12],[44,0],[-44,0]].map(a=>({x:a[0],z:a[1],wait:0,m:put_(new THREE.CylinderGeometry(.9,.9,2.2,18),steel('#b3261a'),a[0],1.1,a[1])}));
const beamCol={hp:0x33ff88,ammo:0xffc832,shield:0x27e8ff,over:0xe040ff};
AR.picks.forEach(p=>{const c_=p.m.material;p.m.geometry=Box(1.6,1,1.6);p.m.material=carbonM;mesh(Box(1.7,.16,1.7),c_,0,.2,0,p.m);const b=mesh(new THREE.CylinderGeometry(.5,.5,9,16,1,true),beamMat(beamCol[p.kind]||0x33ff88,.35),0,4.5,0,p.m);b.castShadow=false});
const efx={},esm={};gpu(1200,0,THREE.AdditiveBlending,efx);pit.add(scene.children[scene.children.length-1]);gpu(700,1,THREE.NormalBlending,esm);pit.add(scene.children[scene.children.length-1]);
const flash_=new THREE.PointLight(0xffa040,0,45);pit.add(flash_);const waves=[],scorch=[];let shake=0,si=0;
const sparks=(X,Z,n,c_='#ffc14d',sp=14)=>{for(let i=0;i<n;i++)efx.emit(X,1,Z,rnd(sp),Math.random()*sp*.6,rnd(sp),.25+Math.random()*.4,.3,c_,22)};
function explode(X,Z,big){sparks(X,Z,big?110:40,'#ffb020',big?24:14);for(let i=0;i<(big?45:14);i++){efx.emit(X+rnd(2),1+rnd(1),Z+rnd(2),rnd(9),Math.random()*8,rnd(9),.4+Math.random()*.4,2.4,'#ff5a10');esm.emit(X+rnd(2),1.2,Z+rnd(2),rnd(4),1+Math.random()*4,rnd(4),1.5+Math.random(),3,'#23232a')}
  flash_.position.set(X,3,Z);flash_.intensity=big?7:3;const w=put_(new THREE.RingGeometry(.8,1,48),new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:2}),X,.15,Z);w.rotation.x=-Math.PI/2;waves.push({m:w,t:0,s:big?14:6});
  const s=scorch[si%20]||(scorch[si%20]=put_(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.45,depthWrite:false}),0,.04,0));si++;s.position.set(X,.04+si%20*.001,Z);s.rotation.x=-Math.PI/2;s.scale.setScalar(big?4:2);
  const o=me_();if(o){const k=Math.hypot(X-o.x,Z-o.z);if(k<30)shake=Math.max(shake,(big?1:.4)*(1-k/30))}boom(1800,50,big?1.1:.5,big?.6:.25)}
const feed=t=>{const e=document.createElement('div');e.textContent=t;$('feed').appendChild(e);setTimeout(()=>e.remove(),4200)};
const W_ICON={gun:'🔫',rocket:'🚀',mine:'💣',ram:'💥',emp:'⚡',blink:'✨',storm:'🌀',barrel:'🛢️'};
$('lobby').insertAdjacentHTML('beforebegin','<div id="war" style="display:none"><div id="hurt"></div><canvas id="radar" width="96" height="96"></canvas><div id="feed"></div><div id="cross"></div></div>');
const fighterP=fighter;fighter=function(...a){const f=fighterP(...a),G=f.car;[-.45,.45].forEach(X=>{mesh(Box(.16,.16,1.5),carbonM,X,.95,-1.1,G);mesh(new THREE.CylinderGeometry(.05,.05,.7,8),chrome,X,.95,-2.1,G).rotation.x=Math.PI/2});[-.85,.85].forEach(X=>{mesh(Box(.42,.34,1),carbonM,X,.98,.9,G);[-.1,.1].forEach(k=>mesh(new THREE.CylinderGeometry(.07,.07,.1,10),tail,X+k,.98,.38,G).rotation.x=Math.PI/2)});return f};
const shootP=shoot;shoot=function(o,r,own){shootP(o,r,own);const s=AR.shots[AR.shots.length-1];if(s&&!r){s.m.scale.set(1.3,1.3,2.4)}for(let i=0;i<5;i++)efx.emit(o.x-Math.sin(o.h)*2.7,1+(o.y||0),o.z-Math.cos(o.h)*2.7,-Math.sin(o.h)*14+rnd(5),rnd(4),-Math.cos(o.h)*14+rnd(5),.09,.9,'#ffd27a')};
const damageP=damage;damage=function(t,n,by,w){if(t&&t.down<=0&&!t.out){sparks(t.x,t.z,n>10?26:6,w==='emp'?'#27e8ff':'#ffc14d');const o=me_();if(o&&by===o.id&&t!==o){$('cross').className='hit';setTimeout(()=>$('cross').className='',120)}if(t===o){$('hurt').style.opacity=.7;shake=Math.max(shake,Math.min(1,n/55));setTimeout(()=>$('hurt').style.opacity=0,200)}}damageP(t,n,by,w)};
const koP=ko;ko=function(id,by,w){const t=AR.f.find(f=>f.id===id),k=AR.f.find(f=>f.id===by);if(t&&t.down<=0&&!t.out){explode(t.x,t.z,true);const ico=W_ICON[w]||'▶';feed((k?k.name:(by==='storm'?'Storm':'Hazard'))+'  '+ico+'  '+t.name)}koP(id,by,w)};
const stepP=arenaStep;arenaStep=function(dt){const was=AR.shots.slice(),wasMines=AR.mines?AR.mines.slice():[];stepP(dt);if(cd>0)return;
  was.forEach(s=>{if(!AR.shots.includes(s)){const p=s.m.position;s.rocket?explode(p.x,p.z,false):sparks(p.x,p.z,7)}});
  wasMines.forEach(m=>{if(!AR.mines.includes(m)&&m.life>0)explode(m.x,m.z,false)});
  barrels.forEach(b=>{b.wait-=dt;b.m.visible=b.wait<=0;if(b.wait>0)return;const hit=AR.shots.find(s=>Math.hypot(s.m.position.x-b.x,s.m.position.z-b.z)<1.6);if(!hit)return;b.wait=20;explode(b.x,b.z,true);
    AR.f.forEach(f=>{if(hit.owned&&Math.hypot(f.x-b.x,f.z-b.z)<10)damage(f,35,hit.from,'barrel')})});
  AR.shots.forEach(s=>{if(s.rocket){const p=s.m.position;esm.emit(p.x,p.y,p.z,rnd(1),.6,rnd(1),.6,.9,'#b9b9c4');efx.emit(p.x,p.y,p.z,0,0,0,.12,1.1,'#ff8a20')}})};
const adrawP=arenaDraw;let lastA=performance.now();arenaDraw=function(){const now=performance.now(),dt=Math.min(.05,(now-lastA)/1000);lastA=now;if(run&&!paused){efx.step(dt);esm.step(dt)}
  flash_.intensity*=.86;shake*=.88;waves.slice().forEach(w=>{w.t+=dt*2.2;w.m.scale.setScalar(1+w.t*w.s);w.m.material.opacity=1-w.t;if(w.t>=1){pit.remove(w.m);waves.splice(waves.indexOf(w),1)}});
  AR.f.forEach(f=>{if(f.down<=0&&!f.out&&f.hp<45&&Math.random()<.25)esm.emit(f.x,1.2+(f.y||0),f.z,rnd(1),2,rnd(1),1,1.4,'#333')});
  const _origR=R.render;let _pitDrawn=false;R.render=(s_,c_)=>{if(s_===pit&&c_===acam){_pitDrawn=true;return}return _origR(s_,c_)};
  adrawP();R.render=_origR;
  const o=me_();if(o){const bx=o.x+Math.sin(o.h)*9,bz=o.z+Math.cos(o.h)*9;if(blocks.some(k=>Math.hypot(k[0]-bx,k[1]-bz)<6.5)){acam.position.y=12+(o.y||0);acam.lookAt(o.x-Math.sin(o.h)*4,o.y||0,o.z-Math.cos(o.h)*4)}}if(shake>.02){acam.position.x+=rnd(shake*1.6);acam.position.y+=rnd(shake)}
  if(_pitDrawn)R.render(pit,acam);
  if(!o)return;
  const q=arenaDraw._rq||(arenaDraw._rq=$('radar').getContext('2d'));q.clearRect(0,0,96,96);
  const c_=Math.cos(o.h),s=Math.sin(o.h),sc=.62;
  const proj=(px,pz)=>[48+((px-o.x)*c_-(pz-o.z)*s)*sc,48+((px-o.x)*s+(pz-o.z)*c_)*sc];
  q.strokeStyle='rgba(53,214,255,.22)';q.lineWidth=1;q.beginPath();q.arc(48,48,24,0,6.283);q.stroke();
  /* KOTH capture zone or LMS storm ring on tactical radar */
  if(AR.mode==='koth'&&AR.zone){const [zx,zy]=proj(AR.zone.x,AR.zone.z);q.strokeStyle=AR.zone.owner===o.id?'#33ff88':(AR.zone.owner==='contested'?'#ffd23f':'#35d6ff');q.fillStyle='rgba(53,214,255,.16)';q.beginPath();q.arc(zx,zy,AR.zone.r*sc,0,6.283);q.fill();q.stroke()}
  if(AR.mode==='lms'){const [sx,sy]=proj(0,0);q.strokeStyle='rgba(255,42,85,.85)';q.lineWidth=1.5;q.beginPath();q.arc(sx,sy,AR.stormR*sc,0,6.283);q.stroke()}
  /* Cover pillars */
  q.fillStyle='rgba(180,195,220,.32)';
  for(let i=0;i<blocks.length;i++){const [bx,by]=proj(blocks[i][0],blocks[i][1]);if(Math.hypot(bx-48,by-48)<45)q.fillRect(bx-2,by-2,4,4)}
  /* Active pickups */
  const pCol={hp:'#33ff88',ammo:'#ffc832',shield:'#27e8ff',over:'#e040ff'};
  for(let i=0;i<AR.picks.length;i++){const p=AR.picks[i];if(p.wait>0)continue;const [px,py]=proj(p.x,p.z);if(Math.hypot(px-48,py-48)<45){q.fillStyle=pCol[p.kind]||'#33ff88';q.fillRect(px-1.5,py-1.5,3,3)}}
  /* Active mines */
  if(AR.mines){q.fillStyle='#ff8a20';for(let i=0;i<AR.mines.length;i++){const [mx,my]=proj(AR.mines[i].x,AR.mines[i].z);if(Math.hypot(mx-48,my-48)<45)q.fillRect(mx-1.5,my-1.5,3,3)}}
  /* Fighters + Leader highlight + Player heading triangle */
  const lid=typeof leaderId==='function'?leaderId():'';
  AR.f.forEach(f=>{if(f.down>0||f.out||f===o)return;const [X,Y]=proj(f.x,f.z);if(Math.hypot(X-48,Y-48)>45)return;
    if(f.id===lid){q.strokeStyle='#ffd23f';q.lineWidth=1.5;q.beginPath();q.arc(X,Y,5,0,6.283);q.stroke()}
    q.fillStyle=f.id===AR.lockId?'#ffd23f':'#ff3b4a';q.fillRect(X-3,Y-3,6,6)});
  q.fillStyle='#ffffff';q.beginPath();q.moveTo(48,43);q.lineTo(44,52);q.lineTo(52,52);q.closePath();q.fill()};
const stopP=arenaStop;arenaStop=function(){stopP();$('war').style.display='none';$('feed').textContent='';waves.splice(0).forEach(w=>pit.remove(w.m));scorch.forEach(s=>s.scale.setScalar(.001))};
const astartP=arenaStart;arenaStart=function(o,mode){astartP(o,mode);$('war').style.display='';barrels.forEach(b=>b.wait=0)};
const drawP=draw;draw=function(){$('lobby').style.visibility=$('load')?'hidden':'';if(!$('load'))return drawP();const t=performance.now()/1000;gates.forEach((g,i)=>{g.position.z=((t*16-i*6)%84+84)%84-74;g.rotation.z=t*.4+i*.3});
  lcar.rotation.y=2.4+t*.9;lcar.position.y=.5+Math.sin(t*3)*.08;lcar.wheels.forEach(w=>w.rotation.x-=.3);lcam.aspect=W/H;lcam.updateProjectionMatrix();lcam.position.set(0,3,10);lcam.lookAt(0,.2,0);R.toneMappingExposure=.9;R.setRenderTarget(null);R.render(ls,lcam)};
/* ---------- keyboard and mouse ---------- */
const KEY={KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyW:'ArrowUp',KeyS:'ArrowDown',KeyF:'f'};
const typing=e=>e.target.tagName=='INPUT';
addEventListener('keydown',e=>{if(typing(e))return;if(KEY[e.code])keys[KEY[e.code]]=1;if(e.key=='Shift'||e.code=='KeyN')boost=true;if(e.key=='Escape'){if(run&&!paused)$('pause').onclick();else if(paused){hide();paused=false}else hide()}});
addEventListener('keyup',e=>{if(KEY[e.code])keys[KEY[e.code]]=0;if(e.key=='Shift'||e.code=='KeyN')boost=false});
c.addEventListener('mousedown',e=>{if(!run||paused)return;if(AR.on){e.button==2?launch():AR.fire=true}else if(e.button==2)boost=true;else keys.ArrowUp=1});
addEventListener('mouseup',e=>{if(e.target.closest&&e.target.closest('button'))return;AR.fire=false;if(e.button==2)boost=false;else keys.ArrowUp=0});c.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;boost=false;AR.fire=false});
/* ---------- Xbox / standard gamepad ---------- */
let prev=[],focus_=0,padTilt=false,held={};
const visible=()=>{const p=$('panel');return[...(p.style.display=='block'?p:$('lobby')).querySelectorAll('button,#prof')].filter(b=>b.offsetParent)};
let _padRaf=0;
function pad(){_padRaf=0;const pads=navigator.getGamepads?navigator.getGamepads():[];let g=null;for(let i=0;i<pads.length;i++)if(pads[i]&&pads[i].connected){g=pads[i];break}if(!g)return;_padRaf=requestAnimationFrame(pad);
  const b=g.buttons.map(q=>q.pressed||q.value>.3),tap=i=>b[i]&&!prev[i],ax=Math.abs(g.axes[0])>.18?g.axes[0]:0;
  if(run&&!paused){const steer=b[14]?-1:b[15]?1:ax;if(steer){if(!padTilt){held.on=tiltOn;padTilt=true}tiltOn=true;tilt=steer}else if(padTilt){tiltOn=held.on;tilt=0;padTilt=false}
    const hold_=(i,fn)=>{if(!!b[i]!==!!prev[i])fn(!!b[i])};hold_(7,v_=>keys.ArrowUp=+v_);hold_(6,v_=>keys.ArrowDown=+v_);hold_(0,v_=>boost=v_);hold_(5,v_=>AR.fire=v_);
    if(tap(1)&&AR.on)launch();if(tap(4)&&AR.on&&typeof triggerMine==='function')triggerMine();if(tap(2)||tap(3))useSkill();if(tap(9))$('pause').onclick()}
  else{const list=visible(),move=(tap(13)||tap(15))?1:(tap(12)||tap(14))?-1:0;if(list.length){if(move)focus_=(focus_+move+list.length)%list.length;focus_%=list.length;document.querySelectorAll('.pf').forEach(e=>e.classList.remove('pf'));list[focus_].classList.add('pf');if(tap(0)){audio();list[focus_].click()}}
    if(tap(1)){hide();if(paused)paused=false}}
  prev=b}
if(navigator.getGamepads&&[...navigator.getGamepads()].some(g=>g&&g.connected))pad();
addEventListener('gamepadconnected',()=>{if(!_padRaf)pad();const n=document.createElement('div');n.textContent='Controller connected';n.style.cssText='position:absolute;left:0;right:0;top:40%;text-align:center;font-size:20px;text-shadow:0 2px 6px #000;pointer-events:none;z-index:30';$('stage').appendChild(n);setTimeout(()=>n.remove(),2000)});
addEventListener('gamepaddisconnected',()=>{const pads=navigator.getGamepads?navigator.getGamepads():[];if(![...pads].some(g=>g&&g.connected)&&_padRaf){cancelAnimationFrame(_padRaf);_padRaf=0}});
lobby();
