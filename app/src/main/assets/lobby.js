// Generate fallback preview references for additional playable tracks.
while(MAP_PICS.length<MAPS.length)MAP_PICS.push(MAP_PICS[MAP_PICS.length%6]);
/* New lobby layout, map pictures, profile card, lobby music and rival crashes. */
const ICON={shop:'M3 13l2-5h14l2 5v5h-3v-2H6v2H3zM7 13h2m6 0h2',inv:'M12 3a9 9 0 100 18c2 0 1-3 3-3h3a3 3 0 003-3c0-7-4-12-9-12zM8 9h.1M12 7h.1M16 9h.1',quest:'M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 4 3 4m10-4h3c0 3-1 4-3 4M12 14v4m-4 3h8',multi:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c4 5 4 13 0 18-4-5-4-13 0-18',friends:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-7 12-7 12 0M17 11a2.5 2.5 0 100-5M17 14c3 0 4 2 4 6',set:'M4 7h10m4 0h2M4 17h2m4 0h10M16 5v4M8 15v4'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
$('nav').querySelectorAll('button').forEach(b=>b.innerHTML=svg(b.dataset.a)+`<span>${b.textContent}</span>`);
document.head.insertAdjacentHTML('beforeend',`<style>
#lobby{background:linear-gradient(90deg,#04060bcc,#0000 22%,#0000 62%,#04060bd9)}
#lobby .box{background:none;border:0;box-shadow:none;backdrop-filter:none;padding:0}
#lobby #prof{left:12px;top:8px;display:flex;gap:10px;align-items:center;padding:5px 26px 5px 6px;background:linear-gradient(100deg,#171d2bf2,#171d2b99);border:0;clip-path:polygon(0 0,100% 0,calc(100% - 16px) 100%,0 100%)}
#lobby #nav{left:12px;top:62px;bottom:8px;max-width:none;display:flex;flex-direction:column;gap:4px;align-items:stretch}
#lobby #nav button{flex:1;display:flex;flex-direction:row;align-items:center;gap:8px;min-width:118px;max-height:46px;padding:0 12px;font-size:11px;letter-spacing:1.5px;border:0;border-left:3px solid #35d6ff;background:linear-gradient(90deg,#1a2233ee,#1a223300)}
#nav svg{width:19px;height:19px;fill:none;stroke:#35d6ff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#lobby #play{left:auto;right:12px;top:auto;bottom:8px;width:236px;overflow:visible;gap:5px}
#play .mapcard{position:relative;padding:0;height:92px;border:1px solid #35d6ff;overflow:hidden;background-size:cover;background-position:center}
.mapcard span{position:absolute;left:0;right:0;bottom:0;padding:14px 8px 5px;text-align:left;background:linear-gradient(#0000,#05070cf0);font-size:14px}.mapcard small{display:block;color:#35d6ff;font-size:10px;letter-spacing:2px}
#play .row{flex-wrap:nowrap}#play .row button{flex:1;text-align:center;padding:6px}
#play #start{order:9;height:54px;font-size:27px;letter-spacing:10px;font-style:italic;background:linear-gradient(100deg,#6ff3ff,#2f7bff);clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%);animation:go 1.6s ease-in-out infinite}@keyframes go{50%{filter:brightness(1.2)}}
#lobby #wallet{right:12px;top:8px}#lobby #wallet span{clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%);padding:7px 18px;border:0;background:#171d2bf2}
#lobby #car3{left:auto;right:12px;top:48px;bottom:auto;width:200px}#car3>b{font-size:20px!important;font-style:italic}#car3 .st{margin-top:0}
#set{left:140px!important;right:262px;bottom:12px!important}
.maps{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#panel .maps button{height:104px;padding:0;position:relative;background-size:cover;border:2px solid #ffffff30}#panel .maps .sel{border-color:#35d6ff}#panel .maps .lock{filter:grayscale(1) brightness(.55)}
.hero{display:flex;gap:14px;align-items:center;padding:12px;border-radius:6px;background:linear-gradient(115deg,#2a1c52,#12324a 60%,#3a2a12)}.hero #av{font-size:34px}.hero input{font-size:22px;background:none;color:#fff;border:0;border-bottom:1px solid #fff5;padding:0}.hero img{width:170px;border-radius:4px}
.xp{height:8px;background:#ffffff22;border-radius:4px;overflow:hidden;margin-top:5px}.xp i{display:block;height:100%;background:linear-gradient(90deg,#27e8ff,#c58aff)}
</style>`);
const lobbyL=lobby;lobby=function(){lobbyL();const m=MAPS[map];
  $('play').innerHTML=`<button class="mapcard" data-a="maps" style="background-image:url(${MAP_PICS[map]})"><span><small>CHANGE TRACK</small>${m.n}, ${m.len/1000} km</span></button>
  <div class="row">${btn('mode:0','Offline')}${btn('mode:1','Friend')}${btn('diff',DIFF[diff][0])}</div>${friend?`<input id="code" placeholder="Friend’s code (or blank)" value="${esc(code)}">`:''}<button id="start" data-a="go">RACE</button>`;
  $('play').querySelectorAll('[data-a^=mode]')[+friend].className='sel'};
PANELS.maps=()=>show('CHOOSE TRACK','<div class="maps">'+MAPS.map((m,i)=>`<button class="mapcard ${i==map?'sel':''} ${open_(i)?'':'lock'}" data-a="map:${i}" style="background-image:url(${MAP_PICS[i]})"><span><small>${open_(i)?m.len/1000+' KM':m.need.toUpperCase()}</small>${m.n}</span></button>`).join('')+'</div>');
document.head.insertAdjacentHTML('beforeend',`<style>
.pr-hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;padding:16px;border-radius:14px;background:linear-gradient(120deg,#0f2442,#1f1340 55%,#2e1b0f);border:1px solid #35d6ff66;box-shadow:0 12px 30px #00000066,inset 0 1px 0 #ffffff22;margin-bottom:10px}
.pr-hero::after{content:'';position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,#35d6ff33,transparent 70%);pointer-events:none}
@media(max-width:560px){.pr-hero{flex-direction:column;text-align:center}.pr-hero img{width:150px!important}}
.pr-meta{flex:1;min-width:0;z-index:1}
.pr-meta input{width:100%;max-width:240px;font-size:24px;font-weight:900;font-style:italic;letter-spacing:.6px;background:none;color:#fff;border:0;border-bottom:2px solid #35d6ff88;padding:2px 0;margin-bottom:4px}
.pr-badges{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:4px 0 6px}
@media(max-width:560px){.pr-badges{justify-content:center}}
.pr-tag{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.8px;background:#0a1628cc;border:1px solid #35d6ff66;color:#8be9ff;text-transform:uppercase}
.pr-tag.gold{border-color:#ffd23f88;color:#ffe27a;background:#292008cc}
.pr-xp{height:9px;background:#ffffff1c;border-radius:999px;overflow:hidden;margin:6px 0 3px;box-shadow:inset 0 1px 3px #000}
.pr-xp i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#35d6ff,#8b5cf6,#ec4899);box-shadow:0 0 10px #35d6ff88}
.pr-carwrap{display:flex;flex-direction:column;align-items:center;gap:4px;z-index:1}
.pr-carwrap img{width:176px;border-radius:10px;border:1px solid #35d6ff55;box-shadow:0 8px 20px #00000066;background:#09101dcc}
.pr-carwrap small{font-size:10px;letter-spacing:1.3px;text-transform:uppercase;color:#9edfff;font-weight:700}
.pr-stats{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin:10px 0}
@media(max-width:600px){.pr-stats{grid-template-columns:repeat(2,1fr)}}
.pr-stat{padding:9px 8px;border-radius:10px;background:linear-gradient(150deg,#0f1a2ee6,#0a101ee6);border:1px solid #ffffff1a;text-align:center}
.pr-stat b{display:block;font-size:18px;font-weight:900;color:#fff;font-style:italic}
.pr-stat span{font-size:9px;letter-spacing:1.1px;text-transform:uppercase;color:#8aa6c9;font-weight:700}
.pr-swatches{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.pr-sw{width:30px;height:26px;border-radius:8px;border:2px solid #ffffff33!important;padding:0!important}
.pr-sw.sel{border-color:#fff!important;box-shadow:0 0 12px #ffffffaa;transform:scale(1.1)}
.pr-bar{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 4px}
.pr-bar button{flex:1;min-width:90px;padding:8px 10px!important;border-radius:9px!important;font-size:11px!important;font-weight:800!important;letter-spacing:1px!important;text-transform:uppercase}
.pr-sec{font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:#7de6ff;font-weight:800;margin:10px 0 6px}
</style>`);
PANELS.prof=()=>{const st=S.stat,races=st.races||0,wins=st.wins||0,wr=races?Math.round(100*wins/races):0,best=MAPS.map((m,i)=>[m,i]).filter(a=>S.best[a[0].id]);
  const tagTxt=S.tag||'';
  const stats=[['Races',races],['Wins',wins],['Win Rate',wr+'%'],['Podiums',S.podium||0],['Km Driven',Math.round(st.km||0)],['Coins',st.coins||0],['Cars',S.cars.length+'/'+Object.keys(RIDES).length],['Skins',S.paints.length],['Friends',(S.friends||[]).length],['Tracks Won',best.length+'/'+MAPS.length]];
  show('DRIVER PROFILE',
    `<div class="pr-hero">${av(76)}<div class="pr-meta"><input id="nm" maxlength="14" value="${esc(S.name)}" aria-label="Driver name">`+
    `<div class="pr-badges"><span class="pr-tag gold">${rank()} · LV ${level()}</span>${tagTxt?`<span class="pr-tag">${esc(tagTxt)}</span><button class="cr-mini" data-f="copytag">Copy Tag</button>`:''}</div>`+
    `<div class="pr-xp"><i style="width:${S.xp%500/5}%"></i></div><small style="color:#b8d4f4">${S.xp%500}/500 XP · ${500-S.xp%500} XP to Level ${level()+1}</small></div>`+
    `<div class="pr-carwrap"><img alt="${esc(S.car)}" src="${picture(S.car,S.paint)}"><small>${esc(S.car)} · ${esc(S.paint)}</small></div></div>`+
    `<div class="pr-stats">${stats.map(a=>`<div class="pr-stat"><b>${a[1]}</b><span>${a[0]}</span></div>`).join('')}</div>`+
    row('Profile Badge Colour',`<div class="pr-swatches">${['#35d6ff','#63e6ff','#ff4f7b','#7dff8a','#ffd23f','#a855f7'].map(c_=>`<button class="pr-sw ${S.accent===c_?'sel':''}" data-x="accent:${c_}" style="background:${c_}" aria-label="Badge colour"></button>`).join('')}</div>`)+
    `<div class="pr-bar"><button data-a="shop">Garage</button><button data-a="inv">Skins</button><button data-a="friends">Friends</button><button data-a="multi">Multiplayer</button></div>`+
    `<div class="pr-sec">Personal Track Records (${best.length}/${MAPS.length})</div>`+
    `<div class="maps">${best.map(([m,i])=>`<div class="mapcard" style="position:relative;height:78px;border-radius:10px;background:url(${MAP_PICS[i]}) center/cover"><span><small>BEST ${S.best[m.id].toFixed(2)} S</small>${esc(m.n)}</span></div>`).join('')||'<p style="color:#9bb5d4;font-size:12px">Finish any race to record your first personal best time.</p>'}</div>`
  )};
/* ---------- rivals crash into traffic and each other ---------- */
function crashRival(r,z,power){r.v*=.6;r.cool=1.4;r.spin=1;r.hp=(r.hp||0)+power;const near=z>-6&&z<120;
  if(near)for(let i=0;i<22;i++)glow.emit(r.lane*6+rnd(1.5),.7,-z,rnd(9),Math.random()*5,rnd(9),.5,.35,'#ff9a2e',12);
  if(near&&z<50)boom(1400,120,.4,.3*(1-Math.max(0,z)/60));
  if(r.hp>=100){r.hp=0;r.d=Math.max(0,r.d-1);r.v=8;if(near)for(let i=0;i<40;i++)smoke.emit(r.lane*6+rnd(2),.8,-z,rnd(4),Math.random()*4,rnd(4),1.2,1.6,'#2a2a2a')}}
const updL=update;update=function(dt){updL(dt);if(!run||cd>0)return;
  const bots=rivals.filter(r=>!r.id&&!r.T);
  bots.forEach((r,i)=>{r.cool=(r.cool||0)-dt;r.spin=Math.max(0,(r.spin||0)-dt);const z=r.d-d;
    cars.forEach(o=>{if(r.cool<=0&&Math.abs(o.z-z)<4.2&&Math.abs(o.lane-r.lane)<.34){crashRival(r,z,35);o.lane=Math.max(-.62,Math.min(.62,o.lane+(o.lane>r.lane?.62:-.62)));r.to=r.lane>0?0:.62}});
    bots.slice(i+1).forEach(s=>{if(r.cool<=0&&(s.cool||0)<=0&&Math.abs(r.d-s.d)<3.8&&Math.abs(r.lane-s.lane)<.34){const side=r.lane>=s.lane?1:-1;crashRival(r,z,18);crashRival(s,s.d-d,18);r.to=Math.max(-.62,Math.min(.62,r.lane+side*.62));s.to=Math.max(-.62,Math.min(.62,s.lane-side*.62))}})})};
const drawL=draw;draw=function(){ai.forEach((m,i)=>{const r=rivals[i],k=r&&r.spin||0;m.rotation.z=Math.sin(k*22)*k*.22;m.rotation.x=Math.sin(k*17)*k*.08});drawL()};
/* ---------- lobby music: drums, bass and arpeggio ---------- */
const toneL=tone;let ours=false,step_=0;tone=function(...a){if(a[5]==='music'&&!ours&&inLobby())return;toneL(...a)};
function hat(vol){const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=AU.noise;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(f).connect(g).connect(AU.buses.music);s.start(t,Math.random());s.stop(t+.06)}
setInterval(()=>{if(document.hidden||!ac||ac.state!=='running'||!inLobby()||S.audio.mute||!S.audio.music)return;const k=step_%16,ch=[[110,220,262,330],[87,175,220,262],[131,262,330,392],[98,196,247,294]][(step_>>4)%4];ours=true;
  if(k%4==0)tone(130,.2,.45,'sine',0,'music',42);if(k==4||k==12)hat(.35);if(k%2==0)hat(.1);
  if([0,3,6,10,14].includes(k))tone(ch[0],.22,.2,'sawtooth',0,'music');tone(ch[1+k%3]*(k%8>3?2:1),.14,.05,'square',0,'music');
  if(k==0)ch.slice(1).forEach(f=>tone(f,1.9,.07,'triangle',0,'music'));ours=false;step_++},125);
audio();lobby();
