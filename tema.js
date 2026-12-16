// Sin elección guardada, manda el sistema. Va en <head> para que no parpadee.
(() => {
  const raiz = document.documentElement;
  let tema = 'sistema';
  try { tema = localStorage.getItem('tema') || tema; } catch { /* almacenamiento bloqueado */ }
  const aplicar = () => { raiz.dataset.tema = tema; };
  aplicar();
  addEventListener('DOMContentLoaded', () => {
    const selector = document.getElementById('tema');
    selector.value = tema;
    selector.addEventListener('change', () => {
      tema = selector.value;
      aplicar();
      try { localStorage.setItem('tema', tema); } catch { /* solo dura esta visita */ }
    });
  });
})();
