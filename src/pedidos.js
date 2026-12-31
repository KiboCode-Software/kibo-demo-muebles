// Reglas de medidas, precios y pedidos, sin tocar la pantalla: se prueban solas en test/.
import { estados, maderas, negocio, piezas } from './datos.js';

export const EJES = ['largo', 'alto', 'fondo'];
export const pesos = (n) => `$${String(n).replace(/\B(?=(\d{3})+$)/g, '.')}`;
export const pieza = (id) => piezas.find((p) => p.id === id);
export const madera = (id) => maderas.find((m) => m.id === id);
/** { min, normal, max, paso }; en una medida fija todos son iguales. */
export const limite = (p, eje) => {
  const v = p[eje];
  return Array.isArray(v) ? { min: v[0], normal: v[1], max: v[2], paso: v[3], fija: false } : { min: v, normal: v, max: v, paso: 1, fija: true };
};
export const normales = (p) => Object.fromEntries(EJES.map((e) => [e, limite(p, e).normal]));
/** Lleva una medida al valor permitido más cercano. */
export function ajustar(p, eje, valor) {
  const { min, max, paso, normal } = limite(p, eje);
  const n = Number(valor);
  if (!Number.isFinite(n)) return normal;
  return Math.min(max, Math.max(min, min + Math.round((n - min) / paso) * paso));
}
/** Casi la mitad del precio es trabajo y no cambia con el tamaño; el resto sube con la madera usada. */
export function precio(x, precios = {}) {
  const p = pieza(x.pieza);
  const tamano = EJES.reduce((t, e) => t * (x[e] / limite(p, e).normal), 1);
  return Math.round(((precios[p.id] ?? p.base) * (0.45 + 0.55 * tamano) * madera(x.madera).factor) / 1e4) * 1e4;
}
/** Por qué vale lo que vale: base + medida + madera, siempre suma el precio exacto. */
export function desglose(x, precios = {}) {
  const p = pieza(x.pieza);
  const base = precio({ ...x, ...normales(p), madera: 'pino' }, precios);
  const enPino = precio({ ...x, madera: 'pino' }, precios);
  return { base, medida: enPino - base, madera: precio(x, precios) - enPino };
}
/** El largo más grande que el taller hace y cabe en esa pared; null si no hay ninguno. */
export function largoQueCabe(p, pared) {
  const { min, max, paso } = limite(p, 'largo');
  return pared < min ? null : Math.min(max, min + Math.floor((pared - min) / paso) * paso);
}
export function desde(p, precios = {}) {
  return precio({ pieza: p.id, madera: 'pino', ...Object.fromEntries(EJES.map((e) => [e, limite(p, e).min])) }, precios);
}
export const medidas = (x) => EJES.map((e) => x[e]).join(' × ') + ' cm';
const igual = (a, b) => ['pieza', 'madera', ...EJES].every((k) => a[k] === b[k]);
/** Lo mismo en la misma madera y medida suma cantidad; máximo 20. */
export function agregar(carrito, x) {
  const i = carrito.findIndex((c) => igual(c, x));
  if (i < 0) return [...carrito, { ...x, cantidad: 1 }];
  return carrito.map((c, j) => (j === i ? { ...c, cantidad: Math.min(20, c.cantidad + 1) } : c));
}
export const contar = (carrito) => carrito.reduce((t, x) => t + x.cantidad, 0);
export const total = (items, precios) => items.reduce((t, x) => t + (x.precio ?? precio(x, precios)) * x.cantidad, 0);
/** El pedido sale cuando está lista la pieza que más demora. */
export const plazo = (items) => Math.max(0, ...items.map((x) => pieza(x.pieza).dias));
export const siguiente = (estado) => estados[estados.indexOf(estado) + 1];

export function mensaje(o) {
  const lineas = [`Hola, ${negocio}. Quiero hacer este pedido.`, ''];
  for (const x of o.items) lineas.push(`${x.cantidad} × ${pieza(x.pieza).nombre} en ${madera(x.madera).nombre.toLowerCase()}`, `   ${medidas(x)}, ${pesos(x.precio)}${x.cantidad > 1 ? ' cada una' : ''}`);
  lineas.push('', `Total sin envío: ${pesos(total(o.items))}`);
  if (o.nota) lineas.push(`Nota: ${o.nota}`);
  return [...lineas, '', `A nombre de: ${o.nombre}`, `Entrega en: ${o.lugar}`].join('\n');
}
