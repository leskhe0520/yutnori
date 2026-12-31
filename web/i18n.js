// ───────── 여러 언어 ─────────
// 한국어 문장이 곧 열쇠다. {0} 자리에 값이 들어가고, 한국어에서는 {0:이/가}처럼 받침에 맞는 토씨가,
// 영어에서는 {0#game#games}처럼 수에 맞는 꼴이 붙는다. 'r:개'의 앞머리는 같은 글자의 다른 뜻을 가른다
import en from'./lang/en.js';import ja from'./lang/ja.js';import zh from'./lang/zh.js';
const D={ko:{},en,ja,zh};export const LANGS=[['ko','한국어'],['en','English'],['ja','日本語'],['zh','简体中文']];
// 기기 언어 목록을 차례로 보고, 지원하는 언어가 없으면 영어
export function detect(){for(const l of navigator.languages?.length?navigator.languages:[navigator.language||'en']){const k=String(l).toLowerCase().split('-')[0];if(D[k])return k}return'en'}
const saved=()=>{try{const l=JSON.parse(localStorage.getItem('yutnori.cfg'))?.lang;return D[l]?l:null}catch{return null}};
export let L=saved()||detect();export const setL=l=>{L=D[l]?l:'en';document.documentElement.lang=L=='zh'?'zh-Hans':L};
export const josa=(w,a,b)=>{w=String(w);if(w=='나'&&b=='가')return'내가';const c=w.charCodeAt(w.length-1)-44032;const j=c>=0&&c<11172?c%28:0;return w+(j&&!(j==8&&a=='으로')?a:b)};
export const miss=new Set;
export function tr(k,...a){let s=D[L][k];if(s==null){if(L!='ko')miss.add(k);s=k.replace(/^[a-z]:/,'')}
  return a.length?s.replace(/\{(\d)(?:([:#])([^}]*))?\}/g,(_,i,o,x)=>o==':'?josa(a[i],...x.split('/')):o=='#'?x.split('#')[a[i]==1?0:1]:a[i]):s}
// 저장된 판이나 다른 언어를 쓰는 사람에게서 온 컴퓨터 이름을 지금 언어로
const NAMES=['나','상대','도순이','개똥이','걸이','윷쇠','모돌이','방앗간 끝순이','대장간 쇠돌이','주막 분이','나루터 덕배','떡집 언년이','꿩잡이 만수','옹기장이 칠복','포목점 단이','사또댁 도령','약방 노마님','장돌뱅이 개동','이방 어른','활터 무쇠','서당 훈장','남산골 선비','종로 거상','육의전 행수','제주 해녀','평양 명인','궁궐 상궁','윷 임금'];
export const who=m=>(m.i===null||m.i==='me'||m.i===undefined)&&NAMES.includes(m.n)?tr('m:'+m.n):m.n;
// 여러 이름을 늘어놓는다
export const list=a=>a.join(tr('l:, '));
export const FT={get en(){return en._f},get ja(){return ja._f},get zh(){return zh._f}};
// 글꼴: 제목은 언어마다 붓맛이 있는 명조, 본문은 한국어와 영어만 담아 온 글꼴로, 한자권은 기기에 든 고딕으로
export const SG=()=>({ko:'"Song Myung",serif',en:'"Yut Latin","Song Myung",serif',ja:'"Yut JA","Hiragino Mincho ProN","Yu Mincho",serif',zh:'"Yut ZH","Songti SC","Noto Serif SC",serif'})[L];
export const SS=()=>({ko:'YutSans,"Apple SD Gothic Neo","Malgun Gothic",sans-serif',en:'YutSans,system-ui,sans-serif',ja:'"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Yu Gothic UI",Meiryo,sans-serif',zh:'"PingFang SC","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif'})[L];
// 고정된 화면의 글과 글꼴을 지금 언어로 바꾼다. 3D 말판은 그림으로 그리므로 글꼴이 준비될 때까지 기다린다
export async function dress(){const e=document.documentElement,q=(a,f)=>document.querySelectorAll(`[${a}]`).forEach(f);setL(L);e.style.setProperty('--sg',SG());e.style.setProperty('--ss',SS());document.title=tr('윷놀이');q('data-t',x=>x.textContent=tr(x.dataset.t));q('data-ta',x=>x.setAttribute('aria-label',tr(x.dataset.ta)));
  const big=['윷놀이','b:모','b:뒷모','b:찌모','b:참먹이','b:방','r:빽도','r:도','r:개','r:걸','r:윷','r:모','r:낙'].map(k=>tr(k)).join('');
  await Promise.all([document.fonts.load('40px '+SG().split(',')[0],big),...(L=='ko'||L=='en'?[500,600,700,800].map(w=>document.fonts.load(w+' 20px YutSans',L=='ko'?'윷':'A')):[])]).catch(()=>{})}
