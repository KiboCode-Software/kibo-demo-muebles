// Todo lo que el taller cambiaría: piezas, medidas, precios y maderas.
export const negocio = 'Garlopa y Nogal';
export const maderas = [
  { id: 'pino', nombre: 'Pino', factor: 1, detalle: 'Clara, liviana y la más económica. Se marca con los golpes.', consejo: 'Para gastar menos. Si tienes niños, mira el roble.', cara: '#e2bb82', arriba: '#f0d3a2', lado: '#bd8d52' },
  { id: 'roble', nombre: 'Roble', factor: 1.35, detalle: 'Dura y de veta abierta. La que mejor aguanta el uso diario.', consejo: 'Para el comedor de todos los días.', cara: '#bd8d56', arriba: '#d3a870', lado: '#8f6335' },
  { id: 'nogal', nombre: 'Nogal', factor: 1.7, detalle: 'Oscura, de veta fina. Se aclara un poco con los años.', consejo: 'La más costosa. Se escoge por el color.', cara: '#714931', arriba: '#8d6044', lado: '#4a2c1c' },
];
// Medidas en centímetros: [mínimo, normal, máximo, paso]. Un solo número es una medida fija.
// `base` es el precio en pino con las medidas normales; `dias`, los hábiles de taller.
// `aLoLargo`: piezas que suelen ocupar toda la pared; la tienda ofrece estirarlas hasta el borde.
export const piezas = [
  { id: 'mesa', nombre: 'Mesa de comedor', corto: 'Mesa', pared: '#d5d9c8', base: 980000, dias: 20, largo: [120, 180, 260, 10], alto: 75, fondo: [70, 90, 110, 5] },
  { id: 'biblioteca', nombre: 'Biblioteca', pared: '#a9bbb0', aLoLargo: true, base: 1150000, dias: 25, largo: [60, 120, 200, 10], alto: [80, 180, 240, 10], fondo: [25, 30, 40, 5] },
  { id: 'cama', nombre: 'Cama', pared: '#dcbfa6', base: 1240000, dias: 20, largo: [100, 140, 200, 20], alto: 95, fondo: 200 },
  { id: 'silla', nombre: 'Silla', pared: '#c9d2c0', base: 290000, dias: 15, largo: 45, alto: 84, fondo: 48 },
  { id: 'tv', nombre: 'Mueble para TV', corto: 'Para TV', pared: '#b4c3c8', aLoLargo: true, base: 890000, dias: 20, largo: [120, 160, 220, 10], alto: [40, 50, 65, 5], fondo: [35, 40, 50, 5] },
  { id: 'escritorio', nombre: 'Escritorio', pared: '#e2d3a4', aLoLargo: true, base: 760000, dias: 15, largo: [90, 130, 180, 10], alto: 75, fondo: [50, 60, 80, 5] },
];
// La pared del cliente, en centímetros: solo sirve para ver si el mueble cabe.
export const pared = [100, 300, 500, 10];
// Situaciones típicas: cada una abre la tienda con su pared y su mueble ya puestos.
export const casos = [
  { titulo: 'Estrenas apartamento', texto: 'El mueble del almacén mide lo que mide. Este mide lo que tu pared.', pared: 190, x: { pieza: 'tv', madera: 'pino', largo: 190, alto: 50, fondo: 40 } },
  { titulo: 'Trabajas en un rincón', texto: 'Un metro de pared alcanza. Lo hacemos desde 90 cm.', pared: 100, x: { pieza: 'escritorio', madera: 'pino', largo: 90, alto: 75, fondo: 50 } },
  { titulo: 'Cambias el comedor', texto: 'Si es para usarlo a diario, que sea en roble.', pared: 320, x: { pieza: 'mesa', madera: 'roble', largo: 200, alto: 75, fondo: 90 } },
];
export const estados = ['Nuevo', 'En taller', 'Listo', 'Entregado'];
// Pedidos inventados para que el tablero no salga vacío. En pantalla llevan la etiqueta "Ejemplo".
export const ejemplos = [
  { id: 3, ejemplo: true, estado: 'En taller', nombre: 'Rosa Elvira', lugar: 'Dosquebradas', nota: '', hace: 9, items: [{ pieza: 'biblioteca', madera: 'roble', largo: 140, alto: 200, fondo: 30, cantidad: 1, precio: 1810000 }] },
  { id: 2, ejemplo: true, estado: 'Listo', nombre: 'Samuel', lugar: 'Pereira', nota: 'Entregar en la tarde', hace: 24, items: [{ pieza: 'silla', madera: 'nogal', largo: 45, alto: 84, fondo: 48, cantidad: 4, precio: 490000 }] },
  { id: 1, ejemplo: true, estado: 'Entregado', nombre: 'Marcela', lugar: 'Santa Rosa', nota: '', hace: 41, items: [{ pieza: 'escritorio', madera: 'pino', largo: 130, alto: 75, fondo: 60, cantidad: 1, precio: 760000 }] },
];
