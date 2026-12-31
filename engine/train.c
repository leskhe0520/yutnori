// 자가 대국으로 이길 확률을 배운다. 던지기 직전의 모든 판을 값으로 매기고, 일곱 가지 결과를 다 펼쳐 본 값으로 고쳐 나간다.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <pthread.h>
#include <time.h>
#include "yut.h"
#define NF 262
#define NH 64
typedef struct{float w[NF][NH],b[NH],o[NH],c;}Net; static Net net,old; 
static const double PR[7]={.039,.103,.340,.341,.129,.028,.020}; // 빽도 도 개 걸 윷 모 낙
typedef struct{signed char p[6];}Pd;
static int feats(const St*s,const Pd*p,int a,short*f){int n=0;for(int k=0;k<2;k++){const signed char*c=s->c[k?1-a:a];int o=k*124;for(int i=1;i<30;i++)if(c[i])f[n++]=o+(i-1)*4+c[i]-1;for(int i=0;i<c[0];i++)f[n++]=o+116+i;for(int i=0;i<c[OUT];i++)f[n++]=o+120+i;}
  static const int of[6]={248,250,252,254,256,259},mx[6]={2,2,2,2,3,3};for(int r=0;r<6;r++)for(int i=0;i<p->p[r]&&i<mx[r];i++)f[n++]=of[r]+i;return n;}
static float fwd(const Net*N,const short*f,int n,float*h){for(int j=0;j<NH;j++)h[j]=N->b[j];for(int i=0;i<n;i++){const float*w=N->w[f[i]];for(int j=0;j<NH;j++)h[j]+=w[j];}float y=N->c;for(int j=0;j<NH;j++){h[j]=h[j]>0?h[j]:.03f*h[j];y+=h[j]*N->o[j];}return y;}
static float V(const Net*N,const St*s,const Pd*p,int a){short f[64];float h[NH];return 1/(1+expf(-fwd(N,f,feats(s,p,a,f),h)));}
static const Pd Z={{0}};
typedef struct{int r,n;}Mv;
// 남은 결과를 쓰는 가장 좋은 차례의 값. 첫 수를 b에
static float best(const Net*N,const St*s,const Pd*p,int a,Mv*b){float v=-1;if(b)b->r=-1;for(int r=0;r<6;r++)if(p->p[r]){Pd q=*p;q.p[r]--;int left=0;for(int i=0;i<6;i++)left+=q.p[i];
    for(int n=0;n<30;n++)if(s->c[a][n]&&(r||n)){St t=*s;int cap=mv(&t,a,n,r);float x;if(t.c[a][OUT]==4)x=1;else if(cap)x=V(N,&t,&q,a);else if(left)x=best(N,&t,&q,a,0);else x=1-V(N,&t,&Z,1-a);if(x>v){v=x;if(b)*b=(Mv){r,n};}}}
  return v<0?1-V(N,s,&Z,1-a):v;}
static float back(const Net*N,const St*s,const Pd*p,int a){double e=0;int any=0;for(int i=0;i<6;i++)any+=p->p[i];for(int r=0;r<7;r++){Pd q=*p;float x;if(r==6)x=any?best(N,s,p,a,0):1-V(N,s,&Z,1-a);else{q.p[r]++;x=r>3?(q.p[r]>4?1:V(N,s,&q,a)):best(N,s,&q,a,0);}e+=PR[r]*x;}return e;}
static double rd(unsigned long long*s){*s^=*s<<13;*s^=*s>>7;*s^=*s<<17;return(*s>>11)*(1./9007199254740992.);}
static int roll(unsigned long long*s){double u=rd(s);for(int r=0;r<7;r++)if((u-=PR[r])<0)return r;return 2;}
static void start(St*s,unsigned long long*g){memset(s,0,sizeof*s);s->c[0][0]=s->c[1][0]=4;if(rd(g)<.35)for(int k=0;k<2;k++)for(int i=0;i<4;i++){double u=rd(g);if(u<.45)continue;s->c[k][0]--;int t=u<.6?OUT:1+(int)(rd(g)*29);if(t!=OUT&&s->c[1-k][t]||t==OUT&&s->c[k][OUT]==3)t=0;s->c[k][t]++;}}
static volatile long games;static volatile int stop;static float LR=.02f;
static void*work(void*x){unsigned long long g=(long)x*0x9E3779B97F4A7C15ull+77;for(int i=0;i<9;i++)rd(&g);
  while(!stop){St s;start(&s,&g);int a=rd(&g)<.5;Pd p=Z;int thr=1,guard=0;
    while(guard++<400){if(thr){ // 배울 판
        short f[64];float h[NH];int n=feats(&s,&p,a,f);float y=1/(1+expf(-fwd(&net,f,n,h))),t=back(&net,&s,&p,a),d=(t-y)*LR;
        for(int j=0;j<NH;j++){float gj=d*net.o[j]*(h[j]>0?1:.03f);net.o[j]+=d*h[j];net.b[j]+=gj;for(int i=0;i<n;i++)net.w[f[i]][j]+=gj;}net.c+=d;
        thr=0;int r=roll(&g);if(r<6){p.p[r]++;if(r>3)thr=1;}continue;}
      Mv m;best(&net,&s,&p,a,&m);if(m.r<0){p=Z;a=1-a;thr=1;continue;}
      if(rd(&g)<.04){int k=0;for(int r=0;r<6;r++)if(p.p[r])for(int n=0;n<30;n++)if(s.c[a][n]&&(r||n)&&rd(&g)*++k<1)m=(Mv){r,n};}
      p.p[m.r]--;thr=mv(&s,a,m.n,m.r);if(s.c[a][OUT]==4)break;int l=0;for(int i=0;i<6;i++)l+=p.p[i];if(!thr&&!l){a=1-a;thr=1;}}
    __sync_fetch_and_add(&games,1);}return 0;}
// 견줄 상대: 잡기 > 나기 > 업기 > 가장 앞선 말
static Mv greedy(const St*s,const Pd*p,int a){static const signed char R[31]={0,1,2,3,4,8,6,7,8,9,12,11,12,13,14,15,16,17,18,19,20,9,10,14,14,14.5,13,14,18,19,22};float v=-1e9;Mv b={-1,0};for(int r=0;r<6;r++)if(p->p[r])for(int n=0;n<30;n++)if(s->c[a][n]&&(r||n)){int pv,t=dest(s,a,n,r,&pv);float x=(t!=OUT&&s->c[1-a][t]?100+10*s->c[1-a][t]:0)+(t==OUT?50:0)+(t!=OUT&&t!=n&&s->c[a][t]?20:0)+R[t]-R[n]+R[n]*.1;if(x>v)v=x,b=(Mv){r,n};}return b;}
static double match(const Net*A,const Net*B,int n){unsigned long long g=4242;int w=0;for(int k=0;k<n;k++){St s;memset(&s,0,sizeof s);s.c[0][0]=s.c[1][0]=4;int a=k&1,thr=1;Pd p=Z;for(;;){if(thr){thr=0;int r=roll(&g);if(r<6){p.p[r]++;if(r>3)thr=1;}continue;}Mv m;const Net*N=a?B:A;if(N)best(N,&s,&p,a,&m);else m=greedy(&s,&p,a);if(m.r<0){p=Z;a=1-a;thr=1;continue;}p.p[m.r]--;thr=mv(&s,a,m.n,m.r);if(s.c[a][OUT]==4){w+=!a;break;}int l=0;for(int i=0;i<6;i++)l+=p.p[i];if(!thr&&!l){a=1-a;thr=1;}}}return 100.*w/n;}
static void save(const char*f){FILE*o=fopen(f,"wb");fwrite(&net,sizeof net,1,o);fclose(o);}
int main(int c,char**v){int sec=atoi(v[1]);srand(5);if(c>2){FILE*i=fopen(v[2],"rb");if(fread(&net,sizeof net,1,i)!=1)return 1;fclose(i);}else for(int j=0;j<NH;j++){net.o[j]=(rand()%2000-1000)/4000.;for(int i=0;i<NF;i++)net.w[i][j]=(rand()%2000-1000)/6000.;}
  pthread_t t[2];for(long i=0;i<2;i++)pthread_create(t+i,0,work,(void*)(i+1+(c>2)*7));
  int N=10;for(int k=1;k<=N;k++){struct timespec q={sec/N,0};nanosleep(&q,0);LR=.02f*powf(.03f,(float)k/N);Net sn=net;St s;memset(&s,0,sizeof s);s.c[0][0]=s.c[1][0]=4;printf("%d%% 판 %ld 선 승률 %.3f 욕심쟁이 상대 %.1f%% 지난 판 상대 %.1f%%\n",k*100/N,games,V(&sn,&s,&Z,0),match(&sn,0,6000),match(&sn,&old,3000));fflush(stdout);old=sn;save("engine/net.bin");}
  stop=1;}
