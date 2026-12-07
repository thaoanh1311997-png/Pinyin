# pinyin cuối cùng (sau biến điệu) từ pipeline của gen.py (misaki + phiếu pinyin web + FIX) → token Baker
import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.environ.setdefault('OUT', '/tmp')
import gen
from misaki import zh_frontend
CAP = []
_gif = zh_frontend.ZHFrontend._get_initials_finals   # đã là gen.patched
_mt = zh_frontend.ToneSandhi.modified_tone           # đã là gen._mt
def gif(self, word):
    ini, fin = _gif(self, word); CAP.append([word, list(ini), None]); return ini, fin
def mt(self, word, pos, finals):
    out = _mt(self, word, pos, finals)
    if CAP and CAP[-1][0] == word and CAP[-1][2] is None: CAP[-1][2] = list(out)
    return out
zh_frontend.ZHFrontend._get_initials_finals = gif
zh_frontend.ToneSandhi.modified_tone = mt
Y = {'i':'yi','in':'yin','ing':'ying','ia':'ya','ie':'ye','iao':'yao','iou':'you','ian':'yan','iang':'yang','iong':'yong','io':'yo',
     'u':'wu','ua':'wa','uo':'wo','uai':'wai','uei':'wei','uan':'wan','uen':'wen','uang':'wang','ueng':'weng',
     'v':'yu','ve':'yue','van':'yuan','vn':'yun'}
def to_py(ini, fin):
    t = fin[-1] if fin[-1].isdigit() else '5'; f = fin.rstrip('0123456789')
    if f in ('ii', 'iii'): f = 'i'
    if not ini: s = Y.get(f, f)
    else:
        if ini in ('j', 'q', 'x', 'y') and f.startswith('v'): f = 'u' + f[1:]
        f = {'uei': 'ui', 'iou': 'iu', 'uen': 'un'}.get(f, f)
        s = ini + f
    return s + ('' if t == '5' else t)
LEX = {}; CH = {}
for l in open('/home/user/tts/matcha-icefall-zh-baker/lexicon.txt', encoding='utf-8'):
    p = l.split()
    if len(p) < 2: continue
    if len(p[0]) == len(p) - 1 and p[0] not in LEX: LEX[p[0]] = p[1:]
    if len(p) == 2: CH.setdefault(p[0], []).append(p[1])
KEEP = {'zi','er','de','tou','zhe','le','me','men','ba','ma','la','ne','ya','wa','a','bei','o'}
base = lambda s: s.rstrip('12345')
def neutral(ch, s, lexs):
    """thanh nhẹ → token mô hình đã học: theo từ điển của mô hình (vd 衣服 yi1 fu2, 朋友 peng2 you3)"""
    if lexs and base(lexs) == s: return lexs
    if s in KEEP: return s
    for r in CH.get(ch, []):
        if base(r) == s: return r if r[-1].isdigit() else (s if s in KEEP else r)
    for t in '4123':
        if s + t in TOK: return s + t
    return s
import bk_tts as mt
TOK = mt.TOK
PUN = {'，':',','、':',','；':',','：':',','。':'.','！':'!','？':'?','…':',',',':',',';':',',':':',','.':'.','!':'!','?':'?'}
def syllables(text, ref=None, gvv=None, alt=None):
    return analyze(text, ref, gvv, alt)[0]
def analyze(text, ref=None, gvv=None, alt=None):
    """→ (token Baker theo thứ tự chữ, pinyin đọc thật: thanh nhẹ = số 5). alt: {vị trí âm tiết: token thay}"""
    spoken = []
    CAP.clear()
    gen.phonemes(text, ref, gvv)
    out = []; cap = list(CAP); ci = 0; i = 0
    while i < len(text):
        c = text[i]
        if ci < len(cap) and text.startswith(cap[ci][0], i):
            w, ini, fin = cap[ci]; ci += 1
            fin = fin or ini
            for j, ch in enumerate(w):
                if not re.match(r'[㐀-鿿]', ch): continue
                g = i + j   # vị trí trong câu
                if ch == '儿' and g > 0 and re.match(r'[㐀-鿿]', text[g - 1]) and text[g - 1] not in '女婴孤幼健男胎宠孙少小妻' \
                        and not (g + 1 < len(text) and text[g + 1] in '子童女科歌媳孙时'):   # 儿化: 画儿 huàr, 一会儿 yíhuìr
                    out.append('er'); spoken.append('er5'); continue
                py = to_py(ini[j], fin[j])
                spoken.append(py if py[-1].isdigit() else py + '5')
                if not py[-1].isdigit():
                    L = LEX.get(w)
                    py = neutral(ch, py, L[j] if L and len(L) == len(w) else None)
                out.append(py)
            i += len(w); continue
        if c in PUN:
            if out and out[-1] not in ',.!?': out.append(PUN[c])
        i += 1
    while out and out[0] in ',.!?': out.pop(0)
    if alt:
        k = [i for i, t in enumerate(out) if t not in ',.!?']
        for j, t in alt.items(): out[k[j]] = t
    return out, spoken
if __name__ == '__main__':
    for t in sys.argv[1:]: print(t, syllables(t))
