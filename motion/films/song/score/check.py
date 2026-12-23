# 악보 PDF 검사 — 페이지마다 (1) 악보·가사가 바닥 글(이용 범위·쪽 번호)이나 머리 글에 닿지 않는지 (2) 깨지는 글꼴(Type3 — 가변 글꼴을 인쇄하면 생김)이 없는지
#   python check.py <pdf> [...]   → 문제 있으면 종료 코드 1 (make.mjs가 돌린다; 관리자 2026-12-15 「첫 장 맨 밑에도 겹치네 밑에 텍스트랑」)
import sys, fitz
sys.stdout.reconfigure(encoding="utf-8")
GAP = 8  # pt — 악보 맨 아래와 바닥 글 사이 최소 틈
bad = 0
for f in sys.argv[1:]:
    d = fitz.open(f)
    for i, p in enumerate(d):
        blocks = [b for b in p.get_text('dict')['blocks'] if 'lines' in b]
        txt = lambda b: ' '.join(s['text'] for l in b['lines'] for s in l['spans'])
        foot = [b for b in blocks if b['bbox'][1] > p.rect.height * .85 and ('/' in txt(b) or '초안' in txt(b) or 'one-scroll' in txt(b) or '©' in txt(b))]
        top = min((b['bbox'][1] for b in foot), default=p.rect.height)
        body = [b for b in blocks if b not in foot and b['bbox'][1] < top]
        low = max((b['bbox'][3] for b in body), default=0)
        draws = [r['rect'] for r in p.get_drawings() if r['rect'].y1 < top and r['rect'].width < p.rect.width * .8]   # 바닥 글 위 가로선(쪽 너비)은 뺀다
        lowd = max((r.y1 for r in draws), default=0)
        if foot and max(low, lowd) > top - GAP:
            bad += 1; print(f'✗ {f} {i + 1}쪽: 악보 맨 아래 {max(low, lowd):.0f}pt — 바닥 글 {top:.0f}pt에 닿음')
        # 줄끼리 겹침(가사 줄과 다음 단의 코드·음표가 포개짐)
        for a in body:
            for b in body:
                if a is b: continue
                x = min(a['bbox'][2], b['bbox'][2]) - max(a['bbox'][0], b['bbox'][0]); y = min(a['bbox'][3], b['bbox'][3]) - max(a['bbox'][1], b['bbox'][1])
                if x > 2 and y > 3 and txt(a).strip() and txt(b).strip() and id(a) < id(b):
                    bad += 1; print(f'✗ {f} {i + 1}쪽: 글자 겹침 「{txt(a)[:12]}」/「{txt(b)[:12]}」'); break
    t3 = sorted({x[3] for pg in d for x in pg.get_fonts() if x[2] == 'Type3' and 'Leipzig' not in x[3]})
    if t3: bad += 1; print(f'✗ {f}: Type3 글꼴 {t3} — 깨져 보일 수 있다(가변 글꼴 말고 맑은 고딕·나눔고딕)')
print('✓ 악보 PDF 겹침·글꼴' if not bad else f'{bad}개 문제'); sys.exit(1 if bad else 0)
