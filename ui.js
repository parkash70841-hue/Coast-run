/* Lobby motion, transitions, adaptive resolution/FPS pacing, settings, and offline backup UI. */
S.gfx={q:0,anim:true,adaptive:true,fps:0,showFps:false,...(S.gfx||{})};
const UI={car:S.car,swap:1,last:0,zoom:0,dynScale:1,emaMs:16.7,lastScaleAt:0,lastFrameAt:0,fpsFrames:0,fpsAt:0,fpsVal:60,backupMsg:''};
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
#fpsBadge{position:absolute;left:12px;bottom:4px;z-index:30;padding:2px 7px;border-radius:4px;background:#05070ccc;color:#7dff8a;font:700 11px monospace;pointer-events:none;display:none}
body.calm *,body.calm *::before{animation:none!important;transition:none!important}body.calm #wipe{display:none}body.calm #spin{animation:rot 1.2s linear infinite!important}
</style>`);
$('load')?.insertAdjacentHTML('beforeend','<div id="spin" role="status" aria-label="Loading"></div>');
$('lobby').insertAdjacentHTML('afterbegin','<div id="glow"></div>');
$('stage').insertAdjacentHTML('beforeend','<div id="fpsBadge"></div>');
const _fpsBadge=$('fpsBadge');
const rawRender=R.render.bind(R);R.render=(s,c_)=>{if(c_===mcam&&S.gfx.q==2)return;rawRender(s,c_)};
function effectiveDpr(){
  const base=Math.min(devicePixelRatio||1,[1.5,1.2,0.95][S.gfx.q]||1.2);
  return Math.max(0.65,+(base*(S.gfx.adaptive?UI.dynScale:1)).toFixed(2));
}
function applyGfx(){
  document.body.classList.toggle('calm',!S.gfx.anim);
  if(!S.gfx.adaptive)UI.dynScale=1;
  R.setPixelRatio(effectiveDpr());fit();
  const shOn=S.gfx.q<2;
  sun.castShadow=key.castShadow=shOn;
  R.shadowMap.enabled=shOn;
  _fpsBadge.style.display=S.gfx.showFps?'block':'none';
  if(S.gfx.q==2){R.setRenderTarget(rt);R.clear();R.setRenderTarget(null)}
}
function trackFramePerf(now){
  if(document.hidden)return;
  if(UI.lastFrameAt){
    const ms=now-UI.lastFrameAt;
    if(ms>4&&ms<100){
      UI.emaMs=UI.emaMs*.9+ms*.1;
      // Adaptive resolution scaler: keep frame times smooth toward 60/90 FPS without jarring flicker
      if(S.gfx.adaptive&&now-UI.lastScaleAt>1600){
        const targetMs=S.gfx.fps===90?12.2:S.gfx.fps===60?18.0:17.5;
        let next=UI.dynScale;
        if(UI.emaMs>targetMs+2.2&&UI.dynScale>0.72)next=Math.max(0.72,+(UI.dynScale-0.08).toFixed(2));
        else if(UI.emaMs<targetMs-3.5&&UI.dynScale<1)next=Math.min(1,+(UI.dynScale+0.06).toFixed(2));
        if(next!==UI.dynScale){UI.dynScale=next;UI.lastScaleAt=now;R.setPixelRatio(effectiveDpr());fit()}
      }
    }
  }
  UI.lastFrameAt=now;
  if(S.gfx.showFps){
    UI.fpsFrames++;
    if(!UI.fpsAt)UI.fpsAt=now;
    else if(now-UI.fpsAt>=500){
      UI.fpsVal=Math.round(UI.fpsFrames*1000/(now-UI.fpsAt));
      UI.fpsFrames=0;UI.fpsAt=now;
      _fpsBadge.textContent=UI.fpsVal+' FPS · '+Math.round(effectiveDpr()*100)+'%';
    }
  }
}
/* showroom camera, car motion and lighting */
const prevDraw=draw;
let _lastPace=0;
draw=function(){
  const now=performance.now();
  // Optional 60 FPS cap on 90/120Hz screens when user chooses 60 FPS target; uncapped for Auto/90 FPS
  if(S.gfx.fps===60&&now-_lastPace<15.2)return;
  _lastPace=now;
  trackFramePerf(now);
  if(!inLobby())return prevDraw();
  const dt=Math.min(.1,(now-UI.last)/1000);
  if(!S.gfx.anim&&dt<.2)return;
  if(S.gfx.q==2&&dt<.031)return;
  UI.last=now;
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
/* settings + offline backup */
const slider=(k,t)=>row(t,`<input class="sl" type="range" min="0" max="100" value="${Math.round(S.audio[k]*100)}" data-vol="${k}" aria-label="${t}">`);
const opt=(t,label,a)=>row(t,`<button data-o="${a}">${label}</button>`);
const fpsLabel=()=>S.gfx.fps===60?'60 FPS':S.gfx.fps===90?'90 FPS (if supported)':'Auto (up to 90 FPS)';
PANELS.av=()=>show('SOUND & GRAPHICS',
  slider('engine','Engine volume')+slider('fx','Effects volume')+slider('music','Music volume')+
  opt('All sound',S.audio.mute?'Muted':'On','mute')+
  opt('Sound quality',S.audio.hq?'High':'Low','hq')+
  opt('Graphics',['High','Medium','Low'][S.gfx.q],'q')+
  opt('Adaptive resolution',S.gfx.adaptive?'On':'Off','adaptive')+
  opt('Target FPS',fpsLabel(),'fps')+
  opt('Show FPS counter',S.gfx.showFps?'On':'Off','showFps')+
  opt('Animations',S.gfx.anim?'On':'Off','anim'));
PANELS.backup=()=>show('OFFLINE SAVE BACKUP',
  `<p>Progress auto-saves on this device. Because uninstalling the APK clears private app storage, export a backup file to your <b>Documents</b> or <b>Downloads</b> folder to keep your coins, gems, unlocked cars, skins, upgrades, best times, levels, and settings safe offline.</p>`+
  (UI.backupMsg?`<p class="c">${esc(UI.backupMsg)}</p>`:'')+
  row('Export backup (.json)','<button data-o="export">Export Backup</button>')+
  row('Restore from backup (.json)','<button data-o="import">Restore Backup</button>'));
$('set').insertAdjacentHTML('beforeend','<button data-a="av">Sound &amp; graphics</button><button data-a="backup">Save Backup</button>');
$('stage').addEventListener('input',e=>{const k=e.target.dataset.vol;if(k){S.audio[k]=e.target.value/100;save();applyVolumes()}});
$('stage').addEventListener('click',e=>{const k=e.target.closest('[data-o]')?.dataset.o;if(!k)return;
  if(k==='export'){UI.backupMsg='Opening save location…';PANELS.backup();window.CRBackup?.exportBackup((ok,msg)=>{UI.backupMsg=msg;PANELS.backup()});return}
  if(k==='import'){UI.backupMsg='Select a Coast Run backup file…';PANELS.backup();window.CRBackup?.importBackup((ok,msg)=>{UI.backupMsg=msg;PANELS.backup()});return}
  if(k=='mute')$('snd').onclick();
  if(k=='hq')S.audio.hq=!S.audio.hq;
  if(k=='q'){S.gfx.q=(S.gfx.q+1)%3;UI.dynScale=1}
  if(k=='adaptive'){S.gfx.adaptive=!S.gfx.adaptive;UI.dynScale=1}
  if(k=='fps')S.gfx.fps=S.gfx.fps===0?60:S.gfx.fps===60?90:0;
  if(k=='showFps')S.gfx.showFps=!S.gfx.showFps;
  if(k=='anim')S.gfx.anim=!S.gfx.anim;
  save();applyGfx();PANELS.av()});
applyGfx();
