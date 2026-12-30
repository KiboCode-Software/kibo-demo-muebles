import { maderas, piezas } from './datos.js';
import { caja, dibujo } from './dibujo.js';
import { agregar, ajustar, contar, desde, EJES, limite, madera, medidas, mensaje, normales, pesos, pieza, plazo, precio, total } from './pedidos.js';
import { alCambiar, guardar, leer } from './memoria.js';

const $ = (id) => document.getElementById(id);
const NOMBRES = { largo: 'Largo', alto: 'Alto', fondo: 'Fondo' };
const nombreEje = (p, eje) => (p.id === 'cama' && eje === 'largo' ? 'Ancho del colchón' : NOMBRES[eje]);
const visibles = (e) => piezas.filter((p) => !e.ocultas[p.id]);
let x = { pieza: 'mesa', madera: 'roble', ...normales(pieza('mesa')) };

$('madera').innerHTML = maderas.map((m) => `<label><input type="radio" name="madera" value="${m.id}"><span><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="${m.cara}" d="M0 0h24v24H0z"/><path fill="none" stroke="${m.lado}" d="M0 6q12-4 24 0M0 13q12 5 24 0M0 19q12-3 24 0"/></svg>${m.nombre}</span></label>`).join('');
$('lista-maderas').innerHTML = maderas.map((m) => `<li><svg viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><path fill="${m.cara}" d="M0 0h400v220H0z"/><g fill="none" stroke="${m.lado}" stroke-width="2" stroke-opacity=".6">${[14, 38, 58, 84, 140, 166, 188, 208].map((y) => `<path d="M0 ${y}C90 ${y - 10} 130 ${y < 110 ? y - 26 : y + 26} 210 ${y < 110 ? y - 22 : y + 22}S330 ${y + 8} 400 ${y}"/>`).join('')}<ellipse cx="212" cy="111" rx="58" ry="16"/><ellipse cx="212" cy="111" rx="30" ry="7"/></g></svg><h3>${m.nombre}</h3><p>${m.detalle}</p></li>`).join('');

function dibujarMuestra() {
  const caben = $('muestra');
  if (!caben.clientWidth || !caben.clientHeight) return; // aún sin estilos: el ResizeObserver vuelve a llamar
  // Letra de 17 px en pantalla, sea cual sea el tamaño del mueble y del dispositivo.
  let letra = 8;
  for (let i = 0; i < 4; i++) {
    const [, , w, h] = caja(x, letra);
    letra = 17 * Math.max(w / caben.clientWidth, h / caben.clientHeight);
  }
  caben.innerHTML = dibujo(x, { cotas: letra });
  caben.setAttribute('aria-label', `${pieza(x.pieza).nombre} en ${madera(x.madera).nombre.toLowerCase()}, ${medidas(x)}`);
  $('armar').style.backgroundColor = pieza(x.pieza).pared;
}
function pintarValores() {
  const e = leer();
  const p = pieza(x.pieza);
  for (const eje of EJES) { const o = $(`o-${eje}`); if (o) o.textContent = `${x[eje]} cm`; }
  $('precio').textContent = pesos(precio(x, e.precios));
  $('plazo').textContent = `En ${p.dias} días hábiles`;
  dibujarMuestra();
}
function pintarMedidor() {
  const e = leer();
  const p = pieza(x.pieza);
  $('pieza').innerHTML = visibles(e).map((q) => `<option value="${q.id}">${q.nombre}</option>`).join('');
  $('pieza').value = x.pieza;
  document.querySelector(`[name=madera][value=${x.madera}]`).checked = true;
  const variables = EJES.filter((eje) => !limite(p, eje).fija);
  $('reglas').innerHTML = variables.map((eje) => {
    const l = limite(p, eje);
    return `<div class="regla"><label for="r-${eje}">${nombreEje(p, eje)}</label><output id="o-${eje}" for="r-${eje}"></output><input type="range" id="r-${eje}" data-eje="${eje}" min="${l.min}" max="${l.max}" step="${l.paso}" value="${x[eje]}"></div>`;
  }).join('') || '<p>Esta pieza tiene una sola medida.</p>';
  pintarValores();
}
function pintarCatalogo() {
  const e = leer();
  $('lista').innerHTML = visibles(e).map((p) => `<a href="#armar" class="pieza" data-pieza="${p.id}">${dibujo({ pieza: p.id, madera: 'roble', ...normales(p) })}<span><strong>${p.nombre}</strong><span>Desde ${pesos(desde(p, e.precios))}</span></span></a>`).join('');
  $('lista').querySelectorAll('.pieza').forEach((a) => { a.style.backgroundColor = pieza(a.dataset.pieza).pared; });
}
function pintarPedido(foco) {
  const { carrito, precios } = leer();
  const n = contar(carrito);
  $('cuantos').textContent = n ? `(${n})` : '';
  $('vacio').hidden = n > 0;
  $('lleno').hidden = n === 0;
  $('carrito').innerHTML = carrito.map((c, i) => {
    const p = pieza(c.pieza);
    return `<li><div class="mini">${dibujo(c)}</div><div class="que"><h3>${p.nombre}</h3><p>${madera(c.madera).nombre}, ${medidas(c)}</p><p><b>${pesos(precio(c, precios) * c.cantidad)}</b></p></div><div class="cantidad"><button type="button" data-i="${i}" data-mas="-1" aria-label="${c.cantidad === 1 ? 'Quitar' : 'Uno menos'}: ${p.nombre}">−</button><span>${c.cantidad}</span><button type="button" data-i="${i}" data-mas="1" aria-label="Uno más: ${p.nombre}" ${c.cantidad >= 20 ? 'disabled' : ''}>+</button></div></li>`;
  }).join('');
  $('carrito').querySelectorAll('.mini').forEach((m, i) => { m.style.backgroundColor = pieza(carrito[i].pieza).pared; });
  $('total').textContent = pesos(total(carrito, precios));
  $('listo-en').textContent = `Todo listo en ${plazo(carrito)} días hábiles. El envío se acuerda según el lugar.`;
  if (foco) document.querySelector(foco)?.focus({ preventScroll: true });
}
function elegir(id) {
  x = { pieza: id, madera: x.madera, ...normales(pieza(id)) };
  $('agregado').textContent = '';
  pintarMedidor();
}
function pintar() {
  const e = leer();
  // El taller pudo ocultar una pieza desde su tablero.
  if (e.ocultas[x.pieza] && visibles(e).length) x = { ...x, pieza: visibles(e)[0].id, ...normales(visibles(e)[0]) };
  pintarMedidor();
  pintarCatalogo();
  pintarPedido();
}

$('medidor').addEventListener('input', (e) => {
  const { eje } = e.target.dataset;
  if (eje) x[eje] = ajustar(pieza(x.pieza), eje, e.target.value);
  else if (e.target.name === 'madera') x.madera = e.target.value;
  else return;
  $('agregado').textContent = '';
  pintarValores();
});
$('pieza').addEventListener('change', (e) => elegir(e.target.value));
$('medidor').addEventListener('submit', (e) => {
  e.preventDefault();
  const estado = leer();
  estado.carrito = agregar(estado.carrito, x);
  guardar(estado);
  $('agregado').innerHTML = `Agregado: ${pieza(x.pieza).nombre.toLowerCase()} en ${madera(x.madera).nombre.toLowerCase()}. <a href="#pedido">Ir al pedido</a>`;
  pintarPedido();
});
$('lista').addEventListener('click', (e) => {
  const id = e.target.closest('[data-pieza]')?.dataset.pieza;
  if (id) elegir(id);
});
$('carrito').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mas]');
  if (!b) return;
  const estado = leer();
  const i = Number(b.dataset.i);
  if (!estado.carrito[i]) return pintarPedido();
  estado.carrito[i].cantidad += Number(b.dataset.mas);
  estado.carrito = estado.carrito.filter((c) => c.cantidad > 0);
  guardar(estado);
  pintarPedido(`[data-i="${i}"][data-mas="${b.dataset.mas}"]`);
});
$('datos').addEventListener('input', () => { $('error').textContent = ''; });
$('datos').addEventListener('submit', (e) => {
  e.preventDefault();
  const falta = (texto, donde) => { $('error').textContent = texto; donde.focus(); };
  const nombre = $('nombre').value.trim();
  const lugar = $('lugar').value.trim();
  if (!nombre) return falta('Escribe tu nombre para el pedido.', $('nombre'));
  if (!lugar) return falta('Escribe dónde se entrega.', $('lugar'));
  const estado = leer();
  if (!estado.carrito.length) return pintarPedido();
  const pedido = { id: Date.now(), fecha: Date.now(), estado: 'Nuevo', nombre, lugar, nota: $('nota').value.trim(), items: estado.carrito.map((c) => ({ ...c, precio: precio(c, estado.precios) })) };
  estado.pedidos.unshift(pedido);
  estado.carrito = [];
  guardar(estado);
  $('mensaje').textContent = mensaje(pedido);
  $('listo').showModal();
  $('nota').value = '';
  $('agregado').textContent = '';
  pintarPedido();
});
$('cerrar').addEventListener('click', () => $('listo').close());
alCambiar(pintar);
new ResizeObserver(dibujarMuestra).observe($('muestra'));
pintar();
