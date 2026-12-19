// Lõi trò chơi dùng chung: server.js (online) và index.html (offline với bot) đều chạy đúng đoạn mã này.
(function(root){
'use strict';
const IT=[[0,20,4],[0,70,12],[1,25,5],[1,65,11],[2,20,5],[2,60,12],[3,20,5],[3,60,12],[4,20,4],[4,70,13]]; // [nhóm, giá, điểm]: khớp danh sách trong index.html
// ===== Bản đồ thành phố 30x20 ô =====
const CELL=80,COLS=30,ROWS=20,W=COLS*CELL,H=ROWS*CELL;
const BXS=[2,9,16,23],BYS=[2,8,14],PARKS={'1,1':1,'2,0':1};
const BL=[],PK=[],SOLID=new Uint8Array(COLS*ROWS);
BYS.forEach((r,j)=>BXS.forEach((c,i)=>{
  if(PARKS[i+','+j]){PK.push({c,r,w:5,h:4});return}
  if((i+j)%2==0)BL.push({c,r,w:2,h:4},{c:c+3,r,w:2,h:4});else BL.push({c,r,w:5,h:4})}));
BL.forEach(b=>{for(let y=b.r;y<b.r+b.h;y++)for(let x=b.c;x<b.c+b.w;x++)SOLID[y*COLS+x]=1});
function blocked(x,y,r){
  if(x<r||y<r||x>W-r||y>H-r)return true;
  const x0=Math.floor((x-r)/CELL),x1=Math.floor((x+r)/CELL),y0=Math.floor((y-r)/CELL),y1=Math.floor((y+r)/CELL);
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++)if(SOLID[cy*COLS+cx]){
    const nx=Math.max(cx*CELL,Math.min(x,cx*CELL+CELL)),ny=Math.max(cy*CELL,Math.min(y,cy*CELL+CELL));
    if((x-nx)**2+(y-ny)**2<r*r)return true}
  return false}
function slide(o,dx,dy,r){ // đi có trượt dọc tường, trả về quãng đã đi thực tế
  const ox=o.x,oy=o.y,nx=o.x+dx,ny=o.y+dy;
  if(!blocked(nx,ny,r)){o.x=nx;o.y=ny}else if(!blocked(nx,o.y,r))o.x=nx;else if(!blocked(o.x,ny,r))o.y=ny;
  return Math.hypot(o.x-ox,o.y-oy)}
// ===== hằng số và tiện ích =====
const TD=(typeof process!=='undefined'&&process.env&&+process.env.T_DAY)||300,TN=(typeof process!=='undefined'&&process.env&&+process.env.T_NIGHT)||120; // ban ngày 5 phút, ban đêm 2 phút
const MAXDAY=7,TEASE=['{n} chạy chậm hơn cả con ốc sên, ma bắt cái là dính!','{n} bị ma tóm gọn, đẹp mà chạy dở quá nha!','Ma gọi tên {n}: "Em ơi, đứng lại cho anh/chị bắt!" 👻','{n} bị ma ôm một cái, hồn bay phách lạc luôn rồi!','Ngoại hình thì chưa ai khen, chạy thì {n} cũng thua con ma!','{n} bị bắt rồi, ai có gương cho {n} mượn chút không? 🪞','Nghe nói {n} đẹp hay chết, hôm nay thì chết thật! 💀','Ma bảo: "{n} nhìn dễ bắt quá nên bắt luôn!"','Ma còn không muốn bắt {n}, nhưng nhìn đi nhìn lại thì {n} chậm quá, bắt cho nhanh!','{n} chạy mà tưởng đang đi dạo, ma bắt được cũng thấy nhục giùm!','Cả phòng đang nhìn {n} bị bắt, xin chia buồn, mà thật ra cũng hơi buồn cười!','{n} mua cả đống đồ mà vẫn đứng chót, tiền đúng là không mua được nhan sắc! 💸','Ma bắt {n} xong còn chê: "Bắt dễ quá, chẳng có cảm giác thành tựu gì!"','{n} chạy trối chết mà vẫn bị bắt, chắc chân to mỗi cái bề ngoài!','Điểm đẹp của {n} thấp đến mức ma đi ngang cũng tưởng đang nhặt rác! 🗑️','{n} ơi, lần sau cứ đứng yên cho ma bắt đỡ mất công chạy, chạy cũng có thoát đâu!','Tin nóng: {n} vừa lập kỷ lục chạy chậm nhất thành phố đêm nay! 🐌','{n} đẹp kiểu gì mà ma nhìn thấy cũng không thèm tha vậy trời?','Gương soi {n} xong tự nứt, ma bắt {n} xong tự thấy tội lỗi! 🪞','Đêm nay {n} là đồ ăn nhẹ của ma, lần sau nhớ tập gym thật chứ đừng chỉ bấm cho vui!','Ma: "Trong 5 người, tui bắt {n} vì nhìn {n} là biết bắt được liền!"','{n} mua đồ hiệu mà ma vẫn bắt, đồ đẹp mà người đi cùng thì sao đẹp được! 😬','Cả thành phố đang cười {n} đó, ai bảo đẹp hay chết cho đã! 🤣','{n} bị bắt gọn tới mức ma chưa kịp khởi động xong!','Nghe tiếng hét của {n} là biết ma đã bắt được con mồi dễ nhất đêm nay! 😱','{n} chạy kiểu gì mà ma đuổi theo còn ngáp được, đỉnh thật sự!','Bài học hôm nay: đứng chót thì chạy cũng vô ích, {n} nhớ chưa? 📚','Mẹ ma gọi về ăn cơm, nhưng ma bắt {n} trước cho nhanh rồi về!'],MAXSP=190,GYM_CD=1500,PR=12,GR=16;let uid=1;
const RUN_BONUS=.25,RUNK=n=>1+RUN_BONUS*(1-Math.exp(-(n||0)/28)); // chạy bộ nhiều thì chạy nhanh hơn: tăng chậm dần, tối đa +25% (~28 lần tập đạt ~63%)
const BLINK=110,BLINK_CD=5,GH_SP=d=>Math.min(176,158+d*3); // ma do người chơi: tốc độ theo ngày, dịch chuyển 110px mỗi 5s
const INTER=[];for(const sy of [1,7,13,19])for(const sx of [1,8,15,22,29])INTER.push({x:sx*CELL,y:sy*CELL});
const cellOf=(x,y)=>Math.max(0,Math.min(ROWS-1,Math.floor(y/CELL)))*COLS+Math.max(0,Math.min(COLS-1,Math.floor(x/CELL)));
const cc=c=>({x:(c%COLS+.5)*CELL,y:((c/COLS|0)+.5)*CELL});
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const diagOk=(cx,cy,dx,dy)=>!(dx&&dy&&(SOLID[cy*COLS+cx+dx]||SOLID[(cy+dy)*COLS+cx]));
function flow(c0){ // BFS khoảng cách đường đi (theo ô) tới ô c0: ma và bot dùng để vòng qua nhà
  const d=new Int16Array(COLS*ROWS).fill(-1),q=[c0];d[c0]=0;
  for(let h=0;h<q.length;h++){const c=q[h],cx=c%COLS,cy=(c/COLS)|0;
    for(const [dx,dy] of DIRS){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;const n=ny*COLS+nx;
      if(d[n]>=0||SOLID[n]||!diagOk(cx,cy,dx,dy))continue;d[n]=d[c]+1;q.push(n)}}
  return d}
function nextCell(fd,c){const cx=c%COLS,cy=(c/COLS)|0;let best=c,bv=fd[c];
  for(const [dx,dy] of DIRS){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;const n=ny*COLS+nx;
    if(fd[n]<0||fd[n]>=bv||!diagOk(cx,cy,dx,dy))continue;bv=fd[n];best=n}
  return best}
function clearLine(a,b,r){const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/16);
  for(let i=1;i<n;i++)if(blocked(a.x+dx*i/n,a.y+dy*i/n,r))return false;return true}
const rnd=n=>Math.random()*n|0;
const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const sc=(p,hot)=>{let s=p.base+p.fit;const k=new Set();p.own.forEach(i=>{s+=IT[i][2]*(IT[i][0]==hot?2:1);k.add(IT[i][0])});if(k.size>=3)s+=6;return Math.max(0,Math.round(s))};
const reset=p=>Object.assign(p,{alive:1,dead:0,base:5+rnd(11),fit:0,own:new Set(),money:120,gym:0,spa:0,tr:[0,0,0,0,0],spn:0,hit:0,pen:0,x:320,y:340,lt:0,bud:0,lastGym:0,lastEgg:0,fd:null,fl:false,goalC:-1,bt:0});
const alive=r=>[...r.P.values()].filter(p=>p.alive);
const newRoom=c=>({code:c,ph:'lobby',day:0,hot:0,tl:0,P:new Map(),G:null,T:[],log:[],msg:'',dirty:false,gid:0});

// ===== luật chơi =====
function startDay(r){r.day++;r.hot=rnd(5);r.ph='day';r.tl=TD;r.log=[];
  r.P.forEach(p=>{if(p.alive){p.money=120;p.dead=0;p.gym=0;p.spa=0 /* đồ đã mua và điểm tập/spa được giữ lại, chồng qua từng ngày */}})}
function toDusk(r){r.ph='dusk';r.tl=8;
  // chia 2 phe: 1 người chọn ngẫu nhiên làm MA (phe Ma), những người còn lại là phe Người; mục tiêu là người đẹp thấp nhất phe Người
  const A0=alive(r);r.gid=A0[rnd(A0.length)].id;
  const A=A0.filter(p=>p.id!=r.gid),mn=Math.min(...A.map(p=>sc(p,r.hot)));
  r.T=A.filter(p=>sc(p,r.hot)==mn).map(p=>p.id)}
function toNight(r){r.ph='night';r.tl=TN;r.log=[];
  // phe Người rải ngẫu nhiên ở các ngã tư; Ma xuất hiện ở ngã tư cách mục tiêu ~900px (không quá xa, không quá gần)
  const sp=INTER.slice().sort(()=>Math.random()-.5),A=alive(r),gp=r.P.get(r.gid),H=A.filter(p=>p!=gp),hum=!!gp&&!gp.bot;
  H.forEach((p,i)=>{const s=sp[i%sp.length];p.x=s.x;p.y=s.y;p.dead=0;p.bud=0;p.lt=Date.now();p.fd=null;p.fl=false;p.goalC=-1;p.bt=0});
  const T=H.filter(p=>r.T.includes(p.id));let gs=sp[0],bs=1e9;
  for(const s of INTER){const dT=Math.min(...(T.length?T:H).map(p=>Math.hypot(p.x-s.x,p.y-s.y))),dA=Math.min(...H.map(p=>Math.hypot(p.x-s.x,p.y-s.y)));
    if(dA<300)continue;const sc_=Math.abs(dT-900);if(sc_<bs){bs=sc_;gs=s}}
  // pid: id người đang điều khiển ma (0 nếu ma do máy điều khiển, ví dụ bot làm ma)
  r.G={x:gs.x,y:gs.y,vx:0,vy:0,sp:hum?GH_SP(r.day):115+r.day*12,bl:hum?2:5,F:{},wait:10,fgc:-1,fg:null,pid:gp?gp.id:0};
  if(gp){gp.x=gs.x;gp.y=gs.y;gp.dead=0;gp.bud=0;gp.lt=Date.now();gp.fd=null;gp.fl=false;gp.goalC=-1;gp.bt=0}}
function toDawn(r){const f=[];
  // bị ma bắt KHÔNG bị loại: mất nửa số đồ đã mua (món điểm cao nhất trước), bị trừ 6 điểm đẹp, và cả phòng được xem một câu trêu
  r.T.forEach(id=>{const p=r.P.get(id);if(p&&p.dead){p.hit=(p.hit||0)+1;
    const L=[...p.own].sort((a,b)=>IT[b][2]-IT[a][2]),n=Math.ceil(L.length/2);L.slice(0,n).forEach(i=>p.own.delete(i));p.fit-=6;p.dead=0;
    f.push({name:p.name,n})}});
  const gn=(r.P.get(r.gid)||{}).name||'Ma';
  r.msg=f.length?f.map(x=>TEASE[rnd(TEASE.length)].replace(/\{n\}/g,x.name)+' (Phạt: mất '+x.n+' món đồ và -6 điểm đẹp)').join('\n'):'Không ai bị bắt, ma '+gn+' hụt rồi!';
  if(r.day>=MAXDAY){const A=alive(r).sort((a,b)=>sc(b,r.hot)-sc(a,r.hot));r.ph='over';r.tl=12;r.msg+='\n🏆 Hết '+MAXDAY+' ngày: '+A[0].name+' đẹp nhất ('+sc(A[0],r.hot)+' điểm) và thắng!'}
  else{r.ph='dawn';r.tl=f.length?9:6}}
function night(r,dt){
  const G=r.G,all=r.T.map(id=>r.P.get(id)),live=all.filter(p=>p&&!p.dead),gp=r.P.get(G.pid),hum=!!gp&&!gp.bot;
  const catchAll=()=>{for(const p of live)if(!p.dead&&d2(p,G)<22*22){p.dead=1;r.dirty=true;r.log.unshift('👻 '+p.name+' bị ma bắt!')}};
  if(G.wait>0){G.wait-=dt;G.vx=G.vy=0;if(G.wait<=0){G.wait=0;r.dirty=true}} // 10 giây đầu: ma chưa xuất hiện, mọi người tự do chạy
  else if(hum){ // ma do người chơi điều khiển: vị trí lấy từ máy người đó (đã giới hạn tốc độ ở onMessage)
    const ox=G.x,oy=G.y;G.x=gp.x;G.y=gp.y;G.bl-=dt;
    G.vx+=((G.x-ox)/dt-G.vx)*.2;G.vy+=((G.y-oy)/dt-G.vy)*.2;catchAll()}
  else if(live.length){
    // ma do máy: chọn mục tiêu gần nhất THEO ĐƯỜNG ĐI (không phải đường chim bay), rồi bám theo đường phố
    const gc=cellOf(G.x,G.y);let tg=null,bd=1e9,fd=null;
    for(const p of live){const c=cellOf(p.x,p.y);let f=G.F[p.id];if(!f||f.c!=c)f=G.F[p.id]={c,d:flow(c)};
      const v=f.d[gc],dist=v<0?5e3+Math.hypot(p.x-G.x,p.y-G.y):v;if(dist<bd){bd=dist;tg=p;fd=f.d}}
    const direct=clearLine(G,tg,GR),dd=Math.hypot(tg.x-G.x,tg.y-G.y)||1;let ax=tg.x,ay=tg.y;
    if(!direct&&fd[gc]>0){const best=nextCell(fd,gc);if(best!=gc){const q=cc(best);ax=q.x;ay=q.y}}
    const sx=ax-G.x,sy=ay-G.y,sl=Math.hypot(sx,sy)||1,ox=G.x,oy=G.y;
    slide(G,sx/sl*G.sp*dt,sy/sl*G.sp*dt,GR);
    G.vx=(G.x-ox)/dt;G.vy=(G.y-oy)/dt;G.bl-=dt;
    // dịch chuyển chớp nhoáng chỉ khi nhìn thẳng thấy mục tiêu (đường trống) và còn xa
    if(G.bl<=0&&direct&&dd>220){const nx=G.x+(tg.x-G.x)/dd*BLINK,ny=G.y+(tg.y-G.y)/dd*BLINK;
      if(!blocked(nx,ny,GR)){G.bl=6;G.x=nx;G.y=ny}}
    catchAll()}
  else{G.vx=G.vy=0}
  if(r.tl<=0||all.some(p=>p&&p.dead)||!all.some(p=>p&&!p.dead))toDawn(r)} // ma bắt được 1 người là kết thúc đêm ngay
function tick(r,dt){
  if(r.ph=='lobby')return;
  r.tl-=dt;
  if(r.ph=='day'){if(r.tl<=0)toDusk(r)}
  else if(r.ph=='dusk'){if(r.tl<=0)toNight(r)}
  else if(r.ph=='night')night(r,dt);
  else if(r.ph=='dawn'){if(r.tl<=0)startDay(r)}
  else if(r.ph=='over'&&r.tl<=0){r.ph='lobby';r.day=0;r.gid=0;r.P.forEach(reset)}}
// hành động ban ngày (người và bot dùng chung)
function dayAct(r,me,m){
  if(r.ph!='day'||!me.alive)return false;
  if(m.t=='buy'){const i=m.i|0,it=IT[i];if(it&&!me.own.has(i)&&me.money>=it[1]){me.money-=it[1];me.own.add(i)}}
  else if(m.t=='gym'){const n=Date.now();if(n-me.lastGym>=GYM_CD){me.lastGym=n;me.gym++;if(me.gym%8==0)me.fit+=4;const k=m.k|0;me.tr[k>=0&&k<5?k:1]++ /* 0 chạy bộ, 1 ghế đẩy, 2 giàn tạ, 3 tạ đơn, 4 bao cát: tích lũy suốt ván */}}
  else if(m.t=='spa'){if(!me.spa&&me.money>=30){me.spa=1;me.spn++;me.money-=30;me.fit+=8}}
  else if(m.t=='egg'){const t=r.P.get(m.to|0);
    if(t&&t.alive&&t!=me&&me.money>=15&&Date.now()-me.lastEgg>=800){me.lastEgg=Date.now();me.money-=15;t.fit-=7;r.eg=r.eg||[];r.eg.push({n:(r.egN=(r.egN||0)+1),f:me.id,to:t.id});if(r.eg.length>6)r.eg.shift();r.log.unshift('🥚 '+me.name+' ném trứng vào '+t.name+'!');r.dirty=true}}
  else return false;
  return true}

// ===== bot =====
function botDay(r,p,dt){
  p.bt-=dt;if(p.bt>0)return;p.bt=.6+Math.random()*1.4;
  const x=Math.random(),aff=[];
  IT.forEach((it,i)=>{if(!p.own.has(i)&&p.money>=it[1])aff.push([i,it[2]*(it[0]==r.hot?2:1)/it[1]*(.6+Math.random()*.8)])});
  if(aff.length&&x<.5){aff.sort((a,b)=>b[1]-a[1]);dayAct(r,p,{t:'buy',i:aff[0][0]});r.dirty=true;return}
  if(!p.spa&&p.money>=30&&x<.6){dayAct(r,p,{t:'spa'});r.dirty=true;return}
  if(x<.78){dayAct(r,p,{t:'gym',k:rnd(5)});return}
  if(p.money>=15&&x<.78+p.ag){const o=alive(r).filter(q=>q!=p);if(o.length)dayAct(r,p,{t:'egg',to:o[rnd(o.length)].id})}}
function ghostField(G){const c=cellOf(G.x,G.y);if(G.fgc!=c){G.fgc=c;G.fg=flow(c)}return G.fg}
function followField(p,fd,dt){
  const mc=cellOf(p.x,p.y);if(fd[mc]<0)return;
  const t=cc(fd[mc]>0?nextCell(fd,mc):mc),sx=t.x-p.x,sy=t.y-p.y,sl=Math.hypot(sx,sy);
  if(sl<2)return;const st=Math.min(sl,p.spd*RUNK(p.tr&&p.tr[0])*dt);slide(p,sx/sl*st,sy/sl*st,PR)}
function botNight(r,p,dt){
  if(!p.alive||p.dead)return;
  const G=r.G,mc=cellOf(p.x,p.y),on=G.wait<=0;
  const flee=on&&(r.T.includes(p.id)||Math.hypot(p.x-G.x,p.y-G.y)<300);
  p.bt-=dt;
  if(flee!=p.fl){p.fl=flee;p.fd=null;p.goalC=-1;p.bt=0}
  if(p.bt<=0){p.bt=.3+Math.random()*.2;
    if(flee){ // chạy tới ô mình đến kịp trước ma và xa ma nhất (theo đường đi)
      const dg=ghostField(G),dm=flow(mc);let g=p.goalC;
      if(g<0||dm[g]<3||dm[g]>=dg[g]-1){let bs=-1e9;g=-1;
        for(let c=0;c<COLS*ROWS;c++){if(dm[c]<4||dm[c]>18||dg[c]<0||dm[c]>=dg[c]-1)continue;const s=dg[c]-dm[c]*.5+Math.random()*2;if(s>bs){bs=s;g=c}}}
      if(g<0){let bs=-1;for(let c=0;c<COLS*ROWS;c++)if(dm[c]>0&&dm[c]<=6&&dg[c]>bs){bs=dg[c];g=c}}
      p.goalC=g;p.fd=g>=0?flow(g):null}
    else if(!p.fd||p.fd[mc]<=1){const s=INTER[rnd(INTER.length)];p.fd=flow(cellOf(s.x,s.y))}}
  if(p.fd)followField(p,p.fd,dt)}
function botThink(r,dt){
  for(const p of r.P.values()){if(!p.bot)continue;
    if(r.ph=='day')botDay(r,p,dt);else if(r.ph=='night'&&r.G&&p.id!=r.G.pid)botNight(r,p,dt)}}

// ===== gói tin =====
function snap(r,me){ // gói đầy đủ (riêng cho từng người, gửi thưa hoặc khi có sự kiện)
  const reveal=!['lobby','day'].includes(r.ph),G=r.G;
  return {t:'s',ph:r.ph,day:r.day,hot:r.hot,tl:Math.ceil(r.tl),me:me.id,host:r.P.keys().next().value,code:r.code,msg:r.msg,
    log:r.log.slice(0,5),eg:r.eg||[],G:r.ph=='night'&&G?{x:Math.round(G.x),y:Math.round(G.y),vx:Math.round(G.vx),vy:Math.round(G.vy),w:Math.ceil(G.wait),bl:Math.ceil(Math.max(0,G.bl))}:null,T:reveal?r.T:[],gid:reveal?r.gid:0,gsp:r.ph=='night'&&G?Math.round(G.sp):0,
    P:[...r.P.values()].map(p=>({id:p.id,name:p.name,b:p.bot?1:0,alive:p.alive,dead:p.dead,h:p.hit||0,x:Math.round(p.x),y:Math.round(p.y),
      s:(p==me||reveal)?sc(p,r.hot):null,
      bd:[...p.tr,p.spn*2+(p.own.has(6)?1:0)+(p.own.has(7)?2:0)], // ngoại hình thấy được: chân, ngực, vai, bắp tay, nắm đấm, mặt (spa + son môi + makeup)
      ...(p==me?{money:p.money,own:[...p.own],gym:p.gym%8,spa:p.spa}:{})}))}}
function nmsg(r){const G=r.G; // gói ban đêm siêu nhẹ: giống nhau cho mọi người nên chỉ stringify 1 lần
  return JSON.stringify({t:'n',tl:Math.ceil(r.tl),G:[Math.round(G.x),Math.round(G.y),Math.round(G.vx),Math.round(G.vy),Math.ceil(G.wait),Math.ceil(Math.max(0,G.bl))],
    P:alive(r).map(p=>[p.id,Math.round(p.x),Math.round(p.y),p.dead])})}
const sendSnap=(r,p)=>{if(p.send)p.send(JSON.stringify(snap(r,p)))};

// ===== API =====
const canJoin=r=>r.ph=='lobby'&&r.P.size<8;
function addPlayer(r,o){
  const p=reset({id:uid++,name:String(o.name||'Người chơi').slice(0,12),send:o.send||null,canSend:o.canSend||(()=>true),bot:!!o.bot});
  if(p.bot){p.spd=118+Math.random()*32;p.ag=.03+Math.random()*.12}
  r.P.set(p.id,p);r.dirty=true;return p}
function removePlayer(r,p){ // trả về số người còn lại trong phòng
  r.P.delete(p.id);r.dirty=true;
  if(r.P.size&&!['lobby','over'].includes(r.ph)&&alive(r).length<=1){
    const A=alive(r);r.ph='over';r.tl=12;r.msg=A.length?'🏆 '+A[0].name+' thắng!':'Ván đấu kết thúc'}
  return r.P.size}
function onMessage(r,me,m){
  if(m.t=='ping'){if(me.send)me.send('{"t":"pong","c":'+(+m.c||0)+'}');return}
  if(!r.P.has(me.id))return;
  if(m.t=='start'&&r.ph=='lobby'&&me.id==r.P.keys().next().value&&r.P.size>=2){r.P.forEach(reset);startDay(r);r.dirty=true;return}
  if(m.t=='pos'&&r.ph=='night'&&me.alive&&!me.dead){
    if(r.G&&r.G.pid==me.id&&r.G.wait>0)return; // ma đứng yên trong 10 giây đầu
    // ngân sách quãng đường: chịu được jitter mạng (gói đến dồn) mà vẫn chặn gian lận tốc độ
    const now=Date.now(),dt=Math.min(.25,Math.max(0,(now-me.lt)/1e3));me.lt=now;
    const ms=MAXSP*RUNK(me.tr[0]);me.bud=Math.min(ms*.15,me.bud+ms*dt);
    let nx=Number.isFinite(+m.x)?+m.x:me.x,ny=Number.isFinite(+m.y)?+m.y:me.y;
    nx=Math.max(12,Math.min(W-12,nx));ny=Math.max(12,Math.min(H-12,ny));
    const dx=nx-me.x,dy=ny-me.y,d=Math.hypot(dx,dy);
    if(d>me.bud&&d>0){nx=me.x+dx/d*me.bud;ny=me.y+dy/d*me.bud}
    me.bud-=slide(me,nx-me.x,ny-me.y,PR);return}
  if(m.t=='blink'&&r.ph=='night'&&r.G&&r.G.pid==me.id&&r.G.wait<=0&&r.G.bl<=0&&me.alive){
    // ma dịch chuyển chớp nhoáng BLINK px theo hướng m.dx,m.dy nếu đường trống
    let dx=+m.dx,dy=+m.dy;const l=Math.hypot(dx,dy);if(!(l>0)||!Number.isFinite(l))return;dx/=l;dy/=l;
    const nx=me.x+dx*BLINK,ny=me.y+dy*BLINK;
    if(!blocked(nx,ny,GR)&&clearLine(me,{x:nx,y:ny},GR)){me.x=nx;me.y=ny;r.G.bl=BLINK_CD;r.dirty=true}
    return}
  if(dayAct(r,me,m))sendSnap(r,me)} // phản hồi ngay cho người thao tác, không chờ nhịp gửi định kỳ
// Mô phỏng ~60Hz. Ban đêm gửi gói nhẹ mỗi tick, gói đầy đủ ~4Hz hoặc ngay khi có sự kiện; các pha khác ~10Hz.
function step(r,dt,tk){
  const ph0=r.ph;tick(r,dt);botThink(r,dt);
  const nt=r.ph=='night';
  if(r.ph!=ph0||r.dirty||tk%(nt?15:6)==0){
    r.dirty=false;
    for(const p of r.P.values())if(p.send)p.send(JSON.stringify(snap(r,p)))}
  else if(nt){
    const s=nmsg(r);
    for(const p of r.P.values())if(p.send&&p.canSend())p.send(s)}}

const Game={TD,TN,RUNK,CELL,COLS,ROWS,W,H,BL,PK,GR,BLINK,BLINK_CD,blocked,clearLine,slide,newRoom,canJoin,addPlayer,removePlayer,onMessage,step,
  BOT_NAMES:['Tèo Bot','Tí Bot','Bảy Bot','Lan Bot','Hùng Bot','Mai Bot','Sún Bot']};
if(typeof module!=='undefined'&&module.exports)module.exports=Game;else root.Game=Game;
})(typeof self!=='undefined'?self:this);
