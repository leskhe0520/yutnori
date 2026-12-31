# 화면에 나올 수 있는 한국어 열쇠를 모두 모은다
import re,pathlib
W=pathlib.Path(__file__).parent.parent/'web'
def keys():
    K=[];add=lambda k:k not in K and K.append(k)
    for x in re.findall(r'data-ta?="([^"]*)"',(W/'page.html').read_text()):add(x)
    for f in('base','app','play','learn','meta','online','cup','fortune','brain','skins'):
        for l in (W/(f+'.js')).read_text().split('\n'):
            if l.strip().startswith('//') or re.match(r'(const D=`)?\d{3}\|',l) or l.startswith('const D='):continue
            for q in re.findall(r"'([^'\n]*[가-힣][^'\n]*)'",l):add(q)
    return K
if __name__=='__main__':
    for k in keys():print(k)
