#!/usr/bin/env python3
"""web/ + engine/ -> docs/index.html (글꼴, 엔진, 그림까지 한 파일에 담는다)"""
import base64, html, io, json, pathlib, re, subprocess
from fontTools import subset
from fontTools.ttLib import TTFont
R = pathlib.Path(__file__).parent; rd = lambda p: (R/p).read_text()
subprocess.run(['python3','tools/lang_build.py'], cwd=R, check=True)
js = subprocess.run(['npx','esbuild','web/app.js','--bundle','--minify','--target=es2022','--loader:.wasm=binary','--loader:.i16=binary','--legal-comments=none'], cwd=R, capture_output=True, text=True)
if js.returncode: raise SystemExit(js.stderr)
js = js.stdout.replace('</script', '<\\/script')
src = ''.join(rd(p.relative_to(R)) for p in (R/'web').glob('*') if p.suffix in ('.js','.html','.css','.json'))
chars = {c for c in src if ord(c) > 31} | {chr(i) for i in range(32,127)}
def font(paths, text):
    out = []
    for p in paths:
        f = TTFont(p); have = set(f.getBestCmap()); t = [ord(c) for c in text if ord(c) in have]
        if not t: continue
        o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern','palt'] if 0 else ['kern']; o.hinting = False; o.drop_tables += ['GSUB']; o.name_IDs = [0,13,14]
        s = subset.Subsetter(o); s.populate(unicodes=t); s.subset(f); b = io.BytesIO(); f.flavor = 'woff2'; f.save(b); out.append((b.getvalue(), t)); text = {c for c in text if ord(c) not in have}
    return out
css = ''
def face(name, w, fs):
    global css
    for b, t in fs: css += f"@font-face{{font-family:{name};font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{base64.b64encode(b).decode()}) format('woff2');unicode-range:{','.join('U+%X'%u for u in sorted(t))}}}"
nm = R/'node_modules'
T = {k: json.loads(rd(f'web/lang/{k}.js').removeprefix('export default ').rstrip().rstrip(';')) for k in ('en','ja','zh')}
latin = {c for v in T['en'].values() if isinstance(v, str) for c in v} | {c for a in T['en']['_f'].values() for x in a for c in x}
latin = {c for c in latin if ord(c) < 0x3000} | {chr(i) for i in range(32,127)}
# 제목 글꼴에 담을 한자: 짧은 글과 윷점 괘 이름만. 설명글은 기기에 든 글꼴로 적는다
big = lambda d: {c for v in d.values() if isinstance(v, str) and len(v) < 25 for c in v} | {c for a in d['_f'].values() for c in a[0]} | set('0123456789×/, ')
files = lambda p, g: sorted((str(x) for x in (nm/'@fontsource'/p/'files').glob(g)), key=lambda x: ('latin' not in x, x))
face("'Song Myung'", 400, font(files('song-myung','*.woff2'), set(chars)))
face("'Yut Latin'", 400, font([str(nm/'@fontsource/vollkorn/files/vollkorn-latin-700-normal.woff2'), str(nm/'@fontsource/vollkorn/files/vollkorn-latin-ext-700-normal.woff2')], set(latin)))
face("'Yut JA'", 400, font(files('kaisei-tokumin','*-800-normal*.woff2'), big(T['ja'])))
face("'Yut ZH'", 400, font(files('noto-serif-sc','*-900-normal*.woff2'), big(T['zh'])))
for w, n in ((500,'Medium'),(600,'SemiBold'),(700,'Bold'),(800,'ExtraBold')): face('YutSans', w, font([str(nm/f'pretendard/dist/web/static/woff2/Pretendard-{n}.woff2')], {c for c in chars|latin if not 0x3040 <= ord(c) < 0xa000}))
page = rd('web/page.html').replace('/*CSS*/', css + rd('web/style.css')).replace('<!--HEAD-->', f'<script type="text/plain" id="lic">{html.escape(rd("vendor/LICENSES.txt"))}</script>').replace('/*APP*/', js)
D = R/'docs'; D.mkdir(exist_ok=True)
(D/'index.html').write_text(page)
(D/'.nojekyll').touch()
for f in ('sw.js','manifest.json'): (D/f).write_text(rd('web/'+f))
# 설치한 앱의 이름과 설명도 언어마다
DESC = {'en':'Real rolling yut sticks and five animals racing around the board. The classic Korean family game.','ja':'本当に転がるユッと、盤を駆ける5匹の動物。韓国の伝統的なすごろく遊び。','zh':'真实滚动的木柶，五种动物在棋盘上赛跑。韩国传统民俗游戏。'}
for k, d in DESC.items():
    m = json.loads(rd('web/manifest.json')); m.update(name=T[k]['윷놀이'], short_name=T[k]['윷놀이'], description=d, lang={'zh':'zh-Hans'}.get(k,k)); (D/f'manifest-{k}.json').write_text(json.dumps(m, ensure_ascii=False))
print(len(css)//1024, 'KB 글꼴,', len(js)//1024, 'KB 코드,', len(page)//1024, 'KB')
