// Deploy the work branch to main (Vercel deploys main). Other sessions push main too (2026-12-17 a security commit, 2026-12-18 the
// /songs/ pages) — so main is fetched and merged into this branch first; then the push to main is a fast-forward.
//   node tools/deploy-main.mjs          → shows what would go: main's commits not here (merged first), this branch's commits, site files
//   node tools/deploy-main.mjs --yes    → merge origin/main (stops on a conflict), push the branch, push HEAD:main, move local main
// Only with the maintainer's OK (AGENTS.md Git rules). Uncommitted files stay where they are; staged changes stop it.
import { execFileSync } from 'node:child_process';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryGit = (...a) => { try { return { ok: true, out: git(...a) }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || '') }; } };
const yes = process.argv.includes('--yes'), branch = git('rev-parse', '--abbrev-ref', 'HEAD');
if (branch === 'main') { console.log('main에 있다 — 작업 브랜치에서 돌린다'); process.exit(1); }
if (git('diff', '--cached', '--name-only')) { console.log('스테이징된 변경이 있다 — 커밋하거나 내린 뒤 다시'); process.exit(1); }
git('fetch', '-q', 'origin');
const theirs = git('log', '--oneline', 'HEAD..origin/main').split('\n').filter(Boolean);
const ours = git('log', '--oneline', 'origin/main..HEAD').split('\n').filter(Boolean);
console.log(`main에만 있는 커밋 ${theirs.length}개${theirs.length ? ' (먼저 합침):\n  ' + theirs.slice(0, 10).join('\n  ') : ''}`);
console.log(`이 브랜치에서 main으로 갈 커밋 ${ours.length}개${ours.length ? ':\n  ' + ours.slice(0, 10).join('\n  ') + (ours.length > 10 ? '\n  …' : '') : ''}`);
const site = git('diff', '--name-only', 'origin/main...HEAD').split('\n').filter(f => f && !/^(motion|tools|\.claude|\.github)\//.test(f) && !/\.md$/.test(f));
console.log(`사이트에 닿는 파일 ${site.length}개${site.length ? ': ' + site.slice(0, 12).join(', ') + (site.length > 12 ? ' …' : '') : ''}`);
if (!ours.length && !theirs.length) { console.log('이미 같다 — 할 일 없음'); process.exit(0); }
if (!yes) { console.log('\n(보기만) 관리자 OK 뒤: node tools/deploy-main.mjs --yes'); process.exit(0); }
if (theirs.length) { const m = tryGit('merge', '--no-edit', 'origin/main');
  if (!m.ok) { console.log('합치다 충돌 — 풀고 커밋한 뒤 다시:\n' + git('diff', '--name-only', '--diff-filter=U')); process.exit(1); }
  console.log('origin/main 합침'); }
git('push', '-q', 'origin', 'HEAD');
const p = tryGit('push', '-q', 'origin', 'HEAD:main'); if (!p.ok) { console.log('main에 올리지 못함(그 사이 main이 또 바뀌었으면 다시 돌린다):\n' + p.out); process.exit(1); }
git('branch', '-f', 'main', 'HEAD');
console.log(`main = ${git('rev-parse', '--short', 'HEAD')} — Vercel 배포 시작`);
