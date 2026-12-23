// 튠코어 초안 입력 도우미 — 발매 페이지(web.tunecore.com)에서 붙여 돌린다. 제출은 하지 않는다(「Release Music」은 관리자 OK 뒤 사람이 하듯 따로).
//   파일 서버: PORT=8767 node motion/youtube/serve.mjs (작업 폴더의 motion/ — out/release/<slug>/ 묶음을 읽는다)
//   불러오기: await fetch('http://127.0.0.1:8767/films/song/tunecore-fill.js').then(r => r.text()).then(t => (0, eval)(t))
//   ① /releases/new?type=Album : await TC.details({ title, artist, language: 'English' })  → 날짜는 MUI 칸이라 진짜 키로(칸 클릭 · ctrl+a · MM/DD/YYYY) → TC.save()
//   ② /releases/<id>/tracks   : await TC.upload(['binson-en/binson-en-master.wav'])  (한 곡씩, 올라간 뒤 다음)
//   ③ 곡마다 Track Info를 열고 : await TC.track({ title, version, writer, lyrics: 'binson-en/binson-en-lyrics.txt' }) → 틱톡 시작은 진짜 키로 → CONTINUE
//      싱글(/releases/new?type=Single)은 ②③이 한 페이지: upload 뒤 그 자리에서 track({ writer, lyrics }) → SAVE
//   ④ /albums/<id>/artwork    : await TC.art('binson-en/binson-en-cover.jpg')
// 처음 씀 2026-12-22(새 계정 onescrollbible). 가수 「기존 음악 있나」는 아니요로 넣고, 첫 발매가 나가 가수 ID가 생기면 다음 발매들은 제출 전에 「예」+ID로 고친다.
window.TC = (() => {
  const S = 'http://127.0.0.1:8767/out/release/', sl = ms => new Promise(r => setTimeout(r, ms)), vis = e => e && e.offsetParent !== null;
  const wait = async (fn, ms = 12000) => { for (let t = 0; t < ms; t += 250) { const v = fn(); if (v) return v; await sl(250); } return null; };
  const put = async (el, v) => { el.scrollIntoView({ block: 'center' }); el.focus(); el.select?.(); document.execCommand('insertText', false, v); await sl(500); return el.value; };
  const open = async d => { d.scrollIntoView({ block: 'center' }); d.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })); await sl(900); return [...document.querySelectorAll('[role=option]')]; };
  const btn = (re, root = document) => [...root.querySelectorAll('button, a')].filter(b => vis(b) && re.test(b.innerText.trim()));
  const esc = async () => { (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true })); await sl(700); };
  const files = async (names, type) => { const dt = new DataTransfer(); for (const n of names) dt.items.add(new File([await (await fetch(S + n, { cache: 'no-store' })).blob()], n.split('/').pop(), { type })); return dt.files; };
  const details = async ({ title, artist, language }) => {
    await put(document.getElementById('name'), title); await put(document.getElementById('creatives.0.name'), artist); document.activeElement.blur(); await sl(800);
    for (const s of ['spotify', 'apple']) { document.getElementById(s + '_0_no').click(); const c = await wait(() => btn(/^CREATE NEW PROFILE$/i)[0], 5000); c?.click(); await sl(1200); }
    let o = await open(document.getElementById('language_code')); o.find(e => e.innerText.trim() === language).click(); await sl(700);
    o = await open(document.getElementById('primary_genre_id')); o.find(e => /^Christian\/Gospel$/.test(e.innerText.trim())).click(); await sl(700);
    o = await open(document.getElementById('secondary_genre_id')); o.find((e, i) => e.innerText.trim() === 'Pop' && o[i - 1]?.innerText.trim() === 'New Age').click(); await sl(700);   // Dance 밑의 Pop이 아니라 단독 Pop
    const d = document.getElementById('release_date'); d.scrollIntoView({ block: 'center' }); await sl(400); const r = d.getBoundingClientRect();
    return { title: document.getElementById('name').value, artist: document.getElementById('creatives.0.name').value, spotify: document.getElementById('spotify_0_no').checked, apple: document.getElementById('apple_0_no').checked,
      lang: document.getElementById('language_code').innerText, g1: document.getElementById('primary_genre_id').innerText, g2: document.getElementById('secondary_genre_id').innerText, dateAt: [Math.round(r.x + 45), Math.round(r.y + r.height / 2)] };
  };
  // 이미 올린 곡의 음원 바꾸기: k = 파일 칸 순서(앨범: 0 = 새 곡 추가, 1 = 1번 곡, 2 = 2번 곡 · 싱글: 0), as = 새 파일 이름(바뀐 걸 화면에서 알아보게)
  const replace = async (name, k, as) => { const i = document.querySelectorAll('input[type=file]')[k], d = new DataTransfer(); d.items.add(new File([await (await fetch(S + name, { cache: 'no-store' })).blob()], as, { type: 'audio/wav' })); const z = d.files[0].size; i.files = d.files; i.dispatchEvent(new Event('change', { bubbles: true })); return as + ' ' + z; /* 앨범 칸은 change 뒤 비워진다 — 크기는 먼저 */ };
  const save = () => { const live = document.body.innerText.match(/Your release will go live on [^.]*/)?.[0]; setTimeout(() => btn(/^SAVE$/)[0].click(), 200); return live; };
  const upload = async names => { const i = document.querySelector('input[type=file]'); i.files = await files(names, 'audio/wav'); i.dispatchEvent(new Event('change', { bubbles: true })); return [...i.files].map(f => f.name + ' ' + f.size); };
  const dlg = () => [...document.querySelectorAll('[role=dialog], .MuiDialog-root, .MuiModal-root')].find(e => /Track Title/.test(e.innerText));
  // 싱글은 창 없이 /tracks 한 페이지에 바로 뜬다(제목 칸 없음)
  const track = async ({ title, version, writer, lyrics }) => {
    const R = (await wait(dlg, 5000)) || (document.getElementById('songwriters.0') && document.body); if (!R) return 'no form'; const q = (n, v) => R.querySelector(`input[name=${n}][value=${v}]`);
    if (R.querySelector('input[name=name]')) await put(R.querySelector('input[name=name]'), title);
    if (version) { btn(/Add Version Info/, R)[0]?.click() ?? [...R.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Add Version Info')?.click(); await sl(900);
      const vi = [...R.querySelectorAll('input[type=text]')].find(i => /Version Name/.test(i.closest('.MuiFormControl-root')?.innerText || '')); await put(vi, version); await sl(700);
      [...document.querySelectorAll('[role=option]')].find(e => /^Add /.test(e.innerText.trim()))?.click(); await sl(800); }
    await put(document.getElementById('songwriters.0'), writer); document.activeElement.blur(); await sl(500);
    let o = await open(document.getElementById('mui-component-select-songwriters.0.role')); o.find(e => /^Composer and Lyricist$/.test(e.innerText.trim())).click(); await sl(800);
    const cb = () => [...R.querySelectorAll('[role=combobox]')].filter(e => e.tagName === 'DIV' && !/songwriters|creatives|lyricLanguage/.test(e.id));
    for (const [k, re] of [[0, /^programming$/i], [1, /^producer$/i]]) { o = await open(cb()[k]); o.find(e => re.test(e.innerText.trim())).click(); await sl(500); await esc(); }
    for (const [n, v] of [['previouslyReleased', 'false'], ['coverSong', 'false'], ['instrumental', 'false'], ['explicit', 'false'], ['cleanVersion', 'false']]) { (await wait(() => q(n, v), 3000)).click(); await sl(700); }
    const t = (await (await fetch(S + lyrics, { cache: 'no-store' })).text()).trim(); await put(R.querySelector('textarea[name=lyrics]'), t);
    const time = [...R.querySelectorAll('input[type=text]')].filter(i => vis(i) && !/vendor/.test(i.id + i.name)).at(-1); time.scrollIntoView({ block: 'center' }); await sl(400); const r = time.getBoundingClientRect();
    return { head: R.innerText.match(/Release Title Preview:.*/)?.[0] || R.querySelector('input[name=name]')?.value || '(싱글: 제목은 발매 제목)', writer: document.getElementById('songwriters.0').value, combos: [...R.querySelectorAll('[role=combobox]')].map(e => e.innerText.trim()).filter(Boolean),
      radios: [...R.querySelectorAll('input[type=radio]:checked')].map(e => e.name + '=' + e.value), lyrics: [t.length, R.querySelector('textarea[name=lyrics]').value.length], tiktokAt: [Math.round(r.x + 60), Math.round(r.y + r.height / 2)] };
  };
  const art = async n => { const i = document.querySelector('input[type=file][accept*=jpeg]'); i.files = await files([n], 'image/jpeg'); i.dispatchEvent(new Event('change', { bubbles: true })); return i.files[0].size; };
  return { details, save, upload, replace, track, art };
})();
