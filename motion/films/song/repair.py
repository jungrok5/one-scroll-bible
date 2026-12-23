"""받은 곡(Suno)의 한 자리 결함만 고친다 — 마스터 단계. 고친 자리 밖은 한 샘플도 바꾸지 않는다.

  python motion/films/song/repair.py <in.wav> --scan <t0> <t1> [<ref_t0>]     # 끊김(가운데 소리가 주변보다 12 dB+ 빠짐)·위상 뒤집힘(S > M) 찾기
  python motion/films/song/repair.py <stems/vocals-1.wav> --spikes <t0> <t1> [--db 6]     # 목소리 트랙에서 홀로 튄 「뚝·딱」 찾기
  python motion/films/song/repair.py <in.wav> --compare <t> <ref_t> [--len 0.2] # 같은 가사를 부른 다른 후렴과 대역별 크기 비교
  python motion/films/song/repair.py <in.wav> <out.wav> patch <from> <to>       # 끊긴 자리를 바로 앞 소리로 메움(파형이 가장 잘 맞는 지연을 찾아 15 ms씩 겹침)
  python motion/films/song/repair.py <in.wav> <out.wav> comp <from> <to> --vocal <stems/vocals-1.wav> --lag <초>  # 목소리 조각을 같은 가사의 다른 후렴 목소리로 바꿔 끼움(가장 확실)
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


def spikes(x, sr, t0, t1, db=6.0):
    """10 ms 칸의 봉우리가 앞뒤 0.1 s 중앙값보다 db 이상 높고 홀로 선 칸 — 목소리 트랙(stems)에서 「뚝·딱」 찾기.
    「love」 #32: 목소리 트랙 2:46.16에 홀로 8 dB 높은 칸(후렴 2 같은 자리엔 없음)."""
    m, h = x.mean(1), int(0.01 * sr)
    a0, a1 = int(t0 * sr), min(int(t1 * sr), len(m))
    pk = np.array([np.abs(m[i:i + h]).max() for i in range(a0, a1 - h, h)])
    pk = 20 * np.log10(pk + 1e-9)
    hits = []
    for i in range(10, len(pk) - 10):
        nb = np.median(np.r_[pk[i - 10:i], pk[i + 1:i + 11]])
        if pk[i] - nb >= db and pk[i] - max(pk[i - 1], pk[i + 1]) >= db / 2 and pk[i] > -30:
            hits.append(f'{t0 + i * 0.01:.2f}  봉우리 {pk[i]:.1f} dBFS (주변 {nb:.1f})')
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


def comp(x, sr, t0, t1):
    """목소리 한 조각을 같은 가사를 부른 다른 후렴의 목소리로 바꿔 끼운다(녹음 엔지니어의 comp).
    --vocal <목소리 트랙 wav>(Suno stems) --lag <초>(여기 − 다른 후렴; 목소리 크기 곡선으로 찾은 값) [--xf 0.02] [--gain g]
    --save-vocal <stems/vocals-fixed.wav> = 고친 목소리 트랙(고친 뒤 검사가 이걸 쓴다).
    경계는 쉼(목소리 없는 곳)에 둔다 — 줄 하나를 통째로 바꾸면 이음매가 들리지 않는다(love #33: 2:45.22–2:48.74 한 줄).
    섞인 소리 = 원래 섞인 소리 − 이 자리 목소리 + 다른 후렴 목소리(크기 맞춤), 양 끝 --xf 초 코사인."""
    v, vsr = sf.read(sys.argv[sys.argv.index('--vocal') + 1], always_2d=True)
    assert vsr == sr
    lag, xfs = arg('--lag', 0), arg('--xf', 0.02)
    a, b, d = int((t0 - xfs) * sr), int((t1 + xfs) * sr), int(round(lag * sr))
    here, there = v[a:b], v[a - d:b - d]
    # 크기 맞춤: --gain이 있으면 그 값, 없으면 바꿀 구간 전체의 목소리 크기 비(줄 하나를 통째로 바꿀 때 — 앞이 쉼이어도 맞다)
    ref = slice(int(t0 * sr), int(t1 * sr))
    g = arg('--gain', 0) or np.sqrt(np.mean(v[ref] ** 2) / (np.mean(v[ref.start - d:ref.stop - d] ** 2) + 1e-12))
    n, xf = b - a, int(xfs * sr)
    w = np.ones(n)
    ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, xf))
    w[:xf], w[-xf:] = ramp, ramp[::-1]
    # 경계는 「두」 목소리 모두 쉬는 곳이어야 한다 — love #9(영상): v6 끝 168.74는 이 후렴엔 쉼이었지만 후렴 2 쪽은 이미 다음
    # 「나」를 부르고 있어(그쪽이 0.07 s 일찍 들어옴), 겹침 동안 「나」 첫소리가 둘 겹치고 끊겨 「나-나」로 튀었다
    for edge in (t0, t1):
        for name, src in (('여기', v), ('가져올 후렴', None)):
            s0 = int((edge - xfs) * sr) - (d if src is None else 0)
            seg = v[s0:s0 + max(2 * int(xfs * sr), 1)]
            lvl = 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9)
            if lvl > -30:
                print(f'경고: 경계 {edge:.2f} s에서 {name} 목소리가 {lvl:.0f} dB - 둘 다 쉬는 곳(-30 dB 아래)으로 옮길 것', file=sys.stderr)
    out = x.copy()
    out[a:b] = x[a:b] + w[:, None] * (g * there - here)
    if '--save-vocal' in sys.argv:   # 고친 목소리 트랙도 — song.mjs qc가 고친 뒤를 이걸로 다시 잰다(stems/vocals-fixed.wav)
        nv = v.copy()
        nv[a:b] = here + w[:, None] * (g * there - here)
        sf.write(sys.argv[sys.argv.index('--save-vocal') + 1], nv, sr, subtype='PCM_16')
    return out, f'목소리를 {lag:+.3f} s 앞 후렴에서 가져옴(크기 ×{g:.2f}, 겹침 {xfs * 1000:.0f} ms)'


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
    if sys.argv[2] == '--spikes':
        print(*(spikes(x, sr, float(sys.argv[3]), float(sys.argv[4]), arg('--db', 6.0)) or ['없음']), sep='\n')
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
    elif mode == 'comp':
        out, note = comp(x, sr, t0, t1)
    else:
        out = deess(x, sr, t0, t1)
        note = f'{arg("--above", 3000):.0f} Hz 위 -{arg("--cut", 14):.0f} dB'
    sf.write(dst, out, sr, subtype='PCM_16')
    ch = np.flatnonzero(np.any(np.abs(out - x) > 1e-4, axis=1))
    print(f'{mode} {t0}-{t1} s: {note} → {dst}' + (f'; 바뀐 샘플 {ch[0] / sr:.3f}-{ch[-1] / sr:.3f} s' if len(ch) else '; 바뀐 것 없음'))


main()
