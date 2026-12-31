// ───────── 멀리서 함께 ─────────
// 방장 한 사람의 기기가 판을 맡고, 나머지는 하고 싶은 일을 쪽지에 적는다. 방장이 나가면 다음 사람이 이어받는다
import{$,esc,cfg,save,store,X,toast,dialog,close,icon,col,face,seg,rulesHtml,tr}from'./base.js';
import*as R from'./rules.js';import{AN,an}from'./animals.js';import{OpenNet}from'./net.js';import{qrcode}from'../vendor/qrcode.js';import{P,start,hud,idle,rollEvent,commit,stop}from'./play.js';import*as A from'./audio.js';import{CH}from'./brain.js';
export const HOME='https://leskhe0520.github.io/yutnori/';
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,str=(v,n)=>typeof v=='string'&&v.length<=n;
let me=store.get('id',null);const nid=()=>Math.random().toString(36).slice(2,12);if(typeof me!='string'||me.length>20){me=nid();store.set('id',me)}
// 같은 기기에서 창을 둘 열면 두 번째 창은 다른 사람으로 친다
export async function claimId(){try{if(navigator.locks)await new Promise(ok=>{navigator.locks.request('yutnori-id',{ifAvailable:true},l=>{if(!l)me=nid();ok();return l?new Promise(()=>{}):undefined})})}catch{}}
export let N=null;const nick=()=>cfg.nick||tr('손님{0}',parseInt(me,36)%90+10);
export const table=()=>{const m=location.hash.match(/^#t-([a-z0-9]{3,20})$/);return m?m[1]:null};
const newName=()=>Array.from(crypto.getRandomValues(new Uint8Array(7)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');
const addr=n=>(/^https?:/.test(location.protocol)&&!/claude/.test(location.hostname)?location.origin+location.pathname:HOME)+'#t-'+n;
function okSt(s){try{return s&&str(s.host,40)&&int(s.term,0,1e9)&&int(s.v,0,1e9)&&['lobby','play'].includes(s.ph)&&s.opt&&int(s.opt.n,2,4)&&[0,1].includes(s.opt.back)&&[0,1].includes(s.opt.nak)&&[0,1].includes(s.opt.fest)&&int(s.opt.lim,0,60)&&int(s.opt.team,0,1)&&int(s.opt.bots,0,3)&&Array.isArray(s.seats)&&s.seats.length<=8&&s.seats.every(q=>str(q.i,40)&&str(q.n,12)&&int(q.a,0,4)&&int(q.t,0,1))&&s.ack&&typeof s.ack=='object'&&(s.ph=='lobby'||R.okGame(s.g)&&Array.isArray(s.ev)&&s.ev.length<=14&&s.ev.every(([q,e])=>int(q,1,1e6)&&e&&(e.k=='move'?int(e.r,0,5)&&int(e.n,0,29):e.k=='throw'&&int(e.r,0,6)&&Number.isInteger(e.a)&&Number.isInteger(e.b)&&e.pw>=0&&e.pw<=1)))}catch{return false}}
const newer=(a,b)=>!b||a.term>b.term||a.term==b.term&&(a.v>b.v||a.v==b.v&&a.host<b.host);
const alive=()=>{const m=new Map(N.net.peers());m.set(me,N.P);return m},hosting=()=>N?.st?.host===me;
export function open(name){if(N)leave(true);if(location.hash!='#t-'+name)history.replaceState(null,'','#t-'+name);store.set('last',name);N={name,P:{id:me,n:nick(),a:cfg.a,t:Date.now()},st:null,born:Date.now(),cnt:Date.now()%1e9,says:{}};const n=N;N.net=new OpenNet(name,me,()=>N==n&&pull());N.iv=setInterval(()=>N==n&&pull(),500);publish();box()}
export function leave(quiet){if(!N)return;clearInterval(N.iv);N.net.close();N=null;if(!quiet)history.replaceState(null,'',location.pathname+location.search)}
addEventListener('pagehide',()=>N?.net.bye());
const publish=()=>{if(!N)return;N.P.st=hosting()?N.st:undefined;N.net.set({...N.P})};
const put=st=>{N.st=st;publish()},mod=x=>put({...N.st,...x,v:N.st.v+1});
export function ask(k,x={}){if(!N)return;N.P.in={k,n:++N.cnt,...x};if(hosting())lead();publish()}
function pull(){const n=N,ps=alive();for(const p of ps.values())if(p.id!==me&&p.st&&p.st!==n.st&&p.st.host===p.id&&okSt(p.st)&&newer(p.st,n.st)){n.st=p.st;n.lost=null;n.P.st=undefined}
  // 방장이 새로 고침해서 판을 잃었을 때도 다음 사람이 이어받는다
  if(!n.st||n.st.host!==me&&!ps.get(n.st.host)?.st){n.lost??=Date.now();const f=[...ps.values()].filter(p=>Number.isFinite(p.t)).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1))[0],w=n.net.up?4200:9000;if(f?.id===me&&Date.now()-n.lost>w&&Date.now()-n.born>w){n.lost=null;const o=n.st;put(o?{...o,host:me,term:o.term+1,v:o.v+1}:{host:me,term:1,v:1,ph:'lobby',opt:{...cfg.rule,lim:cfg.lim,team:0,bots:0},seats:[],g:null,ev:[],ack:{}})}}else n.lost=null;
  if(hosting())lead();speech(ps);follow();if($('dlg').open&&N.box)draw()}
// ── 방장이 하는 일 ──
function lead(){const n=N,ps=alive();let st=n.st,ch=false;const set=x=>{st={...st,...x};ch=true};
  for(const p of ps.values()){const q=p.in;if(!q||typeof q!='object'||!Number.isInteger(q.n)||(st.ack[p.id]||0)>=q.n)continue;set({ack:Object.fromEntries([...Object.entries(st.ack).filter(([k])=>ps.has(k)),[p.id,q.n]])});
    const seat=st.seats.find(s=>s.i===p.id);if(st.ph=='lobby'){if(q.k=='opt'&&seat&&q.o&&typeof q.o=='object'){const o={...st.opt};for(const[k,a,b]of[['n',2,4],['back',0,1],['nak',0,1],['fest',0,1],['team',0,1],['bots',0,3]])if(int(q.o[k],a,b))o[k]=q.o[k];if([0,15,30].includes(q.o.lim))o.lim=q.o.lim;set({opt:o})}
      else if(q.k=='side'&&seat)set({seats:st.seats.map(s=>s.i===p.id?{...s,t:1-s.t}:s)});else if(q.k=='go'&&seat)set(deal(st))}
    else if(q.k=='do'&&q.g===st.g.id&&q.q===st.g.q){const m=st.g.sides[st.g.turn].m;if(st.g.ph!='over'&&m[st.g.sides[st.g.turn].k].i===p.id)set(play(st,q.e))}
    else if(q.k=='again'&&st.g.ph=='over')set({ph:'lobby',g:null,ev:[]});
    else if(q.k=='sit'&&!st.g.sides.some(d=>d.m.some(m=>m.i===p.id))){let done=false;const g=R.clone(st.g);g.sides=g.sides.map(d=>({...d,m:d.m.map(m=>!done&&(m.i===null||!ps.has(m.i))?(done=true,{i:p.id,n:String(p.n).slice(0,12),b:3}):m)}));if(done)set({g})}}
  if(st.ph=='lobby'){const mx=st.opt.team?8:4;let l=st.seats.filter(s=>ps.has(s.i)&&!ps.get(s.i).out).slice(0,mx);for(const p of[...ps.values()].sort((a,b)=>a.t-b.t))if(!p.out&&l.length<mx&&!l.some(s=>s.i===p.id))l.push({i:p.id,n:'',a:0,t:l.filter(s=>s.t==0).length>l.filter(s=>s.t==1).length?1:0});
    const used=new Set;l=l.map(s=>{const p=ps.get(s.i);let a=int(p.a,0,4)?p.a:0;if(!st.opt.team){while(used.has(a))a=(a+1)%5;used.add(a)}return{i:s.i,n:String(p.n||'?').slice(0,12),a,t:s.t}});if(JSON.stringify(l)!=JSON.stringify(st.seats))set({seats:l})}
  if(ch)put({...st,v:n.st.v+1})}
const play=(st,e)=>{if(!e||typeof e!='object')return{};if(e.k=='throw')e=e.a!=null&&e.host?{...e,host:undefined}:rollEvent(Number(e.pw)||0,st.g.rule);else e={k:'move',r:e.r,n:e.n};const r=R.apply(st.g,e);return r?{g:r[0],ev:[...st.ev,[r[0].q,e]].slice(-12)}:{}};
function deal(st){const L=st.seats,o=st.opt,B=CH.map(c=>c.k),bot=a=>({i:null,n:B[a],b:a});let S;if(o.team){const t=[0,1].map(k=>L.filter(s=>s.t==k)),a=t[0][0]?.a??0,b=t[1][0]&&t[1][0].a!=a?t[1][0].a:(a+4)%5;S=[a,b].map((x,k)=>({a:x,m:t[k].length?t[k].map(s=>({i:s.i,n:s.n,b:3})):[bot(x)]}))}
  else{S=L.map(s=>({a:s.a,m:[{i:s.i,n:s.n,b:3}]}));const f=[4,3,2,1,0].filter(a=>!S.some(x=>x.a==a));let k=Math.min(4-S.length,Math.max(o.bots,S.length<2?1:0));while(k-->0){const a=f.shift();S.push({a,m:[bot(a)]})}}
  const g=R.fresh(S,{n:o.n,back:o.back,nak:o.nak,fest:o.fest},Math.random()*S.length|0);return{ph:'play',g,ev:[]}}
// ── 판 따라가기 ──
const sideOf=g=>g.sides.findIndex(d=>d.m.some(m=>m.i===me)),now=s=>s.sides[s.turn].m[s.sides[s.turn].k];
function follow(){const n=N,st=n.st;if(!st)return;if(st.ph!='play'){if(n.gid){n.gid=null;if(P.ctl?.kind=='net'){stop();X.go('home');box()}}return}if(n.P.out&&n.gid!=st.g.id)return;
  if(n.gid!=st.g.id){n.gid=st.g.id;n.box=false;close();X.go('game');start(ctl(),st.g);if(sideOf(st.g)<0)toast(tr('구경하고 있어요. 빈자리가 있으면 메뉴에서 앉을 수 있어요.'),4200);return}
  if(P.ctl?.kind!='net')return;P.ctl.me=sideOf(st.g);if(P.G.q<st.g.q){for(const[q,e]of st.ev)if(q==P.G.q+1&&!commit(e))break;if(P.G.q<st.g.q||P.G.turn!=st.g.turn){start(ctl(),st.g);return}}
  // 두던 사람이 나갔거나 방장이 바뀌었으면, 그 자리 몫을 컴퓨터가 이어서 둔다
  if(!P.busy&&!P.q.length&&P.view<0&&P.D===P.G&&n.kick!==st.g.id+st.g.q&&P.ctl.bot(P.D)&&st.g.ph!='over'){n.kick=st.g.id+st.g.q;idle()}
  const s=JSON.stringify(st.g.sides);if(P.G.q==st.g.q&&JSON.stringify(P.G.sides)!=s&&!P.busy){P.G=P.D={...P.G,sides:st.g.sides};hud();idle()}
  // 보낸 것이 오래 닿지 않으면 다시 할 수 있게
  if(P.wait&&Date.now()-P.wait>9000&&!P.busy){P.wait=0;X.S.holding=false;X.S.gather();toast(tr('연결이 느려요. 다시 해 보세요.'));idle()}}
function ctl(){const n=N,c={kind:'net',vs:n.st.g.q<2&&tr('멀리서 함께'),me:sideOf(n.st.g),mine:s=>now(s)?.i===me,off:m=>m.i!==null&&!alive().has(m.i),lim:()=>N?.st?.opt.lim||0,
  act(e){P.wait=Date.now();ask('do',{g:P.G.id,q:P.G.q,e})},bot:s=>hosting()&&N.st.ph=='play'&&(now(s).i===null||!alive().has(now(s).i)),late:s=>hosting()&&P.G==s,
  run(e){if(!hosting()||N.st.ph!='play'||N.st.g.q!=P.G.q)return;mod(play(N.st,e.k=='throw'?{...e,host:1}:e));follow()},
  ready(){if(document.hidden)document.title=tr('● 내 차례 · 윷놀이');A.ding()},again(){if(N.st?.ph=='play')ask('again');n.box=true;X.go('home');box()},end(){}};return c}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)document.title=tr('윷놀이')});
export function quit(){if(!N)return;if(sideOf(N.st?.g||{sides:[]})>=0&&N.st.ph=='play'&&N.st.g.ph!='over')toast(tr('나간 자리는 컴퓨터가 대신 둬요. 같은 주소로 오면 이어서 둘 수 있어요.'),4600);leave()}
export const canSit=()=>N?.st?.ph=='play'&&sideOf(N.st.g)<0&&N.st.g.sides.some(d=>d.m.some(m=>m.i===null||!alive().has(m.i)));
// ── 한마디 ──
export const SAY=['모 나와라!','잡았다!','아이고!','살살 던져요','업고 가자','한 판 더!','잘했어요','제 차례예요?'];
export function talk(){const d=dialog(tr('한마디'),`<div class="emo">${SAY.map((t,i)=>`<button class="bt" data-i="${i}">${tr(t)}</button>`).join('')}</div>`);d.onclick=e=>{const i=e.target.dataset.i;if(i==null)return;N.P.say={t:+i,n:Date.now()};publish();close();speech(alive())}}
function speech(ps){const g=P.D;if(P.ctl?.kind!='net'||!g)return;for(const p of ps.values()){const s=p.say;if(!s||!SAY[s.t]||!Number.isFinite(s.n)||N.says[p.id]===s.n)continue;const first=N.says[p.id]===undefined&&Date.now()-N.born<4000;N.says[p.id]=s.n;const i=g.sides.findIndex(d=>d.m.some(m=>m.i===p.id));if(i<0||first)continue;P.says.set(i,tr(SAY[s.t]));hud();const k=P.tok;setTimeout(()=>{if(P.tok==k){P.says.delete(i);hud()}},3600)}}
// ── 모이는 방 ──
const qr=u=>{const q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+2} ${y+2}h1v1h-1z`;return`<svg viewBox="0 0 ${n+4} ${n+4}" role="img" aria-label="${tr('주소 QR 코드')}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n+4}v${n+4}H0z"/><path fill="#17243f" d="${d}"/></svg>`};
export function enter(){const n=table()||store.get('last',null);const go=x=>open(x);if(table())return go(n);go(newName())}
function box(){const n=N;n.box=true;n.key='';const u=addr(n.name);const d=dialog(tr('멀리서 함께'),`<div class="op" style="margin-bottom:12px"><span>${tr('내 이름')}</span><input class="tx" id="nN" maxlength="12" value="${esc(cfg.nick)}" placeholder="${esc(nick())}" autocomplete="nickname"></div><div class="st" id="nS"><i></i><span>${tr('자리를 찾고 있어요…')}</span></div><div id="nB"></div><div class="inv"><div id="qr">${qr(u)}</div><div><code>${esc(u)}</code><button class="bt" id="nC">${tr('주소 복사')}</button>${navigator.share?`<button class="bt" id="nH">${tr('보내기')}</button>`:''}</div></div><p style="margin-top:12px;font-size:14px">${tr('이 주소를 연 사람이 모두 이 방에 모여요. 가입은 필요 없고, 기기끼리 바로 이어지므로 상대 기기에 내 인터넷 주소(IP)가 보일 수 있어요.')}</p>`,{wide:false,onclose(){if(N==n&&n.box){n.box=false;if(n.st?.ph!='play'||n.gid!=n.st.g?.id)leave()}}});
  d.querySelector('#nN').oninput=e=>{cfg.nick=e.target.value.trim().slice(0,12);save();N.P.n=nick();publish();if(hosting())lead()};d.querySelector('#nC').onclick=async()=>{try{await navigator.clipboard.writeText(u);toast(tr('주소를 복사했어요. 카카오톡에 붙여 넣어 보내세요.'))}catch{toast(tr('주소를 길게 눌러 복사하세요.'))}};const h=d.querySelector('#nH');if(h)h.onclick=()=>navigator.share({title:tr('윷놀이'),text:tr('같이 윷 한 판 놀아요!'),url:u}).catch(()=>{});
  const b=d.querySelector('#nB');b.onchange=e=>{const k=e.target.name;if(k=='pa'){cfg.a=+e.target.value;save();N.P.a=cfg.a;publish();if(hosting())lead();draw()}else ask('opt',{o:{[k]:+e.target.value}})};b.onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k)ask(k)};draw()}
function draw(){const n=N,b=$('nB');if(!b||!n)return;const st=n.st,i=n.net.info(),ps=alive(),ok=n.net.up&&st;const s=$('nS');s.className='st'+(ok?' ok':'');s.lastChild.textContent=!n.net.up?(Date.now()-n.born>15000?tr('아직 연결되지 않아요. 인터넷이나 회사 방화벽을 확인해 보세요.'):tr('자리를 찾고 있어요…')):!st?tr('방을 여는 중이에요…'):ps.size>1?tr('{0}명이 모였어요',ps.size):tr('방이 열렸어요. 아래 주소를 보내 보세요.');
  if(!st||st.ph!='lobby'){if(n.key!='x'){n.key='x';b.innerHTML=''}return}const key=JSON.stringify([st.seats,st.opt,cfg.a,tr('시작하기')]);if(n.key==key)return;n.key=key;const o=st.opt,mine=st.seats.find(q=>q.i===me),mx=o.team?0:4;
  const seat=q=>`<div style="${col(q.a)}">${face(q.a)}<span>${esc(q.n)}${q.i===me?`<small>${tr('나')}</small>`:''}</span></div>`;
  const f=document.activeElement,fk=b.contains(f)?`[name="${f.name}"][value="${f.value}"]`:0;
  b.innerHTML=`<h3>${o.team?tr('편'):tr('자리')}</h3>${o.team?`<div class="seat" style="align-items:start">${[0,1].map(t=>`<div style="display:grid;border:0;background:none;padding:0;gap:6px;min-height:0"><b>${tr(['홍편','청편'][t])}</b>${st.seats.filter(q=>q.t==t).map(q=>`<div class="seat" style="grid-template-columns:1fr">${seat(q)}</div>`).join('')||`<small style="color:var(--soft)">${tr('비면 컴퓨터가 둬요')}</small>`}</div>`).join('')}</div><div class="row" style="margin-top:8px"><button class="bt" data-k="side">${tr('다른 편으로')}</button></div>`:`<div class="seat">${st.seats.map(seat).join('')}${Array.from({length:Math.max(0,Math.min(mx-st.seats.length,Math.max(o.bots,st.seats.length<2?1:0)))},()=>`<div class="em">${tr('컴퓨터')}</div>`).join('')}</div>`}
   <h3>${tr('내 동물')}</h3><div class="an">${AN.map((a,k)=>`<label style="${col(k)}"><input type="radio" name="pa" value="${k}" ${cfg.a==k?'checked':''}>${face(k)}${an(k)}</label>`).join('')}</div>${mine&&mine.a!=cfg.a&&!o.team?`<p style="margin-top:6px;font-size:14px">${tr('먼저 고른 사람이 있어 이번 판은 {0:으로/로} 둬요.',an(mine.a))}</p>`:''}
   <h3>${tr('규칙')}</h3><div class="op" style="margin-bottom:9px"><span>${tr('겨루기')}</span>${seg('team',[[0,tr('따로따로')],[1,tr('두 편으로')]],o.team)}${o.team?'':`<span>${tr('컴퓨터')}</span>${seg('bots',[[0,tr('없이')],[1,'1'],[2,'2'],[3,'3']],o.bots)}`}</div>${rulesHtml(o,o.lim)}<div class="row"><button class="bt go" data-k="go" ${mine?'':'disabled'}>${st.seats.length>1?tr('시작하기'):tr('컴퓨터와 먼저 시작하기')}</button></div>`;if(fk)b.querySelector(fk)?.focus()}
