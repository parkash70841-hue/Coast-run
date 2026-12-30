/* HD textures, resilient soundtrack + synth fallback, match cinematics, fixed daily rewards, achievements, and AAA UI + loading screen. */
/* ---------- HD textures with normal maps ---------- */
const loader=new THREE.TextureLoader();
function hd(name,rx,ry,colour){const t=loader.load(HD[name]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(colour)t.encoding=THREE.sRGBEncoding;return t}
function surface(m,name,rx,ry,depth,colour=true){if(colour){m.map=hd(name,rx,ry,true);m.bumpMap=null}m.normalMap=hd(name+'N',rx,ry);m.normalScale=new THREE.Vector2(depth,depth);m.needsUpdate=true}
roads.forEach(m=>{m.bumpMap=null;surface(m,'asphalt',3,1,.5,false)});
surface(grass,'grass',2,2,.6);surface(sand,'grass',3,1,.4);surface(rock,'rock',2,2,1);surface(railM,'concrete',3,1,.5);surface(stone,'concrete',1,3,.6);
pit.children.filter(o=>o.geometry&&o.geometry.type=='CircleGeometry'&&o.geometry.parameters.radius>=50).forEach(o=>surface(o.material,'asphalt',9,9,.8));

/* ---------- soundtrack files with automatic Web Audio synth fallback ---------- */
let wavOk=false;
const tracks=[0,1,2,3].map(i=>{
  const a=new Audio(`music${i}.wav`);
  a.loop=true;a.preload='auto';a.playsInline=true;
  a.addEventListener('playing',()=>{if(i===S.song)wavOk=true});
  a.addEventListener('error',()=>{a._bad=true;if(i===S.song)wavOk=false});
  return a;
});
const toneU=tone;
/* Only mute Web Audio synth music when the recorded WAV track is actively playing; otherwise synth plays cleanly as fallback! */
tone=function(...a){if(a[5]==='music'&&wavOk)return;toneU(...a)};
function music(){
  const want=S.radio!==false&&!S.audio.mute&&S.audio.music>0&&AU.focus&&!document.hidden&&!$('load')&&!paused;
  const cur=tracks[S.song];
  if(!want||!cur||cur._bad){
    wavOk=false;
    tracks.forEach(a=>{if(!a.paused)try{a.pause()}catch(_){}});
    return;
  }
  tracks.forEach((a,i)=>{
    if(i===S.song){
      a.volume=Math.max(0,Math.min(1,S.audio.music*(run?.78:1)));
      if(a.paused){
        try{
          const p=a.play();
          if(p&&typeof p.then==='function')p.then(()=>{wavOk=true}).catch(()=>{wavOk=false});
        }catch(_){wavOk=false}
      }else{
        wavOk=true;
      }
    }else if(!a.paused){
      try{a.pause()}catch(_){}
    }
  });
}
window.syncMusic=music;
setInterval(music,350);
['pointerdown','touchstart','click','keydown'].forEach(ev=>document.addEventListener(ev,()=>music(),{capture:true,passive:true}));
document.addEventListener('visibilitychange',music);

/* ---------- cinematic before every match ---------- */
let intro=0,introLen=4.5,introAt=0;
function cine(title,sub,names){intro=introLen;introAt=performance.now();$('cine')?.remove();$('stage').classList.add('incine');
  $('stage').insertAdjacentHTML('beforeend',`<div id="cine"><i></i><i></i><h2>${title}</h2><p>${sub}</p><ul>${names.map((n,i)=>`<li style="animation-delay:${.7+i*.18}s">${esc(n)}</li>`).join('')}</ul><div id="lamps">${'<b></b>'.repeat(5)}</div></div>`);
  if(typeof whoosh==='function')whoosh(80,900,1.6,.4,'lowpass');[0,1,2,3,4].forEach(i=>setTimeout(()=>{if(intro>0){const l=$('lamps')?.children[i];if(l)l.className='on';sfx(440,.12,.18,'square')}},2000+i*420))}
function endCine(){intro=0;$('cine')?.remove();$('stage').classList.remove('incine')}
const updU=update;update=function(dt){if(intro>0){intro=introLen-(performance.now()-introAt)/1000;if(intro<=0)endCine();else return}updU(dt)};
const drawU=draw;draw=function(){drawU();if(intro>0)$('flash').textContent=''};
const renderU=R.render.bind(R);R.render=(s,cam_)=>{if(intro>0&&((s===scene&&(cam_===cam||cam_===mcam))||(s===pit&&cam_===acam))){
    const k=1-intro/introLen,e=k*k*(3-2*k),o=AR.on?me_():null,X=o?o.x:x*6,Z=o?o.z:0,h=o?o.h:0,a=h+(1-e)*3.6,r=5+e*(o?7:3.2),Y=(1.1+e*(o?5.5:2.5))*(cam_===mcam?-1:1);
    cam_.position.set(X+Math.sin(a)*r,Y,Z+Math.cos(a)*r);cam_.lookAt(X,cam_===mcam?-.8:.8,Z-e*(o?0:6))}
  renderU(s,cam_)};
const startU2=start;start=function(){startU2();if(run&&!AR.on&&!(typeof NET!=='undefined'&&NET.racing)){const m=MAPS[map];cine(m.n,`${(m.len/1000)} KM RACE`,[S.name,...rivals.map(r=>r.n)].slice(0,6))}};
const astartU=arenaStart;arenaStart=function(...a){astartU(...a);if(AR.on&&!AR.online)cine('ARENA',ARENA_MODES[AR.mode].name.toUpperCase(),AR.f.map(f=>f.name).slice(0,6))};
const lobbyU2=lobby;lobby=function(){endCine();lobbyU2()};

/* ---------- daily login reward (strict once-per-day persistence) and achievements ---------- */
const WEEK=[[150,0],[200,0],[250,0],[0,2],[350,0],[450,0],[600,8]];
const dayNo=()=>{const n=new Date();return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)};
const getDailyGuard=()=>{let g=0;try{g=+(localStorage.getItem('cr_daily_last')||0)||0}catch(_){}return g};
const setDailyGuard=d=>{try{localStorage.setItem('cr_daily_last',String(d))}catch(_){}};
S.daily=(S.daily&&typeof S.daily==='object')?{last:Math.max(+S.daily.last||0,getDailyGuard()),streak:+S.daily.streak||0}:{last:getDailyGuard(),streak:0};
S.ach=Array.isArray(S.ach)?S.ach:[];
const prize=([c_,g])=>[c_?c_+' coins':'',g?g+' gems':''].filter(Boolean).join(' + ');
const due=()=>dayNo()>Math.max(+S.daily.last||0,getDailyGuard());
const nextDay=()=>{const last=Math.max(+S.daily.last||0,getDailyGuard());return dayNo()-last===1?(S.daily.streak%7):0};
const calendar=active=>`<div class="week">${WEEK.map((r,i)=>`<div class="day ${i<active?'done':i==active?'now':''}"><small>DAY ${i+1}</small><span>${i==6?'🎁':r[1]?'💎':'🪙'}</span>${prize(r)}</div>`).join('')}</div>`;
let _dailyDismissed=false;
function dailyPopup(){
  if(_dailyDismissed||!due()||$('daily')||run||$('load'))return;
  const i=nextDay();
  $('stage').insertAdjacentHTML('beforeend',`<div id="daily"><div><button id="dclose" aria-label="Close">×</button><h2>DAILY REWARD</h2><p>Login streak: ${i?S.daily.streak:0} day${(i?S.daily.streak:0)===1?'':'s'}</p>${calendar(i)}<button id="claim">CLAIM ${prize(WEEK[i]).toUpperCase()}</button></div></div>`);
  $('dclose').onclick=()=>{_dailyDismissed=true;$('daily')?.remove()};
  $('claim').onclick=()=>{
    if(!due())return;
    const today=dayNo(),k=nextDay(),[c_,g]=WEEK[k];
    S.coins+=c_;S.gems+=g;
    S.daily={last:today,streak:k?S.daily.streak+1:1};
    setDailyGuard(today);
    save();
    rain(c_?'🪙':'💎');
    [660,880,1100,1320].forEach((f,j)=>sfx(f,.25,.18,'square',j*.09));
    $('daily').classList.add('bye');
    setTimeout(()=>{$('daily')?.remove();lobby()},650);
  };
}
function rain(icon){for(let i=0;i<28;i++){const e=document.createElement('s');e.className='fly';e.textContent=icon;e.style.cssText=`left:${30+Math.random()*40}%;top:${55+Math.random()*20}%;--dx:${(Math.random()*.5+.3)*W*(Math.random()<.2?-.2:.7)}px;--dy:${-H*.75}px;animation-delay:${i*.025}s`;$('stage').appendChild(e);setTimeout(()=>e.remove(),1800)}}
const ACH=[['first','First finish','races',1,100,0],['ten','10 races','races',10,400,3],['champ','5 wins','wins',5,600,5],['road','100 km driven','km',100,800,8],['hoard','200 coins picked','coins',200,500,5],['clean','10 clean races','clean',10,900,10]];
PANELS.rewards=()=>{
  const canClaim=due(),idx=canClaim?nextDay():((Math.max(1,S.daily.streak)-1)%7)+1;
  show('REWARDS',
    `${calendar(idx)}<div class="it" style="margin-bottom:10px"><span>${canClaim?'Today’s daily reward is ready!':'Claimed today · Come back tomorrow!'}</span>${canClaim?'<button data-u="__daily">Claim '+prize(WEEK[nextDay()])+'</button>':'<b style="color:#33ff88">✓ CLAIMED</b>'}</div>`+
    ACH.map(([id,t,k,goal,c_,g])=>{const have=Math.min(goal,Math.floor(S.stat[k]||0));return row(`${t}: ${have}/${goal}`,S.ach.includes(id)?'<b style="color:#33ff88">✓ Claimed</b>':have>=goal?`<button data-u="${id}">Claim ${prize([c_,g])}</button>`:prize([c_,g]))}).join(''));
};
$('stage').addEventListener('click',e=>{
  const id=e.target.closest('[data-u]')?.dataset.u;if(!id)return;
  if(id==='__daily'){
    if(!due())return;
    const today=dayNo(),k=nextDay(),[c_,g]=WEEK[k];
    S.coins+=c_;S.gems+=g;S.daily={last:today,streak:k?S.daily.streak+1:1};setDailyGuard(today);save();
    rain(c_?'🪙':'💎');[660,880,1100,1320].forEach((f,j)=>sfx(f,.25,.18,'square',j*.09));lobby();PANELS.rewards();return;
  }
  const a=ACH.find(a=>a[0]==id);if(!a||S.ach.includes(id)||(S.stat[a[2]]||0)<a[3])return;
  S.ach.push(id);S.coins+=a[4];S.gems+=a[5];save();rain('🪙');lobby();PANELS.rewards();
});
$('nav').querySelector('[data-a=set]').insertAdjacentHTML('beforebegin','<button data-a="rewards"><svg viewBox="0 0 24 24"><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C8 7 6 2 12 4c6-2 4 3 0 3"/></svg><span>Rewards</span></button>');

/* ---------- AAA UI overhaul, Loading Interface & Motion ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
/* --- Next-Gen Loading Interface --- */
#load{background:radial-gradient(ellipse at 50% 35%,rgba(12,26,64,.18),rgba(4,7,20,.92) 80%)!important;justify-content:flex-end!important;align-items:center!important;padding:0 24px 26px!important;transition:opacity .38s ease,transform .38s ease}
#load::after{display:none!important}
#load.ld-done{opacity:0;transform:scale(1.03);pointer-events:none}
.ld-card{width:min(560px,92vw);padding:16px 22px 18px;border-radius:18px;background:linear-gradient(145deg,rgba(11,20,46,.86),rgba(6,11,28,.92));border:1px solid rgba(53,214,255,.38);box-shadow:0 18px 50px rgba(0,0,0,.65),0 0 36px rgba(47,123,255,.28),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);display:flex;flex-direction:column;gap:10px}
.ld-brand{display:flex;align-items:center;gap:14px}
.ld-ico{width:54px;height:54px;border-radius:14px;border:2px solid rgba(111,243,255,.75);box-shadow:0 0 22px rgba(53,214,255,.55);object-fit:cover;animation:ldPulse 2s ease-in-out infinite alternate}
@keyframes ldPulse{from{box-shadow:0 0 14px rgba(53,214,255,.45)}to{box-shadow:0 0 28px rgba(255,204,77,.7)}}
#load h1{margin:0!important;font:800 32px/1 'Chakra Petch',sans-serif!important;font-style:italic!important;letter-spacing:6px!important;background:linear-gradient(95deg,#ffffff 0%,#7fe6ff 48%,#ffd24c 100%)!important;-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;filter:drop-shadow(0 2px 10px rgba(53,214,255,.35))!important}
.ld-sub{font-size:10px;letter-spacing:3.4px;color:#8cb8ff;margin-top:3px;font-weight:700}
.ld-tip{font-size:12px;color:#c9dcff;background:rgba(53,214,255,.08);border-left:3px solid #35d6ff;padding:6px 10px;border-radius:0 8px 8px 0;letter-spacing:.3px}
.ld-row{display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#9eb7e0}
#load #pct{font-size:13px!important;font-weight:700;letter-spacing:1.5px!important;color:#6ff3ff!important;font-variant-numeric:tabular-nums}
#load #bar{width:100%!important;height:8px!important;border-radius:999px!important;background:rgba(255,255,255,.1)!important;border:1px solid rgba(53,214,255,.25)!important;overflow:hidden!important;box-shadow:inset 0 1px 4px rgba(0,0,0,.6)}
#load #fill{height:100%!important;border-radius:999px!important;background:linear-gradient(90deg,#2f7bff,#35d6ff 60%,#ffd24c)!important;box-shadow:0 0 14px #35d6ff;transition:width .09s linear;position:relative}
#load #fill::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);animation:ldShine 1.1s linear infinite}
@keyframes ldShine{from{transform:translateX(-100%)}to{transform:translateX(100%)}}

/* --- AAA Glassmorphic Lobby & Panels --- */
#lobby{background:linear-gradient(90deg,rgba(5,9,24,.88),rgba(5,9,24,0) 28%,rgba(5,9,24,0) 64%,rgba(6,10,28,.88))!important}
#lobby #prof{border:1px solid rgba(53,214,255,.35)!important;border-left:3px solid #35d6ff!important;border-radius:12px!important;clip-path:none!important;background:linear-gradient(135deg,rgba(14,24,56,.9),rgba(8,14,34,.82))!important;box-shadow:0 8px 24px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(10px);transition:transform .14s,border-color .14s}
#lobby #prof:hover{border-color:#6ff3ff!important;transform:translateY(-1px)}
#lobby #av{border:2px solid #6ff3ff!important;box-shadow:0 0 14px rgba(53,214,255,.45);border-radius:10px!important;font-weight:800}
#lobby #wallet{display:flex;gap:8px}
#lobby #wallet span{clip-path:none!important;border-radius:999px!important;padding:6px 15px!important;border:1px solid rgba(111,243,255,.32)!important;background:linear-gradient(135deg,rgba(14,24,56,.92),rgba(8,14,34,.86))!important;box-shadow:0 6px 18px rgba(0,0,0,.4);font-weight:700;font-variant-numeric:tabular-nums;backdrop-filter:blur(10px)}
#lobby #nav{gap:5px!important}
#lobby #nav button{max-height:39px;border-radius:10px!important;border:1px solid rgba(53,214,255,.16)!important;border-left:3px solid #35d6ff!important;background:linear-gradient(90deg,rgba(18,32,72,.86),rgba(12,20,46,.32))!important;backdrop-filter:blur(8px);transition:transform .14s,background .16s,border-color .16s,box-shadow .16s;font-weight:700}
#lobby #nav button:hover{transform:translateX(4px);border-color:rgba(111,243,255,.55)!important;background:linear-gradient(90deg,rgba(32,68,140,.92),rgba(18,32,72,.5))!important;box-shadow:0 4px 16px rgba(47,123,255,.3)}
#lobby #nav button:active{transform:scale(.97)}
#lobby #car3{background:linear-gradient(145deg,rgba(12,22,50,.84),rgba(7,12,30,.72))!important;border:1px solid rgba(53,214,255,.26)!important;border-radius:14px!important;padding:10px 13px!important;box-shadow:0 10px 28px rgba(0,0,0,.45);backdrop-filter:blur(10px)}
#lobby #car3 .st i{background:linear-gradient(90deg,#2f7bff,#6ff3ff)!important;border-radius:999px;box-shadow:0 0 8px rgba(53,214,255,.45)}
#play .mapcard{border-radius:14px!important;border:1px solid rgba(111,243,255,.45)!important;box-shadow:0 10px 26px rgba(0,0,0,.5);overflow:hidden;transition:transform .14s,border-color .14s}
#play .mapcard:hover{transform:translateY(-2px);border-color:#6ff3ff!important}
#play #start{border-radius:12px!important;background:linear-gradient(100deg,#70f5ff 0%,#2f80ff 55%,#5b4bff 100%)!important;color:#04102a!important;font-weight:800!important;letter-spacing:2.5px!important;box-shadow:0 8px 26px rgba(47,128,255,.55),inset 0 1px 0 rgba(255,255,255,.5)!important;transition:transform .12s,box-shadow .16s}
#play #start:hover{transform:translateY(-2px);box-shadow:0 12px 32px rgba(53,214,255,.7)!important}
#play #start:active{transform:scale(.97)}
#play #arenaBtn{border-radius:12px!important;border:1px solid rgba(186,104,255,.7)!important;background:linear-gradient(100deg,rgba(104,42,255,.82),rgba(208,44,255,.62))!important;font-weight:800!important;letter-spacing:1.4px;box-shadow:0 6px 20px rgba(139,92,255,.38);transition:transform .12s}
#play #arenaBtn:hover{transform:translateY(-1px)}
#play .row button{border-radius:10px!important;font-weight:700;transition:transform .12s}
#play .row button:active{transform:scale(.97)}

/* --- Modals, Cards & HUD --- */
#panel{border-radius:18px!important;border:1px solid rgba(111,243,255,.42)!important;border-top:2px solid #6ff3ff!important;background:linear-gradient(145deg,rgba(13,22,52,.96),rgba(7,12,30,.96))!important;box-shadow:0 24px 64px rgba(0,0,0,.78),0 0 42px rgba(47,123,255,.32)!important;backdrop-filter:blur(16px)}
#panel h2{letter-spacing:3.5px!important;color:#eaf6ff;text-shadow:0 0 16px rgba(53,214,255,.4)}
#panel .it{border-radius:12px;background:rgba(255,255,255,.045);border:1px solid rgba(111,243,255,.12);padding:8px 12px;margin:6px 0}
#panel .card{border-radius:14px!important;border:1px solid rgba(111,243,255,.2)!important;background:linear-gradient(155deg,rgba(22,36,78,.72),rgba(10,16,38,.85))!important;transition:transform .16s,border-color .16s,box-shadow .16s}
#panel .card:hover{transform:translateY(-3px);border-color:rgba(111,243,255,.65)!important;box-shadow:0 10px 24px rgba(0,0,0,.45)}
#panel .card.on{border-color:#6ff3ff!important;box-shadow:0 0 22px rgba(53,214,255,.4)!important}
#panel button{border-radius:9px!important;font-weight:700;transition:transform .12s,filter .12s}
#panel button:hover{filter:brightness(1.1)}
#panel button:active{transform:scale(.96)}
#panel::-webkit-scrollbar{width:6px}#panel::-webkit-scrollbar-thumb{background:rgba(111,243,255,.35);border-radius:999px}
#radio{background:linear-gradient(135deg,rgba(12,22,50,.88),rgba(7,12,30,.82))!important;border:1px solid rgba(111,243,255,.38)!important;box-shadow:0 6px 18px rgba(0,0,0,.45);backdrop-filter:blur(8px)}
.pad{backdrop-filter:blur(6px);box-shadow:0 6px 18px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18);transition:transform .08s,box-shadow .08s}
.pad:active{transform:scale(.93)}

/* --- Cinematics, Daily Modal & Micro-interactions --- */
.incine .pad,.incine #hud,.incine #pause,.incine #map,.incine #pos,.incine #radio,.incine #dmg,.incine #war,.incine #ahud{visibility:hidden}
#cine{position:absolute;inset:0;pointer-events:none;overflow:hidden;font-style:italic;text-shadow:0 3px 8px #000}#cine>i{position:absolute;left:0;right:0;height:11%;background:#000;animation:bar .5s both}#cine>i:first-child{top:0}#cine>i:nth-child(2){bottom:0}@keyframes bar{from{height:50%}}
#cine h2{position:absolute;left:28px;top:13%;margin:0;font-size:42px;letter-spacing:5px;text-transform:uppercase;animation:in .6s .3s both}#cine p{position:absolute;left:30px;top:calc(13% + 52px);margin:0;color:#6ff3ff;letter-spacing:6px;animation:in .6s .5s both}
#cine ul{position:absolute;right:0;top:18%;list-style:none;margin:0;padding:0}#cine li{background:linear-gradient(90deg,#2f7bffee,#2f7bff33);margin:4px 0;padding:5px 26px;min-width:110px;transform:skewX(-12deg);animation:in2 .4s both}
#lamps{position:absolute;left:0;right:0;bottom:14%;display:flex;justify-content:center;gap:12px}#lamps b{width:22px;height:22px;border-radius:50%;background:#300;border:2px solid #fff6}#lamps b.on{background:#ff2a2a;box-shadow:0 0 20px #ff2a2a}
@keyframes in{from{opacity:0;transform:translateX(-60px)}}@keyframes in2{from{opacity:0;transform:translateX(120px) skewX(-12deg)}}
#daily{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(2,4,14,.86);backdrop-filter:blur(8px);animation:fade .3s}
#daily>div{position:relative;text-align:center;padding:18px 22px;border:1px solid #6ff3ff;border-radius:18px;background:linear-gradient(145deg,#181c52,#07233a);box-shadow:0 20px 60px rgba(0,0,0,.7),0 0 48px rgba(47,123,255,.45);animation:popin .45s cubic-bezier(.2,1.4,.4,1)}
#dclose{position:absolute;right:10px;top:8px;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);color:#fff;font-size:18px;line-height:1;padding:0;cursor:pointer}
#daily h2{margin:0;letter-spacing:5px;background:linear-gradient(90deg,#fff,#7fe6ff,#ffd24c);-webkit-background-clip:text;background-clip:text;color:transparent}#daily p{margin:4px 0 8px;color:#b8d4ff}#daily.bye{animation:fade .55s reverse forwards}
.week{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:10px 0}.day{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:7px 4px;font-size:10px;text-align:center;min-width:58px}.day span{display:block;font-size:22px;margin:2px 0}.day.done{opacity:.4}.day.now{background:linear-gradient(160deg,rgba(47,123,255,.6),rgba(53,214,255,.3));border-color:#6ff3ff;box-shadow:0 0 18px rgba(53,214,255,.4);animation:bob .8s infinite alternate}
#claim{margin-top:8px;padding:11px 32px;border:0;border-radius:12px;background:linear-gradient(100deg,#6ff3ff,#2f7bff);color:#04102a;font-weight:800;letter-spacing:1.4px;box-shadow:0 8px 24px rgba(47,123,255,.5);animation:bob .6s infinite alternate}
.fly{position:absolute;z-index:50;pointer-events:none;text-decoration:none;font-size:22px;animation:fly 1.1s cubic-bezier(.3,-.4,.7,1) forwards}@keyframes fly{to{transform:translate(var(--dx),var(--dy)) rotate(540deg) scale(.5);opacity:.2}}
@keyframes fade{from{opacity:0}}@keyframes popin{from{transform:scale(.45);opacity:0}}@keyframes bob{to{transform:translateY(-3px)}}
#panel.in .it,#panel.in .card{animation:in .32s both}#panel.in .it:nth-child(2n),#panel.in .card:nth-child(2n){animation-delay:.06s}
.ripple{position:absolute;z-index:50;width:12px;height:12px;margin:-6px;border-radius:50%;border:2px solid #6ff3ff;pointer-events:none;animation:rip .5s ease-out forwards}@keyframes rip{to{transform:scale(6);opacity:0}}
body.calm .fly,body.calm .ripple{display:none}</style>`);
$('stage').addEventListener('pointerdown',e=>{if(!e.target.closest('button')||run)return;const s=$('stage').getBoundingClientRect(),turned=$('stage').style.transform.includes('rotate');const d_=document.createElement('i');d_.className='ripple';
  d_.style.left=(turned?e.clientY:e.clientX-s.left)+'px';d_.style.top=(turned?innerWidth-e.clientX:e.clientY-s.top)+'px';$('stage').appendChild(d_);setTimeout(()=>d_.remove(),550)});
setInterval(dailyPopup,800);
lobby();
