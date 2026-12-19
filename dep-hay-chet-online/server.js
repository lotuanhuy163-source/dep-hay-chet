const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const {WebSocketServer}=require('ws');
const Game=require('./game.js');
const PORT=process.env.PORT||3000,TICK=16;

// index.html và game.js được nạp sẵn vào RAM (kèm bản gzip), tự nạp lại khi file đổi
const FILES={'/':['index.html','text/html; charset=utf-8'],'/game.js':['game.js','application/javascript; charset=utf-8']},cache={};
const load=u=>{try{const b=fs.readFileSync(path.join(__dirname,FILES[u][0]));
  cache[u]={raw:b,gz:zlib.gzipSync(b,{level:9}),tag:'"'+crypto.createHash('md5').update(b).digest('hex')+'"'}}catch{cache[u]=null}};
for(const u in FILES){load(u);fs.watchFile(path.join(__dirname,FILES[u][0]),{interval:2000},()=>load(u))}
const srv=http.createServer((q,r)=>{
  let u=q.url.split('?')[0];if(u=='/index.html')u='/';
  if(u.startsWith('/favicon')){r.writeHead(204);return r.end()}
  if(!FILES[u])u='/';
  if(!cache[u])load(u);const f=cache[u];
  if(!f){r.writeHead(500);return r.end('Thiếu file '+FILES[u][0])}
  if(q.headers['if-none-match']==f.tag){r.writeHead(304,{ETag:f.tag,'Cache-Control':'no-cache'});return r.end()}
  const gz=/\bgzip\b/.test(q.headers['accept-encoding']||'');
  const h={'Content-Type':FILES[u][1],'Cache-Control':'no-cache',ETag:f.tag,Vary:'Accept-Encoding'};
  if(gz)h['Content-Encoding']='gzip';
  r.writeHead(200,h);r.end(gz?f.gz:f.raw)});
const wss=new WebSocketServer({server:srv,perMessageDeflate:false,maxPayload:1024});
const rooms={};

wss.on('connection',ws=>{
  let r=null,me=null;
  if(ws._socket)ws._socket.setNoDelay(true);
  const send=s=>{if(ws.readyState==1)ws.send(s)},canSend=()=>ws.readyState==1&&ws.bufferedAmount<8192;
  ws.on('message',raw=>{
    let m;try{m=JSON.parse(raw)}catch{return}
    if(m.t=='ping'){send('{"t":"pong","c":'+(+m.c||0)+'}');return}
    if(m.t=='join'&&!me){
      const code=String(m.room||'ABCD').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)||'ABCD',room=rooms[code]||(rooms[code]=Game.newRoom(code));
      if(!Game.canJoin(room)){send(JSON.stringify({t:'err',m:'Phòng đang chơi hoặc đã đầy, hãy thử mã phòng khác.'}));if(!room.P.size)delete rooms[code];return}
      r=room;me=Game.addPlayer(r,{name:m.name,send,canSend});return}
    if(!me||!r)return;
    Game.onMessage(r,me,m)});
  ws.on('close',()=>{
    if(!r||!me)return;
    if(!Game.removePlayer(r,me))delete rooms[r.code]})});
let tk=0,lastT=process.hrtime.bigint();
setInterval(()=>{tk++;const n=process.hrtime.bigint(),dt=Math.min(.1,Number(n-lastT)/1e9);lastT=n;
  for(const r of Object.values(rooms))Game.step(r,dt,tk)},TICK);
srv.listen(PORT,()=>console.log('Đẹp Hay Chết online chạy tại cổng '+PORT));
