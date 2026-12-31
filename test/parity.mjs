// C로 배운 규칙과 화면에서 쓰는 규칙이 똑같은지 견준다
import fs from'fs';import*as R from'../web/rules.js';import*as A from'../web/brain.js';
const b=fs.readFileSync('engine/net.i16');A.load(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));let n=0,bad=0,dv=0;
for(const l of fs.readFileSync(0,'utf8').trim().split('\n')){const x=l.trim().split(/\s+/).map(Number),c=[x.slice(0,31),x.slice(31,62)],pv=[[x[62],0,0],[0,0,0]],pend=x.slice(63,69),[r,k,v,V]=x.slice(69,73),end=x.slice(73);
  const s={rule:{...R.DEF},sides:[0,0],c,pv,pend,turn:0,ph:'move',fest:null},o=A.options(s);dv=Math.max(dv,Math.abs(o[0].v-v),Math.abs(A.chance(c,4,0,pend,0)-V));
  const cc=c.map(x=>x.slice()),pp=pv.map(x=>x.slice());R.shift(cc,pp,0,k,r);n++;if(cc.flat().join()!=end.join())bad++;}
console.log(n,'판, 어긋난 판',bad,'값 차이 최대',dv.toFixed(5));process.exit(bad||dv>.01?1:0);
