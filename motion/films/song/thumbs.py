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

# 차분한 결(style "serif", 관리자 2026-12-21 「좀 더 세련되게 — 노란색 금색 글씨 말고」, 「love」 그림자 극장):
# 명조(Noto Serif KR), 크림색 글에 획 없이 부드러운 그림자, 자간을 조금 벌림, 강조는 영상의 단 하나 붉은색(숯불 #d8533a) 가는 선 하나.
# 그림은 무대 안쪽만(crop [x, y, w, h] — 가로 렌더 1920×1080의 4:3 무대 x 240–1680). place: top | bottom | left · align: center | left.
CREAM = (243, 235, 219); EMBER = (216, 83, 58)
def sfont(size, var='SemiBold'):
    f = ImageFont.truetype(os.path.join(FONTS, 'NotoSerifKR.ttf'), size)
    try: f.set_variation_by_name(var)
    except Exception: pass
    return f
def tracked(s, f, track):   # (너비, 글자별 x)
    d = ImageDraw.Draw(Image.new('RGB', (8, 8))); xs, x = [], 0
    for ch in s: xs.append(x); x += d.textlength(ch, font=f) + track
    return x - track, xs
def stext(base, x, y, s, f, fill, track=0, glow=16, alpha=255):
    w, xs = tracked(s, f, track); sh = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
    for ch, cx in zip(s, xs): d.text((x + cx + 2, y + 4), ch, font=f, fill=(0, 0, 0, 190))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(glow)))
    tx = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(tx)
    for ch, cx in zip(s, xs): d.text((x + cx, y), ch, font=f, fill=fill + (alpha,))
    base.alpha_composite(tx); return w
def stage(c, ori, size):
    im = Image.open(grab(c, ori)).convert('RGB'); x, y, w, h = c.get('crop', [240, 40, 1440, 810] if ori == 'h' else [0, 0, im.width, im.height])
    im = im.crop((x, y, x + w, y + h)).resize(size, Image.LANCZOS)
    return ImageEnhance.Brightness(im).enhance(c.get('bright', 1.0)).convert('RGBA')
def make_h_serif(c, badge=None):
    im = stage(c, 'h', (W, H)); place = c.get('place', 'top'); align = c.get('align', 'center')
    shade = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(shade); k = c.get('shade', .75)
    for yy in range(H):   # 글 쪽만 살짝 어둡게(위 또는 아래에서 45 %까지)
        u = yy / H if place == 'top' else 1 - yy / H
        d.line([(0, yy), (W, yy)], fill=(4, 3, 8, int(200 * k * max(0, 1 - u / .5) ** 1.6)))
    im.alpha_composite(shade)
    big = c['big']; size = c.get('size', 104)
    while size > 56 and tracked(big, sfont(size), size * .06)[0] > W * .82: size -= 4
    fb = sfont(size); bw, _ = tracked(big, fb, size * .06)
    fs = sfont(c.get('sub_size', 36), 'Regular'); sub = c.get('sub', ''); sw, _ = tracked(sub, fs, 6)
    y0 = c.get('y', 92 if place == 'top' else H - 92 - size - 90)
    X = (lambda w: (W - w) // 2) if align == 'center' else (lambda w: 72)
    if c.get('top'): ft = sfont(c.get('top_size', 40), 'Medium'); stext(im, X(tracked(c['top'], ft, 8)[0]), y0 - 60, c['top'], ft, CREAM, 8, 10, 230)
    stext(im, X(bw), y0, big, fb, CREAM, size * .06)
    ly = y0 + int(size * 1.5); lx = X(120) if align == 'center' else 74
    ImageDraw.Draw(im).line([(lx, ly), (lx + 120, ly)], fill=EMBER + (255,), width=3)
    if sub: stext(im, X(sw), ly + 22, sub, fs, CREAM, 6, 8, 225)
    if badge or c.get('badge'):   # 1시간 등: 붉은 띠 대신 가는 테두리 글(오른쪽 위)
        b = badge or c['badge']; fb2 = sfont(34, 'Medium'); bw2, _ = tracked(b, fb2, 4)
        ImageDraw.Draw(im).rounded_rectangle((W - bw2 - 86, 34, W - 34, 34 + 64), 6, outline=CREAM + (220,), width=2)
        stext(im, W - bw2 - 60, 42, b, fb2, CREAM, 4, 6)
    return im

# 눈길 끄는 결(style "hook", 관리자 2026-12-21 「단순 세련만 보면 안 되고 유튜브 썸네일 공식 같은 거 — 사람들 시선을 끄는」):
# (1) 주인공 하나를 크게(화면의 40–60 %, crop으로 당겨서) (2) 따뜻한 빛 ↔ 차가운 밤 대비 (3) 큰 글 2줄·4–6낱말, 휴대폰 피드(폭 170 px)에서 읽힘
# (4) 글은 제목을 되풀이하지 않고 마음을 건드리는 가사 한 줄(물음표는 붙이지 않음 — 관리자 「공격적인 느낌」) (5) 금색·노랑 대신 흰 글 + 한 줄만 숯불 붉은빛(accent).
# 글꼴은 명조 Black(세련됨은 글꼴로, 크기는 공식대로). lines: 큰 글 줄들, accent: 붉은 줄 번호, sub: 작은 한 줄, side: left|right.
HOT = (255, 128, 92)
def make_h_hook(c, badge=None):
    im = stage(c, 'h', (W, H)); side = c.get('side', 'left')
    shade = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(shade); k = c.get('shade', 1.0)
    for x in range(W):
        u = x / W if side == 'left' else 1 - x / W
        d.line([(x, 0), (x, H)], fill=(3, 2, 6, int(225 * k * max(0, 1 - u / .55) ** 1.3)))
    im.alpha_composite(shade)
    lines = c['lines']; size = c.get('size', 150); maxw = W * c.get('maxw', .52)
    while size > 70 and max(tracked(s, sfont(size, 'Black'), -2)[0] for s in lines) > maxw: size -= 4
    f = sfont(size, 'Black'); y = c.get('y', (H - len(lines) * size * 1.18) / 2 - 20)
    for i, s in enumerate(lines):
        w, _ = tracked(s, f, -2); x = 64 if side == 'left' else W - 64 - w
        stext(im, x, int(y), s, f, HOT if i == c.get('accent') else (255, 255, 255), -2, 18); y += size * 1.18
    if c.get('sub'):
        fs = sfont(40, 'Bold'); w, _ = tracked(c['sub'], fs, 2); x = 68 if side == 'left' else W - 68 - w
        stext(im, x, int(y + 14), c['sub'], fs, CREAM, 2, 10, 235)
    if badge or c.get('badge'):
        b = badge or c['badge']; fb2 = sfont(40, 'Bold'); bw2, _ = tracked(b, fb2, 2); x0 = W - bw2 - 92 if side == 'left' else 34
        ImageDraw.Draw(im).rounded_rectangle((x0, 34, x0 + bw2 + 58, 34 + 72), 8, fill=(150, 34, 24, 255))
        stext(im, x0 + 29, 42, b, fb2, (255, 255, 255), 2, 4)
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

MH = lambda c, b=None: {'serif': make_h_serif, 'hook': make_h_hook}.get(c.get('style', CFG.get('style')), make_h)(c, b)
hs = [save(MH(c), c['name']) for c in CFG.get('h', [])]
if CFG.get('loop'):
    L = CFG['loop']; base = {**next(c for c in CFG['h'] if c['name'] == L['from']), 'note': L.get('note', False)}; hs.append(save(MH(base, L['badge']), L['name']))
vs = [save(make_v(c), c['name']) for c in CFG.get('v', [])]
for c in CFG.get('sq', []): save(make_sq(c), c['name'])
sheet = Image.new('RGB', (len(hs) * 350 + len(vs) * 118 + 10, 211), (24, 24, 24)); x = 10
for im in hs: sheet.paste(im.convert('RGB').resize((340, 191), Image.LANCZOS), (x, 10)); x += 350
for im in vs: sheet.paste(im.convert('RGB').resize((108, 191), Image.LANCZOS), (x, 10)); x += 118
sheet.save(os.path.join(HERE, 'sheet.jpg'), quality=90)
