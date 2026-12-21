// 가사 자막 파일 — 영상마다 · 언어마다 .vtt (가사 시각 mv-lyrics.json + 줄 id lyrics.json sung + 번역 i18n/<code>.json lines)
//   node motion/films/song/captions.mjs <film> [code…]   → motion/out/<work>/captions/<영상>/<code>.vtt   (영상 = single · loop · short-<이름> · vfull)
//   node motion/films/song/captions.mjs <film>@<판> [code…] → …/captions/<판>/<code>.vtt (기타 버전 등 — 그 판의 가사 시각 versions/<판>/mv-lyrics.json)
// vfull(세로 전곡)은 build.mjs vfull과 같은 창 [a, b]를 같은 식으로 계산한다(전주 40 %·후주 60 %, MAX 179.5 s) — 식을 바꾸면 둘 다 바꾼다.
// (관리자 2026-12-17 「한국버전에는 언어 자막 넣어주고」 — 기타 버전·세로 전곡이 자막 도구 밖에 있어 관문에 9개 남아 있었다)
// 한국어(ko)도 만든다: 화면에 새긴 가사는 검색이 못 읽는다 — 자막 트랙이 있어야 검색·자동 번역이 된다(본편 자막과 같은 이유).
// 화면 아래(가로)·가운데 아래(세로)에 한국어 가사가 새겨져 있으므로 번역 자막은 화면 위쪽(line:8%)에 둔다.
// 원어민 검수에서 HIGH/MED가 남은 언어는 만들지 않는다 — song.json captions.blocked[code] = "이유".
//   node motion/films/song/captions.mjs <film> record [키…] → 유튜브에 실제로 있는 자막 트랙을 읽어 uploaded.json captions(우리 트랙)·auto(자동 트랙)에 적는다
//     (50단위/편). 관문(stages captions)이 이 기록을 본다 — 전에는 손으로 적어 빠뜨리기 쉬웠다(2026-12-18 기타·세로 전곡).
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { song, J, W, OUT, MOTION } from './lib.mjs';

const [film, ...want] = process.argv.slice(2), C = song(film), E = C.edit, T = C.timing, ids = C.lyrics.sung;
if (want[0] === 'record') {
  const { accessToken } = await import('../../youtube/yt-token.mjs');   // 국제 채널 영상(channel global — 다른 언어로 부르는 판)은 그 채널 토큰
  const UP = join(MOTION, 'youtube/uploaded.json'), U = J(UP), list = U[C.film]?.[C.key] || [], keys = want.slice(1);
  const BACK = { fil: 'tl' };
  for (const r of list.filter(r => r.id && r.key && (!keys.length || keys.includes(r.key)))) {
    const j = await (await fetch(`https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=${r.id}`, { headers: { Authorization: 'Bearer ' + await accessToken(r.channel === 'global' ? 'global' : 'ko') } })).json();
    if (j.error) { console.log(r.key, r.id, j.error.message); continue; }
    const items = j.items || [], mine = items.filter(c => c.snippet.trackKind !== 'asr').map(c => BACK[c.snippet.language] || c.snippet.language);
    const auto = items.filter(c => c.snippet.trackKind === 'asr').map(c => c.snippet.language);
    r.captions = [...new Set(mine)].sort(); r.captions_checked = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' KST';
    if (auto.length) r.auto_tracks = auto; else delete r.auto_tracks;
    console.log(`${r.key} ${r.id}: 우리 자막 ${r.captions.length}개${auto.length ? ' · 자동 ' + auto.join(',') + ' — yt-api.mjs asr-off ' + r.id : ''}`);
  }
  W(UP, U); process.exit(0);
}
const langs = want.length ? want : J(join(C.dir, '../../../pipeline/targets.json')).captions.langs;
const blocked = C.S.captions?.blocked || {};
const ts = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(3).padStart(6, '0'); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${x}`; };
const dur = f => +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim();
const single = join(OUT, `${C.S.work}.mp4`), one = existsSync(single) ? dur(single) : E.duration;
const loopN = Math.ceil((C.S.loop_minutes || 60) * 60 / E.duration);
// 1시간 반복은 곡 끝·다음 곡 처음을 OV초 겹쳐 잇는다(build.mjs loop, 관리자 #34–36 2026-12-21) → k번째 곡은 k × (한 곡 − OV)에 시작.
// 겹침 없이 만든 예전 1시간(「빈손」)은 song.json loop_overlap_s: 0.
const OV = +(C.S.loop_overlap_s ?? 2.5);
// 영상마다 [노래 시각 a, b, 영상 시각 = 노래 시각 + shift] 목록
const videos = C.ver ? { [C.ver]: [[0, E.duration, 0]] } : { single: [[0, E.duration, 0]], loop: Array.from({ length: loopN }, (_, k) => [0, E.duration, k * (one - OV)]) };
if (!C.ver) for (const [name, S] of Object.entries(E.shorts || {})) videos['short-' + name] = [[S.a, S.b, -S.a]];
// 다른 판도 세로 전곡이 있으면 그 창으로(<판>-vfull) — 영어로 부르는 판(2026-12-18)
if (existsSync(join(OUT, `${C.S.work}-vfull.mp4`))) {   // build.mjs vfull과 같은 식
  const MAX = C.S.vfull_max || 179.5, lo = T[0].a - 1.2, hi = T.at(-1).b + .6, spare = MAX - (hi - lo);
  const pre = Math.min(lo, spare * .4), a = +(lo - pre).toFixed(2), post = Math.min(E.duration - hi, spare - pre), b = +(hi + post).toFixed(2);
  videos[C.ver ? C.ver + '-vfull' : 'vfull'] = [[a, b, -a]];
}
const SUNG = C.V?.lang || 'ko';
let made = 0;
for (const code of langs) {
  if (blocked[code]) { console.log(`${code}: 막음 — ${blocked[code]}`); continue; }
  const P = J(C.path(`i18n/${code}.json`)); if (!P) { console.log(`${code}: i18n/${code}.json 없음`); continue; }
  const miss = C.lyrics.lines.filter(l => !P.lines?.[l.id]).map(l => l.id); if (miss.length) { console.log(`${code}: 줄 빠짐 ${miss.join(' ')}`); continue; }
  for (const [v, spans] of Object.entries(videos)) {
    const cues = [];
    for (const [a, b, shift] of spans) T.forEach((l, i) => { if (l.a < a - .05 || l.a >= b) return;
      const s = Math.max(l.a, a) + shift, e = Math.min(l.b, b) + shift;
      // 화면에 새긴 언어(원곡 ko, 다른 언어로 부르는 판은 그 언어 — 자막 = 부른 가사 그대로)는 아래, 번역은 위
      cues.push(`${ts(s)} --> ${ts(e)}${code === SUNG ? '' : ' line:8%'}\n${code === C.V?.lang ? l.text : P.lines[ids[i]]}`); });
    const dir = join(C.work, 'captions', v); mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${code}.vtt`), 'WEBVTT\n\n' + cues.join('\n\n') + '\n'); made++;
  }
}
console.log(`${made}개 → ${join(C.work, 'captions')}  (영상: ${Object.keys(videos).join(' · ')})`);
