(() => {
  const key = 'err404r.cursor';
  const root = document.documentElement;
  const tray = document.querySelector('.tray');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'cursor-switch';
  button.setAttribute('aria-label', 'Curseur Vista avec anneau');
  function show(vista) {
    root.classList.toggle('vista', vista);
    button.setAttribute('aria-pressed', String(vista));
    button.title = vista ? 'Passer au curseur Aero' : 'Passer au curseur Vista';
  }
  function restore() {
    try { show(localStorage.getItem(key) === 'vista'); } catch { show(false); }
  }
  restore();
  tray?.prepend(button);
  button.onclick = () => {
    const vista = !root.classList.contains('vista');
    show(vista);
    try { localStorage.setItem(key, vista ? 'vista' : 'aero'); } catch {}
  };
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', e => { if (e.key === key) restore(); });
})();