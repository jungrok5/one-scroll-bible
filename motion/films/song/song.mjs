// song.mjs — 주제곡 한 곡을 유튜브·인스타·스레드에 내보내는 공정의 입구 (관리자 2026-12-10 「지금 과정은 전체 공정으로 만들어서
// 다음에도 쭉 같은 일 하도록 — 영상 공정 도구처럼」). 처음 한 곡 = 「하나님 나라」 주제곡 「빈손」 (#216·#217, 2026-12-09~10).
//   node motion/films/song/song.mjs status <film>            — 단계마다 ✓/✗, 그다음 NEXT: 지금 할 일 하나(지시문·명령·실패 이유)
//   node motion/films/song/song.mjs task <film> <단계>        — 그 단계의 지시문(song/tasks/<단계>.md)
//   node motion/films/song/song.mjs check <film> <단계>       — 그 단계의 관문
//   node motion/films/song/song.mjs run <film> <단계>         — 그 단계의 만들기 명령을 돌리고 관문
//   node motion/films/song/song.mjs approve <film> <단계> "<누가: 한 말>"   — 관리자 승인 기록(말했을 때만) → song.json approvals
// 곡 폴더: motion/films/<film>/sound/theme/ (song.json · mv-edit.json · lyrics.json · i18n/ · thumbs.json · thumbs/ …), 영상 기록: motion/youtube/uploaded.json <film>.theme
// 도구: lyrics.mjs · render.mjs · build.mjs · thumbs.py · sheet.mjs · captions.mjs (이 폴더), 브라우저 도우미: motion/youtube/studio-*.js · motion/social/*.js
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { song, W, ROOT } from './lib.mjs';
import { STAGES, GATES } from './stages.mjs';

const [cmd, film, stage, ...rest] = process.argv.slice(2);
if (!cmd || !film) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1); }
const C = song(film), st = id => STAGES.find(s => s.id === id) || (console.error('단계: ' + STAGES.map(s => s.id).join(' | ')), process.exit(1));
const fails = s => (GATES[s.id]?.(C) || []).map(x => x.replaceAll('{film}', film)).concat(s.approve && !C.S.approvals?.[s.id] ? [`승인 없음 — ${s.approve} (song.mjs approve ${film} ${s.id} "관리자: …")`] : []);
const brief = id => { const f = join(import.meta.dirname, 'tasks', `${id}.md`); return existsSync(f) ? readFileSync(f, 'utf8').replaceAll('{film}', film) : '(지시문 없음)'; };

if (cmd === 'status') {
  console.log(`주제곡 「${C.S.title}」 — ${film}`); let next = null;
  for (const s of STAGES) { const f = fails(s); console.log(`${f.length ? '✗' : '✓'} ${String(s.n).padStart(2)} ${s.id.padEnd(9)} ${s.name}${f.length ? ` — ${f.length}개` : ''}`); if (f.length && !next) next = [s, f]; }
  if (!next) { console.log('\n모든 단계 ✓'); process.exit(0); }
  const [s, f] = next; console.log(`\nNEXT: ${s.n}. ${s.name} (song.mjs task ${film} ${s.id})`); for (const x of f.slice(0, 12)) console.log('  - ' + x); if (f.length > 12) console.log(`  … ${f.length - 12}개 더`);
  if (s.run) console.log('  만들기: node motion/films/song/song.mjs run ' + film + ' ' + s.id);
} else if (cmd === 'task') { const s = st(stage); console.log(brief(s.id)); const f = fails(s); console.log(`\n## 관문 — ${f.length ? f.length + '개 남음' : '✓'}`); for (const x of f) console.log('- ' + x);
} else if (cmd === 'check') { const s = st(stage), f = fails(s); console.log(`${s.n}. ${s.name}: ${f.length ? '✗' : '✓'}`); for (const x of f) console.log('  - ' + x); process.exit(f.length ? 1 : 0);
} else if (cmd === 'run') { const s = st(stage);
  for (const c of s.run || []) { const a = c.map(x => x.replace('{film}', film)); console.log('$ ' + a.join(' ')); const r = spawnSync(a[0], a.slice(1), { cwd: ROOT, stdio: 'inherit' }); if (r.status) process.exit(r.status); }
  const f = fails(s); console.log(`${s.n}. ${s.name}: ${f.length ? '✗' : '✓'}`); for (const x of f) console.log('  - ' + x);
} else if (cmd === 'approve') { const s = st(stage), said = rest.join(' ');
  if (!said) { console.error('관리자가 한 말을 그대로'); process.exit(1); }
  C.S.approvals = { ...(C.S.approvals || {}), [s.id]: { said, at: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' KST' } };
  W(C.path('song.json'), C.S); console.log(`${s.id} 승인 기록: ${said}`);
} else { console.error('status | task | check | run | approve'); process.exit(1); }
