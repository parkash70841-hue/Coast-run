/* Coast Run audio: resilient Web Audio synth + native Android WebView unlock & music sync. */
S.audio={engine:.65,fx:.75,music:.45,mute:false,hq:true,...(S.audio||{})};
const AU={focus:true,buses:{},last:{},gear:0,prev:{}};
function throttled(k,ms){const n=performance.now();if(n-(AU.last[k]||0)<ms)return true;AU.last[k]=n;return false}
function loopNoise(type,freq,q,bus){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=AU.noise;s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.value=0;s.connect(f).connect(g).connect(AU.buses[bus]);s.start(0,Math.random());return{f,g}}
function initAudio(){
  if(ac&&AU.master)return;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  if(!ac)ac=new C({latencyHint:'interactive'});
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;
  AU.master=ac.createGain();AU.meter=ac.createAnalyser();
  AU.master.gain.value=S.audio.mute?0:.95;
  AU.master.connect(comp).connect(AU.meter).connect(ac.destination);
  for(const k of['engine','fx','music']){AU.buses[k]=ac.createGain();AU.buses[k].gain.value=S.audio[k];AU.buses[k].connect(AU.master)}
  AU.noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const n=AU.noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
  const lp=ac.createBiquadFilter(),eg=ac.createGain();lp.type='lowpass';lp.frequency.value=600;eg.gain.value=0;lp.connect(eg).connect(AU.buses.engine);
  const o=[['sawtooth',1,.5],['square',.5,.35],['sawtooth',1.503,.18]].map(a=>{const s=ac.createOscillator(),g=ac.createGain();s.type=a[0];g.gain.value=a[2];s.connect(g).connect(lp);s.start();return{s,m:a[1]}});
  AU.eng={o,lp,g:eg};
  AU.exhaust=loopNoise('bandpass',140,1.2,'engine');
  AU.skid=loopNoise('bandpass',1900,9,'fx');
  AU.road=loopNoise('lowpass',500,.7,'fx');
  AU.wind=loopNoise('bandpass',420,.5,'fx');
  AU.hiss=loopNoise('highpass',2600,.7,'fx');
  applyVolumes();
}
function applyVolumes(){
  if(!ac||!AU.master)return;
  const a=S.audio,t=ac.currentTime;
  AU.master.gain.setTargetAtTime(a.mute||!AU.focus?0:.95,t,.025);
  for(const k of['engine','fx','music'])if(AU.buses[k])AU.buses[k].gain.setTargetAtTime(a[k],t,.04);
}
function tone(f,dur,vol=.2,type='sine',delay=0,bus='fx',slide=0){
  if(!ac||!AU.buses[bus]||S.audio.mute||!AU.focus)return;
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(Math.max(20,f),t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(g).connect(AU.buses[bus]);o.start(t);o.stop(t+dur+.05);
}
function whoosh(from,to,dur,vol,type='bandpass',pan=0){
  if(!ac||!AU.buses.fx||S.audio.mute||!AU.focus)return;
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=AU.noise;f.type=type;f.frequency.setValueAtTime(Math.max(20,from),t);f.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+dur*.15);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  let out=g;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);out=p}
  s.connect(f).connect(g);out.connect(AU.buses.fx);s.start(t,Math.random());s.stop(t+dur+.05);
}
const set_=(p,val,tc=.06)=>p.setTargetAtTime(val,ac.currentTime,tc);
audio=function(){
  try{
    if(!document.hidden)AU.focus=true;
    initAudio();
    if(ac&&!document.hidden){
      if(ac.state!=='running')ac.resume().catch(()=>{});
      applyVolumes();
    }
    if(typeof window.syncMusic==='function')window.syncMusic();
  }catch(e){console.warn(e)}
};
/* called every frame by the game's draw loop */
engine=function(){if(!ac||!AU.eng||ac.state!=='running')return;const P=AU.prev,racing=run&&!paused,lobbyOn=$('lobby').style.display!=='none';
  const steer=Math.max(-1,Math.min(1,(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(tiltOn?tilt:0))),brake=!!(braking||keys.ArrowDown),off=Math.abs(x)>1.05,n=racing&&boost&&nitro>0;
  const gears=[0,48,90,135,182,232,400];let g=0;while(g<5&&v>gears[g+1])g++;
  const counting=racing&&cd>0,rpm=counting?.12+.3*Math.max(0,Math.sin(performance.now()/170)):Math.min(1.15,.12+(g?.4:0)+(v-gears[g])/(gears[g+1]-gears[g])*(g?.55:.85));
  const load=counting?.5:brake?.1:n?1:v<CARS[pick][2]-8?.8:.45;
  if(racing&&!counting&&g!==AU.gear&&!throttled('shift',350)){whoosh(500,90,.13,g>AU.gear?.3:.18,'lowpass');AU.shiftUntil=performance.now()+110}AU.gear=g;
  const dip=performance.now()<(AU.shiftUntil||0)?.45:1,f=34+rpm*128+g*4;
  AU.eng.o.forEach(q=>set_(q.s.frequency,f*q.m,.045));set_(AU.eng.lp.frequency,240+rpm*900+load*700);set_(AU.eng.g.gain,racing?(.07+load*.09)*dip:0);
  set_(AU.exhaust.f.frequency,70+rpm*210);set_(AU.exhaust.g.gain,racing&&S.audio.hq?(.08+load*.22)*dip:0);
  const skid=racing&&v>70&&!off?Math.max(0,Math.abs(steer)*Math.abs(curve())*.45+Math.abs(steer)*.6-.35)*Math.min(1,(v-70)/130)+(brake&&v>90?.55:0):0;
  set_(AU.skid.g.gain,Math.min(.22,skid*.25),.05);set_(AU.skid.f.frequency,1700+Math.sin(performance.now()/90)*140);
  const sc=MAPS[map].sc,surf=off?(sc==='pine'?700:1100):sc==='pine'?260:sc==='cactus'?800:sc==='city'?420:520,sp=Math.min(1,v/250);
  set_(AU.road.f.frequency,surf);set_(AU.road.g.gain,racing?sp*(off?.5:.2)*(off?.7+.3*Math.sin(performance.now()/35):1):0);
  set_(AU.wind.g.gain,racing?.02+sp*sp*.2:lobbyOn?.012:0,.3);set_(AU.wind.f.frequency,260+sp*700,.2);set_(AU.hiss.g.gain,n?.16:0,.05);
  if(n&&!P.n&&!throttled('nitro',600)){whoosh(300,3500,.7,.4);tone(90,.6,.18,'sawtooth',0,'fx',260)}
  if(brake&&!P.brake&&v>60&&racing&&!throttled('brake',700))whoosh(2400,900,.25,.14);
  if(hits>P.hits&&!throttled('crash',350)){whoosh(1800,120,.55,.55,'lowpass');tone(110,.35,.45,'triangle',0,'fx',35);tone(620,.12,.08,'square',.02,'fx',180)}
  if(score>P.score&&!throttled('coin',90)){tone(1180,.09,.11);tone(1760,.16,.1,'sine',.07)}
  if(racing){const c=cd>0?Math.ceil(cd-.6):-1;if(c>0&&c<=3&&c!==AU.count){AU.count=c;tone(520,.18,.25,'square')}if(AU.count>0&&cd<=.6){AU.count=0;tone(1040,.5,.28,'square')}
    const q=Math.floor(d/len*4);if(q>P.q&&q<4){tone(880,.12,.18);tone(1320,.25,.16,'sine',.1)}P.q=q;
    cars.forEach(o=>{if(o.z<5&&o.z>-3&&!throttled('pass',550))whoosh(900,180,.45,.2,'bandpass',Math.max(-1,Math.min(1,(o.lane-x)*1.5)))})}
  else if(!run)AU.count=0;
  Object.assign(P,{n,brake,hits,score})};
/* quiet generative lobby music + fallback when WAV soundtrack isn't playing */
let beat=0;setInterval(()=>{if(document.hidden||!ac||ac.state!=='running'||S.audio.mute||!S.audio.music||!AU.focus)return;const chord=[[220,262,330],[175,220,262],[196,247,294],[165,208,247]][(beat>>3)%4],lob=$('lobby').style.display!=='none',k=lob?1:.55;
  if(S.audio.music>0){if(beat%8==0)chord.forEach(f=>tone(f,2.6,.06*k,'triangle',0,'music'));if(beat%2==0)tone(chord[0]/2,.35,.13*k,'sine',0,'music');if(S.audio.hq)tone(chord[[0,1,2,1][beat%4]]*2,.22,.04*k,'sine',0,'music')}
  if(run&&!paused&&Math.random()<.05)whoosh(260,150,1.8,.05,'lowpass',Math.random()*2-1);beat++},340);
const finishA=finish;finish=function(){[523,659,784,1047].forEach((f,i)=>tone(f,i==3?.8:.22,.2,'square',i*.13));whoosh(2000,300,.8,.2);finishA()};
window.nativeAudio=on=>{
  AU.focus=!!on;
  if(ac){
    if(on&&!document.hidden){ac.resume().catch(()=>{});applyVolumes()}
    else ac.suspend().catch(()=>{});
  }
  if(typeof window.syncMusic==='function')window.syncMusic();
};
document.addEventListener('visibilitychange',()=>{
  if(ac){
    if(document.hidden)ac.suspend().catch(()=>{});
    else if(AU.focus){ac.resume().catch(()=>{});applyVolumes()}
  }
  if(typeof window.syncMusic==='function')window.syncMusic();
});
['pointerdown','touchstart','keydown'].forEach(ev=>document.addEventListener(ev,()=>audio(),{capture:true,passive:true}));
document.addEventListener('click',e=>{audio();if(e.target.closest('button,#prof')&&!e.target.closest('.pad')&&!throttled('ui',70))tone(660,.07,.08,'triangle',0,'fx',990)});
$('snd').onclick=()=>{S.audio.mute=!S.audio.mute;save();applyVolumes();if(typeof window.syncMusic==='function')window.syncMusic();$('snd').textContent='Sound: '+(S.audio.mute?'off':'on')};
$('snd').textContent='Sound: '+(S.audio.mute?'off':'on');
// Try initializing immediately (succeeds automatically in Android WebView with setMediaPlaybackRequiresUserGesture(false))
setTimeout(()=>{if(!document.hidden)audio()},250);
