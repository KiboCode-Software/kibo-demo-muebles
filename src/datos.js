// Todo lo que el taller cambiaría: piezas, medidas, precios y maderas.
export const negocio = 'Garlopa y Nogal';
export const maderas = [
  { id: 'pino', nombre: 'Pino', factor: 1, detalle: 'Clara, liviana y la más económica. Se marca con los golpes.', cara: '#e6c088', arriba: '#f4dcb0', lado: '#c4995c' },
  { id: 'roble', nombre: 'Roble', factor: 1.35, detalle: 'Dura y de veta abierta. La que mejor aguanta el uso diario.', cara: '#bd874b', arriba: '#d8a86f', lado: '#936235' },
  { id: 'nogal', nombre: 'Nogal', factor: 1.7, detalle: 'Oscura, de veta fina. Se aclara un poco con los años.', cara: '#6f452c', arriba: '#8f6042', lado: '#4c2d1c' },
];
// Medidas en centímetros: [mínimo, normal, máximo, paso]. Un solo número es una medida fija.
// `base` es el precio en pino con las medidas normales; `dias`, los hábiles de taller.
export const piezas = [
  { id: 'mesa', nombre: 'Mesa de comedor', pared: '#8cc3ec', base: 980000, dias: 20, largo: [120, 180, 260, 10], alto: 75, fondo: [70, 90, 110, 5] },
  { id: 'biblioteca', nombre: 'Biblioteca', pared: '#f4b52e', base: 1150000, dias: 25, largo: [60, 120, 200, 10], alto: [80, 180, 240, 10], fondo: [25, 30, 40, 5] },
  { id: 'cama', nombre: 'Cama', pared: '#f29a8d', base: 1240000, dias: 20, largo: [100, 140, 200, 20], alto: 95, fondo: 200 },
  { id: 'silla', nombre: 'Silla', pared: '#7fc79c', base: 290000, dias: 15, largo: 45, alto: 84, fondo: 48 },
  { id: 'tv', nombre: 'Mueble para TV', pared: '#b8a7ef', base: 890000, dias: 20, largo: [120, 160, 220, 10], alto: [40, 50, 65, 5], fondo: [35, 40, 50, 5] },
  { id: 'escritorio', nombre: 'Escritorio', pared: '#e8e05a', base: 760000, dias: 15, largo: [90, 130, 180, 10], alto: 75, fondo: [50, 60, 80, 5] },
];
export const estados = ['Nuevo', 'En taller', 'Listo', 'Entregado'];
// Pedidos inventados para que el tablero no salga vacío. En pantalla llevan la etiqueta "Ejemplo".
export const ejemplos = [
  { id: 3, ejemplo: true, estado: 'En taller', nombre: 'Rosa Elvira', lugar: 'Dosquebradas', nota: '', hace: 9, items: [{ pieza: 'biblioteca', madera: 'roble', largo: 140, alto: 200, fondo: 30, cantidad: 1, precio: 1810000 }] },
  { id: 2, ejemplo: true, estado: 'Listo', nombre: 'Samuel', lugar: 'Pereira', nota: 'Entregar en la tarde', hace: 24, items: [{ pieza: 'silla', madera: 'nogal', largo: 45, alto: 84, fondo: 48, cantidad: 4, precio: 490000 }] },
  { id: 1, ejemplo: true, estado: 'Entregado', nombre: 'Marcela', lugar: 'Santa Rosa', nota: '', hace: 41, items: [{ pieza: 'escritorio', madera: 'pino', largo: 130, alto: 75, fondo: 60, cantidad: 1, precio: 760000 }] },
];
