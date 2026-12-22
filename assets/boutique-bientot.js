/* La page « bientôt » de la Boutique : le graphique sans / avec, à tirer, et le calcul de la commission. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var b = $('#cmp'), cv = $('canvas', b), l = $('.cmp-l', b), r = $('input', b), raf = 0, tient = false, K = .3;
  var ORB = { debut: .46, fin: .56, alerte: true, nom: 'Range 9 h 30 – 9 h 45' }, o = { outil: 'range', graine: 44, opts: ORB, marche: 'NQ', sobre: true, grand: true, n: 130, ech: true, haut: .06, bas: .02, part: 1 - K };
  function pose(k) { k = Math.max(.02, Math.min(.98, k)); o.part = 1 - k; l.style.left = k * 100 + '%'; l.classList.toggle('g', k < .08); l.classList.toggle('d', k > .92); r.value = k * 100; window.Apercu.dessine(cv, o); }
  function glisse() {
    cancelAnimationFrame(raf); if (still) return pose(K);
    var t0 = performance.now(); (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / 1100)); pose(.98 + (K - .98) * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(f); })(t0);
  }
  function suit(e) { var q = b.getBoundingClientRect(); pose((e.clientX - q.left) / q.width); }
  b.addEventListener('pointerdown', function (e) { cancelAnimationFrame(raf); tient = true; b.setPointerCapture(e.pointerId); suit(e); r.focus({ preventScroll: true }); });
  b.addEventListener('pointermove', function (e) { if (tient) suit(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { b.addEventListener(n, function () { tient = false; }); });
  r.addEventListener('input', function () { cancelAnimationFrame(raf); pose(r.value / 100); });
  new ResizeObserver(function () { window.Apercu.dessine(cv, o); }).observe(cv);
  var L = [].slice.call(document.querySelectorAll('.v-choix button'));
  L.forEach(function (x) { x.addEventListener('click', function () {
    L.forEach(function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); });
    o.outil = x.dataset.o; o.graine = +x.dataset.g; o.opts = x.dataset.o === 'range' ? ORB : {}; cv.setAttribute('aria-label', 'Le même graphique sans puis avec : ' + x.textContent); glisse();
  }); });
  glisse();
  function eur(v) { return v.toLocaleString('fr-FR') + '\u00a0€'; }
  function calcul() {
    var p = +$('#sim-p').value, a = +$('#sim-a').value, m = p * a, t = m * 6 < 500 ? 10 : m * 6 < 2000 ? 8 : 5, g = $('#sim-g');
    $('#sim-pv').textContent = eur(p); $('#sim-av').textContent = a; g.textContent = eur(Math.round(m * (1 - t / 100))) + ' '; var s = document.createElement('small'); s.textContent = 'par mois'; g.append(s);
    $('#sim-t').textContent = 'pour toi sur ' + eur(m) + ' de ventes, une fois 6 mois passés à ce rythme. Commission : ' + t + ' %, avant les frais de paiement et tes impôts.';
    [].forEach.call(document.querySelectorAll('#sim-taux > div'), function (d) { d.classList.toggle('on', +d.dataset.t === t); });
  }
  $('#sim-p').addEventListener('input', calcul); $('#sim-a').addEventListener('input', calcul); calcul();
})();
