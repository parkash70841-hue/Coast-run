/* Live rooms for up to 4 players over WebRTC (PeerJS) + upgraded Friends & Room Lobby system. */
const NET={peer:null,conns:[],host:false,code:'',players:{},order:[],grid:{},me:'',racing:false,done:false,msg:'',results:{},starting:false,timer:0,stageTimer:0,joinTimeout:0,joined:false,stage:'idle',reconnecting:false,iceServers:null,hasTurn:false,icePromise:null,chat:[],inviteFor:''};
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

/* ---------- Persistent Driver Friend Tag & Recent Drivers ---------- */
function ensureDriverTag(){
  if(!S.tag||!/^CR-[A-Z2-9]{6}$/.test(S.tag)){
    const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    S.tag='CR-'+[...Array(6)].map(()=>A[Math.random()*A.length|0]).join('');
    try{save()}catch(e){}
  }
  if(!Array.isArray(S.friends))S.friends=[];
  if(!Array.isArray(S.recent))S.recent=[];
  return S.tag;
}
ensureDriverTag();

function findFriend(tag,name){
  return S.friends.find(f=>(tag&&f.tag&&f.tag===tag)||(!tag&&f.n&&f.n.toLowerCase()===String(name||'').toLowerCase()));
}
function upsertFriend({n,tag,car,c}){
  const cleanN=nm(n);
  const cleanTag=tag&&/^CR-[A-Z2-9]{6}$/.test(tag)?tag:'';
  const cleanC=c&&/^[A-Z]-\d{4,6}$/.test(c)?c:'';
  if(!cleanN||(!cleanTag&&!cleanC))return false;
  if(cleanTag&&cleanTag===S.tag)return false;
  const ex=S.friends.find(f=>(cleanTag&&f.tag===cleanTag)||(cleanC&&f.c===cleanC&&f.n===cleanN));
  if(ex){
    ex.n=cleanN;
    if(cleanTag)ex.tag=cleanTag;
    if(car&&car in RIDES)ex.car=car;
    if(cleanC)ex.c=cleanC;
    ex.seen=Date.now();
  }else{
    S.friends.unshift({n:cleanN,tag:cleanTag,car:(car&&car in RIDES)?car:'Sunburst',c:cleanC,w:0,l:0,seen:Date.now()});
    if(S.friends.length>60)S.friends.length=60;
  }
  save();return true;
}
function rememberRecent(p){
  if(!p||!p.n||(p.tag&&p.tag===S.tag))return;
  S.recent=S.recent.filter(r=>!(p.tag&&r.tag===p.tag)&&r.n!==p.n);
  S.recent.unshift({n:nm(p.n),tag:p.tag||'',car:p.car||'Sunburst',seen:Date.now()});
  if(S.recent.length>10)S.recent.length=10;
  try{save()}catch(e){}
}
function recordH2H(otherId,otherTime,myTime){
  const p=NET.players[otherId];if(!p)return;
  const f=findFriend(p.tag,p.n);if(!f)return;
  f.w=(f.w||0)+(myTime<otherTime?1:0);
  f.l=(f.l||0)+(myTime>otherTime?1:0);
  f.seen=Date.now();
  try{save()}catch(e){}
}

/* ---------- Styled CSS for Upgraded Room & Friends Panels ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
.cr-net-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:linear-gradient(120deg,#12243d,#1c1638);border:1px solid #35d6ff55;margin-bottom:10px}
.cr-code-box{display:flex;flex-direction:column;gap:2px}.cr-code-box small{font-size:10px;letter-spacing:1.8px;color:#7de6ff;text-transform:uppercase}
.cr-code-val{font-size:26px;font-weight:800;letter-spacing:6px;color:#fff;user-select:text;text-shadow:0 0 12px #35d6ff88}
.cr-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:10px;letter-spacing:.8px;font-weight:700;background:#0e1b2c;border:1px solid #35d6ff55;color:#7de6ff}
.cr-pill.ok{border-color:#4ef29b77;color:#7dffb3}.cr-pill.warn{border-color:#ffbe5577;color:#ffd480}
.cr-pcard{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;margin:5px 0;border-radius:8px;background:#10192acc;border:1px solid #ffffff1c}
.cr-pcard.me{border-color:#35d6ff88;background:linear-gradient(90deg,#12263fcc,#10192acc)}
.cr-pmeta{display:flex;align-items:center;gap:8px;min-width:0}
.cr-slot{min-width:30px;height:26px;border-radius:6px;display:grid;place-items:center;font-weight:800;font-size:11px;background:#35d6ff22;border:1px solid #35d6ff66;color:#7de6ff}
.cr-pinfo{display:flex;flex-direction:column;min-width:0}.cr-pinfo b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cr-pinfo small{font-size:10px;color:#9bb5d4}
.cr-pacts{display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:flex-end}
.cr-mini{padding:4px 8px!important;font-size:10px!important;letter-spacing:.6px!important}
.cr-track{display:flex;align-items:center;gap:10px;padding:8px;margin:8px 0;border-radius:9px;background:#0d1524cc;border:1px solid #ffffff1f}
.cr-track-img{width:76px;height:46px;border-radius:6px;background-size:cover;background-position:center;border:1px solid #35d6ff55;flex-shrink:0}
.cr-chat{margin:8px 0;padding:8px;border-radius:9px;background:#09101dcc;border:1px solid #ffffff1a}
.cr-chat-log{max-height:76px;overflow-y:auto;font-size:11px;line-height:1.45;margin-bottom:6px;color:#dce9fa}
.cr-chat-log div{margin:2px 0}.cr-chat-log b{color:#7de6ff}
.cr-qbar{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px}
.cr-chat-in{display:flex;gap:6px}.cr-chat-in input{flex:1;margin:0!important;padding:6px 8px!important;font-size:12px!important}
.cr-sec{font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#7de6ff;margin:12px 0 6px;font-weight:700}
.cr-fgrid{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.cr-fgrid input{flex:1;min-width:110px;margin:0!important}
.cr-notice{padding:7px 10px;border-radius:8px;background:#162844;border:1px solid #35d6ff55;font-size:12px;color:#dff6ff;margin:0 0 8px}
</style>`);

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
function leaveRoom(msg){const p=NET.peer;NET.peer=null;NET.conns=[];NET.players={};NET.order=[];NET.grid={};NET.results={};NET.chat=[];NET.racing=false;NET.code='';NET.msg=msg||'';NET.joined=false;NET.stage='idle';NET.reconnecting=false;NET.inviteFor='';clearInterval(NET.timer);clearInterval(NET.stageTimer);clearTimeout(NET.joinTimeout);NET.timer=NET.stageTimer=NET.joinTimeout=0;try{p&&p.destroy()}catch(e){}}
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
function pushChat(who,text){
  const clean=String(text||'').trim().slice(0,90);
  if(!clean)return;
  NET.chat.push({n:nm(who),m:clean});
  if(NET.chat.length>18)NET.chat.shift();
  if(!NET.racing&&$('panel').style.display==='block'&&$('panel').querySelector('.cr-chat-log'))panel();
}
function sendChat(text){
  const clean=String(text||'').trim().slice(0,90);
  if(!clean||!inRoom())return;
  pushChat(S.name,clean);
  send({t:'chat',n:nm(S.name),m:clean});
}
async function shareText(text,btnEl,copiedLabel){
  try{if(navigator.share){await navigator.share({text});return}}catch(e){}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);if(btnEl)btnEl.textContent=copiedLabel||'Copied!';return}}catch(e){}
  try{const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();if(btnEl)btnEl.textContent=copiedLabel||'Copied!';}catch(e){}
}
function roomJoinUrl(code){
  const base=(location&&location.protocol!=='file:')?location.href.split('?')[0].split('#')[0]:'https://coast-run.onrender.com/play';
  return base+'?room='+encodeURIComponent(code);
}
function panel(){if(NET.racing)return;
  const orderedIds=NET.order.length?NET.order.filter(id=>NET.players[id]):Object.keys(NET.players);
  Object.keys(NET.players).forEach(id=>{if(!orderedIds.includes(id))orderedIds.push(id)});
  const list=orderedIds.map((id,idx)=>({id,...NET.players[id],slot:idx}));
  const netBadge=`<span class="cr-pill ${NET.hasTurn?'ok':''}">${NET.hasTurn?'4G/5G Relay Ready':'Wi-Fi / P2P'}</span>`;
  if(!inRoom()){
    const preCode=esc(NET._prefillCode||'');
    show('MULTIPLAYER',
      (NET.msg?`<div class="cr-notice">${esc(NET.msg)}</div>`:'')+
      `<div class="cr-net-top"><div><b>Live Multiplayer Rooms</b><br><small style="color:#9bb5d4">Up to 4 players · 4G/5G & Wi-Fi</small></div>${netBadge}</div>`+
      `<div class="row" style="margin-bottom:10px"><button data-n="host" style="flex:1">Create Room</button><button data-a="friends">Friends (${S.friends.length})</button></div>`+
      `<div class="cr-sec">Join with Room Code</div>`+
      `<div class="cr-fgrid"><input id="rc" maxlength="5" value="${preCode}" placeholder="5-letter code" autocapitalize="characters"><button data-n="join">Join Room</button></div>`
    );
    return;
  }
  const mObj=MAPS[NET.map||0]||MAPS[0];
  const pic=(typeof MAP_PICS!=='undefined'&&MAP_PICS[NET.map||0])?MAP_PICS[NET.map||0]:'';
  const meRec=NET.players[NET.me];
  const myReady=meRec?meRec.ready!==false:true;
  const allReady=list.length>1&&list.every(p=>p.host||p.ready!==false);
  const chatHtml=`<div class="cr-chat"><div class="cr-chat-log">${NET.chat.length?NET.chat.map(c=>`<div><b>${esc(c.n)}:</b> ${esc(c.m)}</div>`).join(''):'<div style="color:#7c93b2">Room chat — say hi or pick a track!</div>'}</div>`+
    `<div class="cr-qbar">${['Ready!','Let\'s go!','Arena?','Rematch!','GG!'].map(q=>`<button class="cr-mini" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`+
    `<div class="cr-chat-in"><input id="rchat" maxlength="90" placeholder="Message room…"><button class="cr-mini" data-n="chat">Send</button></div></div>`;
  show('MULTIPLAYER ROOM',
    (NET.msg?`<div class="cr-notice">${esc(NET.msg)}</div>`:'')+
    `<div class="cr-net-top"><div class="cr-code-box"><small>Room Code · ${list.length}/4 Players</small><span class="cr-code-val">${NET.code}</span></div>`+
    `<div class="cr-pacts">${netBadge}<button class="cr-mini" data-n="copycode">Copy</button><button class="cr-mini" data-n="sharecode">Invite</button></div></div>`+
    list.map(p=>{
      const isMe=p.id===NET.me;
      const isFr=!isMe&&!!findFriend(p.tag,p.n);
      const status=p.host?'<span class="cr-pill ok">Host</span>':(p.ready===false?'<span class="cr-pill warn">Not Ready</span>':'<span class="cr-pill ok">Ready</span>');
      const addBtn=(!isMe&&!isFr)?`<button class="cr-mini" data-n="addp:${esc(p.id)}">+ Friend</button>`:(isFr?'<span class="cr-pill">Friend</span>':'');
      const kickBtn=(NET.host&&!isMe)?`<button class="cr-mini" data-n="kick:${esc(p.id)}" title="Remove player">Kick</button>`:'';
      return `<div class="cr-pcard ${isMe?'me':''}"><div class="cr-pmeta"><span class="cr-slot">P${p.slot+1}</span><div class="cr-pinfo"><b>${esc(p.n)}${isMe?' (You)':''}</b><small>${esc(p.car||'Sunburst')}${p.tag?' · '+esc(p.tag):''}</small></div></div><div class="cr-pacts">${status}${addBtn}${kickBtn}</div></div>`;
    }).join('')+
    `<div class="cr-track">${pic?`<div class="cr-track-img" style="background-image:url(${pic})"></div>`:''}<div style="flex:1"><b>${esc(mObj.n)}</b><br><small style="color:#9bb5d4">${(mObj.len/1000).toFixed(1)} km · Deterministic 2×2 Grid</small></div>${NET.host?'<button class="cr-mini" data-n="map">Change Track</button>':''}</div>`+
    chatHtml+
    `<div class="row">${NET.host?(list.length>1?`<button data-n="go">${allReady?'Start race':'Start race'}</button>`:'<span>Waiting for players…</span>'):`<button data-n="ready">${myReady?'Ready ✓':'Set Ready'}</button>`}<button data-n="leave">Leave room</button></div>`
  );
  const log=$('panel').querySelector('.cr-chat-log');if(log)log.scrollTop=log.scrollHeight;
}
function peerNew(id){if(!window.Peer){NET.msg='Multiplayer could not load.';return null}const o=defaultPeerOpts();return id?new Peer(id,o):new Peer(o)}
async function hostRoom(inviteFriendName){leaveRoom();const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const myCode=[...Array(5)].map(()=>A[Math.random()*A.length|0]).join('');NET.code=myCode;NET.host=true;NET.map=map;NET.me='host';NET.stage='signalling';NET.inviteFor=inviteFriendName||'';NET.msg='Connecting to multiplayer service…';panel();
  await loadIceServers(2500);
  if(!NET.host||NET.code!==myCode)return;
  const p=NET.peer=peerNew(PRE+NET.code);if(!p)return panel();
  p.on('open',()=>{if(NET.peer!==p)return;NET.reconnecting=false;if(!NET.players.host)NET.players={host:{n:nm(S.name),host:true,slot:0,car:S.car,tag:S.tag,ready:true}};if(!NET.order.includes('host'))NET.order.unshift('host');NET.stage='hosting';NET.msg=NET.inviteFor?`Room ready for ${NET.inviteFor}! Tap Invite or Copy to send code ${NET.code}.`:'Room ready. Share the code with friends.';if(!NET.racing)panel()});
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
    c.on('open',()=>{if(NET.peer!==p)return;NET.stage='data-open';NET.msg='Connected to host. Joining room…';c.send({t:'hi',n:nm(S.name),car:S.car,tag:S.tag});if($('panel').style.display==='block')panel()});
    c.on('data',m=>onGuest(m));
    c.on('close',()=>{if(NET.peer!==p)return;if(!NET.joined)fail('Host connection closed before joining. Check the room code and try again.');else{const wasRacing=NET.racing;leaveRoom('The host left the room.');if(wasRacing||run)lobby();panel()}});
    c.on('error',e=>fail('Game connection failed ('+(e&&e.type||'data-channel')+'). Try another network.'));
  });
  p.on('error',e=>{const why=e&&e.type||'unknown';fail(why==='peer-unavailable'?'No active room found with that code. Check the code and ask the host to recreate the room.':'Multiplayer service error ('+why+'). Check your internet and retry.')});
  p.on('disconnected',()=>{if(NET.peer!==p||NET.reconnecting)return;NET.reconnecting=true;NET.msg='Signalling connection lost. Reconnecting…';if(!NET.racing&&$('panel').style.display==='block')panel();try{p.reconnect()}catch(e){fail('Lost connection to multiplayer service. Reopen Multiplayer and retry.')}});
  panel()}
function dropped(c){NET.conns=NET.conns.filter(x_=>x_!==c);if(!NET.players[c.peer])return;const leftName=NET.players[c.peer].n;delete NET.players[c.peer];NET.order=NET.order.filter(id=>id!==c.peer);rivals=rivals.filter(r=>r.id!==c.peer);send({t:'left',id:c.peer});roster();pushChat('Room',leftName+' left');if($('panel').style.display==='block'&&!NET.racing)panel()}
function onHost(c,m){if(!m||!NET.conns.includes(c))return;const id=c.peer;
  if(m.t==='hi'){
    if(!NET.order.includes(id))NET.order.push(id);
    const car=(m.car&&m.car in RIDES)?m.car:'Sunburst';
    const tag=(m.tag&&/^CR-[A-Z2-9]{6}$/.test(m.tag))?m.tag:'';
    NET.players[id]={n:nm(m.n),slot:NET.order.indexOf(id),car,tag,ready:true};
    rememberRecent(NET.players[id]);
    NET.msg='';c.send({t:'welcome',id,slot:NET.players[id].slot});roster();pushChat('Room',NET.players[id].n+' joined');if(!NET.racing)panel();
  }
  else if(m.t==='ready'&&NET.players[id]){NET.players[id].ready=!!m.v;roster();if(!NET.racing)panel()}
  else if(m.t==='chat'&&NET.players[id]){const msg={t:'chat',n:NET.players[id].n,m:String(m.m||'').slice(0,90)};send(msg,c);pushChat(msg.n,msg.m)}
  else if((m.t==='s'||m.t==='fin')&&NET.players[id]){m.id=id;send(m,c);apply(m)}}
function onGuest(m){if(!m)return;
  if(m.t==='welcome'){NET.joined=true;NET.stage='joined';clearInterval(NET.stageTimer);clearTimeout(NET.joinTimeout);NET.stageTimer=NET.joinTimeout=0;NET.msg='Joined room successfully.';return}
  if(m.t==='roster'){NET.players=m.players;if(Array.isArray(m.order))NET.order=m.order;NET.map=num(m.map,0,MAPS.length-1)|0;Object.entries(NET.players).forEach(([id,p])=>{if(id!==NET.me)rememberRecent(p)});if(NET.players[NET.me]){NET.joined=true;NET.stage='joined';clearInterval(NET.stageTimer);clearTimeout(NET.joinTimeout);NET.stageTimer=NET.joinTimeout=0}NET.msg='';if(!NET.racing&&!run)panel()}
  else if(m.t==='chat'){pushChat(m.n||'Driver',m.m)}
  else if(m.t==='go')race(num(m.map,0,MAPS.length-1)|0,m.grid);
  else if(m.t==='no'){leaveRoom(String(m.why).slice(0,60));panel()}
  else if(m.t==='left'){rivals=rivals.filter(r=>r.id!==m.id);delete NET.players[m.id];NET.order=NET.order.filter(id=>id!==m.id);if(!NET.racing&&!run)panel()}
  else apply(m)}
function apply(m){const r=rivals.find(r=>r.id===m.id);
  if(m.t==='s'&&r&&!r.T){r.net={d:num(m.d,0,100000),v:num(m.v,0,450),x:num(m.x,-1.6,1.6),at:performance.now()}}
  if(m.t==='fin'&&NET.players[m.id]){const T=num(m.time,1,3600);NET.results[m.id]=T;if(r){r.T=T;r.net=null}if(NET.done){recordH2H(m.id,T,NET.results[NET.me]);results()}}}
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
function results(){const rows=Object.entries(NET.players).map(([id,p])=>({id,n:p.n,tag:p.tag,t:NET.results[id]})).sort((a,b)=>(a.t||1e9)-(b.t||1e9));
  show('RACE RESULTS',rows.map((r,i)=>{
    const canAdd=r.id!==NET.me&&!findFriend(r.tag,r.n);
    return row(`${i+1}. ${esc(r.n)}`,(r.t?r.t.toFixed(2)+' s':'Still racing…')+(canAdd?` <button class="cr-mini" data-n="addp:${esc(r.id)}">+ Friend</button>`:''));
  }).join('')+(NET.extra||'')+'<div class="row"><button data-n="room">Back to room</button><button data-n="leave">Leave room</button></div>',true)}
/* keep remote cars where their owners say they are */

/* ---------- Overhead live Position + Name badges above room opponents (except local user) ---------- */
const _netTags=(typeof ai!=='undefined'&&Array.isArray(ai)&&typeof THREE!=='undefined')?ai.map(m=>{
  const cv=document.createElement('canvas');cv.width=256;cv.height=64;
  const ctx=cv.getContext('2d');
  const tx=new THREE.CanvasTexture(cv);tx.minFilter=THREE.LinearFilter;
  const mat=new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false});
  const sp=new THREE.Sprite(mat);
  sp.scale.set(4.6,1.15,1);
  sp.position.set(0,2.75,0);
  sp.renderOrder=999;
  sp.visible=false;
  m.add(sp);
  return {sp,cv,ctx,tx,lastKey:''};
}):[];
function _ordRank(n){return n===1?'1ST':n===2?'2ND':n===3?'3RD':n+'TH'}
function _drawNetTag(t,rankNum,name){
  const key=rankNum+'|'+name;
  if(t.lastKey===key)return;
  t.lastKey=key;
  const ctx=t.ctx,W=t.cv.width,H=t.cv.height;
  ctx.clearRect(0,0,W,H);
  const bgCol=rankNum===1?'#ffd23f':rankNum===2?'#dce6f2':rankNum===3?'#e89c55':'#35d6ff';
  const txtCol=rankNum<=3?'#111520':'#081322';
  /* Pill background */
  ctx.fillStyle='rgba(8,14,26,0.86)';
  ctx.strokeStyle=bgCol;
  ctx.lineWidth=3;
  const r=14,x0=4,y0=8,w0=W-8,h0=H-16;
  ctx.beginPath();ctx.moveTo(x0+r,y0);ctx.lineTo(x0+w0-r,y0);ctx.quadraticCurveTo(x0+w0,y0,x0+w0,y0+r);
  ctx.lineTo(x0+w0,y0+h0-r);ctx.quadraticCurveTo(x0+w0,y0+h0,x0+w0-r,y0+h0);
  ctx.lineTo(x0+r,y0+h0);ctx.quadraticCurveTo(x0,y0+h0,x0,y0+h0-r);
  ctx.lineTo(x0,y0+r);ctx.quadraticCurveTo(x0,y0,x0+r,y0);ctx.closePath();
  ctx.fill();ctx.stroke();
  /* Rank badge pill on left */
  ctx.fillStyle=bgCol;
  ctx.beginPath();ctx.roundRect?ctx.roundRect(10,14,66,36,9):ctx.rect(10,14,66,36);ctx.fill();
  ctx.fillStyle=txtCol;
  ctx.font='900 22px system-ui,sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(_ordRank(rankNum),43,33);
  /* Driver name on right */
  ctx.fillStyle='#ffffff';
  ctx.font='700 22px system-ui,sans-serif';
  ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.fillText(String(name||'Driver').slice(0,12),86,33,156);
  t.tx.needsUpdate=true;
}
function _updateNetTags(){
  if(!_netTags.length)return;
  const active=!!(NET.racing&&run&&!(typeof AR!=='undefined'&&AR.on));
  if(!active){for(let i=0;i<_netTags.length;i++)_netTags[i].sp.visible=false;return}
  /* Rank all active race participants (local player + remote room rivals) */
  const myScore=NET.done&&NET.results[NET.me]?(1e9-NET.results[NET.me]):d;
  const all=[{id:NET.me,score:myScore}];
  for(let i=0;i<rivals.length;i++){
    const r=rivals[i];
    if(!r||!r.id)continue;
    all.push({id:r.id,score:r.T?(1e9-r.T):r.d});
  }
  all.sort((a,b)=>b.score-a.score);
  const rankOf={};
  for(let i=0;i<all.length;i++)rankOf[all[i].id]=i+1;
  for(let i=0;i<_netTags.length;i++){
    const t=_netTags[i],r=rivals[i];
    if(r&&r.id&&!r.T){
      t.sp.visible=true;
      _drawNetTag(t,rankOf[r.id]||(i+1),r.n);
    }else{
      t.sp.visible=false;
    }
  }
}
const drawNetTags_=draw;
draw=function(){_updateNetTags();drawNetTags_()};

const updateN=update;update=function(dt){updateN(dt);if(!NET.racing)return;rivals.forEach(r=>{const s=r.net;if(!s||r.T)return;const age=Math.min(.5,(performance.now()-s.at)/1000),target=s.d+s.v/3.6*age;r.d=Math.abs(target-r.d)>25?target:r.d+(target-r.d)*Math.min(1,dt*10);r.v=s.v;r.lane+=(s.x-r.lane)*Math.min(1,dt*10)})};
const finishN=finish;finish=function(){if(!NET.racing)return finishN();const was=friend;if(Object.keys(NET.players).length<4)friend=true;const coinsBefore=S.coins,gemsBefore=S.gems,xpBefore=S.xp;finishN();friend=was;
  NET.done=true;NET.results[NET.me]=time;Object.entries(NET.results).forEach(([id,T])=>{if(id!==NET.me)recordH2H(id,T,time)});send({t:'fin',id:NET.me,time});NET.extra=`<p>+${S.coins-coinsBefore} coins, +${S.xp-xpBefore} XP${S.gems>gemsBefore?', +'+(S.gems-gemsBefore)+' gems':''}</p>`;results()};
/* restarting or quitting mid-race leaves the room */
const startN=start;start=function(){if(!NET.starting&&inRoom())leaveRoom();startN()};
const lobbyN=lobby;lobby=function(){if(NET.racing){if(NET.done){NET.racing=false;clearInterval(NET.timer)}else leaveRoom()}lobbyN()};

/* ---------- Upgraded Friends System (Live Room Invites + Driver Tags + Recent Drivers + Ghost Challenges) ---------- */
let _frMsg='';
PANELS.friends=()=>{
  ensureDriverTag();
  const ghostCode=typeof myCode==='function'?myCode():'';
  const friendRows=S.friends.length?S.friends.map((f,i)=>{
    const h2h=(f.w||f.l)?` · ${f.w||0}W-${f.l||0}L`:'';
    const sub=[f.tag||'',f.car||'',f.c?'Ghost '+f.c:''].filter(Boolean).join(' · ')+h2h;
    return `<div class="cr-pcard"><div class="cr-pmeta"><span class="cr-slot">${esc((f.n||'D')[0].toUpperCase())}</span><div class="cr-pinfo"><b>${esc(f.n)}</b><small>${esc(sub||'Saved Friend')}</small></div></div>`+
      `<div class="cr-pacts"><button class="cr-mini" data-f="invite:${i}">Invite to Room</button>${f.c?`<button class="cr-mini" data-x="race:${i}">Ghost</button>`:''}<button class="cr-mini" data-f="del:${i}">Remove</button></div></div>`;
  }).join(''):'<p style="color:#9bb5d4;font-size:12px">No friends added yet. Add by Driver Tag below, or tap <b>+ Friend</b> inside any Multiplayer Room!</p>';

  const recentFiltered=S.recent.filter(r=>!findFriend(r.tag,r.n));
  const recentHtml=recentFiltered.length?`<div class="cr-sec">Recent Drivers</div>`+recentFiltered.map((r,i)=>
    `<div class="cr-pcard"><div class="cr-pmeta"><span class="cr-slot">${esc((r.n||'D')[0].toUpperCase())}</span><div class="cr-pinfo"><b>${esc(r.n)}</b><small>${esc(r.car||'Sunburst')}${r.tag?' · '+esc(r.tag):''}</small></div></div>`+
    `<div class="cr-pacts"><button class="cr-mini" data-f="addrec:${i}">+ Add Friend</button></div></div>`
  ).join(''):'';

  show('FRIENDS',
    (_frMsg?`<div class="cr-notice">${esc(_frMsg)}</div>`:'')+
    `<div class="cr-net-top"><div class="cr-code-box"><small>Your Driver Tag</small><span class="cr-code-val" style="font-size:20px;letter-spacing:3px">${esc(S.tag)}</span></div>`+
    `<div class="cr-pacts"><button class="cr-mini" data-f="copytag">Copy Tag</button><button class="cr-mini" data-f="sharetag">Share</button><button class="cr-mini" data-a="multi">Rooms</button></div></div>`+
    `<div class="cr-sec">Add a Friend (Driver Tag or Ghost Code)</div>`+
    `<div class="cr-fgrid"><input id="fn" maxlength="14" placeholder="Friend's name"><input id="ftag" maxlength="10" placeholder="CR-XXXXXX or J-6500" autocapitalize="characters"><button data-f="add">Add Friend</button></div>`+
    `<div class="cr-sec">Your Friends (${S.friends.length})</div>`+friendRows+recentHtml+
    (ghostCode?`<div class="cr-sec">Ghost Challenge</div>`+row(`${MAPS[map].n} best: <b>${ghostCode}</b>`,xb('Share ghost','invite'))+`<textarea id="inv" readonly rows="2" style="display:none;width:100%;user-select:text"></textarea>`:'')
  );
  _frMsg='';
};

PANELS.multi=()=>panel();
const fr=$('nav').querySelector('[data-a=friends]');fr.insertAdjacentHTML('beforebegin','<button data-a="multi">Multiplayer</button>');

/* Room & Chat click handlers */
$('stage').addEventListener('click',e=>{
  const q=e.target.closest('[data-q]')?.dataset.q;
  if(q&&inRoom()){sendChat(q);return}

  const fk=e.target.closest('[data-f]')?.dataset.f;
  if(fk){
    const[fa,fi]=fk.split(':');
    const btnEl=e.target.closest('[data-f]');
    if(fa==='copytag'){shareText(S.tag,btnEl,'Copied!');return}
    if(fa==='sharetag'){shareText(`Add me on Coast Run! Name: ${S.name} · Driver Tag: ${S.tag} · Play: https://coast-run.onrender.com/play`,btnEl,'Copied!');return}
    if(fa==='add'){
      const n=($('fn')?.value||'').trim(),val=($('ftag')?.value||'').trim().toUpperCase();
      if(!n){_frMsg='Enter your friend\'s name.';PANELS.friends();return}
      if(/^CR-[A-Z2-9]{6}$/.test(val)){
        if(val===S.tag){_frMsg='That is your own Driver Tag.';PANELS.friends();return}
        upsertFriend({n,tag:val});_frMsg=`Added ${n} (${val}) to Friends!`;PANELS.friends();return;
      }
      if(/^[A-Z]-\d{4,6}$/.test(val)&&MAPS.some(m=>m.id===val[0])){
        upsertFriend({n,c:val});_frMsg=`Added ${n} (Ghost ${val}) to Friends!`;PANELS.friends();return;
      }
      _frMsg='Enter a valid Driver Tag (like CR-7K4M2P) or ghost code (like J-6500).';PANELS.friends();return;
    }
    if(fa==='addrec'){
      const r=S.recent.filter(x=>!findFriend(x.tag,x.n))[+fi];
      if(r){upsertFriend({n:r.n,tag:r.tag||'CR-000000'.replace(/0/g,()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]),car:r.car});_frMsg=`Added ${r.n} to Friends!`}
      PANELS.friends();return;
    }
    if(fa==='del'){S.friends.splice(+fi,1);save();PANELS.friends();return}
    if(fa==='invite'){
      const f=S.friends[+fi];if(!f)return;
      if(inRoom()&&NET.code){
        shareText(`Hey ${f.n}! Join my Coast Run multiplayer room — Code: ${NET.code} · Link: ${roomJoinUrl(NET.code)}`,btnEl,'Invite Copied!');
        return;
      }
      hostRoom(f.n);return;
    }
    return;
  }

  const k=e.target.closest('[data-n]')?.dataset.n;if(!k)return;
  const btnEl=e.target.closest('[data-n]');
  if(k==='host')hostRoom();
  if(k==='join')joinRoom($('rc')?.value);
  if(k==='leave'){leaveRoom();lobby();panel()}
  if(k==='copycode'&&NET.code)shareText(NET.code,btnEl,'Copied!');
  if(k==='sharecode'&&NET.code)shareText(`Join my Coast Run room! Code: ${NET.code} · Open: ${roomJoinUrl(NET.code)}`,btnEl,'Copied!');
  if(k==='chat'){const inp=$('rchat');if(inp&&inp.value.trim()){sendChat(inp.value);inp.value=''}}
  if(k==='ready'&&inRoom()&&!NET.host&&NET.players[NET.me]){
    const next=NET.players[NET.me].ready===false;
    NET.players[NET.me].ready=next;
    send({t:'ready',v:next});panel();
  }
  if(k.startsWith('addp:')){
    const pid=k.slice(5),p=NET.players[pid];
    if(p){
      const tag=p.tag||('CR-'+[...Array(6)].map(()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join(''));
      upsertFriend({n:p.n,tag,car:p.car});
      NET.msg=`Added ${p.n} to your Friends list!`;
      if(NET.done)results();else panel();
    }
  }
  if(k.startsWith('kick:')&&NET.host){
    const pid=k.slice(5),c=NET.conns.find(x=>x.peer===pid);
    if(c){try{c.send({t:'no',why:'Removed from room by host.'})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}dropped(c)},120)}
  }
  if(k==='map'&&NET.host){let i=NET.map;do i=(i+1)%MAPS.length;while(!open_(i));NET.map=map=i;lobby();roster();panel()}
  if(k==='go'&&NET.host&&Object.keys(NET.players).length>1){const grid=buildGrid();send({t:'go',map:NET.map,grid});setTimeout(()=>race(NET.map,grid),80)}
  if(k==='room'){lobby();if(NET.host)roster();panel()}
});

/* Allow pressing Enter to send room chat or join room */
$('stage').addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  if(e.target&&e.target.id==='rchat'&&e.target.value.trim()){sendChat(e.target.value);e.target.value=''}
  else if(e.target&&e.target.id==='rc'&&e.target.value.trim()){joinRoom(e.target.value)}
});

/* Auto-open Multiplayer with room code pre-filled when opened via ?room=XXXXX invite link */
try{
  const qp=new URLSearchParams(location.search).get('room');
  if(qp&&/^[A-Z2-9]{5}$/i.test(qp.trim())){
    NET._prefillCode=qp.trim().toUpperCase();
    NET.msg='Room invite detected! Tap Join Room to connect.';
    setTimeout(()=>{if(!inRoom()&&!run)panel()},450);
  }
}catch(e){}

lobby();
