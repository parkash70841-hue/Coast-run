/* Lobby motion, transitions and settings. Game rules are untouched. */
S.gfx={q:1,anim:true,...(S.gfx||{})};
const UI={car:S.car,swap:1,last:0,zoom:0};
document.head.insertAdjacentHTML('beforeend',`<style>
button{transition:transform .12s,filter .15s,background-color .2s,border-color .2s}
button:hover{filter:brightness(1.25)}#lobby button:active,#panel button:active{transform:scale(.94)}
#lobby .sel{animation:sel .35s ease-out}@keyframes sel{50%{transform:scale(1.04)}}
#nav{max-width:calc(100% - 262px)}#lobby #nav button{min-width:0;flex:1 1 auto;padding:13px 6px;font-size:11px;overflow:hidden;text-overflow:ellipsis}
#flash{top:24%!important}
#panel{transform-origin:50% 60%}#panel.in{animation:pin .26s cubic-bezier(.2,.8,.2,1) both}#panel.out{animation:pout .16s ease-in both;pointer-events:none}
@keyframes pin{from{opacity:0;transform:translateY(24px) scale(.96)}}@keyframes pout{to{opacity:0;transform:translateY(16px) scale(.97)}}
#lobby.enter #prof,#lobby.enter #wallet{animation:down .45s both}#lobby.enter #nav,#lobby.enter #car3{animation:up .45s .08s both}#lobby.enter #play{animation:side .5s .05s both}
@keyframes down{from{opacity:0;transform:translateY(-30px)}}@keyframes up{from{opacity:0;transform:translateY(30px)}}@keyframes side{from{opacity:0;transform:translateX(50px)}}
.st i{transition:--v .4s}
#glow{position:absolute;inset:0;pointer-events:none;overflow:hidden}#glow::before{content:'';position:absolute;width:60%;height:140%;top:-20%;left:-60%;background:linear-gradient(100deg,#0000,#9ecbff14,#0000);animation:sweep 9s ease-in-out infinite}
@keyframes sweep{60%,100%{transform:translateX(360%)}}
#spin{width:28px;height:28px;border-radius:50%;border:3px solid #ffffff2a;border-top-color:#35d6ff;animation:rot .8s linear infinite}@keyframes rot{to{transform:rotate(360deg)}}
#wipe{position:absolute;inset:0;z-index:15;pointer-events:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(110deg,#05070c,#121a2b);font:italic 700 34px 'Chakra Petch',sans-serif;letter-spacing:8px;text-transform:uppercase;border-bottom:3px solid #35d6ff;animation:wipe 1s cubic-bezier(.7,0,.2,1) forwards}
@keyframes wipe{0%,45%{transform:none;opacity:1}100%{transform:translateX(-101%);opacity:.6}}
.sl{width:55%;accent-color:#35d6ff;touch-action:none}
body.calm *,body.calm *::before{animation:none!important;transition:none!important}body.calm #wipe{display:none}body.calm #spin{animation:rot 1.2s linear infinite!important}
</style>`);
$('load')?.insertAdjacentHTML('beforeend','<div id="spin" role="status" aria-label="Loading"></div>');
$('lobby').insertAdjacentHTML('afterbegin','<div id="glow"></div>');
const rawRender=R.render.bind(R);R.render=(s,c_)=>{if(c_===mcam&&S.gfx.q==2)return;rawRender(s,c_)};
function applyGfx(){document.body.classList.toggle('calm',!S.gfx.anim);R.setPixelRatio(Math.min(devicePixelRatio,[1.35,1.05,.85][S.gfx.q]));fit();sun.castShadow=key.castShadow=S.gfx.q===0;
  if(S.gfx.q==2){R.setRenderTarget(rt);R.clear();R.setRenderTarget(null)}}
/* showroom camera, car motion and lighting */
const prevDraw=draw;
draw=function(){if(!inLobby())return prevDraw();
  const now=performance.now(),dt=Math.min(.1,(now-UI.last)/1000);if(S.gfx.anim&&S.gfx.q&&dt<.031)return;if(!S.gfx.anim&&dt<.2)return;UI.last=now;
  const t=S.gfx.anim?now/1000:0;
  if(UI.car!==S.car&&UI.swap>=1){UI.swap=S.gfx.anim?0:1;if(!S.gfx.anim)UI.car=S.car}
  if(UI.swap<1){UI.swap=Math.min(1,UI.swap+dt*2.4);if(UI.swap>=.5)UI.car=S.car}
  const s=UI.swap,slide=s<.5?-((s*2)**2)*12:s<1?(1-(s-.5)*2)**3*12:0;
  R.toneMappingExposure=.9;dress(show3,S.paint,RIDES[UI.car][2]);
  show3.position.set(slide*.8,Math.sin(t*1.7)*.022,-slide*.5);show3.rotation.set(Math.sin(t*1.1)*.006,2.3+t*.2+slide*.12,Math.sin(t*1.4)*.008);
  show3.wheels.forEach(w=>{w.position.y=.45-show3.position.y;if(UI.swap<1)w.rotation.x-=dt*14});
  const open=$('panel').style.display==='block';UI.zoom+=((open?1:0)-UI.zoom)*Math.min(1,dt*4);
  hcam.aspect=W/H;hcam.position.set(Math.sin(t*.23)*1.3,3.1+Math.sin(t*.31)*.3-UI.zoom*.4,11.5-UI.zoom*1.2+Math.cos(t*.19)*.35);hcam.lookAt(0,.6,0);hcam.setViewOffset(W,H,W*.09,0,W,H);
  key.intensity=2.2+Math.sin(t*.9)*.25;rim.position.x=Math.cos(t*.35)*8;rim.position.z=Math.sin(t*.35)*6-2;ring.material.color.setHSL(.53,.9,.55+Math.sin(t*2)*.08);
  R.setRenderTarget(null);R.render(hall,hcam);engine()};
/* panels, lobby entrance and race-start wipe */
const hideP=hide,showP=show;let closing;
show=function(...a){clearTimeout(closing);$('set').style.display='none';const P=$('panel'),was=P.style.display==='block'&&!P.classList.contains('out');showP(...a);P.classList.remove('out');if(!was){P.classList.remove('in');void P.offsetWidth;P.classList.add('in')}else P.classList.remove('in')};
hide=function(){const P=$('panel');$('set').style.display='none';if(P.style.display!=='block')return;P.classList.remove('in');P.classList.add('out');clearTimeout(closing);closing=setTimeout(()=>{P.style.display='none';P.classList.remove('out')},S.gfx.anim?160:0)};
const lobbyU=lobby;lobby=function(){const fresh=!inLobby()||!UI.entered;UI.entered=true;lobbyU();if(fresh){const L=$('lobby');L.classList.remove('enter');void L.offsetWidth;L.classList.add('enter');setTimeout(()=>L.classList.remove('enter'),700)}};
const startU=start;start=function(){startU();if(!run)return;$('wipe')?.remove();$('stage').insertAdjacentHTML('beforeend',`<div id="wipe">${MAPS[map].n}</div>`);setTimeout(()=>$('wipe')?.remove(),1100)};
/* settings */
const slider=(k,t)=>row(t,`<input class="sl" type="range" min="0" max="100" value="${Math.round(S.audio[k]*100)}" data-vol="${k}" aria-label="${t}">`);
const opt=(t,label,a)=>row(t,`<button data-o="${a}">${label}</button>`);
PANELS.av=()=>show('SOUND & GRAPHICS',slider('engine','Engine volume')+slider('fx','Effects volume')+slider('music','Music volume')+opt('All sound',S.audio.mute?'Muted':'On','mute')+opt('Sound quality',S.audio.hq?'High':'Low','hq')+opt('Graphics',['High','Medium','Low'][S.gfx.q],'q')+opt('Animations',S.gfx.anim?'On':'Off','anim'));
$('set').insertAdjacentHTML('beforeend','<button data-a="av">Sound &amp; graphics</button>');
$('stage').addEventListener('input',e=>{const k=e.target.dataset.vol;if(k){S.audio[k]=e.target.value/100;save();applyVolumes()}});
$('stage').addEventListener('click',e=>{const k=e.target.closest('[data-o]')?.dataset.o;if(!k)return;
  if(k=='mute')$('snd').onclick();if(k=='hq')S.audio.hq=!S.audio.hq;if(k=='q')S.gfx.q=(S.gfx.q+1)%3;if(k=='anim')S.gfx.anim=!S.gfx.anim;save();applyGfx();PANELS.av()});
applyGfx();
