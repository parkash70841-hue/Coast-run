/* Harder coin economy and surface textures. */
const PRICE={Comet:3000,Viper:8000,Bulldog:11000,Titan:14000,Mammoth:18000,Raptor:24000,Rhino:30000,Phantom:120,Wraith:180,Pulsar:220,Nova:250};
for(const[k,p]of Object.entries(PRICE))if(RIDES[k]){RIDES[k][0]=p;if(SHOPCARS[k])SHOPCARS[k][0]=p}
for(const p of Object.values(PAINTS))if(p[0])p[0]=(p[2]||'coins')=='coins'?p[0]*5:p[0]*3;
/* grey detail textures: the map colours of each track still tint them */
function detail(base,marks,n,extra,rx=1,ry=1){const t=tex(128,128,q=>{q.fillStyle=base;q.fillRect(0,0,128,128);specks(q,128,128,n,marks);extra&&extra(q)},true);t.repeat.set(rx,ry);return t}
const lines=(col,w,h,n)=>q=>{q.fillStyle=col;for(let i=0;i<n;i++)q.fillRect(Math.random()*128,Math.random()*128,w,h)};
const skin_=(m,t,bump=.05)=>{m.map=t;m.bumpMap=t;m.bumpScale=bump;m.needsUpdate=true};
skin_(grass,detail('#d8d8d8',['#fff','#999','#bbb'],1400,lines('#8886',1,6,260),2,2));
skin_(sand,detail('#dedede',['#fff','#aaa','#777'],2200,null,3,1));
skin_(rock,detail('#cfcfcf',['#eee','#888'],900,q=>{for(let i=0;i<26;i++)blob(q,Math.random()*128,Math.random()*128,5+Math.random()*14,3+Math.random()*7,i%2?'#0003':'#fff3')},2,2),.15);
skin_(railM,detail('#e2e2e2',['#fff','#aaa'],700,q=>{q.fillStyle='#0005';q.fillRect(0,40,128,4);q.fillRect(0,88,128,4);q.fillRect(62,0,3,128)},3,1));
skin_(trunk,detail('#cccccc',['#eee','#777'],500,lines('#0006',2,22,70),2,3),.1);
leaves.forEach(m=>skin_(m,detail('#d6d6d6',['#fff','#8a8a8a'],700,q=>{for(let i=0;i<70;i++)blob(q,Math.random()*128,Math.random()*128,6,3,i%2?'#0004':'#fff5')},3,2)));
skin_(stone,detail('#e8e8e8',['#fff','#aaa'],900,q=>{q.fillStyle='#0004';for(let y=0;y<128;y+=16)q.fillRect(0,y,128,2)},1,3));
skin_(carbonM,detail('#bbbbbb',['#999'],100,q=>{for(let y=0;y<128;y+=8)for(let X=0;X<128;X+=8){q.fillStyle=(X+y)%16?'#777':'#eee';q.fillRect(X,y,7,7)}},2,2),.01);
skin_(tyre,detail('#dddddd',['#999'],200,lines('#0009',128,5,14),1,3),.04);
lobby();
