/* More cars, arena mystery boxes and skills, double-tap nitro, timed perks, car radio. */
/* ---------- six extra cars beside the F1 cars ---------- */
const EXTRA={Raptor:['Sunburst',[3200,'coins','#7a1fd1',9,8,6,6,4],'Overdrive'],Bulldog:['Viper',[2000,'coins','#d0451b',6,8,4,5,7],'Ram'],Mammoth:['Titan',[2800,'coins','#6b7f2a',5,4,4,5,10],'Ram'],
 Wraith:['Phantom',[45,'gems','#3a3f4b',9,9,7,6,4],'Phase'],Pulsar:['Nova',[60,'gems','#14c9b0',9,8,9,9,5],'Blink'],Rhino:['Titan',[4200,'coins','#8a8d93',4,4,3,4,10],'Shockwave']};
for(const[k,[,a,sk]]of Object.entries(EXTRA)){RIDES[k]=a;SHOPCARS[k]=[a[0],a[2],226+a[3]*7,1.15+a[5]*.11];SKILLS[k]=[sk,SKILLS[Object.keys(SKILLS).find(n=>SKILLS[n][0]==sk)][1]]}
const f1Body=body;body=function(G,k){const e=EXTRA[k];if(!e){if(G.ride!==k){G.ride=null;f1Body(G,k)}return}if(G.ride===k)return;G.ride=null;shapes(G,e[0]);G.ride=k;
  if(k=='Rhino'){[-1,1].forEach(s=>mesh(Box(.16,.9,3.6),carbonM,s*1.02,1.05,0,G));mesh(Box(2.3,.7,.18),railM,0,.8,-2.55,G)}};
/* ---------- skills: arena has its own set; race perks run on a timer ---------- */
const ARENA_SKILL={Sunburst:'Field Medic',Comet:'Slipstream',Viper:'Nova Blast',Titan:'Fortress',Phantom:'Cloak',Nova:'Warp',Raptor:'Rocket Volley',Bulldog:'Ground Slam',Mammoth:'Minefield',Wraith:'Life Drain',Pulsar:'EMP',Rhino:'Bulwark'};
const PERK={Sunburst:['Self repair',12],Comet:['Nitro refill',14],Viper:['Speed surge',15],Titan:['Guard',18],Phantom:['Guard',20],Nova:['Nitro refill',12],Raptor:['Speed surge',13],Bulldog:['Speed surge',16],Mammoth:['Self repair',14],Wraith:['Guard',16],Pulsar:['Nitro refill',11],Rhino:['Self repair',10]};
let perkT=0,surge=0,armed=false,tapAt=0,carry=0;
/* ---------- double tap nitro: two taps, then it runs by itself ---------- */
function tapNitro(){const n=performance.now();if(armed){if(n-tapAt<500){armed=false}}else if(n-tapAt<500&&nitro>5){armed=true;sfx(300,.5,.2,'sawtooth',0,'fx',1500)}else if(run)say('Tap again for nitro',600);tapAt=n}
$('nitro').onpointerdown=e=>{e.preventDefault();tapNitro()};$('nitro').onpointerup=$('nitro').onpointerleave=$('nitro').onpointercancel=null;
addEventListener('keydown',e=>{if(!e.repeat&&(e.key=='Shift'||e.code=='KeyN'))tapNitro()});c.addEventListener('mousedown',e=>{if(e.button==2&&!AR.on)tapNitro()});
let padA=false;setInterval(()=>{const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(g=>g&&g.connected),a=!!g&&g.buttons[0].pressed;if(a&&!padA&&run&&!paused)tapNitro();padA=a},40);
const updQ=update;update=function(dt){if(nitro<=1)armed=false;boost=armed;if(cd>0||AR.on)return updQ(dt);
  const p=PERK[S.car];perkT+=dt;surge-=dt;
  if(perkT>=p[1]){perkT=0;say(p[0].toUpperCase(),800);sfx(700,.3,.15,'triangle',0,'fx',1400);if(p[0]=='Self repair')dmg=Math.max(0,dmg-30);if(p[0]=='Nitro refill')nitro=Math.min(100,nitro+40);if(p[0]=='Speed surge')surge=4;if(p[0]=='Guard')safe=Math.max(safe,3)}
  const C=CARS[0],top=C[2];if(surge>0)C[2]=top+35;updQ(dt);C[2]=top;
  rivals.forEach((r,i)=>{if(r.id||r.T)return;r.pt=(r.pt??8+i*3)-dt;if(r.pt>0)return;r.pt=14+Math.random()*8;const k=i%3;if(k==0)r.v+=14;if(k==1)r.hp=0;if(k==2){r.cool=4}if(Math.abs(r.d-d)<60)for(let j=0;j<20;j++)glow.emit(r.lane*6+rnd(2),.8,d-r.d+rnd(2),rnd(3),2+Math.random()*3,rnd(3),.6,.45,['#ff7a1a','#7dff8a','#63e6ff'][k],3)})};
/* ---------- arena mystery boxes ---------- */
const ITEMS={mine:['LANDMINE',2],mega:['MEGA MISSILE',1],shield:['SHIELD',1],mech:['TRANSFORM',2]};
const qTex=tex(64,64,q=>{q.fillStyle='#5b2cff';q.fillRect(0,0,64,64);q.strokeStyle='#6ff3ff';q.lineWidth=6;q.strokeRect(3,3,58,58);q.fillStyle='#fff';q.font='700 44px sans-serif';q.textAlign='center';q.fillText('?',32,48)},true);
const qMat=new THREE.MeshBasicMaterial({map:qTex});
const crates=[[10,0],[-10,0],[0,44],[0,-44],[34,-20],[-34,20]].map(a=>({x:a[0],z:a[1],wait:0,m:put_(Box(2.2,2.2,2.2),qMat,a[0],1.6,a[1])}));
function rig(f){if(f.rig)return f.rig;const g=new THREE.Group();f.car.add(g);mesh(Box(1.7,1.6,1),f.car.paint,0,3.2,0,g);mesh(Box(.7,.6,.7),carbonM,0,4.35,0,g);mesh(Box(.5,.12,.05),neonM,0,4.4,-.37,g);
  g.legs=[-.55,.55].map(X=>{const l=new THREE.Group();l.position.set(X,2.4,0);g.add(l);mesh(Box(.5,2.2,.55),carbonM,0,-1.1,0,l);mesh(Box(.65,.3,1),f.car.paint,0,-2.25,-.15,l);return l});
  g.arms=[-1.15,1.15].map(X=>{const l=new THREE.Group();l.position.set(X,3.8,0);g.add(l);mesh(Box(.45,1.9,.45),f.car.paint,0,-.8,0,l);mesh(Box(.6,.5,.6),carbonM,0,-1.9,0,l);return l});return f.rig=g}
const net_=m=>{if(AR.online)send(m)};
function effect(f,k,arg,owned){if(k=='mine')dropMine(f,owned);if(k=='shield')f.shield=100;if(k=='mech'){f.mech=12;f.grab=0;explode(f.x,f.z,false)}
  if(k=='mega'){shoot(f,true,owned);const s=AR.shots[AR.shots.length-1];s.mega=true;s.sp=40;s.life=6;s.m.scale.set(2.6,2.6,2)}if(k=='fly'){f.fly=1.2;f.car.fighter=true}if(k=='cloak'){f.cloak=6;f.phase=5}}
const act=(f,k,arg)=>{effect(f,k,arg,true);net_({t:'item',k,id:f.id,arg:arg||0})};
function throwCar(o){const t=AR.f.filter(f=>f!==o&&f.down<=0&&Math.hypot(f.x-o.x,f.z-o.z)<9)[0];if(!t)return false;o.grab=.8;act(t,'fly');if(t.who!='remote'){t.x=o.x-Math.sin(o.h)*20;t.z=o.z-Math.cos(o.h)*20}damage(t,75,o.id);boom(1500,60,.9,.6);if(o.who=='me')say('THROWN!');return true}
function useItem(o){if(!o||o.down>0||cd>0)return;if(o.mech>0){if(o.grab<=0&&!throwCar(o)&&o.who=='me')say('Get closer to grab',700);return}
  if(!o.item)return;const k=o.item;act(o,k);if(--o.uses<=0)o.item=null}
function arenaSkill(o){const k=S.car&&o.ride,near=r=>AR.f.filter(f=>f!==o&&f.down<=0&&Math.hypot(f.x-o.x,f.z-o.z)<r);if(o.who=='me')say(ARENA_SKILL[k].toUpperCase()+'!');sfx(220,.6,.2,'sawtooth',0,'fx',1400);
  if(k=='Sunburst')o.hp=Math.min(100,o.hp+50);if(k=='Comet')o.fast=6;if(k=='Viper'){explode(o.x,o.z,true);near(18).forEach(f=>damage(f,35,o.id))}
  if(k=='Titan')act(o,'shield',6);if(k=='Phantom')act(o,'cloak');if(k=='Nova'){o.x-=Math.sin(o.h)*22;o.z-=Math.cos(o.h)*22}
  if(k=='Raptor'){const h=o.h;[-.25,0,.25].forEach(a=>{o.h=h+a;shoot(o,true,true);net_({t:'shot',id:o.id,r:1})});o.h=h}
  if(k=='Bulldog')near(14).forEach(f=>{act(f,'fly');damage(f,30,o.id)});if(k=='Mammoth')[0,2.1,4.2].forEach(a=>{const h=o.h;o.h=h+a;act(o,'mine');o.h=h});
  if(k=='Wraith')near(25).slice(0,1).forEach(f=>{damage(f,25,o.id);o.hp=Math.min(100,o.hp+25)});if(k=='Pulsar')near(22).forEach(f=>{f.emp=2.5;f.gun=f.rk=3});if(k=='Rhino'){act(o,'shield',5);o.fast=5}}
const skillQ=useSkill;useSkill=function(){if(!AR.on)return skillQ();const o=me_();if(cd>0||charge<100||o.down>0)return;charge=0;arenaSkill(o)};
const stepQ=arenaStep;arenaStep=function(dt){const was=AR.shots.slice(),g=gas;gas=true;
  stepQ(dt);gas=g;if(cd>0)return;
  was.forEach(s=>{if(s.mega&&!AR.shots.includes(s)){const p=s.m.position;explode(p.x,p.z,true);AR.f.forEach(f=>{if(s.owned&&f.id!==s.from&&Math.hypot(f.x-p.x,f.z-p.z)<9)damage(f,70,s.from)})}});
  AR.f.forEach(o=>{o.mech-=dt;o.grab-=dt;o.fly-=dt;o.cloak-=dt;if(o.down>0){o.mech=0;return}if(o.who=='remote')return;
    crates.forEach((b,i)=>{if(b.wait<=0&&!o.item&&!(o.mech>0)&&Math.hypot(b.x-o.x,b.z-o.z)<3){b.wait=14;const keys_=Object.keys(ITEMS);o.item=keys_[Math.random()*keys_.length|0];o.uses=ITEMS[o.item][1];if(o.item=='mech')o.uses=1;net_({t:'item',k:'box',id:o.id,arg:i});if(o.who=='me'){say('GOT '+ITEMS[o.item][0]);sfx(880,.4,.2,'square',0,'fx',1760)}}});
    if(o.who!='bot')return;const foe=AR.f.filter(f=>f!==o&&f.down<=0).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0];if(!foe)return;const r=Math.hypot(foe.x-o.x,foe.z-o.z);
    o.think=(o.think??2)-dt;o.perk=(o.perk??10)-dt;o.sk=(o.sk??18+Math.random()*10)-dt;
    if(o.think<=0){o.think=1.5;if(o.mech>0){if(r<9)useItem(o)}else if(o.item&&(o.item!='mega'||r<40)&&(o.item!='mine'||r<14))useItem(o)}
    if(o.sk<=0){o.sk=28;arenaSkill(o)}if(o.perk<=0){o.perk=PERK[o.ride][1];o.hp=Math.min(100,o.hp+12)}});
  const o=me_();if(o.down<=0){o.perk=(o.perk??0)+dt;if(o.perk>=PERK[o.ride][1]){o.perk=0;o.hp=Math.min(100,o.hp+12);o.ammo=Math.min(150,o.ammo+40);say('PERK: +health, +ammo',800)}}
  crates.forEach(b=>b.wait-=dt);};
const adrawQ=arenaDraw;arenaDraw=function(){const t=performance.now()/1000;crates.forEach(b=>{b.m.visible=b.wait<=0;b.m.rotation.y=t*1.5;b.m.position.y=1.8+Math.sin(t*3+b.x)*.3});
  AR.f.forEach(f=>{const on=f.mech>0;if(on||f.rig){const g=rig(f);f.car.children.forEach(ch=>{if(ch!==f.aura)ch.visible=on?ch===g:ch!==g});g.visible=on;if(on){const w=Math.sin(t*10)*Math.min(1,Math.abs(f.s)/8+.2)*.55;g.legs[0].rotation.x=w;g.legs[1].rotation.x=-w;g.arms.forEach((a,i)=>a.rotation.x=f.grab>0?3*(f.grab/.8):(i?w:-w))}}
  });
  adrawQ();const o=me_();const it=$('item');it.textContent=o.mech>0?'GRAB & THROW':o.item?`${ITEMS[o.item][0]} ×${o.uses}`:'ITEM';it.classList.toggle('ready',!!o.item||o.mech>0);$('skill').textContent=ARENA_SKILL[o.ride]};
const renderQ=R.render.bind(R);R.render=(s,cam_)=>{if(s===pit)AR.f.forEach(f=>{f.car.position.y=(f.y||0)+(f.fly>0?Math.sin(Math.min(1,f.fly/1.2)*Math.PI)*9:0);if(f.fly>0)f.car.rotation.z=f.fly*9;else f.car.rotation.z=0;if(f.cloak>0){const own=f.who=='me';f.car.visible=own?(performance.now()/90|0)%2>0:false;f.tag.visible=own}});renderQ(s,cam_)};
const astartQ=arenaStart;arenaStart=function(...a){astartQ(...a);armed=false;crates.forEach(b=>b.wait=0);$('gas').style.display='none';$('item').style.display=''};
const astopQ=arenaStop;arenaStop=function(){astopQ();$('item').style.display='none'};
/* ---------- car radio: four original tracks ---------- */
const SONGS=[['Neon Drive',118,[110,87,131,98],'sawtooth','square'],['Midnight Coast',92,[98,117,87,131],'triangle','sine'],['Turbo Rush',150,[82,82,98,110],'square','sawtooth'],['Sunset Cruise',104,[131,110,87,98],'sine','triangle']];
S.song=(S.song||0)%4;S.radio??=true;let beat_=0,next_=0,mine_=false;
const toneQ=tone;tone=function(...a){if(a[5]==='music'&&!mine_&&run)return;toneQ(...a)};
setInterval(()=>{if(!ac||ac.state!=='running'||!run||paused||!S.radio||performance.now()<next_)return;const s=SONGS[S.song];next_=Math.max(next_+15000/s[1],performance.now());const k=beat_%16,root=s[2][(beat_>>4)%4];mine_=true;
  if(k%4==0)toneQ(120,.2,.4,'sine',0,'music',40);if(k%8==4)toneQ(220,.1,.16,'square',0,'music',90);if([0,3,6,8,11,14].includes(k))toneQ(root,.18,.18,s[3],0,'music');toneQ(root*[2,2.4,3,4,3,2.4][beat_%6]*(S.song==2?2:1),.12,.045,s[4],0,'music');if(k==0)[2,2.4,3].forEach(m=>toneQ(root*m,1.6,.05,'triangle',0,'music'));mine_=false;beat_++},30);
document.head.insertAdjacentHTML('beforeend',`<style>#item{right:310px;bottom:96px;font-size:10px;color:#fff;border-color:#c02cff;line-height:1.1}#item.ready{background:radial-gradient(#c02cff,#3a0a5acc)}
#radio{position:absolute;left:12px;top:142px;display:flex;align-items:center;gap:4px;background:#0a1026cc;border:1px solid #35d6ff55;border-radius:20px;padding:3px 8px;font-size:11px}#radio button{padding:6px 9px;background:none;border:0;font-size:13px}#radio span{min-width:86px;text-align:center}</style>`);
$('lobby').insertAdjacentHTML('beforebegin','<div id="radio" style="display:none"><button data-r="-1" aria-label="Previous song">⏮</button><button data-r="0" aria-label="Stop or resume song">⏯</button><span></span><button data-r="1" aria-label="Next song">⏭</button></div><button class="pad" id="item" style="display:none">ITEM</button>');
$('item').onpointerdown=e=>{e.preventDefault();if(AR.on)useItem(me_())};addEventListener('keydown',e=>{if(e.code=='KeyQ'&&AR.on)useItem(me_())});
const radioText=()=>$('radio').querySelector('span').textContent=S.radio?SONGS[S.song][0]:'Music stopped';
$('radio').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const k=+b.dataset.r;if(k){S.song=(S.song+k+4)%4;S.radio=true;beat_=0}else S.radio=!S.radio;save();radioText();audio()};radioText();
const hudQ=hud;hud=function(on){hudQ(on);$('radio').style.display=on?'':'none';if(!on)$('item').style.display='none'};
const startQ=start;start=function(){armed=false;perkT=0;surge=0;startQ()};
const lobbyQ=lobby;lobby=function(){armed=false;lobbyQ();$('car3').querySelector('b').insertAdjacentHTML('afterend',`<div style="color:#c9b6ff">Perk: ${PERK[S.car][0]} · Arena: ${ARENA_SKILL[S.car]}</div>`)};
if(typeof NET!=='undefined'){const take=m=>{if(!AR.on)return;if(m.k=='box'){const b=crates[m.arg|0];if(b)b.wait=14;return}const f=AR.f.find(f=>f.id===m.id);if(f&&['mine','shield','mech','mega','fly','cloak'].includes(m.k))effect(f,m.k,num(m.arg,0,10),false)};
  const h=onHost;onHost=function(c_,m){if(m&&m.t=='item'&&NET.conns.includes(c_)){send(m,c_);return take(m)}h(c_,m)};const g=onGuest;onGuest=function(m){if(m&&m.t=='item')return take(m);g(m)}}
lobby();
