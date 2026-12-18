(() => {
  const panel = document.querySelector('#filtres');
  const cards = [...document.querySelectorAll('.posts .jaq')];
  const count = document.querySelector('#compte');
  const buttons = [...panel.querySelectorAll('button')];
  function select(key) {
    let n = 0;
    for (const card of cards) {
      card.hidden = key !== 'tout' && card.dataset.rubrique !== key;
      if (!card.hidden) n++;
    }
    for (const b of buttons) b.setAttribute('aria-pressed', b.value === key);
    count.textContent = n === 0 ? 'Aucun article dans cette rubrique' : n + (n === 1 ? ' article' : ' articles');
  }
  for (const b of buttons) b.onclick = () => select(b.value);
  for (const a of document.querySelectorAll('[data-filtre]')) {
    a.addEventListener('click', () => {
      select(a.dataset.filtre);
      buttons.find(b => b.value === a.dataset.filtre).focus({preventScroll:true});
    });
  }
  panel.hidden = false;
  document.querySelector('#total').textContent = String(cards.length).padStart(2,'0');
  select('tout');
})();
