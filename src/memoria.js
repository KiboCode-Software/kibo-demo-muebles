// Todo se guarda solo en este navegador. En una web real iría a un servidor.
import { ejemplos } from './datos.js';
const CLAVE = 'garlopa-y-nogal';
const DIA = 864e5;
let respaldo = null; // si el navegador no deja guardar, dura lo que dure la página
const nuevo = () => ({ inicio: Date.now(), carrito: [], precios: {}, ocultas: {}, pedidos: ejemplos.map(({ hace, ...o }) => ({ ...o, fecha: Date.now() - hace * DIA })) });

export function leer() {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE));
    // Pasados 20 días se empieza de cero.
    if (e && Array.isArray(e.carrito) && Array.isArray(e.pedidos) && e.precios && e.ocultas && e.inicio > Date.now() - 20 * DIA) return e;
  } catch { /* datos dañados o sin permiso: se empieza de cero */ }
  return respaldo ?? nuevo();
}
export function guardar(estado) {
  respaldo = estado;
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sigue en memoria */ }
}
export function reiniciar() { guardar(nuevo()); }
export const alCambiar = (fn) => addEventListener('storage', (e) => e.key === CLAVE && fn());
