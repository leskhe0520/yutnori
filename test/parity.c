#define main train_main
#include "../engine/train.c"
#undef main
int main(){FILE*i=fopen("engine/net.bin","rb");fread(&net,sizeof net,1,i);unsigned long long g=99;for(int k=0;k<3000;k++){St s;start(&s,&g);for(int j=0;j<2;j++)for(int q=0;q<3;q++)s.pv[j][q]=0;if(rd(&g)<.5){s.pv[0][0]=rd(&g)<.5?22:27;}Pd p=Z;p.p[(int)(rd(&g)*6)]++;p.p[(int)(rd(&g)*6)]++;int a=0;Mv m;float v=best(&net,&s,&p,a,&m);if(m.r<0)continue;
  for(int j=0;j<2;j++)for(int n=0;n<31;n++)printf("%d ",s.c[j][n]);printf("%d ",s.pv[0][0]);for(int r=0;r<6;r++)printf("%d ",p.p[r]);printf("%d %d %.5f %.5f ",m.r,m.n,v,V(&net,&s,&p,a));mv(&s,a,m.n,m.r);for(int j=0;j<2;j++)for(int n=0;n<31;n++)printf("%d ",s.c[j][n]);puts("");}}
