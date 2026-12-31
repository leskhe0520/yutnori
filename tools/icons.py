# 아이콘과 공유 그림을 화면에서 그대로 찍는다
import sys; sys.path.insert(0,'test')
from lib import *
from PIL import Image
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS); g = page(b, 1200, 630); g.wait_for_timeout(1200); g.evaluate("document.getElementById('menu').style.visibility='hidden';document.getElementById('hsub').textContent='진짜로 구르는 윷가락, 다섯 동물의 말판'"); 
    g.add_style_tag(content="#home header{top:205px!important;left:64px!important;--h1:112px!important}#hsub{font-size:25px;margin-top:10px}"); g.wait_for_timeout(300); g.screenshot(path='docs/og.png'); g.close()
    g = page(b, 512, 512)
    g.evaluate("""()=>{const S=T.X.S;document.getElementById('home').style.display='none';S.lobby(false);
      document.getElementById('vig').style.background='radial-gradient(ellipse 80% 80% at 50% 50%,transparent 60%,rgba(8,3,2,.5))';S.layout({w:512,h:512,mat:[0,0,1.2],board:false,box:[-3,-3,3,3],pts:[[-2.35,0,1.6],[2.35,0,1.6],[0,3.5,-2]],D:34,cy:1,rect:[26,40,460,440],tilt:30});S.lobby(true);S.roomG.children.slice(-2).forEach(x=>x.visible=false);S.crowd.forEach((m,i)=>{const on=i==0||i==4;m.visible=on;m.userData.b.visible=on;if(on){m.position.set(i?1.3:-1.3,0,-1.2);m.userData.b.position.set(m.position.x,0,-1.1);m.scale.setScalar(2.6);m.rotation.y=i?-.14:.14}});
      S.sticks.forEach((s,i)=>{s.visible=i<2;const f=i==1,a=f?-.42:.42;s.position.set(0,f?.72:.36,.1);const h=a/2;f?s.quaternion.set(Math.cos(h),0,Math.sin(h),0):s.quaternion.set(0,Math.sin(h),0,Math.cos(h));s.scale.set(1.35,1.15,1.15);if(f)s.position.y=.62;if(!i)s.material[1].map=S.sticks[1].material[1].map});S.touch()}"""); g.wait_for_timeout(700); g.screenshot(path='docs/icon-512.png')
    Image.open('docs/icon-512.png').convert('RGB').resize((192,192), Image.LANCZOS).save('docs/icon-192.png'); b.close()
