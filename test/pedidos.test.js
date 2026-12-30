import test from 'node:test';
import assert from 'node:assert/strict';
import { ejemplos, piezas } from '../src/datos.js';
import { agregar, ajustar, contar, desde, limite, mensaje, normales, pesos, pieza, plazo, precio, siguiente, total } from '../src/pedidos.js';
import { dibujo } from '../src/dibujo.js';

const mesa = (x) => ({ pieza: 'mesa', madera: 'pino', ...normales(pieza('mesa')), ...x });

test('con medidas normales en pino vale el precio base', () => {
  for (const p of piezas) assert.equal(precio({ pieza: p.id, madera: 'pino', ...normales(p) }), p.base);
});
test('los pedidos de ejemplo cuestan lo que diría la tienda', () => {
  for (const o of ejemplos) for (const i of o.items) assert.equal(i.precio, precio(i));
});
test('más grande o mejor madera nunca vale menos', () => {
  assert.ok(precio(mesa({ largo: 260 })) > precio(mesa()));
  assert.ok(precio(mesa({ madera: 'nogal' })) > precio(mesa({ madera: 'roble' })));
  for (const p of piezas) assert.ok(desde(p) <= p.base);
});
test('el taller puede cambiar el precio base', () => {
  assert.equal(precio(mesa(), { mesa: 1200000 }), 1200000);
});
test('las medidas quedan dentro de lo que el taller puede hacer', () => {
  const p = pieza('mesa');
  assert.equal(ajustar(p, 'largo', 999), 260);
  assert.equal(ajustar(p, 'largo', 10), 120);
  assert.equal(ajustar(p, 'largo', 183), 180);
  assert.equal(ajustar(p, 'largo', 'x'), 180);
  assert.equal(ajustar(p, 'alto', 90), 75);
  assert.equal(limite(p, 'alto').fija, true);
});
test('lo mismo se suma y lo distinto va aparte', () => {
  let c = agregar(agregar([], mesa()), mesa());
  assert.deepEqual([c.length, contar(c)], [1, 2]);
  c = agregar(c, mesa({ largo: 200 }));
  assert.deepEqual([c.length, contar(c)], [2, 3]);
  assert.equal(total(c), 2 * precio(mesa()) + precio(mesa({ largo: 200 })));
});
test('un pedido guarda el precio con que se hizo', () => {
  assert.equal(total([{ ...mesa(), cantidad: 2, precio: 500000 }], { mesa: 9000000 }), 1000000);
});
test('el plazo es el de la pieza más demorada y los estados avanzan en orden', () => {
  assert.equal(plazo([{ pieza: 'silla' }, { pieza: 'biblioteca' }]), 25);
  assert.equal(plazo([]), 0);
  assert.equal(siguiente('Nuevo'), 'En taller');
  assert.equal(siguiente('Entregado'), undefined);
});
test('el mensaje lleva todos los datos', () => {
  const m = mensaje({ nombre: 'Ana', lugar: 'Pereira', nota: '', items: [{ ...mesa(), cantidad: 2, precio: 980000 }] });
  assert.match(m, /2 × Mesa de comedor en pino/);
  assert.match(m, /180 × 75 × 90 cm, \$980\.000 cada una/);
  assert.match(m, /Total sin envío: \$1\.960\.000/);
  assert.doesNotMatch(m, /Nota/);
  assert.equal(pesos(290000), '$290.000');
});
test('cada pieza se dibuja en su medida mínima y máxima', () => {
  for (const p of piezas) for (const k of ['min', 'max']) {
    const x = Object.fromEntries(['largo', 'alto', 'fondo'].map((e) => [e, limite(p, e)[k]]));
    const svg = dibujo({ pieza: p.id, madera: 'roble', ...x }, { cotas: 1 });
    assert.doesNotMatch(svg, /NaN|undefined/);
    assert.match(svg, new RegExp(`${x.largo} cm`));
  }
});
