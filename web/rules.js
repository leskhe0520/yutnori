// ───────── 규칙 ─────────
// 밭 번호: 0 대기, 1~20 둘레(5 모, 10 뒷모, 15 찌모, 20 참먹이), 21~29 안쪽 길(23 방), 30 났음
// 결과 번호: 0 빽도, 1 도, 2 개, 3 걸, 4 윷, 5 모, 6 낙
import{tr}from'./i18n.js';
export const OUT=30;
export const RN=['빽도','도','개','걸','윷','모','낙'];
export const rn=r=>tr('r:'+RN[r]),bn=n=>tr('n:'+BAT[n]);
export const BAT=['','도','개','걸','윷','모','뒷도','뒷개','뒷걸','뒷윷','뒷모','찌도','찌개','찌걸','찌윷','찌모','날도','날개','날걸','날윷','참먹이','모도','모개','방','속윷','속모','뒷모도','뒷모개','사려','안찌'];
const NX=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,30,22,23,24,25,15,27,23,29,20,30];
const BK=[0,20,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,5,21,22,23,24,10,26,23,28,30];
const slot=n=>n==23?0:n==15?1:n==20?2:-1;
// 말판 위의 자리 (한 변을 -1~1로)
export const XY=(()=>{const p=[[1.18,1.0]],c=[[1,1],[1,-1],[-1,-1],[-1,1]];const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for(let i=1;i<=20;i++){const s=(i-1)/5|0,t=i-s*5;p[i]=at(c[s],c[(s+1)%4],t/5)}
  const O=[0,0],a=.36,b=.68;p[21]=at(c[1],O,a);p[22]=at(c[1],O,b);p[23]=O;p[24]=at(O,c[3],1-b);p[25]=at(O,c[3],1-a);p[26]=at(c[2],O,a);p[27]=at(c[2],O,b);p[28]=at(O,c[0],1-b);p[29]=at(O,c[0],1-a);p[30]=[1.3,1.3];return p})();
export const BIG=new Set([5,10,15,20,23]);
// 지나는 밭을 차례로. pv는 방, 찌모, 참먹이에 들어올 때의 앞 밭
export function path(pv,n,r){if(r==0){const q=slot(n);return[q>=0&&pv[q]?pv[q]:BK[n]]}
  const out=[];let p=n,prev=0;for(let i=0;i<r;i++){const x=!i&&p==5?21:!i&&p==10?26:!i&&p==23?28:p==23&&prev==27?28:NX[p];prev=p;p=x;out.push(p);if(p==OUT)break}return out}
// 말을 옮긴다. c와 pv를 직접 고치고, 무슨 일이 있었는지 돌려준다
export function shift(c,pv,a,n,r,fest){
  const P=path(pv[a],n,r),t=P[P.length-1],k=n?c[a][n]:1,fx={n,r,k,path:P,to:t,caught:null,join:0,fest:0};
  c[a][n]-=k;let q=slot(n);if(q>=0)pv[a][q]=0;
  if(t!=OUT){for(let b=0;b<c.length;b++)if(b!=a&&c[b][t]){(fx.caught||=[]).push([b,c[b][t]]);c[b][0]+=c[b][t];c[b][t]=0;if(slot(t)>=0)pv[b][slot(t)]=0}}
  fx.join=t==OUT?0:c[a][t];c[a][t]+=k;q=slot(t);if(q>=0)pv[a][q]=P.length>1?P[P.length-2]:r==0?0:n;
  const f=t!=OUT&&fest?.[t];if(f){fx.fest=f;if(f==1){c[a][0]+=c[a][t];c[a][t]=0;if(q>=0)pv[a][q]=0}else if(f==2&&c[a][0]){c[a][0]--;c[a][t]++}else if(f==2)fx.fest=0}
  return fx}
export const zero=()=>[0,0,0,0,0,0];
export const DEF={n:4,back:1,nak:1,fest:0,lim:0};
export const FEST=['','풍덩','업둥이','한 번 더'];
// 새 판. sides: [{a:동물, m:[{i,n,b}]}]
export function fresh(sides,rule,first=0,rnd=Math.random){
  const R={...DEF,...rule},s={id:Math.random().toString(36).slice(2,10),q:0,rule:R,sides:sides.map(x=>({a:x.a,m:x.m.map(m=>({...m})),k:0,cap:0})),c:sides.map(()=>{const c=Array(31).fill(0);c[0]=R.n;return c}),pv:sides.map(()=>[0,0,0]),turn:first%sides.length,thr:1,pend:zero(),ph:'throw',win:-1,no:1,fest:null};
  if(R.fest){const at=[3,7,9,12,14,17,18,22,24,27,28].sort(()=>rnd()-.5);s.fest={[at[0]]:1,[at[1]]:2,[at[2]]:3,[at[3]]:1,[at[4]]:3}}
  return s}
export const clone=s=>({...s,sides:s.sides.map(x=>({...x})),c:s.c.map(x=>x.slice()),pv:s.pv.map(x=>x.slice()),pend:s.pend.slice()});
export function legal(s){const L=[],c=s.c[s.turn];for(let r=0;r<6;r++)if(s.pend[r])for(let n=0;n<30;n++)if(c[n]&&(r||n))L.push({r,n});return L}
function settle(s){
  if(s.ph=='over')return;
  if(s.thr>0){s.ph='throw';return}
  if(legal(s).length){s.ph='move';return}
  s.pend=zero();const d=s.sides[s.turn];d.k=(d.k+1)%d.m.length;s.turn=(s.turn+1)%s.sides.length;s.thr=1;s.ph='throw';s.no++}
// 한 가지 일을 판에 적용한다. 돌려주는 값: [새 판, 일어난 일]. 규칙에 어긋나면 null
export function apply(s0,e){
  const s=clone(s0);s.q++;let fx=null;
  if(e.k=='throw'){if(s.ph!='throw'||!(e.r>=0&&e.r<=6))return null;s.thr--;if(e.r<6)s.pend[e.r]++;if(e.r==4||e.r==5)s.thr++;fx={r:e.r}}
  else if(e.k=='move'){if(s.ph!='move'||!s.pend[e.r]||!s.c[s.turn][e.n]||e.n>=OUT||e.n<0||!e.r&&!e.n)return null;
    s.pend[e.r]--;fx=shift(s.c,s.pv,s.turn,e.n,e.r,s.fest);
    if(fx.caught){s.thr++;s.sides[s.turn].cap+=fx.caught.reduce((a,x)=>a+x[1],0)}if(fx.fest==3)s.thr++;
    if(s.c[s.turn][OUT]==s.rule.n){s.ph='over';s.win=s.turn;s.thr=0}}
  else return null;
  const t=s.turn;settle(s);fx.next=s.turn!=t||s.no!=s0.no;return[s,fx]}
// 던진 결과(물리 엔진이 준 비트)를 이름으로
export function read(bits,rule){if(bits>>4&&rule.nak)return 6;const f=bits&15,k=(f&1)+(f>>1&1)+(f>>2&1)+(f>>3&1);return k==0?5:k==1&&f==1&&rule.back?0:k}
// 나는 데까지 남은 칸 (순위와 막대에 쓴다)
const LEFT=(()=>{const L=Array(31).fill(0);for(let i=0;i<30;i++){let p=i,k=0,prev=0;while(p!=OUT){const x=p==5&&k==0?21:p==10&&k==0?26:p==23&&k==0?28:NX[p];prev=p;p=x;k++}L[i]=k}L[0]=21;return L})();
export const left=(s,a)=>s.c[a].reduce((t,k,n)=>t+k*LEFT[n],0);
// 밖에서 온 판은 모양을 꼼꼼히 확인하고 받는다
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
export function okGame(s){try{return typeof s.id=='string'&&s.id.length<20&&int(s.q,0,1e6)&&int(s.rule.n,1,4)&&int(s.rule.lim,0,600)&&s.sides.length>=2&&s.sides.length<=4&&s.sides.every(x=>int(x.a,0,4)&&int(x.k,0,x.m.length-1)&&int(x.cap,0,1e4)&&x.m.length&&x.m.length<=8&&x.m.every(m=>(m.i===null||typeof m.i=='string')&&typeof m.n=='string'&&m.n.length<=24&&int(m.b,0,9)))&&s.c.length==s.sides.length&&s.c.every(c=>c.length==31&&c.every(k=>int(k,0,4))&&c.reduce((a,b)=>a+b)==s.rule.n)&&s.pv.length==s.c.length&&s.pv.every(p=>p.length==3&&p.every(k=>int(k,0,29)))&&int(s.turn,0,s.sides.length-1)&&int(s.thr,0,30)&&s.pend.length==6&&s.pend.every(k=>int(k,0,30))&&['throw','move','over'].includes(s.ph)&&int(s.win,-1,3)&&int(s.no,1,1e6)&&(s.fest===null||Object.entries(s.fest).every(([k,v])=>int(+k,1,29)&&int(v,1,3)))}catch{return false}}
