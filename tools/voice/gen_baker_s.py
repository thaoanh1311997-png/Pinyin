# Câu (giọng n): đọc lại bằng Matcha/Baker; chỉ thay file cũ (Kokoro) khi máy nghe lại thấy bản mới đúng bằng hoặc hơn.
# Chạy: NT=1 OUT=/home/user/tts/out_bks python tools/voice/gen_baker_s.py tools/voice/items.json <shard> <nshard>
import sys, os, json, re, time, difflib, numpy as np, soundfile as sf, librosa
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', '/home/user/tts/out_bks'); SR = 22050
OLD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../audio/zh')
import bk_front as front, bk_tts as mt, bk_pick as pick, gen
from gen_baker import is_word, finish, mp3
from asr import asr
nm = lambda s: re.sub(r'[^一-鿿]', '', s)
def cer(k, a, sr): return 1 - difflib.SequenceMatcher(None, nm(k), nm(asr(a, sr))).ratio()
def render(it):
    pieces = []; pos = 0; text = it['k'].replace('/', '，').replace('／', '，')   # 在/正在 → đọc cả hai cách, ngắt nhẹ
    for part in gen.split_long(text):
        p = text.find(part, pos); pos = p + len(part)
        ref = it['ref'][p:p + len(part)] if it.get('ref') and p >= 0 else None
        gv = it['gv'][p:p + len(part)] if it.get('gv') and p >= 0 else None
        toks = front.syllables(part, ref, gv)
        if not toks: continue
        if toks[-1] not in ',.!?': toks = toks + ['.']
        pieces.append(pick.trim(mt.synth(toks))); pieces.append(np.zeros(int(0.25 * SR), np.float32))
    return np.concatenate(pieces[:-1]) if pieces else None
if __name__ == '__main__':
    items = [x for x in json.load(open(sys.argv[1])) if x['who'] == 'n' and not is_word(x) and not re.search(r'[0-9０-９%=→＿A-Za-z]', x['k'])]
    shard, n = int(sys.argv[2]), int(sys.argv[3])
    rp = f'{OUT}/reps-{shard}.json'
    rep = json.load(open(rp)) if os.path.exists(rp) else []
    done = {r['hex'] for r in rep}; t0 = time.time(); c = 0
    for i, it in enumerate(items):
        if i % n != shard: continue
        fn = f"{OUT}/{it['hex'][:2]}/{it['hex']}.mp3"
        if os.path.exists(fn): continue
        if it['hex'] in done: continue
        of = f"{OLD}/{it['hex'][:2]}/{it['hex']}.mp3"
        if os.path.exists(of): b, sr = sf.read(of, dtype='float32'); ck = cer(it['k'], b, sr)
        else: ck = 1.0   # chưa có file cũ
        best = None
        for t in range(3):
            a = render(it)
            if a is None: break
            cb = cer(it['k'], a, SR)
            if best is None or cb < best[0]: best = (cb, a)
            if cb <= min(ck, 0.0001) or (t >= 1 and cb <= ck): break
        r = {'k': it['k'], 'hex': it['hex'], 'ck': round(ck, 3), 'cb': round(best[0], 3) if best else None}
        if best and best[0] <= ck:
            os.makedirs(os.path.dirname(fn), exist_ok=True)
            open(fn + '.tmp', 'wb').write(mp3(finish(best[1]))); os.replace(fn + '.tmp', fn); r['use'] = 'b'
        else: r['use'] = 'k'
        rep.append(r); c += 1
        if c % 100 == 0:
            print(shard, c, round(time.time() - t0), flush=True); json.dump(rep, open(f'{OUT}/reps-{shard}.json', 'w'), ensure_ascii=False)
    json.dump(rep, open(f'{OUT}/reps-{shard}.json', 'w'), ensure_ascii=False)
    print('DONE', shard, c, round(time.time() - t0), flush=True)
