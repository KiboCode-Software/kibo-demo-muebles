# Garlopa y Nogal

Demostración de [KiboCode](https://www.kibocode.lat): la tienda de un taller de muebles **ficticio**, con medidas, precio al instante y pedido en línea.

- `index.html`: la tienda. El cliente indica el ancho de su pared, el mueble, las medidas y la madera; un cuarto a escala muestra si cabe, y el precio cambia al momento con su desglose.
  Debajo, tres casos típicos abren la tienda ya medida (`casos` en `src/datos.js`) y una sección muestra al dueño de un taller cómo le llegarían los pedidos.
- `panel.html`: el tablero del taller. Los pedidos avanzan de Nuevo a Entregado, y se cambian precios o se ocultan muebles.
- `src/datos.js`: muebles, medidas permitidas, precios, maderas y pedidos de ejemplo.
- `src/pedidos.js`: las reglas de precio y pedido, probadas en `test/`.
- `src/dibujo.js`: dibuja cada mueble tabla por tabla, en centímetros; `cuarto()` lo pone contra la pared del cliente y `dibujo()` lo dibuja solo.
- `src/taller/`: vetas y herramientas, todas dibujadas para este proyecto. Las vetas se generan con `python3 scripts/vetas.py` (numpy y pillow).

Todo se guarda solo en el navegador de quien prueba. No hay servidor, pagos ni datos reales.

```
npm install
npm run dev
npm test
npm run build
```
