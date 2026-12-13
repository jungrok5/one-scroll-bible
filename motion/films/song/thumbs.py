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

def make_h(c, badge=None):
    im = Image.open(os.path.join(HERE, 'src', c['src'])).convert('RGB'); z = c.get('zoom', 1.0)
    im = im.resize((int(W * z), int(W * z * im.height / im.width)), Image.LANCZOS)
    x0 = int(min(max(c.get('focus', .5) * im.width - .66 * W, 0), im.width - W)); y0 = (im.height - H) // 2
    im = ImageEnhance.Brightness(im.crop((x0, y0, x0 + W, y0 + H))).enhance(c.get('bright', 1.0)).convert('RGBA')
    shade = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(shade)
    for x in range(W): d.line([(x, 0), (x, H)], fill=(6, 4, 2, int(235 * c.get('shade', 1.0) * min(1, max(0, 1.2 - x / (W * .6))) ** .9)))
    im.alpha_composite(shade)
    text(im, (56, 110), c['top'], fit(c['top'], 72, 640, 6), WHITE, 6)
    text(im, (40, 205), c['big'], fit(c['big'], 190, 660, 14), GOLD, 14)
    text(im, (58, 560), c.get('tail', TAG), font(44, 'Bold'), WHITE, 5)
    if badge:
        f = font(54); bw = ImageDraw.Draw(im).textbbox((0, 0), badge, font=f)[2]
        ImageDraw.Draw(im).rounded_rectangle((W - bw - 92, 34, W - 34, 128), 18, fill=(196, 30, 30, 255))
        ImageDraw.Draw(im).text((W - bw - 63, 44), badge, font=f, fill=WHITE)
    return im

def make_v(c):
    VW, VH = 1080, 1920; src = os.path.join(HERE, 'src', c['src'])
    if not os.path.exists(src) and c.get('frame'):
        r, t = c['frame']; f0 = next(x[1] for x in EDIT['renders'] if x[0] == r)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t - f0), '-i', os.path.join(ROOT, 'motion', 'out', SONG['work'], f'v-{r}.mp4'), '-frames:v', '1', '-q:v', '2', src], check=True)
    im = Image.open(src).convert('RGB').resize((VW, VH), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(c.get('bright', 1.05)).convert('RGBA')
    shade = Image.new('RGBA', (VW, VH)); d = ImageDraw.Draw(shade)
    for y in range(VH): d.line([(0, y), (VW, y)], fill=(6, 4, 2, int(200 * max(0, 1 - abs(y - 560) / 420) ** 1.2)))
    im.alpha_composite(shade)
    def centered(y, s, f, fill, stroke):
        w = ImageDraw.Draw(im).textbbox((0, 0), s, font=f, stroke_width=stroke)[2]; text(im, ((VW - w) // 2, y), s, f, fill, stroke)
    centered(330, c['top'], fit(c['top'], 96, 980, 8), WHITE, 8); centered(450, c['big'], fit(c['big'], 200, 980, 16), GOLD, 16)
    centered(1560, c.get('tail', TAG), font(52, 'Bold'), WHITE, 6)
    return im

hs = [save(make_h(c), c['name']) for c in CFG.get('h', [])]
if CFG.get('loop'):
    L = CFG['loop']; base = next(c for c in CFG['h'] if c['name'] == L['from']); hs.append(save(make_h(base, L['badge']), L['name']))
vs = [save(make_v(c), c['name']) for c in CFG.get('v', [])]
sheet = Image.new('RGB', (len(hs) * 350 + len(vs) * 118 + 10, 211), (24, 24, 24)); x = 10
for im in hs: sheet.paste(im.convert('RGB').resize((340, 191), Image.LANCZOS), (x, 10)); x += 350
for im in vs: sheet.paste(im.convert('RGB').resize((108, 191), Image.LANCZOS), (x, 10)); x += 118
sheet.save(os.path.join(HERE, 'sheet.jpg'), quality=90)
