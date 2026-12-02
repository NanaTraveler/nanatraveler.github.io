"""앱 아이콘 만들기: 화면 속 하윤 공주 도트(16x20)를 그대로 키워서 안드로이드 아이콘을 만든다.
실행: python3 scripts/make-icons.py → android-src/app/src/main/res/mipmap-*
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MAP = ['....c..cc..c....', '....cccaaccc....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhsssssssshh..', '.hhssessssesshh.', '.hhssessssesshh.', '.hhsppssssppshh.', '.hhssssmmsssshh.', '.hhhsssssssshhh.', '.hhh..ssss..hhh.', '.hh.dddwwddd.hh.', '..sdddddddddds..', '..sddddaadddds..', '...dddddddddd...', '..dddDddddDddd..', '.ddDddddddddDdd.', 'dddDddddddddDddd', 'wwwwwwwwwwwwwwww', '....kk....kk....']
H = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
PAL = {'c': H('#ffd23f'), 'a': H('#7cff6b'), 'h': H('#6b3b2a'), 's': H('#ffd9c2'), 'e': H('#1b1f4b'), 'p': H('#ff9db5'), 'm': H('#d9365e'),
       'd': H('#ff5d9e'), 'D': H('#c7487b'), 'w': H('#fff7fb'), 'k': H('#3b2a4a')}
BG = H('#e8f5ff')

def princess():
    im = Image.new('RGBA', (16, 20), (0, 0, 0, 0)); px = im.load()
    for y, row in enumerate(MAP):
        for x, ch in enumerate(row):
            if ch != '.': px[x, y] = PAL[ch]
    return im

def canvas(cells, sprite_cells, bg):
    """cells x cells 격자 가운데에 공주를 놓는다"""
    im = Image.new('RGBA', (cells, cells), bg)
    p = princess().resize((16 * sprite_cells // 20, sprite_cells), Image.NEAREST) if sprite_cells != 20 else princess()
    im.alpha_composite(p, ((cells - p.width) // 2, (cells - p.height) // 2))
    return im

SIZES = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
res = ROOT / 'android-src/app/src/main/res'
legacy = canvas(24, 20, BG)                      # 24칸 바탕에 20칸 공주
fg = canvas(36, 20, (0, 0, 0, 0))                # 적응형 아이콘: 108dp 중 안전 영역 66dp 안에 들어가게
for name, s in SIZES.items():
    d = res / f'mipmap-{name}'; d.mkdir(parents=True, exist_ok=True)
    legacy.resize((s, s), Image.NEAREST).save(d / 'ic_launcher.png')
    legacy.resize((s, s), Image.NEAREST).save(d / 'ic_launcher_round.png')
    fs = s * 108 // 48
    fg.resize((fs, fs), Image.NEAREST).save(d / 'ic_launcher_foreground.png')
v = res / 'values'; v.mkdir(parents=True, exist_ok=True)
(v / 'ic_launcher_background.xml').write_text('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#E8F5FF</color>\n</resources>\n', encoding='utf-8')
legacy.resize((512, 512), Image.NEAREST).save(ROOT / 'www/icon-512.png')
print('아이콘 생성 완료')
