// Le contenu reste visible sans JavaScript ou sans animation.
// Les éléments déjà à l'écran au chargement (ex. arrivée par le lien #articles) ne sont pas animés.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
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
      if (!visibleNow) observer.observe(element);
    });
  };
  // Attendre que le navigateur ait sauté vers l'ancre (#articles) avant de mesurer.
  window.addEventListener('load', () => requestAnimationFrame(start), { once: true });
}
