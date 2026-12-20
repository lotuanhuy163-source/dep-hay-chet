// Lõi trò chơi dùng chung: server.js (online) và index.html (offline với bot) đều chạy đúng đoạn mã này.
(function(root){
'use strict';
const ITN=['Áo thun','Vest xịn','Sneaker','Giày da','Cắt tóc','Nhuộm tóc','Son môi','Makeup full','Body mist','Nước hoa Pháp'];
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
// chỗ trốn trên phố (thùng rác/bụi cây), bỏ những ô trúng nhà
const HIDE=[[4,0],[11,1],[18,0],[25,1],[5,6],[12,7],[19,6],[26,7],[4,12],[11,13],[18,12],[26,13],[7,4],[14,10],[21,16],[1,9],[28,15],[8,18]].map(([c,r])=>({x:(c+.5)*CELL,y:(r+.5)*CELL})).filter(h=>!blocked(h.x,h.y,14));
const NI=[['⚡','Nước tăng lực',25,'chạy nhanh gấp 1,6 lần trong 4,5 giây'],['🍌','Bẫy chuối',20,'đặt tại chỗ, Ma dẫm phải bị choáng 2,5 giây'],['🔦','Đèn pin',30,'chiếu Ma ở gần (dưới 260px) làm Ma chậm một nửa 3 giây']]; // [icon, tên, giá, mô tả]
const HATS=[['','Không mũ',0,0],['🧢','Mũ lưỡi trai',20,2],['🎩','Mũ chóp',35,4],['👑','Vương miện',60,7]]; // [icon, tên, giá, điểm đẹp]
const EV=['☀️ Ngày bình thường','🏷️ Giảm giá 50% đồ cửa hàng, đồ ban đêm và mũ','💆 Spa miễn phí cả ngày','⛈️ Bão! Một cửa hàng đóng cửa cả ngày','💰 Lễ thưởng: ai cũng được +60k','🥚 Trứng nặng: bị ném mất 14 điểm đẹp'];
const SHOPN=['Cửa hàng','Phòng gym','Spa','Quầy ném trứng'];
const GSK=[['👻','Cổ điển'],['🔥','Ma lửa'],['🧊','Ma băng'],['🧪','Ma độc'],['🎃','Ma bí ngô'],['😇','Thiên thần'],['😈','Ác quỷ'],['🐱','Ma mèo'],['📸','Ma ảnh'],['🍦','Kem ốc quế'],['🖐️','Bàn tay ma']]; // skin của Ma (vẽ ở mkGhost trong index.html); người làm Ma chọn ở phòng chờ, -1 là ngẫu nhiên mỗi đêm
const GP=['Ma thường','Ma tàng hình (biến mất khi đứng yên)','Ma tốc độ (chạy nhanh hơn nhưng không dịch chuyển)','Ma khứu giác (đánh hơi được người đang trốn, dịch chuyển hồi nhanh)'];
const EMO=['Cứu tui!','Ma ở sau lưng!','Chạy đi!','Tui ở đây!','Cảm ơn nha!','Haha 🤣','GG','Giúp tui với!'];
const price=(r,b)=>r.ev==1?Math.ceil(b/2):b,closed=(r,k)=>r.ev==3&&r.eva==k;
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
const WORK_PAY=25,WORK_T=25,WORK_MAX=4,MIRP=25,CROWN=60,BOUNTY=15; // làm thêm: 25s/ca, +25k, tối đa 4 ca/ngày; gương soi 25k; Hoa hậu +60k; ném trúng Hoa hậu +15k
const rnd=n=>Math.random()*n|0;
const BOT_NAMES=['Tèo Bot','Tí Bot','Bảy Bot','Lan Bot','Hùng Bot','Mai Bot','Sún Bot'];
const hostId=r=>{for(const p of r.P.values())if(!p.bot)return p.id;return 0}; // chủ phòng = người thật vào sớm nhất (bot không làm chủ phòng)
const humans=r=>{let n=0;for(const p of r.P.values())if(!p.bot)n++;return n};
const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const sc=(p,hot)=>{let s=p.base+p.fit+HATS[p.hat|0][3];const k=new Set();p.own.forEach(i=>{s+=IT[i][2]*(IT[i][0]==hot?2:1);k.add(IT[i][0])});if(k.size>=3)s+=6;return Math.max(0,Math.round(s))};
const reset=p=>Object.assign(p,{alive:1,dead:0,base:5+rnd(11),fit:0,own:new Set(),money:120,gym:0,spa:0,tr:[0,0,0,0,0],spn:0,hit:0,pen:0,hat:0,dp:null,la:'',lt2:0,inv:[0,0,0],boost:0,hid:0,hcd:0,rv:0,brib:new Set(),st:{egg:0,eggd:0,trap:0,rev:0,hide:0,work:0},x:320,y:340,lt:0,bud:0,lastGym:0,lastEgg:0,wk:0,wn:0,wpend:0,peek:{},crown:0,fd:null,fl:false,goalC:-1,bt:0});
const alive=r=>[...r.P.values()].filter(p=>p.alive);
const newRoom=c=>({code:c,ph:'lobby',day:0,hot:0,tl:0,P:new Map(),G:null,T:[],log:[],msg:'',dirty:false,gid:0,gm:0,ev:0,eva:0,gpw:0,q:[],tr:[],offers:[],ofN:0,endT:0,em:[],emN:0});

// ===== luật chơi =====
function startDay(r){r.day++;if(r.day==1)r.q=[];r.hot=rnd(5);r.ph='day';r.tl=TD;r.log=[];r.offers=[];r.tr=[];r.endT=0;
  r.ev=r.day==1?0:rnd(EV.length);r.eva=rnd(4);if(r.ev)r.log.push('📢 '+EV[r.ev]+(r.ev==3?': '+SHOPN[r.eva]+' đóng cửa':''));
  r.P.forEach(p=>{if(p.alive){p.money=r.day==1?120:p.money+(r.ev==4?60:0) /* tiền cộng dồn qua các ngày: ngày 1 có 120k, từ ngày 2 giữ số dư, không cấp lại */;p.dp=null;p.brib=new Set();p.hid=0;p.dead=0;p.gym=0;p.spa=0;p.wn=0;p.wk=0;p.wpend=0;p.peek={} /* đồ đã mua và điểm tập/spa được giữ lại, chồng qua từng ngày */}})}
function toDusk(r){r.ph='dusk';r.tl=8;r.offers=[];r.gpw=rnd(GP.length);
  // chia 2 phe: 1 người chọn ngẫu nhiên làm MA (phe Ma), những người còn lại là phe Người; mục tiêu là người đẹp thấp nhất phe Người
  const A0=alive(r);r.gid=r.gm==1?0:A0[rnd(A0.length)].id; // gm=1: Ma do máy điều khiển, không ai làm Ma (gid=0)
  const A=A0.filter(p=>p.id!=r.gid),mn=Math.min(...A.map(p=>sc(p,r.hot)));
  r.T=A.filter(p=>sc(p,r.hot)==mn).map(p=>p.id);
  r.gsk=rnd(GSK.length); // skin ngẫu nhiên của con Ma đêm nay (mỗi đêm chỉ có 1 Ma)
  
  // 👑 cuộc thi sắc đẹp: người đẹp nhất ngày hôm nay nhận thưởng; hôm sau ai ném trứng trúng họ được thêm tiền
  r.q=[];if(A0.length>=2){const mx=Math.max(...A0.map(p=>sc(p,r.hot)));r.q=A0.filter(p=>sc(p,r.hot)==mx).map(p=>p.id);r.q.forEach(id=>{const p=r.P.get(id);p.money+=CROWN;p.crown=(p.crown||0)+1})}}
function toNight(r){r.ph='night';r.tl=TN;r.log=[];r.tr=[];r.endT=0;r.P.forEach(p=>{p.hid=0;p.boost=0;p.rv=0});
  // phe Người rải ngẫu nhiên ở các ngã tư; Ma xuất hiện ở ngã tư cách mục tiêu ~900px (không quá xa, không quá gần)
  const sp=INTER.slice().sort(()=>Math.random()-.5),A=alive(r),gp=r.P.get(r.gid),H=A.filter(p=>p!=gp),hum=!!gp&&!gp.bot&&!gp.off;
  H.forEach((p,i)=>{const s=sp[i%sp.length];p.x=s.x;p.y=s.y;p.dead=0;p.bud=0;p.lt=Date.now();p.fd=null;p.fl=false;p.goalC=-1;p.bt=0});
  const T=H.filter(p=>r.T.includes(p.id));let gs=sp[0],bs=1e9;
  for(const s of INTER){const dT=Math.min(...(T.length?T:H).map(p=>Math.hypot(p.x-s.x,p.y-s.y))),dA=Math.min(...H.map(p=>Math.hypot(p.x-s.x,p.y-s.y)));
    if(dA<300)continue;const sc_=Math.abs(dT-900);if(sc_<bs){bs=sc_;gs=s}}
  // pid: id người đang điều khiển ma (0 nếu ma do máy điều khiển, ví dụ bot làm ma)
  const pw=r.gpw|0,bsp=hum?GH_SP(r.day):115+r.day*12; // pw: năng lực của Ma đêm nay (0 thường, 1 tàng hình, 2 tốc độ, 3 khứu giác)
  r.G={x:gs.x,y:gs.y,vx:0,vy:0,sp:Math.min(215,pw==2?bsp*1.18:bsp),bl:pw==2?999:hum?2:5,F:{},wait:10,fgc:-1,fg:null,pid:gp?gp.id:0,pw,st:0,slow:0,pq:null,pf:null};
  if(gp){gp.x=gs.x;gp.y=gs.y;gp.dead=0;gp.bud=0;gp.lt=Date.now();gp.fd=null;gp.fl=false;gp.goalC=-1;gp.bt=0}}
function awards(r){const A=[...r.P.values()],best=f=>{let b=null,v=0;A.forEach(p=>{const x=f(p);if(x>v){v=x;b=p}});return b?[b,v]:null};
  return [['👑 Vua ném trứng',p=>p.st.egg,'quả'],['🛡️ Bia đỡ đạn',p=>p.st.eggd,'quả bị ném'],['🦵 Chân to nhất',p=>p.tr[0],'lần chạy bộ'],['💪 Gymer',p=>p.tr.reduce((a,b)=>a+b,0),'lần tập'],['💆 Mê spa',p=>p.spn,'lần'],['💖 Người hùng',p=>p.st.rev,'lần cứu bạn'],['🫥 Thợ trốn',p=>p.st.hide,'lần trốn'],['🍌 Thợ bẫy',p=>p.st.trap,'lần Ma dính bẫy'],['👻 Ma yêu quý',p=>p.hit||0,'lần bị bắt'],['👑 Hoa hậu',p=>p.crown||0,'lần đăng quang'],['💼 Chăm chỉ nhất',p=>p.st.work||0,'ca làm thêm']]
    .map(([t,f,u])=>{const b=best(f);return b?t+': '+b[0].name+' ('+b[1]+' '+u+')':null}).filter(Boolean)}
const SURV=80; // thưởng sống sót qua đêm (phe Người không bị Ma bắt)
function toDawn(r){const f=[];
  const sv=alive(r).filter(p=>p.id!=r.gid&&!p.dead);sv.forEach(p=>{p.money+=SURV});
  // bị ma bắt KHÔNG bị loại: mất nửa số đồ đã mua (món điểm cao nhất trước), bị trừ 6 điểm đẹp, và cả phòng được xem một câu trêu
  r.T.forEach(id=>{const p=r.P.get(id);if(p&&p.dead){p.hit=(p.hit||0)+1;
    const L=[...p.own].sort((a,b)=>IT[b][2]-IT[a][2]),n=Math.ceil(L.length/2);L.slice(0,n).forEach(i=>p.own.delete(i));p.fit-=6;p.dead=0;
    f.push({name:p.name,n})}});
  const gn=(r.P.get(r.gid)||{}).name||'máy';
  r.msg=f.length?f.map(x=>TEASE[rnd(TEASE.length)].replace(/\{n\}/g,x.name)+' (Phạt: mất '+x.n+' món đồ và -6 điểm đẹp)').join('\n'):'Không ai bị bắt, ma '+gn+' hụt rồi!';
  if(sv.length)r.msg+='\n💰 Sống sót qua đêm, +'+SURV+'k cho: '+sv.map(p=>p.name).join(', ');
  if(r.day>=MAXDAY){const A=alive(r).sort((a,b)=>sc(b,r.hot)-sc(a,r.hot));r.ph='over';r.tl=12;r.msg+='\n🏆 Hết '+MAXDAY+' ngày: '+A[0].name+' đẹp nhất ('+sc(A[0],r.hot)+' điểm) và thắng!';const aw=awards(r);if(aw.length)r.msg+='\n\n🏅 Danh hiệu cả ván:\n'+aw.join('\n')}
  else{r.ph='dawn';r.tl=f.length?9:6}}
function night(r,dt){
  const G=r.G,now=Date.now(),all=r.T.map(id=>r.P.get(id)),live=all.filter(p=>p&&!p.dead),gp=r.P.get(G.pid),hum=!!gp&&!gp.bot&&!gp.off;
  if(G.st>0)G.st-=dt;if(G.slow>0)G.slow-=dt;
  const catchAll=()=>{if(G.st>0)return;for(const p of live)if(!p.dead&&d2(p,G)<22*22){p.dead=1;p.hid=0;p.rv=0;r.dirty=true;r.log.unshift('👻 '+p.name+' bị ma bắt!')}};
  for(const p of r.P.values())if(p.hid&&now-p.hid>7000){p.hid=0;p.hcd=now+5000;r.dirty=true} // trốn quá lâu thì lộ chỗ
  if(G.wait<=0&&G.st<=0)for(let i=r.tr.length-1;i>=0;i--){const t=r.tr[i]; // bẫy chuối
    if(d2(t,G)<28*28){r.tr.splice(i,1);G.st=2.5;const o=r.P.get(t.o);if(o)o.st.trap++;r.log.unshift('🍌 Ma dẫm phải bẫy chuối'+(o?' của '+o.name:'')+'!');r.dirty=true}}
  const slowK=G.slow>0?.5:1;
  const goTo=(tx,ty,fd)=>{const gc=cellOf(G.x,G.y),direct=clearLine(G,{x:tx,y:ty},GR),dd=Math.hypot(tx-G.x,ty-G.y)||1;let ax=tx,ay=ty;
    if(!direct&&fd&&fd[gc]>0){const best=nextCell(fd,gc);if(best!=gc){const q=cc(best);ax=q.x;ay=q.y}}
    const sx=ax-G.x,sy=ay-G.y,sl=Math.hypot(sx,sy)||1,ox=G.x,oy=G.y,sp=G.sp*slowK;
    slide(G,sx/sl*sp*dt,sy/sl*sp*dt,GR);G.vx=(G.x-ox)/dt;G.vy=(G.y-oy)/dt;G.bl-=dt;return{direct,dd}};
  if(G.wait>0){G.wait-=dt;G.vx=G.vy=0;if(G.wait<=0){G.wait=0;r.dirty=true}} // 10 giây đầu: ma chưa xuất hiện, mọi người tự do chạy
  else if(G.st>0){G.vx=G.vy=0;if(hum){G.x=gp.x;G.y=gp.y}} // đang choáng (dẫm bẫy hoặc vừa có người được cứu)
  else if(hum){ // ma do người chơi điều khiển: vị trí lấy từ máy người đó (đã giới hạn tốc độ ở onMessage)
    const ox=G.x,oy=G.y;G.x=gp.x;G.y=gp.y;G.bl-=dt;
    G.vx+=((G.x-ox)/dt-G.vx)*.2;G.vy+=((G.y-oy)/dt-G.vy)*.2;catchAll()}
  else if(live.length){
    // ma do máy: chọn mục tiêu gần nhất THEO ĐƯỜNG ĐI, bám theo đường phố. Người đang trốn chỉ bị phát hiện khi Ma đi sát (<90px) hoặc Ma khứu giác
    const seek=live.filter(p=>!p.hid||G.pw==3||d2(p,G)<90*90),gc=cellOf(G.x,G.y);
    if(seek.length){let tg=null,bd=1e9,fd=null;
      for(const p of seek){const c=cellOf(p.x,p.y);let f=G.F[p.id];if(!f||f.c!=c)f=G.F[p.id]={c,d:flow(c)};
        const v=f.d[gc],dist=v<0?5e3+Math.hypot(p.x-G.x,p.y-G.y):v;if(dist<bd){bd=dist;tg=p;fd=f.d}}
      const {direct,dd}=goTo(tg.x,tg.y,fd);
      // dịch chuyển chớp nhoáng chỉ khi nhìn thẳng thấy mục tiêu (đường trống) và còn xa; Ma tốc độ không dịch chuyển
      if(G.pw!=2&&G.bl<=0&&direct&&dd>220){const nx=G.x+(tg.x-G.x)/dd*BLINK,ny=G.y+(tg.y-G.y)/dd*BLINK;
        if(!blocked(nx,ny,GR)){G.bl=G.pw==3?3:6;G.x=nx;G.y=ny}}}
    else{ // mọi mục tiêu đang trốn: đi tuần giữa các ngã tư
      if(!G.pq||Math.hypot(G.pq.x-G.x,G.pq.y-G.y)<40){G.pq=INTER[rnd(INTER.length)];G.pf=flow(cellOf(G.pq.x,G.pq.y))}
      goTo(G.pq.x,G.pq.y,G.pf)}
    catchAll()}
  else{G.vx=G.vy=0}
  // cứu đồng đội: người bị bắt nằm lại 8 giây, đồng đội chạm vào ~1,2 giây để cứu (Ma choáng 3 giây); hết 8 giây mà chưa ai cứu thì đêm kết thúc
  const dead=all.filter(p=>p&&p.dead),rv=[...r.P.values()].filter(p=>p.alive&&!p.dead&&p.id!=G.pid);
  if(dead.length){
    if(!rv.length)r.endT=-1;else{if(!(r.endT>0))r.endT=8;r.endT-=dt}
    for(const d of dead){const h=rv.find(x=>!x.hid&&d2(x,d)<46*46);
      if(h){d.rv=(d.rv||0)+dt;if(d.rv>=1.2){d.dead=0;d.rv=0;h.st.rev++;G.st=3;G.slow=0;r.endT=8;r.log.unshift('💖 '+h.name+' cứu '+d.name+' khỏi tay Ma!');r.dirty=true}}
      else d.rv=Math.max(0,(d.rv||0)-dt*2)}}
  else r.endT=0;
  if(r.tl<=0||!all.some(p=>p)||(all.some(p=>p&&p.dead)&&r.endT<=0))toDawn(r)}
function tick(r,dt){
  if(r.ph=='lobby')return;
  r.tl-=dt;
  if(r.ph=='day'){const n=Date.now();r.P.forEach(p=>{if(p.wpend&&n>=p.wk){p.wpend=0;p.money+=WORK_PAY;p.st.work++;r.dirty=true}});if(r.tl<=0)toDusk(r)}
  else if(r.ph=='dusk'){if(r.tl<=0)toNight(r)}
  else if(r.ph=='night')night(r,dt);
  else if(r.ph=='dawn'){if(r.tl<=0)startDay(r)}
  else if(r.ph=='over'&&r.tl<=0){r.ph='lobby';r.day=0;r.gid=0;r.P.forEach(reset)}}
// hành động ban ngày (người và bot dùng chung)
function dayAct(r,me,m){
  if(me.wpend&&['buy','gym','spa','egg','buyni','buyhat','mirror'].includes(m.t))return false; // đang làm thêm thì không làm việc khác
  me.la=m.t;me.lt2=Date.now();
  if(r.ph!='day'||!me.alive)return false;
  if(m.t=='buy'){const i=m.i|0,it=IT[i];if(it&&!closed(r,0)&&!me.own.has(i)&&me.money>=price(r,it[1])){me.money-=price(r,it[1]);me.own.add(i)}}
  else if(m.t=='gym'){const n=Date.now();if(!closed(r,1)&&n-me.lastGym>=GYM_CD){me.lastGym=n;me.gym++;if(me.gym%8==0)me.fit+=4;const k=m.k|0;me.tr[k>=0&&k<5?k:1]++ /* 0 chạy bộ, 1 ghế đẩy, 2 giàn tạ, 3 tạ đơn, 4 bao cát: tích lũy suốt ván */}}
  else if(m.t=='spa'){const c=r.ev==2?0:30;if(!closed(r,2)&&!me.spa&&me.money>=c){me.spa=1;me.spn++;me.money-=c;me.fit+=8}}
  else if(m.t=='egg'){const t=r.P.get(m.to|0);
    if(t&&t.alive&&t!=me&&!closed(r,3)&&me.money>=15&&Date.now()-me.lastEgg>=800){
      if(me.brib.has(t.id)){me.lastEgg=Date.now();r.log.unshift('🤝 '+me.name+' đã nhận tiền của '+t.name+' nên không ném trứng!');r.dirty=true;return true}
      me.lastEgg=Date.now();me.money-=15;t.fit-=(r.ev==5?14:7);me.st.egg++;t.st.eggd++;r.eg=r.eg||[];r.eg.push({n:(r.egN=(r.egN||0)+1),f:me.id,to:t.id});if(r.eg.length>6)r.eg.shift();r.log.unshift('🥚 '+me.name+' ném trứng vào '+t.name+'!');if(r.q&&r.q.includes(t.id)){me.money+=BOUNTY;r.log.unshift('👑 '+me.name+' ném trúng Hoa hậu '+t.name+', nhận thưởng '+BOUNTY+'k!')}r.dirty=true}}
  else if(m.t=='work'){const n=Date.now();if(!me.wpend&&me.wn<WORK_MAX){me.wn++;me.wk=n+WORK_T*1000;me.wpend=1;r.dirty=true}}
  else if(m.t=='mirror'){const t=r.P.get(m.to|0);if(t&&t.alive&&t!=me&&!closed(r,0)&&me.money>=price(r,MIRP)){me.money-=price(r,MIRP);me.peek[t.id]=sc(t,r.hot);r.dirty=true}}
  else if(m.t=='buyni'){const k=m.k|0,n=NI[k];if(n&&!closed(r,0)&&me.inv[k]<3&&me.money>=price(r,n[2])){me.money-=price(r,n[2]);me.inv[k]++}}
  else if(m.t=='buyhat'){const k=m.k|0,h=HATS[k];if(k>0&&h&&!closed(r,0)&&me.hat!=k&&me.money>=price(r,h[2])){me.money-=price(r,h[2]);me.hat=k;r.dirty=true}}
  else if(m.t=='give'){const t=r.P.get(m.to|0),a=m.a|0; // chợ đen: tặng/đút lót tiền; từ 20k trở lên thì người nhận không ném trứng mình cả ngày
    if(t&&t.alive&&t!=me&&[10,20,50].includes(a)&&me.money>=a){me.money-=a;t.money+=a;if(a>=20)t.brib.add(me.id);r.log.unshift('💸 '+me.name+(a>=20?' đút lót ':' tặng ')+a+'k cho '+t.name+(a>=20?' (đổi lấy bình yên)':''));r.dirty=true}}
  else if(m.t=='offer'){const t=r.P.get(m.to|0),i=m.i|0,p=m.p|0; // chợ đen: rao bán đồ đã mua cho người khác
    if(t&&t.alive&&t!=me&&me.own.has(i)&&!t.own.has(i)&&p>=5&&p<=200){r.offers=r.offers.filter(o=>o.f!=me.id);r.offers.push({id:++r.ofN,f:me.id,to:t.id,i,p});r.dirty=true}}
  else if(m.t=='accept'||m.t=='decline'){const o=r.offers.find(q=>q.id==(m.id|0)&&q.to==me.id);
    if(o){r.offers=r.offers.filter(q=>q!=o);const sl=r.P.get(o.f);
      if(m.t=='accept'&&sl&&sl.alive&&sl.own.has(o.i)&&!me.own.has(o.i)&&me.money>=o.p){me.money-=o.p;sl.money+=o.p;sl.own.delete(o.i);me.own.add(o.i);r.log.unshift('🛒 '+me.name+' mua '+ITN[o.i]+' của '+sl.name+' giá '+o.p+'k')}
      r.dirty=true}}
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
  if(x<.82){const k=rnd(3);if(p.inv[k]<2&&p.money>=price(r,NI[k][2]))dayAct(r,p,{t:'buyni',k});return}
  if(p.money>=15&&x<.78+p.ag){const o=alive(r).filter(q=>q!=p);if(o.length)dayAct(r,p,{t:'egg',to:o[rnd(o.length)].id})}}
function ghostField(G){const c=cellOf(G.x,G.y);if(G.fgc!=c){G.fgc=c;G.fg=flow(c)}return G.fg}
function followField(p,fd,dt){
  const mc=cellOf(p.x,p.y);if(fd[mc]<0)return;
  const t=cc(fd[mc]>0?nextCell(fd,mc):mc),sx=t.x-p.x,sy=t.y-p.y,sl=Math.hypot(sx,sy);
  if(sl<2)return;const st=Math.min(sl,(p.spd||135)*RUNK(p.tr&&p.tr[0])*(p.boost>Date.now()?1.6:1)*dt);slide(p,sx/sl*st,sy/sl*st,PR)}
function botNight(r,p,dt){
  if(!p.alive||p.dead)return;
  const G=r.G,mc=cellOf(p.x,p.y),on=G.wait<=0;
  const flee=on&&(r.T.includes(p.id)||Math.hypot(p.x-G.x,p.y-G.y)<300);
  p.bt-=dt;
  if(on&&p.bt<=0){const gd=Math.hypot(p.x-G.x,p.y-G.y),n=Date.now(); // bot cũng biết dùng đồ ban đêm
    if(gd<230){if(p.inv[0]>0&&p.boost<n){p.boost=n+4500;p.inv[0]--;r.dirty=true}
      else if(p.inv[2]>0&&gd<200&&!(G.slow>0)){G.slow=3;p.inv[2]--;r.dirty=true}
      else if(p.inv[1]>0&&gd>120&&r.tr.length<8){r.tr.push({x:p.x,y:p.y,o:p.id});p.inv[1]--;r.dirty=true}}}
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
  for(const p of r.P.values()){if(!p.bot&&!p.off)continue; // bot, hoặc người đang rớt mạng (tạm để máy chạy trốn thay)
    if(r.ph=='day'){if(p.bot)botDay(r,p,dt)}else if(r.ph=='night'&&r.G&&p.id!=r.G.pid)botNight(r,p,dt)}}

// ===== gói tin =====
function snap(r,me){ // gói đầy đủ (riêng cho từng người, gửi thưa hoặc khi có sự kiện)
  const reveal=!['lobby','day'].includes(r.ph),G=r.G;
  return {t:'s',ph:r.ph,day:r.day,hot:r.hot,tl:Math.ceil(r.tl),me:me.id,host:hostId(r),code:r.code,msg:r.msg,
    log:r.log.slice(0,5),ln:r.log.length,eg:r.eg||[],G:r.ph=='night'&&G?{x:Math.round(G.x),y:Math.round(G.y),vx:Math.round(G.vx),vy:Math.round(G.vy),w:Math.ceil(G.wait),bl:Math.ceil(Math.max(0,G.bl)),st:Math.ceil(Math.max(0,G.st||0)),sl:G.slow>0?1:0}:null,T:reveal?(me.id==r.gid?r.T:r.T.filter(id=>id==me.id)):[],gid:reveal?r.gid:0,gm:r.gm|0,q:r.q||[],gsp:r.ph=='night'&&G?Math.round(G.sp):0,gpw:reveal?r.gpw:0,gsk:reveal?r.gsk|0:0,ev:r.ev,eva:r.eva,em:r.em,tr:r.ph=='night'?r.tr.map(t=>[Math.round(t.x),Math.round(t.y)]):[],
    of:r.offers.filter(o=>o.to==me.id).map(o=>({id:o.id,f:o.f,fn:(r.P.get(o.f)||{}).name||'?',i:o.i,p:o.p})),
    P:[...r.P.values()].map(p=>({id:p.id,name:p.name,b:p.bot?1:0,alive:p.alive,dead:p.dead,off:p.off?1:0,w:p.wpend?1:0,ds:p.dp&&Date.now()-p.dp.t<30000?p.dp.s:-9,ac:Date.now()-p.lt2<2500?p.la:'',hid:p.hid?1:0,cs:[p.sc,p.hs,p.hat|0],gs:p.gs,h:p.hit||0,x:Math.round(p.x),y:Math.round(p.y),
      s:(p==me||(reveal&&me.id==r.gid))?sc(p,r.hot):null, // điểm đẹp của người khác chỉ Ma được thấy
      
      bd:[...p.tr,p.spn*2+(p.own.has(6)?1:0)+(p.own.has(7)?2:0)], // ngoại hình thấy được: chân, ngực, vai, bắp tay, nắm đấm, mặt (spa + son môi + makeup)
      ...(p==me?{money:p.money,own:[...p.own],gym:p.gym%8,spa:p.spa,inv:p.inv,bo:Math.max(0,p.boost-Date.now()),hcd:Math.max(0,p.hcd-Date.now()),wn:p.wn,wl:p.wpend?Math.max(0,p.wk-Date.now()):0,pk:p.peek}:{})}))}}
function nmsg(r){const G=r.G; // gói ban đêm siêu nhẹ: giống nhau cho mọi người nên chỉ stringify 1 lần
  return JSON.stringify({t:'n',tl:Math.ceil(r.tl),G:[Math.round(G.x),Math.round(G.y),Math.round(G.vx),Math.round(G.vy),Math.ceil(G.wait),Math.ceil(Math.max(0,G.bl)),Math.ceil(Math.max(0,G.st||0)),G.slow>0?1:0],E:Math.ceil(Math.max(0,r.endT||0)),
    P:alive(r).map(p=>[p.id,Math.round(p.x),Math.round(p.y),p.dead,p.hid?1:0])})}
const sendSnap=(r,p)=>{if(p.send)p.send(JSON.stringify(snap(r,p)))};

// ===== API =====
const canJoin=r=>r.ph=='lobby'&&r.P.size<8;
function addPlayer(r,o){
  const p=reset({id:uid++,name:String(o.name||'Người chơi').slice(0,12),send:o.send||null,canSend:o.canSend||(()=>true),bot:!!o.bot,sc:-1,hs:-1,gs:-1});
  if(p.bot){p.spd=118+Math.random()*32;p.ag=.03+Math.random()*.12}
  r.P.set(p.id,p);r.dirty=true;return p}
function removePlayer(r,p){ // trả về số người còn lại trong phòng
  r.P.delete(p.id);r.dirty=true;
  if(r.P.size&&!['lobby','over'].includes(r.ph)&&alive(r).length<=(r.gm==1?0:1)){
    const A=alive(r);r.ph='over';r.tl=12;r.msg=A.length?'🏆 '+A[0].name+' thắng!':'Ván đấu kết thúc'}
  return r.P.size}
// Rớt mạng không bị loại ngay: giữ chỗ một lúc để client nối lại (resume) bằng token
function detachPlayer(r,p){p.off=Date.now();p.send=null;p.canSend=()=>false;p.fd=null;p.fl=false;p.goalC=-1;r.dirty=true;return r.P.size}
function attachPlayer(r,p,o){p.off=0;p.send=o.send;p.canSend=o.canSend;p.lt=Date.now();p.bud=0;p.fd=null;p.fl=false;p.goalC=-1;r.dirty=true}
function sweep(r,gGame,gLobby){const n=Date.now(),g=r.ph=='lobby'?gLobby:gGame;
  for(const p of [...r.P.values()])if(p.off&&n-p.off>g)removePlayer(r,p);return humans(r)}
function resetRoom(r){r.ph='lobby';r.day=0;r.gid=0;r.G=null;r.T=[];r.msg='';r.log=[];r.P.forEach(reset);r.dirty=true}
function onMessage(r,me,m){
  if(m.t=='ping'){if(me.send)me.send('{"t":"pong","c":'+(+m.c||0)+'}');return}
  if(!r.P.has(me.id))return;
  if(r.ph=='lobby'&&me.id==hostId(r)&&(m.t=='addbot'||m.t=='rmbot')){ // chủ phòng thêm/bớt bot ở phòng chờ
    if(m.t=='addbot'){if(r.P.size<8){const used=new Set([...r.P.values()].filter(p=>p.bot).map(p=>p.name));addPlayer(r,{name:BOT_NAMES.find(n=>!used.has(n))||'Bot '+r.P.size,bot:true})}}
    else{const b=[...r.P.values()].reverse().find(p=>p.bot);if(b){r.P.delete(b.id);r.dirty=true}}
    return}
  if(m.t=='dpos'&&r.ph=='day'){ // vị trí ban ngày của người chơi (ngoài phố hoặc trong cửa hàng) để người khác nhìn thấy
    const c=(v,a,b)=>{v=+v;return v>=a&&v<=b?v:(v<a?a:v>b?b:0)},n=Date.now(),o=me.dp,l=m.l;
    const dp={x:c(m.x,0,W),y:c(m.y,0,H),s:c(m.s,-1,3)|0,ix:c(m.ix,-20,20),iz:c(m.iz,-20,20),t:n,l:o?o.l:null,lat:o?o.lat:0};
    if(l&&typeof l=='object'&&(!o||!o.l||o.l.n!=(l.n|0))){dp.l={n:l.n|0,k:c(l.k,0,4)|0,gx:c(l.gx,-20,20),gz:c(l.gz,-20,20),gy:c(l.gy,-5,5),gf:c(l.gf,-7,7),ox:c(l.ox,-20,20),oz:c(l.oz,-20,20)};dp.lat=n}
    me.dp=dp;return}
  if(m.t=='emo'){const k=m.k|0,n=Date.now(); // chat nhanh: hiện cho cả phòng
    if(k>=0&&k<EMO.length&&n-(me.lastEmo||0)>=1500){me.lastEmo=n;r.em.push({n:++r.emN,f:me.id,k});if(r.em.length>5)r.em.shift();r.dirty=true}return}
  if(m.t=='chat'){const x=String(m.x==null?'':m.x).replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,80),n=Date.now(); // chat tự do, tối đa 80 ký tự, cách nhau 1 giây
    if(x&&n-(me.lastEmo||0)>=1000){me.lastEmo=n;r.em.push({n:++r.emN,f:me.id,k:-1,x});if(r.em.length>6)r.em.shift();r.dirty=true}return}
  if(m.t=='mode'&&r.ph=='lobby'&&me.id==hostId(r)){r.gm=m.m==1?1:0;r.dirty=true;return} // 0: Ma là người chơi ngẫu nhiên, 1: Ma do máy
  if(m.t=='cos'&&r.ph=='lobby'&&m.gs!=null){const k=m.gs|0;me.gs=k>=0&&k<GSK.length?k:-1;r.dirty=true;return}
  if(m.t=='cos'&&r.ph=='lobby'){const a=m.sc|0,b=m.hs|0;me.sc=a>=0&&a<8?a:-1;me.hs=b>=0&&b<5?b:-1;r.dirty=true;return}
  if(m.t=='hide'&&r.ph=='night'&&r.G&&me.alive&&!me.dead&&r.G.pid!=me.id){ // trốn vào thùng rác/bụi cây gần nhất (tối đa 7 giây)
    const n=Date.now();
    if(me.hid){me.hid=0;me.hcd=n+4000;r.dirty=true;return}
    if(n<me.hcd)return;
    let b=null,bd=52*52;for(const h of HIDE){const d=d2(me,h);if(d<bd){bd=d;b=h}}
    if(!b)return;me.x=b.x;me.y=b.y;me.hid=n;me.st.hide++;r.dirty=true;return}
  if(m.t=='use'&&r.ph=='night'&&r.G&&me.alive&&!me.dead&&r.G.pid!=me.id){ // dùng đồ ban đêm: 0 tăng lực, 1 bẫy chuối, 2 đèn pin
    const k=m.k|0,n=Date.now();
    if(!(k>=0&&k<3&&me.inv[k]>0)){sendSnap(r,me);return}
    if(k==0){if(me.boost>n){return}me.boost=n+4500;me.inv[0]--}
    else if(k==1){if(r.tr.length>=8)return;r.tr.push({x:me.x,y:me.y,o:me.id});me.inv[1]--}
    else{if(!(r.G.wait<=0&&Math.hypot(me.x-r.G.x,me.y-r.G.y)<260))return;r.G.slow=3;me.inv[2]--}
    r.dirty=true;return}
  if(m.t=='start'&&r.ph=='lobby'&&me.id==hostId(r)&&r.P.size>=(r.gm==1?1:2)){r.P.forEach(reset);startDay(r);r.dirty=true;return}
  if(m.t=='pos'&&r.ph=='night'&&me.alive&&!me.dead){
    if(me.hid)return; // đang trốn thì không di chuyển
    if(r.G&&r.G.pid==me.id&&(r.G.wait>0||r.G.st>0))return; // ma đứng yên trong 10 giây đầu, và khi bị choáng
    // ngân sách quãng đường: chịu được jitter mạng (gói đến dồn) mà vẫn chặn gian lận tốc độ
    const now=Date.now(),dt=Math.min(.25,Math.max(0,(now-me.lt)/1e3));me.lt=now;
    let ms=MAXSP*RUNK(me.tr[0]);if(me.boost>now)ms*=1.7;if(r.G&&r.G.pid==me.id)ms=Math.max(ms,r.G.sp*1.08);me.bud=Math.min(ms*.15,me.bud+ms*dt);
    let nx=Number.isFinite(+m.x)?+m.x:me.x,ny=Number.isFinite(+m.y)?+m.y:me.y;
    nx=Math.max(12,Math.min(W-12,nx));ny=Math.max(12,Math.min(H-12,ny));
    const dx=nx-me.x,dy=ny-me.y,d=Math.hypot(dx,dy);
    if(d>me.bud&&d>0){nx=me.x+dx/d*me.bud;ny=me.y+dy/d*me.bud}
    me.bud-=slide(me,nx-me.x,ny-me.y,PR);return}
  if(m.t=='blink'&&r.ph=='night'&&r.G&&r.G.pid==me.id&&r.G.pw!=2&&r.G.wait<=0&&r.G.st<=0&&r.G.bl<=0&&me.alive){
    // ma dịch chuyển chớp nhoáng BLINK px theo hướng m.dx,m.dy nếu đường trống
    let dx=+m.dx,dy=+m.dy;const l=Math.hypot(dx,dy);if(!(l>0)||!Number.isFinite(l))return;dx/=l;dy/=l;
    const nx=me.x+dx*BLINK,ny=me.y+dy*BLINK;
    if(!blocked(nx,ny,GR)&&clearLine(me,{x:nx,y:ny},GR)){me.x=nx;me.y=ny;r.G.bl=r.G.pw==3?3:BLINK_CD;r.dirty=true}
    return}
  if(dayAct(r,me,m))sendSnap(r,me)} // phản hồi ngay cho người thao tác, không chờ nhịp gửi định kỳ
// Mô phỏng ~50Hz (TICK=20ms). Ban đêm: gói nhẹ ~25Hz, gói đầy đủ ~3Hz hoặc ngay khi có sự kiện; các pha khác gói đầy đủ ~2Hz.
// Người nào đang bị nghẽn (bufferedAmount lớn) thì bỏ qua gói đó thay vì dồn hàng đợi gây trễ tăng dần.
// vị trí ban ngày của mọi người thật đang online (gửi ~10 lần/giây). Mảng: [id,x,y,cửa hàng,ix,iz,(lift: n,k,gx,gz,gy,gf,ox,oz)]
function dmsg(r){const n=Date.now(),P=[];
  for(const p of r.P.values()){const d=p.dp;if(p.bot||!d||n-d.t>30000)continue;
    const e=[p.id,Math.round(d.x),Math.round(d.y),d.s,+d.ix.toFixed(2),+d.iz.toFixed(2)];
    if(d.l&&n-d.lat<1800){const l=d.l;e.push(l.n,l.k,+l.gx.toFixed(2),+l.gz.toFixed(2),+l.gy.toFixed(2),+l.gf.toFixed(2),+l.ox.toFixed(2),+l.oz.toFixed(2))}
    P.push(e)}
  return P.length>=2?JSON.stringify({t:'d',P}):null}
function step(r,dt,tk){
  const ph0=r.ph;tick(r,dt);botThink(r,dt);
  const nt=r.ph=='night';
  if(r.ph!=ph0||r.dirty||tk%(nt?17:25)==0){
    r.dirty=false;
    for(const p of r.P.values())if(p.send&&p.canSend(true))p.send(JSON.stringify(snap(r,p)))}
  else if(nt&&tk%2==0){
    const s=nmsg(r);
    for(const p of r.P.values())if(p.send&&p.canSend())p.send(s)}
  if(r.ph=='day'&&tk%3==0){const s=dmsg(r);if(s)for(const p of r.P.values())if(p.send&&p.canSend())p.send(s)}}

const Game={WORK_PAY,WORK_T,WORK_MAX,MIRP,CROWN,BOUNTY,TD,TN,RUNK,CELL,COLS,ROWS,W,H,BL,PK,GR,BLINK,BLINK_CD,blocked,clearLine,slide,HIDE,NI,HATS,EV,SHOPN,GP,GSK,EMO,ITN,newRoom,canJoin,addPlayer,removePlayer,detachPlayer,attachPlayer,sweep,humans,resetRoom,onMessage,step,
  BOT_NAMES};
if(typeof module!=='undefined'&&module.exports)module.exports=Game;else root.Game=Game;
})(typeof self!=='undefined'?self:this);
