# 기기 언어마다 알맞은 말로 열리는지, 모든 화면에 옮기지 않은 글이나 넘치는 글이 없는지 본다
from lib import *
import re
import lib; lib.LOW=True
only=sys.argv[1:] ; bad=0; O=pathlib.Path('/tmp/i18n'); O.mkdir(exist_ok=True)
VIS="""()=>{const o=[],d=document.getElementById('dlg'),w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const e=n.parentElement,t=n.textContent.trim();if(!t||e.closest('script,style,#sealT,#lic,#load,pre')||!e.getClientRects().length)continue;o.push(t)}document.querySelectorAll('[aria-label],[placeholder],[alt]').forEach(e=>{if(e.getClientRects().length)for(const a of['aria-label','placeholder','alt'])e.getAttribute(a)&&o.push(e.getAttribute(a))});return o}"""
CUT="""()=>{const o=[];for(const e of document.querySelectorAll('#menu b,#menu span,#menu u,#hsub,.pl b,.pl em,#throw b,#throw span,.chip,.seg label,.op>span,.bt,.ent span,.big3 b,.cp b,.cp small,.cp i,.prz i,h2,#odds span,.an label,.sk label')){if(!e.offsetWidth)continue;const r=e.getBoundingClientRect();if(e.scrollWidth>e.clientWidth+2&&e.clientWidth)o.push('넘침 '+e.textContent.slice(0,40)+' '+e.scrollWidth+'/'+e.clientWidth);if(r.right>innerWidth+1||r.left<-1)o.push('화면 밖 '+e.textContent.slice(0,40))}
 for(const s of document.querySelectorAll('.seg')){const h=[...s.children].map(x=>x.offsetHeight);if(Math.max(...h)>62)o.push('여러 줄 '+s.textContent)}return o}"""
def look(g,l,name,shot=True):
    global bad
    g.wait_for_timeout(120)
    if l!='ko':
        for t in g.evaluate(VIS):
            if re.search('[가-힣]',t) and t!='한국어':bad+=1;print('한글',l,name,t[:60])
    for t in g.evaluate(VIS):
        if re.search(r'\$\{|undefined|NaN|\{\d|\[object',t):bad+=1;print('깨짐',l,name,t[:80])
    for t in g.evaluate(CUT):bad+=1;print('모양',l,name,t)
    if shot:g.screenshot(path=str(O/f'{l}_{name}.png'))
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for loc,l in (('ko-KR','ko'),('en-US','en'),('ja-JP','ja'),('zh-CN','zh'),('zh-TW','zh'),('fr-FR','en')):
        if only and loc not in only:continue
        c=b.new_context(viewport={'width':390,'height':844},locale=loc);g=page(b,ctx=c);J=g.evaluate
        got=J("document.documentElement.lang")[:2]
        if got!=l:bad+=1;print('언어',loc,got)
        if loc in('fr-FR','zh-TW'):print(loc,'→',got);c.close();continue
        J("localStorage.setItem('yutnori.met','0')");look(g,l,'home')
        def dl(sel,name,full=True):
            g.click(sel);g.wait_for_selector('#dlg[open]');look(g,l,name)
            h=J("()=>[document.getElementById('dl').scrollHeight,document.getElementById('dl').clientHeight]")
            if full and h[0]>h[1]+20:J("()=>{const d=document.getElementById('dl');d.querySelectorAll('details').forEach(x=>x.open=true);d.scrollTop=9e9}");look(g,l,name+'2')
        def shut():J("()=>{const d=document.getElementById('dlg');if(d.open)d.close()}");g.wait_for_timeout(80)
        dl('#mSet','set')
        if J("document.querySelector('[name=lang]:checked').value")!=l:bad+=1;print('고른 언어')
        shut();dl('#mSolo','first');shut();J("localStorage.setItem('yutnori.met','1')");dl('#mSolo','solo');shut();dl('#mCup','cup');g.click('.cp');look(g,l,'bracket');shut();dl('#mFam','fam');shut();dl('#mNet','net');shut();J("T.go('home')");dl('#mLearn','learn');shut();dl('#mRec','rec');shut();dl('#mSkin','skin');shut();dl('#mFort','fort');shut()
        if J('0'):pass
        ls=J("T.LES.map(x=>x[1].length)")
        for i,n in enumerate(ls):
            for j in range(n):
                J("([i,j])=>T.lesson(i,j)",[i,j]);g.wait_for_timeout(60);look(g,l,f'les{i}_{j}',j==0)
        n=J("T.PZ().length")
        for i in range(0,n,15):J("i=>T.puzzle([i],0)",i);look(g,l,f'pz{i}',i<8);J("()=>{const z=T.PZ()[%d];T.P.ctl.act({k:'move',r:z.a[0],n:z.a[1]})}"%i);g.wait_for_function("document.querySelectorAll('#coT .br').length",timeout=30000);look(g,l,f'pza{i}',i<8)
        J("T.go('home')");J("(a)=>T.local('solo',T.R.fresh(a.map((x,i)=>({a:x,m:[{i:i?null:'me',n:i?T.B.CH[x].k:'나',b:x}]})),{n:2,fest:1},0))",[4,0]);g.wait_for_selector('#throw');J("T.X.S.speed=6;T.cfg.speed=6");g.wait_for_timeout(1500);look(g,l,'game')
        try:g.click('#gHint',timeout=1500);look(g,l,'hint');shut()
        except Exception:pass
        g.click('#gMenu');look(g,l,'gmenu');shut()
        seen=0
        for k in range(1500):
            if J("T.P.D&&T.P.D.ph=='over'&&document.getElementById('dlg').open"):break
            if k%40==5:look(g,l,'play'+str(k),k in(45,125))
            J(STEP);g.wait_for_timeout(90)
        g.wait_for_timeout(900);look(g,l,'end')
        r=g.query_selector('#dlg .bt:has-text("'+{'ko':'복기','en':'Review','ja':'振り返る','zh':'复盘'}[l]+'")')
        if r:r.click();g.wait_for_timeout(1500);look(g,l,'review')
        else:bad+=1;print('복기 단추 없음',l)
        # 복기 도중에 언어를 바꿔 본다
        for k in ('en','ko',l):
            J("k=>T.relang(k)",k);g.wait_for_timeout(300);assert J("document.documentElement.lang")[:2]==k
        shut();look(g,l,'back');J("T.go('home')");look(g,l,'home2');dl('#mRec','rec3')
        m=J("[...T.miss]")
        if m:bad+=1;print('번역 없음',l,m)
        if g.errs:bad+=1;print('오류',l,g.errs[:5])
        J("localStorage.setItem('yutnori.cfg',JSON.stringify({...JSON.parse(localStorage.getItem('yutnori.cfg')),lang:'ja'}))");g.reload();g.wait_for_function('window.T');
        if J("document.documentElement.lang")!='ja':bad+=1;print('고른 언어가 남지 않음')
        print(loc,'끝',bad,flush=True);c.close()
    b.close();print('문제',bad)
