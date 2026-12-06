// A rough animatic of the script, before any drawing — so the owner and the owner's wife can follow the whole film once and answer its core
// question ("그래서 하나님 나라가 뭐야?") BEFORE days of drawing (관리자 2026-12-07 #189 "1 … 해": 「kingdom」 was drawn for 5 days on a
// script that was then rebuilt; 「메시아」 was replaced after its pilots). Free: Windows' Korean voice (Microsoft Heami, System.Speech) reads
// each spoken line — no ElevenLabs credits; the cards show the part, what will be seen (script.json screen) and the words.
//   node motion/films/animatic.mjs <film> [--rate 1]     → motion/out/<film>-animatic.mp4 (1280×720, small enough to send)
// Not the narration: a scratch read to judge the story, the order and whether the answer lands. Timing comes from the scratch voice.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, '..', 'out'), args = process.argv.slice(2);
const ri = args.indexOf('--rate'), RATE = ri > -1 ? +args.splice(ri, 2)[1] : 1, [film] = args;
if (!film) { console.error('usage: animatic.mjs <film> [--rate 1]'); process.exit(2); }
const S = JSON.parse(readFileSync(join(HERE, film, 'script.json'), 'utf8')), lines = (S.lines || S).filter(l => typeof l.at === 'number').sort((a, b) => a.at - b.at);
const R = JSON.parse(readFileSync(join(HERE, film, 'review.json'), 'utf8')), partName = p => (R.parts || [])[(+p || 1) - 1]?.name || (p ? p + '부' : '');
const W = join(OUT, `${film}-animatic`); mkdirSync(W, { recursive: true });
const FONT = ['C:/Windows/Fonts/malgun.ttf', 'C:/Windows/Fonts/NotoSansKR-VF.ttf'].find(existsSync); if (!FONT) { console.error('no Korean font'); process.exit(1); }
const spoken = l => (l.kind === 'narr' || l.kind === 'quote') && l.voice !== null ? String(l.voice ?? l.text).replace(/\s*\/\s*/g, ' ') : null;
const shown = l => String(l.text || '').replace(/\s*\/\s*/g, '\n');
// 1. the scratch voice, all lines in one PowerShell run
const todo = lines.filter(spoken).filter(l => { const w = join(W, l.id + '.wav'); return !existsSync(w) || statSync(w).mtimeMs < statSync(join(HERE, film, 'script.json')).mtimeMs; });
if (todo.length) {
  const list = join(W, 'tts.json'); writeFileSync(list, JSON.stringify(todo.map(l => ({ f: join(W, l.id + '.wav'), t: spoken(l) }))), 'utf8');
  const ps = join(W, 'tts.ps1'); writeFileSync(ps, '\ufeff' + `Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice('Microsoft Heami Desktop'); $s.Rate = ${RATE}
$items = Get-Content -Raw -Encoding UTF8 '${list.replace(/'/g, "''")}' | ConvertFrom-Json
foreach ($i in $items) { $s.SetOutputToWaveFile($i.f); $s.Speak($i.t) }
$s.SetOutputToNull()`, 'utf8');
  execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps], { stdio: 'inherit' });
}
// 2. one segment per line: card + scratch voice (or a short silent hold for a card-only line)
const wrap = (s, n) => s.split('\n').flatMap(p => { const o = []; let cur = ''; for (const w of p.split(' ')) { if ((cur + ' ' + w).trim().length > n && cur) { o.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) o.push(cur); return o; }).join('\n');
const tf = (name, text) => { const f = join(W, name); writeFileSync(f, text, 'utf8'); return f.replace(/\\/g, '/').replace(/:/g, '\\:'); };
const segs = [];
for (const [i, l] of lines.entries()) {
  const sp = spoken(l), wav = sp && join(W, l.id + '.wav'), seg = join(W, `seg-${String(i).padStart(4, '0')}.mp4`);
  const len = sp ? +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], { encoding: 'utf8' }) + .35 : (l.kind === 'title' || l.kind === 'card' ? 2.5 : 1.2);
  const head = tf(`h-${i}.txt`, `${partName(l.part)}   ·   ${l.id}   ·   ${l.kind}${l.cite ? '   ·   ' + l.cite : ''}`);
  const col = l.kind === 'quote' ? '0xE8C98A' : 'white', FF = FONT.replace(/:/g, '\\:');
  // one drawtext per line: this ffmpeg draws '\n' inside a textfile as a box glyph
  const dt = (tag, text, x, y0, size, step, color) => text.split('\n').filter(Boolean).map((s, k) =>
    `drawtext=fontfile='${FF}':textfile='${tf(`${tag}-${i}-${k}.txt`, s)}':x=${x}:y=${typeof y0 === 'function' ? y0(k) : y0 + k * step}:fontsize=${size}:fontcolor=${color}:expansion=none`);
  const bl = wrap(shown(l) || '', 26).split('\n').filter(Boolean), top = 360 + 60 - (bl.length * 64 - 18) / 2;
  const vf = [`drawtext=fontfile='${FF}':textfile='${head}':x=48:y=36:fontsize=22:fontcolor=0x8A8F98:expansion=none`,
    ...dt('s', wrap('보일 것: ' + (l.screen || '—'), 58), 48, 80, 22, 30, '0x9AA3AE'),
    ...dt('t', bl.join('\n'), '(w-text_w)/2', k => Math.round(top + k * 64), 46, 64, col)].join(',');
  const ins = ['-f', 'lavfi', '-i', `color=c=0x101318:s=1280x720:r=10:d=${len.toFixed(2)}`, ...(sp ? ['-i', wav] : ['-f', 'lavfi', '-t', len.toFixed(2), '-i', 'anullsrc=r=22050:cl=mono'])];
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...ins, '-filter_complex', `[0:v]${vf}[v];[1:a]aresample=44100,apad[a]`, '-map', '[v]', '-map', '[a]', '-t', len.toFixed(2),
    '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'stillimage', '-crf', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', seg]);
  segs.push(seg);
}
const list = join(W, 'list.txt'); writeFileSync(list, segs.map(s => `file '${s.replace(/\\/g, '/')}'`).join('\n') + '\n');
const out = join(OUT, `${film}-animatic.mp4`);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out]);
const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], { encoding: 'utf8' }), mb = statSync(out).size / 2 ** 20;
console.log(`→ ${out}  ${lines.length} lines · ${Math.floor(d / 60)}:${String(Math.round(d % 60)).padStart(2, '0')} · ${mb.toFixed(1)} MB${mb > 30 ? ' (over 30 MB — send as a link)' : ''}`);
console.log(`next: the owner and the owner's wife watch it and answer review.json core_question.q → record review.json animatic_check = { said, at } (their words)`);
