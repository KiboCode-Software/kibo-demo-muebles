import { casos, estados, maderas, pared, piezas } from './datos.js';
import { cajaCuarto, cuarto, dibujo } from './dibujo.js';
import { agregar, ajustar, contar, desde, desglose, EJES, largoQueCabe, limite, madera, medidas, mensaje, normales, pesos, pieza, plazo, precio, total } from './pedidos.js';
import { alCambiar, guardar, leer } from './memoria.js';

const $ = (id) => document.getElementById(id);
const NOMBRES = { largo: 'Largo', alto: 'Alto', fondo: 'Fondo' };
const nombreEje = (p, eje) => (eje === 'pared' ? 'Ancho de tu pared' : p.id === 'cama' && eje === 'largo' ? 'Ancho del colchón' : NOMBRES[eje]);
const visibles = (e) => piezas.filter((p) => !e.ocultas[p.id]);
const [PARED_MIN, PARED_NORMAL, PARED_MAX, PARED_PASO] = pared;
const LIMITE_PARED = { min: PARED_MIN, max: PARED_MAX, paso: PARED_PASO, fija: false };
let x = { pieza: 'mesa', madera: 'roble', ...normales(pieza('mesa')) };
let miPared = PARED_NORMAL;

const veta = (m) => `<g fill="none" stroke="${m.lado}" stroke-width="1.6" stroke-opacity=".5">${[8, 20, 30, 43, 52, 66, 80, 88].map((v) => { const c = (90 - v) * 0.12; return `<path d="M0 ${v}C120 ${v - c} 170 ${v - c * 2.4} 250 ${v - c * 2.4}S420 ${v + 6} 600 ${v}"/>`; }).join('')}${[112, 122, 137, 148, 163, 174, 190, 204, 213].map((v) => { const c = (v - 100) * 0.1; return `<path d="M0 ${v}C120 ${v + c} 170 ${v + c + 9} 250 ${v + c + 9}S420 ${v - 5} 600 ${v}"/>`; }).join('')}<ellipse cx="252" cy="101" rx="88" ry="17"/><ellipse cx="248" cy="101" rx="52" ry="10"/><ellipse cx="244" cy="101" rx="20" ry="4"/></g>`;
$('madera').innerHTML = maderas.map((m) => `<label><input type="radio" name="madera" value="${m.id}"><span><svg viewBox="120 40 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${m.cara}" d="M0 0h600v220H0z"/>${veta(m)}</svg><b>${m.nombre}</b><small id="m-${m.id}"></small></span></label>`).join('');
$('lista-maderas').innerHTML = maderas.map((m) => `<li class="de-${m.id}"><svg viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true"><path fill="${m.cara}" d="M0 0h600v220H0z"/>${veta(m)}</svg><div><h3>${m.nombre}</h3><p>${m.detalle}</p><p>${m.consejo}</p><p class="cuesta"><span class="cual"></span><b id="v-${m.id}"></b></p><a href="#armar" data-madera="${m.id}">Ver mi mueble en ${m.nombre.toLowerCase()}</a></div></li>`).join('');

function dibujarMuestra() {
  const caben = $('muestra');
  if (!caben.clientWidth || !caben.clientHeight) return; // aún sin estilos: el ResizeObserver vuelve a llamar
  // Letra de 15 px en pantalla, sea cual sea el tamaño del cuarto y del dispositivo.
  let letra = 8;
  for (let i = 0; i < 6; i++) {
    const [, , w, h] = cajaCuarto(x, miPared, letra);
    letra = 15 * Math.max(w / caben.clientWidth, h / caben.clientHeight);
  }
  caben.innerHTML = cuarto(x, miPared, letra);
  caben.setAttribute('aria-label', `${pieza(x.pieza).nombre} en ${madera(x.madera).nombre.toLowerCase()}, ${medidas(x)}, contra una pared de ${miPared} cm`);
}
/** Dice si cabe y, cuando ayuda, ofrece el largo que mejor le queda a la pared. */
function pintarCabe() {
  const p = pieza(x.pieza);
  const sobra = miPared - x.largo;
  const mejor = limite(p, 'largo').fija ? null : largoQueCabe(p, miPared);
  $('cabe').classList.toggle('no', sobra < 0);
  $('cabe-texto').textContent = sobra < 0
    ? `No cabe: se pasa ${-sobra} cm.${mejor === null ? ' Prueba con otro mueble.' : ''}`
    : sobra === 0 ? 'Cabe justo, de lado a lado.' : `Cabe: quedan ${String(sobra / 2).replace('.', ',')} cm libres a cada lado.`;
  $('ajustar').hidden = mejor === null || mejor === x.largo || (sobra >= 0 && !p.aLoLargo);
  $('ajustar').textContent = `${sobra < 0 ? 'Ajustar' : 'Alargar'} a ${mejor} cm`;
  $('ajustar').dataset.largo = mejor;
}
function pintarValores() {
  const e = leer();
  const p = pieza(x.pieza);
  for (const eje of ['pared', ...EJES]) {
    const r = $(`r-${eje}`);
    if (!r) continue;
    const v = eje === 'pared' ? miPared : x[eje];
    r.value = v;
    r.setAttribute('aria-valuetext', `${v} centímetros`);
    r.style.setProperty('--p', (v - r.min) / (r.max - r.min));
    r.style.setProperty('--n', (r.max - r.min) / r.step);
    $(`o-${eje}`).textContent = `${v} cm`;
  }
  $('precio').textContent = pesos(precio(x, e.precios));
  $('plazo').textContent = `Listo en ${p.dias} días hábiles`;
  for (const m of maderas) $(`m-${m.id}`).textContent = $(`v-${m.id}`).textContent = pesos(precio({ ...x, madera: m.id }, e.precios));
  document.querySelectorAll('.cual').forEach((c) => { c.textContent = `${p.nombre}, ${medidas(x)}`; });
  const d = desglose(x, e.precios);
  const mas = (v) => (v < 0 ? `− ${pesos(-v)}` : `+ ${pesos(v)}`);
  $('cuentas').innerHTML = [[`${p.nombre} en pino, medida normal`, pesos(d.base)], ['Por tus medidas', mas(d.medida)], [`Por la madera: ${madera(x.madera).nombre.toLowerCase()}`, mas(d.madera)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  pintarCabe();
  dibujarMuestra();
}
function pintarMedidor() {
  const p = pieza(x.pieza);
  document.querySelector(`[name=pieza][value=${x.pieza}]`).checked = true;
  document.querySelector(`[name=madera][value=${x.madera}]`).checked = true;
  const variables = ['pared', ...EJES.filter((eje) => !limite(p, eje).fija)];
  $('reglas').innerHTML = variables.map((eje) => {
    const l = eje === 'pared' ? LIMITE_PARED : limite(p, eje);
    return `<div class="regla"><label for="r-${eje}">${nombreEje(p, eje)}</label><output id="o-${eje}" for="r-${eje}"></output><input type="range" id="r-${eje}" data-eje="${eje}" min="${l.min}" max="${l.max}" step="${l.paso}"></div>`;
  }).join('') + (variables.length === 1 ? `<p>Esta pieza tiene una sola medida: ${medidas(x)}.</p>` : '');
  pintarValores();
}
function pintarCatalogo() {
  const e = leer();
  const suyas = visibles(e);
  $('pieza').innerHTML = suyas.map((p) => `<label><input type="radio" name="pieza" value="${p.id}"><span>${dibujo({ pieza: p.id, madera: 'roble', ...normales(p) })}<b>${p.corto ?? p.nombre}</b></span></label>`).join('');
  $('lista').innerHTML = suyas.map((p) => {
    const l = limite(p, 'largo');
    return `<a href="#armar" class="pieza" data-pieza="${p.id}">${dibujo({ pieza: p.id, madera: 'roble', ...normales(p) })}<span><strong>${p.nombre}</strong><b>Desde ${pesos(desde(p, e.precios))}</b><small>${l.fija ? `${l.min} cm de ancho` : `De ${l.min} a ${l.max} cm de ancho`}, en ${p.dias} días hábiles</small></span></a>`;
  }).join('');
  $('lista').querySelectorAll('.pieza').forEach((a) => { a.style.backgroundColor = pieza(a.dataset.pieza).pared; });
  const dias = suyas.map((p) => p.dias);
  const [menos, mas] = [Math.min(...dias), Math.max(...dias)];
  $('dias-taller').textContent = `Cortamos y armamos. Son ${menos === mas ? menos : `${menos} a ${mas}`} días hábiles, según la pieza.`;
  $('lista-casos').innerHTML = casos.map((c, i) => (e.ocultas[c.x.pieza] ? '' : `<li><a href="#armar" data-caso="${i}">${cuarto(c.x, c.pared, 16)}<span><strong>${c.titulo}</strong><span>${c.texto}</span><b>${pieza(c.x.pieza).nombre} en ${madera(c.x.madera).nombre.toLowerCase()}, ${pesos(precio(c.x, e.precios))}</b></span></a></li>`)).join('');
}
/** Los pedidos más recientes, tal como están en el tablero. Lo que escribió el cliente entra como texto. */
function pintarTablero() {
  $('vista-tablero').replaceChildren(...[...leer().pedidos].sort((a, b) => b.fecha - a.fecha).slice(0, 4).map((o) => {
    const li = document.createElement('li');
    li.dataset.estado = estados.indexOf(o.estado);
    const poner = (tag, texto) => { const n = document.createElement(tag); n.textContent = texto; li.append(n); };
    poner('strong', o.nombre + (o.ejemplo ? ' (ejemplo)' : ''));
    poner('b', o.estado);
    poner('span', o.items.map((i) => `${i.cantidad} × ${pieza(i.pieza).nombre} en ${madera(i.madera).nombre.toLowerCase()}, ${medidas(i)}`).join('; '));
    poner('span', pesos(total(o.items)));
    return li;
  }));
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
  pintarCatalogo();
  pintarMedidor();
  pintarPedido();
  pintarTablero();
}

$('medidor').addEventListener('input', (e) => {
  const { eje } = e.target.dataset;
  if (e.target.name === 'pieza') return elegir(e.target.value);
  if (eje === 'pared') miPared = Number(e.target.value);
  else if (eje) x[eje] = ajustar(pieza(x.pieza), eje, e.target.value);
  else if (e.target.name === 'madera') x.madera = e.target.value;
  else return;
  $('agregado').textContent = '';
  pintarValores();
});
$('ajustar').addEventListener('click', (e) => {
  x.largo = ajustar(pieza(x.pieza), 'largo', e.currentTarget.dataset.largo);
  $('agregado').textContent = '';
  pintarValores();
  if (e.currentTarget.hidden) $('r-largo').focus({ preventScroll: true });
});
$('lista-maderas').addEventListener('click', (e) => {
  const id = e.target.closest('[data-madera]')?.dataset.madera;
  if (!id) return;
  x.madera = id;
  $('agregado').textContent = '';
  pintarMedidor();
});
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
$('lista-casos').addEventListener('click', (e) => {
  const c = casos[e.target.closest('[data-caso]')?.dataset.caso];
  if (!c) return;
  x = { ...c.x };
  miPared = c.pared;
  $('agregado').textContent = '';
  pintarMedidor();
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
  pintarTablero();
  $('nota').value = '';
  $('agregado').textContent = '';
  pintarPedido();
});
$('cerrar').addEventListener('click', () => $('listo').close());
alCambiar(pintar);
new ResizeObserver(dibujarMuestra).observe($('muestra'));
pintar();
