// Asistente de citas de un negocio ficticio. Funciona por reglas, sin servidor ni IA.
import { preciosDe } from './paises.js';

export const SERVICIOS = {
  corte: { nombre: 'Corte', busca: /\b(cort\w*|pelo|flequillo)\b/ },
  color: { nombre: 'Color', busca: /\b(color|tinte|mechas|tenir\w*)\b/ },
  barba: { nombre: 'Barba', busca: /\b(barba|afeitad\w*)\b/ },
};
const HORAS = ['10:00', '11:30', '13:00', '16:00', '17:30', '19:00'];
const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const CERRADOS = [0, 1];
const plano = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const clave = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const fechaLarga = d => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

export function crearAsistente(reloj = () => new Date(), pais = 'ES') {
  const precios = preciosDe(pais);
  const citas = [];
  let cita = {}, paso = null;

  const sumar = n => { const d = reloj(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  const abierto = d => !CERRADOS.includes(d.getDay());
  const libres = d => abierto(d) ? HORAS.filter((h, i) => {
    const [hh, mm] = h.split(':');
    const inicio = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +hh, +mm);
    const ocupada = (d.getDate() + i * 2) % 3 === 0; // ocupación inventada pero estable
    return inicio > reloj() && !ocupada && !citas.some(c => clave(c.dia) === clave(d) && c.hora === h);
  }) : [];
  const proximos = () => Array.from({ length: 14 }, (_, n) => sumar(n)).filter(d => libres(d).length).slice(0, 3);

  function leer(texto) {
    const datos = {};
    for (const [id, s] of Object.entries(SERVICIOS)) if (s.busca.test(texto)) datos.servicio = id;
    const franja = texto.match(/\b(?:por|de|a) la (manana|tarde)\b/);
    if (franja) { datos.franja = franja[1]; texto = texto.replace(franja[0], ' '); }
    if (/\bpasado manana\b/.test(texto)) datos.dia = sumar(2);
    else if (/\bmanana\b/.test(texto)) datos.dia = sumar(1);
    else if (/\bhoy\b/.test(texto)) datos.dia = sumar(0);
    else {
      const i = DIAS.findIndex(d => new RegExp(`\\b${d}\\b`).test(texto));
      if (i >= 0) datos.dia = sumar((i - reloj().getDay() + 7) % 7 || 7);
    }
    const h = texto.match(/\b(\d{1,2})[:.h](\d{2})\b/) || texto.match(/\ba las? (\d{1,2})( y media)?\b/)
      || (paso === 'hora' && texto.match(/\b(\d{1,2})( y media)?\b/));
    if (h) {
      const hora = +h[1] < 8 || (datos.franja === 'tarde' && +h[1] < 12) ? +h[1] + 12 : +h[1];
      datos.hora = `${hora}:${h[2] ? (h[2].includes('media') ? '30' : h[2]) : '00'}`;
    }
    return datos;
  }

  function seguir(antes = []) {
    const di = (texto, opciones = []) => ({ textos: [...antes, texto], opciones });
    if (!cita.servicio) { paso = 'servicio'; return di('¿Qué te quieres hacer?', Object.values(SERVICIOS).map(s => s.nombre)); }
    if (cita.dia && !libres(cita.dia).length) {
      antes.push(abierto(cita.dia) ? `El ${fechaLarga(cita.dia)} ya no queda hueco.` : `El ${fechaLarga(cita.dia)} cerramos.`);
      cita.dia = cita.hora = null;
    }
    if (!cita.dia) { paso = 'dia'; return di('¿Qué día te viene bien? Estos son los próximos con hueco:', proximos().map(fechaLarga)); }
    let horas = libres(cita.dia);
    if (cita.hora && !horas.includes(cita.hora)) { antes.push(`A las ${cita.hora} no tengo hueco.`); cita.hora = null; }
    if (!cita.hora) {
      paso = 'hora';
      const enFranja = horas.filter(h => (parseInt(h) < 14) === (cita.franja === 'manana'));
      if (cita.franja && enFranja.length) horas = enFranja;
      return di(`El ${fechaLarga(cita.dia)} tengo libre:`, horas);
    }
    if (!cita.nombre) { paso = 'nombre'; return di('¿A nombre de quién la apunto?'); }
    paso = 'confirmar';
    const s = SERVICIOS[cita.servicio];
    return di(`${s.nombre}, ${fechaLarga(cita.dia)} a las ${cita.hora}, a nombre de ${cita.nombre}. Son ${precios[cita.servicio]}. ¿Lo confirmo?`, ['Sí, confirmar', 'Cambiar la hora']);
  }

  function responder(original) {
    const texto = plano(original.trim());
    if (/\b(persona|humano|encargad\w*|queja|reclama\w*|llamar?me)\b/.test(texto))
      return { textos: ['Claro. Aviso al equipo para que te escriba una persona.'], opciones: [], evento: { tipo: 'aviso', texto: original.trim() } };
    if (/\b(cancel\w*|anul\w*)\b/.test(texto)) {
      if (paso) { cita = {}; paso = null; return { textos: ['Sin problema, no he apuntado nada.'], opciones: ['Pedir cita'] }; }
      const ultima = citas.pop();
      return ultima
        ? { textos: [`He cancelado tu cita del ${fechaLarga(ultima.dia)} a las ${ultima.hora}.`], opciones: ['Pedir cita'], evento: { tipo: 'cancelada', cita: ultima } }
        : { textos: ['No encuentro ninguna cita tuya en esta conversación.'], opciones: ['Pedir cita'] };
    }
    const info = [];
    if (/\b(precios?|cuanto|cuesta\w*|vale|tarifas?)\b/.test(texto)) info.push(Object.entries(SERVICIOS).map(([id, s]) => `${s.nombre}: ${precios[id]}`).join('\n'));
    if (/\b(horarios?|abris|abren|abierto|cerrais|cierran|que hora)\b/.test(texto)) info.push('Abrimos de martes a sábado, de 10:00 a 14:00 y de 16:00 a 20:00.');
    if (/\b(donde|direccion|ubicacion|llegar|aparcar)\b/.test(texto)) info.push('Estamos en la calle de Ejemplo, 12. Hay un aparcamiento público a dos minutos.');
    const datos = leer(texto);
    if (info.length) {
      if (!paso && !/\b(quiero|quisiera|citas?|reserv\w*)\b/.test(texto)) return { textos: info, opciones: ['Pedir cita'] };
      if (datos.servicio) cita.servicio = datos.servicio;
      return paso || cita.servicio ? seguir(info) : { textos: info, opciones: ['Pedir cita'] };
    }
    if (paso === 'confirmar' && /^(si|vale|ok|perfecto|confirm\w*|correcto|claro)\b/.test(texto)) {
      const hecha = { ...cita, precio: precios[cita.servicio] };
      citas.push(hecha); cita = {}; paso = null;
      return { textos: [`¡Hecho, ${hecha.nombre}! Te espero el ${fechaLarga(hecha.dia)} a las ${hecha.hora}.`, 'Te avisaré dos horas antes.'], opciones: ['¿Dónde están?', 'Cancelar la cita'], evento: { tipo: 'cita', cita: hecha } };
    }
    if (paso === 'confirmar' && !Object.keys(datos).length && /\b(no|cambi\w*)\b/.test(texto)) { cita.hora = cita.franja = null; return seguir(); }
    if (paso === 'nombre' && !Object.keys(datos).length) {
      const nombre = original.trim().replace(/^(me llamo|soy|a nombre de|mi nombre es)\s+/i, '').replace(/[^\p{L}\s'-]/gu, '').trim().slice(0, 40);
      if (nombre) cita.nombre = nombre;
      return seguir();
    }
    if (Object.keys(datos).length || /\b(citas?|reserv\w*|hueco|disponib\w*|turno)\b/.test(texto)) {
      if (datos.dia) cita.hora = null;
      Object.assign(cita, datos);
      return seguir();
    }
    if (paso) return seguir(['Perdona, no te he entendido.']);
    if (/\b(gracias|adios|hasta luego)\b/.test(texto)) return { textos: ['¡A ti! Aquí estoy para lo que necesites.'], opciones: [] };
    if (/\b(hola|buenas|buenos dias|hey)\b/.test(texto)) return { textos: ['¡Hola! ¿En qué te ayudo?'], opciones: ['Pedir cita', 'Precios', 'Horario'] };
    return { textos: ['Eso no lo sé responder. Puedo darte cita, precios y horarios, o avisar a una persona.'], opciones: ['Pedir cita', 'Precios', 'Hablar con una persona'] };
  }
  return { responder };
}
