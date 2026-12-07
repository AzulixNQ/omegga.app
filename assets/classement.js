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
  function stat(dl, k, v) { var d = el('div'); d.appendChild(el('dt', '', k)); d.appendChild(el('dd', '', v)); dl.appendChild(d); }

  function card(x) {
    var li = el('li', 'pod-c glass glow p' + x.rang), bg = fond(x);
    if (bg) { li.classList.add('a-bn'); li.appendChild(bg); }
    li.appendChild(rank(x.rang));
    var who = el('div', 'pod-who'), nm = el('div', 'pod-nm'), ps = el('b', 'pod-ps', x.pseudo); ps.title = x.pseudo; nm.appendChild(ps);
    var t = fdr(x); if (t) nm.appendChild(t);
    who.appendChild(avatar(x, x.rang === 1 ? 58 : 48)); who.appendChild(nm); li.appendChild(who);
    var p = el('p', 'pod-pc ' + (x.pct >= 0 ? 'up' : 'dn')), n = el('span', '', pct(x.pct));
    n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-n', String(x.pct)); p.appendChild(n); p.appendChild(el('span', 'vh', pct(x.pct) + ' de gain'));
    li.appendChild(p);
    li.appendChild(el('p', 'pod-sub', 'sur un compte de ' + x.taille));
    var dl = el('dl', 'pod-st');
    stat(dl, 'P&L', usd(x.pnl)); stat(dl, 'Gagnants', win(x.win)); stat(dl, 'Trades', String(x.trades));
    li.appendChild(dl);
    return li;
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
        li.appendChild(avatar(x, 30)); li.appendChild(el('b', 'ps', x.pseudo));
        li.appendChild(el('span', 'pc ' + (x.pct >= 0 ? 'up' : 'dn'), pct(x.pct)));
        li.appendChild(el('span', 'tr', x.trades + ' trades'));
        more.appendChild(li);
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
        var tdp = el('td', 'ps'), sp = el('span', 'ps-in'); sp.appendChild(avatar(x, 28)); sp.appendChild(el('span', 'ps-nm', x.pseudo)); tdp.appendChild(sp); r.appendChild(tdp);
        r.appendChild(el('td', 'hide-s', x.taille));
        r.appendChild(el('td', 'pc ' + (x.pct >= 0 ? 'up' : 'dn'), pct(x.pct)));
        r.appendChild(el('td', 'hide-s ' + (x.pnl >= 0 ? 'up' : 'dn'), usd(x.pnl)));
        r.appendChild(el('td', '', win(x.win)));
        r.appendChild(el('td', 'hide-s', String(x.trades)));
        tb.appendChild(r);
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
      return fetch(API + p, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) { cache[p] = { at: Date.now(), d: d }; return d; });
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
