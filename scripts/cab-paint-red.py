"""cab-paint-red.py <group> <name> [x0 y0 x1 y1 k] — проверка маски: результат cab-paint.py, перекрашенный
в красный multiply по маске (как в браузере); с рамкой — увеличенный кусок.
Папка с результатами: переменная CAB_PAINT_DIR (в ней out2/<group>/<name>.webp и <name>-mask.png),
по умолчанию — папка скрипта. Картинка пишется в <CAB_PAINT_DIR>/check/<group>-<name>-red.png."""
import os, sys
import numpy as np
from PIL import Image
D = os.environ.get('CAB_PAINT_DIR') or os.path.dirname(os.path.abspath(__file__))
g, n = sys.argv[1], sys.argv[2]
base = np.asarray(Image.open(f'{D}/out2/{g}/{n}.webp').convert('RGB')).astype(float)
m = np.asarray(Image.open(f'{D}/out2/{g}/{n}-mask.png').convert('L')).astype(float)[..., None] / 255
c = np.array([0xC8, 0x20, 0x2E], float)
im = Image.fromarray(np.clip(base * (1 - m) + base * c / 255 * m, 0, 255).astype(np.uint8))
if len(sys.argv) > 3:
    x0, y0, x1, y1, k = map(int, sys.argv[3:8]); im = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * k, (y1 - y0) * k))
os.makedirs(f'{D}/check', exist_ok=True)
im.save(f'{D}/check/{g}-{n}-red.png')
