/* 22/12 : pages de fonctions. Le terme touché (ou survolé) éclaire sa partie de la bougie ; un deuxième appui rend tout. */
(function () {
  'use strict';
  var f = document.querySelector('[data-fpb], [data-fig]'), z = document.querySelector('[data-termes]'); if (!f || !z) return;
  var bs = [].slice.call(z.querySelectorAll('button[data-t]')), choix = null, survol = window.matchMedia('(hover: hover)').matches, large = window.matchMedia('(min-width: 1001px)');
  var zs = [].slice.call(f.querySelectorAll('[data-z]'));
  function montre(k) { zs.forEach(function (e) { e.classList.toggle('lit', !!k && e.getAttribute('data-z').split(' ').indexOf(k) >= 0); }); if (k) f.setAttribute('data-on', k); else f.removeAttribute('data-on'); }
  function choisir(k) { choix = k; bs.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t') === k ? 'true' : 'false'); }); montre(k); }
  bs.forEach(function (b) {
    var k = b.getAttribute('data-t'), li = b.parentNode;
    b.addEventListener('click', function () { choisir(choix === k ? null : k); });
    if (survol) { li.addEventListener('mouseenter', function () { if (large.matches) montre(k); }); li.addEventListener('mouseleave', function () { montre(choix); }); }
  });
})();
