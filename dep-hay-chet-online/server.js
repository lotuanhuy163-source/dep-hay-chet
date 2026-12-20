const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const {WebSocketServer}=require('ws');
const Game=require('./game.js');
const PORT=process.env.PORT||3000,TICK=20,GRACE_GAME=30000,GRACE_LOBBY=60000; // TICK=20ms (50Hz); GRACE: thời gian giữ chỗ khi rớt mạng

// index.html và game.js được nạp sẵn vào RAM (kèm bản gzip), tự nạp lại khi file đổi
const FILES={'/':['index.html','text/html; charset=utf-8'],'/game.js':['game.js','application/javascript; charset=utf-8']},cache={};
const load=u=>{try{const b=fs.readFileSync(path.join(__dirname,FILES[u][0]));
  cache[u]={raw:b,gz:zlib.gzipSync(b,{level:9}),tag:'"'+crypto.createHash('md5').update(b).digest('hex')+'"'}}catch{cache[u]=null}};
for(const u in FILES){load(u);fs.watchFile(path.join(__dirname,FILES[u][0]),{interval:5000},()=>load(u))}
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
const wss=new WebSocketServer({server:srv,perMessageDeflate:false,maxPayload:4096});
const rooms={};
const log=(...a)=>console.error('['+new Date().toISOString()+']',...a);
// Không để một lỗi lặt vặt làm sập cả server (và văng toàn bộ người chơi)
process.on('uncaughtException',e=>log('uncaughtException',e&&e.stack||e));
process.on('unhandledRejection',e=>log('unhandledRejection',e&&e.stack||e));
wss.on('error',e=>log('wss error',e&&e.message));
srv.on('clientError',(e,s)=>{try{s.destroy()}catch{}});

wss.on('connection',ws=>{
  let r=null,me=null,cnt=0,cntT=Date.now();
  ws.isAlive=true;
  ws.on('pong',()=>{ws.isAlive=true});
  ws.on('error',()=>{}); // thiếu handler này thì lỗi socket (payload quá lớn, reset...) làm sập cả process
  if(ws._socket)ws._socket.setNoDelay(true);
  const send=s=>{if(ws.readyState==1)ws.send(s)},canSend=big=>ws.readyState==1&&ws.bufferedAmount<(big?65536:8192);
  const bind=(room,p)=>{r=room;me=p;p.ws=ws;send(JSON.stringify({t:'hello',tok:p.tok}))};
  ws.on('message',raw=>{
    ws.isAlive=true;
    const n=Date.now();if(n-cntT>=1000){cntT=n;cnt=0}if(++cnt>150)return; // chặn spam gói tin
    let m;try{m=JSON.parse(raw)}catch{return}
    if(!m||typeof m!='object')return;
    try{
      if(m.t=='ping'){send('{"t":"pong","c":'+(+m.c||0)+'}');return}
      const code=String(m.room||'ABCD').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)||'ABCD';
      if(m.t=='join'&&!me){
        const room=rooms[code]||(rooms[code]=Game.newRoom(code));
        if(!Game.canJoin(room)){send(JSON.stringify({t:'err',m:'Phòng đang chơi hoặc đã đầy, hãy thử mã phòng khác.'}));if(!room.P.size)delete rooms[code];return}
        const p=Game.addPlayer(room,{name:m.name,send,canSend});p.tok=crypto.randomBytes(12).toString('hex');bind(room,p);return}
      if(m.t=='resume'&&!me){ // nối lại sau khi rớt mạng: giữ nguyên nhân vật, đồ đã mua, điểm
        const room=rooms[code],p=room&&typeof m.tok=='string'&&[...room.P.values()].find(q=>q.tok&&q.tok===m.tok);
        if(!p){send(JSON.stringify({t:'err',m:'Không thể nối lại (phòng đã đóng hoặc bạn đã bị loại khỏi phòng). Hãy vào lại phòng.'}));return}
        if(p.ws&&p.ws!==ws){try{p.ws.terminate()}catch{}} // đóng kết nối cũ còn treo
        Game.attachPlayer(room,p,{send,canSend});bind(room,p);return}
      if(!me||!r)return;
      if(m.t=='leave'){ // rời phòng chủ động: bỏ ngay, không giữ chỗ
        const room=r;r=null;const pl=me;me=null;pl.ws=null;
        Game.removePlayer(room,pl);if(!Game.humans(room)&&rooms[room.code]===room)delete rooms[room.code];return}
      Game.onMessage(r,me,m)
    }catch(e){log('message error',e&&e.stack||e)}});
  ws.on('close',()=>{
    if(!r||!me||me.ws!==ws)return; // đã bị kết nối mới thay thế thì bỏ qua
    try{Game.detachPlayer(r,me)}catch(e){log('detach error',e&&e.stack||e)}});
});

// Dọn dẹp định kỳ: kết nối chết, kết nối bị nghẽn quá lâu, người rớt mạng quá hạn, phòng trống
setInterval(()=>{
  for(const ws of wss.clients){
    if(ws.bufferedAmount>(1<<20)){try{ws.terminate()}catch{}continue}
    if(!ws.isAlive){try{ws.terminate()}catch{}continue}
    ws.isAlive=false;try{ws.ping()}catch{}}
  for(const [code,r] of Object.entries(rooms)){
    try{if(!Game.sweep(r,GRACE_GAME,GRACE_LOBBY))delete rooms[code]}catch(e){log('sweep error',e&&e.stack||e);delete rooms[code]}}
},15000);

let tk=0,lastT=process.hrtime.bigint();
setInterval(()=>{tk++;const n=process.hrtime.bigint(),dt=Math.min(.1,Number(n-lastT)/1e9);lastT=n;
  for(const [code,r] of Object.entries(rooms)){
    try{Game.step(r,dt,tk);r.errs=0}
    catch(e){log('step error in room',code,e&&e.stack||e);
      if((r.errs=(r.errs||0)+1)>=3){try{Game.resetRoom(r);r.errs=0}catch{delete rooms[code]}}}}},TICK);
srv.listen(PORT,()=>console.log('Đẹp Hay Chết online chạy tại cổng '+PORT));
