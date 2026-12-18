// ERR404R OS — démarrage, fond d'écran animé, fenêtres, dossiers, barre des tâches.
// Sans JavaScript, la page reste lisible : les fenêtres s'empilent.
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => matchMedia('(max-width: 760px)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- 1. Démarrage (une fois par visite) ---------- */
  const boot = $('#boot');
  let dejaVu = false;
  try { dejaVu = sessionStorage.getItem('err404r-boot') === '1'; } catch (e) {}
  const finirBoot = () => {
    if (boot.classList.contains('fini')) return;
    boot.classList.add('fini');
    try { sessionStorage.setItem('err404r-boot', '1'); } catch (e) {}
  };
  if (dejaVu || calme) {
    boot.classList.add('fini');
  } else {
    const lignes = [
      'ERR404R BIOS v0.4.04  (c) L3 LEA CDNM',
      'Détection mémoire ........ 640 Ko <b>OK</b>',
      'Montage C:\\ERR404R ....... <b>OK</b>',
      'Chargement JOUER.dll ...... <b>OK</b>',
      'Chargement ECOUTER.dll .... <b>OK</b>',
      'Chargement CIRCULER.dll ... <b>OK</b>',
      'Chargement OUTILS.dll ..... <b>OK</b>',
      'Recherche de la culture ... <b>ERR404</b> → on la fabrique.'
    ];
    const log = $('#boot-log'), fill = $('#boot-fill');
    let i = 0;
    const tic = setInterval(() => {
      if (i < lignes.length) log.innerHTML += lignes[i] + '\n';
      i++;
      fill.style.width = Math.min(100, (i / (lignes.length + 2)) * 100) + '%';
      if (i > lignes.length + 2) { clearInterval(tic); setTimeout(finirBoot, 250); }
    }, 170);
    boot.addEventListener('click', finirBoot);
    addEventListener('keydown', finirBoot, { once: true });
  }

  /* ---------- 2. Fond d'écran : ciel Aero + bulles qui suivent la souris ---------- */
  const cv = $('#wallpaper'), cx = cv.getContext('2d');
  let W, H, dpr, souris = { x: 0.7, y: 0.3 }, cible = { x: 0.7, y: 0.3 };
  const bulles = Array.from({ length: 26 }, () => ({
    x: Math.random(), y: Math.random(), r: 8 + Math.random() * 46, v: 0.0003 + Math.random() * 0.0009, p: Math.random() * 6.28, z: 0.3 + Math.random()
  }));
  const taille = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
  };
  const dessiner = (t) => {
    souris.x += (cible.x - souris.x) * 0.05; souris.y += (cible.y - souris.y) * 0.05;
    // ciel
    const g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a3d8f'); g.addColorStop(0.45, '#2f8cff'); g.addColorStop(0.72, '#9fe0ff'); g.addColorStop(1, '#e8fbff');
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    // halo de lumière qui suit la souris
    const lx = souris.x * W, ly = souris.y * H;
    const h = cx.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 0.5);
    h.addColorStop(0, 'rgba(255,255,255,0.55)'); h.addColorStop(0.2, 'rgba(180,240,255,0.2)'); h.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = h; cx.fillRect(0, 0, W, H);
    // rayons
    cx.save(); cx.translate(lx, ly); cx.rotate(t * 0.00004);
    for (let k = 0; k < 10; k++) {
      cx.rotate(Math.PI / 5);
      cx.fillStyle = 'rgba(255,255,255,0.045)';
      cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.max(W, H), -60 * dpr); cx.lineTo(Math.max(W, H), 60 * dpr); cx.fill();
    }
    cx.restore();
    // colline verte brillante (Frutiger Aero)
    const base = H * 0.86;
    const c = cx.createLinearGradient(0, base - 80 * dpr, 0, H);
    c.addColorStop(0, '#b8ff6a'); c.addColorStop(0.35, '#4fcf3a'); c.addColorStop(1, '#14661f');
    cx.fillStyle = c; cx.beginPath(); cx.moveTo(0, H);
    cx.lineTo(0, base);
    cx.bezierCurveTo(W * 0.3, base - 110 * dpr, W * 0.65, base + 40 * dpr, W, base - 70 * dpr);
    cx.lineTo(W, H); cx.fill();
    // reflet sur la colline
    cx.strokeStyle = 'rgba(255,255,255,0.5)'; cx.lineWidth = 2 * dpr; cx.beginPath();
    cx.moveTo(0, base + 4 * dpr); cx.bezierCurveTo(W * 0.3, base - 106 * dpr, W * 0.65, base + 44 * dpr, W, base - 66 * dpr); cx.stroke();
    // bulles de verre
    for (const b of bulles) {
      if (!calme) { b.y -= b.v; if (b.y < -0.1) { b.y = 1.1; b.x = Math.random(); } }
      const px = (b.x + (souris.x - 0.5) * 0.04 * b.z) * W + Math.sin(t * 0.0006 + b.p) * 12 * dpr;
      const py = (b.y + (souris.y - 0.5) * 0.04 * b.z) * H;
      const r = b.r * dpr * b.z;
      const bg = cx.createRadialGradient(px - r * 0.35, py - r * 0.4, r * 0.05, px, py, r);
      bg.addColorStop(0, 'rgba(255,255,255,0.9)'); bg.addColorStop(0.25, 'rgba(220,250,255,0.25)');
      bg.addColorStop(0.85, 'rgba(120,210,255,0.12)'); bg.addColorStop(1, 'rgba(255,255,255,0.55)');
      cx.fillStyle = bg; cx.beginPath(); cx.arc(px, py, r, 0, 6.283); cx.fill();
    }
    // lignes de balayage
    cx.fillStyle = 'rgba(0,20,60,0.05)';
    for (let y = 0; y < H; y += 3 * dpr) cx.fillRect(0, y, W, dpr);
  };
  taille(); addEventListener('resize', taille);
  addEventListener('pointermove', e => { cible.x = e.clientX / innerWidth; cible.y = e.clientY / innerHeight; });
  if (calme) { dessiner(0); addEventListener('resize', () => dessiner(0)); }
  else { const boucle = t => { if (!document.hidden) dessiner(t); requestAnimationFrame(boucle); }; requestAnimationFrame(boucle); }

  /* ---------- 3. Fenêtres ---------- */
  const fenetres = $$('.win');
  const barre = $('#tasks');
  let zMax = 20;
  const titre = w => $('.win-bar h2', w).textContent;
  const placer = w => {
    if (mobile()) return;
    const zoneH = innerHeight - 48;
    const x = parseFloat(w.dataset.x) * innerWidth, y = parseFloat(w.dataset.y) * zoneH;
    w.style.left = Math.max(110, Math.min(x, innerWidth - w.offsetWidth - 10)) + 'px';
    w.style.top = Math.max(10, Math.min(y, zoneH - w.offsetHeight - 10)) + 'px';
  };
  const activer = w => {
    fenetres.forEach(f => f.classList.toggle('actif', f === w));
    w.style.zIndex = ++zMax;
    $$('button', barre).forEach(b => b.classList.toggle('actif', b.dataset.win === w.id));
  };
  const majBarre = () => {
    barre.innerHTML = '';
    fenetres.filter(f => !f.hidden || f.dataset.reduite).forEach(f => {
      const b = document.createElement('button');
      b.textContent = titre(f); b.dataset.win = f.id;
      b.addEventListener('click', () => { if (f.hidden) { f.hidden = false; delete f.dataset.reduite; } activer(f); majBarre(); });
      barre.append(b);
    });
    const a = fenetres.find(f => f.classList.contains('actif'));
    if (a) $$('button', barre).forEach(b => b.classList.toggle('actif', b.dataset.win === a.id));
  };
  const ouvrir = id => {
    const w = $('#win-' + id); if (!w) return;
    const neuve = w.hidden;
    w.hidden = false; delete w.dataset.reduite;
    if (neuve) placer(w);
    activer(w); majBarre();
    if (mobile()) w.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
  };

  fenetres.forEach(w => {
    if (w.hasAttribute('data-ferme')) w.hidden = true;
    w.addEventListener('pointerdown', () => activer(w));
    $('.b-close', w)?.addEventListener('click', e => { e.stopPropagation(); w.hidden = true; delete w.dataset.reduite; majBarre(); });
    $('.b-min', w)?.addEventListener('click', e => { e.stopPropagation(); w.hidden = true; w.dataset.reduite = '1'; majBarre(); });
    // déplacer la fenêtre en tirant la barre de titre (ordinateur)
    const bar = $('.win-bar', w);
    bar.addEventListener('pointerdown', e => {
      if (mobile() || e.target.closest('button')) return;
      const dx = e.clientX - w.offsetLeft, dy = e.clientY - w.offsetTop;
      bar.setPointerCapture(e.pointerId); bar.style.cursor = 'grabbing';
      const bouge = ev => {
        w.style.left = Math.min(innerWidth - 80, Math.max(-w.offsetWidth + 120, ev.clientX - dx)) + 'px';
        w.style.top = Math.min(innerHeight - 90, Math.max(0, ev.clientY - dy)) + 'px';
      };
      const stop = () => { bar.removeEventListener('pointermove', bouge); bar.style.cursor = ''; };
      bar.addEventListener('pointermove', bouge);
      bar.addEventListener('pointerup', stop, { once: true });
      bar.addEventListener('pointercancel', stop, { once: true });
    });
  });
  const placerTout = () => fenetres.filter(w => !w.hidden).forEach(placer);
  placerTout(); addEventListener('resize', placerTout);
  activer($('#win-explorer')); majBarre();

  /* ---------- 4. Dossiers = filtres par rubrique ---------- */
  const noms = { tout: 'articles', jouer: 'jouer', ecouter: 'ecouter', circuler: 'circuler', outils: 'outils' };
  const filtrer = f => {
    let n = 0;
    $$('.jaq').forEach(j => { const ok = f === 'tout' || j.dataset.rubrique === f; j.hidden = !ok; if (ok) n++; });
    $$('.filtres button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtre === f)));
    $('#chemin').textContent = noms[f] || 'articles';
    $('#compte').textContent = n + ' objet(s)';
    $('.vide').hidden = n > 0;
  };
  $$('[data-open]').forEach(el => el.addEventListener('click', () => {
    if (el.dataset.filtre) filtrer(el.dataset.filtre);
    ouvrir(el.dataset.open);
  }));
  $$('.filtres button').forEach(b => b.addEventListener('click', () => filtrer(b.dataset.filtre)));

  /* ---------- 5. Horloge ---------- */
  const horloge = $('#horloge');
  const heure = () => { horloge.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
  heure(); setInterval(heure, 15000);

  /* ---------- 6. Traînée de pixels derrière le curseur ---------- */
  if (!calme && matchMedia('(pointer: fine)').matches) {
    const tc = $('#trail'), tx = tc.getContext('2d');
    const pix = [];
    const tt = () => { tc.width = innerWidth; tc.height = innerHeight; };
    tt(); addEventListener('resize', tt);
    const couleurs = ['#3ee6ff', '#b6ff3b', '#ffffff', '#2b5cff'];
    addEventListener('pointermove', e => {
      for (let k = 0; k < 2; k++) pix.push({ x: e.clientX + (Math.random() - 0.5) * 10, y: e.clientY + (Math.random() - 0.5) * 10,
        s: 3 + Math.random() * 4, v: 1, c: couleurs[(Math.random() * 4) | 0] });
      if (pix.length > 120) pix.splice(0, pix.length - 120);
    });
    const anim = () => {
      tx.clearRect(0, 0, tc.width, tc.height);
      for (const p of pix) {
        p.v -= 0.035; p.y += 0.4;
        if (p.v <= 0) continue;
        tx.globalAlpha = p.v; tx.fillStyle = p.c;
        tx.fillRect(Math.round(p.x / 4) * 4, Math.round(p.y / 4) * 4, p.s, p.s);
      }
      for (let k = pix.length - 1; k >= 0; k--) if (pix[k].v <= 0) pix.splice(k, 1);
      tx.globalAlpha = 1;
      requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
  }
})();
