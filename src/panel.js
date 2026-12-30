import { estados, piezas } from './datos.js';
import { madera, medidas, pesos, pieza, siguiente, total } from './pedidos.js';
import { alCambiar, guardar, leer, reiniciar } from './memoria.js';

const $ = (id) => document.getElementById(id);
// Nombre, lugar y nota los escribe el cliente: se muestran como texto, nunca como HTML.
const seguro = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fecha = (n) => new Date(n).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' });

function tarjeta(o) {
  const sigue = siguiente(o.estado);
  return `<article class="orden"><header><h3>${seguro(o.nombre)}</h3>${o.ejemplo ? '<span class="etiqueta">Ejemplo</span>' : ''}</header><p>${seguro(o.lugar)}, ${fecha(o.fecha)}</p><ul>${o.items.map((i) => `<li>${i.cantidad} × ${pieza(i.pieza).nombre}<br><small>${madera(i.madera).nombre}, ${medidas(i)}</small></li>`).join('')}</ul>${o.nota ? `<p>Nota: ${seguro(o.nota)}</p>` : ''}<p><b>${pesos(total(o.items))}</b></p>${sigue ? `<button type="button" class="boton chico" data-id="${o.id}" aria-label="Pasar el pedido de ${seguro(o.nombre)} a ${sigue}">Pasar a ${sigue.toLowerCase()}</button>` : ''}</article>`;
}
function pintar(foco) {
  const e = leer();
  $('tablero').innerHTML = estados.map((s) => {
    const suyos = e.pedidos.filter((o) => o.estado === s);
    return `<section aria-label="${s}"><h2>${s} <span>${suyos.length}</span></h2>${suyos.map(tarjeta).join('') || `<p class="nada">${s === 'Nuevo' ? 'Haz un pedido en la tienda y aparecerá aquí.' : 'Sin pedidos.'}</p>`}</section>`;
  }).join('');
  $('lista-precios').innerHTML = piezas.map((p) => `<li><label for="p-${p.id}">${p.nombre}</label><input id="p-${p.id}" data-precio="${p.id}" type="text" inputmode="numeric" value="${pesos(e.precios[p.id] ?? p.base)}" aria-describedby="e-${p.id}"><label class="ver"><input type="checkbox" data-ver="${p.id}" ${e.ocultas[p.id] ? '' : 'checked'}><span>En la tienda</span></label><p class="error" id="e-${p.id}"></p></li>`).join('');
  if (foco) document.querySelector(foco)?.focus({ preventScroll: true });
}

$('tablero').addEventListener('click', (ev) => {
  const id = ev.target.closest('[data-id]')?.dataset.id;
  if (!id) return;
  const e = leer();
  const o = e.pedidos.find((q) => String(q.id) === id);
  if (!o || !siguiente(o.estado)) return pintar();
  o.estado = siguiente(o.estado);
  guardar(e);
  $('aviso').textContent = `Pedido de ${o.nombre}: ${o.estado}.`;
  pintar(`[data-id="${id}"]`);
});
$('lista-precios').addEventListener('change', (ev) => {
  const { precio, ver } = ev.target.dataset;
  const e = leer();
  if (precio) {
    const n = Number(ev.target.value.replace(/\D/g, ''));
    if (n < 10000 || n > 99000000) { $(`e-${precio}`).textContent = 'Escribe un precio entre $10.000 y $99.000.000.'; return; }
    e.precios[precio] = n;
    ev.target.value = pesos(n);
    $(`e-${precio}`).textContent = '';
  } else if (ver) {
    const quedan = piezas.filter((p) => !e.ocultas[p.id] && p.id !== ver).length;
    if (!ev.target.checked && !quedan) { ev.target.checked = true; $(`e-${ver}`).textContent = 'Deja al menos un mueble en la tienda.'; return; }
    e.ocultas[ver] = !ev.target.checked;
  }
  guardar(e);
  $('aviso').textContent = 'Cambio guardado.';
});
$('reiniciar').addEventListener('click', () => { reiniciar(); $('aviso').textContent = 'Se borraron las pruebas.'; pintar(); });
alCambiar(() => pintar());
pintar();
