// Paste-in helper for YouTube Studio: upload ONE file (a review copy, e.g. a film's 1440p render) with the title you give, and leave it
// as a private draft; the API then makes it unlisted (관리자 2026-12-07 「kingdom」 #185 "유튜브에 일부공개로 올려줘봐 … 거기서 보고 피드백").
//   1. node motion/youtube/serve.mjs                 (serves motion/ on 127.0.0.1:8765)
//   2. the Chrome signed into the channel → studio.youtube.com (check the channel name), paste this file, then without awaiting:
//        __osbReview('out/kingdom-h-1440.mp4', '하나님의 나라 확인용 가로 1440 2026 12 07')     → poll window.__rv
//   3. node motion/youtube/yt-api.mjs recent 3 → the id · yt-api.mjs privacy unlisted <id>  (50 units)
// A multi-GB file is fetched into a Blob first (Chrome keeps big blobs on disk); keep the Studio tab in front while it uploads.
window.__osbReview = async (path, title) => {
  const S = 'http://127.0.0.1:8765/', sleep = ms => new Promise(r => setTimeout(r, ms)), log = s => (window.__rv = { ...(window.__rv || {}), step: s, at: new Date().toLocaleTimeString() });
  const wait = async (fn, ms) => { for (let t = 0; t < ms; t += 1000) { const v = fn(); if (v) return v; await sleep(1000); } return null; };
  const dlg = () => document.querySelector('ytcp-uploads-dialog'), open = () => !!dlg()?.offsetParent;
  try {
    window.__rv = { path, title }; log('fetching ' + path);
    const r = await fetch(S + path); if (!r.ok) return log('fetch failed ' + r.status);
    const b = await r.blob(); log(`fetched ${(b.size / 2 ** 20).toFixed(0)} MB`); if (b.size < 1e6) return log('file too small');
    const base = location.pathname.replace(/\/(videos|editing|analytics).*$/, '').replace(/\/$/, '') + '/videos/upload';
    if (!/\/channel\//.test(base)) return log('open studio.youtube.com/channel/<id> first');
    for (let a = 0; a < 3 && !open(); a++) { history.pushState({}, '', base + '?d=ud'); dispatchEvent(new PopStateEvent('popstate', { state: {} })); await wait(open, 8000); }
    const inp = open() && dlg().querySelector('input[type=file]'); if (!inp) return log('no upload dialog');
    const dt = new DataTransfer(); dt.items.add(new File([b], title + '.mp4', { type: 'video/mp4' })); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
    if (!(await wait(() => dlg()?.querySelector('#textbox')?.innerText?.trim(), 60000))) return log('title box never showed');
    log('uploading');
    const prog = () => (dlg()?.querySelector('ytcp-video-upload-progress')?.innerText || '').replace(/\s+/g, ' ');
    const done = await wait(() => { const p = prog(); window.__rv.progress = p.slice(0, 60); return p && !/업로드 중|Uploading/.test(p) && /업로드 완료|처리|검사|Upload complete|Processing|Checks/.test(p) && p; }, 3 * 3600e3);
    if (!done) return log('upload did not finish');
    window.__rv.link = [...(dlg()?.querySelectorAll('a') || [])].map(a => a.href).find(h => /youtu\.be\/|watch\?v=/.test(h)) || null;
    log('uploaded — closing (private draft)');
    for (let a = 0; a < 5 && open(); a++) { dlg().querySelector('#close-button, [id$="close-button"]')?.click(); await sleep(2000);
      [...document.querySelectorAll('ytcp-button, button')].find(x => x.offsetParent && /^(닫기|저장하지 않고 닫기|확인|Close)$/.test(x.innerText?.trim() || ''))?.click(); await wait(() => !open(), 6000); }
    log(open() ? 'done (dialog still open)' : 'done');
  } catch (e) { log('error ' + e.message); }
};
'studio-review.js loaded';
