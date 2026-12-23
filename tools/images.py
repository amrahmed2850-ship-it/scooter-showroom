# uv run --no-project --with pillow python tools/images.py  → الصور الصغيرة (photos/t) وصور المشاركة (photos/og)
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
P=Path(__file__).parent.parent/'photos'
for d in 't','og': (P/d).mkdir(exist_ok=True)
def one(f):
    i=Image.open(f).convert('RGBA')
    i.resize((560,400),Image.LANCZOS).save(P/'t'/f.name,quality=80,method=4)
    b=Image.new('RGB',(1200,630),'#dcdad3');s=i.resize((840,600),Image.LANCZOS);b.paste(s,(180,15),s);b.save(P/'og'/f'{f.stem}.jpg',quality=82)
with ThreadPoolExecutor(4) as e: print(len(list(e.map(one,sorted(P.glob('*.webp'))))),'photos')
