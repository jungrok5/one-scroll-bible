// upload.md from youtube.json — one source for the upload text (youtube.json, read by studio-upload.js), one readable page for people.
// Before 「하나님 나라」 upload.md was written by hand and youtube.json copied out of its code blocks; with 18 Shorts that is two places
// to keep equal. Now: edit youtube.json (+ review.json publish_plan for titles/thumbnail words/evidence), then
//   node motion/films/upload-md.mjs <film>      → motion/films/<film>/upload.md
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), film = process.argv[2];
if (!film) { console.error('usage: upload-md.mjs <film>'); process.exit(2); }
const D = join(HERE, film), Y = JSON.parse(readFileSync(join(D, 'youtube.json'), 'utf8'));
const R = JSON.parse(readFileSync(join(D, 'review.json'), 'utf8')), P = R.publish_plan || {}, S = existsSync(join(D, 'script.json')) ? JSON.parse(readFileSync(join(D, 'script.json'), 'utf8')) : {};
const block = s => '```\n' + s + '\n```';
const L = [`# 「${S.title || film}」 — 올리기 자료 (한국어 채널 @one-scroll-bible)`, '',
  `이 문서는 \`youtube.json\`에서 만든다(\`node motion/films/upload-md.mjs ${film}\`) — 고칠 때는 youtube.json을 고치고 다시 만든다.`,
  `상태: ${P.status || '—'} · 공개는 관리자 허락 후(주일 제외), 올리는 방법은 README "유튜브에 올리기", 점검표 9b.`, '',
  `**근거**: ${P.evidence || '(review.json publish_plan.evidence 없음)'}`, '',
  '## 제목 · 썸네일', `- 제목: \`${P.title || Y.h?.title}\``, ...(P.title_alts || []).map((t, i) => `- 다른 안 ${i + 1}: \`${t}\``),
  ...Object.entries(P.thumbs || {}).map(([k, w]) => `- 썸네일 ${k}: ${w.join(' / ')}`), P.ab ? `- A/B: ${P.ab}` : '', ''];
for (const k of ['h', 'v']) { const v = Y[k]; if (!v) continue;
  L.push(`## ${k === 'h' ? '가로' : '세로'} (\`${v.file}\`)`, `- 제목: \`${v.title}\``, `- 썸네일: \`${v.thumbnail}\`${v.ab ? ' · 테스트 및 비교: ' + v.ab.map(x => '`' + x + '`').join(' · ') : ''}`,
    v.end_screen ? `- 최종 화면: ${v.end_screen}` : '', `- 태그: ${(v.tags || []).join(', ')}`, '- 설명:', block(v.description), '');
  if (v.pinned) L.push(`### 고정 댓글 (${k === 'h' ? '가로' : '세로'})`, v.pinned === 'h와 같음' ? '가로와 같음' : block(v.pinned), ''); }
const C = Object.entries(Y).filter(([k]) => k.startsWith('clip-'));
if (C.length) { L.push(`## 쇼츠 ${C.length}편 — 관련 동영상 = 본편 가로, 설명의 링크는 안 눌림(구절 이름만)`, '', '| 쇼츠 | 제목 | 구절 |', '|---|---|---|');
  for (const [k, v] of C) L.push(`| ${k.slice(5)} | ${v.title} | ${(v.description.match(/^📖 (.+)$/m) || [])[1] || ''} |`);
  L.push('', '설명(공통 틀, 구절 줄만 편마다 다름):', block(C[0][1].description), `태그: ${(C[0][1].tags || []).join(', ')}`, ''); }
writeFileSync(join(D, 'upload.md'), L.filter(x => x !== null).join('\n').replace(/\n{3,}/g, '\n\n'));
console.log(join(D, 'upload.md'));
