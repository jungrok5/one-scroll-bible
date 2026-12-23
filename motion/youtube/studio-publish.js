// Paste-in helper for YouTube Studio: start the thumbnail A/B test (A-exodus · B-cross · D-earth from
// motion/youtube/thumbs/<L>/) on an uploaded film and switch it to PUBLIC, then save. Run on any Studio page; it opens
// /video/<id>/edit through the SPA router. Needs the local file server (node motion/youtube/serve.mjs).
//   window.__pubLog = []; (async () => { for (const [L, id] of [['hi', '<id>']]) window.__pubLog.push(await __osbPublish(L, id)); })()
// Publishing is a public act: only for videos the user asked to make public. The A/B button does nothing in the upload
// dialog — wait until the video has been processed, then run this on its edit page. (Recovered from the 2026-10-22
// session transcript on 2026-10-23: it had only ever lived in the chat, so the 4 new languages almost went without a test.)
// Options (2026-11-16, films): thumbs = three local-server paths (default: the 14-min film's youtube/thumbs/<L>/A-exodus·B-cross·D-earth),
//   publish = false → set up the A/B test and save, but leave the visibility as it is (a film uploaded before the owner's go).
//   e.g. __osbPublish('ko', '<id>', { thumbs: ['films/christ/thumbs/A-oil.jpg', 'films/christ/thumbs/B-prayer.jpg', 'films/christ/thumbs/C-cross.jpg'], publish: false })
window.__osbPublish = async (L, id, { thumbs = null, publish = true } = {}) => {
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const wait=async(fn,ms=20000)=>{for(let t=0;t<ms;t+=250){const v=fn(); if(v) return v; await sleep(250);} return null;};
  history.pushState({},'',`/video/${id}/edit`); dispatchEvent(new PopStateEvent('popstate',{state:{}}));
  await wait(()=>location.pathname.includes(id) && document.querySelector('ytcp-video-metadata-editor #textbox') && document.querySelector('[aria-label="동영상 공개 상태 수정"]')); await sleep(2500);
  const r={L,id,title:document.querySelector('#textbox')?.innerText.slice(0,30)};
  const abOpen=()=>[...document.querySelectorAll('ytcp-dialog')].find(d=>d.offsetParent && d.innerText.includes('썸네일만'));
  [...document.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent && b.innerText.trim()==='A/B 테스팅')?.click();
  const dlg=await wait(abOpen);
  [...dlg.querySelectorAll('*')].find(e=>e.children.length===0 && e.textContent.trim()==='썸네일만').click(); await sleep(1000);
  const ins=[...dlg.querySelectorAll('input#file-loader')]; const files=thumbs || ['A-exodus','B-cross','D-earth'].map(n=>`youtube/thumbs/${L}/${n}.jpg`);
  for(let k=0;k<Math.min(files.length,3);k++){   // 2–3장(A/B는 두 장도 됨 — 「love」 2026-12-21)
   const b=await (await fetch(`http://127.0.0.1:8765/${files[k]}`)).blob(); const dt=new DataTransfer(); dt.items.add(new File([b],`${L}-${files[k].split('/').pop()}`,{type:'image/jpeg'})); ins[k].files=dt.files; ins[k].dispatchEvent(new Event('change',{bubbles:true})); await sleep(1500); }
  await wait(()=>dlg.innerText.includes('준비 완료'),15000); r.abReady=dlg.innerText.includes('준비 완료');
  for(let k=0;k<4 && abOpen();k++){ [...dlg.querySelectorAll('ytcp-button, button')].find(b=>b.innerText.trim()==='테스트 설정')?.click(); await sleep(1500); }
  r.abClosed=!abOpen();
  if (publish) { document.querySelector('[aria-label="동영상 공개 상태 수정"]').click(); await sleep(1500);
  const pub=await wait(()=>[...document.querySelectorAll('tp-yt-paper-radio-button[name=PUBLIC]')].find(x=>x.offsetParent)); pub.click(); await sleep(800);
  [...document.querySelectorAll('ytcp-button, button')].filter(b=>b.offsetParent && b.innerText.trim()==='완료').at(-1)?.click(); await sleep(1200); }
  r.vis=document.querySelector('ytcp-video-metadata-visibility')?.innerText.replace(/\s+/g,' ').trim();
  if (r.abReady && r.abClosed && (!publish || /공개 상태 공개/.test(r.vis))) { document.querySelector('ytcp-button#save').click(); await sleep(1000); r.saved=!!(await wait(()=>/저장됨/.test(document.querySelector('tp-yt-paper-toast, ytcp-toast')?.innerText||'') || document.querySelector('ytcp-button#save')?.hasAttribute('disabled'),25000)); }
  await sleep(2500); return r;
};

// One thumbnail on a video that has had an A/B test (2026-12-15, 「kingdom」 #301–#307): once a test has run on a video, a plain
// thumbnail change fails — Studio save says "동영상을 저장하지 못했습니다" (metadata_update → videoStill.success:false) and the API
// thumbnails.set answers 403, even after the test is stopped. What works: start a NEW test whose option 1 is the wanted picture
// (this deletes the old test's report — ask first), save, then end it on option 1 ("이 옵션 설정" → 중지) once it has started (~1 min).
//   await __osbThumb('<id>', 'films/kingdom/thumbs/A-peter.jpg', 'films/kingdom/thumbs/A-veil.jpg')   // step 1: new test + save
//   await __osbThumbKeep('<id>')                                                                         // step 2: keep option 1
window.__osbThumb = async (id, want, other) => {
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const wait=async(fn,ms=20000)=>{for(let t=0;t<ms;t+=250){const v=fn(); if(v) return v; await sleep(250);} return null;};
  const vis=()=>[...document.querySelectorAll('ytcp-dialog, tp-yt-paper-dialog')].filter(d=>d.offsetParent), btn=(root,t)=>[...root.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent && b.innerText.trim()===t);
  history.pushState({},'',`/video/${id}/edit`); dispatchEvent(new PopStateEvent('popstate',{state:{}}));
  await wait(()=>location.pathname.includes(id) && document.querySelector('ytcp-video-metadata-editor #textbox')); await sleep(3000);
  btn(document,'A/B 테스팅')?.click(); await sleep(2500);
  if (btn(document,'새 테스트')) { btn(document,'새 테스트').click(); const c=await wait(()=>vis().find(d=>d.innerText.includes('새 실험을 시작')),6000); if (c) { btn(c,'계속').click(); await sleep(2500); } }
  const dlg=await wait(()=>vis().find(d=>d.innerText.includes('썸네일만'))); if (!dlg) return { id, error: 'no A/B dialog' };
  [...dlg.querySelectorAll('*')].find(e=>e.children.length===0 && e.textContent.trim()==='썸네일만').click(); await sleep(1200);
  const ins=[...dlg.querySelectorAll('input#file-loader')];
  for (const [k,f] of [want,other].entries()) { const b=await (await fetch(`http://127.0.0.1:8765/${f}?t=${Date.now()}`)).blob(); const dt=new DataTransfer(); dt.items.add(new File([b],f.split('/').pop(),{type:'image/jpeg'})); ins[k].files=dt.files; ins[k].dispatchEvent(new Event('change',{bubbles:true})); await sleep(1500); }
  const ready=!!(await wait(()=>dlg.innerText.includes('준비 완료'),15000));
  for (let k=0;k<4 && dlg.offsetParent;k++) { btn(dlg,'테스트 설정')?.click(); await sleep(1500); }
  document.querySelector('ytcp-button#save').click(); await sleep(6000); return { id, ready, saved: document.querySelector('ytcp-button#save')?.hasAttribute('disabled') };
};
window.__osbThumbKeep = async (id) => {   // end the test on option 1; returns started:false while Studio still says "테스트를 시작하는 중" — run again later
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const vis=()=>[...document.querySelectorAll('ytcp-dialog, tp-yt-paper-dialog')].filter(d=>d.offsetParent);
  const btn=(root,t)=>[...root.querySelectorAll('ytcp-button, button')].find(b=>b.innerText.trim()===t);
  if (!location.pathname.includes(id)) { history.pushState({},'',`/video/${id}/edit`); dispatchEvent(new PopStateEvent('popstate',{state:{}})); await sleep(5000); }
  [...document.querySelectorAll('ytcp-button, button')].find(b=>b.offsetParent && b.innerText.trim()==='A/B 테스팅')?.click(); await sleep(2500);
  const rep=vis().find(d=>d.innerText.includes('테스트 보고서')); if (!rep || !rep.innerText.includes('테스트 실행 중')) { if (rep) btn(rep,'완료')?.click(); return { id, started: false }; }
  btn(rep,'이 옵션 설정')?.click(); await sleep(1500);
  const c=vis().find(d=>d.innerText.includes('중지 및 동영상 세부정보 설정')); btn(c,'중지')?.click(); await sleep(3000); return { id, started: true, stopped: !!c };
};
