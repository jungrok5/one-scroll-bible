"""AI 판별기로 곡을 잰다 — 참고용(귀가 기준, CRAFT 6-3).

    <venv>/python motion/films/song/ai-check.py <file.mp3|wav> [...]

판별기: lofcz/ai-music-detector (MIT) — 평균 스펙트럼에서 1–8 kHz의 뾰족한 봉우리(fakeprint)를 로지스틱 회귀로 본다.
  https://huggingface.co/lofcz/ai-music-detector · 학습: Suno ≤ v5 · Udio ≤ 1.5 (v6/v6.1은 학습에 없음)
  이 봉우리는 생성기 디코더 구조에서 생기는 흔적이라 귀에 들리지 않는다(Deezer ISMIR 2025) →
  「AI로 판별됨」은 「AI처럼 들림」이 아니다. 같은 잣대로 곡끼리 비교하는 데만 쓴다.
같이 재는 것(귀와 가까운 값):
  cutoff_khz  — 고역이 끊기는 곳(Suno는 보통 16–19 kHz에서 끊긴다고 알려짐)
  air_db      — 6–12 kHz 에너지가 1–4 kHz보다 몇 dB 낮은가(shimmer·치찰음이 사는 대역 — 작을수록 고역이 셈)
  air_flux    — 6–12 kHz 크기가 프레임마다 얼마나 들쭉날쭉한가(반짝임·깜빡임의 대리값)

환경: Python 3.9+, `pip install torch numpy scipy onnxruntime` + ffmpeg. 모델은 처음 한 번 HF에서 받아 옆 캐시에 둔다.
"""
import json, os, subprocess, sys, urllib.request
import numpy as np
import torch
from scipy.ndimage import minimum_filter1d

SR, NFFT = 16000, 8192
FMIN, FMAX, HULL, MAXDB, MINDB = 1000, 8000, 10, 5, -45
CACHE = os.path.join(os.path.expanduser("~"), ".cache", "osb-aicheck")
MODEL_URL = "https://huggingface.co/lofcz/ai-music-detector/resolve/main/ai_music_detector.onnx"


def decode(path, sr):
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def spec_power(x, nfft):
    t = torch.from_numpy(x)
    s = torch.stft(t, n_fft=nfft, hop_length=nfft // 2, window=torch.hann_window(nfft), center=True,
                   pad_mode="reflect", return_complex=True)
    return (s.abs() ** 2).numpy()  # (freq, frames)


def fakeprint(x):
    p = spec_power(x[: 300 * SR], NFFT)
    mean_db = (10 * np.log10(np.clip(p, 1e-10, 1e6))).mean(axis=1)
    f = np.linspace(0, SR / 2, NFFT // 2 + 1)
    v = mean_db[(f >= FMIN) & (f <= FMAX)]
    hull = np.clip(minimum_filter1d(v, size=HULL, mode="nearest"), MINDB, None)
    r = np.clip(np.clip(v - hull, 0, None), 0, MAXDB)
    return (r / (r.max() + 1e-6)).astype(np.float32)


def model():
    import onnxruntime as ort
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, "ai_music_detector.onnx")
    if not os.path.exists(p):
        urllib.request.urlretrieve(MODEL_URL, p)
    return ort.InferenceSession(p)


def ear(path):
    x = decode(path, 44100)
    p = spec_power(x, 4096)
    f = np.linspace(0, 22050, p.shape[0])
    loud = p.mean(axis=1)
    db = 10 * np.log10(loud + 1e-20)
    ref = db[(f > 1000) & (f < 4000)].mean()
    above = np.where(db > ref - 60)[0]
    cutoff = f[above.max()] / 1000 if len(above) else 0
    band = lambda a, b: p[(f >= a) & (f < b)].sum(axis=0)
    act = band(100, 8000) > band(100, 8000).max() * 1e-3  # 소리 나는 프레임만
    air, mid = band(6000, 12000)[act], band(1000, 4000)[act]
    air_db = 10 * np.log10(air.mean() / mid.mean())
    a = 10 * np.log10(air + 1e-12)
    flux = float(np.median(np.abs(np.diff(a))))
    return round(float(cutoff), 1), round(float(air_db), 1), round(flux, 2)


def main(files):
    sess = model()
    name, n = sess.get_inputs()[0].name, sess.get_inputs()[0].shape[1]
    rows = []
    for fp in files:
        v = fakeprint(decode(fp, SR))
        if len(v) != n:
            v = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(v)), v).astype(np.float32)
        prob = float(sess.run(None, {name: v.reshape(1, -1)})[0][0, 0])
        cutoff, air_db, flux = ear(fp)
        rows.append({"file": os.path.basename(fp), "ai_prob": round(prob, 3), "cutoff_khz": cutoff,
                     "air_db": air_db, "air_flux": flux})
        print(json.dumps(rows[-1], ensure_ascii=False))
    return rows


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
