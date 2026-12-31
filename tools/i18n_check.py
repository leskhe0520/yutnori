# tr( ) 로 감싸지 않은 한국어를 찾고, 쓰인 열쇠를 모아 번역이 빠졌는지 본다
import re,glob,pathlib
W=pathlib.Path(__file__).parent.parent/'web';bad=0
for f in sorted(W.glob('*.js')):
    if f.name in('i18n.js',):continue
    for i,l in enumerate(f.read_text().split('\n'),1):
        t=l.strip()
        if t.startswith('//') or re.match(r"export const (LES|BADGE|SAY|CUP|FEST|RN|BAT|AN|GROUND|STICK|BOARD)\b|const D=|const RD=|\{k:'|\d{3}\||\['",t):continue
        t=re.sub(r'(^|\s)// .*$','',t);t=re.sub(r"tr\('[^']*'",'',t);t=re.sub(r"tr\([^;]*?\?'[^']*':'[^']*'",'',t);t=re.sub(r"tr\(\[[^\]]*\]",'',t)
        for m in re.finditer(r'.{0,40}[가-힣].{0,40}',t):print(f.name,i,m.group(0));bad+=1
print('감싸지 않은 곳',bad)
