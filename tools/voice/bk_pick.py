import sys, os, re, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bk_front as front, bk_tts as mt, bk_score as score
from asr import asr
from pypinyin import lazy_pinyin, Style
def asr_py(a, sr):
    h=re.sub(r'[^一-鿿]','',asr(a,sr))
    return h, lazy_pinyin(h, style=Style.TONE3, neutral_tone_with_five=True, tone_sandhi=True)
def trim(a, sr=22050, thr=0.01):
    i=np.where(np.abs(a)>thr)[0]
    if not len(i): return a
    return a[max(0,i[0]-int(.02*sr)):i[-1]+int(.06*sr)]
def evaluate(a, text, toks, spoken):
    bad=score.check(a,22050,toks if False else spoken)
    h,hp=asr_py(a,22050)
    exp=[s for s in spoken]
    b=lambda s: s.rstrip('12345')
    seg_ok = len(hp)==len(exp) and all(b(x)==b(y) for x,y in zip(hp,exp))
    tone_ok = seg_ok and all(x[-1]==y[-1] or y[-1]=='5' or x[-1]=='5' for x,y in zip(hp,exp))
    pen = bad + (0 if seg_ok else 3) + (0 if tone_ok else 2)
    return pen, dict(bad=bad, asr=h, seg=seg_ok, tone=tone_ok)
def candidates(text, ref, gv):
    toks, spoken = front.analyze(text, ref, gv)
    if toks and toks[-1] not in ',.!?': toks = toks + ['.']
    elif toks and toks[-1] == ',': toks = toks[:-1] + ['.']
    cands=[toks]
    syl_i=[i for i,t in enumerate(toks) if t not in ',.!?']
    for j,sp in enumerate(spoken):
        if sp.endswith('5'):
            base=sp[:-1]; cur=toks[syl_i[j]]
            for alt in [base]+[base+t for t in '1234']:
                if alt!=cur and alt in mt.TOK:
                    c=list(toks); c[syl_i[j]]=alt
                    if c not in cands: cands.append(c)
    return cands, spoken
def best(text, ref=None, gv=None, tries=4, maxc=6):
    cands, spoken = candidates(text, ref, gv)
    res=[]
    for ci,c in enumerate(cands[:maxc]):
        for t in range(tries if ci==0 else 1):
            ns=len(spoken); a=trim(mt.synth(c, length_scale=1.1 if ns==1 else 1.0))
            pen,info=evaluate(a,text,c,spoken)
            res.append((pen,ci,t,a,c,info))
            if pen==0: return res[-1], res
    # vẫn chưa đạt: thử đọc chậm hơn một chút
    for t in range(2):
        a=trim(mt.synth(cands[0], length_scale=1.15 + 0.1*t))
        pen,info=evaluate(a,text,cands[0],spoken); res.append((pen,0,9+t,a,cands[0],info))
        if pen==0: return res[-1], res
    res.sort(key=lambda r:(r[0],r[1]))
    return res[0], res
