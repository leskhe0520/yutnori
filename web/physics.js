// 윷가락 물리 엔진(engine/throw.c)을 부른다. 같은 씨앗과 힘이면 어디서나 똑같이 구른다
let W=null;export async function boot(bytes){W=(await WebAssembly.instantiate(bytes,{})).instance.exports}
export function toss(a,b,pw){const bits=W.throw_(a|0,b|0,pw),n=W.nfr(),h=W.nhi(),m=W.memory.buffer;return{bits,n,f:new Float32Array(m,W.fr(),n*28).slice(),hits:new Float32Array(m,W.hi(),h*3).slice()}}
export const seed=()=>{const r=new Uint32Array(2);crypto.getRandomValues(r);return[r[0]>>>1,r[1]>>>1]};
