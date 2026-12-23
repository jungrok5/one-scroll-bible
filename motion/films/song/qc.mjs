// 받은 곡 검사의 입구 — 재료(정렬·목소리 트랙·구간·앞 곡)를 찾아 qc.py에 넣고 결과를 <곡 폴더>/qc.json에 적는다. song.mjs qc · finish.mjs가 부른다.
// (관리자 2026-12-23 「노래 파일 편집할일이 많았는데 먼저 그런부분이 없도록 만들어지고 있어도 테스트나 검수에서 걸려지면 제일좋음」)
// qc.json = { <판|main>: { raw: {file, hash, at, info, vocal, findings}, final: {…}, verdicts: [{kind, t, what, at}] } }
// 걸린 자리는 고치거나(고친 뒤 다시 재면 사라진다) 귀로 듣고 넘긴다 → song.mjs verdict <곡> <번호> "<무엇을 · 누가>" (같은 종류·0.3초 안이면 다시 재도 이어진다)
import { existsSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { basename, join } from 'node:path';
import { J, W, OUT, ROOT } from './lib.mjs';

export const PY = process.env.OSB_PY || 'C:/Users/jungrok5/.venvs/osb-aicheck/Scripts/python.exe';
export const hashFile = f => createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 12);
export const dirs = C => ({ out: join(OUT, C.film, C.key), base: (C.S.work || C.key).replace(/-song$/, '') });
const now = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' KST';
const first = fs => fs.find(f => f && existsSync(f)) || null;
export const vocalOf = (C, ver, stage) => { const { out } = dirs(C), v = ver === 'main' ? '' : ver;
  return first(v ? [join(out, 'stems', `${v}-vocals.wav`)] : [stage === 'final' && join(out, 'stems/vocals-fixed.wav'), join(out, 'stems/vocals-1.wav'), join(out, 'stem-vocals.wav'), C.path('audio/stem-vocals.mp3'), C.path('audio/vocals.mp3')]); };
export const verdictOf = (Q, f) => (Q?.verdicts || []).findLast(v => v.kind === f.kind && Math.abs(v.t - f.t) < .3) || null;
export const open = Q => (Q?.final?.findings || []).filter(f => !verdictOf(Q, f));

export function runQc(C, file, { ver = 'main', stage = 'raw', align, vocal } = {}) {
  const main = ver === 'main', st = J(join(ROOT, 'motion/films/song/styles.json')), tmp = join(OUT, 'qc'); mkdirSync(tmp, { recursive: true });
  const A = first([align && (existsSync(C.path(align)) ? C.path(align) : align), main ? C.path('lyrics-alignment.json') : C.path(`versions/${ver}/lyrics-alignment.json`)]),
    V = vocal || vocalOf(C, ver, stage), S = main ? first([C.path('theme-song.json')]) : null, ref = join(ROOT, st.qc_ref), out = join(tmp, 'last.json');
  rmSync(out, { force: true });
  const a = ['-I', join(ROOT, 'motion/films/song/qc.py'), file, '--clips', join(tmp, C.ref.replace(':', '-') + (main ? '' : '-' + ver)), '--json', out, ...(A ? ['--align', A] : []), ...(V ? ['--vocal', V] : []), ...(S ? ['--sections', S] : []),
    ...(existsSync(ref) && hashFile(ref) !== hashFile(file) ? ['--ref', ref] : [])];
  const r = spawnSync(PY, a, { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.stdout) console.log(r.stdout.trim()); if (r.status || !existsSync(out)) { console.error(r.stderr || 'qc.py 실패'); process.exit(1); }
  if (!A) console.log('  ! 가사 정렬 없음 — Suno audio-lyrics-alignment(무료)를 lyrics-alignment.json에 두면 같은 가사끼리 견준다');
  if (!V) console.log(`  ! 목소리 트랙 없음 — Suno audio-stems-create(mode two, 크레딧 10)의 목소리를 ${main ? join(dirs(C).out, 'stems/vocals-1.wav') : join(dirs(C).out, 'stems', ver + '-vocals.wav')}에`);
  const R = J(out), P = C.path('qc.json'), Q = J(P) || { _about: '받은 곡 검사 기록(song/qc.mjs) — raw = 받은 그대로, final = 내보낼 파일. verdicts = 귀로 듣고 넘긴 자리' };
  Q[ver] ??= { verdicts: [] }; Q[ver][stage] = { file: basename(file), hash: hashFile(file), at: now(), info: R.info, compared: R.compared, vocal: R.vocal, findings: R.findings }; W(P, Q);
  R.findings.forEach((f, i) => { const v = verdictOf(Q[ver], f); if (v) console.log(`  ${i + 1}번은 넘긴 자리: ${v.what}`); });
  return Q[ver];
}
