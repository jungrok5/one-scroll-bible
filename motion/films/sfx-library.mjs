// The effects we already own — every ElevenLabs sound effect made for an earlier film, with its prompt, length and file — so a new
// film reuses what fits instead of paying for it again (관리자 2026-12-06 「kingdom」 #182 「앞으로도 재활용할 것은 재활용하자, 잘 맞는 선에서」).
//   node motion/films/sfx-library.mjs                 → motion/films/pipeline/sfx-library.json (+ count per film)
//   node motion/films/sfx-library.mjs find <word…>    → entries whose prompt has every word (case-insensitive), shortest first
// Sources: motion/pilot/audio/prompts/first-film.md (first film, files motion/pilot/audio/<name>.mp3) and every
// motion/films/<film>/sound/prompts.md (files sound/audio/<name>.mp3). Rows are the md tables sound-prompts.mjs writes.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..'), rel = p => p.slice(ROOT.length + 1).replace(/\\/g, '/');
const OUT = join(HERE, 'pipeline', 'sfx-library.json'), [cmd, ...words] = process.argv.slice(2);
const rows = (md, film, dir) => readFileSync(md, 'utf8').split('\n').filter(l => l.startsWith('| ') && !l.startsWith('| name') && !l.startsWith('|---'))
  .map(l => l.split('|').slice(1, -1).map(s => s.trim())).filter(c => c.length >= 5 && /sfx|sound/i.test(c[1] + c[2]))
  .map(([name, kind, model, len, ...p]) => { const f = join(dir, name + '.mp3'); return { name, film, len: +len || null, prompt: p.join('|').trim(), file: existsSync(f) ? rel(f) : null }; });
function build() {
  const all = [...rows(join(ROOT, 'motion/pilot/audio/prompts/first-film.md'), 'first', join(ROOT, 'motion/pilot/audio'))];
  for (const film of readdirSync(HERE, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)) {
    const md = join(HERE, film, 'sound', 'prompts.md'); if (existsSync(md)) all.push(...rows(md, film, join(HERE, film, 'sound', 'audio')));
  }
  const have = all.filter(e => e.file), seen = new Set(), lib = have.filter(e => !seen.has(e.file) && seen.add(e.file));
  writeFileSync(OUT, JSON.stringify({ made: new Date().toISOString().slice(0, 10), note: 'sfx-library.mjs — 재활용할 효과음(파일이 있는 것만)', count: lib.length, sfx: lib }, null, 1) + '\n');
  const by = {}; for (const e of lib) by[e.film] = (by[e.film] || 0) + 1;
  console.log(`→ ${rel(OUT)}: ${lib.length} effects with files (${all.length - have.length} prompts without a file)`, by);
  return lib;
}
const lib = cmd === 'find' && existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')).sfx : build();
if (cmd === 'find') {
  const w = words.map(x => x.toLowerCase());
  for (const e of lib.filter(e => w.every(x => e.prompt.toLowerCase().includes(x))).sort((a, b) => (a.len || 0) - (b.len || 0)))
    console.log(`${e.file}  ${e.len ?? '?'}s  ${e.prompt.slice(0, 150)}`);
}
