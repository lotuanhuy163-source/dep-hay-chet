const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000;
const srv=http.createServer((q,r)=>fs.readFile(path.join(__dirname,'index.html'),(e,d)=>{
  if(e){r.writeHead(500);return r.end('Thiếu index.html')}
  r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(d)}));
const wss=new WebSocketServer({server:srv,perMessageDeflate:false});
// [nhóm, giá, điểm]: phải khớp danh sách trong index.html
const IT=[[0,20,4],[0,70,12],[1,25,5],[1,65,11],[2,20,5],[2,60,12],[3,20,5],[3,60,12],[4,20,4],[4,70,13]];
const W=640,H=400,MAXSP=190,GYM_CD=1500,rooms={};let uid=1;
const rnd=n=>Math.random()*n|0;
const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const sc=(p,hot)=>{let s=p.base+p.fit;const k=new Set();p.own.forEach(i=>{s+=IT[i][2]*(IT[i][0]==hot?2:1);k.add(IT[i][0])});if(k.size>=3)s+=6;return Math.max(0,Math.round(s))};
const reset=p=>Object.assign(p,{alive:1,dead:0,base:5+rnd(11),fit:0,own:new Set(),money:120,gym:0,spa:0,x:320,y:340,lt:0,lastGym:0,lastEgg:0});
const getRoom=c=>rooms[c]||(rooms[c]={code:c,ph:'lobby',day:0,hot:0,tl:0,P:new Map(),G:null,T:[],log:[],msg:''});
const alive=r=>[...r.P.values()].filter(p=>p.alive);

function startDay(r){r.day++;r.hot=rnd(5);r.ph='day';r.tl=45;r.log=[];
  r.P.forEach(p=>{if(p.alive){p.own=new Set();p.money=120;p.fit/=2;p.gym=0;p.spa=0}})}
function toDusk(r){r.ph='dusk';r.tl=8;const A=alive(r),mn=Math.min(...A.map(p=>sc(p,r.hot)));
  r.T=A.filter(p=>sc(p,r.hot)==mn).map(p=>p.id)}
function toNight(r){r.ph='night';r.tl=25;r.log=[];
  alive(r).forEach((p,i)=>{p.x=60+(i*97)%520;p.y=340;p.dead=0;p.lt=Date.now()});
  r.G={x:320,y:40,sp:100+r.day*10,bl:5}}
function toDawn(r){const f=[];
  r.T.forEach(id=>{const p=r.P.get(id);if(p&&p.dead){p.alive=0;f.push(p.name)}});
  r.msg=f.length?f.join(' và ')+' đã bị ma bắt.':'Không ai bị bắt, ai cũng sống sót!';
  const A=alive(r);
  if(A.length<=1){r.ph='over';r.tl=12;r.msg=A.length?'🏆 '+A[0].name+' là người sống sót cuối cùng!':'Không ai sống sót…'}
  else{r.ph='dawn';r.tl=6}}
function night(r,dt){
  const G=r.G,all=r.T.map(id=>r.P.get(id)),live=all.filter(p=>p&&!p.dead);
  if(live.length){
    const tg=live.reduce((a,b)=>d2(a,G)<d2(b,G)?a:b),dx=tg.x-G.x,dy=tg.y-G.y,d=Math.hypot(dx,dy)||1;
    G.x+=dx/d*G.sp*dt;G.y+=dy/d*G.sp*dt;G.bl-=dt;
    if(G.bl<=0&&d>130){G.bl=6;G.x+=dx/d*90;G.y+=dy/d*90}
    for(const p of live)if(d2(p,G)<22*22){p.dead=1;r.log.unshift('👻 '+p.name+' bị ma bắt!')}}
  if(r.tl<=0||!all.some(p=>p&&!p.dead))toDawn(r)}
function tick(r,dt){
  if(r.ph=='lobby')return;
  r.tl-=dt;
  if(r.ph=='day'){if(r.tl<=0)toDusk(r)}
  else if(r.ph=='dusk'){if(r.tl<=0)toNight(r)}
  else if(r.ph=='night')night(r,dt);
  else if(r.ph=='dawn'){if(r.tl<=0)startDay(r)}
  else if(r.ph=='over'&&r.tl<=0){r.ph='lobby';r.day=0;r.P.forEach(reset)}}
function snap(r,me){
  const reveal=!['lobby','day'].includes(r.ph);
  return {t:'s',ph:r.ph,day:r.day,hot:r.hot,tl:Math.ceil(r.tl),me:me.id,host:r.P.keys().next().value,code:r.code,msg:r.msg,
    log:r.log.slice(0,5),G:r.ph=='night'&&r.G?{x:Math.round(r.G.x),y:Math.round(r.G.y)}:null,T:reveal?r.T:[],
    P:[...r.P.values()].map(p=>({id:p.id,name:p.name,alive:p.alive,dead:p.dead,x:Math.round(p.x),y:Math.round(p.y),
      s:(p==me||reveal)?sc(p,r.hot):null,
      ...(p==me?{money:p.money,own:[...p.own],gym:p.gym%8,spa:p.spa}:{})}))}}

wss.on('connection',ws=>{
  let r=null,me=null;
  if(ws._socket)ws._socket.setNoDelay(true);
  ws.on('message',raw=>{
    let m;try{m=JSON.parse(raw)}catch{return}
    if(m.t=='ping'){ws.send('{"t":"pong","c":'+(+m.c||0)+'}');return}
    if(m.t=='join'&&!me){
      const room=getRoom(String(m.room||'ABCD').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)||'ABCD');
      if(room.ph!='lobby'||room.P.size>=8){ws.send(JSON.stringify({t:'err',m:'Phòng đang chơi hoặc đã đầy, hãy thử mã phòng khác.'}));return}
      r=room;me=reset({id:uid++,name:String(m.name||'Người chơi').slice(0,12),ws});r.P.set(me.id,me);return}
    if(!me||!r||!r.P.has(me.id))return;
    if(m.t=='start'&&r.ph=='lobby'&&me.id==r.P.keys().next().value&&r.P.size>=2){r.P.forEach(reset);startDay(r);return}
    if(m.t=='pos'&&r.ph=='night'&&me.alive&&!me.dead){
      const now=Date.now(),dt=Math.min(.5,Math.max(0,(now-me.lt)/1e3));me.lt=now;
      let nx=Number.isFinite(+m.x)?+m.x:me.x,ny=Number.isFinite(+m.y)?+m.y:me.y;
      nx=Math.max(12,Math.min(W-12,nx));ny=Math.max(12,Math.min(H-12,ny));
      const dx=nx-me.x,dy=ny-me.y,d=Math.hypot(dx,dy),mx=MAXSP*dt;
      if(d>mx&&d>0){nx=me.x+dx/d*mx;ny=me.y+dy/d*mx}
      me.x=nx;me.y=ny;return}
    if(r.ph!='day'||!me.alive)return;
    if(m.t=='buy'){const i=m.i|0,it=IT[i];if(it&&!me.own.has(i)&&me.money>=it[1]){me.money-=it[1];me.own.add(i)}}
    else if(m.t=='gym'){const n=Date.now();if(n-me.lastGym<GYM_CD)return;me.lastGym=n;me.gym++;if(me.gym%8==0)me.fit+=4}
    else if(m.t=='spa'){if(!me.spa&&me.money>=30){me.spa=1;me.money-=30;me.fit+=8}}
    else if(m.t=='egg'){const t=r.P.get(m.to|0);
      if(t&&t.alive&&t!=me&&me.money>=15&&Date.now()-me.lastEgg>=800){me.lastEgg=Date.now();me.money-=15;t.fit-=7;r.log.unshift('🥚 '+me.name+' ném trứng vào '+t.name+'!')}}
  });
  ws.on('close',()=>{
    if(!r||!me)return;
    r.P.delete(me.id);
    if(!r.P.size){delete rooms[r.code];return}
    if(!['lobby','over'].includes(r.ph)&&alive(r).length<=1){
      const A=alive(r);r.ph='over';r.tl=12;r.msg=A.length?'🏆 '+A[0].name+' thắng!':'Ván đấu kết thúc'}});
});
// vòng lặp 20 lần/giây: ban đêm gửi mỗi tick (20Hz), ban ngày gửi 10Hz cho nhẹ
let tk=0,lastT=Date.now();
setInterval(()=>{tk++;const n=Date.now(),dt=Math.min(.2,(n-lastT)/1e3);lastT=n;
  for(const r of Object.values(rooms)){
    tick(r,dt);
    if(r.ph!='night'&&tk%2)continue;
    for(const p of r.P.values())if(p.ws.readyState==1)p.ws.send(JSON.stringify(snap(r,p)))}},50);
srv.listen(PORT,()=>console.log('Đẹp Hay Chết online chạy tại cổng '+PORT));
