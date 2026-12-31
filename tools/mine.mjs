// 말 쓰기 문제를 뽑는다. 컴퓨터끼리 두게 하고, 한 번 더 깊이 읽어도 답이 같고 둘째 수와 차이가 뚜렷한 판만 고른다
import fs from'fs';import*as R from'../web/rules.js';import*as A from'../web/brain.js';const b=fs.readFileSync('engine/net.i16');A.load(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
let s=1234567;const rnd=()=>(s=(s*48271)%2147483647)/2147483647;Math.random=rnd;const roll=()=>{let u=rnd();for(let r=0;r<7;r++)if((u-=A.PR[r])<0)return r;return 2};
// 던지기 전 판을 일곱 갈래로 펼쳐 다시 잰 값
const deep=(g,m)=>{const[x]=R.apply(g,{k:'move',...m});if(x.ph=='over')return 1;if(x.ph=='move')return Math.max(...R.legal(x).map(q=>deep(x,q)));const e=A.expect(x);return x.turn==0?e:1-e};
const greedy=g=>{let v=-1e9,b;for(const m of R.legal(g)){const p=R.path(g.pv[0],m.n,m.r).at(-1);const x=(p<30&&g.c[1][p]?100:0)+(p==30?60:0)+(p<30&&g.c[0][p]?25:0)+(p==5||p==10||p==23?15:0)+m.r;if(x>v)v=x,b=m}return b};
const want=+process.argv[2]||150,out=[],seen=new Set,cnt=[0,0,0],cap=Math.ceil(want/3);let tried=0;
while(out.length<want&&tried<400000){let g=R.fresh([{a:0,m:[{i:null,n:'',b:3}]},{a:1,m:[{i:null,n:'',b:3}]}],{});for(let k=0;k<200&&g.ph!='over';k++){
  if(g.ph=='throw'){g=R.apply(g,{k:'throw',r:roll()})[0];continue}
  if(g.turn==0){tried++;const o=A.options(g);if(o.length>=3&&o[0].v<.97&&o[0].v>.12&&o[0].v-o[1].v>.03){const d=o.slice(0,5).map(m=>({m,v:deep(g,m)})).sort((a,b)=>b.v-a.v);if(d[0].m==o[0]&&d[0].v-d[1].v>.028){const gd=greedy(g),same=gd.r==o[0].r&&gd.n==o[0].n,n=g.pend.reduce((a,b)=>a+b),lv=same&&n==1?0:same||n==1&&d[0].v-d[1].v>.05?1:2;
      const key=JSON.stringify([g.c,g.pend]);if(cnt[lv]<cap&&!seen.has(key)&&rnd()<(lv==0?.12:.6)){seen.add(key);cnt[lv]++;const side=c=>Object.fromEntries(c.map((k,i)=>[i,k]).filter(([i,k])=>i&&k));out.push({d:lv,me:side(g.c[0]),op:side(g.c[1]),pend:g.pend.flatMap((k,r)=>Array(k).fill(r)),pv:g.pv,a:[o[0].r,o[0].n]});break}}}}
  const m=rnd()<.15?R.legal(g)[rnd()*R.legal(g).length|0]:A.pick(g,3);g=R.apply(g,{k:'move',...m})[0]}}
out.sort((a,b)=>a.d-b.d);fs.writeFileSync('web/puzzles.json',JSON.stringify(out));console.log(out.length,cnt,'살핀 자리',tried);
