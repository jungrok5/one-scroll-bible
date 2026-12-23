# 받은 곡 검사 — 관리자 귀에 가기 전에 우리가 먼저 거른다 (관리자 2026-12-23 「노래 파일 편집할 일이 많았는데 … 테스트나 검수에서 걸러지면 제일 좋음」)
#   python -I motion/films/song/qc.py <song.wav> [--align <lyrics-alignment.json>] [--vocal <목소리 트랙.wav>] [--sections <theme-song.json>] [--ref <앞 곡.wav> …] [--clips <폴더>] [--json <out.json>]
#   보통은 node motion/films/song/song.mjs qc <곡> [판] 이 재료를 찾아 넣고 결과를 make.json qc에 적는다.
# 보는 것(괄호 = 실제로 관리자 귀에 걸렸던 일):
#   end      끝 0.1초 고음 잡음 · 뚝 끊김      (「그만하고」·「빈손」 기타 「쌱」, 2026-12-23)
#   click    조용한 데서 외따로 튄 「딱」          (「love」 2:45.18, #29)
#   spike    목소리 트랙에서 홀로 튄 「뚝」        (「love」 2:46.16, #32) — 목소리 트랙이 있어야
#   pitch    같은 가사의 다른 후렴과 다른 음       (「love」 2:48.2 「가요」 F#, #33) — 목소리 트랙 + 정렬
#   level    전체 크기·참 피크·목소리 또렷함, 앞 곡과 차이 (「소리가 좀 작은 것 같아」 #38·#44)
#   peak     마지막 후렴이 브리지·후렴2보다 작음 (「마지막 후렴 올려줘」 #28)
# 잡는 요령: 같은 가사를 부른 다른 후렴에도 있으면 노래, 여기만 있으면 결함. 결과는 「의심」 — clips를 귀로 듣고 고치거나 넘긴다(까닭을 적는다).
import sys, json, math, argparse, os
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from album_master import SR, load, lufs, tpeak, voice, tail_burst
from scipy.signal import butter, sosfilt

db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
HOP = 220; DT = HOP / SR   # 5 ms가 220.5 표본이라 시각은 표본 수로 센다(.005로 세면 3분에 0.4초 밀린다)
mmss = lambda t: f'{int(t // 60)}:{t % 60:05.2f}'

def syllables(A):
    """정렬 낱말 → [(글자, 시작, 끝, 줄 번호, 줄 글)]"""
    out, line, txt = [], -1, {}
    for i, w in enumerate(A['words']):
        for k, p in enumerate(w['word'].split('\n')):
            if k or i == 0: line += 1
            if p.strip(): out.append([p.strip(), w['start_s'], w['end_s'], line]); txt[line] = txt.get(line, '') + p
    return out, {k: v.strip() for k, v in txt.items()}

def twins(A):
    """같은 가사 줄이 불린 자리들: {줄 번호: [다른 줄 번호…]} (글자까지 같은 줄)"""
    S, T = syllables(A); by = {}
    for k, t in T.items(): by.setdefault(t.replace(' ', ''), []).append(k)
    return S, T, {k: [j for j in by[t.replace(' ', '')] if j != k] for k, t in T.items()}

def frames(x):
    """5 ms마다(10 ms 창): 가운데 M · 옆 S · 봉우리 · 거친 정도(2차 차분) — 모두 dB"""
    h, w = HOP, 2 * HOP; n = (len(x) - w) // h; i = np.arange(n) * h
    M, S = (x[:, 0] + x[:, -1]) / 2, (x[:, 0] - x[:, -1]) / 2; e = lambda y: (lambda c: 10 * np.log10((c[i + w] - c[i]) / w + 1e-12))(np.r_[0, np.cumsum(y ** 2)])
    d = np.abs(np.diff(M, 2, append=[0, 0])); a = np.abs(x).max(1); mx = lambda y: db(np.array([y[k:k + h].max() for k in i]))
    return dict(M=e(M), S=e(S), pk=mx(a), d2=mx(d))

def clicks(F):
    """조용하다가 5 ms 만에 거친 소리가 확 튄 자리. 세기 = 뛴 크기"""
    m, d, hit = F['M'], F['d2'], []
    for k in range(12, len(m) - 4):
        j = d[k] - max(d[k - 11:k - 1].max(), -66)   # 고친 자리는 앞이 완전한 무음이라 바닥을 둔다
        if m[k - 11:k - 1].max() < -42 and j > 25 and d[k] > -20: hit.append((k * DT, j))
    return hit

def spikes(F):
    """목소리 트랙에서, 고르게 이어지는 소리 가운데 홀로 튄 10 ms. 세기 = 주변보다 튄 크기. (「ㄱ·ㅌ」처럼 조용하다 터지는 자음은 앞이 작아 빠진다)"""
    p, m, hit = F['pk'], F['M'], []
    for k in range(24, len(p) - 24):
        A, B = m[k - 12:k - 3], m[k + 4:k + 13]
        if p[k] < -14 or p[k] < p[k - 1] or p[k] < p[k + 1] or min(A.min(), B.min()) < -32 or abs(np.median(A) - np.median(B)) > 6: continue
        z = p[k] - max(p[k - 12:k - 2].max(), p[k + 3:k + 13].max())
        if z >= 5: hit.append((k * DT, z))
    return hit

def group(h, gap=.06):
    g = []
    for r in h:
        if g and r[0] - g[-1][-1][0] <= gap: g[-1].append(r)
        else: g.append([r])
    return [max(q, key=lambda r: r[1]) for q in g]

class Lines:
    """가사 정렬로 「같은 가사를 부른 다른 자리」를 찾아 준다"""
    def __init__(s, A):
        s.S, s.T, s.tw = twins(A); s.by = {}
        for q in s.S: s.by.setdefault(q[3], []).append(q)
        s.tw = {k: [j for j in v if len(s.by[j]) == len(s.by[k])] for k, v in s.tw.items()}
    def at(s, t):
        """시각 → (줄, 같은 가사 자리의 시각들). 줄 밖이면 (None, [])"""
        for k, L in s.by.items():
            if L[0][1] - .15 <= t <= L[-1][2] + .1:
                i = max([n for n, q in enumerate(L) if q[1] <= t + 1e-6] or [0]); return k, [s.by[j][i][1] + t - L[i][1] for j in s.tw[k]]
        return None, []

def judge(kind, hits, L, sure):
    """다른 후렴에도 있으면 노래로 보고 버린다. 되풀이되지 않는 줄은 아주 센 것(sure)만 남긴다"""
    out = []
    for t, z in group(hits):
        k, tw = L.at(t) if L else (None, [])
        if tw:
            near = [max([y for u, y in hits if abs(u - w) < .13] or [0]) for w in tw]
            if max(near) >= z * .6: continue
            out.append(dict(kind=kind, t=round(t, 2), size=round(float(z), 1), line=L.T[k], level='결함' if z >= sure * .8 else '의심', why=f'같은 가사의 다른 자리({" · ".join(mmss(w) for w in tw)})엔 없음'))
        elif z >= sure: out.append(dict(kind=kind, t=round(t, 2), size=round(float(z), 1), line=L.T[k] if k is not None else '(악기)', level='의심', why='견줄 같은 가사가 없음 — 귀로'))
    return out

def smooth(Z, n=7):   # 떨림(비브라토)·꺾이는 순간을 0.15초 중앙값으로 눌러 둔다
    P = np.lib.stride_tricks.sliding_window_view(np.pad(Z, n, constant_values=np.nan), 2 * n + 1); c = np.isfinite(P).sum(1); Y = np.full(len(Z), np.nan); k = c >= 5; Y[k] = np.nanmedian(P[k], 1); return np.where(np.isfinite(Z), Y, np.nan)

def pitch(v, L, Z=None):
    """목소리 음높이 곡선을 같은 가사의 다른 자리와 겹쳐 본다(음절 끝 시각은 정렬이 짧게 잡아 줄째로). 다르고 조 밖이면 결함"""
    import librosa
    if Z is None:
        m = librosa.resample(v.mean(1).astype(np.float32), orig_sr=SR, target_sr=16000); f0, ok, _ = librosa.pyin(m, fmin=75, fmax=700, sr=16000, frame_length=1024, hop_length=160)
        Z = np.where(ok, librosa.hz_to_midi(np.where(np.isfinite(f0), f0, 100)), np.nan)
    Z = smooth(Z); g = Z[np.isfinite(Z)]; tune = np.median(g - np.round(g)); H = np.bincount((np.round(g - tune).astype(int) % 12), minlength=12)
    major = [0, 2, 4, 5, 7, 9, 11]; key = max(range(12), key=lambda r: sum(H[(r + s) % 12] for s in major)); scale = {(key + s) % 12 for s in major}
    st = sorted((q[0][1], k) for k, q in L.by.items()); nxt = {k: (st[i + 1][0] if i + 1 < len(st) else len(Z) / 100) for i, (_, k) in enumerate(st)}; out = []
    span = lambda k: (L.by[k][0][1] - .1, min(nxt[k] - .1, L.by[k][-1][2] + 1.5))
    for k, tw in L.tw.items():
        if not tw: continue
        a, b = span(k); i0, n = int(a * 100), int((b - a) * 100); far = np.full(n, np.inf)
        for j in tw:
            c, e = span(j); y = Z[int(c * 100):int(e * 100)]
            for i in range(n):
                z = Z[i0 + i]; w = y[max(0, i - 15):i + 16]; w = w[np.isfinite(w)]   # 앞뒤 0.15초 안에 닮은 음이 있으면 같은 선율
                if np.isfinite(z) and len(w): far[i] = min(far[i], np.abs((w - z + 6) % 12 - 6).min())
        bad = np.convolve((far >= .55) & (far < 9), np.ones(9) / 9, 'same') > .5
        if np.mean(bad) > .4: continue   # 줄 전체가 다르면 선율·조를 바꾼 것(마지막 후렴 조 올림)
        i = 0
        while i < n:
            if not bad[i]: i += 1; continue
            e = i
            while e < n and bad[e]: e += 1
            z = Z[i0 + i:i0 + e]; z = z[np.isfinite(z)]
            if len(z) >= 18:
                pc = float(np.median(z)); o = int(round(pc - tune)) % 12 not in scale or abs(pc - tune - round(pc - tune)) > .35; w = [q[0] for q in L.by[k] if q[1] <= (i0 + i) / 100 + .05]
                out.append(dict(kind='pitch', t=round((i0 + i) / 100, 2), size=round((e - i) / 100, 2), line=f'{L.T[k]} — 「{w[-1] if w else ""}」', level='결함' if o else '의심', why=f'같은 가사의 다른 자리와 음이 다름({(e - i) / 100:.1f}초){" · 조 밖" if o else " · 조 안이라 일부러 바꾼 선율일 수도"}'))
            i = e
    return [r for r in out if r['level'] == '결함'], key, [r for r in out if r['level'] != '결함']   # 조 안에서 다르게 부른 곳은 거의 일부러 바꾼 선율(「빈손」 4곳 · 「그만하고」 1곳, 두 분이 다 괜찮다고 들음) — 알리기만

def quiet(x):
    """조용한 대목의 크기 — 0.4초 크기 중 아래 25% (기타판처럼 LUFS는 같아도 크게 들리는 편곡을 잡는다)"""
    h = int(.4 * SR); r = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h // 2)]); q = db(r[db(r) > -50]); return float(np.percentile(q, 25))

def run(a):
    x = load(a.wav); D = len(x) / SR; F = frames(x); L = Lines(json.load(open(a.align, encoding='utf-8'))) if a.align else None; R = []
    if L and max((len(v) for v in L.by.values()), default=0) < 2: L = None   # 줄 단위로 줄여 적은 정렬 — 음절 비교 못 함
    b, d = tail_burst(x)
    if b > -60 and d > 12: R.append(dict(kind='end', t=round(D - .1, 2), size=round(d, 1), line='(끝)', level='결함', why=f'마지막 0.1초 고음 잡음 {b:.0f} dBFS — album_master.py --tail 2.5'))
    e = float(db(np.sqrt(np.mean(x[-int(.03 * SR):] ** 2))))
    if e > -45: R.append(dict(kind='end', t=round(D, 2), size=round(e, 1), line='(끝)', level='결함', why=f'소리가 남은 채({e:.0f} dBFS) 뚝 끊김 — --tail 2.5'))
    R += judge('click', clicks(F), L, 40); alt = []
    if a.vocal:
        v = load(a.vocal); R += judge('spike', spikes(frames(v)), L, 8)
        if L: q, key, alt = pitch(v, L); R += q
    I = dict(lufs=round(lufs(x), 1), tp=round(tpeak(x), 1), voice=round(voice(x), 1), quiet=round(quiet(x) - lufs(x), 1), sec=round(D, 2)); ref = []
    for f in a.ref:
        y = load(f); r = dict(name=os.path.basename(f), lufs=round(lufs(y), 1), voice=round(voice(y), 1), quiet=round(quiet(y) - lufs(y), 1)); ref.append(r)
        if I['voice'] - r['voice'] < -2.5: R.append(dict(kind='level', t=0, size=round(I['voice'] - r['voice'], 1), line='(전체)', level='의심', why=f'{r["name"]}보다 목소리 대역이 {r["voice"] - I["voice"]:.1f} dB 먹먹 — 이어 들으면 작게 들린다. EQ는 3 dB 안쪽, 안 되면 다시 뽑기'))
        if I['quiet'] - r['quiet'] > 1.5: R.append(dict(kind='level', t=0, size=round(I['quiet'] - r['quiet'], 1), line='(전체)', level='의심', why=f'조용한 대목이 {r["name"]}보다 {I["quiet"] - r["quiet"]:.1f} dB 큼 — 같은 LUFS로 맞추면 더 크게 들린다(album_lufs를 그만큼 낮게)'))
    if a.sections:
        T = {s['name']: s for s in json.load(open(a.sections, encoding='utf-8')).get('sections', [])}; g = lambda n: round(lufs(x[int(T[n]['start'] * SR):int(T[n]['end'] * SR)]), 1) if n in T and T[n]['end'] <= D + .5 else None
        I['sections'] = {n: g(n) for n in T if T[n]['end'] - T[n]['start'] > 2}; fc = I['sections'].get('final_chorus'); o = {n: I['sections'].get(n) for n in ('bridge', 'chorus2')}; o = {n: z for n, z in o.items() if z is not None}
        if fc is not None and o and fc < max(o.values()): R.append(dict(kind='peak', t=T['final_chorus']['start'], size=round(max(o.values()) - fc, 1), line='(마지막 후렴)', level='의심', why=f'마지막 후렴 {fc} < {max(o, key=o.get)} {max(o.values())} LUFS — section-gain.mjs final_chorus +{min(3, math.ceil(max(o.values()) - fc + .4))}'))
    R.sort(key=lambda r: (r['level'] != '결함', r['t']))
    print(f'{os.path.basename(a.wav)}  {mmss(D)} · {I["lufs"]} LUFS · 참 피크 {I["tp"]} dBTP · 목소리 또렷함 {I["voice"]} · 조용한 대목 {I["quiet"]}')
    print(f'견준 것: 같은 가사 줄 {sum(1 for v in L.tw.values() if v) if L else 0}개{" · 목소리 트랙 O" if a.vocal else " · 목소리 트랙 없음(뚝 소리·이상한 음은 못 잡음)"}')
    for r in R: print(f'  {"✗" if r["level"] == "결함" else "?"} {mmss(r["t"]):>8s} {r["kind"]:8s} {r["size"]:>5} 「{r["line"]}」 {r["why"]}')
    if alt: print(f'  · 조 안에서 다르게 부른 곳 {len(alt)}(고칠 것 아님): ' + ' · '.join(mmss(r['t']) for r in alt))
    if not R: print('  ✓ 걸린 것 없음')
    if a.clips and any(r['t'] for r in R):   # 의심 자리만 이어 붙인 한 파일(자리마다 앞뒤 2초, 사이 0.6초 쉼) — 귀로 볼 때
        os.makedirs(a.clips, exist_ok=True); P, at, T0 = [], 0., []
        for r in R:
            if not r['t']: continue
            i, j = int(max(0, r['t'] - 2) * SR), int(min(D, r['t'] + 1.5) * SR); c = x[i:j].copy(); n = min(len(c) // 4, SR // 50); w = np.linspace(0, 1, n)[:, None]; c[:n] *= w
            if j < len(x): c[-n:] *= w[::-1]
            r['clip_at'] = round(at + (r['t'] - i / SR), 1); P += [c, np.zeros((int(.6 * SR), x.shape[1]))]; at += len(c) / SR + .6
        f = os.path.join(a.clips, os.path.splitext(os.path.basename(a.wav))[0] + '-의심.wav'); sf.write(f, np.vstack(P), SR, subtype='PCM_16'); print(f'귀로 볼 조각: {f} ({at:.0f}초)')
    if a.json: json.dump(dict(info=I, ref=ref, vocal=bool(a.vocal), compared=bool(L), findings=R), open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('wav'); p.add_argument('--align'); p.add_argument('--vocal'); p.add_argument('--sections'); p.add_argument('--ref', nargs='*', default=[]); p.add_argument('--clips'); p.add_argument('--json')
    sys.stdout.reconfigure(encoding='utf-8'); run(p.parse_args())
