/* HD textures, recorded soundtrack, match cinematics, daily rewards, achievements and UI motion. */
/* ---------- HD textures with normal maps ---------- */
const loader=new THREE.TextureLoader();
function hd(name,rx,ry,colour){const t=loader.load(HD[name]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(colour)t.encoding=THREE.sRGBEncoding;return t}
function surface(m,name,rx,ry,depth,colour=true){if(colour){m.map=hd(name,rx,ry,true);m.bumpMap=null}m.normalMap=hd(name+'N',rx,ry);m.normalScale=new THREE.Vector2(depth,depth);m.needsUpdate=true}
roads.forEach(m=>{m.bumpMap=null;surface(m,'asphalt',3,1,.5,false)});
surface(grass,'grass',2,2,.6);surface(sand,'grass',3,1,.4);surface(rock,'rock',2,2,1);surface(railM,'concrete',3,1,.5);surface(stone,'concrete',1,3,.6);
pit.children.filter(o=>o.geometry&&o.geometry.type=='CircleGeometry'&&o.geometry.parameters.radius>=50).forEach(o=>surface(o.material,'asphalt',9,9,.8));
/* ---------- soundtrack files ---------- */
const tracks=[0,1,2,3].map(i=>{const a=new Audio(`music${i}.wav`);a.loop=true;a.preload='auto';return a});
const toneU=tone;tone=function(...a){if(a[5]!=='music')toneU(...a)};
function music(){const want=S.radio&&!S.audio.mute&&S.audio.music>0&&AU.focus&&!document.hidden&&!$('load')&&!paused;
  tracks.forEach((a,i)=>{if(want&&i===S.song){a.volume=Math.min(1,S.audio.music*(run?.7:1));if(a.paused)a.play().catch(()=>{})}else if(!a.paused)a.pause()})}
setInterval(music,200);document.addEventListener('pointerdown',()=>setTimeout(music,0));document.addEventListener('visibilitychange',music);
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
const startU2=start;start=function(){startU2();if(run&&!AR.on){const m=MAPS[map];cine(m.n,`${(m.len/1000)} KM RACE`,[S.name,...rivals.map(r=>r.n)].slice(0,6))}};
const astartU=arenaStart;arenaStart=function(...a){astartU(...a);if(AR.on)cine('ARENA',ARENA_MODES[AR.mode].name.toUpperCase(),AR.f.map(f=>f.name).slice(0,6))};
const lobbyU2=lobby;lobby=function(){endCine();lobbyU2()};
/* ---------- daily login reward and achievements ---------- */
const WEEK=[[150,0],[200,0],[250,0],[0,2],[350,0],[450,0],[600,8]];
const dayNo=()=>{const n=new Date();return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)};
S.daily??={last:0,streak:0};S.ach??=[];
const prize=([c_,g])=>[c_?c_+' coins':'',g?g+' gems':''].filter(Boolean).join(' + ');
const due=()=>dayNo()>S.daily.last;
const nextDay=()=>dayNo()-S.daily.last===1?S.daily.streak%7:0;
const calendar=active=>`<div class="week">${WEEK.map((r,i)=>`<div class="day ${i<active?'done':i==active?'now':''}"><small>DAY ${i+1}</small><span>${i==6?'🎁':r[1]?'💎':'🪙'}</span>${prize(r)}</div>`).join('')}</div>`;
function dailyPopup(){if(!due()||$('daily')||run||$('load'))return;const i=nextDay();
  $('stage').insertAdjacentHTML('beforeend',`<div id="daily"><div><h2>DAILY REWARD</h2><p>Login streak: ${i?S.daily.streak:0} days</p>${calendar(i)}<button id="claim">CLAIM ${prize(WEEK[i]).toUpperCase()}</button></div></div>`);
  $('claim').onclick=()=>{if(!due())return;const k=nextDay(),[c_,g]=WEEK[k];S.coins+=c_;S.gems+=g;S.daily={last:dayNo(),streak:k?S.daily.streak+1:1};save();rain(c_?'🪙':'💎');[660,880,1100,1320].forEach((f,j)=>sfx(f,.25,.18,'square',j*.09));$('daily').classList.add('bye');setTimeout(()=>{$('daily')?.remove();lobby()},700)}}
function rain(icon){for(let i=0;i<28;i++){const e=document.createElement('s');e.className='fly';e.textContent=icon;e.style.cssText=`left:${30+Math.random()*40}%;top:${55+Math.random()*20}%;--dx:${(Math.random()*.5+.3)*W*(Math.random()<.2?-.2:.7)}px;--dy:${-H*.75}px;animation-delay:${i*.025}s`;$('stage').appendChild(e);setTimeout(()=>e.remove(),1800)}}
const ACH=[['first','First finish','races',1,100,0],['ten','10 races','races',10,400,3],['champ','5 wins','wins',5,600,5],['road','100 km driven','km',100,800,8],['hoard','200 coins picked','coins',200,500,5],['clean','10 clean races','clean',10,900,10]];
PANELS.rewards=()=>show('REWARDS',`${calendar(due()?nextDay():((S.daily.streak-1)%7)+1)}<p>${due()?'Today’s reward is waiting.':'Come back tomorrow for the next reward.'}</p>`+ACH.map(([id,t,k,goal,c_,g])=>{const have=Math.min(goal,Math.floor(S.stat[k]||0));return row(`${t}: ${have}/${goal}`,S.ach.includes(id)?'Claimed':have>=goal?`<button data-u="${id}">Claim ${prize([c_,g])}</button>`:prize([c_,g]))}).join(''));
$('stage').addEventListener('click',e=>{const id=e.target.closest('[data-u]')?.dataset.u;if(!id)return;const a=ACH.find(a=>a[0]==id);if(!a||S.ach.includes(id)||(S.stat[a[2]]||0)<a[3])return;S.ach.push(id);S.coins+=a[4];S.gems+=a[5];save();rain('🪙');lobby();PANELS.rewards()});
$('nav').querySelector('[data-a=set]').insertAdjacentHTML('beforebegin','<button data-a="rewards"><svg viewBox="0 0 24 24"><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C8 7 6 2 12 4c6-2 4 3 0 3"/></svg><span>Rewards</span></button>');
/* ---------- motion ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#lobby #nav button{max-height:40px}
.incine .pad,.incine #hud,.incine #pause,.incine #map,.incine #pos,.incine #radio,.incine #dmg,.incine #war,.incine #ahud{visibility:hidden}
#cine{position:absolute;inset:0;pointer-events:none;overflow:hidden;font-style:italic;text-shadow:0 3px 8px #000}#cine>i{position:absolute;left:0;right:0;height:11%;background:#000;animation:bar .5s both}#cine>i:first-child{top:0}#cine>i:nth-child(2){bottom:0}@keyframes bar{from{height:50%}}
#cine h2{position:absolute;left:28px;top:13%;margin:0;font-size:42px;letter-spacing:5px;text-transform:uppercase;animation:in .6s .3s both}#cine p{position:absolute;left:30px;top:calc(13% + 52px);margin:0;color:#6ff3ff;letter-spacing:6px;animation:in .6s .5s both}
#cine ul{position:absolute;right:0;top:18%;list-style:none;margin:0;padding:0}#cine li{background:linear-gradient(90deg,#2f7bffee,#2f7bff33);margin:4px 0;padding:5px 26px;min-width:110px;transform:skewX(-12deg);animation:in2 .4s both}
#lamps{position:absolute;left:0;right:0;bottom:14%;display:flex;justify-content:center;gap:12px}#lamps b{width:22px;height:22px;border-radius:50%;background:#300;border:2px solid #fff6}#lamps b.on{background:#ff2a2a;box-shadow:0 0 20px #ff2a2a}
@keyframes in{from{opacity:0;transform:translateX(-60px)}}@keyframes in2{from{opacity:0;transform:translateX(120px) skewX(-12deg)}}
#daily{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#02040ce0;animation:fade .3s}#daily>div{text-align:center;padding:14px 18px;border:1px solid #35d6ff;border-radius:14px;background:linear-gradient(135deg,#1a1450,#062a3c);box-shadow:0 0 50px #2f7bff88;animation:popin .5s cubic-bezier(.2,1.5,.4,1)}#daily h2{margin:0;letter-spacing:6px}#daily p{margin:4px}#daily.bye{animation:fade .6s reverse forwards}
.week{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:8px 0}.day{background:#ffffff12;border-radius:8px;padding:5px 3px;font-size:10px;text-align:center;min-width:56px}.day span{display:block;font-size:22px}.day.done{opacity:.4}.day.now{background:#2f7bff77;outline:2px solid #6ff3ff;animation:bob .8s infinite alternate}
#claim{margin-top:6px;padding:10px 30px;background:linear-gradient(100deg,#6ff3ff,#2f7bff);color:#04102a;font-weight:700;animation:bob .6s infinite alternate}
.fly{position:absolute;z-index:50;pointer-events:none;text-decoration:none;font-size:22px;animation:fly 1.1s cubic-bezier(.3,-.4,.7,1) forwards}@keyframes fly{to{transform:translate(var(--dx),var(--dy)) rotate(540deg) scale(.5);opacity:.2}}
@keyframes fade{from{opacity:0}}@keyframes popin{from{transform:scale(.4);opacity:0}}@keyframes bob{to{transform:translateY(-3px)}}
#panel.in .it,#panel.in .card{animation:in .35s both}#panel.in .it:nth-child(2n),#panel.in .card:nth-child(2n){animation-delay:.08s}
.ripple{position:absolute;z-index:50;width:12px;height:12px;margin:-6px;border-radius:50%;border:2px solid #6ff3ff;pointer-events:none;animation:rip .5s ease-out forwards}@keyframes rip{to{transform:scale(6);opacity:0}}
body.calm .fly,body.calm .ripple{display:none}</style>`);
$('stage').addEventListener('pointerdown',e=>{if(!e.target.closest('button')||run)return;const s=$('stage').getBoundingClientRect(),turned=$('stage').style.transform.includes('rotate');const d_=document.createElement('i');d_.className='ripple';
  d_.style.left=(turned?e.clientY:e.clientX-s.left)+'px';d_.style.top=(turned?innerWidth-e.clientX:e.clientY-s.top)+'px';$('stage').appendChild(d_);setTimeout(()=>d_.remove(),550)});
setInterval(dailyPopup,800);
lobby();
