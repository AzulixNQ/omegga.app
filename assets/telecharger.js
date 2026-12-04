/* Omegga : télécharger le kit avec sa clé (03/12). La clé part au serveur de licence ; il renvoie le kit de la formule, avec la clé
   glissée dedans (app\cle.txt) : au premier lancement, Omegga s'active tout seul. */
(function () {
  'use strict';
  var f = document.querySelector('[data-dl]'); if (!f) return;
  // 04/12 (1er client Whop : « le bouton télécharger fonctionne pas ») : le bouton Download de l'app Software de Whop ouvre la page
  // dans un cadre. Un téléchargement depuis un cadre peut y être bloqué : on propose d'ouvrir la page dans un vrai onglet.
  var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed) {
    var bx = document.createElement('div');
    bx.style.cssText = 'margin:0 0 18px;padding:16px 18px;border-radius:12px;background:#1d2340;border:1px solid #6c7cff;color:#eef1ff;font-size:16px;line-height:1.5';
    bx.innerHTML = '<b>Tu es dans Whop.</b> Pour que le téléchargement marche, ouvre cette page dans ton navigateur : '
      + '<a href="https://omegga.app/telecharger.html" target="_blank" rel="noopener" style="color:#9fb0ff;font-weight:700">ouvrir la page de téléchargement</a>, '
      + 'puis colle ta clé (elle est juste au-dessus, dans « Your license keys »).';
    f.parentNode.insertBefore(bx, f);
  }
  var inp = f.querySelector('input'), btn = f.querySelector('button'), msg = f.querySelector('.dl-msg'), next = document.querySelector('[data-next]');
  var T = {
    cle_inconnue: "Cette clé n'existe pas. Recopie-la depuis Whop, sans espace avant ou après.",
    abonnement_inactif: "Cet abonnement n'est plus actif. Reprends une formule sur Whop pour retrouver Omegga.",
    autre_produit: "Cette clé correspond à un autre produit, pas à Omegga.",
    aucun_kit: "Aucune version n'est disponible pour le moment. Réessaie dans quelques minutes.",
    trop_de_demandes: "Trop d'essais d'affilée : réessaie dans une heure.",
    whop_indisponible: "Whop ne répond pas : réessaie dans quelques minutes."
  };
  var say = function (t, ok) { msg.textContent = t; msg.className = 'dl-msg' + (ok ? ' ok' : t ? ' ko' : ''); };
  // une clé envoyée dans un lien (…/telecharger.html#cle=…) : remplie, jamais envoyée sans clic
  try { var h = /[#&]cle=([A-Za-z0-9_-]{6,120})/.exec(location.hash); if (h) { inp.value = h[1]; history.replaceState(null, '', location.pathname); } } catch (e) { }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var cle = (inp.value || '').trim().replace(/\s+/g, '');
    if (!cle) { say('Colle ta clé de licence.'); inp.focus(); return; }
    btn.disabled = true; say('Vérification de ta clé…');
    fetch(f.getAttribute('data-dl'), { method: 'POST', body: JSON.stringify({ cle: cle }) }).then(function (r) {
      var ct = r.headers.get('content-type') || '';
      if (r.ok && ct.indexOf('zip') >= 0) return r.blob().then(function (b) {
        var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'Omegga-kit.zip'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
        var v = decodeURIComponent(r.headers.get('X-Omegga-Version') || '');
        say('Téléchargement lancé' + (v ? ' : Omegga ' + v : '') + '. Ta clé est dans le kit.', true);
        if (next) { next.hidden = false; next.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
      return r.json().catch(function () { return {}; }).then(function (j) { say(T[j.raison] || 'Le téléchargement a échoué. Réessaie dans un instant.'); });
    }).catch(function () { say("Le serveur de licence ne répond pas. Vérifie ta connexion, puis réessaie."); })
      .then(function () { btn.disabled = false; });
  });
})();
