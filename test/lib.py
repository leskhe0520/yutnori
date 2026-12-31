import sys, json, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).parent.parent
ARGS = ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']
# 실제와 같은 웹 주소로 연다 (파일을 바로 열면 브라우저가 저장소를 비우기도 한다)
import http.server, threading, functools
class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
_srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(_Q, directory=str(ROOT/'docs'))); threading.Thread(target=_srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{_srv.server_port}/'
LOW = False
def page(b, w=1280, h=800, url=URL, cfg=None, init='', touch=False, ctx=None):
    c = ctx or b.new_context(viewport={'width':w,'height':h}, locale='ko-KR', has_touch=touch, reduced_motion='no-preference'); g = c.new_page(); g.errs = []
    g.on('pageerror', lambda e: g.errs.append(str(e))); g.on('console', lambda m: m.type=='error' and 'net::' not in m.text and 'WebSocket' not in m.text and g.errs.append(m.text))
    g.add_init_script(('window.__low=1;' if LOW else '')+'window.__hq=1;window.__t=t=>window.T=t;window.__brokers=window.__brokers||[];window.__relays=window.__relays||[];' + init + (f"if(!localStorage.getItem('yutnori.cfg'))localStorage.setItem('yutnori.met','1'),localStorage.setItem('yutnori.cfg',{json.dumps(json.dumps(cfg))});" if cfg else ''))
    g.goto(url); g.wait_for_function('window.T', timeout=60000); return g
STEP = "(()=>{const P=T.P,s=P.D;if(!P.ctl||P.busy||P.wait||!s||s!=P.G||s.ph=='over'||!P.ctl.mine(s))return 0;if(s.ph=='throw')P.ctl.act({k:'throw',pw:.3});else if(s.ph=='move'){const m=T.B.options(s)[0];P.ctl.act({k:'move',r:m.r,n:m.n})}return 1})()"
