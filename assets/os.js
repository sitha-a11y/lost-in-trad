// ERR404R OS — démarrage, fond d'écran animé, fenêtres, dossiers, barre des tâches.
// Sans JavaScript, la page reste lisible : les fenêtres s'empilent.
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let radioActive = () => false;
  const mobile = () => matchMedia('(max-width: 760px)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Taille de la fenêtre « de mise en page » : contrairement à larg()/haut(), elle ne change pas
  // quand on zoome avec deux doigts sur le pavé tactile (sinon les canevas s'étirent et la traînée se décale).
  const larg = () => document.documentElement.clientWidth, haut = () => document.documentElement.clientHeight;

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
      'Chargement JEUX.dll ....... <b>OK</b>',
      'Chargement MUSIQUE.dll .... <b>OK</b>',
      'Chargement RESEAUX.dll .... <b>OK</b>',
      'Chargement TECH.dll ....... <b>OK</b>',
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
  const bulles = Array.from({ length: 17 }, () => ({
    x: Math.random(), y: Math.random(), r: 8 + Math.random() * 46, v: 0.0003 + Math.random() * 0.0009, p: Math.random() * 6.28, z: 0.3 + Math.random()
  }));
  // Paysage fixe calculé une seule fois par taille d'écran.
  const scene = document.createElement('canvas');
  function paysage() {
    scene.width = W; scene.height = H;
    const c = scene.getContext('2d');
    let seed=404;
    const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
    const grad=(x,y,X,Y,...colors)=>{
      const g=c.createLinearGradient(x,y,X,Y);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    };
    const horizon=Math.floor(H*.726);
    c.fillStyle=grad(0,0,0,horizon,'#072c89','#0761ce','#12a9f6','#8feaff','#f1ffff');
    c.fillRect(0,0,W,H);
    // Nuages en plusieurs plans.
    for(let i=0;i<34;i++){
      const x=rnd()*W,y=(.37+rnd()*.32)*H;
      for(let j=0;j<20;j++){
        const a=x+(rnd()-.5)*W*.21,b=y+rnd()*.055*H,r=H*(.008+rnd()*.049);
        const fog=c.createRadialGradient(a,b,0,a,b,r);
        fog.addColorStop(0,'#ffffff60');fog.addColorStop(.7,'#ffffff28');fog.addColorStop(1,'#ffffff00');
        c.fillStyle=fog;c.fillRect(a-r,b-r,2*r,2*r);
      }
    }
    // Tours vitrées, baies verticales et aiguilles.
    for(let layer=0;layer<2;layer++){
      c.globalAlpha=layer?.83:.36;
      for(let x=0;x<W;){
        const w=(6+rnd()*28)*dpr,h=(.018+rnd()**2*(.04+.23*Math.exp(-(((x/W-.87)*9)**2))))*H*(layer?1:.7);
        const y=horizon-h;
        c.fillStyle=grad(x,0,x+w,0,'#f9ffff','#78d8fe','#1666ab','#caffff','#4aa9d7');
        c.fillRect(x,y,w,h);
        if(h>H*.1)c.fillRect(x+w*.56,y-h*.28,dpr,h*.28);
        c.fillStyle='#edffff99';
        for(let v=y;v<horizon;v+=5*dpr)c.fillRect(x,v,w,dpr*.8);
        x+=w+rnd()*7*dpr;
      }
    }
    c.globalAlpha=1;
    // Reflet fragmenté dans le lagon.
    c.fillStyle=grad(0,horizon,0,H,'#55e5fc','#058ec7','#073080');
    c.fillRect(0,horizon,W,H-horizon);
    c.globalAlpha=.42;
    for(let y=horizon;y<H;y+=2){
      const offset=(rnd()-.5)*(y-horizon)*.22;
      c.drawImage(scene,0,horizon-2-(y-horizon)*.9,W,2,offset,y,W,2);
    }
    c.globalAlpha=1;
    for(let i=0;i<1400;i++){
      c.fillStyle=rnd()>.5?'#ffffff66':'#0066aa33';
      c.fillRect(rnd()*W,horizon+rnd()*(H-horizon),rnd()*36*dpr,dpr*.8);
    }
    // Prairies courbes.
    for(const k of [0,1]){
      c.beginPath();c.moveTo(0,H);c.lineTo(0,H*(.76+k*.08));
      c.bezierCurveTo(W*.24,H*(.59+k*.09),W*.53,H*(1.07+k*.08),W,H*(.83+k*.12));
      c.lineTo(W,H);c.closePath();
      c.fillStyle=grad(0,H*(.71+k*.08),-W*.04,H,'#e7ff83','#8ddd15','#29b340','#046746');
      c.fill();c.strokeStyle='#edffc4';c.lineWidth=dpr;c.stroke();
    }
    // Orbite en métal poli, reflets décalés — masquée à la demande de Yann (surchargeait la ville) ; remettre globalAlpha à .12 pour la revoir en discret.
    c.save();c.globalAlpha=0;c.translate(W*.81,H*.50);c.rotate(-.53);
    const r=Math.min(W*.48,H*.72);
    for(const [dy,width] of [[0,.026],[.042,.006],[-.045,.002]]){
      c.beginPath();c.ellipse(0,dy*r,r,r*.21,0,0,Math.PI*2);
      c.lineWidth=r*width;
      c.strokeStyle=grad(-r,0,r,0,'#ffffff00','#9cefff55','#fff','#5c8cd0','#d3ffff','#ffffff90','#fff','#5688c5','#fdfaff','#a3eaff');
      c.stroke();
    }
    c.restore();
  }
  const taille = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.width = larg() * dpr; H = cv.height = haut() * dpr;
    paysage();
  };
  const dessiner = (t) => {
    // très lent : le soleil ne suit plus le curseur, il glisse à peine (parallaxe)
    souris.x += (cible.x - souris.x) * 0.012; souris.y += (cible.y - souris.y) * 0.012;
    cx.drawImage(scene,0,0);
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
    // bulles de verre
    for (const b of bulles) {
      if (b.eclatee) continue;
      if (!calme) { b.y -= b.v * 1.4; if (b.y < -0.1) { b.y = 1.1; b.x = Math.random(); } }
      const px = (b.x + (souris.x - 0.5) * 0.04 * b.z) * W + Math.sin(t * 0.0006 + b.p) * 12 * dpr;
      const py = (b.y + (souris.y - 0.5) * 0.04 * b.z) * H;
      const r = Math.min(b.r * dpr * b.z,W*.065);
      b.sx = px / dpr; b.sy = py / dpr; b.sr = r / dpr; // position à l'écran, pour pouvoir l'éclater
      cx.save();cx.translate(px,py);cx.scale(r,r);
      const bg=cx.createRadialGradient(0,0,.2,0,0,1);
      ['#b2f6ff05','#59dfff19','#0067ae3a','#bcffff88','#ffffffed'].forEach((color,i)=>bg.addColorStop([0,.6,.84,.96,1][i],color));
      cx.fillStyle=bg;cx.beginPath();cx.arc(0,0,1,0,Math.PI*2);cx.fill();
      cx.rotate(-.48);
      cx.fillStyle='#ffffffaa';cx.beginPath();cx.ellipse(0,-.68,.46,.16,0,0,Math.PI*2);cx.fill();
      cx.lineWidth=.055;cx.strokeStyle='#cdffff';cx.beginPath();cx.arc(0,0,.86,.55,1.56);cx.stroke();
      cx.restore();
    }
  };
  taille(); addEventListener('resize', taille);
  addEventListener('pointermove', e => { cible.x = e.clientX / larg(); cible.y = e.clientY / haut(); });
  if (calme) { dessiner(0); addEventListener('resize', () => dessiner(0)); }
  else { let last=-100; const boucle = t => { if (!document.hidden && t-last>=32) {dessiner(t);last=t;} requestAnimationFrame(boucle); }; requestAnimationFrame(boucle); }

  /* ---------- 3. Fenêtres ---------- */
  const fenetres = $$('.win');
  const barre = $('#tasks');
  let zMax = 20;
  const titre = w => $('.win-bar h2', w).textContent;
  const placer = w => {
    if (mobile()) return;
    const zoneH = haut() - 48;
    const x = parseFloat(w.dataset.x) * larg(), y = parseFloat(w.dataset.y) * zoneH;
    w.style.left = Math.max(110, Math.min(x, larg() - w.offsetWidth - 10)) + 'px';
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
      b.addEventListener('click', () => { if (f.hidden) ouvrir(f.id.replace('win-', '')); else { activer(f); f.focus(); } });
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
    const fin = () => {
      if (mobile() && w.id === 'win-explorer') return;
      const retour = w.contains(document.activeElement);
      w.hidden = true;
      if (reduire) w.dataset.reduite = '1'; else delete w.dataset.reduite;
      majBarre();
      const cible = reduire && !mobile() ? versBarre(w) : w.declencheur;
      if (retour) (cible?.getClientRects().length ? cible : $('.start')).focus();
    };
    if (mobile()) return fin();
    const a = anim(w, [{ transform: 'none', opacity: 1 }, { transform: depuis(w, reduire ? versBarre(w) : null), opacity: 0 }], { duration: reduire ? 380 : 220, easing: 'cubic-bezier(.6,0,.8,.4)' });
    a ? a.finished.then(fin) : fin();
  };
  const ouvrir = (id, src) => {
    const w = $('#win-' + id); if (!w) return;
    if (src) w.declencheur = src.closest('button') || src;
    const neuve = w.hidden;
    const reduite = !!w.dataset.reduite;
    w.hidden = false; delete w.dataset.reduite;
    if (neuve && !reduite) placer(w);
    activer(w); majBarre(); w.focus({preventScroll:true});
    if (neuve && !mobile()) anim(w, [{ transform: depuis(w, src || (reduite ? versBarre(w) : null)), opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 420 });
    if (mobile()) w.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
  };

  // Agrandir : la fenêtre prend tout le bureau (au-dessus de la barre des tâches), puis reprend sa taille d'avant
  const remplir = w => Object.assign(w.style, { left: '0px', top: '0px', width: larg() + 'px', height: (haut() - 48) + 'px', maxHeight: 'none' });
  const basculerMax = w => {
    if (mobile()) return;
    activer(w);
    if (w.classList.contains('maxi')) {
      const g = JSON.parse(w.dataset.avant || '{}');
      w.classList.remove('maxi'); Object.assign(w.style, g); delete w.dataset.avant;
    } else {
      const st = w.style;
      w.dataset.avant = JSON.stringify({ left: st.left, top: st.top, width: st.width, height: st.height, maxHeight: st.maxHeight });
      w.classList.add('maxi'); remplir(w);
    }
    const b = $('.b-max', w);
    if (b) { const m = w.classList.contains('maxi'); b.textContent = m ? '❐' : '□'; b.setAttribute('aria-label', m ? 'Rétablir' : 'Agrandir'); }
  };
  fenetres.forEach(w => {
    if (w.hasAttribute('data-ferme')) w.hidden = true;
    w.tabIndex = -1;
    w.addEventListener('focusin', () => activer(w));
    w.addEventListener('pointerdown', () => activer(w));
    $('.b-close', w)?.addEventListener('click', e => { e.stopPropagation(); fermer(w, false); });
    $('.b-min', w)?.addEventListener('click', e => { e.stopPropagation(); fermer(w, true); });
    // déplacer la fenêtre en tirant la barre de titre (ordinateur)
    const bar = $('.win-bar', w);
    bar.addEventListener('pointerdown', e => {
      if (mobile() || e.target.closest('button') || w.classList.contains('maxi')) return;
      const dx = e.clientX - w.offsetLeft, dy = e.clientY - w.offsetTop;
      bar.setPointerCapture(e.pointerId); document.documentElement.classList.add('deplacement');
      const bouge = ev => {
        w.style.left = Math.min(larg() - 80, Math.max(-w.offsetWidth + 120, ev.clientX - dx)) + 'px';
        w.style.top = Math.min(haut() - 90, Math.max(0, ev.clientY - dy)) + 'px';
      };
      const stop = () => { bar.removeEventListener('pointermove', bouge); document.documentElement.classList.remove('deplacement'); };
      bar.addEventListener('pointermove', bouge);
      bar.addEventListener('lostpointercapture', stop, { once: true });
    });
    // agrandir / rétablir : bouton □ ou double-clic sur la barre de titre (ordinateur)
    const bmax = $('.b-max', w);
    bmax?.addEventListener('click', e => { e.stopPropagation(); basculerMax(w); });
    if (bmax) bar.addEventListener('dblclick', e => { if (!e.target.closest('button')) basculerMax(w); });
    // redimensionner en tirant le bord droit, le bas ou le coin (ordinateur)
    ['d', 'b', 'db'].forEach(sens => {
      const p = document.createElement('div');
      p.className = 'poignee poignee--' + sens; p.setAttribute('aria-hidden', 'true');
      w.append(p);
      p.addEventListener('pointerdown', e => {
        if (mobile() || w.classList.contains('maxi')) return;
        e.preventDefault(); e.stopPropagation(); activer(w);
        const x0 = e.clientX, y0 = e.clientY, l0 = w.offsetWidth, h0 = w.offsetHeight;
        p.setPointerCapture(e.pointerId); document.documentElement.classList.add('redim-' + sens); w.dataset.redim = '1';
        const bouge = ev => {
          if (sens.includes('d')) w.style.width = Math.max(300, Math.min(larg() - w.offsetLeft - 4, l0 + ev.clientX - x0)) + 'px';
          if (sens.includes('b')) { w.style.height = Math.max(200, Math.min(haut() - 48 - w.offsetTop - 4, h0 + ev.clientY - y0)) + 'px'; w.style.maxHeight = 'none'; }
        };
        const stop = () => { p.removeEventListener('pointermove', bouge); document.documentElement.classList.remove('redim-' + sens); };
        p.addEventListener('pointermove', bouge);
        p.addEventListener('lostpointercapture', stop, { once: true });
      });
    });
  });
  // Au premier affichage sur ordinateur, l'explorateur prend la place libre à droite des dossiers
  const tailleExplorateur = () => {
    const w = $('#win-explorer'); if (!w || w.classList.contains('maxi') || w.dataset.redim) return;
    if (mobile()) { Object.assign(w.style, { width: '', height: '', maxHeight: '' }); return; }
    const zoneH = haut() - 48;
    const top = Math.max(14, Math.min(Math.round(zoneH * 0.27), zoneH - 640));
    const gauche = w.offsetLeft || 120, finBienvenue = parseFloat($('#win-welcome')?.dataset.x || 0.66) * larg() - 16;
    w.style.width = Math.round(Math.min(larg() - 124, Math.max(760, Math.min(1040, finBienvenue - gauche)))) + 'px';
    w.style.height = (zoneH - top - 14) + 'px'; w.style.maxHeight = 'none';
    w.dataset.y = String(top / zoneH);
  };
  const adapterMobile = () => {
    const liste = $('#win-explorer'), nav = $('.icons'), zone = $('.windows');
    if (mobile()) {
      liste.hidden = false;
      delete liste.dataset.reduite;
      zone.prepend(liste);
      zone.after(nav);
    } else {
      zone.prepend($('#win-welcome'));
      zone.before(nav);
    }
    majBarre();
  };
  adapterMobile();
  matchMedia('(max-width: 760px)').addEventListener('change', adapterMobile);
  tailleExplorateur();
  addEventListener('resize', tailleExplorateur);
  const placerTout = () => fenetres.filter(w => !w.hidden).forEach(w => w.classList.contains('maxi') ? remplir(w) : placer(w));
  placerTout(); addEventListener('resize', placerTout);
  activer($('#win-explorer')); majBarre();

  /* ---------- 4. Dossiers = filtres par rubrique ---------- */
  const noms = { tout: 'articles', jouer: 'jeux-video', ecouter: 'musique', circuler: 'web-et-reseaux', outils: 'tech', creer: 'art-et-design' };
  const filtrer = f => {
    const liste = $('.posts');
    liste.classList.toggle('avec-une', f === 'tout');
    liste.closest('.win-body').scrollTop = 0;
    let n = 0;
    $$('.jaq').forEach(j => { const ok = f === 'tout' || j.dataset.rubrique === f; j.hidden = !ok; if (ok) n++; });
    $$('.filtres button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtre === f)));
    $('#chemin').textContent = noms[f] || 'articles';
    const infos = { tout: 'Tous les articles', jouer: 'Jeux vidéo — consoles, secrets, speedrun', ecouter: 'Musique — sonneries, sons, IA', circuler: 'Web & réseaux — lost media, fansubs', outils: 'Tech — gadgets, claviers, IA', creer: 'Art & design — création, IA, esthétiques' };
    const ri = $('#rubrique-info'); if (ri) ri.textContent = infos[f] || infos.tout;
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

  /* ---------- Affichage : jaquettes / liste ---------- */
  // Liste par défaut sur téléphone, jaquettes sur ordinateur ; le choix est mémorisé pour la visite.
  const grille = $('.posts'), vue = $('#vue');
  const appliquerVue = v => {
    grille.classList.toggle('posts--liste', v === 'liste');
    $('#vue-nom').textContent = v === 'liste' ? 'liste' : 'jaquettes';
    vue.setAttribute('aria-pressed', String(v === 'liste'));
  };
  let vueChoisie = null;
  try { vueChoisie = sessionStorage.getItem('err404r-vue'); } catch (e) {}
  appliquerVue(vueChoisie || (mobile() ? 'liste' : 'jaquettes'));
  vue.addEventListener('click', () => {
    const v = grille.classList.contains('posts--liste') ? 'jaquettes' : 'liste';
    appliquerVue(v);
    try { sessionStorage.setItem('err404r-vue', v); } catch (e) {}
  });

  // Retour depuis un article, par le lien Bureau ou l'historique.
  const panneau = grille.closest('.win-body');
  const cleRetour = 'err404r-retour';
  grille.addEventListener('click', e => {
    const lien = e.target.closest('.jaq');
    if (!lien || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || lien.target === '_blank') return;
    try {
      sessionStorage.setItem(cleRetour, JSON.stringify({
        page: window.scrollY, haut: panneau.scrollTop,
        index: Array.from(grille.querySelectorAll('.jaq')).indexOf(lien)
      }));
    } catch {}
  });
  window.addEventListener('pageshow', async () => {
    let pos;
    try {
      pos = JSON.parse(sessionStorage.getItem(cleRetour));
      sessionStorage.removeItem(cleRetour);
    } catch { return; }
    if (!pos) return;
    await document.fonts.ready;
    requestAnimationFrame(() => {
      grille.querySelectorAll('.jaq')[pos.index]?.focus({ preventScroll: true });
      panneau.scrollTop = pos.haut;
      window.scrollTo({ top: pos.page, behavior: 'instant' });
    });
  });

  /* ---------- 4 bis. Profondeur et mouvement ---------- */
  if (!calme) {
    // parallaxe : filigrane et icônes bougent un peu, à des vitesses différentes
    const couches = [[$('.wall-type'), -18], [$('.icons'), 6]];
    let px = 0, py = 0, vx = 0, vy = 0;
    addEventListener('pointermove', e => { px = e.clientX / larg() - 0.5; py = e.clientY / haut() - 0.5; });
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
        const r = c.getBoundingClientRect(), borne = v => Math.min(1, Math.max(0, v)), x = borne((e.clientX - r.left) / r.width), y = borne((e.clientY - r.top) / r.height); // borné : sur la carte « À la une », la souris peut être loin de la jaquette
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
        { left: '0px', top: '0px', width: larg() + 'px', height: haut() + 'px', borderRadius: '0px' }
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
    const majRadio = () => {
      const n = $('#radio-note'); if (n) n.hidden = !radio.charge;
      $$('.jaq').forEach(a => radio.charge ? a.setAttribute('title', 'S\'ouvre dans un nouvel onglet (la radio continue ici)') : a.removeAttribute('title'));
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
      majRadio();
    };
    const couper = () => {
      radio.charge = false;
      setTimeout(majRadio);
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

  /* ---------- Éclatement de bulle (commun) ---------- */
  // Anneau d'onde + flash + gouttelettes + étincelles ✦
  const eclater = (cxp, cyp, rayon, teinte = '160, 235, 255') => {
    if (calme) return;
    const ajoute = (cls, css) => { const e = document.createElement('i'); e.className = cls; Object.assign(e.style, css); document.body.append(e); return e; };
    const flash = ajoute('pop-flash', { left: cxp + 'px', top: cyp + 'px', width: rayon * 2 + 'px', height: rayon * 2 + 'px' });
    anim(flash, [{ transform: 'translate(-50%,-50%) scale(0.6)', opacity: 0.9 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 0 }], { duration: 180 })?.finished.then(() => flash.remove());
    const anneau = ajoute('pop-anneau', { left: cxp + 'px', top: cyp + 'px', width: rayon * 2 + 'px', height: rayon * 2 + 'px', borderColor: `rgba(${teinte},0.9)` });
    anim(anneau, [{ transform: 'translate(-50%,-50%) scale(0.9)', opacity: 1, borderWidth: '3px' }, { transform: 'translate(-50%,-50%) scale(1.9)', opacity: 0, borderWidth: '0.5px' }], { duration: 420, easing: 'cubic-bezier(.1,.7,.3,1)' })?.finished.then(() => anneau.remove());
    const n = 10 + Math.round(rayon / 8);
    for (let k = 0; k < n; k++) {
      const taille = 4 + Math.random() * 7;
      const g = ajoute('goutte', { left: cxp + 'px', top: cyp + 'px', width: taille + 'px', height: taille + 'px' });
      const ang = (k / n) * 6.283 + Math.random() * 0.3, dist = rayon * (1 + Math.random() * 0.9);
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      anim(g, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.7}px), calc(-50% + ${dy * 0.7}px)) scale(0.8)`, opacity: 1, offset: 0.5 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 26}px)) scale(0.2)`, opacity: 0 }],
        { duration: 520 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.4,1)' })?.finished.then(() => g.remove());
    }
    for (let k = 0; k < 3; k++) {
      const st = ajoute('pop-etoile', { left: cxp + (Math.random() - 0.5) * rayon * 1.6 + 'px', top: cyp + (Math.random() - 0.5) * rayon * 1.6 + 'px', color: `rgb(${teinte})` });
      st.textContent = '✦';
      anim(st, [{ transform: 'translate(-50%,-50%) scale(0) rotate(0deg)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.2) rotate(90deg)', opacity: 1, offset: 0.4 }, { transform: 'translate(-50%,-50%) scale(0) rotate(180deg)', opacity: 0 }],
        { duration: 600, delay: k * 70, fill: 'backwards' })?.finished.then(() => st.remove());
    }
  };
  // Les bulles du fond (dessinées dans le canvas) s'éclatent aussi : clic sur le bureau vide
  addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.win, .icon, .taskbar, .bulle, a, button')) return;
    const touche = bulles.filter(b => !b.eclatee && b.sr && Math.hypot(e.clientX - b.sx, e.clientY - b.sy) < b.sr + 4)
      .sort((a, b2) => a.sr - b2.sr)[0];
    if (!touche) return;
    touche.eclatee = true;
    eclater(touche.sx, touche.sy, touche.sr);
    if (calme) dessiner(0);
    setTimeout(() => { touche.y = 1.1; touche.x = Math.random(); touche.eclatee = false; }, 4000 + Math.random() * 4000);
  });

  /* (Les bulles colorées ont été retirées à la demande de Yann : seules les bulles du fond, éclatables, restent.) */

  /* ---------- 5. Horloge ---------- */
  const horloge = $('#horloge');
  const heure = () => { horloge.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
  heure(); setInterval(heure, 15000);

  /* ---------- 6. Bulles Aero derrière le curseur (sous les fenêtres) ---------- */
  if (!calme && matchMedia('(pointer: fine)').matches) {
    const tc = $('#trail'), tx = tc.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const tt = () => { tc.width = larg() * dpr; tc.height = haut() * dpr; tx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    tt(); addEventListener('resize', tt);
    // Une bulle dessinée une fois, puis réutilisée (verre bleuté + reflet blanc)
    const R = 32, modele = document.createElement('canvas'); modele.width = modele.height = R * 2;
    const m = modele.getContext('2d');
    let g = m.createRadialGradient(R, R, R * 0.2, R, R, R);
    g.addColorStop(0, 'rgba(190,240,255,0.05)'); g.addColorStop(0.75, 'rgba(120,210,255,0.22)');
    g.addColorStop(0.93, 'rgba(230,250,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    m.fillStyle = g; m.beginPath(); m.arc(R, R, R, 0, Math.PI * 2); m.fill();
    g = m.createRadialGradient(R * 0.7, R * 0.55, 0, R * 0.7, R * 0.55, R * 0.42);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    m.fillStyle = g; m.beginPath(); m.ellipse(R * 0.7, R * 0.55, R * 0.42, R * 0.26, -0.5, 0, Math.PI * 2); m.fill();
    const bul = []; let dx = 0, dy = 0, px = null, py = null, actif = false;
    addEventListener('pointermove', e => {
      if (px !== null) { dx += Math.abs(e.clientX - px); dy += Math.abs(e.clientY - py); }
      px = e.clientX; py = e.clientY;
      if (dx + dy < 18) return; dx = dy = 0;   // une bulle tous les ~18 px parcourus
      bul.push({ x: e.clientX + (Math.random() - 0.5) * 12, y: e.clientY + (Math.random() - 0.5) * 12,
        r: 4 + Math.random() * 7, v: 1, vy: 0.5 + Math.random() * 0.7, ph: Math.random() * 6.28 });
      if (bul.length > 45) bul.splice(0, bul.length - 45);
      if (!actif) { actif = true; requestAnimationFrame(anim); }
    });
    const anim = () => {
      tx.clearRect(0, 0, larg(), haut());
      for (const b of bul) {
        b.v -= 0.012; b.y -= b.vy; b.ph += 0.06; b.r *= 1.004;
        if (b.v <= 0) continue;
        tx.globalAlpha = Math.min(1, b.v * 1.6) * 0.9;
        tx.drawImage(modele, b.x + Math.sin(b.ph) * 4 - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      for (let k = bul.length - 1; k >= 0; k--) if (bul[k].v <= 0) bul.splice(k, 1);
      tx.globalAlpha = 1;
      if (bul.length) requestAnimationFrame(anim); else { actif = false; tx.clearRect(0, 0, larg(), haut()); }
    };
  }
})();

