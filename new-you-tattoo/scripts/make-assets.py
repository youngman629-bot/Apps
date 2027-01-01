"""Builds icon/splash/logo assets from assets/brand/logo-source.png. Needs Pillow, numpy, scipy."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
from scipy import ndimage as nd
A = Path(__file__).resolve().parent.parent / "assets"
src = Image.open(A / "brand/logo-source.png").convert("RGB")
a = np.asarray(src).astype(float)
warm = a[..., 0] - a[..., 2]                       # gold is red-heavy, the leather is neutral
mask = nd.binary_closing(warm > 38, iterations=3)
lab, n = nd.label(mask)
sizes = nd.sum(mask, lab, range(1, n + 1))
keep = nd.binary_fill_holes(np.isin(lab, 1 + np.where(sizes > 250)[0])) & nd.binary_dilation(mask, iterations=1)
def cut(m, box, scale):
    al = Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(.8))
    im = src.copy(); im.putalpha(al); im = im.crop(box)
    return im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
logo = cut(keep, (95, 115, 1445, 850), .667); logo.save(A / "logo.png", optimize=True)
# The N is its own connected shape: take the component under its diagonal stroke.
l2, _ = nd.label(keep); cid = l2[300, 270]; assert cid, "N not found"
N = l2 == cid; ys, xs = np.where(N); print("N box", xs.min(), ys.min(), xs.max(), ys.max())
def icon(size, frac, bg):
    b = (xs.min() - 3, ys.min() - 3, xs.max() + 4, ys.max() + 4)
    g = cut(N, b, size * frac / max(b[2] - b[0], b[3] - b[1]))
    c = Image.new("RGBA", (size, size), bg); c.alpha_composite(g, ((size - g.width) // 2, (size - g.height) // 2)); return c
INK = (13, 13, 13, 255)
icon(1024, .74, INK).convert("RGB").save(A / "icon.png")
fg = icon(1024, .5, (0, 0, 0, 0)); fg.save(A / "android-icon-foreground.png")
Image.new("RGB", (1024, 1024), INK[:3]).save(A / "android-icon-background.png")
m = Image.new("RGBA", (1024, 1024), (255, 255, 255, 0)); m.putalpha(fg.getchannel("A")); m.save(A / "android-icon-monochrome.png")
icon(512, .74, INK).convert("RGB").save(A / "play-store-icon-512.png")
icon(64, .86, INK).convert("RGB").save(A / "favicon.png")
