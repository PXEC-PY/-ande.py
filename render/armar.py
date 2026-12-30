"""Limpia los renders y los pasa a WebP para la web.  Uso: python armar.py <renders> <salida>"""
import sys, json, glob, os
import numpy as np
from PIL import Image
D, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True); medidas = {}
suave = lambda t: np.clip(t, 0, 1)**2*(3-2*np.clip(t, 0, 1))
for f in sorted(glob.glob(D+'/*.png')):
    n = os.path.basename(f)[:-4]; caja = json.load(open(f[:-4]+'.json')); im = Image.open(f)
    if n == 'fondo': im.convert('RGB').save(f'{O}/{n}.webp', quality=80, method=6); medidas[n] = caja; continue
    a = np.asarray(im.convert('RGBA')).astype(float)/255; al = a[..., 3]; h, w = al.shape
    if not n.startswith(('flor-', 'foco', 'globos-alto')):
        # la sombra es negro con transparencia: se le quita el velo parejo y se funde hacia los bordes
        negro = a[..., :3].max(2) < .02; som = (al < .985) & (negro | (al < .75))
        base = np.percentile(np.concatenate([al[0], al[: h//2, 0], al[: h//2, -1]]), 60)
        yy, xx = np.mgrid[0:h, 0:w]; m = .16*min(h, w); borde = suave(np.minimum(np.minimum(xx, w-1-xx), np.minimum(yy*1.6, (h-1-yy)*1.6))/m)
        s = np.clip((al-base)/(1-base), 0, 1)*.8*borde; al = np.where(som, s, al); a[..., 3] = al
    im = Image.fromarray((a*255+.5).astype(np.uint8)); im.save(f'{O}/{n}.webp', quality=84, alpha_quality=88, method=6, exact=False); medidas[n] = caja
json.dump(medidas, open(O+'/medidas.json', 'w'), separators=(',', ':'))
print(len(medidas), 'piezas', sum(os.path.getsize(x) for x in glob.glob(O+'/*.webp'))//1024, 'KB')

# --- texturas para los fondos de la página, sacadas de los mismos renders ---
if os.path.exists(D+'/fondo.png'):
    im = Image.open(D+'/fondo.png').convert('RGB'); x, y, w, h = medidas['fondo']; k = im.width/w; v = lambda cm: int((-cm-y)*k)
    im.crop((0, v(29.5), im.width, v(-125))).save(O+'/piso.webp', quality=78, method=6)            # zócalo + piso
    from PIL import ImageFilter, ImageOps
    t = im.crop((int(im.width*.3), v(300), int(im.width*.3)+900, v(300)+600)); a = np.asarray(t).astype(float); b = np.asarray(t.filter(ImageFilter.GaussianBlur(60))).astype(float)
    t = Image.fromarray(np.clip(np.array([241, 233, 220])+(a-b)*1.1, 0, 255).astype(np.uint8)); q = Image.new('RGB', (1800, 1200))
    for i in range(2):
        for j in range(2): r = ImageOps.mirror(t) if i else t; q.paste(ImageOps.flip(r) if j else r, (i*900, j*600))
    q.resize((1200, 800), Image.LANCZOS).save(O+'/pared.webp', quality=70, method=6)
if os.path.exists(D+'/gigante-170.png'):
    im = Image.open(D+'/gigante-170.png').convert('RGBA'); x, y, w, h = medidas['gigante-170']; k = im.width/w; q = .9925
    im.crop(tuple(int(n*k) for n in (-110-x, -170*q-y, 110-x, -(170*.13-2.1)*q-y))).convert('RGB').save(O+'/cartel.webp', quality=86, method=6)
