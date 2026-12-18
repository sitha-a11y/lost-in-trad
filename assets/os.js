// ERR404R OS — démarrage, fond d'écran animé, fenêtres, dossiers, barre des tâches.
// Sans JavaScript, la page reste lisible : les fenêtres s'empilent.
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let radioActive = () => false;
  const mobile = () => matchMedia('(max-width: 760px)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- 0. Mouvement : outils communs ---------- */
  const anim = (el, images, opts) => (calme || !el.animate) ? null : el.animate(images, { easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'none', ...opts });
  // Allumage façon écran cathodique, puis les fenêtres arrivent l'une après l'autre
  const allumer = () => {
    if (calme) return;
    const flash = document.createElement('div');
    flash.className = 'crt-flash'; document.body.append(flash);
    anim(flash, [{ transform: 'scaleY(0.004)', opacity: 1 }, { transform: 'scaleY(0.004) scaleX(1)', opacity: 1, offset: 0.35 }, { transform: 'scaleY(1)', opacity: 0 }], { duration: 650 })
      ?.finished.then(() => flash.remove());
    $$('.win:not([hidden])').forEach((w, k) => anim(w, [{ opacity: 0, transform: 'translateY(30px) scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 380 + k * 140, fill: 'backwards' }));
    $$('.icon').forEach((ic, k) => anim(ic, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 300 + k * 50, fill: 'backwards' }));
  };

  /* ---------- 1. Démarrage (une fois par visite) ---------- */
  const boot = $('#boot');
  let dejaVu = false;
  try { dejaVu = sessionStorage.getItem('err404r-boot') === '1'; } catch (e) {}
  const finirBoot = () => {
    if (boot.classList.contains('fini')) return;
    boot.classList.add('fini');
    try { sessionStorage.setItem('err404r-boot', '1'); } catch (e) {}
    allumer();
  };
  if (dejaVu || calme) {
    boot.classList.add('fini');
    requestAnimationFrame(allumer);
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
    // très lent : le soleil ne suit plus le curseur, il glisse à peine (parallaxe)
    souris.x += (cible.x - souris.x) * 0.012; souris.y += (cible.y - souris.y) * 0.012;
    // ciel
    const g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a3d8f'); g.addColorStop(0.45, '#2f8cff'); g.addColorStop(0.72, '#9fe0ff'); g.addColorStop(1, '#e8fbff');
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    // halo de lumière qui suit la souris
    // soleil fixe en haut à droite, qui « respire » ; la souris ne le décale que de quelques pixels
    const lx = (0.78 + (souris.x - 0.5) * 0.05) * W, ly = (0.14 + (souris.y - 0.5) * 0.04) * H;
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
      b.addEventListener('click', () => { if (f.hidden) ouvrir(f.id.replace('win-', '')); else { activer(f); majBarre(); } });
      barre.append(b);
    });
    const a = fenetres.find(f => f.classList.contains('actif'));
    if (a) $$('button', barre).forEach(b => b.classList.toggle('actif', b.dataset.win === a.id));
  };
  // Effet « génie » : la fenêtre sort de l'icône cliquée, ou y retourne
  const depuis = (w, src) => {
    if (!src) return 'translateY(24px) scale(0.92)';
    const a = src.getBoundingClientRect(), b = w.getBoundingClientRect();
    return `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${Math.max(0.08, a.width / b.width)})`;
  };
  const versBarre = w => $(`#tasks button[data-win="${w.id}"]`) || $('.start');
  const fermer = (w, reduire) => {
    const fin = () => { w.hidden = true; if (reduire) w.dataset.reduite = '1'; else delete w.dataset.reduite; majBarre(); };
    if (mobile()) return fin();
    const a = anim(w, [{ transform: 'none', opacity: 1 }, { transform: depuis(w, reduire ? versBarre(w) : null), opacity: 0 }], { duration: reduire ? 380 : 220, easing: 'cubic-bezier(.6,0,.8,.4)' });
    a ? a.finished.then(fin) : fin();
  };
  const ouvrir = (id, src) => {
    const w = $('#win-' + id); if (!w) return;
    const neuve = w.hidden;
    const reduite = !!w.dataset.reduite;
    w.hidden = false; delete w.dataset.reduite;
    if (neuve && !reduite) placer(w);
    activer(w); majBarre();
    if (neuve && !mobile()) anim(w, [{ transform: depuis(w, src || (reduite ? versBarre(w) : null)), opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 420 });
    if (mobile()) w.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
  };

  fenetres.forEach(w => {
    if (w.hasAttribute('data-ferme')) w.hidden = true;
    w.addEventListener('pointerdown', () => activer(w));
    $('.b-close', w)?.addEventListener('click', e => { e.stopPropagation(); fermer(w, false); });
    $('.b-min', w)?.addEventListener('click', e => { e.stopPropagation(); fermer(w, true); });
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
    try { sessionStorage.setItem('err404r-dossier', f); } catch (e) {}
  };
  $$('[data-open]').forEach(el => el.addEventListener('click', () => {
    if (el.dataset.filtre) filtrer(el.dataset.filtre);
    ouvrir(el.dataset.open, el.classList.contains('icon') ? $('.ico', el) : el);
  }));
  $$('.filtres button').forEach(b => b.addEventListener('click', () => filtrer(b.dataset.filtre)));

  // Retour d'un article : on rouvre le même dossier
  try { const d = sessionStorage.getItem('err404r-dossier'); if (d && noms[d]) filtrer(d); } catch (e) {}

  /* ---------- 4 bis. Profondeur et mouvement ---------- */
  if (!calme) {
    // parallaxe : filigrane et icônes bougent un peu, à des vitesses différentes
    const couches = [[$('.wall-type'), -18], [$('.icons'), 6]];
    let px = 0, py = 0, vx = 0, vy = 0;
    addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; });
    const glisse = () => {
      vx += (px - vx) * 0.06; vy += (py - vy) * 0.06;
      if (!mobile()) for (const [el, f] of couches) el.style.transform = `translate3d(${vx * f}px, ${vy * f}px, 0)`;
      requestAnimationFrame(glisse);
    };
    requestAnimationFrame(glisse);

    // jaquettes inclinées vers le curseur
    $$('.jaq').forEach(j => {
      const c = $('.jaq-case', j);
      j.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        j.classList.add('incline');
        c.style.transform = `rotateY(${(x - 0.5) * 18}deg) rotateX(${(0.5 - y) * 14}deg) translateZ(20px)`;
        c.style.setProperty('--rx', x * 100 + '%'); c.style.setProperty('--ry', y * 100 + '%');
      });
      j.addEventListener('pointerleave', () => { j.classList.remove('incline'); c.style.transform = ''; });
    });

    // fenêtre « soulevée » pendant qu'on la déplace
    $$('.win-bar').forEach(bar => {
      const w = bar.closest('.win');
      bar.addEventListener('pointerdown', e => { if (!e.target.closest('button') && !mobile()) w.classList.add('souleve'); });
      addEventListener('pointerup', () => w.classList.remove('souleve'));
    });

    // bureau → article : la jaquette grandit jusqu'à remplir l'écran, puis la page change
    $$('.jaq').forEach(j => j.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      // la radio joue : on ouvre l'article dans un nouvel onglet pour ne pas couper la musique
      if (radioActive()) { window.open(j.href, '_blank', 'noopener'); return; }
      const r = $('.jaq-case', j).getBoundingClientRect();
      const z = document.createElement('div');
      z.className = 'zoom-jaq';
      Object.assign(z.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      z.append($('.jaq-case', j).cloneNode(true));
      document.body.append(z);
      const a = anim(z, [
        { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: '6px' },
        { left: '0px', top: '0px', width: innerWidth + 'px', height: innerHeight + 'px', borderRadius: '0px' }
      ], { duration: 360, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
      const go = () => { location.href = j.href; };
      a ? a.finished.then(go) : go();
      setTimeout(go, 600);
    }));
    // si on revient avec le bouton « précédent », on enlève le zoom
    addEventListener('pageshow', () => $$('.zoom-jaq').forEach(z => z.remove()));
  }

  /* ---------- 4 ter. ERR_FM.exe ---------- */
  const fm = $('#win-fm');
  const radio = { charge: false, id: null };
  if (fm) {
    const zone = $('#fm-lecteur'), etat = $('#fm-etat'), titreEl = $('#fm-titre'), lien = $('#fm-lien');
    const viz = $('#fm-viz');
    for (let k = 0; k < 24; k++) viz.append(document.createElement('i'));
    const pistes = $$('#fm-liste button');
    const choisir = b => {
      pistes.forEach(p => p.setAttribute('aria-current', String(p === b)));
      radio.id = b.dataset.id;
      titreEl.textContent = '♪ ' + b.textContent + ' — ERR_FM 404.0 ♪';
      lien.href = 'https://suno.com/song/' + radio.id;
      if (radio.charge) brancher();
    };
    const brancher = () => {
      zone.innerHTML = '';
      const f = document.createElement('iframe');
      f.src = 'https://suno.com/embed/' + radio.id;
      f.title = 'Lecteur Suno : ' + $('#fm-liste button[aria-current="true"]').textContent;
      f.allow = 'autoplay; encrypted-media';
      f.loading = 'lazy';
      zone.append(f);
      radio.charge = true;
      etat.textContent = 'ON AIR'; etat.classList.add('on');
    };
    const couper = () => {
      radio.charge = false;
      zone.innerHTML = '<button class="aero-btn" id="fm-charger">▶ Charger le lecteur</button><p class="fm-note">Le lecteur vient de suno.com (service externe). Rien ne se charge avant ton clic, et rien ne démarre tout seul.</p>';
      $('#fm-charger').addEventListener('click', brancher);
      etat.textContent = 'OFF'; etat.classList.remove('on');
    };
    pistes.forEach(b => b.addEventListener('click', () => choisir(b)));
    $('#fm-charger').addEventListener('click', brancher);
    choisir(pistes[0]);
    // fermer la radio arrête le son (on retire le lecteur) ; la réduire le garde
    $('.b-close', fm).addEventListener('click', couper);
    // visualiseur décoratif (ce n'est pas une vraie mesure du son)
    if (!calme) {
      const barres = $$('i', viz);
      setInterval(() => {
        if (fm.hidden || !radio.charge) { barres.forEach(x => x.style.height = '8%'); return; }
        barres.forEach((x, k) => { x.style.height = (12 + Math.abs(Math.sin(Date.now() / 260 + k * 0.7)) * 60 + Math.random() * 28) + '%'; });
      }, 120);
    }
  }
  radioActive = () => radio.charge;
  if (calme) $$('.jaq').forEach(j => j.addEventListener('click', e => {
    if (radioActive() && e.button === 0 && !e.metaKey && !e.ctrlKey) { e.preventDefault(); window.open(j.href, '_blank', 'noopener'); }
  }));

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
