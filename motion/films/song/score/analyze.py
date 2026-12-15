# 악보 1단계 — 곡의 소리에서 재료를 잰다 (느린 부분, 한 번만):
#   목소리 트랙(stem-vocals) 음높이(pyin) · 박자 격자(드럼+베이스) · 반 마디마다 화음 색(MR chroma) · 베이스 음
#   py-venv: librosa · music21 (README.md 참고)
#   python analyze.py <곡 폴더>   → <곡 폴더>/score/analysis.npz
import sys, os, json
import numpy as np, librosa

D = sys.argv[1]
A = os.path.join(D, 'audio')
OUT = os.path.join(D, 'score'); os.makedirs(OUT, exist_ok=True)
T = json.load(open(os.path.join(D, 'theme-song.json'), encoding='utf-8'))
SR, HOP = 22050, 256

def load(name):
    y, _ = librosa.load(os.path.join(A, name), sr=SR, mono=True)
    return y
S_ = json.load(open(os.path.join(D, 'song.json'), encoding='utf-8'))
def find(*names):
    for n in names:
        if n and os.path.exists(os.path.join(A, n)): return n
    return None
# 트랙: 목소리는 꼭 있어야 한다. 반주(MR)·드럼·베이스는 있으면 쓰고, 없으면 반주로 대신한다(다운로드 한도 — Suno 트랙 하나 = 곡 하나).
VOC = find(S_.get('score', {}).get('vocals'), 'stem-vocals.mp3', 'vocals.mp3')
MR = find(S_.get('score', {}).get('mr'), 'stem-instrumental.mp3', 'mr.mp3', *[n for n in sorted(os.listdir(A)) if 'mr' in n.lower() and n.endswith('.mp3')])
DR, BA = find('stem-drums.mp3'), find('stem-bass.mp3')
if not VOC or not MR: sys.exit(f'곡 폴더 audio/에 목소리 트랙({VOC})과 반주({MR})가 필요하다 — Suno stems(목소리·반주)를 공식 다운로드')

# 1) 목소리 음높이
voc = load(VOC)
f0, vflag, vprob = librosa.pyin(voc, fmin=70, fmax=900, sr=SR, frame_length=2048, hop_length=HOP)
ft = librosa.times_like(f0, sr=SR, hop_length=HOP)
rms = librosa.feature.rms(y=voc, frame_length=2048, hop_length=HOP)[0]

# 2) 박자 격자 — 드럼+베이스로 박을 찾고, 곡의 bpm(theme-song.json)으로 곧은 격자에 맞춘다
rhythm = (load(DR) + load(BA)) if DR and BA else load(MR)
onset = librosa.onset.onset_strength(y=rhythm, sr=SR, hop_length=HOP)
tempo, beats = librosa.beat.beat_track(onset_envelope=onset, sr=SR, hop_length=HOP, start_bpm=T['bpm'], tightness=400, units='time')
period = 60.0 / T['bpm']
# 곧은 격자의 위상: 찾은 박들과 가장 잘 맞는 t0 (bpm은 Suno가 고정이라 위상만 찾는다)
cands = np.linspace(0, period, 200, endpoint=False)
def fit(t0):
    k = np.round((beats - t0) / period)
    return np.median(np.abs(beats - (t0 + k * period)))
t0 = cands[np.argmin([fit(c) for c in cands])]
# 주기를 조금 다듬는다 (최소제곱)
k = np.round((beats - t0) / period)
P = np.polyfit(k, beats, 1); period2, t02 = P[0], P[1]
# 강박(마디 첫 박): 낮은 소리(베이스+킥)가 가장 센 위상
low = (load(BA) + load(DR)) if DR and BA else load(MR)
S = np.abs(librosa.stft(low, hop_length=HOP))
lowE = S[:int(200 / (SR / 2048 * 1)) or 10].sum(axis=0)
lt = librosa.times_like(lowE, sr=SR, hop_length=HOP)
nb = int((len(voc) / SR - t02) / period2) + 1
bt = t02 + period2 * np.arange(nb)
def e(t): return lowE[np.clip(np.searchsorted(lt, t), 0, len(lowE) - 1)]
phase_score = [sum(e(bt[i]) for i in range(p, nb, 4)) for p in range(4)]

# 3) 화음 재료 — 보컬 뺀 반주(MR)의 chroma를 반 박 단위로
mr = load(MR)
mh = librosa.effects.harmonic(mr)
chroma = librosa.feature.chroma_cqt(y=mh, sr=SR, hop_length=HOP)
bass = librosa.feature.chroma_cqt(y=librosa.effects.harmonic(load(BA) if BA else mh), sr=SR, hop_length=HOP, fmin=librosa.note_to_hz('E1'), n_octaves=3)
ct = librosa.times_like(chroma, sr=SR, hop_length=HOP)

np.savez_compressed(os.path.join(OUT, 'analysis.npz'), tracks=np.array([VOC, MR, DR or '', BA or '']), f0=f0, vflag=vflag, vprob=vprob, ft=ft, rms=rms,
                    beats=beats, t0=t02, period=period2, phase_score=np.array(phase_score),
                    chroma=chroma, bass=bass, ct=ct)
print(json.dumps({'tempo_detected': float(np.atleast_1d(tempo)[0]), 'beats': len(beats), 't0': round(float(t02), 3),
                  'bpm': round(60 / float(period2), 3), 'grid_err_ms': round(float(fit(t0)) * 1000, 1),
                  'downbeat_phase_scores': [round(float(x), 1) for x in phase_score]}))
