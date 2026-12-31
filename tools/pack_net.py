# 학습한 값을 16비트 정수로 줄인다
import numpy as np,sys
NF,NH=262,64;a=np.fromfile('engine/net.bin',np.float32);w,b,o,c=a[:NF*NH],a[NF*NH:NF*NH+NH],a[NF*NH+NH:NF*NH+2*NH],a[-1]
out=[];k=[]
for x in(w,b,o):s=np.abs(x).max()/32000;out.append(np.round(x/s).astype(np.int16));k.append(s)
open('engine/net.i16','wb').write(b''.join(x.tobytes() for x in out)+np.array(k+[c],np.float32).tobytes());print(len(a)*2)
