// 규칙. 밭 번호: 0 대기, 1~20 둘레(5 모, 10 뒷모, 15 찌모, 20 참먹이), 21 모도 22 모개 23 방 24 속윷 25 속모 26 뒷모도 27 뒷모개 28 사려 29 안찌, 30 났음
// 결과 번호: 0 빽도, 1 도 ~ 5 모
#include <string.h>
#define OUT 30
typedef struct{signed char c[2][31],pv[2][3];}St; // 편마다 밭에 선 말의 수, 방(23) 찌모(15) 참먹이(20)에 들어온 앞 밭
static const signed char NX[31]={1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,30,22,23,24,25,15,27,23,29,20,30};
static const signed char BK[31]={0,20,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,5,21,22,23,24,10,26,23,28,30};
static inline int slot(int n){return n==23?0:n==15?1:n==20?2:-1;}
// a편의 n밭에 선 무리를 r만큼 옮긴다. 잡으면 1
static inline int dest(const St*s,int a,int n,int r,int*pv){int p=n,prev=0;*pv=0;
  if(r==0){int q=slot(n);int t=q>=0&&s->pv[a][q]?s->pv[a][q]:BK[n];return t;}
  for(int i=0;i<r;i++){int x=!i&&p==5?21:!i&&p==10?26:!i&&p==23?28:p==23&&prev==27?28:NX[p];prev=p;p=x;if(p==OUT)break;}*pv=prev;return p;}
static inline int mv(St*s,int a,int n,int r){int pv,t=dest(s,a,n,r,&pv),k=n?s->c[a][n]:1;s->c[a][n]-=k;s->c[a][t]+=k;int q=slot(n);if(q>=0)s->pv[a][q]=0;
  q=slot(t);if(q>=0&&t!=OUT)s->pv[a][q]=pv;int b=1-a;if(t!=OUT&&s->c[b][t]){s->c[b][0]+=s->c[b][t];s->c[b][t]=0;if(q>=0)s->pv[b][q]=0;return 1;}return 0;}
