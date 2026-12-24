/* La page d'un dev de la Boutique (23/12, maquette validée par Louis) : sa bannière, son cadre, ses abonnés, sa place au classement, son trading.
   Le trading vient de son profil public (omegga.app/p/), et seulement s'il l'a ouvert : ce qu'il masque là-bas (dollars, courbe, calendrier, période) l'est ici aussi. */
(function () {
  'use strict';
  const B = window.BTQ, { t, $, $$, esc, nb, note, EN } = B, LOC = EN ? 'en-GB' : 'fr-FR';
  const CADRES = 'simple cuivre chaine orbite griffes viseur laurier engrenage lierre flammes sakura bigben artdeco diamant etoiles trois couronne supernova laser mille emeraude foudre ailes fondateur'.split(' ');
  const CLOCHE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.6a4.8 4.8 0 0 0-4.8 4.8c0 4.6-1.7 5.8-1.7 5.8h13s-1.7-1.2-1.7-5.8A4.8 4.8 0 0 0 10 2.6Z"/><path d="M8.4 16.4a1.8 1.8 0 0 0 3.2 0"/></svg>';
  const mult = (n, un, deux) => '<b>' + nb(n) + '</b> ' + (n > 1 ? deux : un), DEVS = new Map(); let scripts = null, classement = null;
  // les cadres et les bannières animés : le code du classement, chargé seulement ici
  const charge = f => new Promise(ok => { const s = document.createElement('script'), v = (/\?v=\d+/.exec(($('script[src*="btq.js"]') || {}).src || '') || [''])[0]; s.src = 'assets/' + f + '.js' + v; s.onload = s.onerror = ok; document.head.append(s); });
  const deco = () => scripts || (scripts = window.OmDeco ? Promise.resolve() : charge('cadres').then(() => charge('deco')));
  const initiales = p => { const w = String(p).trim().split(/[\s._-]+/).filter(Boolean); return ((w.length > 1 ? w[0][0] + w[1][0] : String(p).trim().slice(0, 2)) || '?').toUpperCase(); };
  const teinte = p => { let h = 2166136261; const s = String(p).toLowerCase(); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 200 + (h >>> 0) % 140; };

  // ---------- ce que le serveur sait du dev ; un serveur d'avant la v16 ne répond pas : la page se contente des fiches ----------
  async function infos(v, compte) {
    const cle = v.toLowerCase(); let r = null; if (compte) r = await B.avecCompte('dev', { v }).catch(() => null); if (!r) r = await B.public_('dev?v=' + encodeURIComponent(v)).catch(() => null);
    const D = r ? { ...r.dev, suivi: r.suivi || null, moi: !!r.moi, plein: true } : null; DEVS.set(cle, D); return D;
  }
  const rang = async nom => { if (!classement) classement = fetch(B.serveur + '/v1/classement?periode=mois').then(r => r.json()).then(j => j.liste || []).catch(() => []); const x = (await classement).find(y => String(y.pseudo).toLowerCase() === nom.toLowerCase()); return x ? x.rang : 0; };
  const place = n => EN ? n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th') : n + (n === 1 ? 'er' : 'e');

  // ---------- l'en-tête ----------
  const phrase = s => !s ? '' : s.n ? t('Tu seras prévenu de ses nouveaux outils et de ses mises à jour, dans Omegga et par e-mail.', 'You\'ll hear about new tools and updates, in Omegga and by email.') : t('Tu le suis, sans e-mail. Ses nouveautés s\'affichent dans Omegga.', 'You follow them, without emails. What\'s new shows in Omegga.');
  function boutons(D) {
    if (!D || !D.plein) return ''; if (D.moi) return '<a class="btn btn-ghost" href="compte.html#profil">' + t('Modifier mon profil', 'Edit my profile') + '</a>'; const s = D.suivi;
    return (s ? '<button class="dv-c" type="button" data-act="cloche" aria-pressed="' + !!s.n + '" aria-label="' + t('Être prévenu par e-mail', 'Get notified by email') + '" title="' + (s.n ? t('E-mails allumés', 'Emails on') : t('E-mails coupés', 'Emails off')) + '">' + CLOCHE + '</button>' : '') + '<button class="btn ' + (s ? 'btn-ghost' : 'btn-buy') + '" type="button" data-act="suivre" aria-pressed="' + !!s + '">' + (s ? t('Suivi', 'Following') : t('Suivre', 'Follow')) + '</button>';
  }
  // 24/12 (Louis) : ce que tous ses outils ont reçu, additionné
  function chiffres(L) {
    const s = k => L.reduce((a, p) => a + (p[k] || 0), 0);
    return '<dl class="dv-nb">' + [['installs', t('téléchargement', 'download'), t('téléchargements', 'downloads')], ['likes', t('like', 'like'), t('likes', 'likes')], ['favs', t('favori', 'favourite'), t('favoris', 'favourites')]].map(k => { const n = s(k[0]); return '<div><dt>' + (n > 1 ? k[2] : k[1]) + '</dt><dd>' + nb(n) + '</dd></div>'; }).join('') + '</dl>';
  }
  // L : ses outils, prêts à afficher
  function tete(v, L, D) {
    const A = L.filter(p => p.avis), n = A.reduce((a, p) => a + p.avis, 0), nom = D ? D.nom : v, bio = D ? EN && D.bioEn || D.bio : L[0].quoi;
    return '<header class="dv"><div class="dv-b"></div><div class="dv-h wrap"><span class="av" aria-hidden="true"><span class="av-in" data-i="' + esc(initiales(nom)) + '" style="--h:' + teinte(nom) + '"></span></span><div class="dv-i"><h1>@' + esc(nom) + '</h1>' + (bio ? '<p>' + esc(maj1(bio)) + '</p>' : '') + '<div class="f-m">' + (D && D.plein ? '<span id="dv-ab">' + mult(D.abonnes, t('abonné', 'follower'), t('abonnés', 'followers')) + '</span>' : '') + '<span>' + mult(L.length, t('outil', 'tool'), t('outils', 'tools')) + '</span>' + (n ? '<span><b>' + note(A.reduce((a, p) => a + p.note * p.avis, 0) / n) + '</b>' + t(' sur 5, ', ' out of 5, ') + nb(n) + (n > 1 ? t(' avis', ' reviews') : t(' avis', ' review')) + '</span>' : '') + '<span id="dv-rg" hidden></span></div>' + chiffres(L) + '</div><div class="dv-a" id="dv-a">' + boutons(D) + '</div></div><p class="dv-p wrap" id="dv-p" role="status">' + phrase(D && D.suivi) + '</p></header>';
  }
  // la photo, le cadre et la bannière arrivent après le texte
  async function habille(D) {
    const h = $('.dv'); if (!h) return; await deco(); if (!h.isConnected) return; const av = $('.av', h), px = av.offsetWidth || 106; av.style.setProperty('--av', px + 'px');
    if (D && /^https:\/\/[a-z0-9.-]+\/v1\/photo\/[0-9a-f]{16}\.\d+$/.test(D.photo || '')) { const i = new Image(); i.className = 'av-ph'; i.alt = ''; i.onload = () => { const x = $('.av-in', av); if (x) x.replaceWith(i); }; i.src = D.photo; }
    const c = D && CADRES.includes(D.cadre) ? D.cadre : 'simple'; if (window.OmDeco) av.append(OmDeco.cadre(c, px)); else { const f = new Image(); f.className = 'av-fr'; f.alt = ''; f.src = 'assets/deco/c-' + c + '.webp'; av.append(f); }
    if (D && /^[a-z0-9-]{2,30}$/.test(D.banniere || '')) { const b = new Image(); b.className = 'bn-bg'; b.alt = ''; b.onerror = () => b.remove(); b.src = 'assets/deco/b-' + D.banniere + '.webp'; { const f = document.createElement('div'); f.className = 'dv-f'; f.append(b); $('.dv-b', h).append(f); } if (window.OmDeco) OmDeco.animer(b, D.banniere); }
  }
  const majSuivi = (D, bouton) => { const a = $('#dv-a'); if (!a) return; a.innerHTML = boutons(D); $('#dv-p').innerHTML = phrase(D.suivi); $('#dv-ab').innerHTML = mult(D.abonnes, t('abonné', 'follower'), t('abonnés', 'followers')); const b = $('[data-act="' + bouton + '"]', a) || $('button', a); if (b) b.focus({ preventScroll: true }); };
  async function suivre(D, quoi) {
    const avant = { s: D.suivi, n: D.abonnes }, d = quoi === 'cloche' ? { v: D.v, mails: !D.suivi.n } : D.suivi ? { v: D.v, suivre: false } : { v: D.v, mails: true };
    D.suivi = d.suivre === false ? null : { n: d.mails }; if (quoi === 'suivre') D.abonnes = Math.max(0, D.abonnes + (D.suivi ? 1 : -1)); majSuivi(D, quoi);
    try { const r = await B.avecCompte('suivre', d); D.suivi = r.suivi; } catch (e) { D.suivi = avant.s; D.abonnes = avant.n; majSuivi(D, quoi); throw e; }
  }

  // ---------- son trading ----------
  const signe = v => v > 0 ? '+' : v < 0 ? '−' : '', dec = (v, n) => Math.abs(v).toLocaleString(LOC, { minimumFractionDigits: n, maximumFractionDigits: n }), pc = (v, n) => signe(v) + dec(v, n === undefined ? 2 : n) + (EN ? '%' : '\u00a0%'), usd = v => EN ? signe(v) + '$' + dec(v, 0) : signe(v) + dec(v, 0) + '\u00a0$';
  const jourDe = j => new Date(j + 'T12:00:00Z'), fmt = (d, o) => new Intl.DateTimeFormat(LOC, { timeZone: 'UTC', ...o }).format(d), iso = d => d.toISOString().slice(0, 10), plus = (d, n) => new Date(d.getTime() + n * 864e5);
  const maj1 = x => x[0].toUpperCase() + x.slice(1), PER = ['mois', 'semaine', 'tout'], LARGE = { semaine: 1, mois: 2, tout: 3 }, nomPer = (k, m) => k === 'mois' ? maj1(fmt(jourDe(m + '-15'), { month: 'long' })) : k === 'semaine' ? t('Cette semaine', 'This week') : t('Depuis le début', 'All time');
  const lit = (slug, per) => fetch(B.serveur + '/v1/p/' + encodeURIComponent(slug) + (per ? '?per=' + per : '')).then(r => r.json()).then(d => d && d.ok ? d : null).catch(() => null);
  const teinteCase = (v, max) => 'background:rgba(' + (v >= 0 ? '244,166,200,' : '126,107,176,') + (.12 + .34 * Math.min(1, Math.abs(v) / (max || 1))).toFixed(2) + ')', caseJ = (haut, v, max, court) => '<div' + (v === null ? '' : ' class="' + (v >= 0 ? 'g' : 'p') + '" style="' + teinteCase(v, max) + '"') + '><span>' + haut + '</span>' + (v === null ? '' : '<b>' + court(v) + '</b>') + '</div>';
  function calendrier(d, S, court) {
    const max = Math.max(...Object.values(S).map(Math.abs), 0);
    if (d.per === 'tout') { const M = {}; for (const j in S) M[j.slice(0, 7)] = (M[j.slice(0, 7)] || 0) + S[j]; const K = Object.keys(M).sort(), mx = Math.max(...Object.values(M).map(Math.abs), 0); return '<div class="dv-cal m">' + K.map(m => caseJ(maj1(fmt(jourDe(m + '-15'), { month: 'short' })) + ' ' + m.slice(0, 4), M[m], mx, court)).join('') + '</div>'; }
    let a = jourDe(d.mois + '-01'), z = plus(jourDe(iso(plus(a, 32)).slice(0, 7) + '-01'), -1); if (d.per === 'semaine') { a = jourDe(Object.keys(S).sort()[0]); z = a; } const lundi = plus(a, -((a.getUTCDay() + 6) % 7)), sept = Object.keys(S).some(j => [0, 6].includes(jourDe(j).getUTCDay())), N = sept ? 7 : 5, L = [];
    for (let l = lundi; l <= z; l = plus(l, 7)) { const R = Array.from({ length: N }, (_, i) => plus(l, i)); if (d.per === 'mois' && !R.some(x => iso(x).slice(0, 7) === d.mois)) continue; L.push(...R.map(x => d.per === 'mois' && iso(x).slice(0, 7) !== d.mois ? '<div class="vide-j"></div>' : caseJ(x.getUTCDate(), iso(x) in S ? S[iso(x)] : null, max, court))); }
    return '<div class="dv-sem n' + N + '" aria-hidden="true">' + Array.from({ length: N }, (_, i) => '<span>' + fmt(plus(lundi, i), { weekday: 'short' }) + '</span>').join('') + '</div><div class="dv-cal n' + N + '">' + L.join('') + '</div>';
  }
  function courbe(T, val, grand, titre) {
    let s = 0; const Y = [0].concat(T.map(x => s += val(x))), mn = Math.min(...Y), mx = Math.max(...Y), h = mx - mn || 1, X = i => i / (Y.length - 1) * 600, y = v => 14 + (mx - v) / h * 192, pts = Y.map((v, i) => X(i).toFixed(1) + ' ' + y(v).toFixed(1)), z = y(0).toFixed(1), dt = x => fmt(jourDe(x.j), { day: 'numeric', month: 'short' });
    return { Y, html: '<div class="dv-crb"><svg role="img" aria-label="' + esc(titre + ' : ' + grand(s)) + '" viewBox="0 0 600 220" preserveAspectRatio="none"><line x1="0" x2="600" y1="' + z + '" y2="' + z + '"/><path class="a" d="M0 ' + z + 'L' + pts.join('L') + 'L600 ' + z + 'Z"/><path class="l" d="M' + pts.join('L') + '"/></svg><i hidden></i><em hidden></em></div><div class="dv-x"><span>' + dt(T[0]) + '</span><span>' + dt(T[T.length - 1]) + '</span></div>', lie(z0) { const c = $('.dv-crb', z0), i = $('i', c), e = $('em', c), sort = () => { i.hidden = e.hidden = true; }; c.addEventListener('pointermove', v => { const q = c.getBoundingClientRect(), k = Math.max(0, Math.min(Y.length - 1, Math.round((v.clientX - q.left) / q.width * (Y.length - 1)))), x = X(k) / 6; i.hidden = e.hidden = false; i.style.left = x + '%'; i.style.top = y(Y[k]) / 2.2 + '%'; e.style.left = x + '%'; e.style.translate = (x < 18 ? 0 : x > 82 ? -100 : -50) + '% 0'; e.textContent = (k ? dt(T[k - 1]) + '  ' : '') + grand(Y[k]); }); c.addEventListener('pointerleave', sort); c.addEventListener('pointercancel', sort); } };
  }
  function dessine(zone, d, D) {
    const val = x => (d.dol ? x.p : x.pc || (x.g || 0) * 1e-6) || 0, grand = d.dol ? usd : v => pc(v), court = d.dol ? usd : v => pc(v, Math.abs(v) < .1 && v ? 2 : 1), S = {}, T = []; for (const j of Object.keys(d.jours).sort()) { S[j] = d.jours[j].reduce((a, x) => a + val(x), 0); for (const x of d.jours[j].slice().sort((a, b) => a.t1 - b.t1)) T.push({ ...x, j }); }
    const r = d.resume || {}, g = T.reduce((a, x) => a + Math.max(0, val(x)), 0), p = -T.reduce((a, x) => a + Math.min(0, val(x)), 0), pf = !T.length ? '' : p ? (g / p).toLocaleString(LOC, { maximumFractionDigits: 2 }) : '∞', choix = PER.filter(k => LARGE[k] <= LARGE[d.choix || d.per]);
    const titre = nomPer(d.per, d.mois), cr = T.length > 1 && d.crb ? courbe(T, val, grand, titre) : null, cal = T.length && d.cal ? calendrier(d, S, court) : '', st = (v, l) => v === '' ? '' : '<div><b>' + v + '</b>' + l + '</div>';
    zone.innerHTML = '<div class="dv-t"><h2>' + (D.moi ? t('Ton trading', 'Your trading') : t('Son trading', 'Their trading')) + '</h2>' + (choix.length > 1 ? '<div class="dv-o" role="group" aria-label="' + t('Période', 'Period') + '">' + choix.map(k => '<button type="button" data-per="' + k + '" aria-pressed="' + (k === d.per) + '">' + nomPer(k, d.per === 'mois' ? d.mois : new Date().toISOString().slice(0, 7)) + '</button>').join('') + '</div>' : '<span class="dv-u">' + titre + '</span>') + '<a class="nu" href="p/?' + esc(D.page) + (EN ? '&lang=en' : '') + '">' + t('Voir son profil complet', 'See the full profile') + '</a></div>' +
      (r.trades ? '<div class="dv-g' + (cal ? '' : ' seul') + '"><div><div class="dv-k"><strong class="' + (r.total >= 0 ? 'g' : 'p') + '">' + grand(r.total) + '</strong>' + st(Math.round(T.length ? T.filter(x => val(x) > 0).length / T.length * 100 : r.winrate) + (EN ? '%' : '\u00a0%'), t('gagnants', 'winners')) + st(pf, 'profit factor') + st(nb(r.trades), r.trades > 1 ? 'trades' : 'trade') + '</div>' + (cr ? cr.html : '') + '</div>' + (cal ? '<div>' + cal + '<p class="dv-v">' + (EN ? r.joursVerts + (r.joursVerts > 1 ? ' green days' : ' green day') + ' out of ' + r.jours : r.joursVerts + (r.joursVerts > 1 ? ' jours verts' : ' jour vert') + ' sur ' + r.jours) + '</p></div>' : '') + '</div>' : '<p class="dv-v">' + t('Aucun trade sur cette période.', 'No trades in this period.') + '</p>');
    if (cr) cr.lie(zone); zone.hidden = false;
  }
  async function trading(zone, D) {
    if (D.moi && !D.page) { zone.innerHTML = '<div class="dv-t"><h2>' + t('Ton trading', 'Your trading') + '</h2></div><p class="dv-v">' + t('Il n\'apparaît pas : ton profil public est éteint. ', 'It isn\'t shown: your public profile is off. ') + '<a href="compte.html#partager">' + t('L\'allumer dans Mon compte', 'Turn it on in My account') + '</a></p>'; zone.hidden = false; return; }
    if (!D.page) return; let n = 0; const va = async per => { const k = ++n, d = await lit(D.page, per); if (k !== n || !zone.isConnected) return; if (d) dessine(zone, d, D); else if (per) B.toast(t('Le serveur ne répond pas. Réessaie.', 'The server isn\'t responding. Try again.')); };
    zone.addEventListener('click', e => { const b = e.target.closest('[data-per]'); if (!b || b.getAttribute('aria-pressed') === 'true') return; $$('[data-per]', zone).forEach(x => x.setAttribute('aria-pressed', x === b)); va(b.dataset.per).then(() => { const x = $('[data-per="' + b.dataset.per + '"]', zone); if (x) x.focus({ preventScroll: true }); }); }); await va('');
  }
  async function complete(D) { habille(D); if (!D) return; const ou = $('.dv-ou > h2'); if (D.moi && ou) ou.textContent = t('Tes outils', 'Your tools'); const z = $('#dv-tr'); if (z) trading(z, D); const n = await rang(D.nom), r = $('#dv-rg'); if (n && r) { r.innerHTML = '<b>' + place(n) + '</b> ' + t('au classement du mois', 'on this month\'s leaderboard'); r.hidden = false; } }
  B.dev = { infos, tete, complete, suivre, connu: v => DEVS.get(v.toLowerCase()) };
})();
