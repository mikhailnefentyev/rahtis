"""grid.py <src.webp|png> x0 y0 x1 y1 scale out.png — увеличенный кусок с сеткой координат."""
import sys
from PIL import Image, ImageDraw
src, x0, y0, x1, y1, k, out = sys.argv[1], *map(int, sys.argv[2:7]), sys.argv[7]
im = Image.open(src).convert('RGB').crop((x0, y0, x1, y1))
im = im.resize(((x1 - x0) * k, (y1 - y0) * k), Image.LANCZOS)
d = ImageDraw.Draw(im)
for x in range((x0 // 10 + 1) * 10, x1, 10):
    X = (x - x0) * k
    d.line([(X, 0), (X, im.height)], fill=(0, 120, 255) if x % 50 == 0 else (150, 200, 255), width=1)
    if x % 50 == 0: d.text((X + 2, 2), str(x), fill=(0, 0, 200))
for y in range((y0 // 10 + 1) * 10, y1, 10):
    Y = (y - y0) * k
    d.line([(0, Y), (im.width, Y)], fill=(0, 120, 255) if y % 50 == 0 else (150, 200, 255), width=1)
    if y % 50 == 0: d.text((2, Y + 2), str(y), fill=(0, 0, 200))
im.save(out)
