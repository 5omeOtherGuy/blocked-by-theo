# Run from the repo root on macOS with uv run --with pillow python scripts/social-card.py
from PIL import Image, ImageDraw, ImageFont, ImageOps

S = 3
red = '#ff2d20'
ink = '#0a0a0a'
card = Image.new('RGB', (1200*S, 630*S), 'white')
draw = ImageDraw.Draw(card)

def text(x, y, size, label, color=ink, tracking=-.047):
    font = ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc', size*S, index=1)
    for c in label:
        draw.text((round(x*S), y*S), c, fill=color, font=font, anchor='ls')
        x += font.getlength(c)/S + size*tracking
    return x

text(64, 270, 156, 'blocked')
x = text(64, 422, 156, 'by ')
x = text(x+4, 422, 156, '@', red)
x = text(x+8, 422, 156, 'theo', red)
text(x+10, 422, 156, '?')
text(71, 540, 30, 'blockedbytheo.com', '#656565', -.03)
size = 318*S
avatar = ImageOps.fit(ImageOps.grayscale(Image.open('public/theo.jpg')), (size, size))
mask = Image.new('L', (size, size))
ImageDraw.Draw(mask).ellipse((0,0,size-1,size-1), fill=255)
x, y = 835*S, 151*S
card.paste(avatar,(x,y),mask)
draw.ellipse((x,y,x+size,y+size), outline=red, width=22*S)
d = 52*S
draw.line((x+d,y+d,x+size-d,y+size-d), fill=red, width=22*S)
card.resize((1200,630),Image.Resampling.LANCZOS).save('public/og.png', optimize=True)
