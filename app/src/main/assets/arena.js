/* Distinct car bodies, long tracks, and upgraded Combat Arena (3 modes, physics, power-ups, smart AI, multiplayer). */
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
    B(2.1,.06,.42,black,0,1.18,2.05);[-.55,.55].forEach(x_=>B(.07,.4,.2,black,x_,.98,2.0));B(1.9,.07,.5,black,0,.24,-2.35);rim=gold_;spokes=7;wx=1.03;[-.84,.84].forEach(x_=>[-1.45,1.45].forEach(z=>{const f=mesh(new THREE.SphereGeometry(.5,14,10),p,x_,.72,z,G);f.scale.set(.55,.62,1.35)}))}
  if(k=='Viper'){side([[-2.3,.45],[2.3,.45],[2.35,.95],[.7,1.02],[-2.3,1.08]],1.75,p);side([[-1.3,1.05],[.65,1],[.2,1.55],[-.95,1.55]],1.5,glass,.05);B(1.55,.08,.95,p,0,1.62,.38);B(.55,.22,1,black,0,1.12,-1.35);[-.25,.25].forEach(x_=>B(.18,.02,4.4,white,x_,1.1,0));[-.6,.6].forEach(x_=>B(.34,.2,.06,ledW,x_,.75,-2.42));wr=.5}
  if(k=='Titan'){side([[-2.2,.75],[2.2,.75],[2.25,1.3],[.9,1.45],[-2.2,1.45]],1.8,p);side([[-.6,1.45],[.95,1.45],[.6,2.1],[-.6,2.1]],1.6,glass,.04);B(1.75,.1,1.3,p,0,2.17,.05);B(1.8,.45,.12,black,0,.9,-2.42);[-.6,-.2,.2,.6].forEach(x_=>B(.22,.16,.1,ledW,x_,2.3,-.55));[-1.15,1.15].forEach(x_=>B(.35,.1,4.2,black,x_,.7,0));wr=.52;wx=1.15;rim=black;spokes=6}
  if(k=='Phantom'){side([[-2.3,.3],[2.5,.24],[.6,.72],[-1.7,.98],[-2.3,.9]],1.8,p,.04);side([[-1,.86],[.8,.66],[-.1,1.12],[-.75,1.15]],1.1,black,.03);[-.9,.9].forEach(x_=>{const f=B(.06,.6,1.1,black,x_,1.15,1.8);f.rotation.z=-x_*.3;B(.05,.05,1.3,blade,x_,.55,-1)});rim=black}
  if(k=='Nova'){side([[-2,.42],[2,.38],[2.5,.55],[1,.82],[-2,.92]],1.3,p,.22);const d_=mesh(new THREE.SphereGeometry(.72,18,12),glass,0,.92,-.1,G);d_.scale.set(.85,.65,1.6);[-1.05,1.05].forEach(x_=>{B(.35,.3,1.3,p,x_,.55,1.45);B(.35,.3,1.3,p,x_,.55,-1.45);B(.04,.05,4,neonM,x_*1.18,.5,0)});const r_=mesh(new THREE.TorusGeometry(.55,.07,8,24),neonM,0,.75,2.25,G);r_.userData.ring=1;wx=1.2;rim=blade}
  G.wheels=[];[-1,1].forEach(s=>[-wz,wz].forEach(z=>{const w=new THREE.Group();w.position.set(s*wx,.45,z);G.add(w);
    [[wr,.4,tyre],[wr*.66,.42,black]].forEach(a=>mesh(new THREE.CylinderGeometry(a[0],a[0],a[1],18),a[2],0,0,0,w).rotation.z=Math.PI/2);
    for(let i=0;i<spokes;i++){const h=mesh(Box(.44,wr*.62,.055),rim,0,0,0,w);h.geometry=h.geometry.clone();h.geometry.translate(0,wr*.32,0);h.rotation.x=i*Math.PI*2/spokes}G.wheels.push(w)}))}
const dressA=dress;dress=function(car,n,base){const k=Object.keys(RIDES).find(k=>RIDES[k][2]===base);if(k&&(car===me||car===show3||car===model||car.fighter))body(car,k);dressA(car,n,base)};

/* ---------- long tracks: the scenery changes every 3.5 km ---------- */
const themes=MAPS.slice(0,6).map(m=>({tint:m.tint,fog:m.fog,sun:m.sun,ex:m.ex,v:m.v,gr:m.gr,hl:m.hl,sc:m.sc,coast:m.coast}));
[['Grand Coast Tour','X',48000,1.5,[1,0,4,2,3,5,1,0,2,4,3,5]],['Mountain Marathon','Y',52000,2,[3,0,2,3,5,1,3,4,2,0,5,3,1]],['Midnight Odyssey','Z',56000,1.7,[4,5,1,4,2,5,0,4,3,5,1,2,4,5]]].forEach(a=>{
  MAPS.push({n:a[0],id:a[1],len:a[2],ck:a[3],zones:a[4],zone:0,lv:1,need:'',...themes[a[4][0]]});MAP_PICS.push(MAP_PICS[a[4][1]])});
const tunnel=[...Array(24)].map(()=>{const G=new THREE.Group();scene.add(G);[-10.4,10.4].forEach(X=>mesh(Box(1,6,3),stone,X,3,0,G));mesh(Box(21.8,.8,3),stone,0,6.4,0,G);mesh(Box(14,.1,.5),lampM,0,5.9,0,G);G.traverse(o=>o.castShadow=false);return G});
let checkpoint=0;
function longTrack(){const m=MAPS[map];if(!m.zones)return;const z=Math.min(m.zones.length-1,d/3500|0);if(z!==m.zone){m.zone=z;Object.assign(m,themes[m.zones[z]]);applyMap()}
  const cp=d/5000|0;if(cp>checkpoint){checkpoint=cp;say(`CHECKPOINT ${cp} · ${(time/60|0)}:${String(time%60|0).padStart(2,'0')}`,1600);sfx(880,.2,.2);sfx(1320,.3,.2,'sine',.15)}}

/* ---------- COMBAT ARENA 2.0 ---------- */
const ARENA_MODES={
  dm:{name:'Deathmatch',dur:180,desc:'Free-for-all eliminations. Killstreaks & leader bounties earn bonus coins.'},
  koth:{name:'King of the Hill',dur:150,desc:'Capture and hold the rotating glowing zone for points while defending against rivals.'},
  lms:{name:'Last Car Standing',dur:180,desc:'3 lives each. Survive the shrinking neon storm ring to be the last car standing.'}
};
const AR={
  on:false,mode:'dm',f:[],shots:[],mines:[],picks:[],pads:[],ramps:[],
  t:0,send:0,fire:false,online:false,lockId:'',
  zone:{x:0,z:0,r:11,idx:0,timer:25,owner:''},
  stormR:61,
  lastHud:{},
  streakTxt:'',streakUntil:0
};
const pit=new THREE.Scene();pit.background=new THREE.Color(0x070914);pit.environment=scene.environment;pit.fog=new THREE.Fog(0x070914,95,245);
const put_=(g,m,X,Y,Z)=>{const o=mesh(g,m,X,Y,Z,pit);o.castShadow=false;return o};
pit.add(new THREE.HemisphereLight(0xbcd2ff,0x302010,.95));
const sunP=new THREE.DirectionalLight(0xfff2dd,1.6);sunP.position.set(20,50,10);pit.add(sunP);
put_(new THREE.CircleGeometry(62,64),mat('#35373e',.6,.2),0,0,0).rotation.x=-Math.PI/2;
[[46,49,0xdddddd],[26,26.5,0x35d6ff],[14,14.4,0xff5a36]].forEach(a=>put_(new THREE.RingGeometry(a[0],a[1],72),new THREE.MeshBasicMaterial({color:a[2]}),0,.02,0).rotation.x=-Math.PI/2);
const crowd=tex(512,256,q=>{q.fillStyle='#10121c';q.fillRect(0,0,512,256);specks(q,512,256,9000,['#e8545a','#54a8e8','#f2d15a','#e9e9f0','#7ad08a','#333a55']);q.fillStyle='#000a';for(let y=0;y<256;y+=32)q.fillRect(0,y,512,6)},true);crowd.repeat.set(6,1);
[[62,70,7,0],[72,84,10,9]].forEach(a=>{put_(new THREE.CylinderGeometry(a[1],a[0],a[2],48,1,true),new THREE.MeshBasicMaterial({map:crowd,side:THREE.BackSide}),0,a[3]+a[2]/2,0)});
put_(new THREE.TorusGeometry(62.3,.7,8,72),stone,0,.7,0).rotation.x=Math.PI/2;
for(let i=0;i<12;i++){const a=i/12*6.283,X=Math.cos(a)*86,Z=Math.sin(a)*86;put_(Box(1,30,1),stone,X,15,Z);put_(Box(7,3,1),ledW,X,30,Z).lookAt(0,0,0)}
put_(Box(7,4,7),stone,0,13,0);[0,1,2,3].forEach(i=>{const s=put_(Box(6,3,.2),neonM,Math.sin(i*1.571)*3.6,13,Math.cos(i*1.571)*3.6);s.rotation.y=i*1.571});put_(Box(1.5,11,1.5),stone,0,5.5,0);

/* Cover pillars */
const blocks=[[0,0,2.2],...[0,1,2,3,4,5].map(i=>[Math.cos(i*1.047+.5)*30,Math.sin(i*1.047+.5)*30,3])];
blocks.slice(1).forEach(b=>{put_(Box(4.4,2.4,4.4),stone,b[0],1.2,b[1]);put_(Box(4.5,.2,4.5),gold_,b[0],2.45,b[1])});

/* 4 Turbo Boost Pads */
const padM=glowM(0x27e8ff,1.8),rampM=mat('#4a5468',.4,.6),rampEdgeM=glowM(0xff9a2e,1.4);
[[22,22],[ -22,22],[22,-22],[-22,-22]].forEach(([X,Z])=>{
  const m=put_(new THREE.RingGeometry(1.6,2.8,24),padM,X,.04,Z);m.rotation.x=-Math.PI/2;
  const inner=put_(new THREE.CircleGeometry(1.4,16),new THREE.MeshBasicMaterial({color:0x0c3d59,transparent:true,opacity:.7}),X,.03,Z);inner.rotation.x=-Math.PI/2;
  AR.pads.push({x:X,z:Z,r:3.2,m});
});

/* 4 Launch Ramps (cars get real airtime!) */
[[0,38,0],[0,-38,Math.PI],[38,0,Math.PI/2],[-38,0,-Math.PI/2]].forEach(([X,Z,ang])=>{
  const g=new THREE.Group();g.position.set(X,0,Z);g.rotation.y=ang;
  const slab=mesh(Box(5.2,.35,6.4),rampM,0,.75,0,g);slab.rotation.x=-.24;slab.castShadow=false;
  const strip=mesh(Box(5.3,.08,.35),rampEdgeM,0,1.52,-3.0,g);strip.castShadow=false;
  pit.add(g);
  AR.ramps.push({x:X,z:Z,ang,r:4.2});
});

/* Dynamic Capture Zone (King of the Hill) & Shrinking Storm Ring (Last Car Standing) */
const kothSpots=[[0,18],[0,-18],[18,0],[-18,0],[32,32],[-32,-32]];
const zoneRing=put_(new THREE.RingGeometry(10.2,11.2,48),new THREE.MeshBasicMaterial({color:0x35d6ff,side:THREE.DoubleSide,transparent:true,opacity:.85}),0,.06,0);zoneRing.rotation.x=-Math.PI/2;zoneRing.visible=false;
const zoneWall=put_(new THREE.CylinderGeometry(11,11,4.5,40,1,true),new THREE.MeshBasicMaterial({color:0x35d6ff,side:THREE.DoubleSide,transparent:true,opacity:.14,depthWrite:false}),0,2.25,0);zoneWall.visible=false;
const stormWall=put_(new THREE.CylinderGeometry(1,1,16,56,1,true),new THREE.MeshBasicMaterial({color:0xff2a55,side:THREE.DoubleSide,transparent:true,opacity:.22,depthWrite:false}),0,8,0);stormWall.visible=false;
const stormFloor=put_(new THREE.RingGeometry(.98,1.01,56),new THREE.MeshBasicMaterial({color:0xff2a55,side:THREE.DoubleSide,transparent:true,opacity:.9}),0,.07,0);stormFloor.rotation.x=-Math.PI/2;stormFloor.visible=false;

/* 4 Types of Tactical Pickups: Repair (green), Ammo (gold), Shield (cyan), Overcharge (magenta) */
const green=glowM(0x33ff88,1.6),yellow=glowM(0xffc832,1.6),cyanM=glowM(0x27e8ff,1.8),magM=glowM(0xe040ff,1.8);
const shieldAuraM=new THREE.MeshBasicMaterial({color:0x35d6ff,transparent:true,opacity:.22,wireframe:true,depthWrite:false});
const overAuraM=new THREE.MeshBasicMaterial({color:0xe040ff,transparent:true,opacity:.22,wireframe:true,depthWrite:false});
const lockRingM=new THREE.MeshBasicMaterial({color:0xff3b4a,side:THREE.DoubleSide,transparent:true,opacity:.9});
const lockRing=put_(new THREE.RingGeometry(2.5,3.0,28),lockRingM,0,.15,0);lockRing.rotation.x=-Math.PI/2;lockRing.visible=false;

[
  [20,0,'hp',green],
  [-20,0,'ammo',yellow],
  [0,20,'ammo',yellow],
  [0,-20,'hp',green],
  [38,38,'shield',cyanM],
  [-38,-38,'over',magM],
  [38,-38,'hp',green],
  [-38,38,'shield',cyanM]
].forEach(([X,Z,kind,mat_])=>{
  const m=put_(new THREE.OctahedronGeometry(1),mat_,X,1.3,Z);
  AR.picks.push({x:X,z:Z,kind,ammo:kind==='ammo',wait:0,m});
});

/* Pooled projectiles & mines (zero per-shot Mesh/Geometry allocations!) */
const acam=new THREE.PerspectiveCamera(65,2,.5,400);
const tracer=new THREE.MeshBasicMaterial({color:0xfff0a0}),rocketM=new THREE.MeshBasicMaterial({color:0xff6a2a}),mineM=glowM(0xff2a55,2.2);
const _tracerPool=[...Array(48)].map(()=>{const m=new THREE.Mesh(Box(.12,.12,1.5),tracer);m.visible=false;pit.add(m);return m});
const _rocketPool=[...Array(16)].map(()=>{const m=new THREE.Mesh(Box(.36,.36,1.7),rocketM);m.visible=false;pit.add(m);return m});
const _mineGeo=new THREE.CylinderGeometry(.95,1.15,.35,12);
const _minePool=[...Array(12)].map(()=>{const m=new THREE.Mesh(_mineGeo,mineM);m.visible=false;pit.add(m);return m});
let _ti=0,_ri=0,_mi=0;

const _auraGeo=new THREE.SphereGeometry(2.6,12,8);
function fighter(id,name,ride,who,i,total){
  const car=makeCar(RIDES[ride][2]);scene.remove(car);pit.add(car);car.fighter=true;dress(car,who=='me'?S.paint:'Factory',RIDES[ride][2]);
  const tag=new THREE.Mesh(Box(2.4,.18,.05),new THREE.MeshBasicMaterial({color:who=='me'?0x33ff88:0xff3b4a}));pit.add(tag);
  const sTag=new THREE.Mesh(Box(2.4,.10,.05),new THREE.MeshBasicMaterial({color:0x35d6ff}));sTag.visible=false;pit.add(sTag);
  const aura=new THREE.Mesh(_auraGeo,shieldAuraM);aura.visible=false;car.add(aura);
  const n=Math.max(6,total||6),a=(i/n)*6.283;
  return{
    id,name,ride,who,car,tag,sTag,aura,
    x:Math.cos(a)*44,z:Math.sin(a)*44,y:0,vy:0,
    h:Math.atan2(Math.cos(a),Math.sin(a)),s:0,
    hp:100,shield:0,over:0,emp:0,fast:0,phase:0,ram:0,
    score:0,pts:0,deaths:0,dmgDealt:0,streak:0,lastKillAt:0,lives:3,out:false,
    down:0,ammo:160,rockets:5,mines:2,mineCd:0,gun:0,rk:2,side:1,stuck:0,lastX:0,lastZ:0
  };
}

function arenaStop(){
  AR.on=false;
  AR.f.forEach(f=>pit.remove(f.car,f.tag,f.sTag));
  AR.shots.forEach(s=>s.m.visible=false);
  AR.mines.forEach(mn=>mn.m.visible=false);
  AR.f=[];AR.shots=[];AR.mines=[];AR.fire=false;AR.lockId='';
  zoneRing.visible=zoneWall.visible=stormWall.visible=stormFloor.visible=lockRing.visible=false;
  ['ahud','fire','rocket','mineBtn','aleader','alock'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});
}

function setKothSpot(idx){
  AR.zone.idx=idx%kothSpots.length;
  AR.zone.x=kothSpots[AR.zone.idx][0];
  AR.zone.z=kothSpots[AR.zone.idx][1];
  AR.zone.timer=25;
  zoneRing.position.set(AR.zone.x,.06,AR.zone.z);
  zoneWall.position.set(AR.zone.x,2.25,AR.zone.z);
}

function arenaStart(online,mode){
  arenaStop();start_race_reset();
  AR.mode=(mode&&ARENA_MODES[mode])?mode:(AR.mode||'dm');
  const cfg=ARENA_MODES[AR.mode];
  AR.on=true;AR.online=!!online;AR.t=cfg.dur;AR.stormR=61;AR.lastHud={};
  const names=['Maya','Rex','Juno','Kai','Zed'],kinds=Object.keys(RIDES);
  /* Deterministic spawn order in multiplayer so no two players ever spawn on top of each other */
  const humanIds=online?(NET.order&&NET.order.length?NET.order.filter(id=>NET.players[id]):Object.keys(NET.players)):['solo'];
  const myId=online?NET.me:'solo';
  const total=Math.max(6,humanIds.length);
  AR.f=humanIds.map((id,i)=>fighter(id,online?NET.players[id].n:S.name,id===myId?S.car:kinds[(i+2)%kinds.length],id===myId?'me':'remote',i,total));
  for(let i=AR.f.length;i<6;i++)AR.f.push(fighter('bot'+i,names[i-1]||'Ace',kinds[i%kinds.length],!online||NET.host?'bot':'remote',i,total));
  AR.picks.forEach(p=>p.wait=0);
  zoneRing.visible=zoneWall.visible=(AR.mode==='koth');
  if(AR.mode==='koth')setKothSpot(0);
  stormWall.visible=stormFloor.visible=(AR.mode==='lms');
  run=true;paused=false;cd=3.6;v=0;charge=0;nitro=70;
  hide();$('lobby').style.display='none';hud(true);
  ['map','pos','dmg','crack'].forEach(i=>$(i).style.display='none');
  ['ahud','fire','rocket','mineBtn','aleader','alock'].forEach(i=>{const e=$(i);if(e)e.style.display=''});
  $('time').textContent=$('dist').textContent='';$('crack').style.opacity=0;
  say(cfg.name.toUpperCase(),1400);
}

const start_race_reset=()=>{rivals=[];cars=[];coins=[];hits=score=0;gas=boost=braking=false;audio()};
const me_=()=>AR.f.find(f=>f.who=='me'),send_=m=>{if(AR.online)send(m)};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

function shoot(o,rocket,owned){
  const h=o.h,m=rocket?_rocketPool[_ri++%_rocketPool.length]:_tracerPool[_ti++%_tracerPool.length];
  o.side=-o.side;
  const lat=rocket?0:o.side*.55;
  m.position.set(o.x-Math.sin(h)*3.1+Math.cos(h)*lat,1+o.y,o.z-Math.cos(h)*3.1-Math.sin(h)*lat);
  m.rotation.set(0,h,0);m.scale.set(1,1,1);m.visible=true;
  const dmgMul=o.over>0?1.4:1;
  AR.shots.push({m,h,rocket,from:o.id,owned,life:rocket?3.2:.95,sp:rocket?64:145,mul:dmgMul,lock:rocket&&o.who=='me'?AR.lockId:''});
  const me2=me_();
  if(o.who=='me'||(me2&&Math.hypot(o.x-me2.x,o.z-me2.z)<28))boom(rocket?920:3600,rocket?120:540,rocket?.48:.065,o.who=='me'?.24:.09);
}

function dropMine(o,owned){
  if(!o||o.down>0||o.out)return;
  const m=_minePool[_mi++%_minePool.length];
  const mx=o.x+Math.sin(o.h)*3.4,mz=o.z+Math.cos(o.h)*3.4;
  m.position.set(mx,.22,mz);m.visible=true;
  AR.mines.push({m,x:mx,z:mz,from:o.id,owned,arm:.7,life:24});
  if(o.who=='me')sfx(320,.16,.18,'triangle',0,'fx',180);
}

function leaderId(){
  let best=null,bv=-1;
  for(let i=0;i<AR.f.length;i++){
    const f=AR.f[i],val=AR.mode==='koth'?f.pts:(AR.mode==='lms'?(f.lives*100+f.score):f.score);
    if(val>bv){bv=val;best=f.id}
  }
  return bv>0?best:'';
}

function damage(t,n,by,weapon){
  if(!t||t.down>0||t.out)return;
  if(t.phase>0&&weapon!=='storm')return;
  if(t.who=='remote'){send_({t:'hit',to:t.id,n,by,w:weapon||''});return}
  let amt=n*(1.22-RIDES[t.ride][7]*.045);
  if(t.ram>0)amt*=.5;
  if(t.shield>0){
    const abs=Math.min(t.shield,amt);t.shield-=abs;amt-=abs;
  }
  t.hp-=amt;
  const atk=AR.f.find(f=>f.id===by);
  if(atk&&atk!==t)atk.dmgDealt+=Math.round(n);
  if(t.who=='me'&&n>5)boom(1200,100,.28,.38);
  if(t.hp<=0){ko(t.id,by,weapon);send_({t:'ko',to:t.id,by,w:weapon||''})}
}

function ko(id,by,weapon){
  const t=AR.f.find(f=>f.id===id),k=AR.f.find(f=>f.id===by);
  if(!t||t.down>0||t.out)return;
  const wasLeader=(leaderId()===t.id&&t.id!==by);
  t.deaths++;t.streak=0;t.shield=0;t.over=0;t.hp=0;
  if(AR.mode==='lms'){t.lives=Math.max(0,t.lives-1);if(t.lives<=0){t.out=true;t.down=999}else t.down=3.2}
  else t.down=3;
  if(k&&k!==t){
    k.score++;if(AR.mode==='koth')k.pts+=5;
    const now=performance.now();
    k.streak=(now-k.lastKillAt<7500)?(k.streak+1):1;k.lastKillAt=now;
    if(k.who=='me'){
      charge=Math.min(100,charge+32);
      const streakNames=['','','DOUBLE KILL!','TRIPLE KILL!','UNSTOPPABLE!','RAMPAGE!'];
      const label=wasLeader?'BOUNTY CLAIMED! +50':(streakNames[Math.min(5,k.streak)]||'ELIMINATED '+t.name.toUpperCase());
      say(label,1500);
      if(wasLeader){S.coins+=50;save()}
      if(k.streak>=2)sfx(660,.18,.22,'sawtooth',0,'fx',1320);
    }
  }
  boom(2000,60,1,.5);
  if(t.who=='me')say(t.out?'ELIMINATED FROM MATCH':'DESTROYED · RESPAWNING',1600);
}

function drive(o,turn,thr,top,dt){
  const slow=o.emp>0?.52:1;
  o.s+=((thr>0?top*slow:thr<0?-12:0)-o.s)*Math.min(1,dt*(thr?1.7:.95));
  const steerRate=(2.45+RIDES[o.ride][5]*.08)*(o.y>0.2?.45:1);
  o.h-=turn*dt*steerRate*Math.min(1,Math.abs(o.s)/6.5)*Math.sign(o.s||1);
  o.x-=Math.sin(o.h)*o.s*dt;o.z-=Math.cos(o.h)*o.s*dt;
  /* Vertical jump physics */
  if(o.y>0||o.vy!==0){o.y+=o.vy*dt;o.vy-=26*dt;if(o.y<=0){o.y=0;o.vy=0}}
  /* Arena boundary */
  const r=Math.hypot(o.x,o.z);
  if(r>59){o.x*=59/r;o.z*=59/r;o.s*=.55}
  /* Cover pillars */
  for(let i=0;i<blocks.length;i++){
    const b=blocks[i],dx=o.x-b[0],dz=o.z-b[1],l=Math.hypot(dx,dz)||1,min=b[2]+1.65;
    if(l<min&&o.y<2.2){o.x=b[0]+dx/l*min;o.z=b[1]+dz/l*min;o.s*=.72}
  }
  /* Boost pads */
  for(let i=0;i<AR.pads.length;i++){
    const p=AR.pads[i];
    if(o.y<1&&Math.hypot(o.x-p.x,o.z-p.z)<p.r){
      o.s=Math.max(o.s,top*1.55);
      if(o.who=='me'){nitro=Math.min(100,nitro+18);sfx(520,.2,.16,'sine',0,'fx',1400)}
    }
  }
  /* Launch ramps */
  if(o.y<=.05&&o.s>14){
    for(let i=0;i<AR.ramps.length;i++){
      const rm=AR.ramps[i];
      if(Math.hypot(o.x-rm.x,o.z-rm.z)<rm.r){o.vy=Math.min(13,o.s*.42);if(o.who=='me')sfx(360,.25,.14,'triangle',0,'fx',880);break}
    }
  }
}

function findLockTarget(o){
  let best=null,bestScore=1e9;
  for(let i=0;i<AR.f.length;i++){
    const f=AR.f[i];
    if(f===o||f.down>0||f.out||f.phase>0)continue;
    const dist=Math.hypot(f.x-o.x,f.z-o.z);
    if(dist>54)continue;
    const ang=Math.abs(wrap(Math.atan2(o.x-f.x,o.z-f.z)-o.h));
    if(ang<.48){const sc=dist+ang*40;if(sc<bestScore){bestScore=sc;best=f}}
  }
  return best;
}

function arenaStep(dt){
  const me2=me_();if(!me2)return;
  if(cd>0){cd-=dt;return}
  AR.t-=dt;const skill=DIFF[diff][3];

  /* Mode mechanics: King of the Hill rotating zone */
  if(AR.mode==='koth'){
    AR.zone.timer-=dt;
    if(AR.zone.timer<=0&&(!AR.online||NET.host)){
      const next=(AR.zone.idx+1+Math.floor(Math.random()*2))%kothSpots.length;
      setKothSpot(next);
      if(AR.online)send_({t:'az',idx:AR.zone.idx});
      say('CAPTURE ZONE MOVED!',1200);
    }
    const inside=AR.f.filter(f=>f.down<=0&&!f.out&&Math.hypot(f.x-AR.zone.x,f.z-AR.zone.z)<AR.zone.r);
    if(inside.length===1){
      const holder=inside[0];AR.zone.owner=holder.id;
      if(holder.who!=='remote'){holder.pts+=dt*3.2;holder.hp=Math.min(100,holder.hp+dt*4)}
      zoneRing.material.color.setHex(holder.who==='me'?0x33ff88:0xff5a36);
    }else{
      AR.zone.owner=inside.length>1?'contested':'';
      zoneRing.material.color.setHex(inside.length>1?0xffd23f:0x35d6ff);
    }
  }

  /* Mode mechanics: Last Car Standing shrinking storm ring */
  if(AR.mode==='lms'){
    const elapsed=ARENA_MODES.lms.dur-AR.t;
    AR.stormR=Math.max(14,61-Math.max(0,elapsed-15)*.38);
    stormWall.scale.set(AR.stormR,1,AR.stormR);
    stormFloor.scale.set(AR.stormR,AR.stormR,1);
    for(let i=0;i<AR.f.length;i++){
      const f=AR.f[i];
      if(f.who!=='remote'&&f.down<=0&&!f.out&&Math.hypot(f.x,f.z)>AR.stormR)damage(f,dt*9,'storm','storm');
    }
  }

  /* Update fighters */
  for(let fi=0;fi<AR.f.length;fi++){
    const o=AR.f[fi];
    if(o.who=='remote'){
      if(o.net){
        const k=Math.min(1,dt*12);
        o.x+=(o.net.x-o.x)*k;o.z+=(o.net.z-o.z)*k;o.y+=(o.net.y-o.y)*k;o.h+=wrap(o.net.h-o.h)*k;
        o.hp=o.net.hp;o.shield=o.net.sh||0;o.over=o.net.ov||0;o.down=o.net.hp<=0?1:0;
      }
      continue;
    }
    o.gun-=dt;o.rk-=dt;o.fast-=dt;o.over-=dt;o.emp-=dt;o.phase-=dt;o.ram-=dt;
    if(o.mines<2){o.mineCd+=dt;if(o.mineCd>=8){o.mines++;o.mineCd=0}}
    if(o.out)continue;
    if(o.down>0){
      o.down-=dt;
      if(o.down<=0){
        const a=Math.random()*6.283,rad=AR.mode==='lms'?Math.min(40,AR.stormR-5):45;
        Object.assign(o,{x:Math.cos(a)*rad,z:Math.sin(a)*rad,y:0,vy:0,h:Math.atan2(Math.cos(a),Math.sin(a)),hp:100,shield:0,over:0,emp:0,s:0,ammo:160,rockets:5,mines:2});
      }
      continue;
    }
    const top=(22+RIDES[o.ride][3])*(o.fast>0?1.45:1)*(o.over>0?1.2:1);
    if(o.who=='me'){
      drive(o,(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(tiltOn?tilt:0),braking||keys.ArrowDown?-1:gas||keys.ArrowUp||boost?1:0,top*(boost&&nitro>0?1.42:1),dt);
      nitro=boost&&nitro>0?Math.max(0,nitro-24*dt):Math.min(100,nitro+8*dt);
      const fireRate=(o.over>0||o.fast>0)?.075:.115;
      if((AR.fire||keys.f)&&o.gun<=0&&o.ammo>0){o.gun=fireRate;o.ammo--;shoot(o,false,true);send_({t:'shot',id:o.id,r:0})}
    }else{
      /* Smart Tactical AI */
      const moved=Math.hypot(o.x-o.lastX,o.z-o.lastZ);o.lastX=o.x;o.lastZ=o.z;
      o.stuck=moved<dt*2.5?o.stuck+dt:0;
      let goalX=0,goalZ=0,wantFight=true,tg=null;
      // Priority 1: Stay inside storm ring in LMS
      if(AR.mode==='lms'&&Math.hypot(o.x,o.z)>AR.stormR-6){goalX=0;goalZ=0;wantFight=false}
      // Priority 2: Low HP -> seek repair or shield pickup
      else if(o.hp<48){
        const pk=AR.picks.filter(p=>p.wait<=0&&(p.kind==='hp'||p.kind==='shield')).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0];
        if(pk){goalX=pk.x;goalZ=pk.z;wantFight=false}
      }
      // Priority 3: King of the Hill -> contest zone if not inside
      if(wantFight&&AR.mode==='koth'&&Math.hypot(o.x-AR.zone.x,o.z-AR.zone.z)>AR.zone.r-2){
        goalX=AR.zone.x;goalZ=AR.zone.z;
      }
      // Find nearest alive opponent
      let minD=1e9;
      for(let j=0;j<AR.f.length;j++){const f=AR.f[j];if(f===o||f.down>0||f.out||f.phase>0)continue;const dd=Math.hypot(f.x-o.x,f.z-o.z);if(dd<minD){minD=dd;tg=f}}
      if(wantFight&&tg&&(AR.mode!=='koth'||minD<22)){goalX=tg.x;goalZ=tg.z}
      let aim=wrap(Math.atan2(o.x-goalX,o.z-goalZ)-o.h);
      // Obstacle avoidance feeler
      const fx=o.x-Math.sin(o.h)*8,fz=o.z-Math.cos(o.h)*8;
      for(let bi=0;bi<blocks.length;bi++){
        const b=blocks[bi];
        if(Math.hypot(fx-b[0],fz-b[1])<b[2]+3.2){aim+=aim>=0?.9:-.9;break}
      }
      const thr=o.stuck>1.1?-1:(wantFight&&tg&&minD<10?.35:1);
      if(o.stuck>1.7)o.stuck=0;
      drive(o,Math.abs(aim)<.07?0:-Math.sign(aim),thr,top*.82*skill,dt);
      if(tg){
        const combatAim=Math.abs(wrap(Math.atan2(o.x-tg.x,o.z-tg.z)-o.h));
        if(combatAim<.24&&minD<38&&o.gun<=0){o.gun=.28/skill;shoot(o,false,true);send_({t:'shot',id:o.id,r:0})}
        if(combatAim<.32&&minD<46&&o.rk<=0){o.rk=6/skill;shoot(o,true,true);send_({t:'shot',id:o.id,r:1})}
        // Drop mine if chased closely from behind
        if(minD<14&&combatAim>2.2&&o.mines>0){o.mines--;dropMine(o,true);send_({t:'mine',id:o.id})}
      }
    }
    /* Pickups */
    for(let pi=0;pi<AR.picks.length;pi++){
      const p=AR.picks[pi];
      if(p.wait<=0&&Math.hypot(p.x-o.x,p.z-o.z)<3.3){
        p.wait=11;
        if(p.kind==='ammo'){o.ammo=160;o.rockets=5;o.mines=2;if(o.who=='me')say('AMMO & MISSILES FULL',900)}
        else if(p.kind==='hp'){o.hp=Math.min(100,o.hp+45);if(o.who=='me')say('+45 REPAIR',900)}
        else if(p.kind==='shield'){o.shield=55;if(o.who=='me')say('ENERGY SHIELD +55',1000)}
        else if(p.kind==='over'){o.over=8;if(o.who=='me')say('OVERCHARGE 2X!',1100)}
        if(o.who=='me')sfx(990,.24,.2,'sine',0,'fx',1650);
      }
    }
  }

  /* Car-to-car physical collisions & high-speed ramming */
  for(let i=0;i<AR.f.length;i++){
    const a=AR.f[i];if(a.down>0||a.out||a.phase>0)continue;
    for(let j=i+1;j<AR.f.length;j++){
      const b=AR.f[j];if(b.down>0||b.out||b.phase>0)continue;
      if(Math.abs(a.y-b.y)>1.8)continue;
      const dx=a.x-b.x,dz=a.z-b.z,dist=Math.hypot(dx,dz);
      if(dist>0&&dist<3.2){
        const nx=dx/dist,nz=dz/dist,push=(3.2-dist)*.55;
        if(a.who!=='remote'){a.x+=nx*push;a.z+=nz*push}
        if(b.who!=='remote'){b.x-=nx*push;b.z-=nz*push}
        const rel=Math.abs(a.s-b.s);
        if(rel>10){
          const aRam=(a.s>b.s);
          const dmgVal=Math.min(26,rel*.65)*((aRam?a.ram:b.ram)>0?2.0:1);
          if(aRam&&a.who!=='remote')damage(b,dmgVal,a.id,'ram');
          else if(!aRam&&b.who!=='remote')damage(a,dmgVal,b.id,'ram');
          a.s*=.75;b.s*=.75;
        }
      }
    }
  }

  /* Pickup respawn timers */
  for(let i=0;i<AR.picks.length;i++)if(AR.picks[i].wait>0)AR.picks[i].wait-=dt;

  /* Target lock-on for local player */
  const lockT=me2.down<=0&&!me2.out?findLockTarget(me2):null;
  if(lockT&&lockT.id!==AR.lockId)sfx(1320,.06,.09,'sine',0,'fx',1760);
  AR.lockId=lockT?lockT.id:'';

  /* Proximity EMP mines */
  for(let i=AR.mines.length-1;i>=0;i--){
    const mn=AR.mines[i];mn.life-=dt;mn.arm-=dt;
    let det=false;
    if(mn.arm<=0){
      for(let j=0;j<AR.f.length;j++){
        const f=AR.f[j];
        if(f.down>0||f.out||f.id===mn.from)continue;
        if(Math.hypot(f.x-mn.x,f.z-mn.z)<3.4&&f.y<1.5){
          det=true;
          if(mn.owned){
            for(let k=0;k<AR.f.length;k++){
              const t=AR.f[k];if(t.down>0||t.out||t.id===mn.from)continue;
              if(Math.hypot(t.x-mn.x,t.z-mn.z)<9){damage(t,34,mn.from,'mine');if(t.who!=='remote')t.emp=2.4}
            }
          }
          break;
        }
      }
    }
    if(det||mn.life<=0){
      if(det&&typeof explode==='function')explode(mn.x,mn.z,false);
      mn.m.visible=false;AR.mines.splice(i,1);
    }
  }

  /* Projectiles (homing rockets with AoE splash + fast tracers) */
  for(let i=AR.shots.length-1;i>=0;i--){
    const s=AR.shots[i];s.life-=dt;const p=s.m.position;
    if(s.rocket){
      let t=s.lock?AR.f.find(f=>f.id===s.lock&&f.down<=0&&!f.out):null;
      if(!t)t=AR.f.find(f=>f.id!==s.from&&f.down<=0&&!f.out&&Math.abs(wrap(Math.atan2(p.x-f.x,p.z-f.z)-s.h))<.85);
      if(t){s.h+=Math.max(-dt*3.2,Math.min(dt*3.2,wrap(Math.atan2(p.x-t.x,p.z-t.z)-s.h)));s.m.rotation.y=s.h}
    }
    p.x-=Math.sin(s.h)*s.sp*dt;p.z-=Math.cos(s.h)*s.sp*dt;
    const hit=AR.f.find(f=>f.id!==s.from&&f.down<=0&&!f.out&&f.phase<=0&&Math.hypot(f.x-p.x,f.z-p.z)<2.5&&Math.abs(f.y+1-p.y)<2.4);
    const wall=blocks.some(b=>Math.hypot(b[0]-p.x,b[1]-p.z)<b[2])||Math.hypot(p.x,p.z)>61;
    if((hit||wall)&&s.owned){
      if(s.rocket){
        // AoE splash damage for missiles
        for(let j=0;j<AR.f.length;j++){
          const f=AR.f[j];if(f.down>0||f.out||f.id===s.from)continue;
          const dist=Math.hypot(f.x-p.x,f.z-p.z);
          if(dist<7.5){
            const dmg_=Math.round((36*(1-dist/9))*(s.mul||1));
            damage(f,Math.max(12,dmg_),s.from,'rocket');
            if(s.from===me2.id)charge=Math.min(100,charge+14);
          }
        }
      }else if(hit){
        damage(hit,5*(s.mul||1),s.from,'gun');
        if(s.from===me2.id)charge=Math.min(100,charge+2.5);
      }
    }
    if(hit||wall||s.life<=0){s.m.visible=false;AR.shots.splice(i,1)}
  }

  /* Network state broadcast */
  AR.send-=dt;
  if(AR.online&&AR.send<=0){
    AR.send=.066;
    for(let i=0;i<AR.f.length;i++){
      const o=AR.f[i];
      if(o.who!=='remote')send_({t:'a',id:o.id,x:o.x,z:o.z,y:o.y,h:o.h,hp:o.down>0?0:o.hp,sh:o.shield,ov:o.over>0?1:0,score:o.score,pts:Math.round(o.pts),lives:o.lives});
    }
  }

  v=Math.abs(me2.s)*5.2;
  /* End conditions */
  if(AR.mode==='lms'){
    const alive=AR.f.filter(f=>!f.out);
    if(alive.length<=1||AR.t<=0)arenaEnd();
  }else if(AR.t<=0)arenaEnd();
}

function arenaEnd(){
  run=false;AR.fire=false;
  const sortVal=f=>AR.mode==='koth'?f.pts:(AR.mode==='lms'?(f.lives*1000+f.score*10-f.deaths):f.score*100-f.deaths);
  const rank_=AR.f.slice().sort((a,b)=>sortVal(b)-sortVal(a));
  const me2=me_(),p=rank_.indexOf(me2)+1,kills=me2.score;
  const c_=50+kills*35+(p==1?180:p<=3?70:0),xpGain=100+kills*30+(p==1?120:0);
  S.coins+=c_;S.xp+=xpGain;S.stat.races=(S.stat.races||0)+1;if(p==1)S.stat.wins=(S.stat.wins||0)+1;save();
  const metric=f=>AR.mode==='koth'?`${Math.round(f.pts)} pts · ${f.score} KO`:AR.mode==='lms'?`${f.lives} lives · ${f.score} KO`:`${f.score} KO · ${f.dmgDealt} dmg`;
  show(p==1?'ARENA CHAMPION':'ARENA RESULTS · '+ARENA_MODES[AR.mode].name.toUpperCase(),
    rank_.map((f,i)=>row(`${i+1}. ${esc(f.name)}`,metric(f))).join('')+
    `<p class="c">+${c_} coins · +${xpGain} XP · ${me2.score} KOs · ${me2.deaths} deaths</p>`+
    `<div class="row"><button data-z="${AR.online?'room':'solo'}">Play Again</button>${AR.online?'<button data-n="room">Back to Room</button>':''}<button data-a="lobby">Back to Lobby</button></div>`,true);
}

function arenaDraw(){
  const o=me_();if(!o)return;
  const now=performance.now()/1000;
  for(let i=0;i<AR.f.length;i++){
    const f=AR.f[i],vis=f.down<=0&&!f.out;
    f.car.visible=f.tag.visible=vis;
    f.sTag.visible=vis&&f.shield>0;
    if(!vis)continue;
    f.car.position.set(f.x,f.y,f.z);f.car.rotation.set(f.vy*.03,f.h,0);
    for(let wi=0;wi<f.car.wheels.length;wi++)f.car.wheels[wi].rotation.x-=f.s*.03;
    f.tag.position.set(f.x,3.4+f.y,f.z);f.tag.scale.x=Math.max(.02,f.hp/100);f.tag.lookAt(acam.position);
    if(f.shield>0){f.sTag.position.set(f.x,3.72+f.y,f.z);f.sTag.scale.x=Math.max(.02,f.shield/55);f.sTag.lookAt(acam.position)}
    if(f.shield>0||f.over>0){f.aura.visible=true;f.aura.material=f.over>0?overAuraM:shieldAuraM;f.aura.rotation.y=now*2.2}
    else f.aura.visible=false;
    if(f.phase>0)f.car.visible=((now*20|0)%2)===0;
  }
  for(let i=0;i<AR.picks.length;i++){const p=AR.picks[i];p.m.visible=p.wait<=0;if(p.m.visible){p.m.rotation.y+=.045;p.m.position.y=1.25+Math.sin(now*3+i)*.25}}
  for(let i=0;i<AR.mines.length;i++){const mn=AR.mines[i];mn.m.scale.setScalar(.92+Math.sin(now*9+i)*.12)}
  if(AR.mode==='koth'){zoneWall.rotation.y=now*.6;zoneRing.scale.setScalar(.98+Math.sin(now*4)*.02)}

  /* Lock-on ring under locked target */
  const lt=AR.lockId?AR.f.find(f=>f.id===AR.lockId&&f.down<=0&&!f.out):null;
  lockRing.visible=!!lt;
  if(lt){lockRing.position.set(lt.x,.15+lt.y,lt.z);lockRing.rotation.z=now*3}

  acam.aspect=W/H;acam.updateProjectionMatrix();
  acam.position.set(o.x+Math.sin(o.h)*12.2,6.8+o.y*.6,o.z+Math.cos(o.h)*11.2);
  acam.lookAt(o.x-Math.sin(o.h)*7,1+o.y*.4,o.z-Math.cos(o.h)*7);
  R.toneMappingExposure=.85;R.setRenderTarget(null);R.render(pit,acam);

  /* Dirty-checked Arena HUD updates (zero DOM thrashing) */
  const mm=Math.max(0,AR.t/60|0),ss=String(Math.max(0,AR.t%60|0)).padStart(2,'0');
  const hpInt=Math.max(0,Math.round(o.hp)),shInt=Math.max(0,Math.round(o.shield));
  const modeStr=AR.mode==='koth'?`${Math.round(o.pts)} PTS`:AR.mode==='lms'?`${'♥'.repeat(o.lives)}`:`${o.score} KO`;
  const hudKey=`${mm}:${ss}|${modeStr}|${hpInt}|${shInt}|${o.ammo}|${o.rockets}|${o.mines}|${o.over>0?1:0}`;
  if(AR.lastHud.main!==hudKey){
    AR.lastHud.main=hudKey;
    $('ahud').innerHTML=`<b>${mm}:${ss}</b> · ${modeStr}${o.over>0?' · <span style="color:#e040ff">2X</span>':''}<div class="xp"><i style="width:${hpInt}%"></i></div>${shInt?`<div class="xp" style="height:4px;margin-top:2px"><i style="width:${Math.min(100,shInt*1.8)}%;background:#35d6ff"></i></div>`:''}<small>${o.ammo} rounds · ${o.rockets} missiles · ${o.mines} mines</small>`;
  }
  const fStr=cd>.6?String(Math.ceil(cd-.6)):cd>-.8?'FIGHT!':'';
  if(AR.lastHud.f!==fStr){AR.lastHud.f=fStr;$('flash').textContent=fStr}
  const lkStr=lt?`LOCKED: ${lt.name} (${Math.round(lt.hp)} HP)`:'';
  if(AR.lastHud.lk!==lkStr){AR.lastHud.lk=lkStr;const el=$('alock');if(el)el.textContent=lkStr}
  const rc=Math.round(charge),rn=Math.round(nitro),rv=Math.round(v);
  if(AR.lastHud.ch!==rc){AR.lastHud.ch=rc;const k=$('skill');k.style.setProperty('--c',rc+'%');k.classList.toggle('ready',rc>=100);k.textContent=SKILLS[S.car][0]}
  if(AR.lastHud.n!==rn){AR.lastHud.n=rn;$('nitro').style.setProperty('--n',rn+'%')}
  if(AR.lastHud.v!==rv){AR.lastHud.v=rv;const sb=$('spd').querySelector('b');if(sb)sb.textContent=rv}

  /* Compact Live Leaderboard (updates every ~400ms) */
  const lbTick=(now*2.5)|0;
  if(AR.lastHud.lb!==lbTick){
    AR.lastHud.lb=lbTick;
    const sortVal=f=>AR.mode==='koth'?f.pts:(AR.mode==='lms'?(f.lives*1000+f.score*10):f.score);
    const top3=AR.f.slice().sort((a,b)=>sortVal(b)-sortVal(a)).slice(0,3);
    const el=$('aleader');
    if(el)el.innerHTML=top3.map((f,i)=>`<div class="${f.who==='me'?'me':''}">${i===0?'👑':(i+1)+'.'} ${esc(f.name)} <b>${AR.mode==='koth'?Math.round(f.pts):AR.mode==='lms'?f.lives+'♥':f.score}</b></div>`).join('');
  }
  engine();
}

/* ---------- hooks & Arena Mode Selector ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#fire{right:214px;bottom:12px;background:radial-gradient(#ff5a36,#5a1508cc);border-color:#ffb09a;color:#fff}
#rocket{right:214px;bottom:96px;font-size:10px;color:#fff;background:radial-gradient(#ff9a2e,#5a2c08cc);border-color:#ffd08a}
#mineBtn{right:298px;bottom:12px;font-size:10px;color:#fff;background:radial-gradient(#e040ff,#3b0a4acc);border-color:#f2a8ff}
#ahud{position:absolute;left:0;right:0;top:8px;margin:auto;width:240px;text-align:center;text-shadow:0 1px 3px #000;pointer-events:none}
#alock{position:absolute;left:0;right:0;top:64px;text-align:center;font:700 12px 'Chakra Petch',sans-serif;letter-spacing:2px;color:#ff5a5a;text-shadow:0 1px 4px #000;pointer-events:none}
#aleader{position:absolute;left:116px;top:10px;width:138px;font-size:11px;background:#06101cbb;border:1px solid #35d6ff55;border-radius:4px;padding:4px 7px;pointer-events:none;text-shadow:0 1px 2px #000}
#aleader div{display:flex;justify-content:space-between;gap:6px;line-height:1.45}#aleader .me{color:#7dff8a;font-weight:700}
#play #arenaBtn{flex:none;text-align:center;letter-spacing:4px;border-color:#ff5a36;background:#ff5a3630}#play .mapcard{height:56px}#play #start{height:46px}#play #arenaBtn{padding:5px}#lobby #car3{top:44px;font-size:9px}#car3>b{font-size:15px!important}#car3>div:last-child{display:none}
.amodes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.amode{padding:10px;text-align:left;border:1px solid #ffffff30;background:#ffffff0a;border-radius:4px}.amode.sel{border-color:#35d6ff;background:#35d6ff22}.amode b{display:block;font-size:14px;color:#7fe6ff;margin-bottom:4px}.amode small{font-size:11px;opacity:.85;line-height:1.3;display:block}
</style>`);
$('lobby').insertAdjacentHTML('beforebegin','<div id="ahud" style="display:none"></div><div id="alock" style="display:none"></div><div id="aleader" style="display:none"></div><button class="pad" id="fire" style="display:none">FIRE</button><button class="pad" id="rocket" style="display:none">MISSILE</button><button class="pad" id="mineBtn" style="display:none">MINE</button>');
hold('fire',on=>AR.fire=!!on);

function launch(){const o=AR.on&&me_();if(!o||cd>0||o.down>0||o.out||o.rockets<1||o.rocketT>performance.now())return;o.rocketT=performance.now()+850;o.rockets--;shoot(o,true,true);send_({t:'shot',id:o.id,r:1})}
function triggerMine(){const o=AR.on&&me_();if(!o||cd>0||o.down>0||o.out||o.mines<1)return;o.mines--;dropMine(o,true);send_({t:'mine',id:o.id})}
$('rocket').onpointerdown=e=>{e.preventDefault();launch()};
$('mineBtn').onpointerdown=e=>{e.preventDefault();triggerMine()};
addEventListener('keydown',e=>{if(!AR.on)return;if(e.key=='r'||e.key=='R')launch();if(e.key=='q'||e.key=='Q')triggerMine()});

const skillA=useSkill;useSkill=function(){
  if(!AR.on)return skillA();
  const o=me_();if(!o||cd>0||charge<100||o.down>0||o.out)return;
  charge=0;say(SKILLS[S.car][0].toUpperCase()+'!',1200);sfx(220,.6,.25,'sawtooth',0,'fx',1400);
  const k=S.car;
  if(k=='Sunburst'){o.hp=Math.min(100,o.hp+60);o.shield=Math.min(55,o.shield+25)}
  else if(k=='Comet'){o.fast=6;nitro=100}
  else if(k=='Titan'){o.ram=7;o.shield=Math.min(55,o.shield+40)}
  else if(k=='Phantom'){o.phase=5}
  else if(k=='Nova'){
    const nx=o.x-Math.sin(o.h)*24,nz=o.z-Math.cos(o.h)*24,rr=Math.hypot(nx,nz);
    o.x=rr>57?nx*57/rr:nx;o.z=rr>57?nz*57/rr:nz;
    if(typeof explode==='function')explode(o.x,o.z,false);
  }
  else{
    AR.f.forEach(f=>{if(f!==o&&Math.hypot(f.x-o.x,f.z-o.z)<20){damage(f,40,o.id,'skill');if(f.who!=='remote')f.emp=2.2}});
  }
};

PANELS.arena=(online)=>show('COMBAT ARENA',
  '<p>Choose your battle mode. Collect <b>Repair</b> (green), <b>Ammo</b> (gold), <b>Shield</b> (cyan), and <b>Overcharge</b> (magenta) orbs, hit <b>Turbo Pads</b> &amp; <b>Jump Ramps</b>, and drop <b>EMP Mines</b>!</p>'+
  '<div class="amodes">'+Object.entries(ARENA_MODES).map(([k,m])=>`<button class="amode ${AR.mode===k?'sel':''}" data-z="mode:${k}:${online?1:0}"><b>${m.name}</b><small>${m.desc}</small></button>`).join('')+'</div>'+
  `<div class="row"><button data-z="${online?'roomGo':'soloGo'}">Launch ${ARENA_MODES[AR.mode].name}</button></div>`);

const updA=update;update=function(dt){if(AR.on)return arenaStep(dt);const before=cd;updA(dt);if(run&&before<=0)longTrack()};
const drawA=draw;draw=function(){if(AR.on)return arenaDraw();tunnel.forEach((G,i)=>{const at=d%7000,z=5600+i*25-at;G.visible=!!MAPS[map].zones&&!inLobby()&&z>-10&&z<260;if(G.visible)place(G,0,z)});drawA()};
const startA=start;start=function(){if(AR.on&&!AR.online)return arenaStart(false,AR.mode);arenaStop();const m=MAPS[map];checkpoint=0;if(m.zones){m.zone=0;Object.assign(m,themes[m.zones[0]])}startA()};
const lobbyA=lobby;lobby=function(){arenaStop();lobbyA();$('start').insertAdjacentHTML('beforebegin','<button id="arenaBtn" data-z="solo">ARENA FIGHT</button>')};

$('stage').addEventListener('click',e=>{
  const z=e.target.closest('[data-z]')?.dataset.z;if(!z)return;
  if(z.startsWith('mode:')){const[,mk,onl]=z.split(':');AR.mode=mk;PANELS.arena(onl==='1');return}
  if(z==='solo'){PANELS.arena(false);return}
  if(z==='soloGo'){if(typeof leaveRoom=='function'&&inRoom())leaveRoom();arenaStart(false,AR.mode);return}
  if(z==='room'){PANELS.arena(true);return}
  if(z==='roomGo'&&NET.host&&Object.keys(NET.players).length>1){NET.racing=true;NET.done=true;send({t:'arena',mode:AR.mode});arenaStart(true,AR.mode)}
});

/* rooms: relay arena messages through the host */
if(typeof NET!=='undefined'){
  const take=m=>{
    if(m.t==='arena'){NET.racing=true;NET.done=true;return arenaStart(true,m.mode||'dm')}
    if(!AR.on)return;
    if(m.t==='az'){setKothSpot(num(m.idx,0,10)|0);return}
    const f=AR.f.find(f=>f.id===(m.t=='hit'||m.t=='ko'?m.to:m.id));if(!f)return;
    if(m.t=='a'&&f.who=='remote'){f.net={x:num(m.x,-60,60),z:num(m.z,-60,60),y:num(m.y,0,20),h:num(m.h,-1e4,1e4),hp:num(m.hp,0,100),sh:num(m.sh,0,100),ov:m.ov?1:0};f.score=Math.max(f.score,num(m.score,0,999)|0);if(Number.isFinite(+m.pts))f.pts=Math.max(f.pts,+m.pts);if(Number.isFinite(+m.lives))f.lives=num(m.lives,0,5)|0}
    if(m.t=='shot'&&f.who=='remote')shoot(f,!!m.r,false);
    if(m.t=='mine'&&f.who=='remote')dropMine(f,false);
    if(m.t=='hit'&&f.who!=='remote')damage(f,num(m.n,0,50),m.by,m.w);
    if(m.t=='ko')ko(m.to,m.by,m.w);
  };
  const hostA=onHost;onHost=function(c,m){if(m&&['a','shot','mine','hit','ko','az'].includes(m.t)&&NET.conns.includes(c)){send(m,c);return take(m)}hostA(c,m)};
  const guestA=onGuest;onGuest=function(m){if(m&&['arena','a','shot','mine','hit','ko','az'].includes(m.t))return take(m);guestA(m)};
  const panelA=panel;panel=function(){panelA();if(inRoom()&&NET.host&&Object.keys(NET.players).length>1)$('panel').querySelector('[data-n=go]')?.insertAdjacentHTML('afterend','<button data-z="room">Start arena</button>')}
}
lobby();
