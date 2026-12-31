# 세 대가 한 방에 모여 둔다. node test/fake_broker.cjs 가 떠 있어야 한다
import http.server, threading, functools
from lib import *
import lib; lib.LOW=True
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Q, directory=str(ROOT/'docs'))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8123), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
I = "window.__low=1;window.__brokers=['ws://127.0.0.1:9001'];window.__relays=[];window.__ice=[];setInterval(()=>{if(window.T&&T.P)T.P.skip=true},50);"
U = 'http://127.0.0.1:8123/#t-abc123'
def drive(G, cond, n=2500):
    for _ in range(n):
        if cond(): return True
        for g in G: g.evaluate(STEP)
        G[0].wait_for_timeout(60)
    raise SystemExit('멈춤 '+str([g.evaluate("JSON.stringify({q:T.P.G?.q,b:T.P.busy,w:T.P.wait,ph:T.P.D?.ph,k:T.P.ctl?.kind,st:T.O.N?.st?.g?.q,host:T.O.N?.st?.host,ps:T.O.N?.net.peers().size})") for g in G]))
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS); C = lambda n, a: {'speed':2.4,'nick':n,'a':a}
    A = page(b, 1000, 640, U, C('가람', 4), I); A.wait_for_selector('[data-k=go]', timeout=30000)
    B = page(b, 390, 780, U, C('나래', 4), I); D = page(b, 820, 1100, U, C('다솜', 0), I)
    for g in (A, B, D): g.wait_for_function("T.O.N?.st?.seats.length==3", timeout=30000)
    assert A.evaluate("new Set(T.O.N.st.seats.map(s=>s.a)).size") == 3; B.wait_for_timeout(500); B.screenshot(path='/tmp/yt/lobby.png'); A.screenshot(path='/tmp/yt/lobbyA.png')
    print('모임, 바로 이어진 수', [g.evaluate("T.O.N.net.info().direct") for g in (A,B,D)])
    B.click('[data-k=go]')
    for g in (A, B, D): g.wait_for_function("T.P.ctl?.kind=='net'", timeout=15000)
    drive([A,B,D], lambda: A.evaluate("T.P.G.q") > 16)
    for g in (A,B,D): g.wait_for_function("!T.P.busy&&T.P.G.q==T.O.N.st.g.q")
    A.wait_for_timeout(900)
    qs = [g.evaluate("JSON.stringify([T.P.G.c,T.P.G.q])") for g in (A,B,D)]; print('같은 판', len(set(qs)), qs[0][-6:])
    D.wait_for_timeout(300); D.screenshot(path='/tmp/yt/net.png')
    # 말 걸기
    B.click('#gTalk'); B.click('[data-i="0"]'); A.wait_for_selector('.bub', timeout=8000); print('한마디')
    # 방장이 나간다: 다음 사람이 이어받고, 빈자리는 컴퓨터가 둔다
    q = B.evaluate("T.P.G.q"); A.close(); drive([B,D], lambda: B.evaluate("T.P.G.q") > q+14 and D.evaluate("T.P.G.q") > q+10); print('방장이 나가도 이어짐', B.evaluate("T.O.N.st.host")==B.evaluate("T.O.N.P.id") or D.evaluate("T.O.N.st.host")==D.evaluate("T.O.N.P.id"))
    # 새로 고침해도 제자리로
    q = B.evaluate("T.P.G.q"); B.reload(); B.wait_for_function("window.T&&T.P.ctl?.kind=='net'", timeout=30000); print('새로 고친 뒤 자리', B.evaluate("T.P.ctl.me"))
    drive([B,D], lambda: B.evaluate("T.P.D?.ph=='over'") and D.evaluate("T.P.D?.ph=='over'")); B.wait_for_selector('#eN', timeout=20000); print('끝', B.evaluate("T.P.G.win")==D.evaluate("T.P.G.win"))
    B.click('#eN'); B.wait_for_selector('[data-k=go]', timeout=15000); D.wait_for_timeout(1500); D.wait_for_selector('[data-k=go]', timeout=15000); print('다시 모임', [g.errs for g in (B,D)])
    # 두 편으로
    B.click('label:has-text("두 편으로")'); B.wait_for_selector('[data-k=side]'); B.click('[data-k=go]'); 
    for g in (B, D): g.wait_for_function("T.P.ctl?.kind=='net'&&T.P.G.sides.length==2", timeout=15000)
    drive([B,D], lambda: B.evaluate("T.P.G.q") > 10); print('편 먹고 두기', [g.errs for g in (B,D)]); b.close()
