import numpy as np, parselmouth, re
def segs(a, sr, n):
    s=parselmouth.Sound(a.astype(np.float64),sr); p=s.to_pitch(time_step=0.01,pitch_floor=90,pitch_ceiling=500)
    f=p.selected_array['frequency']; idx=np.where(f>0)[0]
    if len(idx)<6*n: return None, None
    st=12*np.log2(np.maximum(f,1)/230.0)
    if n==1: return [st[idx]], st
    # chia theo khoảng lặng; không đủ thì chia đều theo thời gian
    gaps=np.where(np.diff(idx)>2)[0]
    if len(gaps)>=n-1:
        g=sorted(gaps, key=lambda k: -(idx[k+1]-idx[k]))[:n-1]; g=sorted(g)
        parts=np.split(idx,[k+1 for k in g])
    else:
        parts=np.array_split(idx,n)
    return [st[q] for q in parts], st
def tone_fit(y, t, prev=None):
    n=len(y)
    if n<3: return False
    q=max(2,n//4); a0=y[:q].mean(); a1=y[-q:].mean(); lo=y.min(); hi=y.max(); m=y.mean()
    if t=='1': return (hi-lo)<5 and a0-a1<3.5 and m>-2.5
    if t=='2': return a1-a0>1.2 and y.argmax()>n*0.5
    if t=='3': return (m<-1 or (lo<a0-1.5)) and not (a0-a1>4 and a1>-3)
    if t=='4': return a0-a1>2.5 and y.argmax()<n*0.5
    return True
def check(a, sr, syl):
    """số âm tiết sai thanh (âm tiết thanh nhẹ: so với âm trước). None = không đo được"""
    tones=[re.sub(r'[^0-9]','',s) or '5' for s in syl if s not in ',.!?']
    n=len(tones)
    if n>2: return 0
    parts,_=segs(a,sr,n)
    if parts is None: return 9
    bad=0
    for i,(y,t) in enumerate(zip(parts,tones)):
        if t=='5':
            if i==0: continue
            py=parts[i-1]; pt=tones[i-1]; mm=y.mean()
            if pt=='3' and not mm>py.min()+2: bad+=1
            if pt in '14' and not mm<py[:max(2,len(py)//3)].mean()-1.5: bad+=1
            if len(y)>len(py)*1.3: bad+=1   # thanh nhẹ phải ngắn
        elif not tone_fit(y,t): bad+=1
    return bad
