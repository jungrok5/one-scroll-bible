# 주제곡 썸네일·표지 (관리자 #217 "노래는 썸네일이 진짜 중요해") — 설정은 theme/thumbs.json, 그림은 theme/thumbs/src/
#   py motion/films/song/thumbs.py <film>   → theme/thumbs/<이름>.jpg (가로 h · 1시간 loop · 세로 v) + sheet.jpg(휴대폰 피드 크기로 한눈에)
# 세로 표지 그림이 없으면 frame [렌더, 본편 초]에서 뽑는다(motion/out/<work>/v-<렌더>.mp4).
import os, sys, json, subprocess, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = sys.argv[1]; FILM, _, SLUG = REF.partition(':')  # <film> 또는 <film>:<곡> (lib.mjs songRef)
THEME = os.path.join(ROOT, 'motion', 'films', FILM, 'sound', ('theme-' + SLUG) if SLUG else 'theme'); HERE = os.path.join(THEME, 'thumbs')
CFG = json.load(open(os.path.join(THEME, 'thumbs.json'), encoding='utf-8')); SONG = json.load(open(os.path.join(THEME, 'song.json'), encoding='utf-8'))
EDIT = json.load(open(os.path.join(THEME, 'mv-edit.json'), encoding='utf-8'))
FONTS = os.path.join(ROOT, 'motion', 'out', 'fonts'); os.makedirs(FONTS, exist_ok=True)
URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf'
GOLD = (255, 204, 80); WHITE = (255, 255, 255); INK = (12, 10, 8); W, H = 1280, 720; TAG = CFG['tag']

def font(size, var='Black'):
    p = os.path.join(FONTS, 'NotoSansKR.ttf')
    if not os.path.exists(p): urllib.request.urlretrieve(URL, p)
    f = ImageFont.truetype(p, size)
    try: f.set_variation_by_name(var)
    except Exception: pass
    return f

def text(base, xy, s, f, fill, stroke):
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((xy[0] + 6, xy[1] + 8), s, font=f, fill=(0, 0, 0, 200), stroke_width=stroke, stroke_fill=(0, 0, 0, 200))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
    ImageDraw.Draw(base).text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=INK)

def fit(s, size, maxw, stroke):
    while size > 60 and ImageDraw.Draw(Image.new('RGB', (8, 8))).textbbox((0, 0), s, font=font(size), stroke_width=stroke)[2] > maxw: size -= 6
    return font(size)

def save(im, name): out = os.path.join(HERE, name + '.jpg'); im.convert('RGB').save(out, quality=92); print(out); return im

def grab(c, ori):   # 그림이 없으면 frame [렌더, 본편 초]에서 뽑는다(motion/out/<work>/<h|v>-<렌더>.mp4)
    src = os.path.join(HERE, 'src', c['src'])
    if not os.path.exists(src) and c.get('frame'):
        r, t = c['frame']; f0 = next(x[1] for x in EDIT['renders'] if x[0] == r)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t - f0), '-i', os.path.join(ROOT, 'motion', 'out', SONG['work'], f'{ori}-{r}.mp4'), '-frames:v', '1', '-q:v', '2', src], check=True)
    return src

def make_badge(im, badge, color, x1, y0):   # 오른쪽 위(가로) / 가운데 위(세로) 띠 — 1시간 = 빨강, 다른 판(기타 버전 등) = 나무색 (관리자 2026-12-17)
    f = font(54); bw = ImageDraw.Draw(im).textbbox((0, 0), badge, font=f)[2]
    x0 = x1 - bw - 58 if x1 else (im.width - bw - 58) // 2
    ImageDraw.Draw(im).rounded_rectangle((x0, y0, x0 + bw + 58, y0 + 94), 18, fill=tuple(color) + (255,))
    ImageDraw.Draw(im).text((x0 + 29, y0 + 10), badge, font=f, fill=WHITE)

def make_h(c, badge=None):
    badge = badge or c.get('badge')
    im = Image.open(grab(c, 'h')).convert('RGB'); z = c.get('zoom', 1.0)
    im = im.resize((int(W * z), int(W * z * im.height / im.width)), Image.LANCZOS)
    x0 = int(min(max(c.get('focus', .5) * im.width - .66 * W, 0), im.width - W)); y0 = (im.height - H) // 2
    im = im.crop((x0, y0, x0 + W, y0 + H))
    if c.get('shift'):   # 그림을 오른쪽으로 밀기(px) — 왼쪽 빈 곳은 거울로 비친 그림을 흐려 채운다(어차피 글 뒤 어둠 띠 아래). 관리자 2026-12-17 「이미지를 우측으로 좀 보내야 배랑 사람이 조금 더 보이겠다」
        k = int(c['shift']); moved = Image.new('RGB', (W, H)); moved.paste(im, (k, 0))
        moved.paste(im.crop((0, 0, k, H)).transpose(Image.FLIP_LEFT_RIGHT).filter(ImageFilter.GaussianBlur(18)), (0, 0)); im = moved
    im = ImageEnhance.Brightness(im).enhance(c.get('bright', 1.0)).convert('RGBA')
    shade = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(shade)
    for x in range(W): d.line([(x, 0), (x, H)], fill=(6, 4, 2, int(235 * c.get('shade', 1.0) * min(1, max(0, 1.2 - x / (W * .6))) ** .9)))
    im.alpha_composite(shade)
    text(im, (56, 110), c['top'], fit(c['top'], 72, 640, 6), WHITE, 6)
    text(im, (40, 205), c['big'], fit(c['big'], 190, 660, 14), GOLD, 14)
    tail = c.get('tail', TAG); x = 58
    if c.get('note'):   # 노래라는 표시 — 금색 ♫ (관리자 2026-12-17 「노래인 것을 인지할 다른 것도… 음악 아이콘이나?」)
        fn = font(58, 'Bold'); text(im, (x, 548), '♫', fn, GOLD, 5); x += ImageDraw.Draw(im).textbbox((0, 0), '♫', font=fn)[2] + 14
    text(im, (x, 560), tail, font(44, 'Bold'), WHITE, 5)
    if badge: make_badge(im, badge, c.get('badge_color', (196, 30, 30)), W - 34, 34)
    return im

def make_v(c):
    VW, VH = 1080, 1920
    im = Image.open(grab(c, 'v')).convert('RGB').resize((VW, VH), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(c.get('bright', 1.05)).convert('RGBA')
    shade = Image.new('RGBA', (VW, VH)); d = ImageDraw.Draw(shade)
    for y in range(VH): d.line([(0, y), (VW, y)], fill=(6, 4, 2, int(200 * max(0, 1 - abs(y - 560) / 420) ** 1.2)))
    im.alpha_composite(shade)
    def centered(y, s, f, fill, stroke):
        w = ImageDraw.Draw(im).textbbox((0, 0), s, font=f, stroke_width=stroke)[2]; text(im, ((VW - w) // 2, y), s, f, fill, stroke)
    centered(330, c['top'], fit(c['top'], 96, 980, 8), WHITE, 8); centered(450, c['big'], fit(c['big'], 200, 980, 16), GOLD, 16)
    tail = c.get('tail', TAG); ft = font(52, 'Bold')
    if c.get('note'):
        fn = font(68, 'Bold'); d = ImageDraw.Draw(im); wn = d.textbbox((0, 0), '♫', font=fn)[2]; wt = d.textbbox((0, 0), tail, font=ft, stroke_width=6)[2]; x = (VW - wn - 16 - wt) // 2
        text(im, (x, 1546), '♫', fn, GOLD, 6); text(im, (x + wn + 16, 1560), tail, ft, WHITE, 6)
    else: centered(1560, tail, ft, WHITE, 6)
    if c.get('badge'): make_badge(im, c['badge'], c.get('badge_color', (196, 30, 30)), None, 740)   # 큰 글 바로 아래 — 인스타 격자(가운데 3:4, y 240–1680) 안
    return im

def make_sq(c):   # 음원 표지(정사각 3000 — 튠코어·스포티파이). 글은 곡 제목과 가수명만(가게 규칙: 주소·SNS·가격 글 금지, 글은 등록 정보와 똑같이) — release.mjs
    Q = 3000; im = Image.open(grab(c, c.get('ori', 'h'))).convert('RGB'); z = c.get('zoom', 1.0)
    s = int(min(im.size) / z); f = c.get('focus', .5)
    x0 = int(min(max(f * im.width - s / 2, 0), im.width - s)) if im.width > im.height else (im.width - s) // 2
    y0 = int(min(max(f * im.height - s / 2, 0), im.height - s)) if im.height > im.width else (im.height - s) // 2
    im = im.crop((x0, y0, x0 + s, y0 + s)).resize((Q, Q), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(c.get('bright', 1.0)).convert('RGBA')
    shade = Image.new('RGBA', (Q, Q)); d = ImageDraw.Draw(shade)
    up = c.get('place') == 'top'   # 글 자리: 아래(기본) 또는 위(그림 아래쪽에 사람·배가 있을 때)
    for y in range(Q): k = (1 - y / Q) if up else y / Q; d.line([(0, y), (Q, y)], fill=(6, 4, 2, int(225 * c.get('shade', 1.0) * max(0, (k - .42) / .58) ** 1.1)))
    im.alpha_composite(shade)
    def left(y, t, f, fill, stroke): text(im, (200, y), t, f, fill, stroke)
    y = 220 if up else 1700
    left(y, c['top'], fit(c['top'], 230, 2600, 16), WHITE, 16); left(y + 280, c['big'], fit(c['big'], 470, 2600, 30), GOLD, 30)
    left(y + 900, c['artist'], font(130, 'Bold'), WHITE, 10)
    return im

hs = [save(make_h(c), c['name']) for c in CFG.get('h', [])]
if CFG.get('loop'):
    L = CFG['loop']; base = {**next(c for c in CFG['h'] if c['name'] == L['from']), 'note': L.get('note', False)}; hs.append(save(make_h(base, L['badge']), L['name']))
vs = [save(make_v(c), c['name']) for c in CFG.get('v', [])]
for c in CFG.get('sq', []): save(make_sq(c), c['name'])
sheet = Image.new('RGB', (len(hs) * 350 + len(vs) * 118 + 10, 211), (24, 24, 24)); x = 10
for im in hs: sheet.paste(im.convert('RGB').resize((340, 191), Image.LANCZOS), (x, 10)); x += 350
for im in vs: sheet.paste(im.convert('RGB').resize((108, 191), Image.LANCZOS), (x, 10)); x += 118
sheet.save(os.path.join(HERE, 'sheet.jpg'), quality=90)
