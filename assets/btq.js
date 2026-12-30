/* Boutique Omegga : ce que la page Boutique et l'espace vendeur ont en commun : la langue, le serveur, la session « Mon compte », les graphiques d'aperçu.
   Rien de ce que rend le serveur n'est inséré comme HTML sans passer par esc(). */
(function () {
  'use strict';
  const serveur = (document.querySelector('[data-btq]') || document.body).dataset.btq, API = serveur + '/v1/boutique/';
  const lis = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecris = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
  const q = new URLSearchParams(location.search).get('lang'), L = q === 'en' || q === 'fr' ? q : lis('omegga-lang') === 'en' ? 'en' : 'fr', EN = L === 'en'; if (q === 'en' || q === 'fr') ecris('omegga-lang', q);
  const typo = x => String(x).replace(/ (?=[»%€:;?!])/g, '\u00a0').replace(/« /g, '«\u00a0'), t = (fr, en) => EN ? en : typo(fr), $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LOC = EN ? 'en-GB' : 'fr-FR', nb = v => Number(v || 0).toLocaleString(LOC), note = v => Number(v).toLocaleString(LOC, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const eur = v => { const x = Math.round(v * 100) / 100, s = x.toLocaleString(LOC, { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }); return EN ? '€' + s : s + '\u00a0€'; };
  const jour = a => new Date(a).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: new Date(a).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- la langue : le menu, le pied et les blocs déjà écrits dans la page ----------
  if (EN) {
    document.documentElement.lang = 'en';
    const H = { './#formules': 'Plans', 'boutique.html': 'Store', 'vendeur.html': 'Sell your tools', 'installation.html': 'Setup', 'questions.html': 'FAQ', 'classement.html': 'Leaderboard', 'compte.html': 'My account', 'telecharger.html': 'Download', './': 'Home', 'formules.html': 'Compare plans', 'partenaires.html': 'Become a partner', 'conditions.html': 'Terms of sale (French)', 'conditions-vendeur.html': 'Seller terms', 'mentions.html': 'Legal and privacy (French)' };
    $$('.top nav a, .foot nav a').forEach(a => { const n = H[a.getAttribute('href')]; if (n) a.textContent = n; else if (/discord/.test(a.href)) a.textContent = 'Contact (Discord)'; });
    const b = $('.top-in > .btn'); if (b) b.textContent = 'Try 48 h'; const s = $('.skip'); if (s) s.textContent = 'Skip to content';
    const f = $('.foot .wrap'); if (f) { $('.sig', f).textContent = 'A reading, not a signal.'; f.children[1].textContent = 'Omegga is an analysis and execution tool, not a signal service or investment advice. Futures trading carries a high risk of loss, which can exceed your deposit. Omegga is not affiliated with the CME, Quantower, Rithmic or Lucid Trading.'; }
    $$('template[data-en]').forEach(m => { const c = document.getElementById(m.dataset.en); if (c) c.replaceChildren(m.content.cloneNode(true)); });
    const ti = document.body.dataset.titreEn || ($('[data-titre-en]') || { dataset: {} }).dataset.titreEn; if (ti) document.title = ti;
  }
  const lien = l => { const u = new URL(location.href); u.searchParams.set('lang', l); return u.pathname + u.search + u.hash; };
  const autre = () => { const a = document.createElement('a'); a.className = 'bq-lang'; a.lang = EN ? 'fr' : 'en'; a.href = lien(EN ? 'fr' : 'en'); a.textContent = EN ? 'FR' : 'EN'; a.setAttribute('aria-label', EN ? 'Passer en français' : 'Switch to English'); a.addEventListener('click', () => { a.href = lien(EN ? 'fr' : 'en'); }); return a; };
  const tb = $('.top-in > .btn'), mn = $('.menu nav'); if (tb) tb.before(autre()); if (mn) { const a = autre(); a.textContent = EN ? 'Français' : 'English'; a.className = ''; mn.append(a); }

  // ---------- le serveur ----------
  const ERR = {
    session: t('Ta session est terminée : reconnecte-toi.', 'Your session has ended: sign in again.'), sans_cle: t('Il faut une clé Omegga active sur ton compte.', 'You need an active Omegga key on your account.'), whop_indisponible: t('Ton abonnement ne peut pas être vérifié pour l\'instant. Réessaie dans une minute.', 'We can\'t check your subscription right now. Try again in a minute.'),
    formule: t('Cet outil demande une formule plus complète.', 'This tool needs a higher plan.'), pas_achete: t('Il faut d\'abord avoir cet outil.', 'You need to own this tool first.'), vendeur: t('C\'est réservé au vendeur de l\'outil, et il ne peut pas se noter lui-même.', 'Only the tool\'s seller can do this, and sellers can\'t rate themselves.'),
    inconnu: t('Cet outil n\'est plus en ligne.', 'This tool is no longer listed.'), avis_note: t('Choisis une note de 1 à 5.', 'Pick a rating from 1 to 5.'), avis_court: t('Écris au moins 10 caractères.', 'Write at least 10 characters.'), avis_lien: t('Pas de lien ni d\'adresse de site dans un avis.', 'No links or website addresses in a review.'), avis_insulte: t('Reste correct : cet avis ne peut pas être publié tel quel.', 'Keep it civil: this review can\'t be published as is.'),
    motif: t('Choisis un motif.', 'Pick a reason.'), texte_court: t('Explique le problème en une phrase au moins.', 'Describe the problem in at least one sentence.'), mail: t('Cette adresse mail n\'est pas valable.', 'This email address isn\'t valid.'), etat: t('Son état a changé entre-temps. Recharge la page.', 'Its status has changed. Reload the page.'),
    pas_installe: t('Ajoute-le d\'abord : seuls ceux qui l\'ont peuvent le liker.', 'Add it first: only people who have it can like it.'), soi: t('Tu ne peux pas te suivre toi-même.', 'You can\'t follow yourself.'), trop_de_devs: t('Tu suis déjà 30 devs, le maximum.', 'You already follow 30 developers, the maximum.'), sans_compte: t('Il faut un compte Omegga pour recevoir les e-mails.', 'You need an Omegga account to get emails.'),
    trop_de_demandes: t('Trop de demandes d\'affilée : réessaie dans un moment.', 'Too many requests in a row: try again in a moment.'), reseau: t('Le serveur ne répond pas. Vérifie ta connexion et réessaie.', 'The server isn\'t responding. Check your connection and try again.')
  };
  class Refus extends Error { constructor(r, s) { super(ERR[r] || ERR.reseau); this.raison = r; this.statut = s; } }
  async function appel(chemin, o) {
    let r, j; const stop = new AbortController(), m = setTimeout(() => stop.abort(), 15000); try { r = await fetch(API + chemin, { ...o, signal: stop.signal, cache: 'no-store' }); j = await r.json(); } catch (e) { throw new Refus('reseau', 0); } finally { clearTimeout(m); }
    if (!j || !j.ok) throw new Refus(j && j.raison || 'reseau', r.status); return j;
  }
  const session = () => lis('omegga-session');
  const public_ = c => appel(c, { method: 'GET' }), poste = (c, d) => appel(c, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
  // une action avec le compte ; une session morte est oubliée, comme dans « Mon compte »
  async function avecCompte(action, d) { try { return await appel('site/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session() }, body: JSON.stringify({ donnees: d || {} }) }); } catch (e) { if (e.raison === 'session') ecris('omegga-session', null); throw e; } }
  const connexion = () => 'compte.html?retour=' + encodeURIComponent(location.pathname.split('/').pop() + location.hash) + (EN ? '&lang=en' : '');

  // ---------- un produit, prêt à afficher dans la langue choisie ----------
  const CATS = { indicateur: [t('Indicateur', 'Indicator'), t('Indicateurs', 'Indicators')], alerte: [t('Alerte', 'Alert'), t('Alertes', 'Alerts')], espace: [t('Template', 'Template'), t('Templates', 'Templates')] };
  const MARCHES = { tous: t('Tous (NQ, ES, or)', 'All (NQ, ES, gold)'), nq: t('NQ et MNQ', 'NQ and MNQ'), es: t('ES et MES', 'ES and MES'), gc: t('Or (GC et MGC)', 'Gold (GC and MGC)') }, FORMULES = { basic: 'Basic', pro: 'Pro', max: 'Max' };
  const produit = P => ({ ...P, vend: String(P.vendeur || '').replace(/^@/, ''), titre: EN && P.nomEn || P.nom, phrase: EN && P.resumeEn || typo(P.resume || ''), texte: String(EN && P.descEn || typo(P.desc || P.resume || '')).split(/\n+/).filter(Boolean), traduit: !EN || !!P.descEn, lit: EN && P.donneesEn || P.donnees || t('les bougies', 'candles'), quoi: EN && P.bioEn || P.bio || '', prix: P.prix || {}, versions: P.versions || [] });
  const court = p => p.gratuit ? t('Gratuit', 'Free') : p.prix.mois ? eur(p.prix.mois) + t('/mois', '/month') : p.prix.an ? eur(p.prix.an) + t('/an', '/year') : p.prix.vie ? eur(p.prix.vie) + t(' à vie', ' lifetime') : '';

  // ---------- les graphiques : dessinés dès qu'ils ont une taille ----------
  const ro = new ResizeObserver(X => { for (const e of X) peins(e.target); }); function peins(cv) { if (cv._o && window.Apercu && cv._o.outil) window.Apercu.dessine(cv, cv._o); }
  const graphes = r => $$('canvas[data-g]', r).forEach(cv => { if (cv._o) return; cv._o = JSON.parse(cv.dataset.g); ro.observe(cv); });
  const donnees = (p, x) => esc(JSON.stringify(Object.assign({ outil: p.outil, graine: x && x.grand ? p.graine || 1 : p.mini || p.graine || 1, opts: p.opts || {}, marche: p.marche === 'es' ? 'ES' : 'NQ', sobre: true, n: 72, net: true, part: 1 }, x)));
  function anime(cv, a0, a1, ms, suite) { cancelAnimationFrame(cv._raf); if (calme) { cv._o.part = a1; peins(cv); suite && suite(a1); return; } const t0 = performance.now(), f = x => { const k = Math.max(0, Math.min(1, (x - t0) / ms)), e = 1 - Math.pow(1 - k, 3); cv._o.part = a0 + (a1 - a0) * e; peins(cv); suite && suite(cv._o.part); if (k < 1) cv._raf = requestAnimationFrame(f); }; cv._raf = requestAnimationFrame(f); }

  // ---------- petites choses ----------
  function dialogue(html) { let d = $('#dlg'); if (!d) { d = document.createElement('dialog'); d.id = 'dlg'; d.className = 'dlg'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-ferme]')) d.close(); }); } d.innerHTML = html; if (!d.open) d.showModal(); return d; }
  let tt; function toast(x) { $$('.toast').forEach(y => y.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = x; document.body.append(d); clearTimeout(tt); tt = setTimeout(() => d.remove(), 3600); }
  const taux = v => v < 500 ? 10 : v < 2000 ? 8 : 5;
  // le calcul de la commission : prix × abonnés, au palier des 6 derniers mois
  function simulateur() {
    const p = $('#sim-p'), a = $('#sim-a'), mx = $('#sim-m'); if (!p || !a) return;
    const f = () => { const P = +p.value, A = +a.value, m = P * A, x = mx && mx.checked ? 5 : taux(m * 6); $('#sim-pv').textContent = eur(P); $('#sim-av').textContent = A; $('#sim-g').innerHTML = eur(Math.round(m * (1 - x / 100))) + ' <small>' + t('par mois', 'a month') + '</small>'; $('#sim-t').textContent = t('pour toi sur ' + eur(m) + ' de ventes' + (mx && mx.checked ? '' : ', une fois 6 mois passés à ce rythme') + '. Commission : ' + x + ' %, avant les frais de paiement et tes impôts.', 'for you out of ' + eur(m) + ' in sales' + (mx && mx.checked ? '' : ', after 6 months at that pace') + '. Commission: ' + x + '%, before payment fees and your taxes.'); $$('#sim-taux > div').forEach(d => d.classList.toggle('on', +d.dataset.t === x)); };
    p.addEventListener('input', f); a.addEventListener('input', f); if (mx) mx.addEventListener('change', f); f();
  }
  window.BTQ = { L, EN, serveur, t, $, $$, esc, eur, nb, note, jour, calme, lis, ecris, session, public_, poste, avecCompte, connexion, Refus, CATS, MARCHES, FORMULES, produit, court, peins, graphes, donnees, anime, dialogue, toast, taux, simulateur };
})();
