/* F1 models, throttle, skills, damage, showroom previews and finish transition. */
/* ---------- F1 cars: rebuild every existing car in place ---------- */
const carbonM=mat('#14161a',.45,.5),tyre=mat('#0b0b0d',.9),rimM=mat('#c9ced8',.2,1),helmet=mat('#f2f2f2',.25,.3),crackM=new THREE.MeshBasicMaterial({color:0x050505});
function f1(G){G.children.slice().forEach(o=>G.remove(o));const p=G.paint,B=(w,h,d,m,x,y,z)=>mesh(Box(w,h,d),m,x,y,z,G);
  profile([[-2.1,.32],[1.2,.3],[2.55,.34],[2.55,.45],[1.5,.66],[.55,.84],[-.2,.66],[-.75,1.1],[-1.25,1.08],[-2.1,.62]],.56,p,G,.07);
  [-.62,.62].forEach(x=>{B(.55,.34,1.7,p,x,.5,.45);B(.45,.2,.1,carbonM,x,.55,-.43)});
  B(2.3,.07,.55,carbonM,0,.24,-2.5);B(2.1,.05,.3,p,0,.36,-2.38);[-1.15,1.15].forEach(x=>B(.07,.32,.7,p,x,.35,-2.45));
  B(1.9,.08,.5,p,0,1.28,2);B(1.9,.06,.3,carbonM,0,1.08,2.08);[-.96,.96].forEach(x=>B(.07,.7,.65,carbonM,x,1.03,2));B(.12,.7,.3,carbonM,0,.75,1.95);
  B(1.3,.1,2.6,carbonM,0,.24,.35);B(.3,.12,.08,tail,0,.55,2.2);
  const _hg=f1._hg||(f1._hg=new THREE.SphereGeometry(.2,12,10)),_haloG=f1._haloG||(f1._haloG=new THREE.TorusGeometry(.34,.045,7,18,Math.PI*1.5)),_wGeo=f1._wGeo||(f1._wGeo=new Map());
  mesh(_hg,helmet,0,.92,.12,G);const halo=mesh(_haloG,carbonM,0,1.08,.08,G);halo.rotation.set(Math.PI/2,0,-Math.PI/4*5+Math.PI);B(.06,.34,.06,carbonM,0,.95,-.27);
  G.wheels=[];[-1,1].forEach(s=>[[-1.55,.3],[1.45,.48]].forEach(([z,wd])=>{const w=new THREE.Group();w.position.set(s*1.08,.45,z);G.add(w);
    [[.45,wd,tyre],[.27,wd+.02,rimM],[.08,wd+.08,carbonM]].forEach(a=>{const gk=a[0]+'_'+a[1];let cg=_wGeo.get(gk);if(!cg){cg=new THREE.CylinderGeometry(a[0],a[0],a[1],16);_wGeo.set(gk,cg)}mesh(cg,a[2],0,0,0,w).rotation.z=Math.PI/2});
    for(let k=0;k<3;k++)mesh(Box(wd+.04,.5,.06),tyre,0,0,0,w).rotation.x=k*Math.PI/3;G.wheels.push(w);[.52,.34].forEach(y=>B(.8,.035,.05,carbonM,s*.6,y,z))}))}
[me,show3,ghost,...traffic,...ai].forEach(f1);flames.forEach(f=>{f.position.set(f.position.x*.4,.45,2.75);me.add(f)});
ghost.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.45;o.castShadow=false}});
/* crack decals that appear on the body as damage grows */
const cracks=[[0,.93,-.55],[.62,.69,.1],[-.62,.69,.7],[.3,.7,-1],[-.3,.62,-1.4],[0,1.34,2],[.62,.69,.95],[-.62,.69,.15],[.4,1.34,2],[0,.55,-2]].map(([x_,y,z])=>{const g=new THREE.Group();g.position.set(x_,y,z);me.add(g);
  let X=0,Z=0;for(let i=0;i<5;i++){const a=Math.random()*6.3,l=.12+Math.random()*.12,m=new THREE.Mesh(Box(l,.012,.022),crackM);m.position.set(X+Math.cos(a)*l/2,0,Z+Math.sin(a)*l/2);m.rotation.y=-a;g.add(m);X+=Math.cos(a)*l;Z+=Math.sin(a)*l;if(i==2)X=Z=0}return g});
/* crash barriers along both sides */
const railM=mat('#9aa1ad',.35,.8),stripeM=mat('#c8202c',.5);
segs.forEach((G,i)=>[-9.7,9.7].forEach(X=>{mesh(Box(.35,.7,5.2),railM,X,.4,0,G);mesh(Box(.37,.14,2.4),i%2?stripeM:white,X,.6,0,G)}));
/* ---------- skills ---------- */
const SKILLS={Sunburst:['Repair','Fixes all damage'],Comet:['Overdrive','4 s of extra speed and free nitro'],Viper:['Shockwave','Clears traffic and slows AI rivals'],Titan:['Ram','6 s: smash through cars without damage'],Phantom:['Phase','5 s: drive straight through cars'],Nova:['Blink','Jump 80 m forward']};
let charge=0,dmg=0,active=0,safe=0,wallT=0,gas=false;
const sfx=(...a)=>{if(typeof tone==='function')tone(...a)},boom=(f,t,l,g)=>{if(typeof whoosh==='function')whoosh(f,t,l,g,'lowpass')};
const say=(t,ms=900)=>{$('note').textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>$('note').textContent='',ms)};
function useSkill(){if(!run||paused||cd>0||charge<100)return;charge=0;const k=SKILLS[S.car][0];say(k.toUpperCase()+'!',1200);sfx(220,.6,.25,'sawtooth',0,'fx',1400);
  if(k=='Repair'){dmg=0;burst(-1,'#7dff8a',40)}
  if(k=='Overdrive'){active=3.5;nitro=Math.min(100,nitro+35)}
  if(k=='Shockwave'){cars.forEach((o,i)=>{if(o.z<120){cars[i]=spawn(260+i*60)}});rivals.forEach(r=>{if(!r.id&&!r.T&&Math.abs(r.d-d)<90)r.v*=.4});burst(-3,'#63e6ff',90);boom(3000,90,.8,.5)}
  if(k=='Ram')active=6;if(k=='Phase')active=5;
  if(k=='Blink'){burst(-1,'#c58aff',60);d=Math.min(len-1,d+80);burst(-1,'#c58aff',60)}}
function hurt(n){if(safe>0)return;dmg=Math.min(100,dmg+n*(1.3-RIDES[S.car][7]*.07));$('crack').classList.remove('hit');void $('crack').offsetWidth;$('crack').classList.add('hit');
  if(dmg<100)return;burst(-1,'#ff7a1a',120);burst(-1,'#ffd23f',60);for(let i=0;i<30;i++)smoke.emit(x*6+rnd(2),.6,0,rnd(5),Math.random()*4,rnd(5),1,1.6,'#2a2a2a');boom(2500,60,1.2,.7);
  d=Math.max(0,d-1);v=40;x=Math.max(-.8,Math.min(.8,x));dmg=0;safe=2;cars.forEach((o,i)=>{if(Math.abs(o.z)<30)cars[i]=spawn(200+i*50)});say('DESTROYED! Respawned',1300)}
const updF=update;update=function(dt){if(cd>0)return updF(dt);
  safe-=dt;wallT-=dt;if(active>0)active-=dt;const k=SKILLS[S.car][0],on=active>0,C=CARS[0],top=C[2],n=boost&&nitro>0,go=gas||keys.ArrowUp||keys.w,brk=braking||keys.ArrowDown;
  if(on&&k=='Overdrive'){C[2]=top+45}else if(!go&&!n&&!brk)C[2]=Math.max(0,v-42/(C[4]||.3));
  const pass=safe>0||(on&&(k=='Phase'||k=='Ram'));
  if(!update._lanes){update._lanes=[];update._snap=[]}
  const lanes=update._lanes,now=update._snap;lanes.length=cars.length;now.length=cars.length;
  for(let i=0;i<cars.length;i++){lanes[i]=cars[i].lane;now[i]=cars[i]}
  if(on&&k=='Ram')for(let i=0;i<cars.length;i++){const o=cars[i];if(o.z<7&&o.z>0&&Math.abs(o.lane-x)<.45){burst(-3,'#ffb347',50);boom(1500,100,.4,.4);cars[i]=spawn(240);lanes[i]=cars[i].lane}}
  if(pass){for(let i=0;i<cars.length;i++)cars[i].lane=9;bump=1}
  const h=hits;updF(dt);C[2]=top;
  if(pass)for(let i=0;i<cars.length;i++){if(cars[i]===now[i])cars[i].lane=lanes[i]}
  if(!run)return;
  if(hits>h){charge=Math.min(100,charge+34*(hits-h));hurt(22);if(charge>=100)say('SKILL READY',1000)}
  if(Math.abs(x)>=1.38){const side=Math.sign(x);if(wallT<=0&&!pass&&v>25){wallT=.6;hurt(8+v*.08);v*=.8;boom(1600,150,.45,.45);for(let i=0;i<25;i++)glow.emit(x*6+side,.7,rnd(2),-side*Math.random()*6,Math.random()*4,4+rnd(4),.5,.3,'#ffb347',12)}x=side*(pass?1.36:1.3)}
  if(dmg>55&&Math.random()<dt*(dmg/6))smoke.emit(x*6+rnd(.5),.9,-.3,rnd(1),2,v/20,.8,1.1,dmg>80?'#222':'#888')};
/* ---------- controls and HUD ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#gas{right:22px;bottom:12px;width:82px;height:82px;background:radial-gradient(#3ddc84,#0b3b22cc);border-color:#8dffc0;color:#fff;font-weight:700}
#nitro{right:28px!important;bottom:104px!important}#brake{right:118px!important}
#skill{right:118px;bottom:96px;font-size:10px;line-height:1.1;color:#fff;border:0;background:radial-gradient(#171033 55%,#0000 57%),conic-gradient(#c58aff var(--c,0%),#ffffff30 0)}
#skill.ready{animation:rd .6s infinite alternate;background:radial-gradient(#7a2cff 55%,#fff 57%)}@keyframes rd{to{transform:scale(1.1)}}
#flash:empty{display:none}
#dmg{position:absolute;left:142px;top:44px;width:110px;font-size:11px;letter-spacing:2px;text-shadow:0 1px 2px #000}#dmg i{display:block;height:8px;border:1px solid #fff8;border-radius:4px;background:linear-gradient(90deg,#3ddc84,#ffd23f,#ff3b3b) left/110px no-repeat}#dmg b{display:block;height:100%;margin-left:auto;background:#0b0f18}
#note{position:absolute;left:0;right:0;top:44%;text-align:center;font:italic 700 30px 'Chakra Petch',sans-serif;text-shadow:0 0 14px #000,0 3px 0 #000;pointer-events:none}
#crack{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;stroke:#eaf6ff;stroke-width:1.2;fill:none}#crack.hit{animation:hit .35s}@keyframes hit{20%{transform:translate(-7px,4px)}40%{transform:translate(6px,-3px)}70%{transform:translate(-3px,1px)}}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}.card{background:#ffffff0a;border:1px solid #ffffff1f;border-radius:4px;padding:8px;text-align:center}.card.on{border-color:#35d6ff;background:#35d6ff18}.card img{width:100%;display:block;margin:4px 0}.card small{display:block;min-height:28px;color:#c9b6ff}
#fin{position:absolute;inset:0;z-index:20;overflow:hidden;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#05070ce6;font-family:'Chakra Petch',sans-serif;animation:finout 2.8s forwards}
#fin h1{margin:0;font-size:64px;font-style:italic;letter-spacing:8px;color:#fff;animation:slam .5s .25s both}#fin p{font-size:30px;color:#ffd23f;margin:4px;animation:slam .5s .55s both}
#fin .flag{position:absolute;left:0;width:200%;height:44px;background:repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0/44px 44px;animation:flag 2.8s linear}#fin .flag:first-child{top:0}#fin .flag:nth-child(2){bottom:0;animation-direction:reverse}
#fin s{position:absolute;top:-20px;width:8px;height:14px;animation:fall 2.2s .3s linear both}
@keyframes finout{0%{clip-path:inset(0 100% 0 0)}12%,80%{clip-path:inset(0)}100%{clip-path:inset(0 0 0 100%);visibility:hidden}}@keyframes slam{from{opacity:0;transform:scale(2.6)}}@keyframes flag{to{transform:translateX(-440px)}}@keyframes fall{to{transform:translateY(460px) rotate(720deg)}}
</style>`);
const crackLines=[[0,0,1,1],[100,0,-1,1],[0,100,1,-1],[100,100,-1,-1]].map(([X,Y,sx,sy])=>{let p='';for(let b=0;b<4;b++){let a=X,c_=Y;p+=`M${a} ${c_}`;for(let i=0;i<5;i++){a+=sx*(2+Math.random()*(b+1)*2);c_+=sy*(2+Math.random()*(4-b)*3);p+=`L${a.toFixed(1)} ${c_.toFixed(1)}`}}return p}).join('');
$('map').insertAdjacentHTML('afterend',`<svg id="crack" viewBox="0 0 100 100" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="${crackLines}"/></svg><div id="dmg">DAMAGE<i><b></b></i></div><div id="note"></div><button class="pad" id="gas">GAS</button><button class="pad" id="skill">SKILL</button>`);
hold('gas',o=>gas=!!o);$('skill').onpointerdown=e=>{e.preventDefault();useSkill()};addEventListener('keydown',e=>{if(e.key===' '||e.key==='e')useSkill()});
const hudF=hud;hud=function(on){hudF(on);for(const i of['gas','skill','dmg','crack','note'])$(i).style.display=on?'':'none'};
const _crackEl=$('crack'),_dmgBar=$('dmg').querySelector('b'),_skillEl=$('skill'),_fHud={dmg:-1,ch:-1,sk:''};
const drawF=draw;draw=function(){drawF();if(inLobby())return;
  const rd=Math.round(dmg),rc=Math.round(charge),skName=SKILLS[S.car][0];
  if(_fHud.dmg!==rd){_fHud.dmg=rd;for(let i=0;i<cracks.length;i++)cracks[i].visible=dmg>10+i*8.5;_crackEl.style.opacity=dmg>35?(dmg-35)/70:0;_dmgBar.style.width=(100-rd)+'%'}
  me.visible=!(safe>0&&(performance.now()/90|0)%2);
  if(_fHud.ch!==rc){_fHud.ch=rc;_skillEl.style.setProperty('--c',rc+'%');_skillEl.classList.toggle('ready',rc>=100)}
  if(_fHud.sk!==skName){_fHud.sk=skName;_skillEl.textContent=skName}
  if(active>0&&SKILLS[S.car][0]=='Ram'&&Math.random()<.6)glow.emit(x*6+rnd(2.6),.3+Math.random(),-2.4,0,1,4,.3,.6,'#ffb347');
  me.scale.setScalar(active>0&&SKILLS[S.car][0]=='Ram'?1.18:1);if(active>0&&SKILLS[S.car][0]=='Phase')me.visible=(performance.now()/50|0)%3>0};
const startF=start;start=function(){charge=dmg=active=safe=wallT=0;gas=false;$('fin')?.remove();startF()};
const lobbyF=lobby;lobby=function(){$('fin')?.remove();me.visible=true;me.scale.setScalar(1);dmg=0;lobbyF();$('car3').insertAdjacentHTML('beforeend',`<div style="margin-top:4px;color:#c9b6ff">Skill: ${SKILLS[S.car][0]}</div>`)};
/* ---------- finish transition ---------- */
const finF=finish;finish=function(){const p=place_(),n=rivals.length+1;gas=false;finF();$('note').textContent='';
  $('stage').insertAdjacentHTML('beforeend',`<div id="fin"><div class="flag"></div><div class="flag"></div><h1>${p==1&&n>1?'WINNER':'FINISH'}</h1><p>Position ${p} of ${n} · ${time.toFixed(2)} s</p>${[...Array(40)].map((_,i)=>`<s style="left:${Math.random()*100}%;background:hsl(${i*47},90%,60%);animation-delay:${Math.random()*.8}s"></s>`).join('')}</div>`);setTimeout(()=>$('fin')?.remove(),2900)};
/* ---------- garage and skins with car pictures and prices ---------- */
const shot=new THREE.Scene();shot.background=new THREE.Color(0x121826);shot.environment=scene.environment;
const model=makeCar('#ffffff');scene.remove(model);f1(model);shot.add(model);model.rotation.y=2.25;
const sl=new THREE.DirectionalLight(0xffffff,1.6);sl.position.set(4,8,6);shot.add(sl);
const scam=new THREE.PerspectiveCamera(30,2,.1,60),pics={};
function picture(car,paint){const key_=car+'|'+paint;if(pics[key_])return pics[key_];dress(model,paint,RIDES[car][2]);
  scam.aspect=W/H;const far=Math.max(1,1.9/scam.aspect);scam.position.set(0,2.7*far,6.8*far);scam.lookAt(0,.4,0);scam.updateProjectionMatrix();R.toneMappingExposure=.9;R.setRenderTarget(null);R.render(shot,scam);
  const o=picture._c||(picture._c=Object.assign(document.createElement('canvas'),{width:240,height:128})),ctx=picture._ctx||(picture._ctx=o.getContext('2d'));const sw=Math.min(c.width,c.height*1.875),sh=sw/1.875;ctx.drawImage(c,(c.width-sw)/2,(c.height-sh)/2,sw,sh,0,0,240,128);return pics[key_]=o.toDataURL('image/jpeg',.8)}
const card=(on,title,img,info,action)=>`<div class="card${on?' on':''}"><b>${title}</b><img alt="${title}" src="${img}"><div>${action}</div>${info}</div>`;
PANELS.shop=()=>show('GARAGE',`<p>${money(S.coins)} and ${money(S.gems,'gems')}</p><div class="cards">`+Object.entries(RIDES).map(([k,a])=>card(S.car==k,k,picture(k,'Factory'),`<small>${SKILLS[k][0]}: ${SKILLS[k][1]}</small>${bars(a)}`,
  S.car==k?'Selected':S.cars.includes(k)?xb('Select','ride:'+k):xb('Buy · '+a[0]+' '+a[1],'ride:'+k))).join('')+'</div>'+
  Object.entries(UPS).map(([k,t])=>row(`${t}, level ${S.up[k]}/5`,S.up[k]<5?btn('up:'+k,(k==='tank'?1800:1200)*(S.up[k]+1)+' coins'):'Max')).join('')+row('Nitro boosters: '+S.boost,btn('buyb','Buy, 350 coins'))+row('Use a booster next race',xb(S.useBoost?'On':'Off','useb'))+row('300 coins',xb('Trade 5 gems','trade')));
PANELS.inv=()=>show('SKINS',`<p>${money(S.coins)} and ${money(S.gems,'gems')}</p><div class="cards">`+Object.entries(PAINTS).map(([k,p])=>card(S.paint==k,k,picture(S.car,k),'',S.paint==k?'Equipped':S.paints.includes(k)?xb('Equip','skin:'+k):xb('Buy · '+p[0]+' '+(p[2]||'coins'),'skin:'+k))).join('')+'</div>');
lobby();
