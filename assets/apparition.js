// Le contenu reste visible sans JavaScript ou sans animation.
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

  document.querySelectorAll('.post-card, .about').forEach(element => observer.observe(element));
}
