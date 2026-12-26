# Uygulama simgeleri: saydam zeminli Popeye (zafer pozu) -> android-res/mipmap-*, assets/icon.png
from PIL import Image
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
src = Image.open(os.path.join(ROOT, 'assets/src/hero.png')).convert('RGBA')
cw, ch = src.width / 4, src.height / 3
cell = src.crop((round(3 * cw), round(2 * ch), round(4 * cw), round(3 * ch)))  # kare 11: zafer
cell = cell.crop(cell.split()[3].point(lambda v: 255 if v > 24 else 0).getbbox())

def fit(size, fill):
    im = Image.new('RGBA', (size, size))
    k = fill * size / max(cell.size)
    c = cell.resize((round(cell.width * k), round(cell.height * k)), Image.LANCZOS)
    im.alpha_composite(c, ((size - c.width) // 2, (size - c.height) // 2))
    return im

dens = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
for d, s in dens.items():
    out = os.path.join(ROOT, 'android-res', 'mipmap-' + d)
    os.makedirs(out, exist_ok=True)
    fit(s, 0.96).save(os.path.join(out, 'ic_launcher.png'))
    fit(s, 0.96).save(os.path.join(out, 'ic_launcher_round.png'))
    fs = s * 108 // 48  # uyarlanabilir simge ön katmanı (güvenli alan %66)
    fit(fs, 0.64).save(os.path.join(out, 'ic_launcher_foreground.png'))
os.makedirs(os.path.join(ROOT, 'android-res/values'), exist_ok=True)
open(os.path.join(ROOT, 'android-res/values/ic_launcher_background.xml'), 'w').write(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#00000000</color>\n</resources>\n')
fit(192, 0.96).save(os.path.join(ROOT, 'assets/icon.png'))
fit(512, 0.96).save(os.path.join(ROOT, 'assets/icon-512.png'))
print('ok')
