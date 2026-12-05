// 「kingdom」 10차 원고 리뷰 선택 항목 — 관리자 #152 "네 의견대로 하자. 그리고 28번 하자" (2026-12-05).
// 4 N40 질문으로 · 15 Q19c를 Q11 메아리로(그림) · 18 눅 22:32 화면 글자(N168 뒤, 읽지 않음) · 19 N152 → 막 15:27 인용
// 25 N167 → 요 21:17 베드로의 대답 · 27 Q20b·N36c 뺌 · 28 Q21을 마 25 뒤로 · 29 벧전 5:2로 '내 양을 먹이라' 회수(N173 뒤)
// 그림이 시간 기준으로 쓰는 N152·N167은 지우지 않고 voice:null(읽지 않음)로 남긴다. Q20b·N36c는 지운다(그림은 이어 붙이기에서 고침).
//   node motion/films/kingdom/rounds/script-10d-spec.mjs [출력 경로]   (기본 = script.json, 그다음 script-retime)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), F = join(HERE, '..', 'script.json'), OUT = process.argv[2] || F;
const raw = readFileSync(F, 'utf8'), s = JSON.parse(raw);
const N = (id, part, text, screen) => ({ id, part, kind: 'narr', text, screen });
const LB = (id, part, text) => ({ id, part, kind: 'label', voice: null, text, screen: '인용 위 작은 표기' });
const Q = (id, part, usfm, cite, text, hl, screen, extra = {}) => ({ id, part, kind: 'quote', usfm, cite, text, hl, screen, ...extra });

const TEXT = {
 N40: "'하나님 나라가 가까이 왔다'는 말이 / 왜 기쁜 소식이었을까요? / 세상의 왕은 처음부터 하나님이십니다.",          // 4 · 비신자
};
const SCREEN = {
 // 15 · 48세 NOTE: 막 10:45와 눅 19:10이 둘 다 '인자가 온 것은' — 같은 자리·서체·빛으로 띄워 눈으로 메아리가 보이게
 Q19c: '길 위의 빛이 멀리 어두운 골목까지 닿음 — "인자가 온 것은"을 3부 Q11과 같은 자리·서체·빛으로 띄워 메아리가 보이게(#152)',
 Q11: '(그대로) — "인자가 온 것은"의 자리·서체·빛을 4부 Q19c가 그대로 되받음(#152)',
 // 27 · Q20b를 빼므로 그 문들(떡·물·나그네)이 N36 그림에 들어가 Q20의 '한 것'을 보여 준다
 N36: '밤의 골목, 문마다 작은 등불 — 카메라가 문들을 천천히 지나감: 떡을 건네는 손 · 물 한 그릇 · 나그네를 들이는 문, 모두 같은 따뜻한 빛(#152, 뺀 Q20b의 그림)',
};
const SILENT = {
 N152: '읽지 않음(#152) — 막 15:27 인용(Q131)이 대신함. 그림 시간 기준으로만 남김',
 N167: '읽지 않음(#152) — 베드로의 대답(Q119)이 대신함. 그림 시간 기준으로만 남김',
};
const DROP = new Set(['Q20b', 'N36c']);                                                            // 27 · 48세
const INSERT_AFTER = {
 N152: [Q('Q131', 6, 'MRK.15.27', '마가복음 15:27', '강도 둘을 예수와 함께 십자가에 못 박으니 / 하나는 그의 우편에, 하나는 좌편에 있더라', '하나는 그의 우편에, 하나는 좌편에',
  '카메라가 빠지며 좌우의 두 십자가가 드러남')],                                                 // 19 · 48세 (막 10:37과 같은 낱말)
 N167: [LB('L111', 7, '세 번째 물으실 때, 베드로가 근심하여'),
  Q('Q119', 7, 'JHN.21.17', '요한복음 21:17', '주님 모든 것을 아시오매 / 내가 주님을 사랑하는 줄을 주님께서 아시나이다', '주님께서 아시나이다',
   '베드로가 고개를 듦(뒷모습), 호수 위로 해가 오름')],                                           // 25 · 48세 (Q109 '각오하였나이다'와 대비)
 N168: [LB('L110', 7, '누가복음 22장 · 그 밤, 닭이 울기 전에 하신 말씀'),
  Q('Q132', 7, 'LUK.22.32', '누가복음 22:32', '내가 너를 위하여 네 믿음이 떨어지지 않기를 기도하였노니 / 너는 돌이킨 후에 네 형제를 굳게 하라', '너는 돌이킨 후에',
   '읽지 않는 화면 글자 — 호숫가 두 실루엣 위로 그 밤의 등불이 잠깐 겹침(5부 Q114 "주께서 돌이켜"와 같은 낱말)', { voice: null })], // 18 · 48세 방법 2
 N173: [N('N174', 8, "숯불 앞에서 '내 양을 먹이라'는 말씀을 들은 그 어부는, / 훗날 편지에 이렇게 썼습니다.", '등잔 아래 늙은 손이 두루마리에 글을 씀 — 창밖 멀리 호수'),
  LB('L15', 8, '베드로전서 5장 · 베드로가 교회의 장로들에게'),
  Q('Q140', 8, '1PE.5.2', '베드로전서 5:2', '너희 중에 있는 하나님의 양 무리를 치되', '양 무리를 치되', '두루마리의 글자가 빛나고, 그 빛이 언덕의 양 떼와 사람들 위로 번짐')], // 29 · 48세
};
// 28 · 비신자 NOTE: 끝이 한 번만 오게 — 그날(N29) → 마 25(N36·L13·Q20) → 완성(L14·Q21) → 그날까지(N180)
const P8_TAIL = ['N29', 'N36', 'L13', 'Q20', 'L14', 'Q21', 'N180'];

const seen = new Set(), out = [];
const apply = l => {
 if (TEXT[l.id]) { seen.add(l.id); l = { ...l, text: TEXT[l.id] }; }
 if (SCREEN[l.id]) { seen.add(l.id); l = { ...l, screen: SCREEN[l.id] }; }
 if (SILENT[l.id]) { seen.add(l.id); l = { ...l, voice: null, note: SILENT[l.id] }; }
 return l;
};
for (const l0 of s.lines) {
 if (DROP.has(l0.id)) { seen.add(l0.id); continue; }
 out.push(apply(l0));
 for (const x of INSERT_AFTER[l0.id] || []) out.push(x);
 if (INSERT_AFTER[l0.id]) seen.add(l0.id);
}
// 8부 끝 순서 바꾸기: P8_TAIL에 든 줄을 N29 자리부터 그 순서로 다시 놓는다
const at0 = out.findIndex(l => l.id === P8_TAIL[0]), tail = P8_TAIL.map(id => out.find(l => l.id === id));
if (tail.some(x => !x)) throw new Error('8부 줄 없음: ' + P8_TAIL.filter((id, i) => !tail[i]));
const rest = out.filter(l => !P8_TAIL.includes(l.id));
rest.splice(at0, 0, ...tail);
const want = [...Object.keys(TEXT), ...Object.keys(SCREEN), ...Object.keys(SILENT), ...DROP, ...Object.keys(INSERT_AFTER)];
const miss = want.filter(id => !seen.has(id)); if (miss.length) throw new Error('없는 id: ' + miss);
const ids = rest.map(l => l.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i); if (dup.length) throw new Error('같은 id: ' + dup);
// 새 줄의 at은 앞 줄 + 0.1(임시) — script-retime이 다시 매긴다
// (moved lines too: script-retime sorts by `at`, so a moved line that keeps its old `at` would go back to its old place — 10-5 run 1
//  put L14·Q21 before N36 again; every `at` is now made non-decreasing in the new order)
let prev = 0; for (const l of rest) { if (l.at == null || l.at < prev) l.at = +(prev + .1).toFixed(1); prev = l.at; }
writeFileSync(OUT, JSON.stringify({ ...s, lines: rest }, null, 1) + (raw.endsWith('\n') ? '\n' : ''));
console.log('줄 ' + s.lines.length + ' → ' + rest.length + ' · 8부 끝: ' + rest.slice(rest.findIndex(l => l.id === 'N29')).map(l => l.id).join(' '));
