// ───────── 두루 쓰는 것들 ─────────
import{tr,josa,who,list}from'./i18n.js';export{tr,josa,who,list};import{CH}from'./brain.js';import{AN,an}from'./animals.js';
export const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const store={get(k,d){try{return JSON.parse(localStorage.getItem('yutnori.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('yutnori.'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('yutnori.'+k)}catch{}}};
const DC={nick:'',a:4,fx:1,mu:0,speed:1,odds:1,coach:1,auto:1,confirm:0,names:0,buzz:1,board:0,stick:0,ground:0,rule:{n:4,back:1,nak:1,fest:0},op:[0],lim:0};
const obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{};const raw=obj(store.get('cfg',{}));export const cfg={...DC,...raw,rule:{...DC.rule,...obj(raw.rule)}};if(!Array.isArray(cfg.op)||!cfg.op.length||!cfg.op.every(x=>CH[x]))cfg.op=[0];if(!AN[cfg.a])cfg.a=4;
export const save=()=>store.set('cfg',cfg);
export const icon=(i)=>`<svg><use href="#i-${i}"/></svg>`;
export const X={S:null,faces:[],go:()=>{}}; // 마당, 얼굴 사진, 화면 바꾸기
export const col=a=>`--c:${AN[a].c}`;
export const face=a=>`<img src="${X.faces[a]||''}" alt="${an(a)}">`;
let tt=0;export function toast(t,ms=2600){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms)}
export const tell=t=>{$('live').textContent=t};
let shut=null;export function dialog(title,html,{wide,onclose,noX}={}){const d=$('dlg');if(shut){const f=shut;shut=null;f()}d.className=wide?'wide':'';$('dl').innerHTML=(title!=null?`<div class="hd"><h2>${title}</h2>${noX?'':`<button class="x" data-x aria-label="${tr('닫기')}">${icon('x')}</button>`}</div>`:'')+html;shut=onclose||null;d.dataset.nox=noX?1:'';if(!d.open)d.showModal();$('dl').scrollTop=0;return $('dl')}
export function close(){const d=$('dlg');if(d.open){d.close();const f=shut;shut=null;f?.()}}
export function wireDialog(){const d=$('dlg');d.addEventListener('close',()=>{if(d.open)return;const f=shut;shut=null;f?.()});d.addEventListener('cancel',e=>{if(d.dataset.nox)e.preventDefault()});d.addEventListener('click',e=>{if(e.target.closest('[data-x]')||e.target===d&&!d.dataset.nox)close()})}
export const seg=(k,list,v,dis)=>`<div class="seg" role="radiogroup">${list.map(([x,t])=>`<label><input type="radio" name="${k}" value="${x}" ${x==v?'checked':''} ${dis?'disabled':''}>${t}</label>`).join('')}</div>`;
export const tog=(k,t,d,v)=>`<label class="tg"><div><b>${t}</b>${d?`<small>${d}</small>`:''}</div><input type="checkbox" name="${k}" ${v?'checked':''}><i></i></label>`;
export const rulesHtml=(r,lim,dis)=>`<div class="op"><span>${tr('말 수')}</span>${seg('n',[[2,tr('2개')],[3,tr('3개')],[4,tr('4개')]],r.n,dis)}<span>${tr('빽도')}</span>${seg('back',[[1,tr('쓰기')],[0,tr('안 쓰기')]],r.back,dis)}<span>${tr('낙')}</span>${seg('nak',[[1,tr('쓰기')],[0,tr('안 쓰기')]],r.nak,dis)}<span>${tr('잔치 칸')}</span>${seg('fest',[[0,tr('없이')],[1,tr('풍덩, 업둥이, 한 번 더')]],r.fest,dis)}${lim!=null?`<span>${tr('제한 시간')}</span>${seg('lim',[[0,tr('없음')],[15,tr('15초')],[30,tr('30초')]],lim,dis)}`:''}</div>`;
export const pct=v=>Math.round(v*100)+'%';
