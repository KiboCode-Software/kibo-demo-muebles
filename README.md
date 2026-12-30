# Garlopa y Nogal

Demostración de [KiboCode](https://www.kibocode.lat): la tienda de un taller de muebles **ficticio**, con medidas, precio al instante y pedido en línea.

- `index.html`: la tienda. Se elige mueble, medidas y madera; el dibujo y el precio cambian al momento.
- `panel.html`: el tablero del taller. Los pedidos avanzan de Nuevo a Entregado, y se cambian precios o se ocultan muebles.
- `src/datos.js`: muebles, medidas permitidas, precios, maderas y pedidos de ejemplo.
- `src/pedidos.js`: las reglas de precio y pedido, probadas en `test/`.
- `src/dibujo.js`: dibuja cada mueble tabla por tabla, en centímetros.

Todo se guarda solo en el navegador de quien prueba. No hay servidor, pagos ni datos reales.

```
npm install
npm run dev
npm test
npm run build
```
