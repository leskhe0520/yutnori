// 윷가락 네 개의 물리. 배(평평한 쪽)와 등(둥근 쪽)이 있는 막대가 멍석에 떨어져 구르고 부딪힌다.
// 삼각함수를 쓰지 않고 사칙연산과 제곱근만 써서, 같은 씨앗이면 어느 기기에서나 똑같이 구른다.
typedef float f; typedef struct{f x,y,z;}V; typedef struct{f x,y,z,w;}Q;
#ifndef UP
#define UP (11+6*pw)
#define FW (2.95f+.9f*pw+1.2f*pw*pw*pw)
#define SP (.7f+.5f*pw+1.2f*pw*pw*pw)
#endif
#define NS 4
#define HL 1.5f            // 길이의 절반
#define RR 0.36f           // 등의 반지름
#ifndef ROLL
#define ROLL 10.f
#endif
#ifndef HEAVY
#define HEAVY 1.08f
#endif
#ifndef CUT
#define CUT 0.1f           // 배의 높이 (반지름에 대한 비율)
#endif
#define G 62.f
#define DT (1.f/480)
#define REC 4              // 네 걸음마다 한 장 (초당 120장)
#define MAXF 560
#define MX 4.75f           // 멍석 반쪽 크기
#define MZ 3.2f
typedef struct{V p,v,w;Q q;f m[9];f iw[9];V com;}B;
typedef struct{int a,b;V n,ra,rb;f d,jn,jt,ju,bounce;V t,u;f mn,mt,mu;}C;
static B s[NS]; static C ct[256]; static int nc;
float frames[MAXF*NS*7]; float hits[600]; int nh,nf; static f imp[NS],simp[NS];
static unsigned long long rs; static unsigned rnd(void){rs=rs*6364136223846793005ull+1442695040888963407ull;unsigned x=((rs>>18)^rs)>>27,r=rs>>59;return x>>r|x<<((32-r)&31);}
static f U(void){return (rnd()>>8)*(1.f/16777216);} static f S(void){return U()*2-1;} static f N(void){return (S()+S()+S())*.8f;}
#define sq(x) __builtin_sqrtf(x)
static V add(V a,V b){return(V){a.x+b.x,a.y+b.y,a.z+b.z};} static V sub(V a,V b){return(V){a.x-b.x,a.y-b.y,a.z-b.z};} static V mul(V a,f k){return(V){a.x*k,a.y*k,a.z*k};}
static f dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static V crs(V a,V b){return(V){a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static f fab(f x){return x<0?-x:x;} static f fmx(f a,f b){return a>b?a:b;} static f fmn(f a,f b){return a<b?a:b;}
static V mv(const f*m,V v){return(V){m[0]*v.x+m[1]*v.y+m[2]*v.z,m[3]*v.x+m[4]*v.y+m[5]*v.z,m[6]*v.x+m[7]*v.y+m[8]*v.z};}
static V mtv(const f*m,V v){return(V){m[0]*v.x+m[3]*v.y+m[6]*v.z,m[1]*v.x+m[4]*v.y+m[7]*v.z,m[2]*v.x+m[5]*v.y+m[8]*v.z};}
static f I1,I2,I3,comy; // 관성 (질량 1), 무게중심의 높이
static const f ax[9]={-1.f,-.9238795f,-.7071068f,-.3826834f,0,.3826834f,.7071068f,.9238795f,1.f},ay[9]={0,-.3826834f,-.7071068f,-.9238795f,-1.f,-.9238795f,-.7071068f,-.3826834f,0};
static f rad(f x){f t=x/HL;return RR*(1-.2f*t*t);}
static void inertia(void){ // 단면을 잘게 나눠 셈한다
  f A=0,My=0,Yy=0,Zz=0;const int n=60;for(int i=0;i<n;i++)for(int j=0;j<n;j++){f y=(i+.5f)/n*2-1,z=(j+.5f)/n*2-1;if(y*y+z*z>1||y>CUT)continue;A++;My+=y;Yy+=y*y;Zz+=z*z;}
  comy=My/A*RR*HEAVY;f yy=Yy/A*RR*RR*.85f-comy*comy,zz=Zz/A*RR*RR*.85f,xx=HL*HL/3*.95f;I1=yy+zz;I2=xx+zz;I3=xx+yy;}
static void upd(B*b){Q q=b->q;f*m=b->m;m[0]=1-2*(q.y*q.y+q.z*q.z);m[1]=2*(q.x*q.y-q.z*q.w);m[2]=2*(q.x*q.z+q.y*q.w);m[3]=2*(q.x*q.y+q.z*q.w);m[4]=1-2*(q.x*q.x+q.z*q.z);m[5]=2*(q.y*q.z-q.x*q.w);m[6]=2*(q.x*q.z-q.y*q.w);m[7]=2*(q.y*q.z+q.x*q.w);m[8]=1-2*(q.x*q.x+q.y*q.y);
  f d[3]={1/I1,1/I2,1/I3};for(int i=0;i<3;i++)for(int j=0;j<3;j++){f t=0;for(int k=0;k<3;k++)t+=m[i*3+k]*d[k]*m[j*3+k];b->iw[i*3+j]=t;}}
static V vat(int i,V r){return i<0?(V){0,0,0}:add(s[i].v,crs(s[i].w,r));}
static f eff(int i,V r,V n){if(i<0)return 0;V c=crs(r,n);return 1+dot(c,mv(s[i].iw,c));}
static void push(int a,int b,V pt,V n,f d,f e){ // n: b에서 a로
  if(nc>=256)return;C*c=&ct[nc++];c->a=a;c->b=b;c->n=n;c->d=d;c->ra=sub(pt,s[a].p);c->rb=b<0?(V){0,0,0}:sub(pt,s[b].p);c->jn=c->jt=c->ju=0;
  V t=fab(n.y)>.7f?(V){1,0,0}:(V){0,1,0};t=sub(t,mul(n,dot(t,n)));t=mul(t,1/sq(dot(t,t)));c->t=t;c->u=crs(n,t);
  c->mn=1/(eff(a,c->ra,n)+eff(b,c->rb,n));c->mt=1/(eff(a,c->ra,t)+eff(b,c->rb,t));c->mu=1/(eff(a,c->ra,c->u)+eff(b,c->rb,c->u));
  f vn=dot(sub(vat(a,c->ra),vat(b,c->rb)),n);c->bounce=vn<-2.5f?-e*vn:0;}
static void imps(C*c,V j){s[c->a].v=add(s[c->a].v,j);s[c->a].w=add(s[c->a].w,mv(s[c->a].iw,crs(c->ra,j)));if(c->b>=0){s[c->b].v=sub(s[c->b].v,j);s[c->b].w=sub(s[c->b].w,mv(s[c->b].iw,crs(c->rb,j)));}}
static void ground(int i){static const f X[5]={-1,-.55f,0,.55f,1};B*b=&s[i];if(b->p.y>1.9f)return;
  for(int k=0;k<5;k++){f x=X[k]*HL,r=rad(x);V dn=mtv(b->m,(V){0,-1,0});f l=sq(dn.y*dn.y+dn.z*dn.z);
    f cz=sq(1-CUT*CUT)*r;V pts[3]={{x,CUT*r,-cz},{x,CUT*r,cz},{0,0,0}};int n=2;
    if(l>1e-4f&&dn.y/l<CUT){pts[2]=(V){x,dn.y/l*r,dn.z/l*r};n=3;}
    for(int j=0;j<n;j++){V w=add(b->p,mv(b->m,(V){pts[j].x,pts[j].y-comy,pts[j].z}));if(w.y<0)push(i,-1,w,(V){0,1,0},-w.y,.22f);}}}
static void pair(int a,int b){V d=sub(s[a].p,s[b].p);if(dot(d,d)>4*(HL+RR)*(HL+RR))return;
  { // 두 축 사이 거리로 먼저 거른다
    V u=mv(s[a].m,(V){1,0,0}),v=mv(s[b].m,(V){1,0,0}),c=crs(u,v);f l=dot(c,c);if(l>.02f){f h=dot(d,c);if(h*h>l*4*RR*RR*1.2f)return;}}
  for(int k=0;k<11;k++){f x=(k-5)*.2f*HL,r=rad(x);
    {V q=mtv(s[b].m,sub(add(s[a].p,mv(s[a].m,(V){x,-comy,0})),s[b].p));q.y+=comy;if(fab(q.x)>HL+RR||q.y*q.y+q.z*q.z>4.05f*RR*RR)continue;}
    for(int j=0;j<10;j++){V p=j==9?(V){x,CUT*r,0}:(V){x,ay[j]*r,ax[j]*r};
      V w=add(s[a].p,mv(s[a].m,(V){p.x,p.y-comy,p.z})),q=mtv(s[b].m,sub(w,s[b].p));q.y+=comy;
      f ex=HL-fab(q.x);if(ex<=0)continue;f R=rad(q.x);if(q.y>=CUT*R)continue;f rh=sq(q.y*q.y+q.z*q.z);if(rh>=R)continue;
      f e1=R-rh,e2=CUT*R-q.y;V n;f dep;if(ex<e1&&ex<e2){dep=ex;n=(V){q.x<0?-1.f:1.f,0,0};}else if(e2<e1||rh<1e-4f){dep=e2;n=(V){0,1,0};}else{dep=e1;n=(V){0,q.y/rh,q.z/rh};}
      push(a,b,w,mv(s[b].m,n),dep,.3f);}}}
static f drag;
static void step(void){for(int i=0;i<NS;i++){s[i].v.y-=G*DT;s[i].v=mul(s[i].v,1-.05f*DT);s[i].w=mul(s[i].w,1-(.25f+drag)*DT);}
  nc=0;for(int i=0;i<NS;i++)ground(i);for(int i=0;i<NS;i++)for(int j=0;j<NS;j++)if(i!=j)pair(i,j);
  for(int it=0;it<8;it++)for(int k=0;k<nc;k++){C*c=&ct[k];V dv=sub(vat(c->a,c->ra),vat(c->b,c->rb));f mu=c->b<0?.55f:.35f;
      f bias=c->bounce>0?c->bounce:fmn(.12f/DT*fmx(0,c->d-.008f),4.f);f j=(bias-dot(dv,c->n))*c->mn,o=c->jn;c->jn=fmx(0,o+j);j=c->jn-o;imps(c,mul(c->n,j));
      dv=sub(vat(c->a,c->ra),vat(c->b,c->rb));f lim=mu*c->jn;j=-dot(dv,c->t)*c->mt;o=c->jt;c->jt=fmx(-lim,fmn(lim,o+j));imps(c,mul(c->t,c->jt-o));
      j=-dot(dv,c->u)*c->mu;o=c->ju;c->ju=fmx(-lim,fmn(lim,o+j));imps(c,mul(c->u,c->ju-o));}
  for(int k=0;k<nc;k++)if(ct[k].bounce>0){if(ct[k].b<0)imp[ct[k].a]+=ct[k].jn;else simp[ct[k].a]+=ct[k].jn;}
  for(int i=0;i<NS;i++){B*b=&s[i];int tch=0;for(int k=0;k<nc;k++)if(ct[k].a==i||ct[k].b==i)tch=1;
    if(tch)b->w=mul(b->w,1-(ROLL+drag)*DT); // 짚의 구름 저항
    f w2=dot(b->w,b->w);if(w2>1600)b->w=mul(b->w,40/sq(w2));
    b->p=add(b->p,mul(b->v,DT));Q q=b->q;V w=mul(b->w,.5f*DT);
    Q d={w.x*q.w+w.y*q.z-w.z*q.y,w.y*q.w+w.z*q.x-w.x*q.z,w.z*q.w+w.x*q.y-w.y*q.x,-w.x*q.x-w.y*q.y-w.z*q.z};
    q.x+=d.x;q.y+=d.y;q.z+=d.z;q.w+=d.w;f l=1/sq(q.x*q.x+q.y*q.y+q.z*q.z+q.w*q.w);b->q=(Q){q.x*l,q.y*l,q.z*l,q.w*l};upd(b);}}
static void rec(void){if(nf>=MAXF)return;float*o=frames+nf*NS*7;for(int i=0;i<NS;i++){V g=add(s[i].p,mv(s[i].m,(V){0,-comy,0}));*o++=g.x;*o++=g.y;*o++=g.z;*o++=s[i].q.x;*o++=s[i].q.y;*o++=s[i].q.z;*o++=s[i].q.w;}
  for(int i=0;i<NS;i++){for(int k=0;k<2;k++){f*a=k?simp:imp;if(a[i]>.6f&&nh<196){hits[nh*3]=nf/120.f;hits[nh*3+1]=a[i];hits[nh*3+2]=i+k*10;nh++;}a[i]=0;}}
  nf++;}
// 던진다. 돌려주는 값: 아래 네 자리는 가락마다 배가 보이는지, 다음 네 자리는 멍석을 벗어났는지
int throw_(unsigned a,unsigned b,float pw){
  if(I1==0)inertia();rs=((unsigned long long)a<<32|b)^0x9E3779B97F4A7C15ull;rnd();rnd();rnd();nf=nh=0;pw=fmx(0,fmn(1,pw));
  f up=UP,fw=FW,sp=SP,ax0=S()*.12f;
  f lat[4]={-.95f,-.32f,.32f,.95f};for(int i=3;i>0;i--){int j=rnd()%(i+1);f t=lat[i];lat[i]=lat[j];lat[j]=t;}
  for(int i=0;i<NS;i++){B*o=&s[i];o->p=(V){lat[i]+S()*.05f,1.5f+(i&1)*.8f,2.5f+S()*.1f};
    // 가락은 던지는 쪽을 보고 서고, 어느 쪽이 위인지는 고르게 섞는다
    f c,d,l;do{c=S();d=S();l=c*c+d*d;}while(l>1||l<.01f);l=1/sq(l);c*=l;d*=l; // 축 둘레로 도는 각의 반
    Q r={c,0,0,d},y={0,.7071068f+S()*.1f,0,.7071068f};Q q={y.w*r.x+y.x*r.w+y.y*r.z-y.z*r.y,y.w*r.y-y.x*r.z+y.y*r.w+y.z*r.x,y.w*r.z+y.x*r.y-y.y*r.x+y.z*r.w,y.w*r.w-y.x*r.x-y.y*r.y-y.z*r.z};
    l=1/sq(q.x*q.x+q.y*q.y+q.z*q.z+q.w*q.w);o->q=(Q){q.x*l,q.y*l,q.z*l,q.w*l};upd(o);
    o->v=(V){lat[i]*sp*.8f+N()*sp*.5f+ax0*fw,up*(1+N()*.09f),-fw*(1+N()*.13f)};
    V ax_=mv(o->m,(V){1,0,0});o->w=add(mul(ax_,N()*(10+6*pw)),(V){N()*(2.5f+4*pw*pw),N()*(3+4*pw),N()*(2.5f+4*pw*pw)});imp[i]=simp[i]=0;}
  int still=0,k=0;drag=0;rec();
  for(;nf<MAXF-1;){step();if(++k%REC==0)rec();if(k>480*2)drag+=.02f;
    f e=0;for(int i=0;i<NS;i++)e=fmx(e,dot(s[i].v,s[i].v)+dot(s[i].w,s[i].w)*.1f);
    if(e<(nf>330?.6f:.03f)&&nc)still++;else still=0;
    if(still>48){int bad=-1;for(int i=0;i<NS;i++)if(fab(s[i].m[4])<.4f)bad=i;if(bad<0||nf>400)break; // 비스듬히 선 가락은 톡 건드린다
      s[bad].v.y+=5+2*U();s[bad].w=add(s[bad].w,mul(mv(s[bad].m,(V){1,0,0}),S()*6));still=0;}}
  int r=0;for(int i=0;i<NS;i++){if(s[i].m[4]>0)r|=1<<i;V g=s[i].p;if(fab(g.x)>MX||fab(g.z)>MZ)r|=16<<i;}return r;}
float*fr(void){return frames;} float*hi(void){return hits;} int nfr(void){return nf;} int nhi(void){return nh;}
#ifdef TEST
#include <stdio.h>
#include <stdlib.h>
int main(int c,char**v){int n=atoi(v[1]);for(f p=0;p<1.01f;p+=.25f){int h[5]={0},nk=0,bd=0,fl=0,mxf=0;double t=0;int un=0;for(int i=0;i<n;i++){int r=throw_(i*7919u+1,i^0x5bd1e995,p);t+=nf/120.;if(nf>mxf)mxf=nf;if(nf>=MAXF-1)un++;if(r>>4){nk++;continue;}int k=__builtin_popcount(r&15);h[k]++;fl+=k;if((r&15)==1)bd++;}
  double g=n-nk;printf("힘%.2f 낙%.1f%% 도%.1f(빽%.1f) 개%.1f 걸%.1f 윷%.1f 모%.1f  배%.3f 시간%.2f 최대%d 미정%d\n",p,100.*nk/n,100*h[1]/g,100*bd/g,100*h[2]/g,100*h[3]/g,100*h[4]/g,100*h[0]/g,fl/g/4,t/n,mxf,un);}}
#endif
