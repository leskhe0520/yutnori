# 윷대회를 우승까지, 또 지는 길까지 가 본다
from lib import *
import lib; lib.LOW=True
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS); g = page(b, 1100, 760, cfg={'speed':2.4,'a':1})
    g.evaluate("localStorage.removeItem('yutnori.met')"); g.click('#mCup'); g.click('#fP'); g.wait_for_timeout(300); g.screenshot(path='/tmp/yt/cup0.png'); g.click('.cp[data-t="0"]'); g.wait_for_timeout(300); g.screenshot(path='/tmp/yt/cup1.png')
    W = "(()=>{const P=T.P,s=T.R.clone(P.G);s.c[%d]=Array(31).fill(0);s.c[%d][20]=1;s.c[%d][30]=s.rule.n-1;s.turn=%d;s.thr=1;s.pend=[0,0,0,0,0,0];s.ph='throw';P.G=P.D=s;P.ctl.run({k:'throw',a:1,b:2,pw:.3,r:2});P.ctl.run({k:'move',r:2,n:20})})()"
    def finish(w): 
        g.click('#cG'); g.wait_for_function("T.P.ctl&&!T.P.busy"); assert not g.is_visible('#gHint'); g.evaluate("T.P.skip=true"); g.evaluate("clearTimeout(T.P.bt)"); g.evaluate(W % (w,w,w,w)); g.wait_for_selector('#eN', timeout=30000); g.click('#eN'); g.wait_for_selector('.brk')
    g.click('#cG'); g.wait_for_function("T.P.ctl&&!T.P.busy"); g.reload(); g.wait_for_function('window.T'); g.click('#mCup'); assert '이어서' in g.inner_text('#cG') or '시작' in g.inner_text('#cG')
    for i in range(3): finish(0); g.screenshot(path=f'/tmp/yt/cupw{i}.png')
    assert g.evaluate("JSON.parse(localStorage['yutnori.cups'])[0]") == 1; assert '우승했어요' in g.inner_text('.prz'); print('우승', g.errs)
    g.click('#cN'); g.click('.cp[data-t="1"]'); finish(1); assert '여기까지' in g.inner_text('.prz'); g.set_viewport_size({'width':390,'height':844}); g.wait_for_timeout(200); g.screenshot(path='/tmp/yt/cupl.png'); print('탈락', g.errs)
    g.keyboard.press('Escape'); g.wait_for_timeout(900); g.screenshot(path='/tmp/yt/ph_home.png'); b.close()
