# 앨범(음원 유통)용 마지막 마스터 — 곡마다 말소리 대역(1–5 kHz)과 전체 크기를 한 기준으로 맞춘다 (관리자 2026-12-23 「빈손듣다가 라브들으면 진짜 목소리 너무 작아 … 일반적인 노래들이랑 비슷하게」)
#   python -I motion/films/song/album_master.py <in.wav> <out.wav> [--lufs -12] [--tp -2] [--eq "110:-2:0.7,2200:5:0.6"] [--tail 2.5]   # EQ = Hz:dB:Q (피킹) · tail = 끝 잡음(0.15초)을 지우고 그 앞 N초를 서서히 줄임(길이는 그대로)
#   python -I motion/films/song/album_master.py --measure a.wav b.wav …   # LUFS · 참 피크 · 말소리 대역이 전체보다 얼마나 낮은지(voice)
# 기준: 전체 -12 LUFS · 참 피크 -2 dBTP(스포티파이: -14보다 크게 만들면 -2 아래). voice = 1–5 kHz의 K가중 LUFS − 전체 LUFS.
# 끝소리 검사: Suno 음원은 마지막 0.1초에 고음 잡음(「쌱」)이 튀고 뚝 끊기는 때가 있다(관리자 2026-12-23, 「그만하고」·「빈손」 기타) → tail_burst가 경고하면 --tail
import sys, math, argparse, numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt, resample_poly
from scipy.ndimage import minimum_filter1d
SR = 44100
def peak_eq(x, f, db, q):
    A = 10 ** (db / 40); w = 2 * math.pi * f / SR; al = math.sin(w) / (2 * q); c = math.cos(w); a0 = 1 + al / A
    return lfilter([(1 + al * A) / a0, -2 * c / a0, (1 - al * A) / a0], [1, -2 * c / a0, (1 - al / A) / a0], x, axis=0)
def kweight(x):
    f, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = math.tan(math.pi * f / SR); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416; a0 = 1 + K / Q + K * K
    x = lfilter([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x, axis=0)
    f, Q = 38.13547087602444, 0.5003270373238773; K = math.tan(math.pi * f / SR); a0 = 1 + K / Q + K * K
    return lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x, axis=0)
def lufs(x):
    y = kweight(x); h, s = int(.4 * SR), int(.1 * SR); c = np.vstack([np.zeros(y.shape[1]), np.cumsum(y ** 2, 0)])
    p = np.array([(c[i + h] - c[i]).sum() / h for i in range(0, len(y) - h, s)]); L = lambda v: -0.691 + 10 * np.log10(v + 1e-12)
    q = p[L(p) > -70]; return float(L(q[L(q) > L(q.mean()) - 10].mean()))
def tpeak(x): return float(20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-12))
def voice(x): return lufs(sosfilt(butter(4, [1000, 5000], 'band', fs=SR, output='sos'), x, axis=0)) - lufs(x)
def limit(x, tp):
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:len(x) * 4].reshape(-1, 4).max(1); g = np.minimum(1, 10 ** (tp / 20) / np.maximum(up, 1e-9))
    n = int(.04 * SR) | 1; g = minimum_filter1d(g, n); w = np.hanning(n + 2)[1:-1]; w /= w.sum(); pad = n // 2
    return x * np.convolve(np.pad(g, pad, mode='edge'), w, 'valid')[:, None], float(20 * np.log10(g.min()))
def tail_burst(x):   # 마지막 0.1초 고음(2 kHz 위)의 가장 큰 10 ms, 그 앞 1초보다 얼마나 튀나 → (dBFS, dB)
    h = sosfilt(butter(4, 2000, 'hp', fs=SR, output='sos'), x.mean(1)); r = lambda v: 20 * math.log10(max(float(np.sqrt(np.mean(v ** 2))), 1e-7)); s = SR // 100
    top = max(r(h[len(h) - (i + 1) * s:len(h) - i * s]) for i in range(10)); return top, top - r(h[-int(1.2 * SR):-int(.2 * SR)])
def cut_tail(x, sec, cut=.15):
    c, n = int(cut * SR), int(sec * SR); e = len(x) - c; y = x.copy(); y[e:] = 0
    y[e - n:e] *= (0.5 + 0.5 * np.cos(np.linspace(0, math.pi, n)))[:, None]; return y
def load(f):
    x, sr = sf.read(f, always_2d=True); 
    if sr != SR: k = math.gcd(sr, SR); x = resample_poly(x, SR // k, sr // k, axis=0)
    return x
def show(n, x):
    print(f'{n:44s} {lufs(x):6.1f} LUFS · 참 피크 {tpeak(x):5.1f} dBTP · voice {voice(x):6.1f}')
    b, d = tail_burst(x)
    if b > -60 and d > 12: print(f'  ✗ 끝 0.1초에 고음 잡음 {b:.0f} dBFS(앞보다 +{d:.0f} dB) — --tail 2.5(song.json tracks[].album_tail)')
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('files', nargs='+'); p.add_argument('--measure', action='store_true'); p.add_argument('--lufs', type=float, default=-12.); p.add_argument('--tp', type=float, default=-2.); p.add_argument('--eq', default=''); p.add_argument('--tail', type=float, default=0.)
    a = p.parse_args(); sys.stdout.reconfigure(encoding='utf-8')
    if a.measure:
        for f in a.files: show(f.replace('\\', '/').split('/')[-1], load(f))
        sys.exit()
    x = load(a.files[0])
    for b in filter(None, a.eq.split(',')): x = peak_eq(x, *map(float, b.split(':')))
    if a.tail: x = cut_tail(x, a.tail)
    gr = 0.
    y = x
    g = a.lufs - lufs(x)
    for _ in range(6):   # 리미터가 깎은 만큼 다시 올려 목표에 닿게
        y, gr = limit(x * 10 ** (g / 20), a.tp - .1); d = a.lufs - lufs(y)
        if abs(d) < .05: break
        g += d
    rng = np.random.default_rng(1); y = y + (rng.random(y.shape) - rng.random(y.shape)) / 32768   # 16비트 디더
    sf.write(a.files[1], np.clip(y, -1, 1), SR, subtype='PCM_16'); show(a.files[1].replace('\\', '/').split('/')[-1], load(a.files[1])); print(f'  올림 {g:+.1f} dB · 리미터 가장 깊은 곳 {gr:.1f} dB · EQ {a.eq or "없음"}')
