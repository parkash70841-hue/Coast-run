/* Coast Run — Cinema Layer:
   1. Realistic filmic car detailing (non-F1 cars) + richer trackside map details
   2. Dual-mode Nitro (Hold to boost + Double-tap Auto-Nitro) + Different-Dimension Warp VFX
   3. Automatic Passive Skills + Active Special Skills with 3D animations for every car
   4. Live Multiplayer sync so players see each other's Nitro & 3D Special Skills in real time
*/
(function(){
if(typeof THREE==='undefined'||typeof scene==='undefined'||typeof me==='undefined')return;

/* ---------- 1. Filmic Tone Mapping & Atmosphere ---------- */
try{
  R.toneMapping=THREE.ACESFilmicToneMapping;
  R.toneMappingExposure=Math.max(1.05,R.toneMappingExposure||1.0);
}catch(e){}

/* ---------- 2. Realistic Film Detailing for Cars (skip F1/open-wheel cars) ---------- */
const _detShared={
  carbon:new THREE.MeshStandardMaterial({color:0x14171f,roughness:.28,metalness:.75}),
  chrome:new THREE.MeshStandardMaterial({color:0xdde4f0,roughness:.12,metalness:.96}),
  glass:new THREE.MeshStandardMaterial({color:0x0a1322,roughness:.06,metalness:.9,transparent:true,opacity:.72}),
  ledW:new THREE.MeshBasicMaterial({color:0xf2faff}),
  ledR:new THREE.MeshBasicMaterial({color:0xff2846}),
  glowC:new THREE.MeshBasicMaterial({color:0x38e8ff,transparent:true,opacity:.9}),
  shadMat:new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.42,depthWrite:false}),
  splitter:new THREE.BoxGeometry(2.12,.09,.55),
  diffuser:new THREE.BoxGeometry(1.98,.18,.32),
  skirt:new THREE.BoxGeometry(.12,.16,2.8),
  exhaust:new THREE.CylinderGeometry(.09,.11,.36,10),
  headBar:new THREE.BoxGeometry(.52,.09,.06),
  tailBar:new THREE.BoxGeometry(1.78,.11,.06),
  wingTop:new THREE.BoxGeometry(2.08,.07,.48),
  wingStrut:new THREE.BoxGeometry(.08,.48,.22),
  fin:new THREE.BoxGeometry(.05,.24,.24),
  shadow:new THREE.PlaneGeometry(2.7,5.2),
  caliper:new THREE.BoxGeometry(.12,.22,.22)
};
const _calMat=new THREE.MeshBasicMaterial({color:0xff3b2f});

function _isF1Car(name){
  const n=String(name||'').toLowerCase();
  return n.includes('f1')||n.includes('formula')||n.includes('openwheel');
}
function addFilmDetails(carGroup,isF1){
  if(!carGroup||carGroup._filmDetailed)return;
  carGroup._filmDetailed=true;
  try{
    /* Upgrade car paint sheen for filmic specular highlights */
    if(carGroup.paint){
      if('metalness' in carGroup.paint)carGroup.paint.metalness=Math.max(carGroup.paint.metalness||0,.58);
      if('roughness' in carGroup.paint)carGroup.paint.roughness=Math.min(carGroup.paint.roughness||.5,.24);
      if('envMapIntensity' in carGroup.paint)carGroup.paint.envMapIntensity=1.5;
      carGroup.paint.needsUpdate=true;
    }
    /* Contact ground shadow under every car */
    const sh=new THREE.Mesh(_detShared.shadow,_detShared.shadMat);
    sh.rotation.x=-Math.PI/2;sh.position.set(0,.03,0);carGroup.add(sh);

    if(isF1)return; // Preserve F1 cars as-is

    const grp=new THREE.Group();
    grp.name='filmDetail';
    /* Front carbon splitter */
    const sp=new THREE.Mesh(_detShared.splitter,_detShared.carbon);sp.position.set(0,.19,-2.28);grp.add(sp);
    /* Side aero skirts */
    [-1,1].forEach(s=>{
      const sk=new THREE.Mesh(_detShared.skirt,_detShared.carbon);sk.position.set(s*1.04,.22,0);grp.add(sk);
      const ex=new THREE.Mesh(_detShared.exhaust,_detShared.chrome);ex.rotation.x=Math.PI/2;ex.position.set(s*.52,.28,2.38);grp.add(ex);
      const hb=new THREE.Mesh(_detShared.headBar,_detShared.ledW);hb.position.set(s*.68,.62,-2.36);grp.add(hb);
      const st=new THREE.Mesh(_detShared.wingStrut,_detShared.carbon);st.position.set(s*.62,1.18,2.08);grp.add(st);
      /* Subtle brake calipers */
      const cf=new THREE.Mesh(_detShared.caliper,_calMat);cf.position.set(s*.88,.38,-1.35);grp.add(cf);
      const cr=new THREE.Mesh(_detShared.caliper,_calMat);cr.position.set(s*.88,.38,1.35);grp.add(cr);
    });
    /* Rear diffuser + aero fins */
    const df=new THREE.Mesh(_detShared.diffuser,_detShared.carbon);df.position.set(0,.22,2.24);grp.add(df);
    [-.65,-.22,.22,.65].forEach(fx=>{const fn=new THREE.Mesh(_detShared.fin,_detShared.carbon);fn.position.set(fx,.26,2.36);grp.add(fn)});
    /* Full-width glowing LED rear lightbar */
    const tb=new THREE.Mesh(_detShared.tailBar,_detShared.ledR);tb.position.set(0,.78,2.32);grp.add(tb);
    /* Sculpted GT rear wing */
    const wt=new THREE.Mesh(_detShared.wingTop,_detShared.carbon);wt.position.set(0,1.42,2.14);wt.rotation.x=.08;grp.add(wt);

    carGroup.add(grp);
  }catch(e){}
}
addFilmDetails(me,_isF1Car(typeof S!=='undefined'?S.car:''));
if(Array.isArray(ai))ai.forEach(m=>addFilmDetails(m,false));

/* ---------- 3. Richer Map Detailing (Reused/Recycled Gantry Arches, Distance Boards & Reflectors) ---------- */
function makeBoardTex(label,accent){
  const cv=document.createElement('canvas');cv.width=256;cv.height=64;
  const q=cv.getContext('2d');
  q.fillStyle='#0a1222';q.fillRect(0,0,256,64);
  q.strokeStyle=accent||'#35d6ff';q.lineWidth=4;q.strokeRect(4,4,248,56);
  q.fillStyle='#fff';q.font='900 28px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';
  q.fillText(label,128,33);
  const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearFilter;return t;
}
const _gantryGeo={
  post:new THREE.BoxGeometry(.45,7.2,.45),
  beam:new THREE.BoxGeometry(16.8,.95,.55),
  strip:new THREE.BoxGeometry(16.2,.18,.62),
  ref:new THREE.BoxGeometry(.22,.55,.22)
};
const _gantryMat={
  steel:new THREE.MeshStandardMaterial({color:0x1b2232,roughness:.45,metalness:.8}),
  neon:new THREE.MeshBasicMaterial({color:0x35d6ff}),
  amber:new THREE.MeshBasicMaterial({color:0xffb830})
};
const _arches=[0,1,2,3].map(i=>{
  const G=new THREE.Group();
  [-8.2,8.2].forEach(px=>{const post=new THREE.Mesh(_gantryGeo.post,_gantryMat.steel);post.position.set(px,3.6,0);G.add(post)});
  const beam=new THREE.Mesh(_gantryGeo.beam,_gantryMat.steel);beam.position.set(0,7.1,0);G.add(beam);
  const strip=new THREE.Mesh(_gantryGeo.strip,i%2?_gantryMat.amber:_gantryMat.neon);strip.position.set(0,6.68,0);G.add(strip);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.2),new THREE.MeshBasicMaterial({map:makeBoardTex(['COAST RUN','NITRO ZONE','APEX RUN','SPEEDWAY'][i],i%2?'#ffb830':'#35d6ff'),side:THREE.DoubleSide}));
  sign.position.set(0,7.22,.32);G.add(sign);
  G.visible=false;scene.add(G);return G;
});
const _reflectors=[...Array(18)].map((_,i)=>{
  const G=new THREE.Group();
  [-1.28,1.28].forEach(lx=>{
    const m=new THREE.Mesh(_gantryGeo.ref,i%2?_gantryMat.neon:_gantryMat.amber);
    m.position.set(lx*6,.55,0);G.add(m);
  });
  G.visible=false;scene.add(G);return G;
});
const _archSpacing=260;

/* ---------- 4. "Different Dimension" Nitro Warp Tunnel + Skill 3D VFX Pool ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#warp-fx{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .22s ease;overflow:hidden}
#warp-fx.on{opacity:1}
#warp-fx .wv-vig{position:absolute;inset:0;background:radial-gradient(circle at 50% 52%,transparent 34%,rgba(56,214,255,.16) 62%,rgba(168,85,247,.38) 84%,rgba(236,72,153,.46) 100%);mix-blend-mode:screen}
#warp-fx .wv-lines{position:absolute;inset:-25%;background:repeating-conic-gradient(from 0deg at 50% 52%,rgba(92,242,255,0) 0deg 6deg,rgba(92,242,255,.28) 6.3deg 7deg,rgba(168,85,247,0) 7.4deg 14deg,rgba(236,72,153,.24) 14.3deg 15deg);animation:wvSpin .9s linear infinite}
@keyframes wvSpin{from{transform:scale(1) rotate(0deg)}to{transform:scale(1.18) rotate(12deg)}}
#warp-fx .wv-ring{position:absolute;left:50%;top:52%;width:40vmax;height:40vmax;margin:-20vmax 0 0 -20vmax;border-radius:50%;border:3px solid rgba(92,242,255,.55);box-shadow:0 0 28px rgba(168,85,247,.55);animation:wvRing .68s ease-out infinite}
#warp-fx .wv-ring:nth-child(3){animation-delay:.34s;border-color:rgba(236,72,153,.55)}
@keyframes wvRing{from{transform:scale(.2);opacity:.95}to{transform:scale(2.4);opacity:0}}
#nitro.auto-on{box-shadow:0 0 22px #5cf2ff,0 0 40px #a855f7,inset 0 0 14px #fff!important;animation:nPulse .7s ease-in-out infinite}
@keyframes nPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
#cr-auto-badge{position:fixed;right:24px;bottom:112px;z-index:11;padding:3px 9px;border-radius:999px;font-size:9px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;background:linear-gradient(90deg,#35d6ff,#a855f7);color:#fff;box-shadow:0 0 14px #35d6ff88;pointer-events:none;display:none}
#cr-skill-btn{position:fixed;right:28px;bottom:140px;z-index:11;min-width:86px;padding:9px 12px;border-radius:12px;border:1.5px solid #ffd23f99;background:linear-gradient(135deg,#191230ee,#0a1728ee);color:#fff;font-size:10px;font-weight:900;letter-spacing:.9px;text-transform:uppercase;box-shadow:0 6px 18px #00000077;display:none;cursor:pointer;text-align:center}
#cr-skill-btn.ready{border-color:#5cf2ff;box-shadow:0 0 20px #35d6ff88,0 6px 18px #00000077;animation:nPulse 1.3s ease-in-out infinite}
#cr-skill-btn small{display:block;font-size:8px;color:#9edfff;font-weight:700;letter-spacing:.6px;margin-top:2px}
#cr-skill-toast{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:14;padding:7px 16px;border-radius:999px;background:rgba(10,16,32,.9);border:1.5px solid #5cf2ff;color:#fff;font-size:13px;font-weight:900;letter-spacing:1.6px;text-transform:uppercase;font-style:italic;pointer-events:none;opacity:0;transition:opacity .25s ease;box-shadow:0 0 22px #35d6ff66}
#cr-skill-toast.on{opacity:1}
</style>`);

document.body.insertAdjacentHTML('beforeend',
  `<div id="warp-fx"><div class="wv-vig"></div><div class="wv-lines"></div><div class="wv-ring"></div><div class="wv-ring"></div></div>`+
  `<div id="cr-auto-badge">AUTO NITRO</div>`+
  `<button id="cr-skill-btn" type="button">SKILL<small>READY</small></button>`+
  `<div id="cr-skill-toast"></div>`
);
const _warpEl=$('warp-fx'),_autoBadge=$('cr-auto-badge'),_skillBtn=$('cr-skill-btn'),_toastEl=$('cr-skill-toast');
let _toastTimer=0;
function _toast(text,color){
  if(!_toastEl)return;
  _toastEl.textContent=text;
  _toastEl.style.borderColor=color||'#5cf2ff';
  _toastEl.classList.add('on');
  clearTimeout(_toastTimer);
  _toastTimer=setTimeout(()=>_toastEl.classList.remove('on'),1400);
}

/* 3D Dimensional Warp Rings around player car when nitro is active */
const _warpRings=[0,1,2,3].map(i=>{
  const geo=new THREE.TorusGeometry(2.6+i*.25,.07,8,28);
  const mat=new THREE.MeshBasicMaterial({color:i%2?0xec4899:0x38f2ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const m=new THREE.Mesh(geo,mat);
  m.visible=false;scene.add(m);return {m,mat,p:i*.25};
});

/* 3D Special Skill Aura attached to any car (me OR remote rivals) */
const CAR_SKILLS={
  Sunburst:{name:'Solar Flare',col:0xffb830,hex:'#ffb830',dur:4.5,cd:16,passive:'Solar Recharge',type:'flare'},
  Comet:{name:'Ion Dash',col:0x38e8ff,hex:'#38e8ff',dur:4.2,cd:15,passive:'Hyper Core',type:'dash'},
  Viper:{name:'Overdrive',col:0xff2e54,hex:'#ff2e54',dur:4.8,cd:16,passive:'Apex Grip',type:'helix'},
  Titan:{name:'Force Shield',col:0x34f596,hex:'#34f596',dur:5.5,cd:18,passive:'Juggernaut',type:'shield'},
  Phantom:{name:'Phase Shift',col:0xa855f7,hex:'#a855f7',dur:4.6,cd:17,passive:'Ghost Draft',type:'phase'},
  Nova:{name:'Singularity',col:0x60f8ff,hex:'#60f8ff',dur:5.0,cd:17,passive:'Hyper Core',type:'portal'},
  Raptor:{name:'Sky Overdrive',col:0xc084fc,hex:'#c084fc',dur:4.8,cd:15,passive:'Apex Surge',type:'helix'},
  Bulldog:{name:'Titan Ram',col:0xff6b35,hex:'#ff6b35',dur:4.6,cd:16,passive:'Juggernaut',type:'shield'},
  Mammoth:{name:'Earthquake',col:0xa3e635,hex:'#a3e635',dur:5.0,cd:17,passive:'Solar Recharge',type:'flare'},
  Wraith:{name:'Void Phase',col:0x94a3b8,hex:'#94a3b8',dur:4.8,cd:16,passive:'Ghost Draft',type:'phase'},
  Pulsar:{name:'Blink Portal',col:0x2dd4bf,hex:'#2dd4bf',dur:4.4,cd:15,passive:'Hyper Core',type:'portal'},
  Rhino:{name:'Shockwave',col:0xe2e8f0,hex:'#e2e8f0',dur:5.2,cd:18,passive:'Juggernaut',type:'flare'}
};
function _getSkillDef(carName){return CAR_SKILLS[carName]||CAR_SKILLS.Sunburst}

function _attachSkillRig(carGroup){
  if(carGroup._skRig)return carGroup._skRig;
  const g=new THREE.Group();g.visible=false;
  /* Outer energy ring (flare / dash / portal) */
  const ringMat=new THREE.MeshBasicMaterial({color:0x38e8ff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,.14,10,32),ringMat);
  ring.rotation.x=Math.PI/2;ring.position.y=.6;g.add(ring);
  /* Second tilted ring (helix / portal) */
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(1.95,.09,8,28),ringMat);
  ring2.position.y=1.1;g.add(ring2);
  /* Shield / phase dome */
  const domeMat=new THREE.MeshBasicMaterial({color:0x34f596,transparent:true,opacity:.26,wireframe:true,blending:THREE.AdditiveBlending,depthWrite:false});
  const dome=new THREE.Mesh(new THREE.SphereGeometry(2.35,14,10),domeMat);
  dome.scale.set(.95,.68,1.35);dome.position.y=.9;g.add(dome);
  /* Remote nitro flame cone */
  const flameMat=new THREE.MeshBasicMaterial({color:0x38e8ff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.42,2.2,8),flameMat);
  flame.rotation.x=Math.PI/2;flame.position.set(0,.42,3.4);flame.visible=false;carGroup.add(flame);

  carGroup.add(g);
  return carGroup._skRig={g,ring,ring2,ringMat,dome,domeMat,flame,t:0,dur:0,type:'flare'};
}
_attachSkillRig(me);
if(Array.isArray(ai))ai.forEach(m=>_attachSkillRig(m));

function _triggerSkillVfx(carGroup,carName){
  const rig=_attachSkillRig(carGroup);
  const def=_getSkillDef(carName);
  rig.t=def.dur;rig.dur=def.dur;rig.type=def.type;
  rig.ringMat.color.setHex(def.col);
  rig.domeMat.color.setHex(def.col);
  rig.g.visible=true;
}
function _stepSkillVfx(carGroup,dt,nitroOn){
  const rig=carGroup&&carGroup._skRig;if(!rig)return;
  if(rig.flame)rig.flame.visible=!!(nitroOn&&run&&!paused);
  if(rig.flame&&rig.flame.visible)rig.flame.scale.set(1,1,.75+Math.random()*.6);
  if(rig.t<=0){rig.g.visible=false;return}
  rig.t=Math.max(0,rig.t-dt);
  const p=1-rig.t/Math.max(.1,rig.dur);
  const k=performance.now()/1000;
  rig.g.visible=true;
  rig.ring.rotation.z=k*7;
  rig.ring2.rotation.x=k*5;rig.ring2.rotation.y=k*6;
  if(rig.type==='flare'){
    const sc=.8+p*2.6;rig.ring.scale.set(sc,sc,sc);rig.ring.position.y=.6;rig.dome.visible=false;rig.ring2.visible=true;
    rig.ringMat.opacity=Math.max(0,(1-p)*.95);
  }else if(rig.type==='shield'||rig.type==='phase'){
    rig.ring.scale.set(1,1,1);rig.dome.visible=true;rig.ring2.visible=rig.type==='phase';
    rig.dome.rotation.y=k*2.5;
    rig.domeMat.opacity=.22+.14*Math.sin(k*12);
    rig.ringMat.opacity=.75;
  }else{
    const pulse=1+.2*Math.sin(k*18);rig.ring.scale.set(pulse,pulse,pulse);rig.dome.visible=false;rig.ring2.visible=true;
    rig.ringMat.opacity=.88;
  }
}

/* ---------- 5. Dual-Mode Nitro: HOLD to Boost + DOUBLE-TAP Auto-Nitro ---------- */
let _autoNitro=false,_holdNitro=false,_lastTap=0,_mySkillT=0,_mySkillCd=0,_mySkillType='';
function _setHold(on){
  _holdNitro=!!on;
  if(on){
    const now=performance.now();
    if(now-_lastTap<420&&nitro>2){
      _autoNitro=!_autoNitro;
      if(_autoNitro)_toast('AUTO NITRO LOCKED','#5cf2ff');
      else _toast('AUTO NITRO OFF','#9bb5d4');
      _lastTap=0;
    }else{
      _lastTap=now;
    }
  }
}
const _nb=$('nitro');
if(_nb){
  _nb.onpointerdown=e=>{e.preventDefault();_setHold(true)};
  _nb.onpointerup=_nb.onpointerleave=_nb.onpointercancel=e=>{e&&e.preventDefault();_setHold(false)};
}
addEventListener('keydown',e=>{
  if(e.repeat)return;
  if(e.key==='Shift'||e.code==='KeyN')_setHold(true);
  if(e.code==='KeyE'||e.code==='KeyF')activateCarSkill();
});
addEventListener('keyup',e=>{
  if(e.key==='Shift'||e.code==='KeyN')_setHold(false);
});

/* ---------- 6. Active Special Skill Activation + Multiplayer Broadcast ---------- */
function activateCarSkill(){
  if(!run||paused||cd>0||(typeof AR!=='undefined'&&AR.on))return;
  if(_mySkillCd>0)return;
  const def=_getSkillDef(S.car);
  _mySkillT=def.dur;
  _mySkillCd=def.cd;
  _mySkillType=def.type;
  _triggerSkillVfx(me,S.car);
  _toast(def.name.toUpperCase()+'!',def.hex);
  if(def.type==='flare')nitro=Math.min(100,nitro+45);
  if(def.type==='dash'||def.type==='portal')v=Math.min(420,v+55);
  try{if(typeof sfx==='function')sfx(def.type==='shield'?320:640,.55,.22,'sawtooth',0,'fx',1400)}catch(e){}
  if(typeof NET!=='undefined'&&NET.racing&&typeof send==='function'){
    send({t:'sk',id:NET.me,car:S.car});
  }
}
if(_skillBtn)_skillBtn.onclick=e=>{e.preventDefault();activateCarSkill()};

/* Hook NET so players see each other's NITRO & 3D SPECIAL SKILLS in real time! */
if(typeof NET!=='undefined'){
  const _origRace=race;
  race=function(...args){
    _origRace(...args);
    /* Upgrade periodic packet to include live nitro state (nt: 0/1) */
    clearInterval(NET.timer);
    NET.timer=setInterval(()=>{
      if(NET.racing&&!NET.done){
        send({t:'s',id:NET.me,d,v:(paused||cd>0)?0:v,x,nt:(boost&&nitro>0)?1:0});
      }
    },66);
  };
  const _origApply=apply;
  apply=function(m){
    if(m&&m.t==='s'){
      const r=rivals.find(r=>r.id===m.id);
      if(r)r.netNt=!!m.nt;
    }
    if(m&&m.t==='sk'){
      const idx=rivals.findIndex(r=>r.id===m.id);
      if(idx>=0&&ai[idx]){
        _triggerSkillVfx(ai[idx],m.car||'Sunburst');
        _toast((rivals[idx].n||'Rival')+': '+_getSkillDef(m.car).name.toUpperCase(),_getSkillDef(m.car).hex);
      }
      return;
    }
    _origApply(m);
  };
  const _origHost=onHost;
  onHost=function(c,m){
    if(m&&m.t==='sk'&&NET.conns.includes(c)&&NET.players[c.peer]){
      m.id=c.peer;send(m,c);apply(m);return;
    }
    _origHost(c,m);
  };
  const _origGuest=onGuest;
  onGuest=function(m){
    if(m&&m.t==='sk'){apply(m);return}
    _origGuest(m);
  };
}

/* ---------- 7. Frame Update: Dual Nitro + Passive Skills + Active Skill Buffs ---------- */
let _prevDt=0.016;
const _updC=update;
update=function(dt){
  _prevDt=dt;
  if(typeof AR!=='undefined'&&AR.on)return _updC(dt);

  /* Dual-mode nitro: active when holding OR double-tap Auto-Nitro is locked */
  if(nitro<=1)_autoNitro=false;
  boost=(_holdNitro||_autoNitro)&&nitro>0;
  if(typeof armed!=='undefined')armed=_autoNitro;

  const def=_getSkillDef(S.car);
  /* Automatic passive skill bonus */
  if(run&&!paused&&cd<=0){
    if(def.passive==='Hyper Core')nitro=Math.min(100,nitro+dt*4.5);
    if(def.passive==='Solar Recharge')nitro=Math.min(100,nitro+dt*2.4);
  }

  /* Active special skill buffs */
  const preV=v,preHits=typeof hits!=='undefined'?hits:0;
  _mySkillCd=Math.max(0,_mySkillCd-dt);
  _mySkillT=Math.max(0,_mySkillT-dt);
  const topBase=CARS&&CARS[0]?CARS[0][2]:260;
  if(_mySkillT>0&&CARS&&CARS[0]){
    if(_mySkillType==='dash'||_mySkillType==='portal'||_mySkillType==='helix')CARS[0][2]=topBase+65;
  }
  _updC(dt);
  if(CARS&&CARS[0])CARS[0][2]=topBase;

  /* Shield / Phase protects against crash slowdown! */
  if(_mySkillT>0&&(_mySkillType==='shield'||_mySkillType==='phase')){
    if(typeof hits!=='undefined'&&hits>preHits){v=Math.max(v,preV);hits=preHits}
  }
  /* Juggernaut passive softens crash slowdown */
  if(def.passive==='Juggernaut'&&typeof hits!=='undefined'&&hits>preHits){
    v=Math.max(v,preV*.72);
  }
};

/* ---------- 8. Frame Draw: Dimension Warp + Track Details + Live Skill/Nitro Sync ---------- */
const _drawC=draw;
draw=function(){
  const inRace=!!(run&&!(typeof AR!=='undefined'&&AR.on));
  const nitroNow=!!(inRace&&!paused&&boost&&nitro>0);

  /* Update recycled map gantry arches & reflectors */
  for(let i=0;i<_arches.length;i++){
    const G=_arches[i];
    if(!inRace){G.visible=false;continue}
    const z=((((i*_archSpacing-d)%(_archSpacing*_arches.length))+(_archSpacing*_arches.length))%(_archSpacing*_arches.length))-20;
    G.visible=z>-12&&z<280;
    if(G.visible)place(G,0,z);
  }
  for(let i=0;i<_reflectors.length;i++){
    const G=_reflectors[i];
    if(!inRace){G.visible=false;continue}
    const z=((((i*18-d)%324)+324)%324)-10;
    G.visible=z>-6&&z<220;
    if(G.visible)place(G,0,z);
  }

  /* "Different Dimension" nitro warp rings around player */
  for(let i=0;i<_warpRings.length;i++){
    const w=_warpRings[i];
    if(nitroNow){
      w.p=(w.p+_prevDt*2.4)%1;
      w.m.visible=true;
      w.m.position.set(x*6,1.15,-10+w.p*22);
      const sc=.65+w.p*1.15;
      w.m.scale.set(sc,sc,1);
      w.m.rotation.z=performance.now()/400+i;
      w.mat.opacity=Math.sin(w.p*Math.PI)*.72;
    }else{
      w.m.visible=false;
    }
  }

  /* Step player & rival 3D skill + remote nitro flame animations */
  _stepSkillVfx(me,_prevDt,nitroNow);
  if(Array.isArray(ai)){
    for(let i=0;i<ai.length;i++){
      const r=rivals[i];
      _stepSkillVfx(ai[i],_prevDt,!!(r&&r.netNt));
    }
  }

  /* UI updates for Dimension Warp overlay, AUTO badge, and SKILL button */
  if(_warpEl)_warpEl.classList.toggle('on',nitroNow);
  if(_nb)_nb.classList.toggle('auto-on',inRace&&_autoNitro);
  if(_autoBadge)_autoBadge.style.display=(inRace&&_autoNitro)?'block':'none';
  if(_skillBtn){
    _skillBtn.style.display=inRace?'block':'none';
    if(inRace){
      const def=_getSkillDef(S.car);
      const rdy=_mySkillCd<=0;
      _skillBtn.classList.toggle('ready',rdy);
      _skillBtn.innerHTML=esc(def.name)+`<small>${rdy?'TAP TO USE':Math.ceil(_mySkillCd)+'S CD'}</small>`;
    }
  }

  if(typeof _updateNetTags==='function')_updateNetTags();
  _drawC();
};

/* Clean reset when starting or returning to lobby */
const _startC=start;
start=function(){_autoNitro=_holdNitro=false;_mySkillT=_mySkillCd=0;_startC()};
const _lobbyC=lobby;
lobby=function(){_autoNitro=_holdNitro=false;_mySkillT=_mySkillCd=0;if(_warpEl)_warpEl.classList.remove('on');if(_skillBtn)_skillBtn.style.display='none';if(_autoBadge)_autoBadge.style.display='none';_lobbyC()};
})();
