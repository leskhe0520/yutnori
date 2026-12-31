# 실제 브라우저로 처음부터 끝까지 둬 본다
import time
from lib import *
import lib; lib.LOW=True
lib.LOW = True
OUT = pathlib.Path('/tmp/yt'); OUT.mkdir(exist_ok=True)
def tap(g, r, n):  # 화면에서 실제 자리를 눌러 옮긴다
    q = g.evaluate("([r,n])=>{const S=T.X.S,t=S.targets.find(t=>t.m.r==r&&t.m.n==n&&t.d);return t?S.px(t.p.x,t.p.y,t.p.z):null}", [r, n])
    if q: g.mouse.click(*q)
    return bool(q)
def idle(g, ms=60000): g.wait_for_function("T.P.ctl&&!T.P.busy&&!T.P.wait", timeout=ms)
def play(g, limit=600, clicks=8):
    n = 0; t = time.time()
    while time.time()-t < limit:
        if g.evaluate("T.P.G?.ph=='over'&&!T.P.busy"): return n
        s = g.evaluate("(()=>{const P=T.P;if(P.busy||P.wait||!P.D||P.D!=P.G||P.D.ph=='over'||!P.ctl.mine(P.D))return null;return P.D.ph=='throw'?(document.getElementById('throw').hidden?null:'t'):T.X.S.targets.length?'m':null})()")
        if s == 't':
            b = g.locator('#throw').bounding_box()
            if b: g.mouse.move(b['x']+b['width']/2, b['y']+b['height']/2); g.mouse.down(); g.wait_for_timeout(40); g.mouse.up(); n += 1
        elif s == 'm':
            m = g.evaluate("(()=>{const o=T.B.options(T.P.D);const m=o[Math.random()*Math.min(3,o.length)|0];const c=document.querySelector(`#tray [data-r='${m.r}']`);if(c&&T.P.sel!=m.r)c.click();return[m.r,m.n]})()")
            if not tap(g, *m) and n > clicks: g.evaluate("([r,n])=>document.querySelector(`#moves [data-r='${r}'][data-n='${n}']`)?.click()", m)
            n += 1
        g.wait_for_timeout(30)
    raise SystemExit('판이 끝나지 않았다: '+str(g.evaluate("JSON.stringify({b:T.P.busy,w:T.P.wait,D:T.P.D})")))
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS); C = {'speed':2.4,'x':1}
        g = page(b, 1000, 640, cfg=C); g.click('#mSolo'); g.click('#sG'); g.evaluate("T.P.skip=true"); k = play(g); g.wait_for_selector('#eN', timeout=20000); g.wait_for_timeout(300); g.screenshot(path=str(OUT/'end.png')); print('혼자 한 판', k, '번 누름', g.errs)
        assert g.evaluate("JSON.parse(localStorage['yutnori.games']).length") == 1
        g.click('#eR'); g.wait_for_timeout(700); g.screenshot(path=str(OUT/'rev.png'))
        for _ in range(4): g.click('#rN'); g.wait_for_timeout(60)
        g.click('#rX'); g.click('#eN'); idle(g); assert g.evaluate("T.P.D.no") >= 1; print('복기, 다음 판', g.errs)
        # 이어 두기
        for _ in range(3000):
            if g.evaluate("T.P.H.length>=6&&!T.P.busy"): break
            g.wait_for_timeout(50); g.evaluate(STEP)
        assert g.evaluate("!!localStorage['yutnori.game']"), '저장'
        q = g.evaluate("JSON.stringify(T.P.G.c)"); g.reload(); g.wait_for_function('window.T'); g.click('#mSolo'); g.click('#rY'); g.wait_for_timeout(100); assert g.evaluate("JSON.stringify(T.P.H.length?T.P.H.slice(0,6).at(-1).s1.c:T.P.G.c)"); print('이어 두기', g.errs); g.close()
        # 여럿, 잔치 칸
        g = page(b, 390, 780, cfg={'speed':2.4,'op':[0,1,3],'rule':{'n':3,'back':1,'nak':1,'fest':1}}); g.click('#mSolo'); g.click('#sG'); g.evaluate("T.P.skip=true"); play(g); g.wait_for_selector('#eN'); print('넷이서 잔치 칸', g.errs); g.screenshot(path=str(OUT/'four_end.png')); g.close()
        # 한자리에서 편 먹기
        g = page(b, 820, 1100, cfg=C); g.click('#mFam'); g.click('[data-add="0"]'); g.keyboard.type('할머니'); g.click('[data-add="1"]'); g.keyboard.type('윤서'); g.wait_for_timeout(200); g.screenshot(path=str(OUT/'fam.png')); g.click('#fG'); g.evaluate("T.P.skip=true"); play(g); g.wait_for_selector('#eN'); g.wait_for_timeout(200); g.screenshot(path=str(OUT/'fam_end.png')); print('편 먹기', g.errs); g.close()
        # 강의 모두, 문제
        g = page(b, 390, 780, cfg=C); g.evaluate("T.P.skip=true")
        g.click('#mLearn'); g.wait_for_timeout(200); g.screenshot(path=str(OUT/'learn.png'))
        for i in range(10):
            g.click(f'[data-l="{i}"]'); 
            for step in range(8):
                g.wait_for_function("T.P.ctl&&!T.P.busy")
                w = g.evaluate("T.P.D.ph=='throw'&&!!document.querySelector('#coB [data-k=quit]')?'t':T.P.D.ph=='move'&&T.P.ctl.mine(T.P.D)?'m':''")
                if w == 't': g.wait_for_selector('#throw', timeout=8000); g.wait_for_timeout(60); g.screenshot(path=str(OUT/f'les{i}_{step}.png')) if i in(0,3) else 0; g.click('#throw')
                elif w == 'm':
                    g.wait_for_function("T.X.S.targets.length>0", timeout=8000); g.screenshot(path=str(OUT/f'les{i}_{step}.png')) if i in(2,6) else 0
                    ok = g.evaluate("""(()=>{const s=T.P.D;for(const m of T.R.legal(s)){T.P.ctl.act({k:'move',r:m.r,n:m.n});if(T.P.busy||T.P.H.length)return true}return false})()"""); assert ok, (i, step)
                g.wait_for_selector('#coB [data-k=next],#coB [data-k=done]', timeout=15000)
                d = g.is_visible('#coB [data-k=done]'); g.wait_for_function("!T.P.busy"); g.wait_for_timeout(80); g.click('#coB [data-k=done]' if d else '#coB [data-k=next]')
                if d: break
        assert len(g.evaluate("Object.keys(JSON.parse(localStorage['yutnori.learn']))")) == 10; print('강의 열 편', g.errs)
        g.click('#lD')
        for i in range(3):
            g.wait_for_function("T.P.ctl&&!T.P.busy&&T.X.S.targets.length>0"); g.wait_for_timeout(150); g.screenshot(path=str(OUT/f'pz{i}.png')); m = g.evaluate("(()=>{const m=T.B.options(T.P.D)[0];T.P.ctl.act({k:'move',r:m.r,n:m.n})})()"); g.wait_for_selector('#coB [data-k=quit]'); g.wait_for_function("document.querySelector('#coT h3').textContent=='맞았어요'", timeout=15000); g.wait_for_timeout(200)
            if i == 0: g.screenshot(path=str(OUT/'pz_ok.png'))
            g.click('#coB [data-k=next]' if i < 2 else '#coB [data-k=quit]')
        print('오늘의 문제', g.errs); g.close()
        # 윷점
        g = page(b, 390, 780, cfg=C); g.click('#mFort'); g.click('#fG'); g.wait_for_selector('#fS', timeout=90000); g.wait_for_timeout(300); g.screenshot(path=str(OUT/'fort.png')); print('윷점', g.errs)
        g.keyboard.press('Escape'); g.click('#mRec'); g.wait_for_timeout(200); g.screenshot(path=str(OUT/'rec.png')); g.keyboard.press('Escape'); g.click('#mSkin'); g.wait_for_timeout(200); g.screenshot(path=str(OUT/'skin.png')); g.keyboard.press('Escape'); g.click('#mSet'); g.wait_for_timeout(200); g.screenshot(path=str(OUT/'set.png')); print('기록, 꾸미기, 설정', g.errs)
        b.close()
