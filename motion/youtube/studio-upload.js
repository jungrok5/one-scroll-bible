// Paste-in helper for YouTube Studio (run in the upload dialog page, e.g. through Claude in Chrome's javascript tool):
// uploads one language's film as a PRIVATE video with everything from motion/youtube/manifest.json filled in.
// Needs the local file server (motion/out/release + motion/youtube served on http://127.0.0.1:8765, CORS for Studio).
//   open https://studio.youtube.com/channel/<id>/videos/upload?d=ud, then: await __osbUpload('de')
// The javascript tool times out after 45 s, so start it without awaiting and read window.__osbResult later.
// Returns a check list; nothing is published — the final "저장" saves it as 비공개 (private).
//   key: which manifest entry — 'film' (default) or 'film_narr' (the Korean narrated cut)
//   entry: a ready entry instead of the manifest one ({ path, file, title, description, tags, thumbnail? } — e.g. a film's
//          youtube.json: fetch('http://127.0.0.1:8765/films/silence400/youtube.json')); no thumbnail = leave YouTube's — but a Short then shows a random mid-video frame: set the cover after upload with
//          `yt-api.mjs thumbnail <id> <cover.jpg>` (the API accepts a 9:16 cover for Shorts — 2026-12-17 wubcL_Cq5hU)
// ai: true = 'altered or synthetic content' YES (AI-generated music — the theme songs, YouTube policy 14328491; 2026-12-10)
window.__osbUpload = async (L, { save = true, key = 'film', entry = null, ai = false } = {}) => {
  const AIN = ai ? 'VIDEO_HAS_ALTERED_CONTENT_YES' : 'VIDEO_HAS_ALTERED_CONTENT_NO';
  const S = 'http://127.0.0.1:8765/', sleep = ms => new Promise(r => setTimeout(r, ms));
  const LANG_LABEL = { en: '영어', es: '스페인어', 'pt-BR': '포르투갈어(브라질)', fr: '프랑스어', de: '독일어', ru: '러시아어', id: '인도네시아어',
    'zh-Hans': '중국어(간체)', 'zh-Hant': '중국어(번체)', ja: '일본어', ar: '아랍어', ko: '한국어',
    // a list = the names Studio's Korean UI may use; the first one present in the dropdown is picked
    hi: '힌디어', vi: '베트남어', th: '태국어', tl: ['필리핀어', '타갈로그어'],
    bn: ['벵골어', '뱅골어'], sw: ['스와힐리어', '스와힐리'], fa: ['페르시아어', '페르시아어(이란)'], ta: '타밀어' };
  const labels = [].concat(LANG_LABEL[L] || []);
  if (!labels.length) return { L, error: `no Studio language label for ${L} — add it to LANG_LABEL` };
  const wait = async (fn, ms = 20000) => { for (let t = 0; t < ms; t += 250) { const v = fn(); if (v) return v; await sleep(250); } return null; };
  const f = entry || (await (await fetch(S + 'youtube/manifest.json', { cache: 'no-store' })).json()).languages[L][key];
  if (!f?.file || !f.title || !f.description) return { L, key, error: 'manifest entry missing or incomplete' };
  const fileInput = await wait(() => document.querySelector('ytcp-uploads-dialog input[type=file]'));
  if (!fileInput) return { L, error: 'upload dialog not open — open …/videos/upload?d=ud (a fresh page load is safest)' };
  const blob = async (p, name, type) => { const b = await (await fetch(S + p)).blob(); const dt = new DataTransfer(); dt.items.add(new File([b], name, { type })); return dt.files; };
  fileInput.files = await blob(f.path || 'out/release/' + f.file, f.file, 'video/mp4'); fileInput.dispatchEvent(new Event('change', { bubbles: true }));
  const D = await wait(() => document.querySelectorAll('ytcp-uploads-dialog #textbox').length >= 2 && document.querySelector('ytcp-uploads-dialog'));
  await sleep(1500);
  const put = (el, t) => { el.focus(); document.execCommand('selectAll'); document.execCommand('insertText', false, t); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const [title, desc] = D.querySelectorAll('#textbox'); put(title, f.title); await sleep(300); put(desc, f.description);
  if (f.thumbnail) { const thumb = D.querySelector('input#file-loader'); thumb.files = await blob(f.thumbnail.replace(/^motion\//, ''), L + '-A.jpg', 'image/jpeg'); thumb.dispatchEvent(new Event('change', { bubbles: true })); }
  D.querySelector('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]').click();
  D.querySelector('#toggle-button').click(); await sleep(1200);
  D.querySelector('[name=' + AIN + ']').click(); D.querySelector('[name=VIDEO_PAID_PRODUCT_PLACEMENT_NO]').click();   // by name: the label text is not in innerText
  // tags: one chip each, then drop from the end until YouTube's own counter is under 500
  const ti = D.querySelector('ytcp-chip-bar input#text-input'); ti.focus();
  for (const t of f.tags) { ti.value = t; ti.dispatchEvent(new Event('input', { bubbles: true })); ti.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true })); await sleep(120); }
  // (?!\d): the description's own counter reads "1008/5000" — on the international channel it came first and the loop below
  // deleted every tag (2026-11-16 「그리스도」)
  const count = () => +(D.innerText.match(/(\d+)\/500(?!\d)/) || [])[1];
  for (let n = 0; count() > 480 && n < 15; n++) { const c = [...D.querySelectorAll('ytcp-chip')].pop(); c.querySelector('#delete-icon, tp-yt-iron-icon, yt-icon')?.click(); await sleep(200); }
  // notifications off (every non-Korean version)
  const notify = [...D.querySelectorAll('ytcp-checkbox-lit')].find(e => e.innerText.includes('구독 피드에 게시'));
  const nbox = notify?.querySelector('[role=checkbox]') || notify; if (L !== 'ko' && nbox?.getAttribute('aria-checked') === 'true') { nbox.click(); await sleep(300); }
  // video language
  D.querySelector('#language-input ytcp-dropdown-trigger, ytcp-form-language-input ytcp-dropdown-trigger')?.click(); await sleep(900);
  { const items = [...document.querySelectorAll('tp-yt-paper-item')]; for (const lb of labels) { const it = items.find(e => e.innerText.trim() === lb); if (it) { it.click(); break; } } } await sleep(700);
  const checks = { L, title: title.innerText.slice(0, 50), desc: desc.innerText.length, tags: count(), language: (D.innerText.match(/동영상 언어\s*\n\s*(.+)/) || [])[1],
    // ai = "the chosen altered-content radio is checked" — altered says WHICH one (관리자 2026-12-16: the log read ai:"true" on a NO;
    // films/Shorts are NO like the first 14-min film — the label is for realistic-looking content, YouTube 14328491)
    altered: ai ? 'YES(합성 표시)' : 'NO', notify: nbox?.getAttribute('aria-checked'), ai: D.querySelector('[name=' + AIN + ']')?.getAttribute('aria-checked'), kids: D.querySelector('[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]').getAttribute('aria-checked') };
  for (let i = 0; i < 3; i++) { D.querySelector('#next-button').click(); await sleep(1500); }
  D.querySelector('tp-yt-paper-radio-button[name="PRIVATE"]').click(); await sleep(500);
  checks.private = D.querySelector('tp-yt-paper-radio-button[name="PRIVATE"]').getAttribute('aria-checked');
  await wait(() => /업로드 완료|처리/.test(D.querySelector('ytcp-video-upload-progress')?.innerText || ''), 600000);
  checks.url = [...D.querySelectorAll('a')].map(a => a.href).find(h => /youtu\.be\//.test(h));
  // the day's upload limit (2026-12-22, after 8 scene Shorts) shows only as a red line in the footer, with no video link — the video is
  // NOT saved, though this check used to say saved. Stop there; more needs the owner's own '인증하기' or 24 h.
  if (/업로드 한도/.test(D.innerText)) { checks.error = '일일 업로드 한도 도달 — 저장 안 됨'; checks.done = true; window.__osbResult = checks; return checks; }
  if (save && checks.private === 'true' && (L === 'ko' || checks.notify !== 'true') && checks.ai === 'true' && labels.includes(checks.language)) {
    D.querySelector('#done-button').click(); await sleep(3000);
    [...document.querySelectorAll('ytcp-button, button')].find(b => b.innerText?.trim() === '닫기' && b.offsetParent)?.click();
    checks.saved = true;
  }
  checks.done = true; window.__osbResult = checks; return checks;
};
// Several languages in a row without reloading (a reload drops __osbUpload): reopen the upload dialog through the SPA router.
window.__osbChain = async langs => { const sleep = ms => new Promise(r => setTimeout(r, ms)); window.__osbLog = [];
  for (const L of langs) {
    // reopen the dialog: pushing the same "?d=ud" URL again does nothing (2026-10-23: the 2nd language failed with
    // "Cannot set properties of null") — leave to the bare list first, then push ?d=ud
    for (let a = 0; a < 3 && !document.querySelector('ytcp-uploads-dialog input[type=file]'); a++) {
      history.pushState({}, '', location.pathname); dispatchEvent(new PopStateEvent('popstate', { state: {} })); await sleep(1500);
      history.pushState({}, '', location.pathname + '?d=ud'); dispatchEvent(new PopStateEvent('popstate', { state: {} })); await sleep(3000);
    }
    let r; try { r = await window.__osbUpload(L); } catch (e) { r = { L, error: e.message }; }
    window.__osbLog.push(r); if (!r.saved) break; await sleep(2500);
  } window.__osbLog.push('END'); };
// Several ready entries in a row (a set of scene Shorts): __osbEntries('en', await (await fetch(S + 'films/<film>/clips-intl-en-upload.json')).json(), ['C1', …])
// — without awaiting; read window.__osbLog ({ k, saved, … }, last item 'END'). Stops at the first one not saved. 2026-12-22: the "동영상 처리 중"
// dialog left after a save kept the next upload dialog from opening — it is closed first and the dialog is opened by the 만들기 menu if the route fails.
window.__osbEntries = async (L, E, keys = Object.keys(E), opt = {}) => { const sleep = ms => new Promise(r => setTimeout(r, ms)); window.__osbLog = [];
  const open = () => document.querySelector('ytcp-uploads-dialog input[type=file]'), base = location.pathname.match(/\/channel\/[\w-]+/)[0];
  const go = u => { history.pushState({}, '', u); dispatchEvent(new PopStateEvent('popstate', { state: {} })); };
  const vis = (sel, t) => [...document.querySelectorAll(sel)].find(b => b.offsetParent && (b.innerText || '').trim() === t);
  for (const k of keys) {
    for (let a = 0; a < 4 && !open(); a++) {
      vis('ytcp-button, button', '닫기')?.click(); await sleep(1200);
      if (a % 2 === 0) { go(base + '/videos/short'); await sleep(2500); go(base + '/videos/upload?d=ud'); }
      else { vis('ytcp-button, button', '만들기')?.click(); await sleep(1000); vis('tp-yt-paper-item, [role=menuitem]', '동영상 업로드')?.click(); }
      for (let t = 0; t < 8000 && !open(); t += 250) await sleep(250);
    }
    let r; try { r = await window.__osbUpload(L, { ...opt, entry: E[k] }); } catch (e) { r = { error: e.message }; }
    window.__osbLog.push({ k, ...r }); if (!r.saved) break; await sleep(2500);
  } window.__osbLog.push('END'); };
