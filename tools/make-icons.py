"""Draws the PWA icons (gold tile with ع) into public/icons/. Run: python -I tools/make-icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)
BG, GOLD, INK = "#0f1115", "#d4a64a", "#1a1408"
FONT = "C:/Windows/Fonts/times.ttf"

def draw(size, maskable=False, rounded=True):
    s = size * 4  # supersample
    img = Image.new("RGBA", (s, s), BG if maskable else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle([0, 0, s, s], fill=GOLD)
        glyph = 0.50
    else:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22) if rounded else 0, fill=GOLD)
        glyph = 0.66
    font = ImageFont.truetype(FONT, int(s * glyph))
    l, t, r, b = d.textbbox((0, 0), "ع", font=font)
    d.text(((s - (r - l)) / 2 - l, (s - (b - t)) / 2 - t), "ع", font=font, fill=INK)
    return img.resize((size, size), Image.LANCZOS)

draw(192).save(OUT / "icon-192.png")
draw(512).save(OUT / "icon-512.png")
draw(512, maskable=True).save(OUT / "maskable-512.png")
draw(180, rounded=False).convert("RGB").save(OUT / "apple-touch-icon.png")
print("icons written to", OUT)
