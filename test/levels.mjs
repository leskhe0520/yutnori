// 상대 다섯의 실력이 단계대로인지, 모돌이와 맞붙여 확인한다
import fs from'fs';import*as R from'../web/rules.js';import*as A from'../web/brain.js';const b=fs.readFileSync('engine/net.i16');A.load(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));const N=+process.argv[2]||600;
const roll=()=>{let u=Math.random();for(let r=0;r<7;r++)if((u-=A.PR[r])<0)return r;return 2};
for(let c=0;c<5;c++){let w=0,t=0;for(let k=0;k<N;k++){let g=R.fresh([{a:0,m:[{i:null,n:'',b:c}]},{a:1,m:[{i:null,n:'',b:4}]}],{},k%2);while(g.ph!='over'){g=R.apply(g,g.ph=='throw'?{k:'throw',r:roll()}:{k:'move',...A.pick(g,g.turn?4:c)})[0]}w+=g.win==0;t+=g.no}console.log(A.CH[c].k,(100*w/N).toFixed(1)+'%','평균 차례',(t/N).toFixed(0))}
