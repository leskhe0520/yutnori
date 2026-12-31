#!/usr/bin/env python3
"""tools/lang/{text,fortune}.txt -> web/lang/{en,ja,zh}.js
text.txt 한 줄: 한국어¦영어¦일본어¦중국어. 빠진 글, 남는 글, 자리나 굵은 글씨가 어긋난 글이 있으면 멈춘다"""
import json,re,sys,pathlib
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from i18n_keys import keys
R=pathlib.Path(__file__).parent;W=R.parent/'web/lang';T={};bad=0
def no(*a):
    global bad;bad+=1;print('✗',*a)
for l in (R/'lang/text.txt').read_text().split('\n'):
    if l:
        k,*v=l.split('¦')
        if len(v)!=3:no('칸 수',l);continue
        if k in T and T[k]!=v:no('겹침',k)
        T[k]=v
src=(R.parent/'web/i18n.js').read_text()
for n in re.findall(r"'([^']+)'",re.search(r'const NAMES=\[(.*?)\]',src).group(1)):
    if 'm:'+n not in T:
        if n in T:T['m:'+n]=T[n]
        else:no('이름 없음',n)
K=[k for k in keys() if 'm:'+k not in T or k in T];S=set(K)
for k in K:
    if not re.match('[a-z]:',k) and k not in T:no('번역 없음',k)
for k in T:
    if not re.match('[a-z]:',k) and re.search('[가-힣]',k) and k not in S:no('쓰지 않는 글',k)
hole=lambda s:sorted(set(re.findall(r'\{(\d)',s)))
for k,v in T.items():
    for lang,s in zip('en ja zh'.split(),v):
        if hole(k)!=hole(s):no('자리 다름',lang,k,s)
        if re.search('[가-힣]',s) and k not in('새해','윷판'):no('한글 남음',lang,s)
        if s.count('<b>')!=s.count('</b>') or (('<b>' in k)!=('<b>' in s)):no('굵은 글씨',lang,k)
        if lang=='zh' and re.search('[ぁ-んァ-ヶ]',s):no('가나',s)
        if lang!='en' and re.search('[,!?;](?![0-9])',re.sub('<[^>]*>','',s)):no('반각 부호',lang,s)
        if lang=='en' and re.search("['\"]",s) and '"' in s:no('곧은 따옴표',s)
F={'en':{},'ja':{},'zh':{}}
for l in (R/'lang/fortune.txt').read_text().strip().split('\n'):
    k,*v=l.split('¦');assert len(v)==6,l
    for i,g in enumerate(F):F[g][k]=v[i*2:i*2+2]
W.mkdir(exist_ok=True)
for j,g in enumerate(F):
    if len(F[g])!=64:no('윷점',g,len(F[g]))
    d={k:v[j].replace("'","’") if g=='en' else v[j] for k,v in T.items()};d['_f']={k:[x.replace("'","’") for x in v] for k,v in F[g].items()} if g=='en' else F[g]
    (W/f'{g}.js').write_text('export default '+json.dumps(d,ensure_ascii=False,indent=0)+';\n')
print('글',len(T),'문제',bad);sys.exit(1 if bad else 0)
