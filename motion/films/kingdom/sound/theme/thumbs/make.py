# 「빈손」 노래 영상 썸네일 (관리자 #217 "노래는 썸네일이 진짜 중요해") — 채널 썸네일 결(christ/thumbs/make.py: Noto Sans KR Black,
# 흰 글 + 금색 큰 글, 왼쪽 어둡게)을 따르고, 글은 가사에서. A/B/C = YouTube Studio "테스트 및 비교"에 셋 다 올린다.
#   py motion/films/kingdom/sound/theme/thumbs/make.py   → A-boat.jpg B-fire.jpg C-shore.jpg + L-boat-1h.jpg(1시간 반복) + sheet.jpg
# 그림: 자막 없는 렌더(RENDER_QUERY=clean=1)에서 뽑은 src/*.jpg (r01-44 = 본편 108 s, r06-3 = 925 s, r07-18 = 967 s)
import os, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, *['..'] * 6))
FONTS = os.path.join(ROOT, 'motion', 'out', 'fonts'); os.makedirs(FONTS, exist_ok=True)
URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf'
GOLD = (255, 204, 80); WHITE = (255, 255, 255); INK = (12, 10, 8); W, H = 1280, 720
TAG = '하나님 나라 주제곡 · 빈손'
# name, picture, focus (0..1 of width → lands at 66 %), brightness, zoom, shade, top, big, tail
PICS = [('A-boat', 'r01-44.jpg', .5, 1.05, 1.0, 1.0, '오늘도', '빈손인가요', TAG),
        ('B-fire', 'r06-3.jpg', .5, 1.2, 1.3, .95, '세 번 부인한 그에게', '사랑하느냐', TAG),
        ('C-shore', 'r07-18.jpg', .46, 1.05, 1.35, 1.0, '빈손 그대로', '나아가요', TAG)]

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

def make(name, src, focus, bright, z, shade_k, top, big, tail, badge=None):
    im = Image.open(os.path.join(HERE, 'src', src)).convert('RGB')
    im = im.resize((int(W * z), int(W * z * im.height / im.width)), Image.LANCZOS)
    x0 = int(min(max(focus * im.width - .66 * W, 0), im.width - W)); y0 = (im.height - H) // 2
    im = ImageEnhance.Brightness(im.crop((x0, y0, x0 + W, y0 + H))).enhance(bright).convert('RGBA')
    shade = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(shade)
    for x in range(W): d.line([(x, 0), (x, H)], fill=(6, 4, 2, int(235 * shade_k * min(1, max(0, 1.2 - x / (W * .6))) ** .9)))
    im.alpha_composite(shade)
    text(im, (56, 110), top, fit(top, 72, 640, 6), WHITE, 6)
    text(im, (40, 205), big, fit(big, 190, 660, 14), GOLD, 14)
    text(im, (58, 560), tail, font(44, 'Bold'), WHITE, 5)
    if badge:   # 1시간 반복: 오른쪽 위 띠
        f = font(54); bw = ImageDraw.Draw(im).textbbox((0, 0), badge, font=f)[2]
        ImageDraw.Draw(im).rounded_rectangle((W - bw - 92, 34, W - 34, 128), 18, fill=(196, 30, 30, 255))
        ImageDraw.Draw(im).text((W - bw - 63, 44), badge, font=f, fill=WHITE)
    out = os.path.join(HERE, name + '.jpg'); im.convert('RGB').save(out, quality=92); print(out)
    return im

ims = [make(*p) for p in PICS]
ims.append(make('L-boat-1h', *PICS[0][1:], badge='1시간 반복 듣기'))
sheet = Image.new('RGB', (len(ims) * 350 + 10, 211), (24, 24, 24))   # 휴대폰 피드 크기로 한눈에
for i, im in enumerate(ims): sheet.paste(im.convert('RGB').resize((340, 191), Image.LANCZOS), (10 + i * 350, 10))
sheet.save(os.path.join(HERE, 'sheet.jpg'), quality=90)

# 세로 표지 (후렴 Shorts · 인스타 릴스 · 스레드, 관리자 「인스타랑 스레드에도」 2026-12-10): 1080×1920, 인스타 격자는 가운데 3:4(1080×1440)만
# 보이므로 글은 y 240–1680 안. 그림 = 세로 클린 렌더 v-chorus1 2.2 s(노래 45.4 s, 본편 106.7 s)
def make_v(name, src, top, big, tail):
    VW, VH = 1080, 1920
    im = Image.open(os.path.join(HERE, 'src', src)).convert('RGB').resize((VW, VH), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(1.05).convert('RGBA')
    shade = Image.new('RGBA', (VW, VH)); d = ImageDraw.Draw(shade)
    for y in range(VH): d.line([(0, y), (VW, y)], fill=(6, 4, 2, int(200 * max(0, 1 - abs(y - 560) / 420) ** 1.2)))
    im.alpha_composite(shade)
    def centered(y, s, f, fill, stroke):
        w = ImageDraw.Draw(im).textbbox((0, 0), s, font=f, stroke_width=stroke)[2]; text(im, ((VW - w) // 2, y), s, f, fill, stroke)
    centered(330, top, font(96), WHITE, 8); centered(450, big, fit(big, 200, 980, 16), GOLD, 16); centered(1560, tail, font(52, 'Bold'), WHITE, 6)
    out = os.path.join(HERE, name + '.jpg'); im.convert('RGB').save(out, quality=92); print(out)

make_v('V-boat', 'v-chorus1-2.jpg', '오늘도', '빈손인가요', TAG)
