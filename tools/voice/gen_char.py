# Từ 1 chữ (thanh 1–4): dùng giọng NGƯỜI THẬT đọc âm tiết trong audio/py (audio-cmn, CC BY-SA) thay cho giọng máy.
# Chạy sau gen_baker.py: NT=1 OUT=/home/user/tts/out_bk python tools/voice/gen_char.py tools/voice/items.json
import sys, os, json, re, numpy as np, librosa
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', '/home/user/tts/out_bk'); SR = 22050
PY = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../audio/py')
from gen_baker import finish, mp3
import bk_pick as pick
def fname(p):
    p = p.replace('ü', 'v')
    if re.match(r'^[jqxy]v', p): p = p[0] + 'u' + p[2:]
    return p
if __name__ == '__main__':
    items = [x for x in json.load(open(sys.argv[1])) if x['who'] == 'n' and len(x['k']) == 1 and re.match(r'[㐀-鿿]', x['k'])]
    rep = []; n = 0
    for it in items:
        p = (it.get('gv') or it.get('ref') or [None])[0]
        if not p or not re.match(r'^[a-zü]+[1-4]$', p): rep.append({'k': it['k'], 'py': p, 'use': 'tts'}); continue
        f = f"{PY}/{fname(p)}.mp3"
        if not os.path.exists(f): rep.append({'k': it['k'], 'py': p, 'use': 'tts', 'miss': 1}); continue
        a, sr = librosa.load(f, sr=SR, mono=True)
        a = pick.trim(a.astype(np.float32), SR, 0.02)
        h, hp = pick.asr_py(a, SR)
        fn = f"{OUT}/{it['hex'][:2]}/{it['hex']}.mp3"; os.makedirs(os.path.dirname(fn), exist_ok=True)
        open(fn + '.tmp', 'wb').write(mp3(finish(a))); os.replace(fn + '.tmp', fn); n += 1
        rep.append({'k': it['k'], 'py': p, 'use': 'human', 'asr': h, 'asr_py': hp})
    json.dump(rep, open(f'{OUT}/rep-char.json', 'w'), ensure_ascii=False)
    print('human', n, 'of', len(items))
