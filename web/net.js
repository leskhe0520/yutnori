import{schnorr}from'../vendor/secp256k1.js';
// ───────── 이어 주기 ─────────
// 누구나 자기 쪽지 하나(P)를 걸어 두고, 같은 테이블에 온 사람들이 서로의 쪽지를 본다. 방장의 쪽지에는 판 전체가 들어 있다.
// 쪽지는 통째로 다시 걸기 때문에 하나쯤 잃어버려도 다음 것으로 메워진다.
//   서로를 찾을 때는 가입이 필요 없는 공개망 둘(MQTT 중계 서버, Nostr 릴레이)에 함께 쪽지를 걸고(내용은 테이블 이름으로 만든 열쇠로 잠근다),
//   찾고 나면 기기끼리 WebRTC로 바로 잇는다. 직접 잇지 못하는 사이는 공개망을 거쳐 그대로 둔다.
const RELAYS=window.__relays||['wss://nos.lol','wss://relay.damus.io','wss://relay.primal.net','wss://nostr.mom','wss://relay.snort.social'];
const ICE=window.__ice||[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
const BROKERS=window.__brokers||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const enc=new TextEncoder,dec=new TextDecoder,BEAT=3000,GONE=13000;
const cat=(...a)=>{const n=a.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const str=s=>{const b=enc.encode(s);return cat([b.length>>8,b.length&255],b)};
function pkt(h,...body){const b=cat(...body),l=[];let n=b.length;do{let d=n%128;n=n/128|0;l.push(n?d|128:d)}while(n);return cat([h],l,b)}
// MQTT 3.1.1에서 필요한 만큼만: 붙기, 받아 보기, 보내기, 살아 있다고 알리기
class Mqtt{
  constructor(url,topic,on,state){Object.assign(this,{url,topic,on,state,up:false,back:1000,dead:false});this.open()}
  open(){if(this.dead)return;let ws;try{ws=this.ws=new WebSocket(this.url,'mqtt')}catch{return}
    ws.binaryType='arraybuffer';let buf=new Uint8Array;const id='yutn'+Math.random().toString(36).slice(2,12);
    const slow=setTimeout(()=>{if(!this.up)ws.close()},9000);
    ws.onopen=()=>ws.send(pkt(0x10,str('MQTT'),[4,2,0,40],str(id)));
    ws.onmessage=e=>{buf=cat(buf,new Uint8Array(e.data));
      for(;;){let i=1,n=0,m=1,ok=false;while(i<buf.length&&i<5){const d=buf[i++];n+=(d&127)*m;m*=128;if(!(d&128)){ok=true;break}}
        if(!ok||buf.length<i+n)return;const h=buf[0]>>4,b=buf.slice(i,i+n);buf=buf.slice(i+n);
        if(h==2){if(b[1])return ws.close();ws.send(pkt(0x82,[0,1],str(this.topic),[0]))}
        else if(h==9){this.up=true;this.back=1000;clearTimeout(slow);this.ping=setInterval(()=>{try{ws.send(new Uint8Array([0xC0,0]))}catch{}},25000);this.state()}
        else if(h==3){const tl=b[0]<<8|b[1];if(b.length<9000)this.on(b.slice(2+tl))}}};
    ws.onclose=()=>{clearTimeout(slow);clearInterval(this.ping);const was=this.up;this.up=false;if(was)this.state();if(!this.dead){setTimeout(()=>this.open(),this.back);this.back=Math.min(30000,this.back*2)}}}
  send(b){if(this.up)try{this.ws.send(pkt(0x30,str(this.topic),b))}catch{}}
  close(){this.dead=true;this.ws?.close()}}
// Nostr 릴레이: 443 포트만 쓴다. 저장되지 않는 종류(2만 번대)의 글로 주고받고, 이름표는 열 때마다 새로 만든다
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join(''),b64=u=>{let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const KIND_N=25931;let nkey=null;
async function nostrEvent(topic,b){if(!nkey){const sk=crypto.getRandomValues(new Uint8Array(32));sk[0]&=127;nkey={sk,pk:hex(schnorr.getPublicKey(sk))}}
  const e={pubkey:nkey.pk,created_at:Date.now()/1000|0,kind:KIND_N,tags:[['x',topic]],content:b64(b)};
  const id=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(JSON.stringify([0,e.pubkey,e.created_at,e.kind,e.tags,e.content]))));
  return JSON.stringify(['EVENT',{...e,id:hex(id),sig:hex(await schnorr.signAsync(id,nkey.sk))}])}
class Nostr{
  constructor(url,topic,on,state){Object.assign(this,{url,topic,on,state,nostr:true,up:false,back:1500,dead:false});this.open()}
  open(){if(this.dead)return;let ws;try{ws=this.ws=new WebSocket(this.url)}catch{return}
    const slow=setTimeout(()=>{if(!this.up)ws.close()},9000);
    ws.onopen=()=>ws.send(JSON.stringify(['REQ','r',{kinds:[KIND_N],'#x':[this.topic],limit:1}]));
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(!Array.isArray(m))return;
      if(m[0]=='EOSE'&&!this.up){this.up=true;this.no=0;clearTimeout(slow);this.state()}
      else if(m[0]=='EVENT'&&typeof m[2]?.content=='string'&&m[2].content.length<14000)try{this.on(un64(m[2].content))}catch{}
      // 글을 받아 주지 않는 곳이면 물러난다
      else if(m[0]=='OK'&&m[2]===false&&!/duplicate/.test(m[3])){if(++this.no>3){this.back=30000;ws.close()}}else if(m[0]=='OK'){this.no=0;this.back=1500}
      else if(m[0]=='CLOSED'){this.back=30000;ws.close()}};
    ws.onclose=()=>{clearTimeout(slow);const was=this.up;this.up=false;if(was)this.state();if(!this.dead){setTimeout(()=>this.open(),this.back);this.back=Math.min(60000,this.back*2)}}}
  sendRaw(t){if(this.up)try{this.ws.send(t)}catch{}}
  close(){this.dead=true;this.ws?.close()}}
export class OpenNet{
  constructor(table,me,on){Object.assign(this,{me,on,P:null,q:0,ss:Math.random().toString(36).slice(2,8),seen:new Map,links:[],pc:new Map,sig:new Set,claimWait:4200,tick:0});this.start(table)}
  async start(table){const h=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)));
    this.key=await crypto.subtle.importKey('raw',await h('yutnori-key/'+table),'AES-GCM',false,['encrypt','decrypt']);const tag=hex((await h('yutnori-topic/'+table)).slice(0,12));if(this.dead)return;
    const f=b=>this.hear(b),g=()=>{this.push();this.on()};this.links=[...BROKERS.map(u=>new Mqtt(u,'yutnori/1/'+tag,f,g)),...RELAYS.map(u=>new Nostr(u,'yutnori1'+tag,f,g))];
    this.beat=setInterval(()=>{this.tick++;this.push(false,true);this.mesh();this.on()},BEAT)}
  get up(){return this.links.some(l=>l.up)||[...this.pc.values()].some(c=>c.ok)}
  info(){return{up:this.links.filter(l=>l.up).length,all:this.links.length,direct:[...this.pc.values()].filter(c=>c.ok).length}}
  async hear(b){let m;try{m=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},this.key,b.slice(12))))}catch{return}this.take(m)}
  take(m,via){if(!m||typeof m!='object'||typeof m.id!='string'||m.id.length>40||m.id==this.me)return;
    if(m.sg)return this.signal(m);const o=this.seen.get(m.id);if(!Number.isInteger(m.q)||typeof m.ss!='string'||o&&o.ss==m.ss&&o.q>=m.q)return;
    if(m.bye){if(o){this.seen.set(m.id,{...o,at:0,q:m.q});this.drop(m.id)}return this.on()}
    if(o&&o.ss!=m.ss)this.drop(m.id);
    this.seen.set(m.id,{ss:m.ss,q:m.q,p:m.p,at:Date.now()});if(!o||!o.at||o.ss!=m.ss){setTimeout(()=>this.push(),60+Math.random()*250);setTimeout(()=>this.mesh(),20)}this.on()}
  async relay(o){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,enc.encode(JSON.stringify(o))),b=cat(iv,new Uint8Array(ct));let ev=null;
    for(const l of this.links)if(l.up){if(l.nostr)l.sendRaw(ev??=await nostrEvent(l.topic,b));else l.send(b)}}
  // 모두와 바로 이어져 있으면 공개망에는 새로 올 사람을 위한 소식만 가끔 건다
  async push(bye,beat){if(!this.P||!this.key||!this.up)return;const m=bye?{id:this.me,ss:this.ss,q:++this.q,bye:1}:{id:this.me,ss:this.ss,q:++this.q,p:this.P},t=JSON.stringify(m);
    for(const c of this.pc.values())if(c.ok)try{c.dc.send(t)}catch{}
    const now=Date.now(),all=[...this.seen].filter(([,v])=>now-v.at<GONE).every(([k])=>this.pc.get(k)?.ok);
    if(bye||!all||!this.pc.size||!beat&&!this.quiet||beat&&this.tick%3==0){this.quiet=all&&this.pc.size>0;await this.relay(m)}}
  // ── 기기끼리 바로 잇기: 이름표가 앞선 쪽이 먼저 부른다 ──
  mesh(){if(this.dead||typeof RTCPeerConnection=='undefined')return;const now=Date.now();
    for(const[id,v]of this.seen){if(now-v.at>GONE)continue;const c=this.pc.get(id);if(c?.ok||c&&now<c.retry)continue;if(this.me<id)this.call(id,(c?.n||0)+1)}
    for(const[id]of this.pc){const v=this.seen.get(id);if(!v||now-v.at>GONE*2)this.drop(id)}}
  make(id,n){this.drop(id);const pc=new RTCPeerConnection({iceServers:ICE}),c={pc,n,ok:false,retry:Date.now()+Math.min(9e4,14000*n)};this.pc.set(id,c);
    const off=()=>{if(this.pc.get(id)===c&&c.ok){c.ok=false;c.retry=Date.now()+1500;this.push();this.on()}};c.off=off;
    pc.onconnectionstatechange=()=>{if(/failed|closed|disconnected/.test(pc.connectionState))off()};return c}
  wire(c,dc,id){c.dc=dc;dc.onopen=()=>{c.ok=true;c.n=0;this.push();this.on()};dc.onclose=c.off;dc.onmessage=e=>{if(typeof e.data!='string'||e.data.length>20000)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m?.id===id&&!m.sg)this.take(m)}}
  async ready(pc){if(pc.iceGatheringState!='complete')await Promise.race([new Promise(r=>pc.addEventListener('icegatheringstatechange',()=>pc.iceGatheringState=='complete'&&r())),new Promise(r=>setTimeout(r,1800))]);return pc.localDescription.sdp}
  say(to,sg){const m={id:this.me,to,k:Math.random().toString(36).slice(2),sg};this.relay(m)}
  async call(id,n){const c=this.make(id,n);try{this.wire(c,c.pc.createDataChannel('r'),id);await c.pc.setLocalDescription(await c.pc.createOffer());c.cid=Math.random().toString(36).slice(2,10);this.say(id,{t:'o',c:c.cid,s:await this.ready(c.pc)})}catch{}}
  async signal(m){if(m.to!==this.me||this.sig.has(m.k)||typeof m.sg.s!='string')return;this.sig.add(m.k);if(this.sig.size>300)this.sig.clear();
    try{if(m.sg.t=='o'&&m.id<this.me){const c=this.make(m.id,1);c.pc.ondatachannel=e=>this.wire(c,e.channel,m.id);await c.pc.setRemoteDescription({type:'offer',sdp:m.sg.s});await c.pc.setLocalDescription(await c.pc.createAnswer());this.say(m.id,{t:'a',c:m.sg.c,s:await this.ready(c.pc)})}
      else if(m.sg.t=='a'){const c=this.pc.get(m.id);if(c&&c.cid===m.sg.c&&c.pc.signalingState=='have-local-offer')await c.pc.setRemoteDescription({type:'answer',sdp:m.sg.s})}}catch{}}
  drop(id){const c=this.pc.get(id);if(!c)return;this.pc.delete(id);c.ok=false;try{c.pc.close()}catch{}}
  set(P){this.P=P;clearTimeout(this.soon);this.soon=setTimeout(()=>this.push(),20)}
  peers(){const o=new Map,t=Date.now();for(const[k,v]of this.seen)if(t-v.at<GONE&&v.p&&typeof v.p=='object'){v.p.id=k;o.set(k,v.p)}return o}
  bye(){this.push(true)}
  close(){this.push(true);this.dead=true;clearInterval(this.beat);clearTimeout(this.soon);const L=this.links;setTimeout(()=>{L.forEach(l=>l.close());for(const k of[...this.pc.keys()])this.drop(k)},250)}}
