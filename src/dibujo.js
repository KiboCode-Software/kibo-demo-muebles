// Cada mueble es una lista de tablas en centímetros. Se dibujan en perspectiva simple,
// así el dibujo siempre tiene las medidas que eligió el cliente.
import { madera, pieza } from './pedidos.js';

const CX = 0.4; // cuánto corre a la derecha lo que está más al fondo
const CY = 0.28; // cuánto sube
const n = (v) => Math.round(v * 100) / 100;
const pt = (x, y, z) => `${n(x + z * CX)},${n(-y - z * CY)}`;
const tono = (cara, arriba, lado) => ({ cara, arriba, lado });

/** Una tabla: x hacia la derecha, y hacia arriba, z hacia el fondo. */
const tabla = (t, x, y, z, w, h, d) => `<g stroke="${t.lado}" stroke-width=".35" stroke-linejoin="round"><path fill="${t.lado}" d="M${pt(x + w, y, z)}L${pt(x + w, y + h, z)}L${pt(x + w, y + h, z + d)}L${pt(x + w, y, z + d)}z"/><path fill="${t.arriba}" d="M${pt(x, y + h, z)}L${pt(x + w, y + h, z)}L${pt(x + w, y + h, z + d)}L${pt(x, y + h, z + d)}z"/><path fill="${t.cara}" d="M${pt(x, y, z)}L${pt(x + w, y, z)}L${pt(x + w, y + h, z)}L${pt(x, y + h, z)}z"/>${t.veta ? veta(x, y, z, w, h, d) : ''}</g>`;
/** Unas líneas suaves a lo largo de la tabla: arriba si es ancha y, al frente, en el sentido de la madera. */
function veta(x, y, z, w, h, d) {
  const c = [];
  const onda = (a, b, e, f) => { // de a hacia b; e y f la curvan
    c.push(`M${pt(...a)}C${pt(...e)} ${pt(...f)} ${pt(...b)}`);
  };
  if (d > 20 && w > 20) for (let i = 1, k = Math.min(9, Math.round(d / 9)); i < k; i++) {
    const q = z + (d * i) / k;
    const s = ((i * 5) % 4) - 1.5;
    onda([x, y + h, q], [x + w, y + h, q + s * 0.5], [x + w * 0.3, y + h, q + s * 1.6], [x + w * 0.7, y + h, q - s * 1.4]);
  }
  if (w >= h && h > 6) for (let i = 1, k = Math.min(7, Math.round(h / 4)); i < k; i++) {
    const q = y + (h * i) / k;
    const s = ((i * 3) % 4) - 1.5;
    onda([x, q, z], [x + w, q, z], [x + w * 0.35, q + s * 0.7, z], [x + w * 0.65, q - s * 0.7, z]);
  } else if (h > w && w >= 4) for (let i = 1, k = Math.min(5, Math.max(2, Math.round(w / 2.4))); i < k; i++) {
    const q = x + (w * i) / k;
    onda([q, y, z], [q, y + h, z], [q + 0.5, y + h * 0.35, z], [q - 0.5, y + h * 0.65, z]);
  }
  return `<path fill="none" stroke-opacity=".38" stroke-width=".45" d="${c.join('')}"/>`;
}
/** Un frente de cajón o puerta sobre una cara, con su tirador. */
const frente = (t, x, y, z, w, h) => `<path fill="${t.arriba}" fill-opacity=".45" stroke="${t.lado}" stroke-width=".9" d="M${pt(x, y, z)}L${pt(x + w, y, z)}L${pt(x + w, y + h, z)}L${pt(x, y + h, z)}z"/><circle fill="${t.lado}" cx="${n(x + w / 2 + z * CX)}" cy="${n(-(y + h) - z * CY + Math.min(5, h / 2))}" r="1.5"/>`;

const LIBROS = [tono('#23407f', '#5672b1', '#172b57'), tono('#b32638', '#d8606f', '#7c1826'), tono('#f3f0e6', '#ffffff', '#c9c4b3'), tono('#1f6a52', '#4f9c83', '#134635')];
const TELA = tono('#f6f5f1', '#ffffff', '#d5d3cc');
const COBIJA = tono('#34566a', '#4d7288', '#223c4b');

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

const TINTA = '#2b1a10';
const CINTA = '#ffd02b';
const forma = (color, puntos, extra = '') => `<path fill="${color}" ${extra} d="M${puntos.map((q) => pt(...q)).join('L')}z"/>`;
const cuerpo = (x) => hacer[x.pieza]({ ...madera(x.madera), veta: true }, x.largo, x.alto, x.fondo).join('');
const sombra = ({ largo: w, fondo: d }) => forma(TINTA, [[-3, 0, -2], [w + 4, 0, -2], [w + 8, 0, d], [1, 0, d]], 'fill-opacity=".22"');

/** Un mueble solo, para el catálogo y las miniaturas. */
export function dibujo(x) {
  const { largo: w, alto: h, fondo: d } = x;
  const aire = Math.max(w, h) * 0.12;
  const alto = h + d * CY;
  const piso = `<path fill="${TINTA}" fill-opacity=".12" d="M-3000 ${n(-d * CY - 5)}H3000V3000H-3000z"/>`;
  return `<svg viewBox="${[-aire, -alto - aire, w + d * CX + aire * 2, alto + aire * 2].map(n).join(' ')}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${piso}${sombra(x)}${cuerpo(x)}</svg>`;
}

const TECHO = 250;
const FRENTE = 70; // piso libre delante del mueble
const GROSOR = 7;
const cuadro = (x, y, z, w, h, color) => forma('#fff', [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]]) + forma(color, [[x + 4, y + 4, z], [x + w - 4, y + 4, z], [x + w - 4, y + h - 4, z], [x + 4, y + h - 4, z]]);
/** Lo que acompaña a cada mueble, también a escala. Va detrás de él. */
const ambiente = {
  mesa: (w, d) => {
    const x = w / 2 + (d / 2) * CX;
    const y = -165 - (d / 2) * CY;
    return `<path stroke="${TINTA}" stroke-width="1" d="M${n(x)} ${n(-TECHO - d * CY)}V${n(y)}"/><path fill="${TINTA}" d="M${n(x - 24)} ${n(y + 18)}C${n(x - 22)} ${n(y - 4)} ${n(x + 22)} ${n(y - 4)} ${n(x + 24)} ${n(y + 18)}z"/><path fill="${CINTA}" d="M${n(x - 24)} ${n(y + 18)}h48l-3 3h-42z"/>`;
  },
  biblioteca: () => '',
  cama: (w, d) => cuadro(w / 2 - 42, 125, d, 38, 50, '#3f5f6b') + cuadro(w / 2 + 4, 125, d, 38, 50, '#d98f6e'),
  silla: (w, d) => cuadro(w / 2 - 25, 120, d, 50, 66, '#d98f6e'),
  tv: (w, d) => forma('#1f1a17', [[w / 2 - 55, 88, d], [w / 2 + 55, 88, d], [w / 2 + 55, 150, d], [w / 2 - 55, 150, d]]) + forma('#3d3530', [[w / 2 - 52, 91, d], [w / 2 + 20, 91, d], [w / 2 - 10, 147, d], [w / 2 - 52, 147, d]]),
  escritorio: (w, d) => cuadro(w / 2 - 45, 118, d, 40, 54, '#3f5f6b') + cuadro(w / 2 + 3, 118, d, 40, 30, '#d98f6e'),
};
function mata(x, z) {
  const [px, py] = pt(x, 0, z).split(',').map(Number);
  const hoja = (dx, dy, c) => `<path fill="${c}" d="M${px} ${n(py - 26)}Q${n(px + dx * 0.1 - 9)} ${n(py - 26 + dy * 0.6)} ${n(px + dx)} ${n(py - 26 + dy)}Q${n(px + dx * 0.9 + 6)} ${n(py - 26 + dy * 0.4)} ${px} ${n(py - 26)}z"/>`;
  return `<ellipse cx="${n(px + 5)}" cy="${py}" rx="19" ry="4" fill="${TINTA}" fill-opacity=".22"/>${hoja(-24, -44, '#2c6b4f')}${hoja(25, -42, '#23573f')}${hoja(-10, -68, '#3a8361')}${hoja(12, -62, '#2c6b4f')}${hoja(-28, -20, '#3a8361')}${hoja(28, -20, '#2c6b4f')}<path fill="#f4f2ec" d="M${px - 13} ${n(py - 28)}h26l-4 28h-18z"/><path fill="#d4d6d0" d="M${px + 4} ${n(py - 28)}h9l-4 28h-7z"/>`;
}

/** Ventana del cuarto: [x, y, ancho, alto]. `s` es el tamaño de la letra en centímetros. */
export function cajaCuarto({ largo: w, fondo: d }, pared, s) {
  const a = (w - pared) / 2;
  const izq = Math.min(a - FRENTE * CX - GROSOR, 0) - 2;
  const der = Math.max(a + pared + d * CX, w + d * CX + s * 5.2) + 2;
  const arriba = -TECHO - d * CY - GROSOR - s * 2.3;
  return [izq, arriba, der - izq, FRENTE * CY + GROSOR + s * 2.7 - arriba];
}
/** El mueble contra la pared del cliente. Todo, hasta las matas y los cuadros, está a la misma escala. */
export function cuarto(x, pared, s) {
  const p = pieza(x.pieza);
  const { largo: w, alto: h, fondo: d } = x;
  const a = (w - pared) / 2;
  const b = a + pared;
  const f = -FRENTE;
  const alfombra = !p.aLoLargo;
  const libre = a <= -52;
  const sol = (u, v) => { // manchas de sol de una ventana, inclinadas sobre la pared
    const sx = b - 150 + u * 44 + v * 14;
    return forma('#fff', [[sx, 95 + v * 58, d], [sx + 40, 95 + v * 58, d], [sx + 53, 149 + v * 58, d], [sx + 13, 149 + v * 58, d]], 'fill-opacity=".34"');
  };
  const tablas = [];
  for (let z = f + 22; z < d; z += 22) tablas.push(`M${pt(a, 0, z)}L${pt(b, 0, z)}`);
  const sala = [
    forma(p.pared, [[a, 0, d], [b, 0, d], [b, TECHO, d], [a, TECHO, d]]),
    pared >= 240 ? sol(0, 0) + sol(1, 0) + sol(0, 1) + sol(1, 1) : '',
    forma(p.pared, [[a, 0, f], [a, 0, d], [a, TECHO, d], [a, TECHO, f]]),
    forma(TINTA, [[a, 0, f], [a, 0, d], [a, TECHO, d], [a, TECHO, f]], 'fill-opacity=".14"'),
    forma('#cdb797', [[a, 0, f], [b, 0, f], [b, 0, d], [a, 0, d]]),
    `<path fill="none" stroke="#a88f6b" stroke-width=".7" d="${tablas.join('')}"/>`,
    forma('#fff', [[a, 0, d], [b, 0, d], [b, 9, d], [a, 9, d]]),
    forma('#dfe5e1', [[a, 0, f], [a, 0, d], [a, 9, d], [a, 9, f]]),
    // Los cortes del cuarto: grosor de pared y piso.
    forma('#fff', [[a - GROSOR, TECHO, f], [a, TECHO, f], [a, TECHO, d], [b, TECHO, d], [b, TECHO + GROSOR, d], [a - GROSOR, TECHO + GROSOR, d]]),
    forma('#e4e9e6', [[a - GROSOR, -GROSOR, f], [a, -GROSOR, f], [a, TECHO, f], [a - GROSOR, TECHO, f]]),
    forma('#94754e', [[a, -GROSOR, f], [b, -GROSOR, f], [b, 0, f], [a, 0, f]]),
    forma('#745a3a', [[b, -GROSOR, f], [b, -GROSOR, d], [b, 0, d], [b, 0, f]]),
    alfombra ? forma('#8d3b2c', [[Math.max(a + 4, -28), 0, -34], [Math.min(b - 4, w + 28), 0, -34], [Math.min(b - 4, w + 28), 0, d - 8], [Math.max(a + 4, -28), 0, d - 8]]) : '',
  ].join('');

  const etiqueta = (cx, cy, texto) => {
    const an = s * (texto.length * 0.54 + 0.9);
    return `<rect x="${n(cx - an / 2)}" y="${n(cy - s * 0.75)}" width="${n(an)}" height="${n(s * 1.5)}" rx="${n(s * 0.25)}" fill="${CINTA}"/><text x="${n(cx)}" y="${n(cy + s * 0.35)}" text-anchor="middle" font-size="${n(s)}">${texto}</text>`;
  };
  const raya = (camino) => `<path fill="none" stroke="#fff" stroke-width="${n(s * 0.3)}" d="${camino}"/><path fill="none" stroke="${TINTA}" stroke-width="${n(s * 0.12)}" d="${camino}"/>`;
  const yb = FRENTE * CY + GROSOR + s * 1.35;
  const xd = w + d * CX + s * 0.9;
  const yd = -d * CY;
  const g = s * 0.6;
  const k = s * 0.35;
  // La cinta del flexómetro, sobre el borde de arriba de la pared.
  const cx0 = a + d * CX;
  const cy0 = -TECHO - d * CY - GROSOR - s * 1.9;
  const marcas = [];
  for (let m = 10; m < pared; m += 10) marcas.push(`M${n(cx0 + m)} ${n(cy0 + s * 1.6)}v${n(-s * (m % 50 ? 0.3 : 0.6))}`);
  const cotas = `<g class="cotas"><path fill="${CINTA}" d="M${n(cx0)} ${n(cy0)}h${pared}v${n(s * 1.6)}h${-pared}z"/><path stroke="${TINTA}" stroke-width="${n(s * 0.08)}" d="${marcas.join('')}"/>${etiqueta(cx0 + pared / 2, cy0 + s * 0.75, `Tu pared: ${pared} cm`)}
${raya(`M0 ${n(yb)}H${w}M0 ${n(yb - k)}v${n(k * 2)}M${w} ${n(yb - k)}v${n(k * 2)}`)}${etiqueta(w / 2, yb, `${w} cm`)}
${raya(`M${n(xd)} ${n(yd)}V${n(yd - h)}M${n(xd - k)} ${n(yd)}h${n(k * 2)}M${n(xd - k)} ${n(yd - h)}h${n(k * 2)}`)}${etiqueta(xd + s * 1.9, yd - h / 2 - s * 0.3, `${h} cm`)}
${raya(`M${n(w + g)} 0L${n(w + d * CX + g)} ${n(yd)}`)}${etiqueta(w + (d * CX) / 2 + g + s * 2.3, Math.max(yd / 2, yd - h / 2 + s * 1.5) + s * 0.4, `${d} cm`)}</g>`;
  return `<svg viewBox="${cajaCuarto(x, pared, s).map(n).join(' ')}" aria-hidden="true">${sala}${ambiente[p.id](w, d)}${libre ? mata(a + 26, d - 16) : ''}${sombra(x)}${cuerpo(x)}${cotas}</svg>`;
}
