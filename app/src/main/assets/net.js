/* Live rooms for up to 4 players over WebRTC (PeerJS). The host relays messages between guests. */
const NET={peer:null,conns:[],host:false,code:'',players:{},order:[],grid:{},me:'',racing:false,done:false,msg:'',results:{},starting:false,timer:0,stageTimer:0,joinTimeout:0,joined:false,stage:'idle',reconnecting:false,iceServers:null,hasTurn:false,icePromise:null};
const PRE='coastrun-om-',num=(n,a,b)=>Number.isFinite(n)?Math.max(a,Math.min(b,n)):a,nm=s=>String(s||'Driver').slice(0,14);
/* Deterministic staggered 2x2 starting grid (2 players start side-by-side at d=6; 3-4 players fill row 2 at d=0). */
const GRID_SLOTS=[{lane:-.62,d:6},{lane:.62,d:6},{lane:-.62,d:0},{lane:.62,d:0}];
const DEFAULT_STUN=[
  {urls:'stun:stun.l.google.com:19302'},
  {urls:'stun:stun1.l.google.com:19302'},
  {urls:'stun:stun2.l.google.com:19302'},
  {urls:'stun:stun.cloudflare.com:3478'}
];
const send=(m,skip)=>NET.conns.forEach(c=>{if(c!==skip&&c.open)c.send(m)});
const inRoom=()=>!!NET.peer;
function iceEndpoint(){
  const proto=location&&location.protocol,host=location&&location.hostname;
  if((proto==='https:'||proto==='http:')&&host)return location.origin+'/api/ice';
  return'https://coast-run.onrender.com/api/ice';
}
function loadIceServers(timeoutMs=2500){
  if(NET.iceServers)return Promise.resolve(NET.iceServers);
  if(NET.icePromise)return NET.icePromise;
  NET.icePromise=(async()=>{
    const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
    const t=ctrl?setTimeout(()=>ctrl.abort(),timeoutMs):0;
    try{
      const r=await fetch(iceEndpoint(),ctrl?{signal:ctrl.signal}:undefined);
      if(r&&r.ok){
        const data=await r.json();
        if(data&&Array.isArray(data.iceServers)&&data.iceServers.length){
          NET.iceServers=data.iceServers;
          NET.hasTurn=!!data.hasTurn;
          return NET.iceServers;
        }
      }
    }catch(e){}
    finally{if(t)clearTimeout(t);NET.icePromise=null}
    return DEFAULT_STUN;
  })();
  return NET.icePromise;
}
/* Pre-fetch TURN relay credentials in the background so creating/joining a room has zero delay */
loadIceServers(4000);
function defaultPeerOpts(){
  /* Match the working PeerJS cloud signalling (0.peerjs.com) unless window.PEER_OPTS overrides it,
     so Android APK and web players always meet on the same always-on signalling server. */
  const base=window.PEER_OPTS&&typeof window.PEER_OPTS==='object'?Object.assign({},window.PEER_OPTS):{};
  if(!base.config){
    base.config={iceServers:NET.iceServers||DEFAULT_STUN,iceCandidatePoolSize:10};
  }
  return base;
}
function leaveRoom(msg){const p=NET.peer;NET.peer=null;NET.conns=[];NET.players={};NET.order=[];NET.grid={};NET.results={};NET.racing=false;NET.code='';NET.msg=msg||'';NET.joined=false;NET.stage='idle';NET.reconnecting=false;clearInterval(NET.timer);clearInterval(NET.stageTimer);clearTimeout(NET.joinTimeout);NET.timer=NET.stageTimer=NET.joinTimeout=0;try{p&&p.destroy()}catch(e){}}
function buildGrid(){
  const ordered=NET.order.filter(id=>NET.players[id]);
  Object.keys(NET.players).forEach(id=>{if(!ordered.includes(id))ordered.push(id)});
  NET.order=ordered;
  const grid={};
  ordered.forEach((id,idx)=>{
    const slot=GRID_SLOTS[idx%GRID_SLOTS.length];
    grid[id]={slot:idx,lane:slot.lane,d:slot.d};
    if(NET.players[id])NET.players[id].slot=idx;
  });
  NET.grid=grid;
  return grid;
}
function roster(){buildGrid();send({t:'roster',players:NET.players,order:NET.order,map:NET.map})}
function panel(){if(NET.racing)return;
  const orderedIds=NET.order.length?NET.order.filter(id=>NET.players[id]):Object.keys(NET.players);
  Object.keys(NET.players).forEach(id=>{if(!orderedIds.includes(id))orderedIds.push(id)});
  const list=orderedIds.map((id,idx)=>({...NET.players[id],slot:idx}));
  show('MULTIPLAYER',(NET.msg?`<p class="c">${esc(NET.msg)}</p>`:'')+(!inRoom()?
   `<p>Race up to 3 friends live. Everyone needs internet.</p><div class="row"><button data-n="host">Create room</button></div><p>Or join a friend’s room</p><input id="rc" maxlength="5" placeholder="Room code" autocapitalize="characters"><button data-n="join">Join room</button>`:
   row('Room code',`<b style="font-size:24px;letter-spacing:6px;user-select:text">${NET.code}</b>`)+list.map(p=>row(`P${p.slot+1} · ${esc(p.n)}`,p.host?'Host':'Ready')).join('')+
   row('Track',NET.host?`<button data-n="map">${MAPS[NET.map].n}</button>`:MAPS[NET.map||0].n)+`<div class="row">${NET.host?(list.length>1?'<button data-n="go">Start race</button>':'<span>Waiting for players…</span>'):'<span>Waiting for the host to start…</span>'}<button data-n="leave">Leave room</button></div>`))}
function peerNew(id){if(!window.Peer){NET.msg='Multiplayer could not load.';return null}const o=defaultPeerOpts();return id?new Peer(id,o):new Peer(o)}
async function hostRoom(){leaveRoom();const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const myCode=[...Array(5)].map(()=>A[Math.random()*A.length|0]).join('');NET.code=myCode;NET.host=true;NET.map=map;NET.me='host';NET.stage='signalling';NET.msg='Connecting to multiplayer service…';panel();
  await loadIceServers(2500);
  if(!NET.host||NET.code!==myCode)return;
  const p=NET.peer=peerNew(PRE+NET.code);if(!p)return panel();
  p.on('open',()=>{if(NET.peer!==p)return;NET.reconnecting=false;if(!NET.players.host)NET.players={host:{n:nm(S.name),host:true,slot:0}};if(!NET.order.includes('host'))NET.order.unshift('host');NET.stage='hosting';NET.msg='Room ready. Share the code with friends.';if(!NET.racing)panel()});
  p.on('connection',c=>{
    // Reserve the connection immediately so the guest's first 'hi' packet is never missed.
    if(NET.racing||NET.conns.length>=3){
      c.on('open',()=>{c.send({t:'no',why:NET.racing?'That race has already started.':'That room is full.'});setTimeout(()=>c.close(),300)});
      return;
    }
    NET.conns.push(c);
    c.on('open',()=>{if(NET.peer!==p)return;NET.stage='connected';NET.msg='Guest connection established.';if(!NET.racing)panel()});
    c.on('data',m=>onHost(c,m));
    c.on('close',()=>dropped(c));
    c.on('error',e=>{NET.msg='Guest connection error ('+(e&&e.type||'data-channel')+').';dropped(c);if(!NET.racing)panel()});
  });
  p.on('error',e=>{if(NET.peer!==p)return;const why=e&&e.type||'unknown';leaveRoom('Multiplayer service error: '+why+'. Check internet or try again.');panel()});
  p.on('disconnected',()=>{if(NET.peer!==p||NET.reconnecting)return;NET.reconnecting=true;NET.msg='Disconnected from multiplayer signalling. Reconnecting…';if(!NET.racing)panel();try{p.reconnect()}catch(e){leaveRoom('Signalling connection was lost. Recreate the room.');panel()}});
  panel()}
async function joinRoom(code){code=String(code||'').trim().toUpperCase();if(!/^[A-Z2-9]{5}$/.test(code)){NET.msg='Enter the 5-character room code.';return panel()}
  leaveRoom('Connecting…');NET.host=false;NET.code=code;NET.stage='signalling';panel();
  await loadIceServers(2500);
  if(NET.host||NET.code!==code)return;
  const p=NET.peer=peerNew();if(!p)return panel();
  let settled=false;
  const fail=why=>{if(NET.peer!==p||settled)return;settled=true;leaveRoom(why);if(run)lobby();panel()};
  NET.joinTimeout=setTimeout(()=>{if(NET.peer!==p||NET.joined)return;const stage=NET.stage;fail(stage==='signalling'?'Could not reach the multiplayer signalling service. Check your internet and try again.':stage==='peer-open'?(NET.hasTurn?'Could not connect to room over mobile network. Ask host to recreate the room and retry.':'Mobile 4G/5G networks require a TURN relay on the server (METERED_APP_NAME & METERED_API_KEY).'):'Host connection timed out. The network may be blocking WebRTC; try another network.')},22000);
  NET.stageTimer=setInterval(()=>{if(NET.peer!==p||NET.joined){clearInterval(NET.stageTimer);NET.stageTimer=0;return}NET.msg=NET.stage==='signalling'?'Connecting to multiplayer service…':NET.stage==='peer-open'?'Found service. Connecting to room…':'Negotiating secure game connection…';if($('panel').style.display==='block')panel()},2500);
  p.on('open',id=>{if(NET.peer!==p)return;NET.reconnecting=false;if(NET.conns.length)return;NET.me=id;NET.stage='peer-open';NET.msg='Service connected. Contacting host…';const c=p.connect(PRE+code,{reliable:true,serialization:'json'});if(!c){fail('Could not create a connection to the host.');return}NET.conns=[c];
    c.on('open',()=>{if(NET.peer!==p)return;NET.stage='data-open';NET.msg='Connected to host. Joining room…';c.send({t:'hi',n:nm(S.name)});if($('panel').style.display==='block')panel()});
    c.on('data',m=>onGuest(m));
    c.on('close',()=>{if(NET.peer!==p)return;if(!NET.joined)fail('Host connection closed before joining. Check the room code and try again.');else{const wasRacing=NET.racing;leaveRoom('The host left the room.');if(wasRacing||run)lobby();panel()}});
    c.on('error',e=>fail('Game connection failed ('+(e&&e.type||'data-channel')+'). Try another network.'));
  });
  p.on('error',e=>{const why=e&&e.type||'unknown';fail(why==='peer-unavailable'?'No active room found with that code. Check the code and ask the host to recreate the room.':'Multiplayer service error ('+why+'). Check your internet and retry.')});
  p.on('disconnected',()=>{if(NET.peer!==p||NET.reconnecting)return;NET.reconnecting=true;NET.msg='Signalling connection lost. Reconnecting…';if(!NET.racing&&$('panel').style.display==='block')panel();try{p.reconnect()}catch(e){fail('Lost connection to multiplayer service. Reopen Multiplayer and retry.')}});
  panel()}
function dropped(c){NET.conns=NET.conns.filter(x_=>x_!==c);if(!NET.players[c.peer])return;delete NET.players[c.peer];NET.order=NET.order.filter(id=>id!==c.peer);rivals=rivals.filter(r=>r.id!==c.peer);send({t:'left',id:c.peer});roster();if($('panel').style.display==='block'&&!NET.racing)panel()}
function onHost(c,m){if(!m||!NET.conns.includes(c))return;const id=c.peer;
  if(m.t==='hi'){
    if(!NET.order.includes(id))NET.order.push(id);
    NET.players[id]={n:nm(m.n),slot:NET.order.indexOf(id)};
    NET.msg='';c.send({t:'welcome',id,slot:NET.players[id].slot});roster();if(!NET.racing)panel();
  }
  else if((m.t==='s'||m.t==='fin')&&NET.players[id]){m.id=id;send(m,c);apply(m)}}
function onGuest(m){if(!m)return;
  if(m.t==='welcome'){NET.joined=true;NET.stage='joined';clearInterval(NET.stageTimer);clearTimeout(NET.joinTimeout);NET.stageTimer=NET.joinTimeout=0;NET.msg='Joined room successfully.';return}
  if(m.t==='roster'){NET.players=m.players;if(Array.isArray(m.order))NET.order=m.order;NET.map=num(m.map,0,MAPS.length-1)|0;if(NET.players[NET.me]){NET.joined=true;NET.stage='joined';clearInterval(NET.stageTimer);clearTimeout(NET.joinTimeout);NET.stageTimer=NET.joinTimeout=0}NET.msg='';if(!NET.racing&&!run)panel()}
  else if(m.t==='go')race(num(m.map,0,MAPS.length-1)|0,m.grid);
  else if(m.t==='no'){leaveRoom(String(m.why).slice(0,60));panel()}
  else if(m.t==='left'){rivals=rivals.filter(r=>r.id!==m.id);delete NET.players[m.id];NET.order=NET.order.filter(id=>id!==m.id)}
  else apply(m)}
function apply(m){const r=rivals.find(r=>r.id===m.id);
  if(m.t==='s'&&r&&!r.T){r.net={d:num(m.d,0,100000),v:num(m.v,0,450),x:num(m.x,-1.6,1.6),at:performance.now()}}
  if(m.t==='fin'&&NET.players[m.id]){const T=num(m.time,1,3600);NET.results[m.id]=T;if(r){r.T=T;r.net=null}if(NET.done)results()}}
function resolveSlot(id,grid,fallbackIdx){
  const g=grid&&grid[id];
  if(g&&Number.isFinite(+g.lane)&&Number.isFinite(+g.d))return{lane:num(+g.lane,-1.2,1.2),d:num(+g.d,0,100)};
  const p=NET.players[id],idx=(p&&Number.isInteger(p.slot))?p.slot:fallbackIdx;
  const s=GRID_SLOTS[idx%GRID_SLOTS.length];
  return{lane:s.lane,d:s.d};
}
function race(m,grid){
  NET.results={};NET.done=false;map=m;friend=false;
  const activeGrid=(grid&&typeof grid==='object')?grid:buildGrid();
  NET.grid=activeGrid;
  NET.starting=true;NET.racing=true;hide();start();NET.starting=false;
  /* Assign deterministic non-overlapping starting-grid positions BEFORE countdown runs */
  const allIds=NET.order.length?NET.order.filter(id=>NET.players[id]):Object.keys(NET.players);
  Object.keys(NET.players).forEach(id=>{if(!allIds.includes(id))allIds.push(id)});
  const myIdx=Math.max(0,allIds.indexOf(NET.me));
  const mySlot=resolveSlot(NET.me,activeGrid,myIdx);
  x=mySlot.lane;d=mySlot.d;v=0;
  const ids=allIds.filter(id=>id!==NET.me);
  rivals=ids.map(id=>{
    const slot=resolveSlot(id,activeGrid,Math.max(0,allIds.indexOf(id)));
    return{id,n:nm(NET.players[id].n),d:slot.d,v:0,top:0,lane:slot.lane,to:slot.lane,net:null};
  });
  send({t:'s',id:NET.me,d,v:0,x});
  clearInterval(NET.timer);clearInterval(NET.stageTimer);clearTimeout(NET.joinTimeout);NET.timer=NET.stageTimer=NET.joinTimeout=0;
  NET.timer=setInterval(()=>{if(NET.racing&&!NET.done)send({t:'s',id:NET.me,d,v:(paused||cd>0)?0:v,x})},66)}
function results(){const rows=Object.entries(NET.players).map(([id,p])=>({n:p.n,t:NET.results[id]})).sort((a,b)=>(a.t||1e9)-(b.t||1e9));
  show('RACE RESULTS',rows.map((r,i)=>row(`${i+1}. ${esc(r.n)}`,r.t?r.t.toFixed(2)+' s':'Still racing…')).join('')+(NET.extra||'')+'<div class="row"><button data-n="room">Back to room</button><button data-n="leave">Leave room</button></div>',true)}
/* keep remote cars where their owners say they are */
const updateN=update;update=function(dt){updateN(dt);if(!NET.racing)return;rivals.forEach(r=>{const s=r.net;if(!s||r.T)return;const age=Math.min(.5,(performance.now()-s.at)/1000),target=s.d+s.v/3.6*age;r.d=Math.abs(target-r.d)>25?target:r.d+(target-r.d)*Math.min(1,dt*10);r.v=s.v;r.lane+=(s.x-r.lane)*Math.min(1,dt*10)})};
const finishN=finish;finish=function(){if(!NET.racing)return finishN();const was=friend;if(Object.keys(NET.players).length<4)friend=true;const coinsBefore=S.coins,gemsBefore=S.gems,xpBefore=S.xp;finishN();friend=was;
  NET.done=true;NET.results[NET.me]=time;send({t:'fin',id:NET.me,time});NET.extra=`<p>+${S.coins-coinsBefore} coins, +${S.xp-xpBefore} XP${S.gems>gemsBefore?', +'+(S.gems-gemsBefore)+' gems':''}</p>`;results()};
/* restarting or quitting mid-race leaves the room */
const startN=start;start=function(){if(!NET.starting&&inRoom())leaveRoom();startN()};
const lobbyN=lobby;lobby=function(){if(NET.racing){if(NET.done){NET.racing=false;clearInterval(NET.timer)}else leaveRoom()}lobbyN()};
PANELS.multi=()=>panel();
const fr=$('nav').querySelector('[data-a=friends]');fr.insertAdjacentHTML('beforebegin','<button data-a="multi">Multiplayer</button>');
const oldFriends=PANELS.friends;PANELS.friends=()=>{oldFriends();$('panel').innerHTML=$('panel').innerHTML.replace('This build does not yet support live head-to-head multiplayer or accounts/cloud sync.','For live racing, use Multiplayer.')};
$('stage').addEventListener('click',e=>{const k=e.target.closest('[data-n]')?.dataset.n;if(!k)return;
  if(k==='host')hostRoom();if(k==='join')joinRoom($('rc').value);if(k==='leave'){leaveRoom();lobby();panel()}
  if(k==='map'&&NET.host){let i=NET.map;do i=(i+1)%MAPS.length;while(!open_(i));NET.map=map=i;lobby();roster();panel()}
  if(k==='go'&&NET.host&&Object.keys(NET.players).length>1){const grid=buildGrid();send({t:'go',map:NET.map,grid});setTimeout(()=>race(NET.map,grid),80)}
  if(k==='room'){lobby();if(NET.host)roster();panel()}});
lobby();
