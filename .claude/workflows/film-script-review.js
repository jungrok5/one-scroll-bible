export const meta = {
  name: 'film-script-review',
  description: 'A film script read by four fixed reviewers (theology + three viewers), scores per part, issues by severity — report only',
  phases: [{ title: 'Review', detail: 'theology · novice 63 · believer 48 · non-believer 34, in parallel' }],
}
// Stage 3 of the film pipeline (motion/films/film.mjs task <film> review). Same reviewers, same brief, same output every time.
// args: { film: '<folder under motion/films>' }. The result is saved by the main session as motion/reviews/film-<film>-script.json
// and rendered with `node motion/films/pipeline/review-md.mjs <film>` (the gate reads that .md).
const film = (args && args.film) || args, AT = (args && args.at) || ''  // Date is unavailable in workflow scripts: pass args.at
// (A named Workflow run uses the copy loaded when the session started — after editing this file, run it by scriptPath or in a new session;
//  「kingdom」 2026-12-14: only=[theology] was ignored and all four ran.)
// args.only: reviewer keys to run (e.g. ['theology'] — a re-check of lines added after the full review, on the maintainer's word;
//            「kingdom」 2026-12-14 "좋아 진행해"); args.focus: line ids added/changed since that review (prefixed to the brief)
const ONLY = (args && Array.isArray(args.only) && args.only.length) ? args.only : null, FOCUS = (args && args.focus) || ''
if (!film || typeof film !== 'string') throw new Error('args.film is required')

const BASE = `영상 「${film}」의 원고를 읽고 보고만 한다(파일을 고치지 않는다).
읽을 것: motion/films/${film}/script.json(줄마다 id·part·kind·text·cite), motion/films/${film}/review.json의 parts(부 이름·느낌·핵심 줄·이야기)와 logline.
영상의 형식은 review.json format을 따른다(없으면 세로 쇼츠 3분 이하, long이면 가로 본편 + 장면마다 쇼츠). 화면 글자는 성경 인용(개역개정 그대로)과 해설 자막이다.
부(part)마다 감동 0–5, 전율 0–5를 정수로 매기고, 넘기고 싶어지는 순간이 있으면 그 줄 id와 이유를 적는다.
이해 확인(관리자·아내 2026-11-18 「kingdom」: 초안을 다 보고도 "그래서 하나님 나라가 뭐지?"): 원고만 보고 이 영상이 답하려는 핵심 질문(review.json core_question.q, 없으면 logline에서 네가 뽑은 질문)에 너 자신의 말로 한 문장 답을 써서 summary 맨 앞에 "이해: …"로 둔다. 원고 안에 그 답이 평이한 말로 나오지 않아 답을 못 쓰거나, 상징·옛말·인용으로만 짐작해야 하면 issues에 severity MAJOR, line "core_question"으로 적는다(시청자 셋은 네 인물의 지식으로만 답한다 — 네가 원래 아는 신학으로 빈칸을 채우지 않는다).
다시 말하기(관리자·아내 2026-12-12 「kingdom」 v4, 같은 지적 세 번째: "다 봤는데 하나님 나라가 이런 거구나라고 말을 못하겠네. 내용엔 다 있는데"): 원고를 처음부터 끝까지 한 번만, 영상처럼 순서대로 읽은 뒤 다시 들춰 보지 말고, 이 영상을 친구에게 세 문장으로 다시 말해 summary에 "다시 말하기: …"로 둔다. 정의 문장이 원고 어딘가에 '있는지'는 따지지 않는다. 그 세 문장의 주어가 핵심 질문의 답이 아니라 사람 이야기(주인공이 넘어지고 회복됨 등)이면 issues에 MAJOR, line "core_question" — 감정이 가장 큰 순간들이 그 답과 묶여 있지 않다는 뜻이다.
고칠 점은 BLOCKER(내보내면 안 됨) · MAJOR(꼭 고침) · MINOR · NOTE로 나누고, 줄 id와 구체적인 대안 문장을 함께 낸다. 한국어로.`

const REVIEWERS = [
  { key: 'theology', who: '관점 검수자', prompt: `너는 복음주의·개혁주의 구속사 관점과 개역개정을 기준으로 원고를 검수한다(웨스트민스터 신앙고백·대소교리를 안다).
성경 본문을 바꾸거나 잇대어 새 문장을 만든 곳, 교리적으로 틀리거나 오해를 부를 표현, 본문이 말하지 않는 것을 단정한 곳, 민감한 주제의 표현을 찾는다.
점수는 1번 대상(성경 잘 모르는 크리스천)이 받을 감동·전율을 네가 추정해 매긴다.` },
  { key: 'novice63', who: '성경 잘 모르는 크리스천(63세, 1번 대상)', prompt: `너는 63세, 교회는 다니지만 성경을 거의 읽어 본 적이 없는 크리스천이다. 휴대폰과 TV로 유튜브를 보고, 어려운 말이나 낯선 이름이 나오면 넘긴다.
네가 실제로 느낄 감동·전율을 솔직하게 매기고, 무슨 말인지 모르겠는 곳(이름·지명·연결)을 꼭 짚는다.` },
  { key: 'believer48', who: '성경 잘 아는 신자(48세, TV로 봄)', prompt: `너는 48세, 성경을 여러 번 통독한 신자다. 주로 거실 TV로 본다. 이미 아는 이야기라 새로 보이는 연결이 있어야 전율을 느낀다.
본문 연결의 정확성, 뻔한 곳, 더 강한 구절이 있는 곳을 짚는다.` },
  { key: 'nonbeliever34', who: '비신자(34세)', prompt: `너는 34세, 교회에 다니지 않는 사람이다. 쇼츠 피드에서 우연히 이 영상을 만났다. 종교적 강요로 느껴지는 곳, 첫 3초에 넘길 이유, 끝까지 보게 만드는 것을 솔직히 말한다.
(이 채널의 우선순위는 1번 대상이므로 네 의견은 참고로만 쓰인다.)` },
]
const SCHEMA = {
  type: 'object',
  properties: {
    parts: { type: 'array', items: { type: 'object', properties: { part: { type: 'string' }, gamdong: { type: 'integer', minimum: 0, maximum: 5 }, jeonyul: { type: 'integer', minimum: 0, maximum: 5 }, swipe: { type: 'string' } }, required: ['part', 'gamdong', 'jeonyul'] } },
    issues: { type: 'array', items: { type: 'object', properties: { severity: { type: 'string', enum: ['BLOCKER', 'MAJOR', 'MINOR', 'NOTE'] }, line: { type: 'string' }, text: { type: 'string' }, fix: { type: 'string' } }, required: ['severity', 'text'] } },
    summary: { type: 'string' },
  },
  required: ['parts', 'issues', 'summary'],
}

phase('Review')
const FOC = FOCUS ? `\n\n지난 리뷰 뒤에 새로 넣거나 바꾼 줄(+ 새 줄 · ~ 바꾼 줄 · - 뺀 줄): ${FOCUS}\n이 줄들을 특히 꼼꼼히 보되, 앞뒤 흐름 속에서 읽는다(원고 전체를 읽는다).` : ''
const results = await parallel(REVIEWERS.filter(r => !ONLY || ONLY.includes(r.key)).map(r => () =>
  agent(`${BASE}${FOC}\n\n${r.prompt}`, { label: `review:${r.key}`, phase: 'Review', schema: SCHEMA }).then(v => ({ key: r.key, who: r.who, ...v }))))
return { film, at: AT, reviewers: results }
