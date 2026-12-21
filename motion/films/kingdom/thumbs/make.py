# YouTube thumbnails for 「하나님 나라」(kingdom) — landscape A/B/C for Studio's "Test & compare" (copied from christ/thumbs/make.py).
#   py motion/films/kingdom/thumbs/make.py   → thumbs/{A-boat,B-sword,C-fire}.jpg + sheet.jpg
# Words: review.json publish_plan.thumbs. Frames (no captions — lib-film ?clean=1):
#   RENDER_QUERY=clean=1 node motion/render.mjs h --page films/kingdom/film.html --stills 110,619,947   (→ out/still-film-h-<t>.png → thumbs/src/h-<t>.jpg)
# The portrait cut (20 min) is a long video, not a Short: it takes the landscape thumbnail, so no 9:16 covers here (the scene Shorts
# have their own covers in motion/youtube/thumbs/shorts/clips-kingdom).
import os, sys, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
FONTS = os.path.join(ROOT, 'out', 'fonts'); os.makedirs(FONTS, exist_ok=True)
URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf'
GOLD = (255, 204, 80); WHITE = (255, 255, 255); INK = (12, 10, 8); W, H = 1280, 720
import json
PLAN = json.load(open(os.path.join(HERE, '..', 'review.json'), encoding='utf-8'))['publish_plan']['thumbs']
# name, picture, crop focus (0..1 of width — lands at 66 %), brightness, zoom, shade strength, words key
PICS = [('A-veil', 'h-812.jpg', .5, 1.05, 1.0, .95, 'A'),
        ('A-peter', 'h-690.jpg!flip', .525, 1.45, .85, .8, 'A'),   # #306 "베드로 더 잘보이게": 크게·오른쪽 끝·벽 밝게   # 관리자 2026-12-15: 베드로 통곡(690 s), 우측으로
        ('A-feed', 'h-979.jpg', .424, 1.0, .8, .95, 'A', .45)]   # #313 아내 "이 장면을 썸네일로"(바닷가 해 뜰 때 '내 양을 먹이라' 979 s) · 관리자 "글자 좀 피해서 우측으로 확대해서" → #314 "좀 더 축소"(1.3 → 0.8, 왼쪽은 거울로 늘림)
LANG = sys.argv[sys.argv.index('--lang') + 1] if '--lang' in sys.argv else None
if LANG: PLAN = {**PLAN, 'A': json.load(open(os.path.join(HERE, '..', 'youtube-intl.json'), encoding='utf-8'))['thumb_words'][LANG]}

def font(size):
    p = os.path.join(FONTS, 'NotoSansKR.ttf')
    if not os.path.exists(p): urllib.request.urlretrieve(URL, p)
    f = ImageFont.truetype(p, size)
    try: f.set_variation_by_name('Black')
    except Exception: pass
    return f

def text(base, xy, s, f, fill, stroke):
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0))   # soft shadow under the letters
    ImageDraw.Draw(sh).text((xy[0] + 6, xy[1] + 8), s, font=f, fill=(0, 0, 0, 200), stroke_width=stroke, stroke_fill=(0, 0, 0, 200))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
    ImageDraw.Draw(base).text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=INK)

def fit(s, size, maxw, stroke):   # the biggest size up to `size` whose width fits maxw
    while size > 60 and ImageDraw.Draw(Image.new('RGB', (8, 8))).textbbox((0, 0), s, font=font(size), stroke_width=stroke)[2] > maxw: size -= 6
    return font(size)

def make(name, src, focus, bright, z, shade_k=1.0, key='A', yf=.5):   # yf: vertical focus (0..1 of height) kept at the middle
    TOP, BIG, TAIL = PLAN[key]
    flip = src.endswith('!flip'); src = src.replace('!flip', '')   # '!flip': mirror so the subject sits right of the words
    im = Image.open(os.path.join(HERE, 'src', src)).convert('RGB')
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    # zoom in so the subject fills the right two-thirds; shift so `focus` lands at 66 % of the width
    im = im.resize((int(im.width * z), int(im.height * z)), Image.LANCZOS)
    x0 = int(min(focus * im.width - .66 * W, im.width - W))
    if x0 < 0:   # zoomed out past the frame (#314 "좀 더 축소"): extend the left with its own mirror — it sits under the dark shade and the words
        pad = Image.new('RGB', (im.width - x0, im.height)); pad.paste(im, (-x0, 0)); pad.paste(im.crop((0, 0, -x0, im.height)).transpose(Image.FLIP_LEFT_RIGHT), (0, 0)); im, x0 = pad, 0
    y0 = int(min(max(yf * im.height - H / 2, 0), im.height - H))
    im = ImageEnhance.Brightness(im.crop((x0, y0, x0 + W, y0 + H))).enhance(bright).convert('RGBA')
    shade = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(shade)   # darken the left for the words
    for x in range(W): d.line([(x, 0), (x, H)], fill=(6, 4, 2, int(245 * shade_k * min(1, max(0, 1.25 - x / (W * .62))) ** .9)))
    im.alpha_composite(shade)
    if '\n' in BIG:   # the whole question in big gold lines (관리자 2026-12-15 #303 "전체가 금색 큰 글씨로")
        # 3 lines (#305): one size for all, capped so the block fits the height; block centred vertically
        L = BIG.split('\n'); cap = min(220, int((H - 90) / (len(L) * 1.18)))
        f = min((fit(s, cap, 700 if len(L) > 2 else 980, 16) for s in L), key=lambda f: f.size)
        y = (H - int(f.size * 1.18) * len(L)) // 2 - 10
        for s in L: text(im, (44, y), s, f, GOLD, 14); y += int(f.size * 1.18)
    else:
        text(im, (56, 78), TOP, font(64), WHITE, 6)
        text(im, (40, 160), BIG, fit(BIG, 230, 700, 14), GOLD, 14)
        text(im, (56, 470), TAIL, font(70), WHITE, 7)
    out = os.path.join(HERE, name + '.jpg'); im.convert('RGB').save(out, quality=92); print(out)
    return im

ims = [] if LANG else [make(*p) for p in PICS]
if ims:
  sheet = Image.new('RGB', (len(ims) * 350 + 10, 191 + 20), (24, 24, 24))   # the phone feed size
  for i, im in enumerate(ims): sheet.paste(im.convert('RGB').resize((340, 191), Image.LANCZOS), (10 + i * 350, 10))
  sheet.save(os.path.join(HERE, 'sheet.jpg'), quality=90)

# 9:16 covers (1080×1920): Instagram Reels cover, the Shorts thumbnail once the channel gets the button, the site's /film poster.
# The picture sits in the top part of the vertical frames; the words go in the dark band under it, all inside the middle 3:4
# (y 240–1680 — what the Instagram profile grid shows). Frames: RENDER_QUERY=clean=1 node motion/render.mjs v … --stills 122,113.6,115.2
VW, VH = 1080, 1920
# LIFT: the words sit 120 px higher than the first layout — the bottom line was at 84–88 % of the height, under the Shorts overlay and
# outside Instagram's 3:4 grid crop (y 240–1680) (native review 2026-11-16 #12, 관리자 "선택 항목도 해줘")
LIFT = 120
VPICS = []

def centered(base, y, s, f, fill, stroke):
    w = ImageDraw.Draw(base).textbbox((0, 0), s, font=f, stroke_width=stroke)[2]
    text(base, ((VW - w) // 2, y), s, f, fill, stroke)

def make_v(name, src, dy, z, key='A'):
    TOP, BIG, TAIL = PLAN[key]
    pic = Image.open(os.path.join(HERE, 'src', src)).convert('RGB')
    pic = pic.resize((int(VW * z), int(VH * z)), Image.LANCZOS)
    im = Image.new('RGBA', (VW, VH), (8, 6, 4, 255)); im.paste(pic, ((VW - pic.width) // 2, dy))
    shade = Image.new('RGBA', (VW, VH)); d = ImageDraw.Draw(shade)   # darken under the picture for the words
    for y in range(VH): d.line([(0, y), (VW, y)], fill=(6, 4, 2, int(240 * min(1, max(0, (y - 1000 + LIFT) / 260)))))
    im.alpha_composite(shade)
    centered(im, 1110 - LIFT, TOP, font(78), WHITE, 7)
    centered(im, 1200 - LIFT, BIG, fit(BIG, 280, 980, 16), GOLD, 16)
    centered(im, 1580 - LIFT, TAIL, font(84), WHITE, 8)
    out = os.path.join(HERE, name + '.jpg'); im.convert('RGB').save(out, quality=92); print(out)
    return im

if LANG:   # the international video: picture A only, landscape (main / per-language thumbnail) and portrait (the Short's cover)
    make('A-peter-' + LANG, *PICS[1][1:]); sys.exit(0)   # the Korean main thumbnail's picture (A-peter, 2026-12-15) — was 'A-boat' from before the picture changed
vims = [make_v(*p) for p in VPICS]
if not vims: sys.exit(0)
vsheet = Image.new('RGB', (3 * 240 + 40, 427 + 20), (24, 24, 24))   # the Shorts / Reels grid size
for i, im in enumerate(vims): vsheet.paste(im.convert('RGB').resize((240, 427), Image.LANCZOS), (10 + i * 250, 10))
vsheet.save(os.path.join(HERE, 'sheet-v.jpg'), quality=90)
