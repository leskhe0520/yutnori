// ───────── 말 다섯: 돼지(도) 개(개) 양(걸) 소(윷) 말(모) ─────────
// 그림 파일 없이 공, 원뿔, 돌림판만으로 빚는다. 색은 꼭짓점에 칠해 한 번에 그린다
import*as T from'three';import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{tr}from'./i18n.js';
export const an=a=>tr('a:'+AN[a].k);
export const AN=[{k:'돼지',r:'도',c:'#c02a50',hi:'#ff6d92'},{k:'개',r:'개',c:'#d8920f',hi:'#ffc94a'},{k:'양',r:'걸',c:'#0f7f60',hi:'#3fd3a6'},{k:'소',r:'윷',c:'#2553bd',hi:'#74a0ff'},{k:'말',r:'모',c:'#6d35a6',hi:'#b98af0'}];
const M=new T.Matrix4,E=new T.Euler,Qt=new T.Quaternion;
function kit(){const L=[];
  const add=(g,col,[x=0,y=0,z=0]=[],[rx=0,ry=0,rz=0]=[],[sx=1,sy=sx,sz=sx]=[])=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.applyMatrix4(M.compose(new T.Vector3(x,y,z),Qt.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(sx,sy,sz)));
    const c=new T.Color(col),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));L.push(g)};
  const ball=(r,c,p,rot,s)=>add(new T.SphereGeometry(r,r>.2?26:r>.09?16:r>.03?10:7,r>.2?18:r>.09?11:r>.03?7:5),c,p,rot,s),cone=(r,h,c,p,rot,s)=>add(new T.ConeGeometry(r,h,16),c,p,rot,s),
  lathe=(pts,c,p,rot,s)=>add(new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),32),c,p,rot,s),tor=(R,r,c,p,rot,s)=>add(new T.TorusGeometry(R,r,R>.3?6:7,R>.3?32:18),c,p,rot,s);
  const smile=(x,y,z,R,c)=>add(new T.TorusGeometry(R,R*.2,8,14,Math.PI),c,[x,y,z],[-.35,0,Math.PI],[1,.75,1]);
  return{L,add,ball,cone,lathe,tor,smile}}
let MOOD=0; // 0 평소, 1 눈 감음, 2 깜짝
const TILT=-.58; // 위에서 내려다보므로 얼굴을 조금 든다
const GD='#e3b04f',RD='#c22a35';
function head(k){const h=kit(),{ball,cone,tor,add,lathe,smile}=h,ink='#17111a';
  const eyes=(x,y,z,r=.05)=>{const b=MOOD==1,w=MOOD==2?1.3:1,h=b?.02:w;for(const s of[-1,1]){ball(r,ink,[s*x,y-(b?r*.25:0),z],[0,s*.35,b?s*-.16:0],b?[1.12,.17,.6]:[w,1.22*w,.6]);ball(r*.36,'#fff',[s*x-.014,y+(b?0:r*.45*w),z+r*(b?.2:.5)],[],[h,h,h]);ball(r*.17,'#fff',[s*x+.016,y-(b?0:r*.35*w),z+r*(b?.2:.52)],[],[h,h,h])}},blush=(x,y,z,c)=>{for(const s of[-1,1])ball(.052,c,[s*x,y,z],[0,s*.75,0],[1,.62,.25])},brow=(x,y,z,c)=>{for(const s of[-1,1])ball(.036,c,[s*x,y,z],[0,s*.3,s*-.18],[1.35,.5,.4])};
  const flower=(x,y,z,c,s=1)=>{for(let i=0;i<5;i++){const a=i*1.2566;ball(.036*s,c,[x+Math.cos(a)*.045*s,y+Math.sin(a)*.045*s,z],[],[1,1,.5])}ball(.024*s,GD,[x,y,z+.014*s])};
  if(k==0){const b='#f9adbd',d='#ea829c';ball(.33,b,[0,0,0],[],[1.09,.96,.98]);ball(.13,d,[0,-.055,.3],[],[1.18,.84,.55]);ball(.12,'#f29cb2',[0,-.055,.325],[],[1.1,.78,.5]);for(const s of[-1,1]){ball(.026,'#7c2842',[s*.046,-.05,.383],[],[.75,1.3,.5]);cone(.12,.23,b,[s*.235,.27,.02],[.4,0,-s*.62],[1,1,.45]);cone(.07,.15,d,[s*.23,.268,.055],[.4,0,-s*.62],[1,1,.35])}eyes(.15,.06,.272);blush(.235,-.075,.215,'#f0708f');smile(0,-.17,.305,.05,'#a83a58');
    // 족두리
    lathe([[0,0],[.1,0],[.125,.01],[.13,.07],[.09,.115],[0,.12]],'#1d1320',[0,.295,.03],[.1,0,0]);ball(.034,RD,[0,.43,.045]);for(let i=0;i<6;i++){const a=i*1.047;ball(.018,i%2?GD:'#4fc0a8',[Math.cos(a)*.125,.34,.03+Math.sin(a)*.125])}}
  if(k==1){const b='#e6a857',w='#fff6e8';ball(.32,b,[0,0,0],[],[1.05,.96,.98]);ball(.175,w,[0,-.1,.19],[],[1.12,.85,.86]);for(const s of[-1,1])ball(.13,w,[s*.18,-.1,.12],[],[.9,.9,.8]);ball(.052,ink,[0,-.045,.35],[],[1.3,.85,.7]);ball(.014,'#fff',[-.014,-.028,.387]);for(const s of[-1,1]){cone(.12,.28,b,[s*.215,.29,-.02],[-.05,0,-s*.3],[1,1,.45]);cone(.068,.19,'#f9d9b4',[s*.212,.282,.022],[-.05,0,-s*.3],[1,1,.36]);ball(.036,w,[s*.13,.165,.255],[],[1.25,.72,.4])}eyes(.14,.05,.274);blush(.23,-.05,.2,'#ec8a5a');ball(.046,'#e0506a',[0,-.17,.325],[.5,0,0],[.85,1.1,.45]);
    // 작은 갓
    lathe([[0,0],[.09,0],[.262,-.012],[.262,.002],[.105,.018],[.09,.15],[.078,.165],[0,.165]],'#17131a',[0,.325,.02],[.08,0,.0]);tor(.094,.012,RD,[0,.352,.022],[Math.PI/2+.08,0,0])}
  if(k==2){const f='#f5dcc2',w='#fffdf8';ball(.27,f,[0,-.03,.07],[],[1,1.04,.98]);const r=[[0,.24,.1,.15],[-.17,.2,.07,.14],[.17,.2,.07,.14],[-.27,.05,-.02,.14],[.27,.05,-.02,.14],[0,.18,-.13,.2],[-.2,.02,-.17,.17],[.2,.02,-.17,.17],[-.24,-.13,-.03,.12],[.24,-.13,-.03,.12],[0,-.06,-.22,.18],[-.09,.3,-.02,.13],[.1,.3,-.02,.13],[-.09,.22,.17,.1],[.09,.22,.17,.1]];for(const[x,y,z,q]of r)ball(q,w,[x,y,z]);
    for(const s of[-1,1]){ball(.1,f,[s*.355,-.03,.06],[0,0,-s*.5],[1.25,.5,.55]);ball(.06,'#f0b9a4',[s*.36,-.035,.09],[0,0,-s*.5],[1.2,.45,.4])}eyes(.115,.015,.306,.044);ball(.034,'#b5705f',[0,-.075,.335],[],[1.3,.8,.6]);smile(0,-.115,.325,.04,'#9a5a4c');blush(.175,-.09,.27,'#f29a8c');flower(.2,.26,.2,'#e0405a',1.5);flower(-.02,.36,.12,'#ffd9e2',1)}
  if(k==3){const b='#b8703a',m='#f7dcb8';ball(.31,b,[0,.02,0],[],[1.06,1,.98]);ball(.2,m,[0,-.12,.18],[],[1.24,.78,.8]);for(const s of[-1,1]){ball(.026,'#5e311b',[s*.08,-.09,.338],[],[1,1.3,.5]);lathe([[.058,0],[.052,.09],[.036,.17],[.012,.235],[0,.24]],'#fff0d0',[s*.18,.25,0],[.1,0,-s*.5]);tor(.054,.013,GD,[s*.198,.283,.004],[Math.PI/2,s*.5,0]);ball(.1,b,[s*.35,.1,-.02],[0,0,s*.35],[1.3,.55,.5]);ball(.06,'#eab387',[s*.36,.1,.02],[0,0,s*.35],[1.2,.5,.5])}for(const[x,y,z,q]of[[0,.3,.06,.1],[.05,.25,.16,.065],[-.05,.27,.14,.06]])ball(q,'#7c431d',[x,y,z],[],[1.1,.8,.8]);eyes(.145,.07,.268);blush(.235,-.03,.215,'#e08a5a');smile(0,-.165,.33,.05,'#8a5230')}
  if(k==4){const b='#f6f3fa',n='#33234c';ball(.27,b,[0,.06,-.02],[],[1.02,1.02,1]);ball(.2,b,[0,-.08,.17],[.5,0,0],[.94,.95,1.15]);ball(.13,'#ddd2ea',[0,-.15,.29],[.4,0,0],[1.18,.8,.7]);for(const s of[-1,1]){ball(.021,n,[s*.056,-.13,.378],[],[1,1.3,.6]);cone(.078,.23,b,[s*.15,.35,-.05],[0,0,-s*.2],[1,1,.55]);cone(.044,.15,'#eebbd2',[s*.15,.345,-.016],[0,0,-s*.2],[1,1,.45])}
    for(const[x,y,z,r]of[[0,.34,.05,.09],[.04,.26,.165,.075],[-.03,.37,-.08,.1],[0,.29,-.2,.11],[0,.15,-.28,.12],[0,-.02,-.29,.11],[.0,-.16,-.25,.1]])ball(r,n,[x,y,z],[],[.8,1,1]);eyes(.165,.07,.2,.048);blush(.18,-.05,.2,'#eeb0cc');
    // 붉은 굴레와 술
    tor(.196,.014,RD,[0,-.075,.19],[.75,0,0],[1,.98,1]);for(const s of[-1,1]){ball(.034,GD,[s*.196,-.05,.17]);ball(.042,RD,[s*.222,-.13,.16],[],[.7,1.5,.7])}}
  return mergeGeometries(h.L)}
export function animal(k){const g=shape(k);g.morphAttributes.position=[1,2].map(m=>{MOOD=m;const q=shape(k).attributes.position;MOOD=0;return q});return g}
function shape(k){const col=AN[k].c,b=kit(),C=new T.Color(col),dark=C.clone().multiplyScalar(.55),lt=C.clone().lerp(new T.Color('#fff'),.16);
  // 옻칠한 받침, 두루마기, 금박 단, 깃과 고름
  b.lathe([[0,0],[.41,0],[.445,.02],[.455,.05],[.445,.085],[.4,.1],[0,.1]],'#1a0e0c');b.tor(.45,.012,GD,[0,.052,0],[Math.PI/2,0,0]);
  b.lathe([[.375,.1],[.392,.115],[.39,.15],[.365,.26],[.3,.41],[.225,.52],[.13,.58],[0,.59]],col);
  b.lathe([[.396,.118],[.397,.15],[.387,.185],[.384,.185],[.39,.15],[.392,.118]],lt);b.tor(.389,.009,GD,[0,.188,0],[Math.PI/2,0,0]);for(let i=0;i<18;i++){const a=i/18*Math.PI*2;b.ball(.015,GD,[Math.cos(a)*.393,.152,Math.sin(a)*.393])}
  b.tor(.19,.032,'#fffaf0',[0,.54,.02],[Math.PI/2-.35,0,0]);b.tor(.215,.018,dark,[0,.515,.015],[Math.PI/2-.3,0,0]);
  for(const s of[-1,1]){b.ball(.1,lt,[s*.265,.37,.13],[.5,0,s*.45],[.72,1.35,.8]);b.ball(.05,'#fff3e2',[s*.215,.285,.215]);b.tor(.052,.012,GD,[s*.225,.305,.2],[.9,s*.4,0])}
  if(k==3){b.ball(.075,GD,[0,.36,.3],[],[1,1.05,.8]);b.ball(.024,'#7a4c12',[0,.3,.345])}else{b.ball(.034,'#fffaf0',[.02,.415,.312]);b.add(new T.BoxGeometry(.045,.2,.014),'#fffaf0',[.06,.305,.368],[-.5,.1,.2]);b.add(new T.BoxGeometry(.045,.16,.014),'#fffaf0',[-.025,.325,.36],[-.5,0,-.16])}
  const h=head(k);h.applyMatrix4(M.compose(new T.Vector3(0,.82,.03),Qt.setFromEuler(E.set(TILT,0,0)),new T.Vector3(1.06,1.06,1.06)));return mergeGeometries([...b.L,h])}
