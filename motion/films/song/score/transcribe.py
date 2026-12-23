# 악보 2단계 — 음절마다 음 하나(길게 끄는 곳은 여러 음), 박자 격자에 맞추고, 반 마디마다 코드
#   python transcribe.py <곡 폴더> [--transpose N]   (analyze.py 먼저)
#   → <곡 폴더>/score/notes.json (음·가사·시각 — 사람이 고칠 곳은 fixes.json) · melody.musicxml
# 음절 시각 = lyrics-alignment.json (Suno 정렬), 음높이 = 목소리 트랙 pyin, 박자 = analysis.npz 격자.
# 자동 채보는 초안이다 — 반주자가 원곡과 같이 들으며 확인한다(check.wav).
import sys, os, json, re
import numpy as np
from music21 import clef, stream, note, meter, key, tempo, harmony, metadata, expressions, layout, pitch as m21pitch, duration as m21dur

D = sys.argv[1]
TR = int(sys.argv[sys.argv.index('--transpose') + 1]) if '--transpose' in sys.argv else 0
OUT = os.path.join(D, 'score')
Z = np.load(os.path.join(OUT, 'analysis.npz'))
T = json.load(open(os.path.join(D, 'theme-song.json'), encoding='utf-8'))
# 곡 제목은 song.json title이 정본(theme-song.json title은 설계 때 이름)
if os.path.exists(os.path.join(D, 'song.json')): T['title'] = json.load(open(os.path.join(D, 'song.json'), encoding='utf-8')).get('title') or T['title']
AL = json.load(open(os.path.join(D, 'lyrics-alignment.json'), encoding='utf-8'))['words']
FIX = json.load(open(os.path.join(OUT, 'fixes.json'), encoding='utf-8')) if os.path.exists(os.path.join(OUT, 'fixes.json')) else {}
t0, P = float(Z['t0']), float(Z['period'])
beat = lambda t: (t - t0) / P
ft, f0, vprob = Z['ft'], Z['f0'], Z['vprob']
midi = 69 + 12 * np.log2(f0 / 440.0)
ok = ~np.isnan(midi) & (vprob > 0.25)
tune = float(np.median((midi[ok] - np.round(midi[ok]))))  # 곡 전체 음정 치우침
midi = midi - tune

# 음절 목록 — 줄은 부른 순서(mv-lyrics.json: 줄 글과 시각 a–b), 음절 시각은 Suno 정렬에서 고른다.
# 정렬은 같은 줄을 두 번 잡거나 몇 음절을 한 덩어리로 묶는다 → 줄 안에서 글자가 같은 후보 가운데
# 음절 사이가 고르게 벌어지는 조합(동적 계획법, log 간격 합 최대)을 고르고, 못 찾은 음절은 사이를 나눈다.
import librosa
chars = []
for k, w in enumerate(AL):
    s = w['word'].replace('\n', ' ').strip().replace(' ', '')
    if not s: continue
    end = max(w['end_s'], AL[k + 1]['start_s'] if k + 1 < len(AL) else w['end_s'])
    for i, c in enumerate(s):
        chars.append((c, w['start_s'] + (end - w['start_s']) * i / len(s)))
MV = json.load(open(os.path.join(D, 'mv-lyrics.json'), encoding='utf-8'))
TRK = [str(x) for x in Z['tracks']]
voc, _sr = librosa.load(os.path.join(D, 'audio', TRK[0]), sr=22050, mono=True)
ons = librosa.onset.onset_detect(y=voc, sr=22050, hop_length=256, units='time', backtrack=False)
syl = []
for li, L in enumerate(MV):
    want = [c for c in L['text'] if not c.isspace()]
    cand = [[t for (c, t) in chars if c == w and L['a'] - 0.15 <= t < L['b']] for w in want]
    # DP: best[i][j] = (점수, 앞 고른 것)
    NEG = -1e9; best = [dict() for _ in want]
    for i, cs in enumerate(cand):
        for t in cs:
            if i == 0: best[i][t] = (0.0, None); continue
            # 앞 음절이 비었으면 건너뛰기(벌점)
            opts = [(v[0] + np.log(max(t - tp, 1e-3)), tp) for tp, v in best[i - 1].items() if t - tp > 0.04]
            if opts: best[i][t] = max(opts)
        if i > 0 and not best[i] and best[i - 1]:  # 이 음절 후보 없음 → 앞 것을 그대로 넘기고 나중에 나눈다
            best[i] = {tp: (v[0] - 2, ('skip', tp)) for tp, v in best[i - 1].items()}
    times = [None] * len(want)
    if best[-1]:
        t = max(best[-1], key=lambda x: best[-1][x][0] + np.log(max(L['b'] - x, 1e-3)))
        for i in range(len(want) - 1, -1, -1):
            v = best[i][t]
            if isinstance(v[1], tuple): times[i] = None; t = v[1][1]; continue
            times[i] = t; t = v[1]
    # 빈 곳은 앞뒤 사이를 고르게
    known = [i for i, t in enumerate(times) if t is not None]
    if not known: times = list(np.linspace(L['a'], L['b'] - 0.3, len(want), endpoint=False)); known = list(range(len(want)))
    for i in range(len(want)):
        if times[i] is None:
            p = max([k for k in known if k < i], default=None); q = min([k for k in known if k > i], default=None)
            ta = times[p] if p is not None else L['a']; tb = times[q] if q is not None else L['b'] - 0.2
            ia = p if p is not None else -1; ib = q if q is not None else len(want)
            times[i] = ta + (tb - ta) * (i - ia) / (ib - ia)
    # 목소리가 실제로 시작하는 곳(온셋)에 붙인다(±0.09 s)
    for i, t in enumerate(times):
        j = np.argmin(np.abs(ons - t))
        if abs(ons[j] - t) <= 0.09: times[i] = float(ons[j])
    for i, w in enumerate(want):
        syl.append({'s': w, 't': float(times[i]), 'e': float(times[i]) + 0.1, 'line_start': i == 0, 'line': li, 'si': i})
syl.sort(key=lambda x: x['t'])

def runs(a, b):
    """[a,b] 안의 안정된 음 덩어리들 [(시작, 끝, 음)]"""
    i, j = np.searchsorted(ft, a), np.searchsorted(ft, b)
    if j - i < 3: return []
    m, k = midi[i:j], ok[i:j]
    r = np.where(k, np.round(m), np.nan)
    out, cur = [], None
    for x, tt in zip(r, ft[i:j]):
        if np.isnan(x):
            if cur: out.append(cur); cur = None
            continue
        if cur and cur[2] == x: cur[1] = tt
        else:
            if cur: out.append(cur)
            cur = [tt, tt, x]
    if cur: out.append(cur)
    # 짧은 덩어리(꾸밈·미끄러짐)는 옆에 붙인다
    out = [o for o in out if o[1] - o[0] >= 0.06] or out
    merged = []
    for o in out:
        if merged and (o[1] - o[0] < 0.11 or merged[-1][2] == o[2]):
            if merged[-1][2] == o[2] or o[1] - o[0] < 0.11: merged[-1][1] = o[1]; continue
        merged.append(list(o))
    # 첫 덩어리가 짧은 올려 대기(스쿱)면 다음 음으로
    if len(merged) > 1 and merged[0][1] - merged[0][0] < 0.14: merged[1][0] = merged[0][0]; merged = merged[1:]
    # 끝에서 짧게 떨어지는 소리는 버린다
    if len(merged) > 1 and merged[-1][1] - merged[-1][0] < 0.16: merged = merged[:-1]
    return merged

def voiced_end(a, limit):
    i = np.searchsorted(ft, a); dt = ft[1] - ft[0]
    while i < len(ft) and ft[i] < limit and not ok[i]: i += 1   # 자음 등 무성으로 시작하면 첫 유성까지
    last = ft[i] if i < len(ft) else a; gap = 0
    while i < len(ft) and ft[i] < limit:
        if ok[i]: last = ft[i]; gap = 0
        else:
            gap += 1
            if gap * dt > 0.2: break
        i += 1
    return last

notes = []
for n, x in enumerate(syl):
    nxt = syl[n + 1]['t'] if n + 1 < len(syl) else x['t'] + 3
    end = min(nxt, voiced_end(x['t'], min(nxt, x['t'] + 6)) + 0.03)
    R = runs(x['t'] - 0.02, end)
    if not R:  # 소리를 못 잡은 음절 — 앞 음 높이로 두고 표시
        notes.append({'syl': x['s'], 't': x['t'], 'e': max(end, x['t'] + 0.2), 'midi': notes[-1]['midi'] if notes else 71, 'guess': True, 'line_start': x['line_start'], 'first': True, 'line': x['line'], 'si': x['si']})
        continue
    for k, (a, b, m) in enumerate(R):
        notes.append({'syl': x['s'] if k == 0 else '', 't': x['t'] if k == 0 else a, 'e': b, 'midi': int(m), 'line_start': x['line_start'] and k == 0, 'first': k == 0, 'line': x['line'], 'si': x['si']})

# 옥타브 확인 — pyin은 숨 섞인 소리에서 한 옥타브 아래(가끔 위)를 잡는다. 배음 비교는 반주·잔향 때문에 믿기 어려워
# 노래의 짜임으로 고친다: (1) 같은 줄(lyrics.json sung의 같은 id)·나란한 구간(1절↔2절, 프리1↔프리2)의 줄 가운데값을 맞추고
# (2) 줄 안에서 앞뒤 음과 9반음 넘게 튀는 음은 ±12가 5반음 안이면 옮긴다.
SUNG = json.load(open(os.path.join(D, 'lyrics.json'), encoding='utf-8'))['sung']
def sec_of(t):
    for z in T['sections']:
        if z['start'] - 0.6 <= t < z['end']: return z['name']
    return None
lines = {}
for x in notes: lines.setdefault(x['line'], []).append(x)
info = {}
for l, xs in lines.items():
    if l is None: continue
    sec = sec_of(xs[0]['t']); idx = sum(1 for k, v in info.items() if v['sec'] == sec)
    info[l] = {'sec': sec, 'idx': idx, 'id': SUNG[l] if l < len(SUNG) else None, 'med': float(np.median([x['midi'] for x in xs if not x.get('guess')] or [x['midi'] for x in xs]))}
PAR = {'verse2': 'verse1', 'pre2': 'pre1', 'chorus2': 'chorus1'}
def parallels(l):
    v = info[l]
    return [k for k, w in info.items() if k != l and ((w['id'] == v['id'] and v['id']) or (PAR.get(v['sec']) == w['sec'] and w['idx'] == v['idx']) or (PAR.get(w['sec']) == v['sec'] and w['idx'] == v['idx']))]
octfix = 0
# (1) 나란한 줄보다 한 옥타브쯤 낮게 잡힌 음은 올린다(pyin은 아래로 틀리는 일이 많다 — 위로는 옮기지 않음)
for l in info:
    pr = parallels(l)
    if not pr: continue
    ref = float(np.median([info[k]['med'] for k in pr]))
    for x in lines[l]:
        if ref - x['midi'] >= 9 and abs(ref - x['midi'] - 12) <= 6: x['midi'] += 12; x['oct'] = '+12(나란한 줄)'; octfix += 1
# (2) 소리를 못 잡은 음절은 나란한 줄의 같은 음절 음을 빌린다
borrowed = 0
for l in info:
    for x in lines[l]:
        if not x.get('guess'): continue
        for k in parallels(l):
            y = next((y for y in lines[k] if y['first'] and y['si'] == x['si'] and not y.get('guess')), None)
            if y: x['midi'] = y['midi']; x['guess'] = 'borrowed'; borrowed += 1; break
for l, xs in lines.items():
    ms = [x['midi'] for x in xs]
    for i, x in enumerate(xs):
        nb = [m for k, m in enumerate(ms) if k != i and abs(k - i) <= 3]
        if len(nb) < 2: continue
        ref = float(np.median(nb)); d = ref - x['midi']
        if abs(d) >= 9 and abs(d - 12 * np.sign(d)) <= 5:
            x['midi'] += int(12 * np.sign(d)); ms[i] = x['midi']; x['oct'] = f"{int(12*np.sign(d)):+d}"; octfix += 1

# 박자 격자에 맞추기 (16분음표), 겹치면 뒤 음을 민다
Q = 0.25
for x in notes:
    bt = beat(x['t']); q8 = round(bt * 2) / 2
    x['b'] = q8 if abs(bt - q8) <= 0.13 else round(bt / Q) * Q   # 8분음표 자리를 먼저(읽기 쉽게), 분명히 어긋날 때만 16분
for i in range(1, len(notes)):
    if notes[i]['b'] <= notes[i - 1]['b']: notes[i]['b'] = notes[i - 1]['b'] + Q
for i, x in enumerate(notes):
    e = round(beat(x['e']) / Q) * Q
    nb = notes[i + 1]['b'] if i + 1 < len(notes) else e + 4
    if nb - x['b'] <= 1.0: e = nb                     # 가까우면 다음 음까지 잇는다(레가토)
    e = min(max(e, x['b'] + Q), nb)
    # 8분음표 격자로 끝을 다듬어 읽기 쉽게
    e8 = round(e * 2) / 2
    if e8 > x['b'] and e8 <= nb: e = e8
    x['d'] = e - x['b']

# 사람이 고친 것 (fixes.json: {"<마디>.<박>": {"midi":…, "d":…, "syl":…}} 또는 "drop")
for x in notes:
    k = f"{int(x['b'] // 4) + 1}.{x['b'] % 4 + 1:g}"
    x['pos'] = k
    if k in FIX:
        if FIX[k] == 'drop': x['drop'] = True
        else: x.update({kk: vv for kk, vv in FIX[k].items() if kk != 'why'})
notes = [x for x in notes if not x.get('drop')]

# 코드 — 반 마디(2박)마다 MR chroma를 3화음 틀에 맞춘다, 조성 안의 화음을 조금 더 믿는다
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
KEY_PC = NAMES.index(re.match(r'([A-G]#?)', T['key'].replace('Db','C#').replace('Eb','D#').replace('Gb','F#').replace('Ab','G#').replace('Bb','A#')).group(1))
if 'minor' in T['key'].lower(): KEY_PC = (KEY_PC + 3) % 12   # 단조는 나란한 장조의 화음으로
DIA = {(KEY_PC + i) % 12: q for i, q in [(0, ''), (2, 'm'), (4, 'm'), (5, ''), (7, ''), (9, 'm')]}
tmpl = []
for r in range(12):
    for q, iv in [('', (0, 4, 7)), ('m', (0, 3, 7))]:
        v = np.zeros(12); v[[(r + i) % 12 for i in iv]] = 1; v[r] += 0.3
        tmpl.append((r, q, v / np.linalg.norm(v)))
ct, ch, bs = Z['ct'], Z['chroma'], Z['bass']
def seg(t_a, t_b, M):
    i, j = np.searchsorted(ct, t_a), np.searchsorted(ct, t_b)
    return M[:, i:j].mean(axis=1) if j > i else np.zeros(12)
bars = int(beat(T['duration_s']) // 4) + 1
# 베이스 트랙이 또렷하면 그 음을 근음으로(이 곡처럼 팝은 베이스가 근음을 친다), 화음 종류는 조성 안의 것(B: B · C#m · D#m · E · F# · G#m).
# 베이스가 쉬는 곳만 반주 chroma 틀 맞추기로.
bass_y, _ = librosa.load(os.path.join(D, 'audio', TRK[3] or TRK[1]), sr=22050, mono=True)
if not TRK[3]: bass_y = librosa.effects.harmonic(bass_y)  # 베이스 트랙이 없으면 반주 전체(낮은 음 chroma는 analysis.npz bass)
brms = librosa.feature.rms(y=bass_y, hop_length=256)[0]; brt = librosa.times_like(brms, sr=22050, hop_length=256)
BTHR = 0.25 * float(np.percentile(brms, 90))
def half_chord(a, z):
    i, j = np.searchsorted(brt, a), np.searchsorted(brt, z)
    bb = seg(a + 0.05, z - 0.05, bs); c = seg(a + 0.05, z - 0.05, ch)
    if j > i and float(np.median(brms[i:j])) > BTHR and bb.max() > 0.5:
        r = int(np.argmax(bb))
        if r in DIA: return NAMES[r] + DIA[r]
        # 조성 밖 근음은 베이스가 잠깐 비는 곳의 잡음일 때가 많다 → 반주 chroma로(조성 안을 더 믿는다)
    if c.sum() < 1e-6: return None
    c = c / (np.linalg.norm(c) + 1e-9)
    sc = [(float(v @ c) + (0.15 if DIA.get(r) == q else 0), r, q) for r, q, v in tmpl]
    _, r, q = max(sc); return NAMES[r] + q
chords = []
for b in range(bars):
    h = [half_chord(t0 + P * (b * 4 + k * 2), t0 + P * (b * 4 + k * 2 + 2)) for k in range(2)]
    if h[0] and h[1] and h[0] != h[1]: chords += [(b * 4, h[0]), (b * 4 + 2, h[1])]
    elif h[0] or h[1]: chords.append((b * 4, h[0] or h[1]))
# 같은 코드가 이어지면 처음만 적는다
clean = []
for o, c in chords:
    if not clean or clean[-1][1] != c: clean.append((o, c))
chords = clean

# 구간 표시
LAB = {'intro': '전주', 'verse1': '1절', 'pre1': '', 'chorus1': '후렴', 'interlude1': '간주', 'interlude': '간주', 'interlude2': '간주', 'verse3': '3절', 'pre3': '', 'chorus3': '후렴', 'instrumental': '간주', 'verse2': '2절', 'pre2': '', 'chorus2': '후렴', 'bridge': '브리지', 'final_chorus': '마지막 후렴', 'outro': '후주'}
marks = [(max(0, round(beat(s['start']) / 4) * 4), LAB.get(s['name'], s['name'])) for s in T['sections'] if LAB.get(s['name'], '')]

# 악보
def transpose_name(nm, n):
    if not n: return nm
    def one(p):
        m = re.match(r'([A-G]#?)(.*)', p); i = (NAMES.index(m.group(1)) + n) % 12
        return SHARPS[i] + m.group(2)
    return '/'.join(one(p) for p in nm.split('/'))
SHARPS = NAMES
FLAT_KEYS = {5, 10, 3, 8, 1}  # F Bb Eb Ab Db
key_pc = (KEY_PC + TR) % 12
if key_pc in FLAT_KEYS: SHARPS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

sc = stream.Score()
md = metadata.Metadata(); md.title = T['title']; md.composer = '작사 한눈에 보는 성경 이야기 · 곡 Suno(AI)'
sc.insert(0, md)
p = stream.Part(); p.partName = '노래'
p.insert(0, clef.Treble8vbClef())  # 남성 노래 — 높은음자리표에 8(한 옥타브 낮게 소리 남)
p.insert(0, meter.TimeSignature('4/4'))
p.insert(0, key.Key(SHARPS[key_pc].replace('b', '-')))
# 빠르기는 머리글(♩=…)에 — 악보 위에 두면 첫 코드·구간 이름과 포개진다
for x in notes:
    n = note.Note(); n.pitch = m21pitch.Pitch(midi=x['midi'] + TR)
    spell = SHARPS[(x['midi'] + TR) % 12]
    n.pitch.name = spell.replace('b', '-'); n.pitch.octave = (x['midi'] + TR) // 12 - 1 if spell != 'B#' else None
    n.quarterLength = x['d']
    if x['syl']: n.lyric = x['syl']
    p.insert(x['b'], n)
# 후주는 2마디만 적는다(나머지는 코드 악보의 후주 줄 — 빈 마디 열 개로 한 장을 쓰지 않게)
STOP = (int((notes[-1]['b'] + notes[-1]['d']) // 4) + 3) * 4
for o, c in [z for z in chords if z[0] < STOP]:
    try: p.insert(o, harmony.ChordSymbol(transpose_name(c, TR).replace('b', '-').replace('m', 'm') if False else transpose_name(c, TR).replace('Db', 'D-').replace('Eb', 'E-').replace('Gb', 'G-').replace('Ab', 'A-').replace('Bb', 'B-')))
    except Exception as e: print('코드 건너뜀', c, e)
for o, lab in marks:
    if o < STOP: p.insert(o, expressions.RehearsalMark(lab))
p.makeRests(fillGaps=True, inPlace=True, timeRangeFromBarDuration=True)
pm = p.makeMeasures()
pm.makeTies(inPlace=True)
pm.makeAccidentals(inPlace=True, cautionaryNotImmediateRepeat=False)
PER = int(os.environ.get('BARS_PER_LINE', 2))   # 한 줄에 마디 몇 개 — 16분음표·가사가 촘촘해 2(3이면 가사가 겹침)
starts = sorted({int(o // 4) for o, _ in marks})   # 구간 첫 마디에서 새 줄
last = 0
for i, m in enumerate(pm.getElementsByClass('Measure')):
    if i in starts: last = i
    if i and (i in starts or (i - last) % PER == 0): m.insert(0, layout.SystemLayout(isNew=True))
sc.insert(0, pm)
fn = os.path.join(OUT, f"melody{'' if not TR else f'-t{TR:+d}'}.musicxml")
sc.write('musicxml', fp=fn)

json.dump({'_about': '자동 채보 초안 — 음절마다 음, b = 1마디 첫 박부터 센 박(4분음표), pos = 마디.박. 고칠 것은 fixes.json에', 't0': t0, 'bpm': 60 / P, 'tuning_cents': round(tune * 100),
           'notes': [{k: (round(v, 3) if isinstance(v, float) else v) for k, v in x.items()} for x in notes], 'chords': chords, 'marks': marks},
          open(os.path.join(OUT, 'notes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def chord_at(b):
    c = None
    for o, x in chords:
        if o <= b: c = x
        else: break
    return c
def tones(c):
    r = NAMES.index(re.match(r'([A-G]#?)', c).group(1)); return {r, (r + (3 if re.match(r'[A-G]#?m', c) else 4)) % 12, (r + 7) % 12}
fit = [0, 0]
for x in notes:
    if x['d'] < 0.75: continue
    c1, c2 = chord_at(x['b']), chord_at(x['b'] + 0.5)   # 박 앞당김(당김음)은 다음 코드로도 본다
    if not c1: continue
    fit[1] += 1; fit[0] += (x['midi'] % 12) in (tones(c1) | (tones(c2) if c2 else set()))
# 맞음 검사 2: 채보한 음(박 격자 위 시각)과 목소리 음높이가 같은 반음인 비율(유성 프레임)
hit = tot = 0
for x in notes:
    a_, z_ = t0 + P * x['b'], t0 + P * (x['b'] + x['d'])
    i, j = np.searchsorted(ft, a_), np.searchsorted(ft, z_)
    m = midi[i:j][ok[i:j]]
    tot += len(m); hit += int(np.sum(np.abs(m - x['midi']) <= 0.6))
if '--check' in sys.argv:
    import subprocess, soundfile as sf
    sr = 22050; out = np.zeros(int((T['duration_s'] + 2) * sr))
    for x in notes:
        a_, z_ = t0 + P * x['b'], t0 + P * (x['b'] + x['d']); n0, n1 = int(a_ * sr), int(z_ * sr)
        tt = np.arange(n1 - n0) / sr; f = 440 * 2 ** ((x['midi'] - 69) / 12)
        env = np.minimum(1, np.minimum(tt / 0.02, (tt[-1] - tt + 1e-9) / 0.05)) if len(tt) else tt
        out[n0:n1] += 0.25 * env * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt))
    v = voc[:len(out)]; out[:len(v)] += 0.5 * v
    st = np.stack([out, out], 1); st /= max(1e-9, np.abs(st).max()) / 0.9
    wav = os.path.join(OUT, 'check.wav'); sf.write(wav, st, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-b:a', '160k', os.path.join(OUT, 'check.mp3')]); os.remove(wav)
ms = [x['midi'] for x in notes]
print(json.dumps({'octave_fixed': octfix, 'borrowed': borrowed, 'notes': len(notes), 'syllables': len(syl), 'guessed': sum(1 for x in notes if x.get('guess')), 'melisma_notes': sum(1 for x in notes if not x['first']),
                  'range': [m21pitch.Pitch(midi=min(ms) + TR).nameWithOctave, m21pitch.Pitch(midi=max(ms) + TR).nameWithOctave], 'tuning_cents': round(tune * 100),
                  'chords': len(chords), 'long_notes_on_chord': f'{fit[0]}/{fit[1]}', 'pitch_match': f'{100*hit/max(tot,1):.0f}%', 'bars': bars, 'out': fn}, ensure_ascii=False))
