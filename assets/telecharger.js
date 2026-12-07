/* Omegga : télécharger le kit avec sa clé (03/12). La clé part au serveur de licence ; il renvoie le kit de la formule, avec la clé
   glissée dedans (app\cle.txt) : au premier lancement, Omegga s'active tout seul. */
(function () {
  'use strict';
  var f = document.querySelector('[data-dl]'); if (!f) return;
  // 07/12 : la page en anglais avec ?lang=en (lien du mail de bienvenue en anglais). Ce script passe avant fx.js : le titre est traduit avant d'être découpé.
  var EN = /[?&]lang=en(&|$)/.test(location.search);
  if (EN) {
    document.documentElement.lang = 'en'; document.title = 'Download Omegga · with your key';
    var $ = function (s) { return document.querySelector(s); }, txt = function (s, v) { var e = $(s); if (e) e.textContent = v; };
    var h1 = $('.dl h1'); if (h1) h1.innerHTML = 'One key.<br>One click.';
    txt('.dl .punch', 'The rest happens by itself.');
    txt('.dl .lede', 'Paste your licence key: the download starts right away, and Omegga activates itself the first time you open it, without pasting it again.');
    txt('label[for="dl-cle"]', 'Your licence key'); var i0 = $('#dl-cle'); if (i0) i0.placeholder = 'Paste your key here'; txt('.dl-row .btn', 'Download Omegga');
    txt('.dl-where', 'Your key is on Whop, in your Omegga page, right after your purchase or trial. A key given by hand starts with OMEGGA-.');
    txt('.dl-next h2', 'Then, in three steps');
    var ST = [['Install it', 'Extract the zip (right-click, “Extract all”), then double-click “Installer Omegga”. If Windows warns you: “More info”, then “Run anyway”.'],
      ['Connect Quantower', 'Connect your Rithmic account, tick “Enable \'Market by Order\' (MBO) mode” in “Connection settings”, then add the “Omegga Bridge” indicator on an NQ or MNQ chart and save your workspace.'],
      ['Open Omegga', 'Double-click the Omegga icon. Your key is already in the kit: it activates by itself.']];
    document.querySelectorAll('.dl-next .steps li').forEach(function (li, n) { if (!ST[n]) return; li.querySelector('b').textContent = ST[n][0]; li.querySelector('span').textContent = ST[n][1]; });
    var hp = $('.dl-help'); if (hp) { var dsc = hp.querySelector('a[href*="discord"]'); hp.textContent = ''; var add = function (x) { hp.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }, lk = function (href, t) { var a = document.createElement('a'); a.href = href; a.textContent = t; return a; };
      add('Everything is shown in the '); add(lk('installation.html', 'installation video')); add('. On a Mac, open the mac folder of the zip and follow the '); add(lk('installation-mac.html', 'Mac installation')); add('. Stuck? Open a ticket on our '); if (dsc) { dsc.textContent = 'Discord'; add(dsc); } else add('Discord'); add(' in #🥇｜ticket.'); }
    txt('.dl-none h2', 'No key yet?'); txt('.dl-none p', 'Try Omegga free for 48 hours on the monthly plans. Your key arrives right away.'); txt('.dl-none .btn', 'Try 48 h');
    txt('.dl-note', 'Your key only goes to Omegga’s licence server, to check your subscription and prepare your kit. The kit contains it to activate Omegga on your computer: do not share it.');
  }
  // 04/12 (1er client Whop : « le bouton télécharger fonctionne pas ») : le bouton Download de l'app Software de Whop ouvre la page
  // dans un cadre. Un téléchargement depuis un cadre peut y être bloqué : on propose d'ouvrir la page dans un vrai onglet.
  var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed) {
    var bx = document.createElement('div');
    bx.style.cssText = 'margin:0 0 18px;padding:16px 18px;border-radius:12px;background:#1d2340;border:1px solid #6c7cff;color:#eef1ff;font-size:16px;line-height:1.5';
    bx.innerHTML = EN ? '<b>You are inside Whop.</b> For the download to work, open this page in your browser: '
      + '<a href="https://omegga.app/telecharger.html?lang=en" target="_blank" rel="noopener" style="color:#9fb0ff;font-weight:700">open the download page</a>, '
      + 'then paste your key (it is just above, in “Your license keys”).'
      : '<b>Tu es dans Whop.</b> Pour que le téléchargement marche, ouvre cette page dans ton navigateur : '
      + '<a href="https://omegga.app/telecharger.html" target="_blank" rel="noopener" style="color:#9fb0ff;font-weight:700">ouvrir la page de téléchargement</a>, '
      + 'puis colle ta clé (elle est juste au-dessus, dans « Your license keys »).';
    f.parentNode.insertBefore(bx, f);
  }
  var inp = f.querySelector('input'), btn = f.querySelector('button'), msg = f.querySelector('.dl-msg'), next = document.querySelector('[data-next]');
  var T = EN ? {
    cle_inconnue: "This key does not exist. Copy it again from Whop, without spaces before or after.",
    abonnement_inactif: "This subscription is no longer active. Pick a plan again on Whop to get Omegga back.",
    autre_produit: "This key belongs to another product, not Omegga.",
    aucun_kit: "No version is available right now. Try again in a few minutes.",
    trop_de_demandes: "Too many attempts in a row: try again in an hour.",
    whop_indisponible: "Whop is not responding: try again in a few minutes."
  } : {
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
    if (!cle) { say(EN ? 'Paste your licence key.' : 'Colle ta clé de licence.'); inp.focus(); return; }
    btn.disabled = true; say(EN ? 'Checking your key…' : 'Vérification de ta clé…');
    fetch(f.getAttribute('data-dl'), { method: 'POST', body: JSON.stringify({ cle: cle }) }).then(function (r) {
      var ct = r.headers.get('content-type') || '';
      if (r.ok && ct.indexOf('zip') >= 0) return r.blob().then(function (b) {
        var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'Omegga-kit.zip'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
        var v = decodeURIComponent(r.headers.get('X-Omegga-Version') || '');
        say(EN ? 'Download started' + (v ? ': Omegga ' + v : '') + '. Your key is in the kit.' : 'Téléchargement lancé' + (v ? ' : Omegga ' + v : '') + '. Ta clé est dans le kit.', true);
        if (next) { next.hidden = false; next.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
      return r.json().catch(function () { return {}; }).then(function (j) { say(T[j.raison] || (EN ? 'The download failed. Try again in a moment.' : 'Le téléchargement a échoué. Réessaie dans un instant.')); });
    }).catch(function () { say(EN ? 'The licence server is not responding. Check your connection, then try again.' : "Le serveur de licence ne répond pas. Vérifie ta connexion, puis réessaie."); })
      .then(function () { btn.disabled = false; });
  });
})();
