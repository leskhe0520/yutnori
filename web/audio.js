// ───────── 소리: 나무 부딪는 소리와 풍물을 그 자리에서 만든다 ─────────
let A=null,out,mus,nz;export const vol={fx:1,mu:0};
export function wakeAudio(){if(!A){try{A=new(window.AudioContext||webkitAudioContext)}catch{return}out=A.createGain();const c=A.createDynamicsCompressor();out.connect(c);c.connect(A.destination);mus=A.createGain();mus.gain.value=.32;mus.connect(c);
  // 대청마루의 울림
  const cv=A.createConvolver(),n=A.sampleRate*1.5|0,ir=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<n;i++){const t=i/n;lp=lp*(.35+.5*t)+(Math.random()*2-1)*(.65-.5*t);d[i]=lp*(1-t)**3.2}}cv.buffer=ir;const wet=A.createGain();wet.gain.value=.2;out.connect(wet);mus.connect(wet);wet.connect(cv);cv.connect(c);nz=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(A.state=='suspended')A.resume();out.gain.value=vol.fx;if(vol.mu)music(true)}
const ok=()=>A&&A.state=='running'&&vol.fx>0;
function tone(f,t,d,g,type='sine',f2,dst=out){const o=A.createOscillator(),v=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(0.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.003);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(dst);o.start(t);o.stop(t+d+.02)}
function noise(t,d,g,f,q=1,type='bandpass',dst=out){const s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain();s.buffer=nz;b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(v);v.connect(dst);s.start(t,Math.random()*.8);s.stop(t+d+.02)}
const plucks=new Map;function pluck(f,t,g=.5,dst=out){let b=plucks.get(f);if(!b){const r=A.sampleRate,n=r*1.6|0,N=r/f|0;b=A.createBuffer(1,n,r);const d=b.getChannelData(0),x=new Float32Array(N);let p=0;for(let i=0;i<N;i++){p=p*.45+(Math.random()*2-1)*.55;x[i]=p}for(let i=0,k=0;i<n;i++){const j=(k+1)%N,y=x[k];x[k]=(x[k]+x[j])*.4985;d[i]=y*Math.min(1,(n-i)/3000);k=j}plucks.set(f,b)}const s=A.createBufferSource(),v=A.createGain();s.buffer=b;v.gain.value=g;s.connect(v);v.connect(dst);s.start(t)}
// 윷가락: 세기는 물리 엔진이 알려 준다
export function clack(j,wood){if(!ok())return;const t=A.currentTime,g=Math.min(1,.12+j*.045),k=.92+Math.random()*.2;if(wood){tone(1180*k,t,.055,g*.5);tone(1960*k,t,.035,g*.34);tone(2950*k,t,.02,g*.2);noise(t,.018,g*.5,3200,1.2)}else{tone(520*k,t,.07,g*.42);tone(1040*k,t,.04,g*.24);tone(150,t,.09,g*.5,'sine',80);noise(t,.05,g*.35,900,.7)}}
export function tok(i=0){if(!ok())return;const t=A.currentTime,f=[523,587,659,784,880,1047][i%6];tone(f,t,.09,.22,'triangle');noise(t,.03,.25,1500,1);tone(240,t,.05,.3)}
export function thud(){if(!ok())return;const t=A.currentTime;tone(170,t,.22,.8,'sine',50);noise(t,.12,.5,420,.6);tone(760,t,.05,.3)}
export function ding(){if(!ok())return;const t=A.currentTime;[784,1047].forEach((f,i)=>pluck(f,t+i*.09,.6))}
export function tap(){if(!ok())return;const t=A.currentTime;tone(700,t,.04,.14,'triangle');noise(t,.015,.12,2400,1)}
const drum=(t,g,hi,d=out)=>{if(hi){noise(t,.05,g*.5,1700,1.5,'bandpass',d);tone(420,t,.06,g*.4,'triangle',300,d)}else{tone(130,t,.26,g,'sine',66,d);noise(t,.05,g*.3,300,.8,'bandpass',d)}},gong=(t,g)=>{for(const[f,a]of[[182,1],[271,.6],[364,.5],[498,.35],[655,.22]])tone(f,t,1.9,g*a*.35);noise(t,.7,g*.12,2600,.6)};
// 던진 결과: 도에서 모로 갈수록 신난다. 낙은 미끄러지는 소리
export function result(r){if(!ok())return;const t=A.currentTime,S=[392,440,523,587,659,784,880,1047];if(r==6){tone(420,t,.5,.3,'triangle',120);noise(t+.1,.2,.2,500,1);return}if(r==0){pluck(392,t,.6);pluck(330,t+.12,.6);return}
  for(let i=0;i<=r;i++)pluck(S[i+(r>3?2:0)],t+i*.075,.55);if(r>3){drum(t,.8);drum(t+.15,.5,1);drum(t+.3,.8);drum(t+.375,.5,1);drum(t+.45,.9)}if(r==5)gong(t+.05,1)}
export function caught(){if(!ok())return;const t=A.currentTime;gong(t,.8);tone(900,t,.4,.2,'triangle',240);drum(t+.05,.9);drum(t+.2,.7,1)}
export function goal(){if(!ok())return;const t=A.currentTime;[523,659,784,1047,1319].forEach((f,i)=>pluck(f,t+i*.08,.6));gong(t+.1,.45)}
export function fanfare(w){if(!ok())return;const t=A.currentTime;if(w){[523,587,659,784,880,1047,880,1047].forEach((f,i)=>pluck(f,t+i*.13,.65));for(let i=0;i<8;i++)drum(t+i*.13,i%4?.45:.9,i%2);gong(t+1.05,1.1)}else[523,440,392,330].forEach((f,i)=>pluck(f,t+i*.2,.5))}
export function heart(){if(!ok())return;const t=A.currentTime;tone(62,t,.14,.8,'sine',44);tone(58,t+.17,.16,.6,'sine',40)}
// 굿거리장단에 얹은 가야금 가락. 닷음만 써서 그때그때 새로 짓는다
let mt=0,nx=0,bar=0,last=5;export function music(on){vol.mu=on?1:0;if(!on){clearInterval(mt);mt=0;return}if(!A||mt)return;nx=A.currentTime+.1;const S=[196,220,261.6,293.7,329.6,392,440,523.3,587.3,659.3,784];
  mt=setInterval(()=>{if(A.state!='running'||document.hidden){nx=Math.max(nx,A.currentTime+.1);return}while(nx<A.currentTime+.4){const u=.2,t=nx;[[0,.55,0],[0,.3,1],[2,.22,1],[3,.42,0],[5,.2,1],[6,.5,0],[8,.22,1],[9,.38,1],[11,.22,1]].forEach(([i,g,h])=>drum(t+i*u,g*.5,h,mus));
      for(const i of[[0,2,3,6,8,9],[0,3,5,6,9,11],[0,3,6,9],[0,1,2,3,6,9]][bar%4]){last=Math.max(0,Math.min(10,last+[-2,-1,-1,1,1,2,0][Math.random()*7|0]));if(!i&&bar%4==0)last=5;pluck(S[last],t+i*u,.5,mus);if(!i)pluck(S[0]/2*(bar%2?1.5:1),t,.55,mus)}nx+=12*u;bar++}},120)}
export const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
