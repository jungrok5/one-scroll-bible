// 「kingdom」 10차 원고 리뷰(2026-12-05, 4인) 반영 — 관리자 #151 "권장은 다 넣고 불필요는 하지 말고".
// 권장 3·5·6·7·8·9·12가·13·17·20·22·24·26·32. script.json을 그 자리에서 고친다(줄 순서·id 그대로). at은 그다음 script-retime.
//   node motion/films/kingdom/rounds/script-10c-spec.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), F = join(HERE, '..', 'script.json');
const raw = readFileSync(F, 'utf8'), s = JSON.parse(raw);
const TEXT = {
 N42: '그날부터 세상은 아파졌습니다. / 병과 죽음, 미움과 눈물.',                                          // 3 · 63세
 N46: '밀려나 있던 사람들이 / 그분과 한 식탁에 앉았습니다.',                                              // 5 · 관점 NOTE
 N111: '베드로의 집에서는, / 열병으로 누워 있던 장모가 일어나 / 예수님 일행을 섬겼습니다.',              // 6 · 관점 NOTE (마 8:15)
 N22d: "예수님은 자신을 사람의 아들, '인자'라 부르시며, / 왜 오셨는지 말씀하셨습니다.",                  // 7 · 63세
 N126: '베드로와 함께 그물을 버린 야고보와 요한은 / 영광의 자리, 오른편과 왼편에 앉게 해 달라고 구했습니다.', // 8 · 63세 (눅 5:10–11)
 N23c: '섬기러 오신 왕은 / 십자가에 달리셨습니다.',                                                      // 9 · 관점 NOTE ('결국' 뺌)
 N135b: '평화를 주러 친히 찾아오신 왕을, / 그 성은 알아보지 못했습니다.',                                // 12(가) · 관점 MINOR
 N131: '가장 작은 씨가 자라 새들이 깃드는 나무가 되듯, / 그 나라는 예수님과 갈릴리 어부 몇 사람으로 시작되었습니다.', // 13 · 관점 MINOR
 N142: '그날 밤, 무리가 칼과 몽둥이를 들고 / 예수님을 잡으러 왔습니다.',                                // 17 · 63세
 L109: '요한복음 18장 · 21장 — 같은 숯불',                                                               // 22 · 셋 (번역 차이는 설명란으로)
 N166: '세 번 부인한 사람에게, / 예수님은 그의 본래 이름 시몬을 부르시며 세 번 물으셨습니다.',           // 24 · 63세 (Q118 '시몬')
 N36: '그날 왕은 그 나라 사람들에게 / 이렇게 말씀하실 것입니다.',                                        // 26 · 63세
 E1: '영상 속 주요 말씀 · 마가복음 1장 · 누가복음 5장 · 마태복음 16장 · 누가복음 19장 · 누가복음 22장 · 마가복음 15장 · 마가복음 16장 · 요한복음 21장 · 사도행전 1–2장 · 마태복음 25장', // 32 · 관점+48세
};
// 20 · 비신자 NOTE: N25e는 바로 뒤 표기 L8d와 같은 말 — 읽지 않는다. 휘장 그림(veil-temple.js)이 B.N25e에 맞춰 움직이므로 줄은 남기고 voice:null.
const SILENT = { N25e: '읽지 않음(#151) — 바로 뒤 표기 L8d와 같은 말. 그림 시간 기준으로만 남김' };
const seen = new Set();
const lines = s.lines.map(l => {
 if (TEXT[l.id]) { seen.add(l.id); l = { ...l, text: TEXT[l.id] }; }
 if (SILENT[l.id]) { seen.add(l.id); l = { ...l, voice: null, note: SILENT[l.id] }; }
 return l;
});
const miss = [...Object.keys(TEXT), ...Object.keys(SILENT)].filter(id => !seen.has(id));
if (miss.length) throw new Error('없는 id: ' + miss);
writeFileSync(F, JSON.stringify({ ...s, lines }, null, 1) + (raw.endsWith('\n') ? '\n' : ''));
console.log('고친 줄 ' + seen.size);
