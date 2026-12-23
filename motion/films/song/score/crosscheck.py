# 악보 교차 확인 — 같은 노래의 다른 판(기타판 등)을 이 도구로 다시 듣고, 악보의 음·코드와 마디별로 비교한다 (관리자 2026-12-16 「이 버전으로 악보랑 크로스체크해봐」)
#   python crosscheck.py <곡 폴더> <다른 판 음원> <그 판의 lyrics-alignment.json> [이름]
#   → <곡 폴더>/score/crosscheck-<이름>.json · .md  (사람이 들어 볼 곳 목록)
# 세 귀로 본다: 악보(notes.json) · 원곡 목소리(analysis.npz f0) · 다른 판(이 음원을 pyin).
#   원곡과 다른 판이 같은 음인데 악보만 다르면 → 「악보 틀림 의심」(가장 먼저 들어 볼 곳)
#   다른 판만 다르면 → 「그 판이 바꿔 부름」(커버는 원곡과 조금 다를 수 있다 — 악보 기준은 원곡)
# 시각 맞추기: 두 판의 음절을 글자로 짝짓고(difflib), 그 사이 시각은 선형으로 잇는다(빠르기가 달라도 된다).
import sys, os, json, difflib
sys.stdout.reconfigure(encoding='utf-8')
import numpy as np, librosa

D, AUD, ALF = sys.argv[1:4]
NAME = sys.argv[4] if len(sys.argv) > 4 else os.path.splitext(os.path.basename(AUD))[0]
S = os.path.join(D, 'score')
N = json.load(open(os.path.join(S, 'notes.json'), encoding='utf-8'))
Z = np.load(os.path.join(S, 'analysis.npz'))
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
nm = lambda m: f'{NAMES[int(m) % 12]}{int(m) // 12 - 1}'
SR, HOP = 22050, 256

# 1) 악보의 음절(음절마다 첫 음)
syl, seen = [], set()
for n in N['notes']:
    k = (n['line'], n['si'])
    if k in seen or not n.get('syl'): continue
    seen.add(k); syl.append(n)

# 2) 다른 판의 음절 시각 (Suno 정렬 → 글자마다 고르게)
AL = json.load(open(ALF, encoding='utf-8'))['words']
oc = []
for k, w in enumerate(AL):
    s = w['word'].replace('\n', ' ').strip().replace(' ', '')
    if not s: continue
    end = max(w['end_s'], AL[k + 1]['start_s'] if k + 1 < len(AL) else w['end_s'])
    for i, c in enumerate(s): oc.append((c, w['start_s'] + (end - w['start_s']) * i / len(s)))

a = ''.join(n['syl'] for n in syl); b = ''.join(c for c, _ in oc)
pairs = []
for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
    for i in range(blk.size): pairs.append((blk.a + i, blk.b + i))
mt = {i: oc[j][1] for i, j in pairs}
xs = np.array([syl[i]['t'] for i, _ in pairs]); ys = np.array([oc[j][1] for _, j in pairs])
o = np.argsort(xs); xs, ys = xs[o], ys[o]
keep = np.concatenate([[True], np.diff(ys) > 0]); xs, ys = xs[keep], ys[keep]
warp = lambda t: float(np.interp(t, xs, ys, left=ys[0] - (xs[0] - t) * (ys[1] - ys[0]) / max(1e-3, xs[1] - xs[0]),
                                  right=ys[-1] + (t - xs[-1]) * (ys[-1] - ys[-2]) / max(1e-3, xs[-1] - xs[-2])))

# 3) 다른 판 음높이 (목소리+기타가 섞인 음원 — 목소리 음역 안에서 가장 센 줄기를 pyin이 잡는다; 확신 낮은 곳은 뺀다)
y, _ = librosa.load(AUD, sr=SR, mono=True)
yh = librosa.effects.harmonic(y)
f0, vf, vp = librosa.pyin(yh, fmin=80, fmax=900, sr=SR, frame_length=2048, hop_length=HOP)
ft = librosa.times_like(f0, sr=SR, hop_length=HOP)
om = 69 + 12 * np.log2(f0 / 440.0)
def med(times, mid, t0_, t1_, pr=None):
    m = (times >= t0_) & (times < t1_) & ~np.isnan(mid)
    if pr is not None: m &= pr > 0.35
    return float(np.median(mid[m])) if m.sum() >= 3 else None
zm = 69 + 12 * np.log2(Z['f0'] / 440.0)

rows = []
for i, n in enumerate(syl):
    if i not in mt: continue
    nx = syl[i + 1]['t'] if i + 1 < len(syl) else n['e']
    dur = min(n['e'], nx) - n['t']
    o0 = mt[i]; o1 = mt.get(i + 1, o0 + dur)
    o1 = min(o1, o0 + max(dur, .12) * 1.5)
    g = med(ft, om, o0 + .03, max(o0 + .1, o1 - .02), vp)
    r = med(Z['ft'], zm, n['t'] + .03, max(n['t'] + .1, min(n['e'], nx) - .02), Z['vprob'])
    rows.append({'pos': n['pos'], 'syl': n['syl'], 'line': n['line'], 'score': n['midi'], 'orig': r, 'other': g, 'guess': n.get('guess')})
pc = lambda x, ref: None if x is None else ((round(x) - ref + 6) % 12) - 6      # 옥타브 무시, 반음 차
# 조가 다르면(다른 판이 조를 옮겼으면) 그만큼 빼고 본다
shift = int(np.median([pc(r['other'], r['score']) for r in rows if r['other'] is not None]))
for r in rows:
    r['d_other'] = None if r['other'] is None else pc(r['other'] - shift, r['score'])
    r['d_orig'] = pc(r['orig'], r['score'])
heard = [r for r in rows if r['d_other'] is not None]
agree = sum(1 for r in heard if r['d_other'] == 0)
susp = [r for r in heard if r['d_other'] != 0 and r['d_orig'] is not None and abs(pc(r['orig'], round(r['other'] - shift))) == 0]   # 원곡 = 다른 판 ≠ 악보
cover = [r for r in heard if r['d_other'] != 0 and r not in susp and r['d_orig'] == 0]                                               # 원곡 = 악보 ≠ 다른 판
unsure = [r for r in heard if r['d_other'] != 0 and r not in susp and r not in cover]

# 4) 코드 — 악보의 반 마디 코드 구간을 다른 판 시각으로 옮겨, 그 구간 chroma에 가장 맞는 3화음과 비교
TPL = {}
for root in range(12):
    for q, iv in (('', (0, 4, 7)), ('m', (0, 3, 7))):
        v = np.zeros(12); v[[(root + k) % 12 for k in iv]] = [1, .8, .8]; TPL[NAMES[root] + q] = v / np.linalg.norm(v)
ch = librosa.feature.chroma_cqt(y=yh, sr=SR, hop_length=HOP); ct = librosa.times_like(ch, sr=SR, hop_length=HOP)
per = 60 / N['bpm']; t0 = N['t0']
def best(v):
    v = v / (np.linalg.norm(v) + 1e-9); sc = {k: float(t @ v) for k, t in TPL.items()}; k = max(sc, key=sc.get); return k, sc
crows = []
CH = N['chords']
for k, (bb, c) in enumerate(CH):
    be = CH[k + 1][0] if k + 1 < len(CH) else bb + 4
    s0, s1 = warp(t0 + bb * per), warp(t0 + be * per)
    m = (ct >= s0) & (ct < s1)
    if m.sum() < 4: continue
    sh = NAMES[(NAMES.index(c.rstrip('m')) + shift) % 12] + ('m' if c.endswith('m') else '')
    k2, sc = best(ch[:, m].mean(axis=1))
    ok = k2 == sh or sc[sh] >= sc[k2] - .03
    bar = int(bb // 4) + 1
    crows.append({'bar': bar, 'beat': bb % 4 + 1, 'score': c, 'other': k2, 'other_in_key': NAMES[(NAMES.index(k2.rstrip('m')) - shift) % 12] + ('m' if k2.endswith('m') else ''), 'ok': ok})
cbad = [r for r in crows if not r['ok']]

res = {'other': NAME, 'audio': os.path.basename(AUD), 'key_shift_semitones': shift, 'syllables_matched': len(mt), 'syllables_total': len(syl),
       'pitch_heard': len(heard), 'pitch_agree': agree, 'score_suspect': susp, 'cover_differs': cover, 'unclear': unsure,
       'chords_checked': len(crows), 'chords_agree': len(crows) - len(cbad), 'chords_differ': cbad}
json.dump(res, open(os.path.join(S, f'crosscheck-{NAME}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=float)
L = [f'# 악보 교차 확인 — {NAME}', '', f'음절 짝지음 {len(mt)}/{len(syl)} · 조 차이 {shift:+d}반음',
     f'음: 들린 {len(heard)}음절 중 악보와 같음 {agree} ({agree * 100 // max(1, len(heard))}%)',
     f'코드: {len(crows)}구간 중 같음 {len(crows) - len(cbad)} ({(len(crows) - len(cbad)) * 100 // max(1, len(crows))}%)', '',
     '## 1. 악보 틀림 의심 — 원곡 목소리와 이 판이 같은 음인데 악보만 다름 (먼저 들어 볼 곳)', '| 마디.박 | 음절 | 악보 | 원곡·이 판 |', '|---|---|---|---|']
L += [f"| {r['pos']} | {r['syl']} | {nm(r['score'])} | {nm(round(r['orig']))} |" for r in susp]
L += ['', '## 2. 코드가 다르게 들린 곳 (이 판 기준 — 커버는 코드를 바꾸기도 한다)', '| 마디 | 박 | 악보 | 이 판 |', '|---|---|---|---|']
L += [f"| {r['bar']} | {r['beat']:g} | {r['score']} | {r['other_in_key']} |" for r in cbad]
L += ['', f'## 3. 이 판만 다르게 부름 {len(cover)}곳 · 판단 어려움 {len(unsure)}곳 — json에']
open(os.path.join(S, f'crosscheck-{NAME}.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print(json.dumps({k: (len(v) if isinstance(v, list) else v) for k, v in res.items()}, ensure_ascii=False))
