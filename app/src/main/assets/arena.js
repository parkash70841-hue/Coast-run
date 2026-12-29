/* Distinct car bodies, long tracks and the stadium battle arena (offline and in rooms). */
/* ---------- car bodies ---------- */
const black=mat('#08090c',.12,.9),gold_=mat('#d8a63c',.25,1),blade=glowM(0x9b6bff,2.2),ledW=glowM(0xdfefff,2);
RIDES.Sunburst[2]='#0c0c12';
function body(G,k){if(G.ride===k)return;G.ride=k;
  G.children.slice().forEach(o=>{if(!(cracks.includes(o)||flames.includes(o)||o.material===neonM||o.material===brakeM))G.remove(o)});
  if(k=='Comet'){const keep=G.children.slice();f1(G);keep.forEach(o=>G.add(o));return}
  const p=G.paint,B=(w,h,d,m,x_,y,z)=>mesh(Box(w,h,d),m,x_,y,z,G),side=(pts,w,m,bv=.1)=>profile(pts,w,m,G,bv);
  let wr=.45,wx=1.0,wz=1.45,rim=chrome,spokes=5;
  if(k=='Sunburst'){side([[-2.2,.3],[2.3,.26],[2.45,.42],[1.5,.66],[.7,.74],[-.9,.86],[-2.2,.82]],1.55,p,.12);side([[-.9,.82],[1.05,.68],[.3,1.08],[-.35,1.13]],1.05,glass,.07);
    [-.82,.82].forEach(x_=>{B(.38,.3,1.2,p,x_,.66,-1.45);B(.4,.36,1.25,p,x_,.7,1.4);B(.06,.06,1,black,x_,.45,0)});B(1.75,.035,.04,blade,0,.5,-2.5);B(1.5,.035,.04,blade,0,.82,2.34);
    B(2.1,.06,.42,black,0,1.18,2.05);[-.55,.55].forEach(x_=>B(.07,.4,.2,black,x_,.98,2.0));B(1.9,.07,.5,black,0,.24,-2.35);rim=gold_;spokes=7;wx=1.03;[-.84,.84].forEach(x_=>[-1.45,1.45].forEach(z=>{const f=mesh(new THREE.SphereGeometry(.5,20,14),p,x_,.72,z,G);f.scale.set(.55,.62,1.35)}))}
  if(k=='Viper'){side([[-2.3,.45],[2.3,.45],[2.35,.95],[.7,1.02],[-2.3,1.08]],1.75,p);side([[-1.3,1.05],[.65,1],[.2,1.55],[-.95,1.55]],1.5,glass,.05);B(1.55,.08,.95,p,0,1.62,.38);B(.55,.22,1,black,0,1.12,-1.35);[-.25,.25].forEach(x_=>B(.18,.02,4.4,white,x_,1.1,0));[-.6,.6].forEach(x_=>B(.34,.2,.06,ledW,x_,.75,-2.42));wr=.5}
  if(k=='Titan'){side([[-2.2,.75],[2.2,.75],[2.25,1.3],[.9,1.45],[-2.2,1.45]],1.8,p);side([[-.6,1.45],[.95,1.45],[.6,2.1],[-.6,2.1]],1.6,glass,.04);B(1.75,.1,1.3,p,0,2.17,.05);B(1.8,.45,.12,black,0,.9,-2.42);[-.6,-.2,.2,.6].forEach(x_=>B(.22,.16,.1,ledW,x_,2.3,-.55));[-1.15,1.15].forEach(x_=>B(.35,.1,4.2,black,x_,.7,0));wr=.52;wx=1.15;rim=black;spokes=6}
  if(k=='Phantom'){side([[-2.3,.3],[2.5,.24],[.6,.72],[-1.7,.98],[-2.3,.9]],1.8,p,.04);side([[-1,.86],[.8,.66],[-.1,1.12],[-.75,1.15]],1.1,black,.03);[-.9,.9].forEach(x_=>{const f=B(.06,.6,1.1,black,x_,1.15,1.8);f.rotation.z=-x_*.3;B(.05,.05,1.3,blade,x_,.55,-1)});rim=black}
  if(k=='Nova'){side([[-2,.42],[2,.38],[2.5,.55],[1,.82],[-2,.92]],1.3,p,.22);const d_=mesh(new THREE.SphereGeometry(.72,24,16),glass,0,.92,-.1,G);d_.scale.set(.85,.65,1.6);[-1.05,1.05].forEach(x_=>{B(.35,.3,1.3,p,x_,.55,1.45);B(.35,.3,1.3,p,x_,.55,-1.45);B(.04,.05,4,neonM,x_*1.18,.5,0)});const r_=mesh(new THREE.TorusGeometry(.55,.07,10,32),neonM,0,.75,2.25,G);r_.userData.ring=1;wx=1.2;rim=blade}
  G.wheels=[];[-1,1].forEach(s=>[-wz,wz].forEach(z=>{const w=new THREE.Group();w.position.set(s*wx,.45,z);G.add(w);
    [[wr,.4,tyre],[wr*.66,.42,black]].forEach(a=>mesh(new THREE.CylinderGeometry(a[0],a[0],a[1],24),a[2],0,0,0,w).rotation.z=Math.PI/2);
    for(let i=0;i<spokes;i++){const h=mesh(Box(.44,wr*.62,.055),rim,0,0,0,w);h.geometry.translate(0,wr*.32,0);h.rotation.x=i*Math.PI*2/spokes}G.wheels.push(w)}))}
const dressA=dress;dress=function(car,n,base){const k=Object.keys(RIDES).find(k=>RIDES[k][2]===base);if(k&&(car===me||car===show3||car===model||car.fighter))body(car,k);dressA(car,n,base)};
/* ---------- long tracks: the scenery changes every 3.5 km ---------- */
const themes=MAPS.slice(0,6).map(m=>({tint:m.tint,fog:m.fog,sun:m.sun,ex:m.ex,v:m.v,gr:m.gr,hl:m.hl,sc:m.sc,coast:m.coast}));
[['Grand Coast Tour','X',48000,1.5,[1,0,4,2,3,5,1,0,2,4,3,5]],['Mountain Marathon','Y',52000,2,[3,0,2,3,5,1,3,4,2,0,5,3,1]],['Midnight Odyssey','Z',56000,1.7,[4,5,1,4,2,5,0,4,3,5,1,2,4,5]]].forEach(a=>{
  MAPS.push({n:a[0],id:a[1],len:a[2],ck:a[3],zones:a[4],zone:0,lv:1,need:'',...themes[a[4][0]]});MAP_PICS.push(MAP_PICS[a[4][1]])});
const tunnel=[...Array(24)].map(()=>{const G=new THREE.Group();scene.add(G);[-10.4,10.4].forEach(X=>mesh(Box(1,6,3),stone,X,3,0,G));mesh(Box(21.8,.8,3),stone,0,6.4,0,G);mesh(Box(14,.1,.5),lampM,0,5.9,0,G);return G});
let checkpoint=0;
function longTrack(){const m=MAPS[map];if(!m.zones)return;const z=Math.min(m.zones.length-1,d/3500|0);if(z!==m.zone){m.zone=z;Object.assign(m,themes[m.zones[z]]);applyMap()}
  const cp=d/5000|0;if(cp>checkpoint){checkpoint=cp;say(`CHECKPOINT ${cp} · ${(time/60|0)}:${String(time%60|0).padStart(2,'0')}`,1600);sfx(880,.2,.2);sfx(1320,.3,.2,'sine',.15)}}
/* ---------- battle arena ---------- */
const AR={on:false,f:[],shots:[],picks:[],t:0,send:0,fire:false,gunT:0,rocketT:0,online:false};
const pit=new THREE.Scene();pit.background=new THREE.Color(0x070914);pit.environment=scene.environment;pit.fog=new THREE.Fog(0x070914,90,240);
const put_=(g,m,X,Y,Z)=>mesh(g,m,X,Y,Z,pit);
pit.add(new THREE.HemisphereLight(0xbcd2ff,0x302010,.9));const sunP=new THREE.DirectionalLight(0xfff2dd,1.6);sunP.position.set(20,50,10);pit.add(sunP);
put_(new THREE.CircleGeometry(62,64),mat('#35373e',.6,.2),0,0,0).rotation.x=-Math.PI/2;
[[46,49,0xdddddd],[26,26.5,0x35d6ff]].forEach(a=>put_(new THREE.RingGeometry(a[0],a[1],96),new THREE.MeshBasicMaterial({color:a[2]}),0,.02,0).rotation.x=-Math.PI/2);
const crowd=tex(512,256,q=>{q.fillStyle='#10121c';q.fillRect(0,0,512,256);specks(q,512,256,9000,['#e8545a','#54a8e8','#f2d15a','#e9e9f0','#7ad08a','#333a55']);q.fillStyle='#000a';for(let y=0;y<256;y+=32)q.fillRect(0,y,512,6)},true);crowd.repeat.set(6,1);
[[62,70,7,0],[72,84,10,9]].forEach(a=>{const s=put_(new THREE.CylinderGeometry(a[1],a[0],a[2],64,1,true),new THREE.MeshBasicMaterial({map:crowd,side:THREE.BackSide}),0,a[3]+a[2]/2,0);s.castShadow=false});
put_(new THREE.TorusGeometry(62.3,.7,8,96),stone,0,.7,0).rotation.x=Math.PI/2;
for(let i=0;i<12;i++){const a=i/12*6.283,X=Math.cos(a)*86,Z=Math.sin(a)*86;put_(Box(1,30,1),stone,X,15,Z);put_(Box(7,3,1),ledW,X,30,Z).lookAt(0,0,0)}
put_(Box(7,4,7),stone,0,13,0);[0,1,2,3].forEach(i=>{const s=put_(Box(6,3,.2),neonM,Math.sin(i*1.571)*3.6,13,Math.cos(i*1.571)*3.6);s.rotation.y=i*1.571});put_(Box(1.5,11,1.5),stone,0,5.5,0);
const blocks=[[0,0,2],...[0,1,2,3,4,5].map(i=>[Math.cos(i*1.047+.5)*30,Math.sin(i*1.047+.5)*30,3])];
blocks.slice(1).forEach(b=>{put_(Box(4.4,2.4,4.4),stone,b[0],1.2,b[1]);put_(Box(4.5,.2,4.5),gold_,b[0],2.45,b[1])});
const green=glowM(0x33ff88,1.6),yellow=glowM(0xffc832,1.6);
[[20,0,1],[-20,0,0],[0,20,0],[0,-20,1],[38,38,1],[-38,-38,0]].forEach(a=>AR.picks.push({x:a[0],z:a[1],ammo:!a[2],wait:0,m:put_(new THREE.OctahedronGeometry(1),a[2]?green:yellow,a[0],1.3,a[1])}));
const acam=new THREE.PerspectiveCamera(65,2,.5,400),tracer=new THREE.MeshBasicMaterial({color:0xfff0a0}),rocketM=new THREE.MeshBasicMaterial({color:0xff6a2a});
function fighter(id,name,ride,who,i){const car=makeCar(RIDES[ride][2]);scene.remove(car);pit.add(car);car.fighter=true;dress(car,'Factory',RIDES[ride][2]);
  const tag=new THREE.Mesh(Box(2.4,.18,.05),new THREE.MeshBasicMaterial({color:who=='me'?0x33ff88:0xff3b4a}));pit.add(tag);const a=i/8*6.283;
  return{id,name,ride,who,car,tag,x:Math.cos(a)*40,z:Math.sin(a)*40,h:Math.atan2(Math.cos(a),Math.sin(a)),s:0,hp:100,score:0,down:0,ammo:150,rockets:4,gun:0,rk:2}}
function arenaStop(){AR.on=false;AR.f.forEach(f=>pit.remove(f.car,f.tag));AR.shots.forEach(s=>pit.remove(s.m));AR.f=[];AR.shots=[];AR.fire=false;['ahud','fire','rocket'].forEach(i=>$(i).style.display='none')}
function arenaStart(online){arenaStop();start_race_reset();AR.on=true;AR.online=online;AR.t=180;const names=['Maya','Rex','Juno','Kai','Zed'],kinds=Object.keys(RIDES);
  const humans=online?Object.entries(NET.players).map(([id,p])=>[id,p.n]):[['solo',S.name]],myId=online?NET.me:'solo';
  AR.f=humans.map((h,i)=>fighter(h[0],h[1],h[0]===myId?S.car:kinds[(i+2)%6],h[0]===myId?'me':'remote',i));
  for(let i=AR.f.length;i<6;i++)AR.f.push(fighter('bot'+i,names[i-1]||'Ace',kinds[i],!online||NET.host?'bot':'remote',i));
  AR.picks.forEach(p=>p.wait=0);run=true;paused=false;cd=3.6;v=0;charge=0;hide();$('lobby').style.display='none';hud(true);['map','pos','dmg','crack'].forEach(i=>$(i).style.display='none');['ahud','fire','rocket'].forEach(i=>$(i).style.display='');$('time').textContent=$('dist').textContent='';$('crack').style.opacity=0}
const start_race_reset=()=>{rivals=[];cars=[];coins=[];hits=score=0;gas=boost=braking=false;audio()};
const me_=()=>AR.f.find(f=>f.who=='me'),send_=m=>{if(AR.online)send(m)};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function shoot(o,rocket,owned){const h=o.h,m=new THREE.Mesh(rocket?Box(.35,.35,1.6):Box(.12,.12,1.4),rocket?rocketM:tracer);m.position.set(o.x-Math.sin(h)*3,1,o.z-Math.cos(h)*3);m.rotation.y=h;pit.add(m);
  AR.shots.push({m,h,rocket,from:o.id,owned,life:rocket?3:1,sp:rocket?55:120});if(o.who=='me'||Math.hypot(o.x-me_().x,o.z-me_().z)<25)boom(rocket?900:3500,rocket?120:500,rocket?.5:.07,o.who=='me'?.25:.1)}
function damage(t,n,by){if(t.down>0)return;if(t.who=='remote'){send_({t:'hit',to:t.id,n,by});return}
  t.hp-=n*(1.25-RIDES[t.ride][7]*.05);if(t.who=='me'&&n>5)boom(1200,100,.3,.4);if(t.hp<=0){ko(t.id,by);send_({t:'ko',to:t.id,by})}}
function ko(id,by){const t=AR.f.find(f=>f.id===id),k=AR.f.find(f=>f.id===by);if(!t||t.down>0)return;t.down=3;t.hp=0;if(k&&k!==t)k.score++;boom(2000,60,1,.5);
  if(k&&k.who=='me'){say('ELIMINATED '+t.name);charge=Math.min(100,charge+30)}if(t.who=='me')say('DESTROYED',1500)}
function drive(o,turn,thr,top,dt){o.s+=((thr>0?top:thr<0?-10:0)-o.s)*Math.min(1,dt*(thr?1.3:.8));o.h-=turn*dt*2.2*Math.min(1,Math.abs(o.s)/8)*Math.sign(o.s||1);
  o.x-=Math.sin(o.h)*o.s*dt;o.z-=Math.cos(o.h)*o.s*dt;const r=Math.hypot(o.x,o.z);if(r>59){o.x*=59/r;o.z*=59/r;o.s*=.5}
  blocks.forEach(b=>{const dx=o.x-b[0],dz=o.z-b[1],l=Math.hypot(dx,dz)||1,min=b[2]+1.6;if(l<min){o.x=b[0]+dx/l*min;o.z=b[1]+dz/l*min;o.s*=.7}})}
function arenaStep(dt){const me2=me_();if(cd>0){cd-=dt;return}AR.t-=dt;const skill=DIFF[diff][3];
  AR.f.forEach(o=>{if(o.who=='remote'){if(o.net){const k=Math.min(1,dt*10);o.x+=(o.net.x-o.x)*k;o.z+=(o.net.z-o.z)*k;o.h+=wrap(o.net.h-o.h)*k;o.hp=o.net.hp;o.down=o.net.hp<=0?1:0}return}
    o.gun-=dt;o.rk-=dt;o.shield-=dt;o.fast-=dt;if(o.down>0){o.down-=dt;if(o.down<=0){const a=Math.random()*6.3;Object.assign(o,{x:Math.cos(a)*45,z:Math.sin(a)*45,h:Math.atan2(Math.cos(a),Math.sin(a)),hp:100,s:0,ammo:150,rockets:4})}return}
    const top=(20+RIDES[o.ride][3])*(o.fast>0?1.5:1);
    if(o.who=='me'){drive(o,(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(tiltOn?tilt:0),braking||keys.ArrowDown?-1:gas||keys.ArrowUp||boost?1:0,top*(boost&&nitro>0?1.45:1),dt);
      nitro=boost&&nitro>0?Math.max(0,nitro-25*dt):Math.min(100,nitro+6*dt);
      if((AR.fire||keys.f)&&o.gun<=0&&o.ammo>0){o.gun=.13;o.ammo--;shoot(o,false,true);send_({t:'shot',id:o.id,r:0})}}
    else{const tg=AR.f.filter(f=>f!==o&&f.down<=0).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0];if(!tg)return;
      const dist=Math.hypot(tg.x-o.x,tg.z-o.z),aim=wrap(Math.atan2(o.x-tg.x,o.z-tg.z)-o.h);drive(o,Math.abs(aim)<.08?0:-Math.sign(aim),dist>9?1:0,top*.75*skill,dt);
      if(Math.abs(aim)<.2&&dist<35&&o.gun<=0){o.gun=.34/skill;shoot(o,false,true);send_({t:'shot',id:o.id,r:0})}
      if(Math.abs(aim)<.3&&dist<45&&o.rk<=0){o.rk=7/skill;shoot(o,true,true);send_({t:'shot',id:o.id,r:1})}}
    AR.picks.forEach(p=>{if(p.wait<=0&&Math.hypot(p.x-o.x,p.z-o.z)<3){p.wait=12;if(p.ammo){o.ammo=150;o.rockets=4}else o.hp=Math.min(100,o.hp+45);if(o.who=='me')sfx(990,.25,.2,'sine',0,'fx',1600)}})});
  AR.picks.forEach(p=>p.wait-=dt);
  AR.shots=AR.shots.filter(s=>{s.life-=dt;const p=s.m.position;
    if(s.rocket){const t=AR.f.filter(f=>f.id!==s.from&&f.down<=0&&Math.abs(wrap(Math.atan2(p.x-f.x,p.z-f.z)-s.h))<.8)[0];if(t){s.h+=Math.max(-dt*2,Math.min(dt*2,wrap(Math.atan2(p.x-t.x,p.z-t.z)-s.h)));s.m.rotation.y=s.h}}
    p.x-=Math.sin(s.h)*s.sp*dt;p.z-=Math.cos(s.h)*s.sp*dt;
    const hit=AR.f.find(f=>f.id!==s.from&&f.down<=0&&Math.hypot(f.x-p.x,f.z-p.z)<2.4),wall=blocks.some(b=>Math.hypot(b[0]-p.x,b[1]-p.z)<b[2])||Math.hypot(p.x,p.z)>61;
    if(hit&&s.owned){damage(hit,s.rocket?32:4,s.from);if(s.from===me2.id)charge=Math.min(100,charge+(s.rocket?15:2))}
    const gone=hit||wall||s.life<=0;if(gone)pit.remove(s.m);return!gone});
  AR.send-=dt;if(AR.online&&AR.send<=0){AR.send=.07;AR.f.forEach(o=>{if(o.who!=='remote')send_({t:'a',id:o.id,x:o.x,z:o.z,h:o.h,hp:o.down>0?0:o.hp,score:o.score})})}
  v=Math.abs(me2.s)*5;if(AR.t<=0)arenaEnd()}
function arenaEnd(){run=false;AR.fire=false;const rank_=AR.f.slice().sort((a,b)=>b.score-a.score),p=rank_.indexOf(me_())+1,kills=me_().score,c_=40+kills*30+(p==1?150:0);S.coins+=c_;S.xp+=80+kills*25;save();
  show(p==1?'ARENA CHAMPION':'ARENA RESULTS',rank_.map((f,i)=>row(`${i+1}. ${esc(f.name)}`,f.score+' eliminations')).join('')+`<p>+${c_} coins</p><div class="row"><button data-a="lobby">Back to lobby</button></div>`,true)}
function arenaDraw(){const o=me_();AR.f.forEach(f=>{f.car.visible=f.tag.visible=f.down<=0;f.car.position.set(f.x,0,f.z);f.car.rotation.y=f.h;f.car.wheels.forEach(w=>w.rotation.x-=f.s*.03);f.tag.position.set(f.x,3.4,f.z);f.tag.scale.x=Math.max(.02,f.hp/100);f.tag.lookAt(acam.position)});
  AR.picks.forEach(p=>{p.m.visible=p.wait<=0;p.m.rotation.y+=.04});
  acam.aspect=W/H;acam.updateProjectionMatrix();acam.position.set(o.x+Math.sin(o.h)*12,7,o.z+Math.cos(o.h)*11);acam.lookAt(o.x-Math.sin(o.h)*7,1,o.z-Math.cos(o.h)*7);R.toneMappingExposure=.85;R.setRenderTarget(null);R.render(pit,acam);
  $('ahud').innerHTML=`<b>${Math.max(0,AR.t/60|0)}:${String(Math.max(0,AR.t%60|0)).padStart(2,'0')}</b> · ${o.score} KO<div class="xp"><i style="width:${Math.max(0,o.hp)}%"></i></div>${o.ammo} rounds · ${o.rockets} missiles`;
  $('flash').textContent=cd>.6?Math.ceil(cd-.6):cd>-.8?'FIGHT!':'';const k=$('skill');k.style.setProperty('--c',charge+'%');k.classList.toggle('ready',charge>=100);k.textContent=SKILLS[S.car][0];$('nitro').style.setProperty('--n',nitro+'%');$('spd').innerHTML=`<b>${Math.round(v)}</b><small>km/h</small>`;engine()}
/* ---------- hooks ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>#fire{right:214px;bottom:12px;background:radial-gradient(#ff5a36,#5a1508cc);border-color:#ffb09a;color:#fff}#rocket{right:214px;bottom:96px;font-size:10px;color:#fff}
#ahud{position:absolute;left:0;right:0;top:8px;margin:auto;width:220px;text-align:center;text-shadow:0 1px 3px #000}#play #arenaBtn{flex:none;text-align:center;letter-spacing:4px;border-color:#ff5a36;background:#ff5a3630}#play .mapcard{height:56px}#play #start{height:46px}#play #arenaBtn{padding:5px}#lobby #car3{top:44px;font-size:9px}#car3>b{font-size:15px!important}#car3>div:last-child{display:none}</style>`);
$('lobby').insertAdjacentHTML('beforebegin','<div id="ahud" style="display:none"></div><button class="pad" id="fire" style="display:none">FIRE</button><button class="pad" id="rocket" style="display:none">MISSILE</button>');
hold('fire',on=>AR.fire=!!on);
function launch(){const o=AR.on&&me_();if(!o||cd>0||o.down>0||o.rockets<1||o.rocketT>performance.now())return;o.rocketT=performance.now()+900;o.rockets--;shoot(o,true,true);send_({t:'shot',id:o.id,r:1})}
$('rocket').onpointerdown=e=>{e.preventDefault();launch()};addEventListener('keydown',e=>{if(e.key=='r')launch()});
const skillA=useSkill;useSkill=function(){if(!AR.on)return skillA();const o=me_();if(cd>0||charge<100||o.down>0)return;charge=0;say(SKILLS[S.car][0].toUpperCase()+'!');sfx(220,.6,.25,'sawtooth',0,'fx',1400);
  const k=S.car;if(k=='Sunburst')o.hp=Math.min(100,o.hp+50);else if(k=='Comet')o.fast=5;else if(k=='Nova'){o.x-=Math.sin(o.h)*20;o.z-=Math.cos(o.h)*20}else AR.f.forEach(f=>{if(f!==o&&Math.hypot(f.x-o.x,f.z-o.z)<(k=='Viper'?18:12))damage(f,35,o.id)})};
const updA=update;update=function(dt){if(AR.on)return arenaStep(dt);const before=cd;updA(dt);if(run&&before<=0)longTrack()};
const drawA=draw;draw=function(){if(AR.on)return arenaDraw();tunnel.forEach((G,i)=>{const at=d%7000,z=5600+i*25-at;G.visible=!!MAPS[map].zones&&!inLobby()&&z>-10&&z<260;if(G.visible)place(G,0,z)});drawA()};
const startA=start;start=function(){if(AR.on&&!AR.online)return arenaStart(false);arenaStop();const m=MAPS[map];checkpoint=0;if(m.zones){m.zone=0;Object.assign(m,themes[m.zones[0]])}startA()};
const lobbyA=lobby;lobby=function(){const was=AR.on;arenaStop();lobbyA();$('start').insertAdjacentHTML('beforebegin','<button id="arenaBtn" data-z="solo">ARENA FIGHT</button>')};
$('stage').addEventListener('click',e=>{const z=e.target.closest('[data-z]')?.dataset.z;if(!z)return;if(z=='solo'){if(typeof leaveRoom=='function'&&inRoom())leaveRoom();arenaStart(false)}
  if(z=='room'&&NET.host&&Object.keys(NET.players).length>1){NET.racing=true;NET.done=true;send({t:'arena'});arenaStart(true)}});
/* rooms: relay arena messages through the host */
if(typeof NET!=='undefined'){
  const take=m=>{if(m.t=='arena'){NET.racing=true;NET.done=true;return arenaStart(true)}if(!AR.on)return;const f=AR.f.find(f=>f.id===(m.t=='hit'||m.t=='ko'?m.to:m.id));if(!f)return;
    if(m.t=='a'&&f.who=='remote'){f.net={x:num(m.x,-60,60),z:num(m.z,-60,60),h:num(m.h,-1e4,1e4),hp:num(m.hp,0,100)};f.score=Math.max(f.score,num(m.score,0,999)|0)}
    if(m.t=='shot'&&f.who=='remote')shoot(f,!!m.r,false);if(m.t=='hit'&&f.who!=='remote')damage(f,num(m.n,0,40),m.by);if(m.t=='ko')ko(m.to,m.by)};
  const hostA=onHost;onHost=function(c,m){if(m&&['a','shot','hit','ko'].includes(m.t)&&NET.conns.includes(c)){send(m,c);return take(m)}hostA(c,m)};
  const guestA=onGuest;onGuest=function(m){if(m&&['arena','a','shot','hit','ko'].includes(m.t))return take(m);guestA(m)};
  const panelA=panel;panel=function(){panelA();if(inRoom()&&NET.host&&Object.keys(NET.players).length>1)$('panel').querySelector('[data-n=go]')?.insertAdjacentHTML('afterend','<button data-z="room">Start arena</button>')}}
lobby();
