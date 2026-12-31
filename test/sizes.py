# 화면 크기마다 판이 잘리거나 단추가 겹치지 않는지 잰다
from lib import *
import lib; lib.LOW=True
LANG=sys.argv[1] if len(sys.argv)>1 else 'ko'
SZ = [(320,568),(360,640),(375,667),(390,664),(390,844),(412,915),(430,932),(600,960),(717,512),(768,1024),(820,1180),(1024,768),(568,320),(667,375),(844,390),(932,430),(1180,820),(1280,720),(1366,768),(1920,1080)]
J = """()=>{const W=innerWidth,H=innerHeight,bad=[],r=i=>{const e=document.getElementById(i);if(!e||e.hidden||!e.offsetWidth)return null;const b=e.getBoundingClientRect();return[b.left,b.top,b.right,b.bottom]};const S=T.X.S,home=!document.getElementById('home').hidden,hit=(a,b)=>a&&b&&a[0]<b[2]-1&&b[0]<a[2]-1&&a[1]<b[3]-1&&b[1]<a[3]-1;
 const ids=home?['menu','toy']:['bar','odds','who','throw','coach','rev'];for(const i of ids){const b=r(i);if(b&&(b[0]<-1||b[1]<-1||b[2]>W+1||b[3]>H+1))bad.push(i+' 넘침 '+b.map(Math.round))}
 if(home){const h=document.querySelector('#home header').getBoundingClientRect();if(hit([h.left,h.top,h.right,h.bottom],r('menu')))bad.push('제목과 메뉴');const c=S.crowd[2],t=S.px(c.position.x,1.9,c.position.z);const m=r('menu');if(t[1]<0)bad.push('동물 잘림');if(hit(r('toy'),m))bad.push('멍석과 메뉴')}
 else{const q=[S.px(-5,.26,-5),S.px(5,.26,-5),S.px(-5,.26,5),S.px(5,.26,5)],bd=[Math.min(q[0][0],q[2][0]),q[0][1],Math.max(q[1][0],q[3][0]),q[2][1]];if(bd[0]<0||bd[1]<0||bd[2]>W||bd[3]>H)bad.push('말판 잘림');for(const i of['who','throw','coach','rev','odds'])if(hit(bd,r(i)))bad.push('말판과 '+i);const hm=S.px(0,0,6.6);if(hm[1]>H)bad.push('대기 말 잘림');for(const[a,b]of[['who','throw'],['bar','odds'],['who','bar'],['coach','throw'],['who','rev'],['bar','coach']])if(hit(r(a),r(b)))bad.push(a+'와 '+b);bad.unit=S.unit();if(S.unit()<25)bad.push('밭 간격 '+S.unit().toFixed(0));const c=document.getElementById('coach');if(!c.hidden&&c.scrollHeight>c.offsetHeight+4&&H>400)bad.push('설명 넘침 '+(c.scrollHeight-c.offsetHeight))}
 for(const e of document.querySelectorAll('#home b,#home span,.pl b,#throw b'))if(e.offsetWidth&&e.scrollWidth>e.offsetWidth+2&&getComputedStyle(e).textOverflow!='ellipsis')bad.push('글 잘림 '+e.textContent);return bad}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS); n = 0; pathlib.Path('/tmp/sz').mkdir(exist_ok=True); g = page(b, 390, 844, cfg={'speed':2.4,'op':[0],'lang':LANG})
    def look(name):
        global n
        for w, h in SZ:
            g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(130); x = g.evaluate(J); n += len(x)
            if x: print(name, w, h, x)
            if (w, h) in ((390,664),(844,390),(820,1180),(320,568),(1366,768)): g.screenshot(path=f'/tmp/sz/{LANG}_{name}_{w}.png')
    look('home')
    for k, sides in (('two',[4,0]),('four',[4,0,1,3])):
        g.evaluate("(a)=>T.local('solo',T.R.fresh(a.map((x,i)=>({a:x,m:[{i:i?null:'me',n:i?T.B.CH[x].k:'나',b:x}]})),{},0))", sides); g.wait_for_selector('#throw'); look(k)
    g.evaluate("T.go('home')"); g.click('#mLearn'); g.click('[data-l="9"]'); g.wait_for_timeout(500); look('lesson')
    g.evaluate("T.go('home')"); g.set_viewport_size({'width':390,'height':844}); g.click('#mLearn'); g.click('[data-l="0"]'); g.wait_for_selector('#throw'); look('lthrow')
    print('문제', n, g.errs); b.close()
