/* Les fenêtres de verre : une lueur douce suit la souris, dans la fenêtre et le long de son bord. Rien ne tourne quand la souris ne bouge pas. */
(function () {
  'use strict';
  var x = 0, y = 0, att = false, L = [];
  function pose() {
    att = false; L = document.querySelectorAll('.verre, .menu-v, .glass, .top-in, .tour-tabs, .cl-tabs, .jr-moi, .jr-tabs');
    for (var i = 0; i < L.length; i++) { var e = L[i], q = e.getBoundingClientRect(), d = x > q.left && x < q.right && y > q.top && y < q.bottom; if (q.bottom < -400 || q.top > innerHeight + 400) continue; e.style.setProperty('--lx', (x - q.left).toFixed(0) + 'px'); e.style.setProperty('--ly', (y - q.top).toFixed(0) + 'px'); e.classList.toggle('lum', d); }
  }
  function bouge(e) { if (e.pointerType && e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (!att) { att = true; requestAnimationFrame(pose); } }
  addEventListener('pointermove', bouge, { passive: true }); addEventListener('scroll', function () { if (x && !att) { att = true; requestAnimationFrame(pose); } }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { x = y = -9999; pose(); });
})();
/* 22/12 : les pages françaises lues en anglais (?lang=en : Boutique, Mon compte, Télécharger) gardaient un menu français. Le menu et le pied passent en anglais, vers les pages /en/. */
(function () {
  var H = document.documentElement; if (/^\/en(\/|$)/.test(location.pathname)) return;
  var M = { 'fonctions.html': ['Features', 'en/features.html'], '#formules': ['Pricing', 'en/pricing.html'], 'formules.html': ['Compare plans', 'en/pricing.html'], 'boutique.html': ['Store', 'boutique.html?lang=en'], 'installation.html': ['Install', 'en/install.html'], 'questions.html': ['FAQ', 'en/faq.html'], 'classement.html': ['Leaderboard'], 'compte.html': ['My account', 'compte.html?lang=en'],
    'telecharger.html': ['Download', 'telecharger.html?lang=en'], 'partenaires.html': ['Partners'], 'conditions.html': ['Terms of sale (French)'], 'mentions.html': ['Legal notice (French)'], 'vendeur.html': ['Submit a tool', 'vendeur.html?lang=en'], 'conditions-vendeur.html': ['Seller terms', 'conditions-vendeur.html?lang=en'], 'logiciel-order-flow.html': ['Choosing your software', 'en/order-flow-software.html'], './': ['Home', 'en/'] };
  function anglais() {
    if (H.lang !== 'en' || H.dataset.menuEn) return; H.dataset.menuEn = '1';
    [].forEach.call(document.querySelectorAll('.top .nav a, .top .menu nav a, .foot nav a'), function (a) { var h = (a.getAttribute('href') || '').replace(/^\.\/#/, '#'), m = M[h]; if (!m) return; a.textContent = m[0]; if (m[1]) a.setAttribute('href', m[1]); });
    var b = document.querySelector('.top-in > .btn'); if (b) { b.textContent = 'Try it for 48 h'; b.setAttribute('href', 'en/pricing.html'); }
    var l = document.querySelector('.top .brand'); if (l) l.setAttribute('href', 'en/');
  }
  function go() { anglais(); new MutationObserver(anglais).observe(H, { attributes: true, attributeFilter: ['lang'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
