"""Перекраска кабин в белый перламутр и маска окраски для выбора цвета.

paint.py <src_dir> <out_dir> <kind> [names...]
kind: dark  — кабина тёмная (тягачи графит): красим средне-тёмные серые
      light — кабина уже светлая (самосвалы, грузовики, фургоны)
Выход: <out>/<name>.webp (перламутр), <out>/<name>-mask.png (альфа-маска окраски),
       <out>/<name>-preview.png (маска красным поверх снимка — для проверки).
"""
import sys, os, io
import numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session

src, out, kind = sys.argv[1], sys.argv[2], sys.argv[3]
names = sys.argv[4:] or sorted(f[:-5] for f in os.listdir(src) if f.endswith('.webp'))
# Где начинается кабина (x в кадре 960) — кузов левее не красим; области-исключения (x0, y0, x1, y1).
CFG = {
  'tippers': {'daf': {'x': 460}, 'iveco': {'x': 440, 'lum': 140, 'minf': 0.003, 'box': (447, 152, 763, 452), 'ex': [(540, 175, 755, 262), (447, 152, 474, 178)]}, 'man': {'x': 480}, 'mercedes': {'x': 482}, 'renault': {'x': 452, 'ex': [(560, 200, 745, 300)]}, 'scania': {'x': 500}, 'volvo': {'x': 500}},
  'rigids': {'daf': {'x': 456}, 'iveco': {'x': 476}, 'man': {'x': 556}, 'mercedes': {'x': 482}, 'renault': {'x': 476}, 'scania': {'x': 520}, 'volvo': {'x': 482}},
  'vans': {'fiat': {'ex': [(510, 211, 690, 300)]}, 'mercedes': {'ex': [(470, 213, 710, 300)]}},
}
group = os.path.basename(os.path.normpath(src))
os.makedirs(out, exist_ok=True)
session = new_session('isnet-general-use')

# Перламутр: тёплый белый с лёгким холодным отливом в тенях.
PEARL_HI = np.array([252, 250, 245], dtype=np.float32)
PEARL_LO = np.array([196, 200, 206], dtype=np.float32)

def components(mask, min_area):
    """Связные области маски (4-соседство); оставить только крупные."""
    h, w = mask.shape
    lab = np.zeros((h, w), dtype=np.int32)
    keep = np.zeros((h, w), dtype=bool)
    cur = 0
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys, xs):
        if lab[y0, x0]:
            continue
        cur += 1
        stack = [(y0, x0)]
        lab[y0, x0] = cur
        pts = []
        while stack:
            y, x = stack.pop()
            pts.append((y, x))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = cur
                    stack.append((ny, nx))
        if len(pts) >= min_area:
            py, px = zip(*pts)
            keep[list(py), list(px)] = True
    return keep

for name in names:
    im = Image.open(os.path.join(src, name + '.webp')).convert('RGB')
    rgb = np.asarray(im).astype(np.float32)
    cut = remove(im, session=session)
    alpha = np.asarray(cut)[:, :, 3].astype(np.float32) / 255.0
    body = alpha > CFG.get(group, {}).get(name, {}).get('alpha', 0.6)
    # Сжать силуэт на 3 px: край фона не красим.
    body_img = Image.fromarray((body * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(7))
    body = np.asarray(body_img) > 127
    box = CFG.get(group, {}).get(name, {}).get('box')
    if box:
        # Белая кабина на белом фоне: нейросеть её не видит — кабина задана рамкой.
        body = np.zeros_like(body); x0, y0, x1, y1 = box; body[y0:y1, x0:x1] = True

    mx, mn = rgb.max(axis=2), rgb.min(axis=2)
    sat = mx - mn
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    if kind == 'dark':
        paint = body & (sat < 26) & (lum > 52) & (lum < 205)
    else:
        cfg0 = CFG.get(group, {}).get(name, {})
        paint = body & (sat < 30) & (lum > cfg0.get('lum', 150))
    cfg = CFG.get(group, {}).get(name, {})
    if 'x' in cfg:
        paint[:, :cfg['x']] = False
    for (x0, y0, x1, y1) in cfg.get('ex', []):
        paint[y0:y1, x0:x1] = False

    h, w = paint.shape
    paint = components(paint, min_area=int(cfg.get('minf', 0.006) * h * w))
    # Закрыть мелкие дыры и сгладить край.
    m = Image.fromarray((paint * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    mask = np.asarray(m).astype(np.float32) / 255.0

    # Перламутр: нормализуем светлоту окрашенных пикселей и кладём на шкалу перламутра.
    sel = mask > 0.5
    if not sel.any():
        print(name, 'EMPTY mask'); continue
    L = lum[sel]
    lo, hi = np.percentile(L, 2), np.percentile(L, 98)
    t = np.clip((lum - lo) / max(hi - lo, 1.0), 0, 1)
    t = 0.30 + 0.70 * t  # тени не уходят в серое
    if kind == 'light':
        t = 0.45 + 0.55 * t
    pearl = PEARL_LO[None, None, :] * (1 - t[..., None]) + PEARL_HI[None, None, :] * t[..., None]
    a = mask[..., None]
    res = rgb * (1 - a) + pearl * a
    Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(os.path.join(out, name + '.webp'), quality=90, method=6)
    Image.fromarray((mask * 255).astype(np.uint8), 'L').save(os.path.join(out, name + '-mask.png'), optimize=True)
    prev = rgb.copy()
    prev[sel] = prev[sel] * 0.4 + np.array([230, 40, 40]) * 0.6
    Image.fromarray(prev.astype(np.uint8)).save(os.path.join(out, name + '-preview.png'))
    print(name, 'paint px', int(sel.sum()))
