"""Проба выбора цвета: перламутр + маска, цвет наложением multiply (как в браузере)."""
import os
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')


def tint(group, name, hexc):
    base = np.asarray(Image.open(os.path.join(OUT, group, name + '.webp')).convert('RGB')).astype(float)
    m = np.asarray(Image.open(os.path.join(OUT, group, name + '-mask.png'))).astype(float)[..., None] / 255
    c = np.array([int(hexc[i:i + 2], 16) for i in (0, 2, 4)], float)
    mul = base * c / 255
    return Image.fromarray(np.clip(base * (1 - m) + mul * m, 0, 255).astype(np.uint8)).resize((480, 300))


cells = [
    tint('tippers', 'scania', 'FFFFFF'), tint('tippers', 'scania', 'C8202E'),
    tint('rigids', 'daf', '1F4E9C'), tint('rigids', 'volvo', '2E7D32'),
    tint('vans', 'ford', 'F2B705'), tint('tippers', 'iveco', 'EE7623'),
    tint('vans', 'mercedes', '30343A'), tint('rigids', 'man', 'B5BAC1'),
]
sheet = Image.new('RGB', (960, 1200), 'white')
for i, c in enumerate(cells):
    sheet.paste(c, ((i % 2) * 480, (i // 2) * 300))
sheet.save(os.path.join(OUT, 'tint-sheet.png'))
print('ok')
