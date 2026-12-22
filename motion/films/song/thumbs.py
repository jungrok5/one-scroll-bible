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
    if c.get('bg_poster'):   # 포스터 시안의 배경(글 없이)을 그대로 — 글만 다른 A/B(관리자 2026-12-21 「love」 「배경은 같고 문구만 바꾸는 AB 테스트」)
        P = {**next(p for p in CFG['poster'] if p['name'] == c['bg_poster']), **c.get('bg_over', {}), 'bare': True}
        return make_poster(P).convert('RGB').resize(size, Image.LANCZOS).convert('RGBA')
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
    W, H = c.get('wh', (globals()['W'], globals()['H']))   # wh [1080, 1920] = 세로 표지(vhook — 쇼츠·릴스·스레드, 관리자 2026-12-21 「세로 썸네일도」)
    im = stage(c, 'h', (W, H)); side = c.get('side', 'left')   # side center = 가운데 정렬(넓은 장면 위 하늘에 — 아내 시안 그림)
    shade = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(shade); k = c.get('shade', 1.0)
    if side == 'center':
        for yy in range(H): d.line([(0, yy), (W, yy)], fill=(3, 2, 6, int(150 * k * max(0, 1 - yy / (H * .62)) ** 1.2)))
    else:
        for x in range(W):
            u = x / W if side == 'left' else 1 - x / W
            d.line([(x, 0), (x, H)], fill=(3, 2, 6, int(225 * k * max(0, 1 - u / .55) ** 1.3)))
    im.alpha_composite(shade)
    X = lambda w, pad: pad if side == 'left' else W - pad - w if side == 'right' else (W - w) // 2
    lines = c['lines']; size = c.get('size', 150); maxw = W * c.get('maxw', .52)
    while size > 70 and max(tracked(s, sfont(size, 'Black'), -2)[0] for s in lines) > maxw: size -= 4
    f = sfont(size, 'Black'); y = c.get('y', (H - len(lines) * size * 1.18) / 2 - 20)
    for i, s in enumerate(lines):
        w, _ = tracked(s, f, -2); x = X(w, 64)
        stext(im, x, int(y), s, f, HOT if i == c.get('accent') else (255, 255, 255), -2, 18); y += size * 1.18
    if c.get('sub'):
        fs = sfont(c.get('sub_size', 40), 'Bold'); w, _ = tracked(c['sub'], fs, 2); x = X(w, 68)
        stext(im, x, int(y + 14), c['sub'], fs, CREAM, 2, 10, 235)
    if badge or c.get('badge'):
        b = badge or c['badge']; fb2 = sfont(40, 'Bold'); bw2, _ = tracked(b, fb2, 2); x0 = 34 if side == 'right' else W - bw2 - 92
        ImageDraw.Draw(im).rounded_rectangle((x0, 34, x0 + bw2 + 58, 34 + 72), 8, fill=(150, 34, 24, 255))
        stext(im, x0 + 29, 42, b, fb2, (255, 255, 255), 2, 4)
    return im

# 포스터 글: 가운데 명조 제목(두 줄까지) + 가는 선·별 + 작은 부제 — make_poster와 음원 표지(make_sq serif)가 같이 쓴다
def poster_text(im, c):
    PW, PH = im.size
    im = im.convert('RGBA'); F = os.path.join(FONTS, 'BinsonSerif-600.ttf')
    rows = c.get('title', SONG['title']).split('\n'); size = int(PW * c.get('title_size', .075)); W0 = lambda s, f: ImageDraw.Draw(im).textlength(s, font=f)   # 제목은 \n으로 두 줄까지(음원 표지 영어)
    while max(W0(r, ImageFont.truetype(F, size)) for r in rows) > PW * c.get('title_w', .66): size -= 2
    ft = ImageFont.truetype(F, size); ty = int(PH * c.get('title_y', .4)); lh = int(size * 1.22)
    for i, r in enumerate(rows): stext(im, int((PW - W0(r, ft)) / 2), ty - size // 2 + i * lh, r, ft, CREAM, 0, max(14, PW // 90))   # 번짐도 크기에 맞게(음원 표지 3000)
    ty += (len(rows) - 1) * lh + int(size * c.get('drop', 0))   # drop: 라틴 글자의 아래 꼬리(y·g)가 선에 닿지 않게
    ly = ty + int(size * .95); half = PW * c.get('line_w', .2); gap = size * .22; st = size * .13
    dl = ImageDraw.Draw(im)
    for sgn in (-1, 1): dl.line([(PW / 2 + sgn * gap, ly), (PW / 2 + sgn * (gap + half), ly)], fill=CREAM + (170,), width=max(1, PW // 900))
    dl.polygon([(PW / 2, ly - st), (PW / 2 + st * .28, ly - st * .28), (PW / 2 + st, ly), (PW / 2 + st * .28, ly + st * .28), (PW / 2, ly + st), (PW / 2 - st * .28, ly + st * .28), (PW / 2 - st, ly), (PW / 2 - st * .28, ly - st * .28)], fill=CREAM + (235,))
    if c.get('sub'):
        fs = ImageFont.truetype(F, int(size * c.get('sub_size', .42))); sw = ImageDraw.Draw(im).textlength(c['sub'], font=fs)
        stext(im, int((PW - sw) / 2), ly + int(size * .42), c['sub'], fs, CREAM, 0, max(8, PW // 160), 235)
    return im
# 포스터 결(style "poster", 관리자 2026-12-21 아내 시안 「이런 형태로 해줘봐」 — 「love」): 넓은 밤 장면(달·로뎀나무·불 켜진 마을·걷는 사람) 위
# 하늘 가운데 명조 제목(가사 글꼴 BinsonSerif), 가는 선 + 가운데 반짝이 별, 아래 작은 부제. 사람은 작게, 하늘을 넓게.
# 가로 렌더 무대(1920×1080 안 x 240–1680, 땅 선 ground)를 폭에 맞춰 놓고, 모자라는 위쪽 하늘은 무대 맨 윗줄 색에서 위로 어두워지는 그라데이션 + 종이 결로,
# 땅 아래는 땅 색으로 채운다 → 가로·세로·정사각 한 장면에서. poster: [{name, size [W,H], x [x0, w], ground(땅 선 높이 비율), title_y, sub, badge}]
def make_poster(c):
    import random
    PW, PH = c['size']; src = Image.open(grab(c, 'h')).convert('RGB'); x0, w = c.get('x', [240, 1440]); pad = c.get('pad', 0)
    if pad:   # 장면을 더 작게(하늘을 넓게) — 무대 양 끝의 빈 띠(strip px, 사람·나무 없는 곳)를 거울로 번갈아 비춰 pad px까지 이어 붙인다
        st = src.crop((x0, 0, x0 + w, src.height)); k = c.get('strip', 150); wide = Image.new('RGB', (w + 2 * pad, src.height)); wide.paste(st, (pad, 0))
        L, R = st.crop((0, 0, k, src.height)), st.crop((w - k, 0, w, src.height)); i = 0
        while i * k < pad:
            fl = i % 2 == 0; a = L.transpose(Image.FLIP_LEFT_RIGHT) if fl else L; b = R.transpose(Image.FLIP_LEFT_RIGHT) if fl else R
            wide.paste(a, (pad - (i + 1) * k, 0)); wide.paste(b, (pad + w + i * k, 0)); i += 1
        src, x0, w = wide, 0, w + 2 * pad
    G = c.get('ground_px', 765); Y0 = c.get('y0', 70)   # 무대 맨 위 그늘(커튼 그림자)은 뺀다
    s = PW / w; band = src.crop((x0, Y0, x0 + w, min(src.height, G + 160))).resize((PW, int((min(src.height, G + 160) - Y0) * s)), Image.LANCZOS)
    band = ImageEnhance.Brightness(band).enhance(c.get('bright', 1.0))
    top = int(PH * c.get('ground', .82) - (G - Y0) * s); im = Image.new('RGB', (PW, PH))
    row = band.crop((0, 20, PW, 90)).resize((1, 1), Image.LANCZOS).getpixel((0, 0)); dark = tuple(int(v * .62) for v in row)
    gnd = band.crop((0, band.height - 40, PW, band.height - 4)).resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    d = ImageDraw.Draw(im)
    for y in range(PH): d.line([(0, y), (PW, y)], fill=gnd)
    if top > 0:
        for y in range(top + 200):
            u = (y / max(1, top + 200)) ** .8; d.line([(0, y), (PW, y)], fill=tuple(int(dark[i] + (row[i] - dark[i]) * u) for i in range(3)))
        mask = Image.new('L', band.size, 255); md = ImageDraw.Draw(mask)
        for y in range(200): md.line([(0, y), (PW, y)], fill=int(255 * (y / 200) ** 1.5))
        im.paste(band, (0, top), mask)
    else: im.paste(band, (0, top))
    g = Image.effect_noise((PW, PH), 10).convert('RGB'); im = Image.blend(im, Image.composite(im, g, Image.new('L', (PW, PH), 238)), .5)
    if c.get('bare'): return im.convert('RGBA')   # 배경만(hook 글을 얹을 때)
    im = poster_text(im, c)
    if c.get('badge'):
        b = c['badge']; fb2 = sfont(int(PW * .03), 'Bold'); bw2, _ = tracked(b, fb2, 2); m = int(PW * .027)
        # 빨간 띠 + 흰 글 — hook 1시간 띠와 같게(A/B 두 장이 띠는 같고 글만 다르게; 관리자 2026-12-21 「1시간 반복 듣기로 해 줘 빨간색」)
        ImageDraw.Draw(im).rounded_rectangle((PW - bw2 - 2 * m - 30, m, PW - m, m + int(PW * .055)), 8, fill=(150, 34, 24, 255))
        stext(im, PW - bw2 - m - 30 - m // 2 + 15, m + int(PW * .008), b, fb2, (255, 255, 255), 2, 4)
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
    if c.get('serif'):   # 그림자 극장 표지와 같은 결(관리자 2026-12-22 「빈손도 이번에 만든 것처럼 세련되게」): 가로 렌더를 넓게(wide px) 쓰고 하늘(0–sky px)을 늘려 정사각으로, 글은 poster_text
        w, sky = c.get('wide', 1300), c.get('sky', 340); src = Image.open(grab(c, 'h')).convert('RGB'); x0 = int(min(max(c.get('cx', 960) - w / 2, 0), src.width - w)); s = 3000 / w
        src = src.crop((x0, 0, x0 + w, src.height)); low = src.crop((0, sky, w, src.height)).resize((3000, int((src.height - sky) * s)), Image.LANCZOS)
        im = Image.new('RGB', (3000, 3000)); im.paste(src.crop((0, 0, w, sky)).resize((3000, 3000 - low.height), Image.BICUBIC), (0, 0)); im.paste(low, (0, 3000 - low.height))
        im = ImageEnhance.Brightness(im).enhance(c.get('bright', 1.0)).convert('RGBA'); shade = Image.new('RGBA', im.size); d = ImageDraw.Draw(shade)
        for y in range(3000): d.line([(0, y), (3000, y)], fill=(10, 6, 24, int(150 * c.get('shade', 1.0) * max(0, 1 - y / 1500) ** .9)))
        im.alpha_composite(shade); return poster_text(im, c)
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
ps = [save(make_poster(c), c['name']) for c in CFG.get('poster', [])]
vh = [save(make_h_hook({**c, 'wh': c.get('wh', [1080, 1920])}), c['name']) for c in CFG.get('vhook', [])]   # A안 글 세로판
sheet = Image.new('RGB', (len(hs) * 350 + len(vs) * 118 + 10, 211), (24, 24, 24)); x = 10
for im in hs: sheet.paste(im.convert('RGB').resize((340, 191), Image.LANCZOS), (x, 10)); x += 350
for im in vs: sheet.paste(im.convert('RGB').resize((108, 191), Image.LANCZOS), (x, 10)); x += 118
sheet.save(os.path.join(HERE, 'sheet.jpg'), quality=90)
