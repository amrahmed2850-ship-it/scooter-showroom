# uv run --no-project --with pillow python tools/blur.py  → tools/blur.json: نسخة 16 بكسل من كل صورة بتتكتب جوه الصفحة وتبان لحد ما الصورة تحمّل
import base64, io, json
from pathlib import Path
from PIL import Image
R=Path(__file__).parent.parent
def tiny(f):
    b=io.BytesIO(); Image.open(f).convert('RGBA').resize((16,11),Image.LANCZOS).save(b,'WEBP',quality=20,method=6); return base64.b64encode(b.getvalue()).decode()
d={f.stem:tiny(f) for f in sorted((R/'photos'/'t').glob('*.webp'))}
(R/'tools'/'blur.json').write_text(json.dumps(d,indent=0),encoding='utf-8'); print(len(d),'blurs',sum(map(len,d.values()))//len(d),'chars avg')
