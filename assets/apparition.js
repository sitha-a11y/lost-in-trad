// Le contenu reste visible sans JavaScript ou sans animation.
// Les éléments déjà à l'écran au chargement (ex. arrivée par le lien #articles) ne sont pas animés.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      seen.add(entry.target);
      observer.unobserve(entry.target);
      entry.target.classList.add('entering');
      entry.target.addEventListener('animationend', () => {
        entry.target.classList.remove('entering');
      }, { once: true });
    }
  });

  const start = () => {
    document.querySelectorAll('.post-card, .about').forEach(element => {
      const rect = element.getBoundingClientRect();
      const visibleNow = rect.top < window.innerHeight && rect.bottom > 0;
      if (visibleNow) seen.add(element);
      else if (!seen.has(element)) observer.observe(element);
    });
  };
  // Un clic interne saute aussi des cartes après le chargement initial.
  document.querySelectorAll('.nav a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      observer.disconnect();
      requestAnimationFrame(start);
    });
  });
  // Attendre que le navigateur ait sauté vers l'ancre (#articles) avant de mesurer.
  window.addEventListener('load', () => requestAnimationFrame(start), { once: true });
}
