// 「kingdom」 음악이 주인공인 자리 W1–W5 — 관리자 #166 "일단 1 하고" (2026-12-06), 계획 sound/plan-shorts-music.md 2절 · .json music_windows.
// 해설은 이미 녹음돼 있어(sound/voice, place.json) script-retime은 쓰지 않는다 — 음절로 다시 매기면 녹음된 줄 시각이 모두 바뀐다.
// 대신 창마다 그 줄 뒤의 모든 `at`을 같은 만큼 민다(10d 시각 규칙은 창 밖에서 그대로). place.json `at`도 같은 양만큼 민다.
//   W1 N09 뒤(제목 시퀀스) +14.4 — T1은 밀지 않고 31.0에 둠(N09 목소리 끝 23.4 + 7.6; 크레인 12 s는 film.html B1W)
//   W2 Q115 뒤(통곡 골목)  +4.0 — Q115.hold 11.4 → 15.4(bw-rooster-p1.js HOLDS.Q115도)
//   W3 Q14a 뒤(휘장)       +12.2
//   W4 N168 뒤(7부 해돋이)  +13.1 — L110·Q132(화면 글자)도 함께 뒤로
//   W5 Q2 뒤(끝 화면)       +17.2 — 줄은 그대로(E1 끝 화면이 Q2 뒤 8.7 s에 그대로 뜸), 길이(dur)만 늘림 → 끝 화면 5 → 22.3 s
//   node motion/films/kingdom/rounds/script-10e-spec.mjs [--dry]
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), F = join(HERE, '..', 'script.json'), FP = join(HERE, '..', 'sound', 'place.json');
const dry = process.argv.includes('--dry');
const raw = readFileSync(F, 'utf8'), s = JSON.parse(raw), rawP = readFileSync(FP, 'utf8'), p = JSON.parse(rawP);

const WINDOWS = [
 { id: 'W1', after: 'N09', add: 14.4, set: { T1: 31.0 } },
 { id: 'W2', after: 'Q115', add: 4.0, hold: 15.4 },
 { id: 'W3', after: 'Q14a', add: 12.2 },
 { id: 'W4', after: 'N168', add: 13.1 },
 { id: 'W5', after: 'Q2', add: 17.2, durOnly: true },
];
const DUR_FROM = 1130, DUR_TO = 1191;   // 1130 + 60.9 = 1190.9 → 1191(19:51, 프레임 35,730)

if (s.dur !== DUR_FROM) throw new Error(`script.json dur ${s.dur} — 이미 적용했나? (${DUR_FROM}이어야 함)`);
const byId = Object.fromEntries(s.lines.map(l => [l.id, l]));
for (const w of WINDOWS) if (!byId[w.after]) throw new Error('없는 id: ' + w.after);
const old = Object.fromEntries(s.lines.map(l => [l.id, l.at]));
const shift = at => WINDOWS.filter(w => !w.durOnly && at > old[w.after] + .001).reduce((a, w) => a + w.add, 0);
const sets = Object.assign({}, ...WINDOWS.map(w => w.set || {}));

for (const l of s.lines) { l.at = +(sets[l.id] ?? l.at + shift(l.at)).toFixed(1); }
for (const w of WINDOWS) if (w.hold != null) byId[w.after].hold = w.hold;
s.dur = DUR_TO;
// order must not change (script-retime and the page sort by `at`)
for (let i = 1; i < s.lines.length; i++) if (s.lines[i].at < s.lines[i - 1].at) throw new Error('순서 바뀜: ' + s.lines[i - 1].id + ' ' + s.lines[i].id);

// place.json: the recorded takes move with their lines (same shift, keyed by id; T1 has no voice)
let moved = 0;
for (const [id, at] of Object.entries(p.at)) { if (old[id] == null) throw new Error('place.json에만 있는 id: ' + id); const nw = +(at + shift(old[id])).toFixed(1); if (nw !== at) moved++; p.at[id] = nw; }
p.dur = DUR_TO;

for (const w of WINDOWS) { const a = byId[w.after], nx = s.lines[s.lines.indexOf(a) + 1];
  console.log(`${w.id} ${w.after} ${old[w.after]} → ${a.at}${w.hold ? ` (hold ${w.hold})` : ''} · 다음 ${nx ? nx.id + ' ' + old[nx.id] + ' → ' + nx.at : 'END'}`); }
console.log(`T1 ${old.T1} → ${byId.T1.at} · C14 ${old.C14} → ${byId.C14.at} · E1 ${old.E1} → ${byId.E1.at} · dur ${DUR_FROM} → ${s.dur} · place.json ${moved}줄 이동`);
if (!dry) {
  writeFileSync(F, JSON.stringify(s, null, 1) + (raw.endsWith('\n') ? '\n' : ''));
  writeFileSync(FP, JSON.stringify(p, null, 1) + (rawP.endsWith('\n') ? '\n' : ''));
}
