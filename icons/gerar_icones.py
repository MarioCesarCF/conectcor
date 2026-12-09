import sys
from PIL import Image, ImageDraw
out = sys.argv[1]
BG=(16,18,24); CELL=(37,42,53); CELL2=(44,50,63)
RED=(230,57,70); BLUE=(28,126,214)

def draw(size, rounded, content):
    S=size*4  # desenha grande e reduz: bordas suaves
    im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    if rounded: d.rounded_rectangle([0,0,S-1,S-1], radius=int(S*.22), fill=BG)
    else: d.rectangle([0,0,S,S], fill=BG)
    n=4; area=S*content; off=(S-area)/2; c=area/n; g=c*.08
    for r in range(n):
        for k in range(n):
            x=off+k*c; y=off+r*c
            d.rounded_rectangle([x+g,y+g,x+c-g,y+c-g], radius=c*.16, fill=CELL if (r+k)%2 else CELL2)
    ctr=lambda r,k:(off+k*c+c/2, off+r*c+c/2)
    def path(cells,col):
        pts=[ctr(*p) for p in cells]; w=int(c*.30)
        d.line(pts, fill=col, width=w, joint='curve')
        for p in pts[1:-1]: d.ellipse([p[0]-w/2,p[1]-w/2,p[0]+w/2,p[1]+w/2], fill=col)
        for p in (pts[0],pts[-1]):
            R=c*.36; d.ellipse([p[0]-R,p[1]-R,p[0]+R,p[1]+R], fill=col, outline=(255,255,255), width=max(2,int(c*.05)))
    path([(0,0),(0,2),(2,2)], RED)
    path([(1,0),(3,0),(3,3),(1,3)], BLUE)
    return im.resize((size,size), Image.LANCZOS)

draw(192,True,.80).save(f'{out}/icon-192.png')
draw(512,True,.80).save(f'{out}/icon-512.png')
draw(512,False,.62).save(f'{out}/icon-maskable-512.png')
draw(180,False,.78).convert('RGB').save(f'{out}/apple-touch-icon.png')
draw(64,True,.84).save(f'{out}/favicon-64.png')
print('ok')
