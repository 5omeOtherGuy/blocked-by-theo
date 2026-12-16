"""Build the tab icon from the same portrait used on the homepage."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageOps

PUBLIC = Path(__file__).resolve().parents[1] / "public"
RED = "#ff2d20"
SIZES = (16, 24, 32, 48, 64, 128, 256)


def build_icon():
    # Draw at high resolution so the ring and slash stay smooth at tab sizes.
    icon = Image.new("RGBA", (1024, 1024), RED)
    with Image.open(PUBLIC / "theo.jpg") as source:
        face = ImageEnhance.Contrast(source.convert("L")).enhance(1.1)
        portrait = ImageOps.fit(face, (946, 946), method=Image.Resampling.LANCZOS)
    icon.paste(portrait.convert("RGB"), (39, 39))

    bounds = (0, 0, 1023, 1023)
    draw = ImageDraw.Draw(icon)
    draw.ellipse(bounds, outline=RED, width=84)
    draw.line((165, 165, 858, 858), fill=RED, width=84)
    mask = Image.new("L", icon.size)
    ImageDraw.Draw(mask).ellipse(bounds, fill=255)
    icon.putalpha(mask)
    icon.save(PUBLIC / "favicon.ico", sizes=[(size, size) for size in SIZES])


if __name__ == "__main__":
    build_icon()
