// ───────── 판 읽기 ─────────
// 자가 대국으로 배운 작은 신경망이 '던지기 직전의 판'마다 이길 확률을 매긴다
import{tr}from'./i18n.js';import{OUT,shift,legal,zero}from'./rules.js';
const NF=262,NH=64;let W,B,O,C0;
export function load(buf){const i=new Int16Array(buf),k=[...new Float32Array(buf.slice(i.length*2-16))];const at=(a,n,s)=>Float32Array.from(i.subarray(a,a+n),x=>x*s);W=at(0,NF*NH,k[0]);B=at(NF*NH,NH,k[1]);O=at(NF*NH+NH,NH,k[2]);C0=k[3]}
export const PR=[.039,.103,.340,.341,.129,.028,.020];
export const odds=R=>{const p=PR.slice();if(!R.back){p[1]+=p[0];p[0]=0}if(!R.nak){for(let i=0;i<6;i++)p[i]/=1-p[6];p[6]=0}return p};
const h=new Float32Array(NH),OF=[248,250,252,254,256,259],MX=[2,2,2,2,3,3];
function net(a,b,pend,off){h.set(B);const add=f=>{const o=f*NH;for(let j=0;j<NH;j++)h[j]+=W[o+j]};
  for(let k=0;k<2;k++){const c=k?b:a,o=k*124;for(let i=1;i<30;i++)if(c[i])add(o+(i-1)*4+c[i]-1);for(let i=0;i<c[0];i++)add(o+116+i);const d=c[OUT]+off;for(let i=0;i<d;i++)add(o+120+i)}
  if(pend)for(let r=0;r<6;r++)for(let i=0;i<pend[r]&&i<MX[r];i++)add(OF[r]+i);
  let y=C0;for(let j=0;j<NH;j++){const v=h[j];y+=(v>0?v:.03*v)*O[j]}return 1/(1+Math.exp(-y))}
// m편이 던질 차례일 때 i편이 이길 확률. 셋 이상이면 둘씩 견준 값을 모은다
export function chance(c,n,m,pend,i){const off=4-n,N=c.length;const pair=(a,b)=>{const x=(a-m+N)%N,y=(b-m+N)%N;return x<y?net(c[a],c[b],x?null:pend,off):1-net(c[b],c[a],y?null:pend,off)};
  if(N==2)return pair(i,1-i);let o=1;for(let j=0;j<N;j++)if(j!=i){const p=Math.min(.999,Math.max(.001,pair(i,j)));o+=(1-p)/p}return 1/o}
const cp=(c,pv)=>[c.map(x=>x.slice()),pv.map(x=>x.slice())];
function best(s,c,pv,pend,a){let v=-1;const R=s.rule;for(let r=0;r<6;r++)if(pend[r])for(let n=0;n<30;n++)if(c[a][n]&&(r||n)){const x=after(s,c,pv,pend,a,r,n);if(x>v)v=x}
  return v<0?chance(c,R.n,(a+1)%c.length,null,a):v}
function after(s,c0,pv0,pend,a,r,n){const[c,pv]=cp(c0,pv0),fx=shift(c,pv,a,n,r,s.fest),q=pend.slice();q[r]--;
  if(c[a][OUT]==s.rule.n)return 1;if(fx.caught||fx.fest==3)return chance(c,s.rule.n,a,q,a);
  return q.some(x=>x)?best(s,c,pv,q,a):chance(c,s.rule.n,(a+1)%c.length,null,a)}
// 둘 수 있는 수마다 이길 확률. 좋은 것부터
export const options=s=>legal(s).map(m=>({...m,v:after(s,s.c,s.pv,s.pend,s.turn,m.r,m.n)})).sort((x,y)=>y.v-x.v);
// 지금 판에서 i편이 이길 확률
export function win(s,i){if(s.ph=='over')return i==s.win?1:0;const a=s.turn;
  if(s.ph=='throw')return chance(s.c,s.rule.n,a,s.pend,i);
  if(i==a)return options(s)[0].v;if(s.c.length==2)return 1-options(s)[0].v;
  const v=options(s)[0].v,p=chance(s.c,s.rule.n,a,s.pend,i),q=chance(s.c,s.rule.n,a,s.pend,a);return p*(1-v)/(1-q||1)}
// 던지기 전의 기댓값: 일곱 결과를 모두 펼쳐 본다
export function expect(s){const a=s.turn,p=odds(s.rule);let e=0;for(let r=0;r<7;r++)if(p[r])e+=p[r]*thrown(s,r);return e}
export function thrown(s,r){const a=s.turn,q=s.pend.slice();if(r<6)q[r]++;if(r==4||r==5||s.thr>1)return chance(s.c,s.rule.n,a,q,a);return best(s,s.c,s.pv,q,a)}

// ───────── 상대 다섯 ─────────
// 좋아하는 수가 저마다 다르다. noise가 클수록 엉뚱한 수를 자주 둔다
export const CH=[
  {k:'도순이',t:'느긋한 돼지',d:'새 말 내보내기를 좋아해요. 처음 겨루기에 알맞아요.',lv:1,noise:.17,pw:[.1,.5],st:(f,n)=>n==0?.10:0},
  {k:'개똥이',t:'신난 개',d:'잡을 수 있으면 앞뒤 안 가리고 덤벼요.',lv:2,noise:.085,pw:[.45,.85],st:f=>f.caught?.12:0},
  {k:'걸이',t:'조심쟁이 양',d:'잡힐 자리를 피해 멀찍이 다녀요.',lv:3,noise:.045,pw:[.1,.35],st:f=>f.to==OUT?.05:0},
  {k:'윷쇠',t:'듬직한 소',d:'업어서 한꺼번에 나르기를 좋아해요.',lv:4,noise:.02,pw:[.25,.5],st:f=>f.join?.03:0},
  {k:'모돌이',t:'윷판의 명마',d:'판을 끝까지 읽고 가장 좋은 수만 둬요.',lv:5,noise:0,pw:[.25,.42],st:()=>0}];
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
export function pick(s,b){const L=options(s),h=CH[b]||CH[4];if(L.length<2)return L[0];if(L[0].v>=1&&b>0)return L[0];let top=null,tv=-9;for(const m of L){const[c,pv]=cp(s.c,s.pv),f=shift(c,pv,s.turn,m.n,m.r,s.fest),v=m.v+h.st(f,m.n)+h.noise*gauss();if(v>tv){tv=v;top=m}}return top}
// 왜 좋은 수인지 말로
export function why(s,m){const[c,pv]=cp(s.c,s.pv),a=s.turn,f=shift(c,pv,a,m.n,m.r,s.fest),t=f.to;
  if(c[a][OUT]==s.rule.n)returntr('이 수로 이깁니다');
  const w=[];if(f.caught)w.push(f.caught.reduce((x,y)=>x+y[1],0)>1?tr('업힌 무리를 통째로 잡고 한 번 더 던집니다'):tr('상대 말을 잡고 한 번 더 던집니다'));
  if(f.fest==3&&!f.caught)w.push(tr('한 번 더 던지는 칸입니다'));if(f.fest==2)w.push(tr('기다리던 말을 업고 갑니다'));if(f.fest==1)w.push(tr('풍덩 칸이라 처음으로 돌아갑니다'));
  if(t==OUT)w.push(f.k>1?tr('말 {0}개가 한꺼번에 납니다',f.k):tr('말 하나가 납니다'));
  else if(f.fest!=1){if(f.join)w.push(tr('업어서 함께 다닙니다'));if(t==5||t==10||t==23)w.push(t==23?tr('방에 서면 가장 짧은 길로 나갑니다'):tr('모서리에 서면 지름길로 들어갑니다'));
    const rk=risk(c,pv,a,t,s.rule),r0=m.n?risk(s.c,s.pv,a,m.n,s.rule):0;if(m.n&&r0-rk>.12)w.push(tr('쫓기던 말이 달아납니다'));else if(!w.length&&rk<.06)w.push(tr('당장 잡힐 걱정이 적은 자리입니다'));else if(!w.length&&rk>.3)w.push(tr('잡힐 수 있지만 그만큼 얻는 것이 큽니다'))}
  return w.slice(0,2).join(tr('j:, '))||tr('판 전체로 볼 때 가장 유리합니다')}
// 다음 상대 차례에 그 밭의 말이 한 번 던져 잡힐 확률
export function risk(c,pv,a,t,R){const p=odds(R);let q=0;for(let r=0;r<6;r++){let hit=false;for(let b=0;b<c.length&&!hit;b++)if(b!=a)for(let n=r?0:1;n<30&&!hit;n++)if(c[b][n]){const[d,e]=cp(c,pv),P=shift(d,e,b,n,r).to;hit=P==t}if(hit)q+=p[r]}return q}
