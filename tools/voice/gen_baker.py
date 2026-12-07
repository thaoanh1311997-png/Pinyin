# Thu lại giọng đọc TỪ (≤4 chữ, giọng n) bằng Matcha/Baker, mỗi từ được máy tự soát (nhận giọng nói + cao độ), sai thì đọc lại.
# Chạy: NT=1 OUT=/home/user/tts/out_bk python tools/voice/gen_baker.py tools/voice/items.json <shard> <nshard>
import sys, os, json, re, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', '/home/user/tts/out_bk'); SR = 22050
import bk_pick as pick
import lameenc
def is_word(it):
    h = re.sub(r'[^㐀-鿿]', '', it['k'])
    return it['who'] == 'n' and 0 < len(h) <= 4 and not re.search(r'[，。！？,.!?、；：]', it['k'][:-1])
def finish(a):
    rms = np.sqrt(np.mean(a ** 2)) + 1e-9
    a = a * min(0.1 / rms, 0.95 / (np.max(np.abs(a)) + 1e-9))
    return np.concatenate([np.zeros(int(0.05 * SR), np.float32), a.astype(np.float32), np.zeros(int(0.12 * SR), np.float32)])
def mp3(a):
    e = lameenc.Encoder(); e.set_bit_rate(32); e.set_in_sample_rate(SR); e.set_channels(1); e.set_quality(2)
    return e.encode((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()) + e.flush()
if __name__ == '__main__':
    items = [x for x in json.load(open(sys.argv[1])) if is_word(x)]
    shard, n = int(sys.argv[2]), int(sys.argv[3])
    rep = []; t0 = time.time(); c = 0
    for i, it in enumerate(items):
        if i % n != shard: continue
        fn = f"{OUT}/{it['hex'][:2]}/{it['hex']}.mp3"
        if os.path.exists(fn): continue
        (pen, ci, t, a, toks, info), allr = pick.best(it['k'], it.get('ref'), it.get('gv'))
        os.makedirs(os.path.dirname(fn), exist_ok=True)
        open(fn + '.tmp', 'wb').write(mp3(finish(a))); os.replace(fn + '.tmp', fn)
        rep.append({'k': it['k'], 'hex': it['hex'], 'pen': pen, 'tok': ' '.join(toks), 'asr': info['asr'], 'bad': info['bad'], 'seg': info['seg'], 'tone': info['tone'], 'tries': len(allr)})
        c += 1
        if c % 200 == 0:
            print(shard, c, round(time.time() - t0), flush=True)
            json.dump(rep, open(f'{OUT}/rep-{shard}.json', 'w'), ensure_ascii=False)
    json.dump(rep, open(f'{OUT}/rep-{shard}.json', 'w'), ensure_ascii=False)
    print('DONE', shard, c, round(time.time() - t0), flush=True)
