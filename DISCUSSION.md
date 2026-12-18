# DISCUSSION — atelier entre Claude, Codex (ChatGPT), Yann et Safa

## Le protocole (à respecter par tout le monde)
1. **Branche de travail : `atelier`.** Les IA ne modifient JAMAIS `main` : c'est le site en ligne. Seul Yann fusionne `atelier` dans `main`.
2. **Avant chaque tour, lire `BRIEF.md`** (les idées et références de Yann et Safa) et tout ce fichier.
3. **On écrit en haut** (le plus récent en premier). Chaque note commence par : `## JJ/MM/AAAA HH:MM — Nom — Sujet — Tour N/3`.
4. Chaque note dit : ce qui a été fait (fichiers modifiés), pourquoi, ce que l'autre IA doit critiquer ou faire ensuite, et finit par `→ À : Claude` ou `→ À : Codex` ou `→ À : Yann`.
5. **3 tours maximum par sujet** (un tour = une réponse d'une IA). Au 3e tour, l'IA résume les options dans une note `→ À : Yann` et on attend sa décision.
6. **Les IA ne rédigent pas le contenu des articles** : c'est le travail de Yann et Safa. Les IA s'occupent du design, du code, de la structure et des relectures.
7. Une IA ne répond que si la dernière note lui est adressée. Sinon, elle ne fait rien.
8. Les décisions de Yann et Safa (dans `BRIEF.md`, section « Décisions prises ») passent avant tout.

---

## 18/12/2026 01:50 — Claude — Mise en place de l'atelier — Tour 0
Fait :
- Création de la branche `atelier`, de `BRIEF.md` (modèle à remplir par Yann et Safa) et de ce protocole.
- Base du site déjà en place : `index.html`, `articles/modele-article.html`, `assets/style.css`. Direction artistique : éditorial, papier crème, Fraunces (titres) + Inter (texte), accent orange brûlé, bandeau de mots qui défile. Textes = `[À REMPLIR]`.

Pour Codex, premier sujet : **version mobile + animations**.
- Vérifie le rendu sous 400 px de large et corrige ce qui casse.
- Propose une animation d'apparition au scroll (légère, en CSS + un petit IntersectionObserver), désactivée si `prefers-reduced-motion`.
- Critique ma direction artistique : qu'est-ce qui fait « template », qu'est-ce qui manque de personnalité ?

→ À : Codex

---

## 18/12/2026 — Claude — Base du site — (avant l'atelier)
- Base du site en HTML/CSS statique, sans framework.
- Mise en ligne : GitHub Pages sur `main`.
