#!/usr/bin/env node
// HTML allow-list for translation strings (security review 2026-12-13).
// Pack strings go into innerHTML on the site and the film player, and build-pages prerenders them as they are; the CSP allows
// inline script ('unsafe-inline'), so a hidden <img onerror=…> or javascript: link in a contributed translation would run.
// Only the tags/attributes the packs actually use are allowed; href must be https, a site path, an anchor or the {url} placeholder.
//   import { packHtmlIssues } from './html-check.mjs'          (validate.mjs uses it)
//   node .claude/skills/add-language/lib/html-check.mjs <file.json…>   (any JSON — e.g. film/**/i18n/*.json; exit 1 on a finding)
import fs from 'fs';
import { fileURLToPath } from 'url';

export const HTML_TAGS = new Set(['a', 'b', 'br', 'div', 'em', 'h3', 'i', 'li', 'p', 'small', 'span', 'strong', 'sup', 'ul']);
export const HTML_ATTRS = new Set(['class', 'id', 'href', 'target', 'rel']);
const SAFE_HREF = /^(https:\/\/|\/(?!\/)|#|\{url\}$)/;

export function htmlIssues(str, where, out = []) {
  if (typeof str !== 'string') return out;
  if (/<!--|<!\[|<\?/.test(str)) out.push(`${where}: 주석/CDATA`);
  for (const m of str.matchAll(/<\s*(\/?)\s*([^\s>\/]*)([^>]*)>/g)) {
    const tag = m[2].toLowerCase();
    if (!HTML_TAGS.has(tag)) { out.push(`${where}: 허용 안 된 태그 <${m[1]}${m[2]}>`); continue; }
    const rest = m[3].replace(/\/\s*$/, '');
    for (const a of rest.matchAll(/([^\s=]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g)) {
      const name = a[1].toLowerCase(), val = (a[2] || '').replace(/^["']|["']$/g, '');
      if (!HTML_ATTRS.has(name)) out.push(`${where}: <${tag}> 허용 안 된 속성 ${name}`);
      else if (name === 'href' && !SAFE_HREF.test(val.trim())) out.push(`${where}: 안전하지 않은 href "${val.slice(0, 60)}"`);
    }
  }
  if (/javascript\s*:|vbscript\s*:|data\s*:\s*text\/html/i.test(str)) out.push(`${where}: 스크립트 URL`);
  return out;
}

export function packHtmlIssues(v, where = '', out = []) {
  if (typeof v === 'string') htmlIssues(v, where, out);
  else if (Array.isArray(v)) v.forEach((x, i) => packHtmlIssues(x, `${where}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) packHtmlIssues(x, where ? `${where}.${k}` : k, out);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  let n = 0;
  for (const f of process.argv.slice(2)) {
    let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.log(`✗ ${f}: JSON 아님 (${e.message})`); n++; continue; }
    const out = packHtmlIssues(j);
    if (out.length) { n += out.length; console.log(`✗ ${f}\n    ${out.slice(0, 15).join('\n    ')}`); }
  }
  console.log(n ? `HTML 허용 목록 위반 ${n}건` : `HTML 허용 목록 OK (${process.argv.length - 2}개 파일)`);
  process.exit(n ? 1 : 0);
}
