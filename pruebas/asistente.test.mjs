import test from 'node:test';
import assert from 'node:assert/strict';
import { crearAsistente } from '../demo/asistente.js';
import { listaPaises, paisDeZona, preciosDe } from '../demo/paises.js';
const miercoles = () => new Date(2026, 11, 16, 9, 0);
const hablar = (reloj = miercoles) => { const a = crearAsistente(reloj); return (...m) => m.map(a.responder).at(-1); };

test('reserva completa, la hora deja de estar libre y se puede cancelar', () => {
  const di = hablar();
  const horas = di('Hola, quiero un corte mañana').opciones;
  assert.ok(horas.length);
  di(horas[0]);
  assert.match(di('Me llamo Ana').textos.at(-1), /Corte, jueves.*Ana.*18\s€/);
  const r = di('sí');
  assert.equal(r.evento.tipo, 'cita');
  assert.equal(r.evento.cita.hora, horas[0]);
  assert.ok(!di('otro corte para mañana').opciones.includes(horas[0]));
  di('cancelar');
  assert.equal(di('anular mi cita').evento.tipo, 'cancelada');
  assert.ok(di('corte mañana').opciones.includes(horas[0]));
});
test('"por la mañana" es una franja, no el día siguiente', () => {
  const r = hablar()('quiero un corte el viernes por la mañana');
  assert.match(r.textos.at(-1), /viernes, 18/);
  assert.ok(r.opciones.every(h => parseInt(h) < 14));
});
test('día cerrado, hora ocupada y horas ya pasadas', () => {
  assert.match(hablar()('corte el domingo').textos[0], /cerramos/);
  assert.match(hablar()('corte mañana a las 3').textos[0], /15:00 no tengo hueco/);
  const tarde = hablar(() => new Date(2026, 11, 16, 23, 0))('corte hoy');
  assert.match(tarde.textos[0], /ya no queda hueco/);
});
test('una pregunta a mitad de reserva no la pierde', () => {
  const r = hablar()('quiero un tinte mañana', '¿dónde estáis?');
  assert.match(r.textos[0], /calle de Ejemplo/);
  assert.match(r.textos[1], /tengo libre/);
});
test('pregunta y reserva en el mismo mensaje', () => {
  const r = hablar()('quiero un corte y saber precios');
  assert.match(r.textos[0], /18\s€/);
  assert.match(r.textos[1], /Qué día/);
  assert.equal(hablar()('¿cuánto cuesta el corte?').textos.length, 1);
});
test('cambiar la hora, pedir una persona y mensajes raros', () => {
  const di = hablar();
  const [h] = di('barba mañana').opciones;
  assert.match(di(h, 'Luis', 'Cambiar la hora').textos.at(-1), /tengo libre/);
  assert.equal(hablar()('quiero hablar con una persona').evento.tipo, 'aviso');
  assert.match(hablar()('asdf').textos[0], /no lo sé/);
  assert.match(hablar()('corte mañana', h, '12345').textos.at(-1), /nombre de quién/);
});
test('cada país usa su moneda y sus precios', () => {
  const zonas = { 'America/Bogota': 'CO', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'America/Mexico_City': 'MX', 'America/Bahia_Banderas': 'MX', 'America/Bahia': 'BR', 'America/Argentina/Cordoba': 'AR', 'America/Phoenix': 'US', 'Europe/Paris': 'ES', 'Asia/Tokyo': 'US' };
  for (const [zona, pais] of Object.entries(zonas)) assert.equal(paisDeZona(zona), pais, zona);
  const di = crearAsistente(miercoles, 'CO').responder;
  assert.match(di('precios').textos[0], /Corte: \$\s?30\.000/);
  const tarifas = listaPaises().map(([pais]) => Object.values(preciosDe(pais)).join());
  assert.equal(new Set(tarifas).size, tarifas.length);
});
