import{Scene}from'../web/scene.js';import*as R from'../web/rules.js';import*as P from'../web/physics.js';
window.go=async(w,h,mode,sk)=>{const b=Uint8Array.from(atob(window.WASM),c=>c.charCodeAt(0));await P.boot(b);const c=document.querySelector('canvas');const S=window.S=new Scene(c);window.R3=R;window.P=P;
 const f=S.faces();document.body.dataset.f=JSON.stringify(f);S.skin(sk||{ground:0,stick:0,board:0});
 if(mode=='home'){S.layout({w,h,mat:[0,0,0],board:false,box:[-5,-5.4,5,3.4],tall:1.6,rect:[10,40,w-20,h-80],tilt:52});S.lobby(true)}
 else{const por=h>w;S.layout(por?{w,h,mat:[0,0,10.1],board:true,box:[-5.1,-5.1,5.1,13.4],rect:[6,70,w-12,h-90]}:{w,h,mat:[10.4,0,3.1],board:true,box:[-5.1,-5.1,15.3,6.6],rect:[12,60,w-24,h-70]});
 const s=R.fresh([{a:0,m:[{i:'x',n:'나',b:0}]},{a:4,m:[{i:null,n:'컴',b:4}]}],{fest:sk?.fest});if(sk?.four){s.sides.push({a:2},{a:3});s.c.push(s.c[0].slice(),s.c[0].slice());s.pv.push([0,0,0],[0,0,0])}
 s.c[0]=Array(31).fill(0);s.c[0][0]=1;s.c[0][8]=2;s.c[0][23]=1;s.c[1]=Array(31).fill(0);s.c[1][11]=1;s.c[1][0]=2;s.c[1][30]=1;s.pend=[0,0,0,1,0,0];s.ph='move';S.skin({...(sk||{ground:0,stick:0,board:0}),fest:s.fest});S.game(s);const t=P.toss(12,34,.4);S.fast=true;await S.play(t);S.fast=false;
 S.mark(R.legal(s).map(m=>{const p=R.path(s.pv[0],m.n,m.r),to=p.at(-1);return{...m,to,a:0,k:0,tag:s.c[1][to]?'잡기':to==30?'나기':''}}))}
 S.anims.clear();S.R.render(S.S,S.cam)};
