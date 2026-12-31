"""Genera las vetas de madera de src/taller/. Son dibujos por computador: no usan fotos ni licencias de terceros.
Uso: python3 scripts/vetas.py   (necesita numpy y pillow)"""
from pathlib import Path
import numpy as np
from PIL import Image

SALIDA = Path(__file__).resolve().parent.parent / 'src' / 'taller'

def ruido(rng, h, w, cy, cx):
    """Ruido suave: cy y cx son el tamaño de cada mancha en píxeles."""
    g = rng.random((max(2, int(h / cy) + 3), max(2, int(w / cx) + 3))).astype(np.float32)
    im = Image.fromarray(g).resize((int(g.shape[1] * cx), int(g.shape[0] * cy)), Image.BICUBIC)
    return np.asarray(im)[:h, :w] - 0.5

def tabla(semilla, h, w, clara, oscura, anillos, poros, centro=0.5, estira=1):
    """Corte de un tronco casi paralelo al eje: por eso salen arcos en el centro y líneas rectas a los lados."""
    rng = np.random.default_rng(semilla)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    dy = (y - h * centro) / 300 + ruido(rng, h, w, 260, 700) * 0.5 + ruido(rng, h, w, 60, 420) * 0.07
    z = 0.1 + (x / 1000) * 0.75 / estira + ruido(rng, h, w, 900, 620 * estira) * 0.8 / estira ** 0.5
    r = np.sqrt(dy ** 2 * 1.5 + z ** 2) * anillos
    r += ruido(rng, h, w, 14, 260) * 0.16
    f = r % 1
    anillo = np.where(f < 0.78, (f / 0.78) ** 2.4, (1 - f) / 0.22)
    fuerza = 0.65 + 0.7 * ruido(rng, 1, 400, 1, 3)[0][np.clip(r.astype(int), 0, 399)]
    fibra = ruido(rng, h, w, 1.6, 130) * 0.30 + ruido(rng, h, w, 3.5, 260) * 0.22
    t = anillo * fuerza * 0.62 + fibra + ruido(rng, h, w, 170, 900) * 0.35 + 0.16
    p = (ruido(rng, h, w, 1.5, 26) > 0.33) * poros * (0.35 + 0.65 * (f < 0.4))
    t = np.clip(t + p, 0, 1.15)[..., None]
    return np.array(clara) * (1 - t) + np.array(oscura) * t

MADERAS = {
    'pino': ((238, 205, 152), (196, 138, 74), 10, 0.0),
    'roble': ((206, 160, 104), (132, 86, 44), 15, 0.34),
    'nogal': ((130, 86, 58), (58, 34, 21), 13, 0.26),
}
def guardar(nombre, a, calidad=72):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(SALIDA / f'{nombre}.webp', quality=calidad, method=6)

def pared(semilla, h, w, n):
    """Tablas de nogal puestas una sobre otra, con su junta."""
    alto = h // n
    filas = []
    for i in range(n):
        t = tabla(semilla + i, alto, w, (92, 60, 41), (40, 24, 15), 13, 0.2, centro=[0.2, 1.1, 0.5, -0.3, 0.8][i % 5], estira=2.6)
        t *= [1, 0.9, 1.06, 0.94, 1.02][i % 5]
        t[:2] *= 1.25
        t[-4:] *= 0.35
        filas.append(t)
    return np.concatenate(filas)

if __name__ == '__main__':
    SALIDA.mkdir(exist_ok=True)
    for i, (k, v) in enumerate(MADERAS.items()):
        guardar(k, tabla(7 + i * 3, 620, 1000, *v))
    guardar('pared', pared(40, 900, 1600, 6), 60)
    guardar('banco', tabla(91, 260, 1600, (214, 168, 110), (140, 92, 48), 12, 0.22, centro=1.3, estira=2.6), 70)
