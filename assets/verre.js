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
