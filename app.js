// Cada .escena recibe en --p su avance de scroll, de 0 a 1
const quieto = matchMedia('(prefers-reduced-motion: reduce), (max-height: 34rem)');
const escenas = [...document.querySelectorAll('.escena')];
const memor = document.querySelector('.memor');
let pendiente = false;

function pintarMemor(p) {
  memor.classList.toggle('anima', !quieto.matches);
  const paso = Math.min(3, Math.floor(p * 4));
  memor.querySelectorAll('[data-en]').forEach(e => e.classList.toggle('visto', e.dataset.en <= paso));
  memor.querySelectorAll('.flujo li').forEach((li, i) => li.classList.toggle('actual', i === paso));
}
function pintar() {
  pendiente = false;
  for (const escena of escenas) {
    const recorrido = (escena.offsetHeight - escena.firstElementChild.offsetHeight) * 0.85; // el resto deja ver el final
    const t = quieto.matches || recorrido <= 0 ? 1 : Math.min(1, Math.max(0, -escena.getBoundingClientRect().top / recorrido));
    escena.style.setProperty('--p', escena === memor ? t : t * t * (3 - 2 * t));
    if (escena === memor) pintarMemor(t);
  }
}
function programar() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }
addEventListener('scroll', programar, { passive: true });
addEventListener('resize', programar);
quieto.addEventListener('change', programar);
pintar();
