"""받은 곡(Suno)의 한 자리 결함만 고친다 — 마스터 단계. 고친 자리 밖은 한 샘플도 바꾸지 않는다.

  python motion/films/song/repair.py <in.wav> --scan <t0> <t1> [<ref_t0>]     # 끊김(가운데 소리가 주변보다 12 dB+ 빠짐)·위상 뒤집힘(S > M) 찾기
  python motion/films/song/repair.py <in.wav> --compare <t> <ref_t> [--len 0.2] # 같은 가사를 부른 다른 후렴과 대역별 크기 비교
  python motion/films/song/repair.py <in.wav> <out.wav> patch <from> <to>       # 끊긴 자리를 바로 앞 소리로 메움(파형이 가장 잘 맞는 지연을 찾아 15 ms씩 겹침)
  python motion/films/song/repair.py <in.wav> <out.wav> deess <from> <to> [--above 3000] [--cut 14] [--ramp 0.02]  # 거친 「ㅅ」만 줄임

--scan에 ref_t0(같은 가사를 부른 다른 후렴의 시작)를 주면 그 자리도 같이 훑는다 — 거기 없고 여기만 있으면 결함이다.
「love」 17H-1(관리자 #29·#30): 마지막 후렴 앞 쉼 끝 2:45.18 「딱」(click-fade.mjs로 고침)과, 「그만하고」 가운데 2:45.93의 35 ms 끊김 +
위상 뒤집힘(가운데 −14 dB, S > M — 후렴 1·2의 같은 자리엔 없음). 보통 in·out 둘 다 motion/out/<film>/theme/<곡>-song-fixed.wav로 주고,
끝나면 node motion/films/song/section-gain.mjs로 마스터를 다시 만든다. venv: C:/Users/jungrok5/.venvs/osb-aicheck (numpy·scipy·soundfile).
"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import stft, istft


def arg(name, default):
    return float(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default


def bands(x, sr, t, n):
    seg = x[int(t * sr):int((t + n) * sr)].mean(1)
    f, _, Z = stft(seg, sr, nperseg=1024, noverlap=768)
    P = (np.abs(Z) ** 2).sum(1)
    return {f'{lo}-{hi}': float(10 * np.log10(P[(f >= lo) & (f < hi)].sum() + 1e-12))
            for lo, hi in ((20, 300), (300, 2000), (2000, 6000), (6000, 16000))}


def scan(x, sr, t0, t1):
    h, w, rows, hits = int(0.005 * sr), int(0.01 * sr), [], []
    for a in range(int(t0 * sr), int(t1 * sr), h):
        s = x[a:a + w]
        M, S = (s[:, 0] + s[:, 1]) / 2, (s[:, 0] - s[:, 1]) / 2
        rows.append((a / sr, 10 * np.log10(np.mean(M * M) + 1e-12), 10 * np.log10(np.mean(S * S) + 1e-12)))
    r = np.array(rows)
    for i in range(10, len(r) - 10):
        nb = np.r_[r[i - 10:i - 3, 1], r[i + 4:i + 11, 1]].mean()
        if nb - r[i, 1] > 12 or (r[i, 2] - r[i, 1] > 0 and r[i, 1] > -50):
            hits.append(f'{r[i, 0]:.3f}  M {r[i, 1]:.0f} dB (주변 {nb:.0f})  S-M {r[i, 2] - r[i, 1]:+.0f}')
    return hits


def patch(x, sr, t0, t1):
    xf = int(0.015 * sr)
    a, b = int(t0 * sr) - xf, int(t1 * sr) + xf
    n = b - a
    mono = x.mean(1)
    best, lag = -2, None
    for d in range(int(0.03 * sr), int(0.12 * sr), 4):        # 30–120 ms 앞의 소리 중 양 끝 파형이 가장 닮은 것
        if a - d < 0:
            break
        c1 = np.corrcoef(mono[a - d:a - d + xf], mono[a:a + xf])[0, 1]
        c2 = np.corrcoef(mono[b - d - xf:b - d], mono[b - xf:b])[0, 1]
        if c1 + c2 > best:
            best, lag = c1 + c2, d
    src = x[a - lag:b - lag].copy()
    fade = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, xf)))[:, None]
    y = src.copy()
    y[:xf] = x[a:a + xf] * (1 - fade) + src[:xf] * fade
    y[-xf:] = src[-xf:] * (1 - fade) + x[b - xf:b] * fade
    out = x.copy()
    out[a:b] = y
    return out, lag / sr, best / 2


def deess(x, sr, t0, t1):
    above, cut, ramp = arg('--above', 3000), arg('--cut', 14), arg('--ramp', 0.02)
    pad, xf = 0.1, int(0.01 * sr)
    a, b = int((t0 - ramp - pad) * sr), int((t1 + ramp + pad) * sr)
    seg, nper = x[a:b], 1024
    f, tt, Z = stft(seg.T, sr, nperseg=nper, noverlap=nper * 3 // 4)
    tabs = a / sr + tt
    w = np.clip(np.minimum((tabs - (t0 - ramp)) / ramp, ((t1 + ramp) - tabs) / ramp), 0, 1)
    w = 0.5 - 0.5 * np.cos(np.pi * w)
    fw = np.clip(np.log2(np.maximum(f, 1) / (above / 1.414)) / 0.5, 0, 1)
    _, y = istft(Z * (10 ** (-cut * np.outer(fw, w) / 20))[None], sr, nperseg=nper, noverlap=nper * 3 // 4)
    y = y.T[:len(seg)]
    fade = np.linspace(0, 1, xf)[:, None]
    y[:xf] = seg[:xf] * (1 - fade) + y[:xf] * fade
    y[-xf:] = y[-xf:] * (1 - fade) + seg[-xf:] * fade
    out = x.copy()
    out[a:b] = y
    return out


def main():
    x, sr = sf.read(sys.argv[1], always_2d=True)
    if sys.argv[2] == '--scan':
        t0, t1 = float(sys.argv[3]), float(sys.argv[4])
        print(f'{t0}-{t1}:', *(scan(x, sr, t0, t1) or ['없음']), sep='\n  ')
        if len(sys.argv) > 5 and not sys.argv[5].startswith('--'):
            r0 = float(sys.argv[5])
            print(f'비교 {r0}-{r0 + t1 - t0}:', *(scan(x, sr, r0, r0 + t1 - t0) or ['없음']), sep='\n  ')
        return
    if sys.argv[2] == '--compare':
        a, b = bands(x, sr, float(sys.argv[3]), arg('--len', 0.2)), bands(x, sr, float(sys.argv[4]), arg('--len', 0.2))
        for k in a:
            print(f'{k:10s} {a[k]:6.1f} {b[k]:6.1f} {a[k] - b[k]:+6.1f}')
        return
    dst, mode, t0, t1 = sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
    if mode == 'patch':
        out, lag, c = patch(x, sr, t0, t1)
        note = f'바로 앞 {lag * 1000:.0f} ms의 소리로 메움(양 끝 파형 상관 {c:.2f})'
    else:
        out = deess(x, sr, t0, t1)
        note = f'{arg("--above", 3000):.0f} Hz 위 -{arg("--cut", 14):.0f} dB'
    sf.write(dst, out, sr, subtype='PCM_16')
    ch = np.flatnonzero(np.any(np.abs(out - x) > 1e-4, axis=1))
    print(f'{mode} {t0}-{t1} s: {note} → {dst}' + (f'; 바뀐 샘플 {ch[0] / sr:.3f}-{ch[-1] / sr:.3f} s' if len(ch) else '; 바뀐 것 없음'))


main()
