# macOS: uv run --with pillow python scripts/result-cards.py
from PIL import Image, ImageDraw, ImageFont, ImageOps
import string

S = 2
ink = '#111111'
def font(size):
    return ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc', size*S, index=1)

def label(x,y,size,value,color=ink,spacing=0):
    face = font(size)
    for ch in value:
        draw.text((round(x*S),y*S),ch,font=face,fill=color,anchor='ls')
        x += face.getlength(ch)/S + spacing

for blocked in (True,False):
    accent = '#ff3628' if blocked else '#245aff'
    bg = '#fff4ec' if blocked else '#eef4ff'
    im = Image.new('RGB',(1200*S,630*S),bg)
    draw = ImageDraw.Draw(im)
    label(64,88,25,'BADGE OF HONOR' if blocked else 'UNDER THE RADAR',accent,3)
    label(60,275,142 if blocked else 130,'blocked' if blocked else 'not blocked',ink,-7)
    label(60,407,142,'by theo.' if blocked else 'yet.',accent,-7)
    x,y,r=951*S,265*S,153*S
    photo=ImageOps.fit(ImageOps.grayscale(Image.open('public/theo.jpg')),(2*r,2*r))
    mask=Image.new('L',photo.size)
    ImageDraw.Draw(mask).ellipse((0,0,2*r-1,2*r-1),fill=255)
    im.paste(photo,(x-r,y-r),mask)
    draw.ellipse((x-r,y-r,x+r,y+r),outline=accent,width=18*S)
    if blocked:
        d=103*S
        draw.line((x-d,y-d,x+d,y+d),fill=accent,width=19*S)
    else:
        draw.ellipse((1016*S,332*S,1120*S,436*S),fill=accent)
        draw.line([(a*S,b*S) for a,b in [(1040,384),(1060,404),(1096,364)]],fill='white',width=11*S,joint='curve')
    for a in range(0,1200,24):
        draw.line((a*S,488*S,(a+12)*S,488*S),fill='#958e89',width=2*S)
    label(806,575,36,'blockedbytheo.com',ink,-1)
    name='blocked' if blocked else 'free'
    im.resize((1200,630),Image.Resampling.LANCZOS).quantize(224).save('public/'+name+'.png')

# Monospaced handle glyphs, 30x64 each. Keep the font out of the Worker.
chars='@'+string.ascii_letters+string.digits+'_'
im=Image.new('L',(30*len(chars)*S,64*S))
draw=ImageDraw.Draw(im)
for i,c in enumerate(chars):
    draw.text(((i*30+15)*S,48*S),c,font=ImageFont.truetype('/System/Library/Fonts/Menlo.ttc',46*S,index=1),anchor='ms',fill=255)
im.resize((30*len(chars),64),Image.Resampling.LANCZOS).save('public/handles.png')
