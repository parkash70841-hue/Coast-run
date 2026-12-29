/* Live rooms for up to 4 players over WebRTC (PeerJS). The host relays messages between guests. */
const NET={peer:null,conns:[],host:false,code:'',players:{},me:'',racing:false,done:false,msg:'',results:{},starting:false,timer:0,joinTimer:0};
const PRE='coastrun-om-',num=(n,a,b)=>Number.isFinite(n)?Math.max(a,Math.min(b,n)):a,nm=s=>String(s||'Driver').slice(0,14);
const send=(m,skip)=>NET.conns.forEach(c=>{if(c!==skip&&c.open)c.send(m)});
const inRoom=()=>!!NET.peer;
function defaultPeerOpts(){
  const web=location.protocol==='http:'||location.protocol==='https:';
  const secure=web?location.protocol==='https:':true;
  const host=web?location.hostname:'coast-run.onrender.com';
  const port=web?(location.port?Number(location.port):(secure?443:80)):443;
  return {host,port,path:'/peerjs',secure,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]}};
}
function leaveRoom(msg){const p=NET.peer,cs=NET.conns;NET.peer=null;NET.conns=[];NET.players={};NET.results={};NET.racing=false;NET.code='';NET.msg=msg||'';clearInterval(NET.timer);clearTimeout(NET.joinTimer);NET.joinTimer=0;cs.forEach(c=>{try{c.close()}catch(e){}});try{p&&p.destroy()}catch(e){}}
function roster(){send({t:'roster',players:NET.players,map:NET.map})}
function panel(){if(NET.racing)return;const list=Object.values(NET.players);
  show('MULTIPLAYER',(NET.msg?`<p class="c">${esc(NET.msg)}</p>`:'')+(!inRoom()?
   `<p>Race up to 3 friends live. Everyone needs internet.</p><div class="row"><button data-n="host">Create room</button></div><p>Or join a friend’s room</p><input id="rc" maxlength="5" placeholder="Room code" autocapitalize="characters"><button data-n="join">Join room</button>`:
   row('Room code',`<b style="font-size:24px;letter-spacing:6px;user-select:text">${NET.code}</b>`)+list.map(p=>row(esc(p.n),p.host?'Host':'Ready')).join('')+
   row('Track',NET.host?`<button data-n="map">${MAPS[NET.map].n}</button>`:MAPS[NET.map||0].n)+`<div class="row">${NET.host?(list.length>1?'<button data-n="go">Start race</button>':'<span>Waiting for players…</span>'):'<span>Waiting for the host to start…</span>'}<button data-n="leave">Leave room</button></div>`))}
function peerNew(id){if(!window.Peer){NET.msg='Multiplayer could not load.';return null}const o=Object.assign(defaultPeerOpts(),window.PEER_OPTS||{});return id?new Peer(id,o):new Peer(o)}
function acceptConn(c){if(NET.conns.includes(c))return true;if(NET.racing||NET.conns.length>=3){try{c.send({t:'no',why:NET.racing?'That race has already started.':'That room is full.'})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},300);return false}NET.conns.push(c);return true}
function hostRoom(){leaveRoom();const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';NET.code=[...Array(5)].map(()=>A[Math.random()*A.length|0]).join('');NET.host=true;NET.map=map;NET.me='host';NET.msg='Creating room…';
  const p=NET.peer=peerNew(PRE+NET.code);if(!p)return panel();
  p.on('open',()=>{if(NET.peer!==p)return;NET.players={host:{n:nm(S.name),host:true}};NET.msg='';panel()});
  p.on('disconnected',()=>{if(NET.peer===p&&!p.destroyed)try{p.reconnect()}catch(e){}});
  p.on('connection',c=>{if(c.open)acceptConn(c);c.on('open',()=>{if(acceptConn(c)&&NET.players[c.peer])roster()});
    c.on('data',m=>{if(!NET.conns.includes(c)&&!acceptConn(c))return;onHost(c,m)});c.on('close',()=>dropped(c));c.on('error',()=>dropped(c))});
  p.on('error',e=>{if(NET.peer!==p)return;leaveRoom('Could not reach the multiplayer service ('+e.type+'). Check your internet.');panel()});panel()}
function joinRoom(code){code=code.trim().toUpperCase();if(!/^[A-Z2-9]{5}$/.test(code)){NET.msg='Enter the 5-character room code.';return panel()}
  leaveRoom('Joining…');NET.host=false;NET.code=code;const p=NET.peer=peerNew();if(!p)return panel();
  const fail=why=>{if(NET.peer!==p)return;leaveRoom(why);if(run)lobby();panel()};
  NET.joinTimer=setTimeout(()=>{if(NET.peer===p&&!NET.players[NET.me])fail('Could not connect. Try the same Wi-Fi, or another network.')},15000);
  p.on('disconnected',()=>{if(NET.peer===p&&!p.destroyed)try{p.reconnect()}catch(e){}});
  p.on('open',id=>{if(NET.peer!==p)return;NET.me=id;const c=p.connect(PRE+code,{reliable:true,serialization:'json'});NET.conns=[c];
    const greet=()=>{if(NET.peer===p)c.send({t:'hi',n:nm(S.name)})};if(c.open)greet();else c.on('open',greet);
    c.on('data',onGuest);c.on('close',()=>{clearTimeout(NET.joinTimer);fail('The host left the room.')});c.on('error',()=>{clearTimeout(NET.joinTimer);fail('Connection lost.')})});
  p.on('error',e=>fail(e.type==='peer-unavailable'?'No room with that code.':'Connection problem ('+e.type+').'));panel()}
function dropped(c){NET.conns=NET.conns.filter(x_=>x_!==c);if(!NET.players[c.peer])return;delete NET.players[c.peer];rivals=rivals.filter(r=>r.id!==c.peer);send({t:'left',id:c.peer});roster();if($('panel').style.display==='block'&&!NET.racing)panel()}
function onHost(c,m){if(!m||!NET.conns.includes(c))return;const id=c.peer;
  if(m.t==='hi'){NET.players[id]={n:nm(m.n)};NET.msg='';roster();if(!NET.racing)panel()}
  else if((m.t==='s'||m.t==='fin')&&NET.players[id]){m.id=id;send(m,c);apply(m)}}
function onGuest(m){if(!m)return;
  if(m.t==='roster'){clearTimeout(NET.joinTimer);NET.joinTimer=0;NET.players=m.players;NET.map=num(m.map,0,MAPS.length-1)|0;NET.msg='';if(!NET.racing&&!run)panel()}
  else if(m.t==='go')race(num(m.map,0,MAPS.length-1)|0);
  else if(m.t==='no'){leaveRoom(String(m.why).slice(0,60));panel()}
  else if(m.t==='left'){rivals=rivals.filter(r=>r.id!==m.id);delete NET.players[m.id]}
  else apply(m)}
function apply(m){const r=rivals.find(r=>r.id===m.id);
  if(m.t==='s'&&r&&!r.T){r.net={d:num(m.d,0,100000),v:num(m.v,0,450),x:num(m.x,-1.6,1.6),at:performance.now()}}
  if(m.t==='fin'&&NET.players[m.id]){const T=num(m.time,1,3600);NET.results[m.id]=T;if(r){r.T=T;r.net=null}if(NET.done)results()}}
function race(m){NET.results={};NET.done=false;map=m;friend=false;NET.starting=true;NET.racing=true;hide();start();NET.starting=false;
  const ids=Object.keys(NET.players).filter(i=>i!==NET.me);
  rivals=ids.map((id,i)=>({id,n:nm(NET.players[id].n),d:0,v:0,top:0,lane:[-.62,.62,0][i%3],to:0}));
  clearInterval(NET.timer);NET.timer=setInterval(()=>{if(NET.racing&&!NET.done)send({t:'s',id:NET.me,d,v:paused?0:v,x})},66)}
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
  if(k==='go'&&NET.host&&Object.keys(NET.players).length>1){send({t:'go',map:NET.map});setTimeout(()=>race(NET.map),80)}
  if(k==='room'){lobby();if(NET.host)roster();panel()}});
lobby();
