// Cada mueble es una lista de tablas en centímetros. Se dibujan en perspectiva simple,
// así el dibujo siempre tiene las medidas que eligió el cliente.
import { limite, madera, pieza } from './pedidos.js';

const CX = 0.4; // cuánto corre a la derecha lo que está más al fondo
const CY = 0.28; // cuánto sube
const n = (v) => Math.round(v * 100) / 100;
const pt = (x, y, z) => `${n(x + z * CX)},${n(-y - z * CY)}`;
const tono = (cara, arriba, lado) => ({ cara, arriba, lado });

/** Una tabla: x hacia la derecha, y hacia arriba, z hacia el fondo. */
const tabla = (t, x, y, z, w, h, d) => `<g stroke="${t.lado}" stroke-width=".35" stroke-linejoin="round"><path fill="${t.lado}" d="M${pt(x + w, y, z)}L${pt(x + w, y + h, z)}L${pt(x + w, y + h, z + d)}L${pt(x + w, y, z + d)}z"/><path fill="${t.arriba}" d="M${pt(x, y + h, z)}L${pt(x + w, y + h, z)}L${pt(x + w, y + h, z + d)}L${pt(x, y + h, z + d)}z"/><path fill="${t.cara}" d="M${pt(x, y, z)}L${pt(x + w, y, z)}L${pt(x + w, y + h, z)}L${pt(x, y + h, z)}z"/></g>`;
/** Un frente de cajón o puerta sobre una cara, con su tirador. */
const frente = (t, x, y, z, w, h) => `<path fill="${t.arriba}" fill-opacity=".45" stroke="${t.lado}" stroke-width=".9" d="M${pt(x, y, z)}L${pt(x + w, y, z)}L${pt(x + w, y + h, z)}L${pt(x, y + h, z)}z"/><circle fill="${t.lado}" cx="${n(x + w / 2 + z * CX)}" cy="${n(-(y + h) - z * CY + Math.min(5, h / 2))}" r="1.5"/>`;

const LIBROS = [tono('#23407f', '#5672b1', '#172b57'), tono('#b32638', '#d8606f', '#7c1826'), tono('#f3f0e6', '#ffffff', '#c9c4b3'), tono('#1f6a52', '#4f9c83', '#134635')];
const TELA = tono('#f6f5f1', '#ffffff', '#d5d3cc');
const COBIJA = tono('#2a4a94', '#4467b8', '#1c3369');

const hacer = {
  mesa: (t, w, h, d) => [
    tabla(t, 3, 0, d - 10, 7, h - 4, 7), tabla(t, w - 10, 0, d - 10, 7, h - 4, 7),
    tabla(t, w - 8, h - 13, 10, 3, 9, d - 20),
    tabla(t, 3, 0, 3, 7, h - 4, 7), tabla(t, 10, h - 13, 5, w - 20, 9, 3), tabla(t, w - 10, 0, 3, 7, h - 4, 7),
    tabla(t, 0, h - 4, 0, w, 4, d),
  ],
  silla: (t, w, h, d) => [
    tabla(t, 0, 0, d - 4, 4, h, 4), tabla(t, 4, h - 24, d - 3, w - 8, 7, 2), tabla(t, 4, h - 11, d - 3, w - 8, 9, 2), tabla(t, w - 4, 0, d - 4, 4, h, 4),
    tabla(t, 0, 16, 4, 3, 3, d - 8), tabla(t, w - 3, 16, 4, 3, 3, d - 8),
    tabla(t, 0, 0, 0, 4, 43, 4), tabla(t, 4, 36, 1, w - 8, 7, 2), tabla(t, w - 4, 0, 0, 4, 43, 4),
    tabla(t, 0, 43, 0, w, 3, d - 4),
  ],
  biblioteca: (t, w, h, d) => {
    const g = 3;
    const huecos = Math.max(1, Math.round(w / 70));
    const pisos = Math.max(2, Math.round(h / 36));
    const ancho = (w - g * (huecos + 1)) / huecos;
    const alto = (h - g * (pisos + 1)) / pisos;
    const lista = [tabla(tono(t.lado, t.lado, t.lado), 0, 0, d - 1, w, h, 1), tabla(t, 0, 0, 0, g, h, d - 1)];
    for (let i = 0; i < huecos; i++) {
      const x = g + i * (ancho + g);
      for (let j = 0; j < pisos; j++) {
        const y = j * (alto + g);
        lista.push(tabla(t, x, y, 0, ancho, g, d - 1));
        // Algunos libros, siempre en los mismos huecos.
        const cuantos = [0, 6, 3, 0, 5][(i * 2 + j) % 5];
        for (let k = 0, lx = x + 2; k < cuantos; k++) {
          const lw = 3 + ((k + j) % 3);
          if (lx + lw > x + ancho - 8) break;
          lista.push(tabla(LIBROS[(k + i + j) % 4], lx, y + g, 4, lw, alto * (0.6 + ((k * 7 + j) % 4) * 0.07), d * 0.55));
          lx += lw + 0.3;
        }
      }
      lista.push(tabla(t, x + ancho, 0, 0, g, h, d - 1));
    }
    lista.push(tabla(t, 0, h - g, 0, w, g, d));
    return lista;
  },
  cama: (t, w, h, d) => {
    const almohadas = w >= 140 ? 2 : 1;
    const aw = (w - 16 - (almohadas - 1) * 6) / almohadas;
    return [
      tabla(t, 0, 0, d - 5, w, h, 5), tabla(t, 2, 0, 4, 7, 14, 7), tabla(t, w - 9, 0, 4, 7, 14, 7),
      tabla(t, 0, 14, 0, w, 16, d - 5), tabla(TELA, 3, 30, 3, w - 6, 20, d - 9),
      ...Array.from({ length: almohadas }, (_, i) => tabla(TELA, 8 + i * (aw + 6), 50, d - 48, aw, 10, 34)),
      tabla(COBIJA, 2, 33, 2, w - 4, 18, d * 0.62),
    ];
  },
  tv: (t, w, h, d) => {
    const puertas = Math.max(2, Math.round(w / 55));
    const a = (w - 4 - (puertas - 1) * 2) / puertas;
    return [
      tabla(t, 6, 0, d - 9, 5, 14, 5), tabla(t, w - 11, 0, d - 9, 5, 14, 5), tabla(t, 6, 0, 4, 5, 14, 5), tabla(t, w - 11, 0, 4, 5, 14, 5),
      tabla(t, 0, 14, 0, w, h - 14, d),
      ...Array.from({ length: puertas }, (_, i) => frente(t, 2 + i * (a + 2), 16, 0, a, h - 18)),
    ];
  },
  escritorio: (t, w, h, d) => {
    const c = 38;
    const a = (h - 4 - 12) / 3;
    return [
      tabla(t, 2, 0, d - 8, 6, h - 4, 6), tabla(t, 8, h - 14, d - 6, w - c - 10, 10, 2), tabla(t, 2, 0, 2, 6, h - 4, 6),
      tabla(t, w - c - 2, 4, 2, c, h - 8, d - 4), ...[0, 1, 2].map((i) => frente(t, w - c, 6 + i * (a + 1.5), 2, c - 4, a)),
      tabla(t, 0, h - 4, 0, w, 4, d),
    ];
  },
};

/**
 * Dibuja un mueble. Con `cotas` (tamaño de la letra en centímetros) añade las medidas y deja
 * espacio para la más grande, así al cambiar una medida el mueble crece de verdad.
 */
export function dibujo(x, { cotas = 0 } = {}) {
  const p = pieza(x.pieza);
  const { largo: w, alto: h, fondo: d } = x;
  const max = (e) => (cotas ? limite(p, e).max : x[e]);
  const c = caja(x, cotas);
  const cx = (max('largo') - w) / 2;
  const cuerpo = hacer[p.id](madera(x.madera), w, h, d).join('');
  const sombra = `<path fill="#1b1f3b" fill-opacity=".2" d="M${pt(-3, 0, -2)}L${pt(w + 4, 0, -2)}L${pt(w + 6, 0, d)}L${pt(1, 0, d)}z"/>`;
  const piso = `<path fill="#1b1f3b" fill-opacity=".13" d="M-3000 ${n(-max('fondo') * CY - 5)}H3000V3000H-3000z"/>`;
  let lineas = '';
  if (cotas) {
    const s = cotas;
    const linea = (a, b) => `M${a}L${b}`;
    const t = (px, py, texto, ancla = 'middle') => `<text x="${n(px)}" y="${n(py)}" text-anchor="${ancla}" font-size="${n(s)}">${texto} cm</text>`;
    const y0 = s * 0.7;
    const xd = w + d * CX + s * 0.7;
    const yd = -d * CY;
    lineas = `<g class="cotas"><path fill="none" stroke="#1b1f3b" stroke-width="${n(s * 0.09)}" d="${linea(`0 ${n(y0)}`, `${w} ${n(y0)}`)}${linea(`0 ${n(y0 - s * 0.3)}`, `0 ${n(y0 + s * 0.3)}`)}${linea(`${w} ${n(y0 - s * 0.3)}`, `${w} ${n(y0 + s * 0.3)}`)}${linea(`${n(xd)} ${n(yd)}`, `${n(xd)} ${n(yd - h)}`)}${linea(`${n(xd - s * 0.3)} ${n(yd)}`, `${n(xd + s * 0.3)} ${n(yd)}`)}${linea(`${n(xd - s * 0.3)} ${n(yd - h)}`, `${n(xd + s * 0.3)} ${n(yd - h)}`)}${linea(`${n(w + s * 0.6)} ${n(s * 0.1)}`, `${n(w + d * CX + s * 0.6)} ${n(yd + s * 0.1)}`)}"/>${t(w / 2, y0 + s * 1.25, w)}${t(xd + s * 0.4, yd - h / 2 + s * 0.35, h, 'start')}${t(w + (d * CX) / 2 + s * 0.9, yd / 2 + s * 0.95, d, 'start')}</g>`;
  }
  return `<svg viewBox="${c.map(n).join(' ')}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${piso}<g transform="translate(${n(cx)})">${sombra}${cuerpo}${lineas}</g></svg>`;
}
/** Ventana del dibujo: [x, y, ancho, alto]. */
export function caja(x, cotas) {
  const p = pieza(x.pieza);
  const m = (e) => (cotas ? limite(p, e).max : x[e]);
  const aire = cotas ? cotas * 0.5 : Math.max(m('largo'), m('alto')) * 0.12;
  const alto = m('alto') + m('fondo') * CY;
  return [-aire, -alto - aire, m('largo') + m('fondo') * CX + aire * 2 + cotas * 4.2, alto + aire * 2 + cotas * 1.8];
}
