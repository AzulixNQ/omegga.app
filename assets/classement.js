/* Omegga : « Nos meilleurs traders » sur le site (podium de l'accueil, podium et tableau de la page Classement).
   Lu sur le serveur d'Omegga (public, CORS), affiché sans HTML venu du serveur.
   Période montrée d'abord : la semaine s'il y a au moins 3 classés, sinon le mois, sinon depuis le début (07/12). */
(function () {
  'use strict';
  var API = 'https://omegga.azulix.workers.dev/v1/classement?periode=';
  var ORDER = ['semaine', 'mois', 'tout'];
  var WHEN = { semaine: 'cette semaine', mois: 'ce mois-ci', tout: 'pour l’instant' };
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var nf2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), nf0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  var hm = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });
  var dm = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long' });
  var day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' });
  function sign(v) { return v > 0 ? '+' : v < 0 ? '−' : ''; }
  function pct(v) { return sign(v) + nf2.format(Math.abs(v)) + ' %'; }
  function usd(v) { return sign(v) + nf0.format(Math.abs(v)) + ' $'; }
  function win(w) { return w === null || w === undefined ? '—' : Math.round(w * 100) + ' %'; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function rank(r) { var s = el('span', 'pod-rk', String(r)); s.appendChild(el('sup', '', r === 1 ? 'er' : 'e')); return s; }
  function fdr(x) {
    if (x.fondateur === undefined || x.fondateur === null || (x.banniere !== 'fondateur' && x.cadre !== 'fondateur')) return null;
    return el('span', 'pod-tag', x.fondateur === 0 ? 'Créateur d’Omegga' : 'Fondateur n° ' + x.fondateur);
  }
  // 07/12 : l'avatar (la photo du membre, sinon ses initiales) dans son cadre d'Omegga, et sa bannière en fond (images dans assets/deco)
  var CADRES = 'simple cuivre chaine orbite griffes viseur laurier engrenage lierre flammes sakura bigben artdeco diamant etoiles trois couronne supernova laser mille emeraude foudre ailes fondateur'.split(' ');
  function initiales(p) { var w = String(p).trim().split(/[\s._-]+/).filter(Boolean), s = w.length > 1 ? w[0][0] + w[1][0] : String(p).trim().slice(0, 2); return (s || '?').toUpperCase(); }
  function teinte(p) { var h = 2166136261, s = String(p).toLowerCase(); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 200 + (h >>> 0) % 140; }
  function avatar(x, px) {
    var a = el('span', 'av'); a.style.setProperty('--av', px + 'px'); a.setAttribute('aria-hidden', 'true');
    var ok = /^https:\/\/[a-z0-9.-]+\/v1\/photo\/[0-9a-f]{16}\.\d+$/.test(x.photo || '');
    if (ok) { var im = el('img', 'av-ph'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = x.photo; a.appendChild(im); }
    else { var i = el('span', 'av-in'); i.setAttribute('data-i', initiales(x.pseudo)); i.style.setProperty('--h', teinte(x.pseudo)); a.appendChild(i); }
    var c = CADRES.indexOf(x.cadre) >= 0 ? x.cadre : 'simple';
    if (window.OmDeco) a.appendChild(OmDeco.cadre(c, px)); else { var f = el('img', 'av-fr'); f.alt = ''; f.loading = 'lazy'; f.src = 'assets/deco/c-' + c + '.webp'; a.appendChild(f); }
    return a;
  }
  function fond(x) { if (!x.banniere || !/^[a-z0-9-]{2,30}$/.test(x.banniere)) return null; var im = el('img', 'bn-bg'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = 'assets/deco/b-' + x.banniere + '.webp'; im.onerror = function () { im.remove(); }; if (window.OmDeco) OmDeco.animer(im, x.banniere); return im; }
  // 24/12 (Louis) : un membre cliqué ouvre sa fiche : ses trois périodes, ses chiffres de dev s'il a des outils dans la Boutique, et son profil public s'il l'a ouvert
  var SRV = 'https://omegga.azulix.workers.dev/v1/', VUS = {}, dlg = null, qui = '', CAT = null, QUAND = { semaine: 'Cette semaine', mois: 'Ce mois-ci', tout: 'Depuis le début' };
  function lire(p) { return fetch(API + p, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { VUS[p] = { at: Date.now(), d: d }; return d; }); }
  function serveur(c) { return fetch(SRV + c).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function meme(a, b) { return String(a || '').replace(/^@/, '').toLowerCase() === String(b || '').replace(/^@/, '').toLowerCase(); }
  function lienDe(p) { return String(p).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function fiche(x) {
    if (!window.HTMLDialogElement) return;
    if (!dlg) { dlg = el('dialog', 'pf'); document.body.appendChild(dlg); dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); dlg.addEventListener('close', function () { qui = ''; }); }
    qui = x.pseudo; dlg.textContent = ''; dlg.setAttribute('aria-labelledby', 'pf-t');
    var bg = fond(x), box = el('div', 'pf-in'); if (bg) { var f = el('div', 'pf-f'); f.appendChild(bg); dlg.appendChild(f); }
    var fer = el('button', 'pf-x', '×'); fer.type = 'button'; fer.setAttribute('aria-label', 'Fermer'); fer.addEventListener('click', function () { dlg.close(); });
    var tete = el('div', 'pf-h'), nm = el('div', 'pf-nm'), h = el('h2', '', x.pseudo), tg = fdr(x); h.id = 'pf-t'; tete.tabIndex = -1; tete.setAttribute('autofocus', ''); nm.appendChild(h); if (tg) nm.appendChild(tg); nm.appendChild(el('p', '', 'Sur un compte de ' + x.taille)); tete.appendChild(avatar(x, 84)); tete.appendChild(nm);
    var t = el('table', 'pf-tb'), hr = el('tr'), th = el('thead'), tb = el('tbody'), lg = {};
    [['Période', 'vh'], ['Place', ''], ['Gain', ''], ['P&L', 'hide-s'], ['Gagnants', ''], ['Trades', 'hide-s']].forEach(function (k) { var c = el('th', k[1] === 'vh' ? '' : k[1]); c.scope = 'col'; if (k[1] === 'vh') c.appendChild(el('span', 'vh', k[0])); else c.textContent = k[0]; hr.appendChild(c); });
    th.appendChild(hr); t.appendChild(th); ORDER.forEach(function (p) { var r = lg[p] = el('tr'), c = el('th', '', QUAND[p]); c.scope = 'row'; r.appendChild(c); tb.appendChild(r); }); t.appendChild(tb);
    var dev = el('div', 'pf-dev'), act = el('div', 'pf-a'), mot = el('p', 'pf-n'); dev.hidden = act.hidden = true;
    [tete, t, dev, act, mot].forEach(function (e) { box.appendChild(e); }); dlg.appendChild(box); dlg.appendChild(fer);
    function ligne(p, d) {
      var r = lg[p], y = d && (d.liste || []).filter(function (z) { return z.pseudo === x.pseudo; })[0]; while (r.children.length > 1) r.lastChild.remove();
      if (!y) { var v = el('td', 'pf-v', d === undefined ? '…' : d ? 'Pas classé, il faut 3 trades' : 'Pas de réponse'); v.colSpan = 5; r.appendChild(v); return; }
      r.appendChild(el('td', '', y.rang + (y.rang === 1 ? 'er' : 'e'))); r.appendChild(el('td', 'pc ' + (y.pct >= 0 ? 'up' : 'dn'), pct(y.pct))); r.appendChild(el('td', 'hide-s', usd(y.pnl))); r.appendChild(el('td', '', win(y.win))); r.appendChild(el('td', 'hide-s', String(y.trades)));
    }
    ORDER.forEach(function (p) { var c = VUS[p]; if (c && Date.now() - c.at < 180000) { ligne(p, c.d); return; } ligne(p); lire(p).then(function (d) { if (qui === x.pseudo) ligne(p, d); }).catch(function () { if (qui === x.pseudo) ligne(p, null); }); });
    if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
    function bouton(txt, href, cls) { var a = el('a', 'btn ' + cls, txt); a.href = href; act.appendChild(a); act.hidden = false; }
    (CAT || (CAT = serveur('boutique/catalogue'))).then(function (c) {
      var L = ((c && c.ouvert && c.produits) || []).filter(function (p) { return meme(p.vendeur, x.pseudo); }), s = function (k) { return L.reduce(function (a, p) { return a + (p[k] || 0); }, 0); };
      if (!c) CAT = null; var l = lienDe(x.pseudo);
      return Promise.all([L.length ? serveur('boutique/dev?v=' + encodeURIComponent(x.pseudo)) : null, L.length || l.length < 3 ? null : serveur('p/' + l)]).then(function (R) {
        if (qui !== x.pseudo) return; var D = R[0] && R[0].dev, pub = D ? D.page : R[1] && R[1].ok && meme(R[1].pseudo, x.pseudo) ? l : '';
        if (L.length) {
          var dl = el('dl'); dev.appendChild(el('h3', '', 'Dans la Boutique'));
          [[L.length, 'outil', 'outils'], [s('installs'), 'téléchargement', 'téléchargements'], [s('likes'), 'like', 'likes'], [s('favs'), 'favori', 'favoris']].concat(D ? [[D.abonnes, 'abonné', 'abonnés']] : []).forEach(function (k) { var d = el('div'); d.appendChild(el('dt', '', k[0] > 1 ? k[2] : k[1])); d.appendChild(el('dd', '', nf0.format(k[0]))); dl.appendChild(d); });
          dev.appendChild(dl); dev.hidden = false; bouton('Voir ses outils', 'boutique.html#v-' + encodeURIComponent(L[0].vendeur.replace(/^@/, '')), 'btn-buy');
        }
        if (pub) bouton('Voir son profil complet', 'p/?' + pub, L.length ? 'btn-ghost' : 'btn-buy'); else mot.textContent = 'Son profil public est fermé : seuls ses résultats au classement s’affichent.';
      });
    });
  }
  function nomme(x, cls) { var b = el('button', cls + ' pf-o', x.pseudo); b.type = 'button'; b.title = 'Voir le profil de ' + x.pseudo; b.setAttribute('aria-haspopup', 'dialog'); return b; }
  function ouvre(e, x) { e.classList.add('pf-c'); e.addEventListener('click', function () { if (!String(window.getSelection ? getSelection() : '')) fiche(x); }); return e; }
  function stat(dl, k, v) { var d = el('div'); d.appendChild(el('dt', '', k)); d.appendChild(el('dd', '', v)); dl.appendChild(d); }

  function card(x) {
    var li = el('li', 'pod-c glass glow p' + x.rang), bg = fond(x);
    if (bg) { li.classList.add('a-bn'); li.appendChild(bg); }
    li.appendChild(rank(x.rang));
    var who = el('div', 'pod-who'), nm = el('div', 'pod-nm'); nm.appendChild(nomme(x, 'pod-ps'));
    var t = fdr(x); if (t) nm.appendChild(t);
    who.appendChild(avatar(x, x.rang === 1 ? 58 : 48)); who.appendChild(nm); li.appendChild(who);
    var p = el('p', 'pod-pc ' + (x.pct >= 0 ? 'up' : 'dn')), n = el('span', '', pct(x.pct));
    n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-n', String(x.pct)); p.appendChild(n); p.appendChild(el('span', 'vh', pct(x.pct) + ' de gain'));
    li.appendChild(p);
    li.appendChild(el('p', 'pod-sub', 'sur un compte de ' + x.taille));
    var dl = el('dl', 'pod-st');
    stat(dl, 'P&L', usd(x.pnl)); stat(dl, 'Gagnants', win(x.win)); stat(dl, 'Trades', String(x.trades));
    li.appendChild(dl);
    return ouvre(li, x);
  }
  function free(r, p, n) {
    var li = el('li', 'pod-c free p' + r);
    li.appendChild(rank(r));
    li.appendChild(el('b', 'pod-ps', 'Place libre'));
    li.appendChild(el('p', 'pod-sub', 'Personne ' + (n ? 'd’autre ' : '') + 'n’est classé ' + WHEN[p] + '. Il faut au moins 3 trades sur la période.'));
    return li;
  }
  function wait(r) { var li = el('li', 'pod-c glass wait p' + r); li.appendChild(rank(r)); li.appendChild(el('b', 'pod-ps', '…')); return li; }

  function count(box, delay, dur) {
    if (still) return;
    box.querySelectorAll('[data-n]').forEach(function (n) {
      var v = Number(n.getAttribute('data-n')), li = n.closest('.pod-c'), d = li.classList.contains('p1') ? .3 : li.classList.contains('p2') ? .14 : 0;
      var t0 = performance.now() + (delay + d) * 1000;
      n.textContent = pct(0);
      (function f(now) {
        var u = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - u, 3);
        n.textContent = pct(u >= 1 ? v : Math.round(v * e * 100) / 100);
        if (u < 1) requestAnimationFrame(f);
      })(performance.now());
    });
  }

  function setup(root) {
    var pod = root.querySelector('.pod'), more = root.querySelector('.pod-more'), box = root.querySelector('.cl-box'), live = root.querySelector('[data-live]');
    var tabs = root.querySelectorAll('.cl-tabs button'), cache = {}, cur = null, ready = false, inView = true, played = false;
    var nMore = Number(root.getAttribute('data-more') || 0);

    if (pod) {
      [1, 2, 3].forEach(function (r) { pod.appendChild(wait(r)); });
      if (!still && 'IntersectionObserver' in window) {
        inView = false; pod.classList.add('anim');
        var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { inView = true; io.disconnect(); if (ready) play(); } }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
        io.observe(pod);
      }
    }
    function play() { if (played || !pod) return; played = true; pod.classList.add('go'); count(pod, .2, 1400); }

    function msg(t) {
      if (box) { box.textContent = ''; box.appendChild(el('p', 'cl-msg', t)); }
      if (pod && !box) { pod.classList.remove('anim'); pod.textContent = ''; pod.appendChild(el('li', 'pod-msg', t)); }
    }
    function renderPod(L, p) {
      pod.textContent = '';
      for (var r = 1; r <= 3; r++) pod.appendChild(L[r - 1] ? card(L[r - 1]) : free(r, p, L.length));
    }
    function renderMore(L) {
      more.textContent = '';
      L.slice(3, 3 + nMore).forEach(function (x) {
        var li = el('li', 'pod-row');
        li.appendChild(el('span', 'rk', String(x.rang)));
        li.appendChild(avatar(x, 30)); li.appendChild(nomme(x, 'ps'));
        li.appendChild(el('span', 'pc ' + (x.pct >= 0 ? 'up' : 'dn'), pct(x.pct)));
        li.appendChild(el('span', 'tr', x.trades + ' trades'));
        more.appendChild(ouvre(li, x));
      });
    }
    function renderTable(d) {
      var L = (d && d.liste) || [];
      if (!L.length) { msg('Personne n’est encore classé ' + WHEN[cur] + '. Il faut au moins ' + ((d && d.minTrades) || 3) + ' trades sur la période.'); return; }
      var t = el('table', 'cl-tbl'), th = el('thead'), hr = el('tr');
      [['#', ''], ['Membre', ''], ['Compte', 'hide-s'], ['Gain', ''], ['P&L', 'hide-s'], ['Winrate', ''], ['Trades', 'hide-s']].forEach(function (h) { var c = el('th', h[1], h[0]); c.scope = 'col'; hr.appendChild(c); });
      th.appendChild(hr); t.appendChild(th);
      var tb = el('tbody');
      L.slice(0, 200).forEach(function (x) {
        var r = el('tr', x.rang <= 3 ? 't' + x.rang : '');
        r.appendChild(el('td', 'rk', String(x.rang)));
        var tdp = el('td', 'ps'), sp = el('span', 'ps-in'); sp.appendChild(avatar(x, 28)); sp.appendChild(nomme(x, 'ps-nm')); tdp.appendChild(sp); r.appendChild(tdp);
        r.appendChild(el('td', 'hide-s', x.taille));
        r.appendChild(el('td', 'pc ' + (x.pct >= 0 ? 'up' : 'dn'), pct(x.pct)));
        r.appendChild(el('td', 'hide-s ' + (x.pnl >= 0 ? 'up' : 'dn'), usd(x.pnl)));
        r.appendChild(el('td', '', win(x.win)));
        r.appendChild(el('td', 'hide-s', String(x.trades)));
        tb.appendChild(ouvre(r, x));
      });
      t.appendChild(tb); box.textContent = ''; box.appendChild(t);
    }
    function stamp(L) {
      var m = 0; L.forEach(function (x) { if (x.maj > m) m = x.maj; });
      if (!m) { live.hidden = true; return; }
      var d = new Date(m), today = day.format(new Date()) === day.format(d);
      live.lastChild.textContent = 'Mis à jour ' + (today ? 'à ' + hm.format(d).replace(':', ' h ') : 'le ' + dm.format(d));
      live.hidden = false;
    }
    function show(p, anim) {
      cur = p;
      tabs.forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-p') === p ? 'true' : 'false'); });
      var d = cache[p].d, L = (d && d.liste) || [];
      if (pod) renderPod(L, p);
      if (more) renderMore(L);
      if (box) renderTable(d);
      if (live) stamp(L);
      if (!ready) { ready = true; if (inView) play(); }
      else if (anim && pod && played) count(pod, 0, 700);
    }
    function get(p) {
      return lire(p).then(function (d) { cache[p] = { at: Date.now(), d: d }; return d; });
    }
    function pick() {
      var i = 0, best = null;
      function next() {
        var p = ORDER[i++];
        return get(p).then(function (d) {
          var n = ((d && d.liste) || []).length;
          if (!best || n > best.n) best = { p: p, n: n };
          if (n >= 3) return p;
          return i < ORDER.length ? next() : best.p;
        });
      }
      return next();
    }
    function fail() { msg('Le classement est indisponible pour l’instant. Réessaie dans quelques minutes.'); }
    function load(p) {
      var c = cache[p];
      if (c && Date.now() - c.at < 60000) { show(p, true); return; }
      cur = p; tabs.forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-p') === p ? 'true' : 'false'); });
      get(p).then(function () { if (cur === p) show(p, true); }).catch(function () { if (cur === p) fail(); });
    }

    tabs.forEach(function (b) {
      b.addEventListener('click', function () { if (ready) load(b.getAttribute('data-p')); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var a = Array.prototype.slice.call(tabs), i = a.indexOf(b) + (e.key === 'ArrowRight' ? 1 : -1);
        var n = a[(i + a.length) % a.length]; n.focus(); n.click();
      });
    });
    pick().then(function (p) { show(p, false); }).catch(fail);
    setInterval(function () { if (!document.hidden && ready && cur) get(cur).then(function () { show(cur, false); }).catch(function () {}); }, 120000);
  }
  document.querySelectorAll('[data-cl]').forEach(setup);
})();
