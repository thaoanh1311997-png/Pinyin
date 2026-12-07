# Giọng đọc từ vựng: Matcha-TTS (icefall, giọng Baker) + vocos — tones chuẩn hơn Kokoro khi đọc từ rời.
import numpy as np, onnxruntime as ort, os, librosa
D=os.environ.get('TTS_DIR','/home/user/tts/')
o=ort.SessionOptions(); o.intra_op_num_threads=int(os.environ.get('NT','4'))
AC=ort.InferenceSession(D+'matcha-icefall-zh-baker/model-steps-3.onnx',o)
VC=ort.InferenceSession(D+'vocos-22khz-univ.onnx',o)
TOK={}
for l in open(D+'matcha-icefall-zh-baker/tokens.txt',encoding='utf-8'):
    l=l.rstrip('\n'); i=l.rfind(' '); TOK[l[:i]]=int(l[i+1:])
SR=22050
def ids(syls, blank=False):
    x=[TOK[s] for s in syls]
    if blank:
        y=[TOK['_']]
        for t in x: y+= [t, TOK['_']]
        x=y
    return x
def synth(syls, length_scale=1.0, noise=0.667, blank=True):
    x=np.array([ids(syls,blank)],dtype=np.int64)
    mel=AC.run(None,{'x':x,'x_length':np.array([x.shape[1]],dtype=np.int64),'noise_scale':np.array([noise],dtype=np.float32),'length_scale':np.array([length_scale],dtype=np.float32)})[0]
    mag,cx,sy=VC.run(None,{'mels':mel.astype(np.float32)})
    S=mag*(cx+1j*sy)
    return librosa.istft(S[0],hop_length=256,win_length=1024,n_fft=1024,window='hann',center=True)
