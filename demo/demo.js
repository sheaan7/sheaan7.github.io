import { crearAsistente, fechaLarga, SERVICIOS } from './asistente.js';
import { listaPaises, paisDeZona } from './paises.js';
const $ = id => document.getElementById(id);
let asistente;
const filas = new Map();
const tactil = matchMedia('(pointer: coarse)'); // al tocar una opción, enfocar el campo abriría el teclado

const TIC = document.createRange().createContextualFragment('<svg class="tic" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3.5 3.5L12 1.5M6.5 8l1.5 1.5L16 1.5"/></svg>').firstChild;

function burbuja(texto, clase = '') {
  const p = document.createElement('p'), hora = document.createElement('span');
  p.className = `msj ${clase}`; p.textContent = texto;
  hora.className = 'hora';
  hora.textContent = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: false });
  if (clase === 'mio') hora.append(TIC.cloneNode(true));
  p.append(hora);
  $('hilo').append(p);
  $('hilo').scrollTop = $('hilo').scrollHeight;
}
function anotar({ tipo, cita, texto }) {
  if (tipo === 'cancelada') { filas.get(cita)?.classList.add('cancelada'); return; }
  $('agenda').querySelector('.vacia')?.remove();
  const li = document.createElement('li'), b = document.createElement('b');
  b.textContent = tipo === 'cita' ? `${fechaLarga(cita.dia)}, ${cita.hora}` : 'Piden hablar con una persona';
  li.append(b, tipo === 'cita' ? `${cita.nombre} · ${SERVICIOS[cita.servicio].nombre} · ${cita.precio}` : `«${texto}»`);
  $('agenda').prepend(li);
  if (cita) filas.set(cita, li);
}
function mostrar({ textos, opciones, evento }) {
  textos.forEach(t => burbuja(t));
  $('opciones').replaceChildren(...opciones.map(o => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = o; b.onclick = () => { enviar(o); $(tactil.matches ? 'hilo' : 'mensaje').focus({ preventScroll: true }); };
    return b;
  }));
  $('hilo').scrollTop = $('hilo').scrollHeight;
  if (evento) anotar(evento);
}
let escribiendo = 0;
function enviar(texto) {
  burbuja(texto, 'mio');
  $('opciones').replaceChildren();
  const actual = asistente, respuesta = actual.responder(texto);
  escribiendo++;
  $('estado').textContent = 'escribiendo…';
  setTimeout(() => {
    if (--escribiendo === 0) $('estado').textContent = 'en línea';
    if (actual === asistente) mostrar(respuesta); // si cambió de país, esa charla ya no existe
  }, 700);
}
$('formulario').addEventListener('submit', e => {
  e.preventDefault();
  const texto = $('mensaje').value.trim();
  if (texto) { $('mensaje').value = ''; enviar(texto); }
});
function empezar() {
  asistente = crearAsistente(undefined, $('pais').value);
  $('hilo').replaceChildren();
  mostrar(asistente.responder('hola'));
}
$('pais').append(...listaPaises().map(([codigo, nombre]) => new Option(nombre, codigo)));
$('pais').value = paisDeZona(Intl.DateTimeFormat().resolvedOptions().timeZone);
$('pais').addEventListener('change', empezar);
empezar();
