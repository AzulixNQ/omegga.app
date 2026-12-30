/* Omegga : le journal de trading dans « Mon compte » et la page publique d'un membre (10/12, maquette validée par Louis).
   Dashboard (mois, filtre par compte, réel / démo, 4 chiffres, calendrier en pastilles, courbe et stats avec infos au survol),
   détail d'un jour (trades, graphique avec les bougies envoyées par Omegga, max en gain / contre, R, journal du jour et du trade),
   liste du journal, partage (lien + carte image), réglages (comptes, objectifs, récap du dimanche). Stats détaillées : formule Pro.
   Les données viennent du serveur d'Omegga (/v1/compte/journal*, /v1/p/<lien>) ; rien de ce qu'il renvoie n'est inséré comme HTML. */
(function () {
  'use strict';
  var OJ = window.OmeggaJournal = {};
  var TX = {
    fr: {
      nav: { dashboard: 'Dashboard', journal: 'Journal', playbook: 'Playbook', cles: 'Clés', profil: 'Profil' },
      mois: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
      jours: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'], jc: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
      sem: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'], semaine: 'Semaine', tous: 'Tous les comptes', reel: 'Réel', demo: 'Démo', partager: 'Partager',
      moisPrec: 'Mois précédent', moisSuiv: 'Mois suivant', pnlMois: 'P&L du mois', winrate: 'Winrate', pf: 'Profit factor', parTrade: 'Par trade en moyenne',
      sur: function (a, b) { return a + ' sur ' + b; }, trade: function (n) { return n + (n > 1 ? ' trades' : ' trade'); }, ferme: 'Fermé', duCompte: 'du compte',
      onglets: [['courbe', 'Courbe'], ['sessions', 'Sessions'], ['jours', 'Jours'], ['sens', 'Long / short'], ['setups', 'Setups'], ['qualite', 'Qualité']],
      meilleur: 'Meilleur jour', creux: 'Creux max', verts: 'Jours verts', cumul: 'Cumul', jour: 'Jour', gagnant: function (n) { return n + (n > 1 ? ' gagnants' : ' gagnant'); },
      perdant: function (n) { return n + (n > 1 ? ' perdants' : ' perdant'); }, parTradeCourt: 'par trade',
      asie: 'Asie', londres: 'Londres', ny: 'New York', long: 'Long', short: 'Short', gainMoy: 'Gain moyen', perteMoy: 'Perte moyenne', dureeG: 'Durée des gagnants', dureeP: 'Durée des perdants',
      mfeMoy: 'Max en gain moyen', maeMoy: 'Max contre moyen', rMoy: 'R moyen', planOk: 'Plan respecté', sansSetup: 'Sans setup', surTrades: function (n) { return 'Sur ' + n + ' trades'; },
      vide: 'Pas encore de trade ce mois-ci.', videTxt: 'Ton journal arrive tout seul depuis Omegga : laisse Omegga ouvert, il envoie tes trades et leurs bougies en quelques minutes (Paramètres → Licence → Mon journal sur omegga.app).',
      pro: 'Les stats détaillées sont dans Pro', proTxt: 'Courbe, sessions, jours, long / short, setups, qualité des trades, max en gain / contre, R, objectifs et graphique de chaque trade.',
      passerPro: 'Passer à Pro · 39,99 € / mois', basic: 'Tu es en Basic · 19,99 € / mois', chargement: 'Chargement…', erreur: 'Le journal ne se charge pas pour l’instant. Réessaie dans un moment.',
      cme: 'Jour de bourse CME · de 0 h à 23 h, heure de Paris', comptes: function (n) { return n > 1 ? n + ' comptes, copiés' : ''; }, xComptes: function (n) { return '×' + n + ' comptes'; },
      entree: 'Entrée', sortie: 'Sortie', resultat: 'Résultat', duree: 'Durée', mfe: 'Max en gain', mae: 'Max contre', r: 'R', stop: 'Stop', pts: 'pts', bougies: function (m) { return 'bougies ' + m; },
      pasDeBougies: 'Pas de bougies pour ce trade : Omegga les envoie quand il a les données autour du trade (trades récents).', graphPro: 'Le graphique de chaque trade est dans Pro.',
      jrTitre: 'Journal', sync: 'Synchronisé avec Omegga', discipline: 'Discipline', disciplineAide: ['Clique pour noter ta discipline du jour', 'Je n’ai pas suivi mon plan', 'Plusieurs écarts', 'Correct, quelques écarts', 'Plan suivi, un petit écart', 'Plan suivi à la lettre'],
      humeur: 'Comment tu te sentais', noteJour: 'Note du jour', noteJourPh: 'Ce que tu retiens de la journée, ce que tu referais, ce que tu changes demain…',
      ceTrade: function (h) { return 'Le trade de ' + h; }, setup: 'Setup', emotion: 'Émotion', plan: 'Plan respecté', noteTrade: 'Note du trade', noteTradePh: 'Pourquoi ce trade, ce que tu as vu au footprint, ce que tu referais…',
      stopAide: 'Ton stop de départ, pour calculer le R', enregistre: 'Enregistré', objectifs: 'Objectifs du jour', tenu: 'tenu', depasse: 'dépassé', maxTrades: function (n) { return n + ' trades maximum'; },
      perteMax: function (v) { return 'Perte du jour au plus ' + v; }, changerObj: 'Changer mes objectifs', retour: 'Décembre', listeVide: 'Aucun jour tradé ce mois-ci.',
      // partage
      partTitre: 'Partager', partIntro: 'Un lien vers ta page, ou une image à poster. Tu choisis ce que les autres voient.', tonLien: 'Ton lien', copier: 'Copier', copie: 'Copié',
      periode: 'Période', ceMois: 'Ce mois', cetteSemaine: 'Cette semaine', depuisDebut: 'Depuis le début', voient: 'Ce que les autres voient', lienActif: 'Lien ouvert',
      lienActifAide: 'Coupé, le lien ne montre plus rien', tg: [['dol', 'Montants en dollars', 'Coupé, tout s’affiche en % du compte'], ['cal', 'Calendrier', 'Le résultat de chaque jour'], ['crb', 'Courbe', 'Le cumul jour après jour'], ['st', 'Stats détaillées', 'Sessions, jours, long / short'], ['nt', 'Notes du jour', 'Coupé, tes notes restent privées'], ['nc', 'Noms des comptes', 'Coupé, on voit « Compte 1, Compte 2 »']],
      dolOn: 'Les montants en dollars sont visibles sur ce lien.', dolOff: 'Montants masqués : on voit seulement des % du compte.', telecharger: 'Télécharger l’image', copierImg: 'Copier l’image',
      imgNote: 'L’image suit les réglages de gauche, comme la page du lien.', journalTenu: 'Journal tenu avec Omegga · omegga.app', masques: 'du compte, montants masqués', soit: function (v) { return 'soit ' + v + ' du compte'; },
      semaineDu: function (d) { return 'Semaine du ' + d; }, depuisLe: function (d) { return 'Depuis le ' + d; }, ouvrirPage: 'Voir ma page', imgCopiee: 'Image copiée', voirLien: 'Lien',
      // réglages
      regTitre: 'Mon journal', recap: 'Récap du dimanche par mail', recapAide: 'Le dimanche soir, ta semaine : résultat, meilleur et pire trade, discipline.', mesComptes: 'Mes comptes',
      mesComptesAide: 'Renomme tes comptes et donne leur statut : ils apparaissent ainsi dans le filtre et sur le dashboard.', statut: { '': 'Statut', eval: 'Évaluation', funded: 'Funded', perdu: 'Perdu', perso: 'Perso', autre: 'Autre' },
      objTitre: 'Mes objectifs', objAide: 'Vérifiés chaque jour sur le détail du jour.', objTrades: 'Trades par jour au plus', objPerte: 'Perte du jour au plus ($)', enregistrer: 'Enregistrer', aucunCompte: 'Tes comptes apparaissent ici dès qu’Omegga a envoyé tes trades.',
      demoNom: 'Compte démo d’Omegga', aujourdhui: 'aujourd’hui',
      // 20/12 : erreurs, revue du jour, semaine, ce qui coûte, playbook
      erreurs: 'Erreurs', revue: 'Revue du jour', revBien: 'Ce qui a bien marché', revBienPh: 'Un trade propre, une règle tenue, une bonne lecture…', revMal: 'Ce qui a coûté', revMalPh: 'Une entrée trop tôt, un stop déplacé, un trade de trop…',
      revDemain: 'Demain', revDemainPh: 'Une seule règle à tenir demain.', errJour: function (s) { return 'Erreurs taguées ce jour : ' + s; },
      semTitre: function (d) { return 'La semaine du ' + d; }, semPh: 'Le bilan de la semaine : ce que tu gardes, ce que tu arrêtes.', semVide: 'Aucun trade cette semaine-là.', semBilan: 'Bilan de la semaine', esperance: 'Espérance', pireJour: 'Pire jour',
      errFreq: function (e, n) { return 'Erreur la plus fréquente : ' + e + ' (' + n + ')'; },
      coutTitre: 'Ce qui te coûte le plus', coutVide: 'Rien ne ressort pour l’instant. Tague tes erreurs et tes émotions sur chaque trade : c’est ici que tu verras ce qu’elles te coûtent.',
      coutErr: function (v) { return 'Erreur « ' + v + ' »'; }, coutEmo: function (v) { return 'Quand tu notes « ' + v + ' »'; }, coutSetup: function (v) { return 'Le setup « ' + v + ' »'; }, coutHeure: function (v) { return 'Les trades de ' + v + ' h'; },
      coutPlan: 'Plan non respecté', surN: function (n) { return 'sur ' + n + ' trades'; },
      pbIntro: 'Tes setups, leurs règles, et les erreurs que tu tagues. C’est le même playbook que dans Omegga.', pbSetups: 'Mes setups', pbSetupsAide: 'Un setup = une situation que tu trades, avec ses règles. Ses chiffres viennent des trades que tu lui as attribués.',
      pbRegles: 'Ses règles, une par ligne : le contexte, le déclencheur, où est le stop, quand tu ne le prends pas.', pbReglesDe: function (n) { return 'Règles de ' + n; }, pbNouveau: 'Nouveau setup', ajouter: 'Ajouter',
      pbRetirer: 'Retirer ce setup', pbConfirmer: function (n) { return 'Confirmer : retirer « ' + n + ' »'; }, pbRetirerAide: 'Le setup sort de la liste. Les trades qui le portent gardent leur note.',
      pbErreurs: 'Mes erreurs', pbErreursAide: 'Tague une erreur sur un trade : ici, combien de fois ce mois-ci, et ce qu’elle t’a coûté.', pbNouvelle: 'Nouvelle erreur', pbRetirerErr: function (n) { return 'Retirer « ' + n + ' »'; },
      pbPasTrade: 'pas encore de trade', pbFois: function (n) { return n + ' fois'; }, pbTropLong: 'Ton playbook est trop long pour être enregistré : raccourcis quelques règles.', pbPasGarde: 'Pas enregistré. Réessaie dans un moment.',
      pbPro: 'Les chiffres de chaque setup sont dans Pro.', pbBientot: 'Le playbook arrive ici dans un instant. Recharge la page un peu plus tard.',
      pub: { titre: function (p) { return 'Le journal de ' + p; }, ferme: 'Ce lien n’est plus ouvert.', inconnu: 'Ce lien n’existe pas.', classement: 'Voir le classement', omegga: 'Découvrir Omegga' }
    },
    en: {
      nav: { dashboard: 'Dashboard', journal: 'Journal', playbook: 'Playbook', cles: 'Keys', profil: 'Profile' },
      mois: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      jours: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], jc: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      sem: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], semaine: 'Week', tous: 'All accounts', reel: 'Live', demo: 'Demo', partager: 'Share',
      moisPrec: 'Previous month', moisSuiv: 'Next month', pnlMois: 'P&L this month', winrate: 'Win rate', pf: 'Profit factor', parTrade: 'Average per trade',
      sur: function (a, b) { return a + ' of ' + b; }, trade: function (n) { return n + (n > 1 ? ' trades' : ' trade'); }, ferme: 'Closed', duCompte: 'of the account',
      onglets: [['courbe', 'Curve'], ['sessions', 'Sessions'], ['jours', 'Days'], ['sens', 'Long / short'], ['setups', 'Setups'], ['qualite', 'Quality']],
      meilleur: 'Best day', creux: 'Max drawdown', verts: 'Green days', cumul: 'Total', jour: 'Day', gagnant: function (n) { return n + (n > 1 ? ' winners' : ' winner'); },
      perdant: function (n) { return n + (n > 1 ? ' losers' : ' loser'); }, parTradeCourt: 'per trade',
      asie: 'Asia', londres: 'London', ny: 'New York', long: 'Long', short: 'Short', gainMoy: 'Average win', perteMoy: 'Average loss', dureeG: 'Winners’ duration', dureeP: 'Losers’ duration',
      mfeMoy: 'Average max favorable', maeMoy: 'Average max adverse', rMoy: 'Average R', planOk: 'Plan followed', sansSetup: 'No setup', surTrades: function (n) { return 'Over ' + n + ' trades'; },
      vide: 'No trade this month yet.', videTxt: 'Your journal arrives by itself from Omegga: keep Omegga open, it sends your trades and their candles within minutes (Settings → License → My journal on omegga.app).',
      pro: 'Detailed stats are in Pro', proTxt: 'Curve, sessions, days, long / short, setups, trade quality, max favorable / adverse, R, goals and the chart of each trade.',
      passerPro: 'Upgrade to Pro · €39.99 / month', basic: 'You’re on Basic · €19.99 / month', chargement: 'Loading…', erreur: 'The journal can’t load right now. Try again in a moment.',
      cme: 'CME trading day · midnight to 11 pm, Paris time', comptes: function (n) { return n > 1 ? n + ' accounts, copied' : ''; }, xComptes: function (n) { return '×' + n + ' accounts'; },
      entree: 'Entry', sortie: 'Exit', resultat: 'Result', duree: 'Duration', mfe: 'Max favorable', mae: 'Max adverse', r: 'R', stop: 'Stop', pts: 'pts', bougies: function (m) { return m + ' candles'; },
      pasDeBougies: 'No candles for this trade: Omegga sends them when it has the data around the trade (recent trades).', graphPro: 'The chart of each trade is in Pro.',
      jrTitre: 'Journal', sync: 'Synced with Omegga', discipline: 'Discipline', disciplineAide: ['Click to rate your discipline today', 'I didn’t follow my plan', 'Several slips', 'OK, a few slips', 'Plan followed, one small slip', 'Plan followed to the letter'],
      humeur: 'How you felt', noteJour: 'Day note', noteJourPh: 'What you take from the day, what you’d do again, what you change tomorrow…',
      ceTrade: function (h) { return 'The ' + h + ' trade'; }, setup: 'Setup', emotion: 'Emotion', plan: 'Plan followed', noteTrade: 'Trade note', noteTradePh: 'Why this trade, what you saw in the footprint, what you’d do again…',
      stopAide: 'Your initial stop, to compute R', enregistre: 'Saved', objectifs: 'Today’s goals', tenu: 'kept', depasse: 'missed', maxTrades: function (n) { return n + ' trades at most'; },
      perteMax: function (v) { return 'Daily loss at most ' + v; }, changerObj: 'Change my goals', retour: 'December', listeVide: 'No trading day this month.',
      partTitre: 'Share', partIntro: 'A link to your page, or an image to post. You choose what others see.', tonLien: 'Your link', copier: 'Copy', copie: 'Copied',
      periode: 'Period', ceMois: 'This month', cetteSemaine: 'This week', depuisDebut: 'All time', voient: 'What others see', lienActif: 'Link open',
      lienActifAide: 'Off, the link shows nothing', tg: [['dol', 'Dollar amounts', 'Off, everything shows as % of the account'], ['cal', 'Calendar', 'The result of each day'], ['crb', 'Curve', 'The running total day by day'], ['st', 'Detailed stats', 'Sessions, days, long / short'], ['nt', 'Day notes', 'Off, your notes stay private'], ['nc', 'Account names', 'Off, shows “Account 1, Account 2”']],
      dolOn: 'Dollar amounts are visible on this link.', dolOff: 'Amounts hidden: only % of the account is shown.', telecharger: 'Download image', copierImg: 'Copy image',
      imgNote: 'The image follows the settings on the left, like the link page.', journalTenu: 'Journal kept with Omegga · omegga.app', masques: 'of the account, amounts hidden', soit: function (v) { return 'that is ' + v + ' of the account'; },
      semaineDu: function (d) { return 'Week of ' + d; }, depuisLe: function (d) { return 'Since ' + d; }, ouvrirPage: 'See my page', imgCopiee: 'Image copied', voirLien: 'Link',
      regTitre: 'My journal', recap: 'Sunday recap by email', recapAide: 'Sunday evening, your week: result, best and worst trade, discipline.', mesComptes: 'My accounts',
      mesComptesAide: 'Rename your accounts and set their status: that’s how they show in the filter and on the dashboard.', statut: { '': 'Status', eval: 'Evaluation', funded: 'Funded', perdu: 'Lost', perso: 'Personal', autre: 'Other' },
      objTitre: 'My goals', objAide: 'Checked every day on the day page.', objTrades: 'Trades per day at most', objPerte: 'Daily loss at most ($)', enregistrer: 'Save', aucunCompte: 'Your accounts show here once Omegga has sent your trades.',
      demoNom: 'Omegga demo account', aujourdhui: 'today',
      erreurs: 'Mistakes', revue: 'Daily review', revBien: 'What went well', revBienPh: 'A clean trade, a rule kept, a good read…', revMal: 'What cost you', revMalPh: 'An early entry, a moved stop, one trade too many…',
      revDemain: 'Tomorrow', revDemainPh: 'One single rule to keep tomorrow.', errJour: function (s) { return 'Mistakes tagged that day: ' + s; },
      semTitre: function (d) { return 'Week of ' + d; }, semPh: 'The week in review: what you keep, what you stop.', semVide: 'No trade that week.', semBilan: 'Week in review', esperance: 'Expectancy', pireJour: 'Worst day',
      errFreq: function (e, n) { return 'Most frequent mistake: ' + e + ' (' + n + ')'; },
      coutTitre: 'What costs you the most', coutVide: 'Nothing stands out yet. Tag your mistakes and emotions on each trade: this is where you’ll see what they cost you.',
      coutErr: function (v) { return 'Mistake “' + v + '”'; }, coutEmo: function (v) { return 'When you note “' + v + '”'; }, coutSetup: function (v) { return 'The “' + v + '” setup'; }, coutHeure: function (v) { return 'Trades taken at ' + v + ':00'; },
      coutPlan: 'Plan not followed', surN: function (n) { return 'over ' + n + ' trades'; },
      pbIntro: 'Your setups, their rules, and the mistakes you tag. It’s the same playbook as in Omegga.', pbSetups: 'My setups', pbSetupsAide: 'A setup = a situation you trade, with its rules. Its figures come from the trades you assigned to it.',
      pbRegles: 'Its rules, one per line: the context, the trigger, where the stop goes, when you skip it.', pbReglesDe: function (n) { return 'Rules for ' + n; }, pbNouveau: 'New setup', ajouter: 'Add',
      pbRetirer: 'Remove this setup', pbConfirmer: function (n) { return 'Confirm: remove “' + n + '”'; }, pbRetirerAide: 'The setup leaves the list. Trades that carry it keep their note.',
      pbErreurs: 'My mistakes', pbErreursAide: 'Tag a mistake on a trade: here, how many times this month, and what it cost you.', pbNouvelle: 'New mistake', pbRetirerErr: function (n) { return 'Remove “' + n + '”'; },
      pbPasTrade: 'no trade yet', pbFois: function (n) { return n + (n > 1 ? ' times' : ' time'); }, pbTropLong: 'Your playbook is too long to be saved: shorten a few rules.', pbPasGarde: 'Not saved. Try again in a moment.',
      pbPro: 'The figures of each setup are in Pro.', pbBientot: 'The playbook will be here in a moment. Reload the page a little later.',
      pub: { titre: function (p) { return p + '’s journal'; }, ferme: 'This link is no longer open.', inconnu: 'This link doesn’t exist.', classement: 'See the leaderboard', omegga: 'Discover Omegga' }
    }
  };
  var SETUPS = ['Delta Clash', 'Absorption', 'Rejet bande VWAP', 'Niveau gamma', 'Niveau de la veille', 'Cassure', 'Retest', 'Autre'];
  var SETUPS_EN = { 'Delta Clash': 'Delta Clash', 'Absorption': 'Absorption', 'Rejet bande VWAP': 'VWAP band rejection', 'Niveau gamma': 'Gamma level', 'Niveau de la veille': 'Prior day level', 'Cassure': 'Breakout', 'Retest': 'Retest', 'Autre': 'Other' };
  var EMOTIONS = ['Calme', 'Confiant', 'Stress', 'FOMO', 'Revanche', 'Ennui', 'Impatience'];
  var EMOTIONS_EN = { Calme: 'Calm', Confiant: 'Confident', Stress: 'Stress', FOMO: 'FOMO', Revanche: 'Revenge', Ennui: 'Boredom', Impatience: 'Impatience' };
  var ERREURS = ['Entrée trop tôt', 'Stop déplacé', 'Taille trop grosse', 'Hors plan', 'Sortie trop tôt', 'Trade de trop'];   // les mêmes qu'au départ dans Omegga (le playbook les remplace)
  var ERREURS_EN = { 'Entrée trop tôt': 'Entered too early', 'Stop déplacé': 'Stop moved', 'Taille trop grosse': 'Size too big', 'Hors plan': 'Off plan', 'Sortie trop tôt': 'Exited too early', 'Trade de trop': 'One trade too many' };
  var L = 'fr', t = TX.fr;
  var G = '#F4A6C8', V = '#B3A4E6';

  // ---------- outils ----------
  function h(tag, a) {
    var e = document.createElement(tag), i, k;
    if (a) for (k in a) {
      if (k === 'class') e.className = a[k]; else if (k === 'text') e.textContent = a[k]; else if (k === 'style') e.setAttribute('style', a[k]);
      else if (k.slice(0, 2) === 'on' && typeof a[k] === 'function') e.addEventListener(k.slice(2), a[k]);
      else if (a[k] === true) e.setAttribute(k, ''); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]);
    }
    for (i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null || c === false) continue; (Array.isArray(c) ? c : [c]).forEach(function (x) { if (x != null && x !== false) e.appendChild(typeof x === 'string' || typeof x === 'number' ? document.createTextNode(String(x)) : x); }); }
    return e;
  }
  var SVG = 'http://www.w3.org/2000/svg';
  function s(tag, a) { var e = document.createElementNS(SVG, tag); for (var k in a) e.setAttribute(k, a[k]); for (var i = 2; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]); return e; }
  function grp(n, d) { var x = Math.abs(n).toFixed(d), p = x.split('.'), e = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, L === 'en' ? ',' : ' '); return e + (p[1] ? (L === 'en' ? '.' : ',') + p[1] : ''); }
  function sg(v) { return v > 0 ? '+' : v < 0 ? '−' : ''; }
  var PCT = false;   // la page publique sans dollars : tous les montants en % du compte
  function usd(v, court) { if (PCT) return pc(v); if (v === null || v === undefined || isNaN(v)) return '—'; var d = court ? 0 : (Math.abs(v % 1) > 0.001 ? 2 : 0); return L === 'en' ? sg(v) + '$' + grp(v, d) : sg(v) + grp(v, d) + ' $'; }
  function pc(v) { return v === null || v === undefined || isNaN(v) ? '—' : sg(v) + grp(v, 2) + (L === 'en' ? '%' : ' %'); }
  function nb(v, d) { return grp(v, d || 0); }
  function px(v) { return grp(v, 2); }
  function dur(sec) { sec = Math.round(sec); if (sec < 90) return sec + ' s'; if (sec < 5400) return Math.round(sec / 60) + ' min'; var hh = Math.floor(sec / 3600), mm = Math.round((sec % 3600) / 60); return hh + ' h' + (mm ? ' ' + String(mm).padStart(2, '0') + ' min' : ''); }
  function hm(ms) { return new Intl.DateTimeFormat(L === 'en' ? 'en-GB' : 'fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).format(new Date(ms)); }
  function hms(ms) { return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(ms)); }
  function paris(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)); }
  function dj(iso) { var d = new Date(iso + 'T12:00:00Z'); return { j: d.getUTCDay(), n: d.getUTCDate(), m: d.getUTCMonth(), y: d.getUTCFullYear() }; }
  function jourLong(iso) { var d = dj(iso); return L === 'en' ? t.jours[d.j] + ', ' + t.mois[d.m] + ' ' + d.n : t.jours[d.j] + ' ' + d.n + ' ' + t.mois[d.m].toLowerCase(); }
  function jourCourt(iso) { var d = dj(iso); return t.jc[d.j] + ' ' + d.n; }
  function moisNom(m) { var p = m.split('-'); return t.mois[+p[1] - 1]; }
  function moisDec(m, k) { var p = m.split('-').map(Number), x = p[0] * 12 + p[1] - 1 + k; return Math.floor(x / 12) + '-' + String(x % 12 + 1).padStart(2, '0'); }
  function aujourdhui() { return paris(Date.now() + 3600000); }
  function trSetup(v) { return L === 'en' ? SETUPS_EN[v] || v : v; }
  function trEmo(v) { return L === 'en' ? EMOTIONS_EN[v] || v : v; }
  function trErr(v) { return L === 'en' ? ERREURS_EN[v] || v : v; }
  function session(ms) { var x = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(ms)).split(':'), m = +x[0] * 60 + +x[1]; return m >= 18 * 60 || m < 3 * 60 ? 'asie' : m < 9 * 60 + 30 ? 'londres' : 'ny'; }

  // ---------- les données : les trades choisis (filtre de compte, réel / démo) ----------
  // un trade groupé (le même copié sur plusieurs comptes) : sa valeur pour la sélection, ou null s'il n'en fait pas partie
  function valeur(tr, F) {
    if (F.demo) return tr.a === 'cdemo' ? tr.p : null;
    if (tr.a === 'cdemo') return null;
    if (F.compte === 'tous') { var v = tr.p; (tr.cp || []).forEach(function (c) { v += c.p; }); return Math.round(v * 100) / 100; }
    if (tr.a === F.compte) return tr.p;
    for (var i = 0; i < (tr.cp || []).length; i++) if (tr.cp[i].a === F.compte) return tr.cp[i].p;
    return null;
  }
  function liste(D, F) {
    var out = [];
    Object.keys(D.jours || {}).sort().forEach(function (j) { D.jours[j].forEach(function (tr) { var v = valeur(tr, F); if (v !== null) out.push({ tr: tr, v: v, j: j, n: 1 + (F.compte === 'tous' && !F.demo ? (tr.cp || []).length : 0) }); }); });
    return out;
  }
  function chiffres(Lx) {
    var n = Lx.length, w = 0, gw = 0, gl = 0, tot = 0, best = null, worst = null;
    Lx.forEach(function (x) { tot += x.v; if (x.v > 0) { w++; gw += x.v; } else if (x.v < 0) gl += x.v; if (!best || x.v > best.v) best = x; if (!worst || x.v < worst.v) worst = x; });
    var nl = Lx.filter(function (x) { return x.v < 0; }).length;
    return { n: n, w: w, l: nl, tot: Math.round(tot * 100) / 100, win: n ? w / n : null, pf: gl ? gw / -gl : (gw ? Infinity : null), avg: n ? tot / n : null, avgW: w ? gw / w : null, avgL: nl ? gl / nl : null, best: best, worst: worst };
  }
  function taille(D, F) { if (F.compte !== 'tous' && D.comptes[F.compte] && D.comptes[F.compte].tl) return D.comptes[F.compte].tl; return D.taille || null; }
  function noteDe(D, tr) {   // la note la plus récente : Omegga (tr.nt) ou le site (notes.t)
    var a = tr.nt || null, b = D.notes && D.notes.t && D.notes.t[tr.i] || null;
    if (!a || !b) return b || a || {};
    var g = (b.u || 0) >= (a.u || 0) ? b : a, p = g === b ? a : b;
    // 20/12 : ce que la plus récente ne connaît pas (les erreurs pour un Omegga d'avant, le stop) vient de l'autre
    if ((g.er === undefined && p.er) || (g.st === undefined && p.st)) { var x = {}, k; for (k in g) x[k] = g[k]; if (x.er === undefined && p.er) x.er = p.er; if (x.st === undefined && p.st) x.st = p.st; return x; }
    return g;
  }
  function nomCompte(D, a) {
    if (a === 'cdemo') return t.demoNom;
    var r = D.reglages && D.reglages.comptes && D.reglages.comptes[a]; if (r && r.nom) return r.nom;
    var c = D.comptes && D.comptes[a]; return c && c.n ? c.n : a;
  }

  // ---------- l'état ----------
  var S = { mois: null, cache: {}, F: { compte: 'tous', demo: false }, onglet: 'courbe', sel: {}, ctx: null, pb: null, v13: false, file: null };
  function charger(mois, force) {
    if (S.cache[mois] && !force) return Promise.resolve(S.cache[mois]);
    return S.ctx.api('journal', { mois: mois }).then(function (r) {
      if (!r || !r.ok) return null;
      r.notes = r.notes || { j: {}, t: {} }; r.notes.j = r.notes.j || {}; r.notes.t = r.notes.t || {}; r.notes.w = r.notes.w || {};
      if (r.v >= 13) S.v13 = true; if (r.pb && Array.isArray(r.pb.s) && (!S.pb || (r.pb.u || 0) >= (S.pb.u || 0))) S.pb = r.pb;   // 20/12 : serveur v13 (playbook, revue, erreurs) r.comptes = r.comptes || {}; r.reglages = r.reglages || { comptes: {}, obj: {} };
      S.cache[mois] = r; return r;
    });
  }
  function attendre(el) { el.textContent = ''; el.appendChild(h('p', { class: 'cpt-info', text: t.chargement })); }
  function rate(el) { el.textContent = ''; el.appendChild(h('p', { class: 'cpt-info', text: t.erreur })); }

  // ---------- les briques ----------
  function pill(txt, a) { a = a || {}; a.class = 'jr-pill' + (a.class ? ' ' + a.class : ''); return h(a.href ? 'a' : 'button', a.href ? a : Object.assign({ type: 'button' }, a), txt); }
  function seg(opts, cur, fn, label) {
    var g = h('div', { class: 'jr-seg jr-glassp', role: 'group', 'aria-label': label || '' });
    opts.forEach(function (o) { g.appendChild(h('button', { type: 'button', class: o[0] === cur ? 'on' : '', 'aria-pressed': o[0] === cur ? 'true' : 'false', onclick: function () { fn(o[0]); } }, o[1])); });
    return g;
  }
  function filtres(D, rerender, avecPartage) {
    var sel = h('select', { class: 'jr-sel jr-glassp', 'aria-label': t.tous, onchange: function () { S.F.compte = sel.value; rerender(); } });
    sel.appendChild(h('option', { value: 'tous', text: t.tous }));
    Object.keys(D.comptes).filter(function (a) { return a !== 'cdemo'; }).sort().forEach(function (a) { var st = D.reglages.comptes[a] && D.reglages.comptes[a].statut; sel.appendChild(h('option', { value: a, text: nomCompte(D, a) + (st ? ' · ' + t.statut[st] : '') })); });
    sel.value = S.F.compte; if (sel.value !== S.F.compte) { S.F.compte = 'tous'; sel.value = 'tous'; }
    sel.disabled = S.F.demo;
    var d = seg([['reel', t.reel], ['demo', t.demo]], S.F.demo ? 'demo' : 'reel', function (v) { S.F.demo = v === 'demo'; rerender(); }, t.reel + ' / ' + t.demo);
    return h('div', { class: 'jr-filtres' }, sel, d);
  }
  // le panneau verrouillé (Basic) : flou + offre Pro
  function verrou(contenu) {
    return h('div', { class: 'jr-lock' }, h('div', { class: 'jr-lock-fond', 'aria-hidden': 'true' }, contenu),
      h('div', { class: 'jr-lock-in' }, h('div', { class: 'jr-lock-c glass' },
        h('span', { class: 'jr-lock-ic', 'aria-hidden': 'true' }, s('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s('rect', { x: 5, y: 11, width: 14, height: 10, rx: 2 }), s('path', { d: 'M8 11V8a4 4 0 0 1 8 0v3' }))),
        h('h2', { text: t.pro }), h('p', { text: t.proTxt }), h('a', { class: 'btn btn-buy', href: 'formules.html' + (L === 'en' ? '?lang=en' : ''), text: t.passerPro }), h('p', { class: 'jr-fine', text: t.basic }))));
  }

  // ---------- le dashboard ----------
  function dashboard(el) {
    var mois = S.mois || aujourdhui().slice(0, 7); S.mois = mois;
    attendre(el);
    charger(mois).then(function (D) { if (!D) { rate(el); return; } dessinerDashboard(el, D); });
  }
  function dessinerDashboard(el, D) {
    var re = function () { dessinerDashboard(el, D); };
    el.textContent = '';
    var Lx = liste(D, S.F), C = chiffres(Lx), tl = taille(D, S.F), mois = D.mois;
    var tete = h('section', { class: 'jr-tete' },
      h('div', { class: 'jr-tete-g' },
        h('div', { class: 'jr-mois' },
          h('button', { type: 'button', class: 'jr-fl', 'aria-label': t.moisPrec, onclick: function () { S.mois = moisDec(mois, -1); dashboard(el); } }, '‹'),
          h('h1', { class: 'jr-h1', text: moisNom(mois) + (mois.slice(0, 4) !== aujourdhui().slice(0, 4) ? ' ' + mois.slice(0, 4) : '') }),
          h('button', { type: 'button', class: 'jr-fl', 'aria-label': t.moisSuiv, onclick: function () { S.mois = moisDec(mois, 1); dashboard(el); } }, '›')),
        filtres(D, re)),
      h('a', { class: 'jr-pill', href: '#partager', text: t.partager }));
    var kpi = h('section', { class: 'jr-kpi glass glow', 'aria-label': t.pnlMois },
      h('div', null, h('span', { class: 'jr-big ' + (C.tot > 0 ? 'up' : C.tot < 0 ? 'dn' : ''), text: C.n ? usd(C.tot) : '—' }), h('span', { class: 'jr-lab', text: t.pnlMois + (C.n && tl ? ' · ' + pc(C.tot / tl * 100) : '') })),
      h('div', null, h('span', { class: 'jr-big', text: C.win === null ? '—' : Math.round(C.win * 100) + (L === 'en' ? '%' : ' %') }), h('span', { class: 'jr-lab', text: t.winrate + (C.n ? ' · ' + t.sur(C.w, C.n) : '') })),
      h('div', null, h('span', { class: 'jr-big', text: C.pf === null ? '—' : C.pf === Infinity ? '∞' : nb(C.pf, 2) }), h('span', { class: 'jr-lab', text: t.pf })),
      h('div', null, h('span', { class: 'jr-big', text: C.avg === null ? '—' : usd(C.avg, true) }), h('span', { class: 'jr-lab', text: t.parTrade })));
    el.appendChild(tete); el.appendChild(kpi);
    el.appendChild(calendrier(D, Lx, tl));
    if (!Lx.length) el.appendChild(h('section', { class: 'jr-vide glass' }, h('h2', { text: t.vide }), h('p', { text: t.videTxt })));
    var stats = statsPanneau(D, Lx);
    el.appendChild(D.pro ? stats : verrou(stats));
    if (S.v13 && Lx.length) el.appendChild(coutCarte(D, Lx));
  }
  function calendrier(D, Lx, tl) {
    var mois = D.mois, p = mois.split('-').map(Number), premier = new Date(Date.UTC(p[0], p[1] - 1, 1)), dernier = new Date(Date.UTC(p[0], p[1], 0)).getUTCDate();
    var parJour = {}; Lx.forEach(function (x) { (parJour[x.j] = parJour[x.j] || []).push(x); });
    var auj = aujourdhui(), sec = h('section', { class: 'jr-cal glass glow', 'aria-label': moisNom(mois) });
    var tete = h('div', { class: 'jr-cal-row jr-cal-h' }); t.sem.concat([t.semaine]).forEach(function (x) { tete.appendChild(h('span', { text: x })); }); sec.appendChild(tete);
    // les semaines (du lundi au vendredi) qui touchent le mois
    var d0 = new Date(premier.getTime() - ((premier.getUTCDay() + 6) % 7) * 864e5);
    for (var w = 0; w < 6; w++) {
      var lun = new Date(d0.getTime() + w * 7 * 864e5); if (lun.getUTCMonth() !== p[1] - 1 && lun.getTime() > premier.getTime()) break;
      var row = h('div', { class: 'jr-cal-row' }), sw = [];
      for (var k = 0; k < 5; k++) {
        var dd = new Date(lun.getTime() + k * 864e5), iso = dd.toISOString().slice(0, 10), dans = dd.getUTCMonth() === p[1] - 1;
        if (!dans) { row.appendChild(h('span', { class: 'jr-day out', 'aria-hidden': 'true' }, h('span', { class: 'jr-dn', text: String(dd.getUTCDate()) }))); continue; }
        var X = parJour[iso] || [];
        if (!X.length) { row.appendChild(h('span', { class: 'jr-day vide' + (iso === auj ? ' auj' : '') }, h('span', { class: 'jr-dn', text: String(dd.getUTCDate()) }), iso === auj ? h('span', { class: 'jr-auj', 'aria-label': t.aujourdhui, text: '●' }) : null)); continue; }
        var c = chiffres(X); sw = sw.concat(X);
        var a = Math.min(.26, .09 + Math.abs(c.tot) / 4500), col = c.tot >= 0 ? '244,166,200' : '179,164,230';
        var nd = D.notes.j[iso], ttl = jourLong(iso) + ' : ' + usd(c.tot) + ' · ' + t.trade(c.n) + ' · ' + Math.round(c.win * 100) + ' %' + (tl ? ' · ' + pc(c.tot / tl * 100) + ' ' + t.duCompte : '');
        row.appendChild(h('a', { class: 'jr-day on', href: '#jour=' + iso, style: 'background-color: rgba(' + col + ',' + a.toFixed(3) + ')', title: ttl, 'aria-label': ttl },
          h('span', { class: 'jr-dt' }, h('span', { class: 'jr-dn', text: String(dd.getUTCDate()) }), nd && nd.d ? h('span', { class: 'jr-disc', text: nd.d + '/5' }) : iso === auj ? h('span', { class: 'jr-auj', text: '●' }) : null),
          h('span', { class: 'jr-dp ' + (c.tot >= 0 ? 'up' : 'dn') }, h('span', { class: 'jr-dpl', text: usd(c.tot) }), h('span', { class: 'jr-dpc2', text: (c.tot >= 0 ? '+' : '−') + nb(Math.round(Math.abs(c.tot)), 0) })),
          h('span', { class: 'jr-ds', text: t.trade(c.n) + ' · ' + Math.round(c.win * 100) + ' %' }),
          tl ? h('span', { class: 'jr-dpc', text: pc(c.tot / tl * 100) }) : null));
      }
      var cw = chiffres(sw);
      row.appendChild(h('span', { class: 'jr-wk' }, cw.n ? h('span', { class: 'jr-wp ' + (cw.tot >= 0 ? 'up' : 'dn'), text: usd(cw.tot) }) : null, cw.n ? h('span', { class: 'jr-ds', text: t.trade(cw.n) }) : null));
      sec.appendChild(row);
    }
    return sec;
  }
  // ---------- les stats (courbe, sessions, jours, long / short, setups, qualité) ----------
  function statsPanneau(D, Lx) {
    var sec = h('section', { class: 'jr-stats glass glow' }), box = h('div', { class: 'jr-st-box' });
    var tabs = h('div', { class: 'jr-seg jr-glassp jr-tabs', role: 'tablist', 'aria-label': 'Stats' });
    t.onglets.filter(function (o) { return !S.pub || (o[0] === 'courbe' ? S.pub.crb : S.pub.st && o[0] !== 'setups'); }).forEach(function (o) { tabs.appendChild(h('button', { type: 'button', role: 'tab', class: S.onglet === o[0] ? 'on' : '', 'aria-selected': S.onglet === o[0] ? 'true' : 'false', onclick: function () { S.onglet = o[0]; var n = statsPanneau(D, Lx); sec.replaceWith(n); } }, o[1])); });
    sec.appendChild(tabs); sec.appendChild(box);
    if (S.pub && !S.pub.st) tabs.hidden = true;
    if (!Lx.length) { box.appendChild(h('p', { class: 'jr-fine', text: t.vide })); return sec; }
    if (S.onglet === 'courbe') box.appendChild(courbe(D, Lx));
    else box.appendChild(barres(groupes(D, Lx, S.onglet)));
    return sec;
  }
  function groupes(D, Lx, quoi) {
    var G0 = [];
    function ajout(nom, X, tip) { if (!X.length) return; var c = chiffres(X); G0.push({ nom: nom, c: c, tip: tip || (t.trade(c.n) + ' · ' + t.gagnant(c.w) + ' · ' + t.perdant(c.l) + ' · ' + usd(c.avg) + ' ' + t.parTradeCourt) }); }
    if (quoi === 'sessions') ['asie', 'londres', 'ny'].forEach(function (k) { ajout(t[k], Lx.filter(function (x) { return session(x.tr.t0) === k; })); });
    else if (quoi === 'jours') [1, 2, 3, 4, 5].forEach(function (k) { ajout(t.jours[k], Lx.filter(function (x) { return dj(x.j).j === k; })); });
    else if (quoi === 'sens') {
      ajout(t.long, Lx.filter(function (x) { return x.tr.d > 0; })); ajout(t.short, Lx.filter(function (x) { return x.tr.d < 0; }));
      var syms = {}; Lx.forEach(function (x) { (syms[x.tr.s] = syms[x.tr.s] || []).push(x); }); Object.keys(syms).sort().forEach(function (k) { ajout(k, syms[k]); });
    } else if (quoi === 'setups') {
      var st = {}; Lx.forEach(function (x) { var n = noteDe(D, x.tr), k = n.se || ''; (st[k] = st[k] || []).push(x); });
      Object.keys(st).sort(function (a, b) { return a === '' ? 1 : b === '' ? -1 : st[b].length - st[a].length; }).forEach(function (k) { ajout(k ? trSetup(k) : t.sansSetup, st[k]); });
      var em = {}; Lx.forEach(function (x) { var n = noteDe(D, x.tr); if (n.em) (em[n.em] = em[n.em] || []).push(x); });
      Object.keys(em).forEach(function (k) { ajout(trEmo(k), em[k]); });
      var pl = Lx.filter(function (x) { var n = noteDe(D, x.tr); return n.pl === true || n.pl === false; });
      if (pl.length) { ajout(t.planOk + ' · ✓', pl.filter(function (x) { return noteDe(D, x.tr).pl === true; })); ajout(t.planOk + ' · ✗', pl.filter(function (x) { return noteDe(D, x.tr).pl === false; })); }
    } else {
      var C = chiffres(Lx), g = Lx.filter(function (x) { return x.v > 0; }), p = Lx.filter(function (x) { return x.v < 0; });
      var moy = function (X, f) { var v = X.map(f).filter(function (y) { return y !== null && y !== undefined && isFinite(y); }); return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null; };
      var Q = [];
      if (C.avgW !== null) Q.push({ nom: t.gainMoy, val: C.avgW, txt: usd(C.avgW), tip: t.surTrades(C.w) });
      if (C.avgL !== null) Q.push({ nom: t.perteMoy, val: C.avgL, txt: usd(C.avgL), tip: t.surTrades(C.l) });
      var dg = moy(g, function (x) { return (x.tr.t1 - x.tr.t0) / 1000; }), dp = moy(p, function (x) { return (x.tr.t1 - x.tr.t0) / 1000; });
      if (dg !== null) Q.push({ nom: t.dureeG, val: dg, txt: dur(dg), neutre: true, tip: t.surTrades(g.length) });
      if (dp !== null) Q.push({ nom: t.dureeP, val: dp, txt: dur(dp), neutre: true, tip: t.surTrades(p.length) });
      var mf = moy(Lx, function (x) { return x.tr.mfe; }), ma = moy(Lx, function (x) { return x.tr.mae; });
      if (mf !== null) Q.push({ nom: t.mfeMoy, val: mf, txt: '+' + nb(mf, 2) + ' ' + t.pts, tip: t.surTrades(Lx.filter(function (x) { return x.tr.mfe !== undefined; }).length) });
      if (ma !== null) Q.push({ nom: t.maeMoy, val: -ma, txt: '−' + nb(ma, 2) + ' ' + t.pts, tip: t.surTrades(Lx.filter(function (x) { return x.tr.mae !== undefined; }).length) });
      var Rs = Lx.map(function (x) { return rDe(D, x.tr); }).filter(function (r) { return r !== null; });
      if (Rs.length) { var rm = Rs.reduce(function (a, b) { return a + b; }, 0) / Rs.length; Q.push({ nom: t.rMoy, val: rm, txt: sg(rm) + nb(rm, 2) + ' R', tip: t.surTrades(Rs.length) }); }
      var mx = Math.max.apply(null, Q.filter(function (q) { return !q.neutre; }).map(function (q) { return Math.abs(q.val); }).concat([1e-9]));
      var mxd = Math.max.apply(null, Q.filter(function (q) { return q.neutre; }).map(function (q) { return q.val; }).concat([1e-9]));
      return Q.map(function (q) { return { nom: q.nom, txt: q.txt, w: Math.max(4, Math.round(Math.abs(q.val) / (q.neutre ? mxd : mx) * 100)), up: q.neutre ? null : q.val >= 0, sub: '', tip: q.tip }; });
    }
    var mx2 = Math.max.apply(null, G0.map(function (g) { return Math.abs(g.c.tot); }).concat([1e-9]));
    return G0.map(function (g) { return { nom: g.nom, txt: usd(g.c.tot), w: Math.max(4, Math.round(Math.abs(g.c.tot) / mx2 * 100)), up: g.c.tot >= 0, sub: g.c.n + ' · ' + Math.round(g.c.win * 100) + ' %', tip: g.tip }; });
  }
  function barres(B) {
    var box = h('div', { class: 'jr-bars' });
    B.forEach(function (b) {
      box.appendChild(h('div', { class: 'jr-row', tabindex: '0' },
        h('span', { class: 'jr-rn', text: b.nom }),
        h('span', { class: 'jr-rt' }, h('span', { class: 'jr-rb ' + (b.up === null ? 'neutre' : b.up ? 'up' : 'dn'), style: 'width:' + b.w + '%' })),
        h('span', { class: 'jr-rv ' + (b.up === null ? '' : b.up ? 'up' : 'dn') }, b.txt, b.sub ? h('span', { class: 'jr-rs', text: ' ' + b.sub }) : null),
        b.tip ? h('span', { class: 'jr-tip glass', role: 'tooltip', text: b.tip }) : null));
    });
    return box;
  }
  // la courbe : un point par jour tradé, survol = l'info du jour
  function courbe(D, Lx) {
    var parJour = {}; Lx.forEach(function (x) { (parJour[x.j] = parJour[x.j] || []).push(x); });
    var jours = Object.keys(parJour).sort(), cum = 0, P = [], best = null, pic = 0, creux = 0, verts = 0;
    jours.forEach(function (j) { var c = chiffres(parJour[j]); cum += c.tot; P.push({ j: j, c: c, cum: Math.round(cum * 100) / 100 }); if (!best || c.tot > best.c.tot) best = { j: j, c: c }; if (cum > pic) pic = cum; if (pic - cum > creux) creux = pic - cum; if (c.tot > 0) verts++; });
    var mx = Math.max.apply(null, P.map(function (p) { return p.cum; }).concat([0])), mn = Math.min.apply(null, P.map(function (p) { return p.cum; }).concat([0])), span = mx - mn || 1;
    var W = 640, H = 160, y0 = 16, y1 = 140, step = P.length > 1 ? 600 / (P.length - 1) : 0;
    P.forEach(function (p, i) { p.x = P.length > 1 ? 20 + i * step : 320; p.y = y1 - (p.cum - mn) / span * (y1 - y0); });
    var base = y1 - (0 - mn) / span * (y1 - y0);
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'jr-crb', role: 'img', 'aria-label': t.cumul + ' : ' + usd(cum) },
      s('defs', {}, (function () { var g = s('linearGradient', { id: 'jrcg', x1: 0, x2: 1 }); g.appendChild(s('stop', { offset: 0, 'stop-color': '#9C88D6' })); g.appendChild(s('stop', { offset: 1, 'stop-color': '#F4A6C8' })); return g; })(),
        (function () { var g = s('linearGradient', { id: 'jrca', x1: 0, x2: 0, y1: 0, y2: 1 }); g.appendChild(s('stop', { offset: 0, 'stop-color': '#F4A6C8', 'stop-opacity': '.18' })); g.appendChild(s('stop', { offset: 1, 'stop-color': '#F4A6C8', 'stop-opacity': '0' })); return g; })()),
      s('line', { x1: 0, y1: base, x2: W, y2: base, stroke: 'rgba(255,255,255,.10)' }));
    var pts = P.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
    if (P.length) {
      svg.appendChild(s('path', { d: 'M ' + P[0].x.toFixed(1) + ' ' + base.toFixed(1) + ' L ' + pts.split(' ').join(' L ') + ' L ' + P[P.length - 1].x.toFixed(1) + ' ' + base.toFixed(1) + ' Z', fill: 'url(#jrca)' }));
      svg.appendChild(s('polyline', { fill: 'none', stroke: 'url(#jrcg)', 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', points: pts }));
      var l = P[P.length - 1]; svg.appendChild(s('circle', { cx: l.x, cy: l.y, r: 3.5, fill: G }));
    }
    var zone = h('div', { class: 'jr-crb-z' }, svg), over = h('div', { class: 'jr-crb-o' });
    var colw = P.length > 1 ? step / W * 100 : 100;
    P.forEach(function (p, i) {
      var yp = p.y / H * 100, bas = yp < 40, ax = i === 0 && P.length > 1 ? '-24px' : i === P.length - 1 && P.length > 1 ? 'calc(-100% + 24px)' : '-50%';
      over.appendChild(h('div', { class: 'jr-pt', style: 'left:' + ((p.x / W * 100) - colw / 2).toFixed(3) + '%;width:' + colw.toFixed(3) + '%' },
        h('span', { class: 'jr-pt-l' }), h('span', { class: 'jr-pt-d', style: 'top:' + yp.toFixed(2) + '%' }),
        h('span', { class: 'jr-pt-n', text: String(dj(p.j).n) }),
        h('a', { class: 'jr-pt-tip glass', href: '#jour=' + p.j, style: 'top:' + yp.toFixed(2) + '%;transform:translate(' + ax + ',' + (bas ? '16px' : 'calc(-100% - 16px)') + ')' },
          h('span', { class: 'jr-fine', text: jourLong(p.j) }), h('b', { class: p.c.tot >= 0 ? 'up' : 'dn', text: t.jour + ' ' + usd(p.c.tot) }),
          h('span', { class: 'jr-fine' }, t.cumul + ' ', h('b', { text: usd(p.cum) })), h('span', { class: 'jr-fine', text: t.trade(p.c.n) + ' · ' + t.gagnant(p.c.w) + ' · ' + Math.round(p.c.win * 100) + ' %' }))));
    });
    zone.appendChild(over);
    var fact = function (k, v) { return h('div', { class: 'jr-fact' }, h('span', { text: k }), h('b', { text: v })); };
    return h('div', { class: 'jr-crb-w' }, zone, h('div', { class: 'jr-facts' },
      best ? fact(t.meilleur, usd(best.c.tot) + ' · ' + jourCourt(best.j)) : null, fact(t.creux, creux ? '−' + usd(creux).replace(/^[+−]/, '') : '—'), fact(t.verts, t.sur(verts, P.length))));
  }
  function rDe(D, tr) { var n = noteDe(D, tr), st = n.st || tr.st; if (!st) return null; var risque = Math.abs(st - tr.e); if (!risque) return null; return Math.round((tr.x - tr.e) * tr.d / risque * 100) / 100; }

  // ---------- un jour ----------
  function jourVue(el, iso) {
    var mois = iso.slice(0, 7); attendre(el);
    charger(mois).then(function (D) { if (!D) { rate(el); return; } S.mois = mois; dessinerJour(el, D, iso); });
  }
  function dessinerJour(el, D, iso) {
    el.textContent = '';
    var Lx = liste(D, S.F).filter(function (x) { return x.j === iso; }), C = chiffres(Lx), tl = taille(D, S.F);
    var jours = Object.keys(D.jours).filter(function (j) { return liste({ jours: { x: D.jours[j] }, comptes: D.comptes }, S.F).length; }).sort();
    var i = jours.indexOf(iso), prec = i > 0 ? jours[i - 1] : null, suiv = i >= 0 && i < jours.length - 1 ? jours[i + 1] : null;
    var nbc = 1; Lx.forEach(function (x) { nbc = Math.max(nbc, x.n); });
    el.appendChild(h('section', { class: 'jr-tete' },
      h('div', { class: 'jr-tete-g' },
        h('div', { class: 'jr-nav' }, pill('‹ ' + moisNom(iso.slice(0, 7)), { href: '#dashboard' }), prec ? pill('‹ ' + jourCourt(prec), { href: '#jour=' + prec, class: 'sub' }) : null, suiv ? pill(jourCourt(suiv) + ' ›', { href: '#jour=' + suiv, class: 'sub' }) : null),
        h('h1', { class: 'jr-h1', text: jourLong(iso) }),
        h('span', { class: 'jr-lab', text: [t.cme, t.comptes(nbc)].filter(Boolean).join(' · ') })),
      h('div', { class: 'jr-tete-d' }, h('span', { class: 'jr-big ' + (C.tot > 0 ? 'up' : C.tot < 0 ? 'dn' : ''), text: C.n ? usd(C.tot) : '—' }),
        h('span', { class: 'jr-lab', text: C.n ? [t.trade(C.n), t.gagnant(C.w), Math.round(C.win * 100) + ' %', tl ? pc(C.tot / tl * 100) + ' ' + t.duCompte : ''].filter(Boolean).join(' · ') : '' }))));
    var gauche = h('div', { class: 'jr-j-g' }), droite = h('aside', { class: 'jr-j-d glass glow', 'aria-label': t.jrTitre });
    el.appendChild(h('div', { class: 'jr-j' }, gauche, droite));
    if (!Lx.length) { gauche.appendChild(h('section', { class: 'jr-vide glass' }, h('p', { text: t.vide }))); journalJour(droite, D, iso, null, Lx); if (S.v13) semaineCarte(gauche, iso); return; }
    var selId = S.sel[iso] && Lx.some(function (x) { return x.tr.i === S.sel[iso]; }) ? S.sel[iso] : Lx[Lx.length - 1].tr.i;
    var listeEl = h('section', { class: 'jr-trades glass glow', 'aria-label': 'Trades' });
    Lx.forEach(function (x) {
      var tr = x.tr, on = tr.i === selId;
      listeEl.appendChild(h('button', { type: 'button', class: 'jr-tr' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: function () { S.sel[iso] = tr.i; dessinerJour(el, D, iso); } },
        h('span', { class: 'jr-tr-h', text: hm(tr.t0) + ' → ' + hm(tr.t1) }),
        h('span', { class: 'jr-tr-s' }, h('span', { class: 'jr-side ' + (tr.d > 0 ? 'long' : 'short'), text: tr.d > 0 ? t.long : t.short }), h('b', { text: tr.s }), h('span', { class: 'jr-fine', text: '×' + tr.q })),
        h('span', { class: 'jr-fine jr-tr-m', text: [dur((tr.t1 - tr.t0) / 1000), x.n > 1 ? t.xComptes(x.n) : ''].filter(Boolean).join(' · ') }),
        h('span', { class: 'jr-tr-r ' + (x.v >= 0 ? 'up' : 'dn'), text: usd(x.v) })));
    });
    gauche.appendChild(listeEl);
    var X = Lx.filter(function (x) { return x.tr.i === selId; })[0];
    gauche.appendChild(detailTrade(D, X));
    journalJour(droite, D, iso, X, Lx);
    if (S.v13) semaineCarte(gauche, iso);
  }
  function detailTrade(D, X) {
    var tr = X.tr, n = noteDe(D, tr), R = rDe(D, tr), pts = Math.round((tr.x - tr.e) * tr.d * 100) / 100;
    var comptes = [{ a: tr.a, p: tr.p }].concat(tr.cp || []).filter(function (c) { return S.F.compte === 'tous' || c.a === S.F.compte || S.F.demo; });
    var sec = h('section', { class: 'jr-det glass glow', 'aria-label': t.resultat });
    sec.appendChild(h('div', { class: 'jr-det-h' }, h('h2', { text: (tr.d > 0 ? t.long : t.short) + ' ' + tr.s + ' ×' + tr.q + ' · ' + hm(tr.t0) + ' → ' + hm(tr.t1) }),
      h('span', { class: 'jr-fine', text: comptes.map(function (c) { return nomCompte(D, c.a) + ' ' + usd(c.p); }).join(' · ') })));
    var f = function (k, v, cls) { return h('div', { class: 'jr-f' }, h('span', { text: k }), h('b', { class: cls || '', text: v })); };
    sec.appendChild(h('div', { class: 'jr-fs' },
      f(t.entree, px(tr.e)), f(t.sortie, px(tr.x)), f(t.resultat, sg(pts) + nb(pts, 2) + ' ' + t.pts + ' · ' + usd(X.v), X.v >= 0 ? 'up' : 'dn'),
      f(t.duree, dur((tr.t1 - tr.t0) / 1000)),
      tr.mfe !== undefined ? f(t.mfe, '+' + nb(tr.mfe, 2) + ' ' + t.pts, 'up') : null, tr.mae !== undefined ? f(t.mae, '−' + nb(tr.mae, 2) + ' ' + t.pts, 'dn') : null,
      R !== null ? f(t.r, sg(R) + nb(R, 2) + ' R', R >= 0 ? 'up' : 'dn') : null));
    var gr = h('div', { class: 'jr-graph' });
    sec.appendChild(gr);
    if (!D.pro) { gr.appendChild(h('p', { class: 'jr-fine jr-graph-msg', text: t.graphPro })); return sec; }
    gr.appendChild(h('p', { class: 'jr-fine jr-graph-msg', text: t.chargement }));
    var cle = 'b:' + tr.i;
    (S.cache[cle] ? Promise.resolve(S.cache[cle]) : S.ctx.api('journal-bougies', { id: tr.i, mois: D.mois }).then(function (r) { S.cache[cle] = r && r.ok ? (r.bougies || null) : undefined; return S.cache[cle]; }))
      .then(function (B) { gr.textContent = ''; if (!B) { gr.appendChild(h('p', { class: 'jr-fine jr-graph-msg', text: t.pasDeBougies })); return; } dessinerBougies(gr, B, tr, n.st || tr.st, X.v); });
    return sec;
  }
  function dessinerBougies(gr, B, tr, stop, v) {
    var C = B.b.split(';').map(function (x) { var a = x.split(',').map(Number); return { o: B.p + a[0] * B.k, h: B.p + a[1] * B.k, l: B.p + a[2] * B.k, c: B.p + a[3] * B.k }; });
    var n = C.length, lo = Math.min.apply(null, C.map(function (c) { return c.l; }).concat([tr.e, tr.x].concat(stop ? [stop] : []))), hi = Math.max.apply(null, C.map(function (c) { return c.h; }).concat([tr.e, tr.x].concat(stop ? [stop] : [])));
    var pad = (hi - lo) * .08 || 1; lo -= pad; hi += pad;
    var Y = function (p) { return ((hi - p) / (hi - lo) * 100).toFixed(2) + '%'; }, X = function (k) { return ((k + .5) / n * 100).toFixed(3) + '%'; };
    var iOf = function (ms) { return Math.max(0, Math.min(n - 1, Math.floor((ms - B.t0) / (B.s * 1000)))); }, i0 = iOf(tr.t0), i1 = iOf(tr.t1);
    var zone = h('div', { class: 'jr-ch', role: 'img', 'aria-label': (tr.d > 0 ? t.long : t.short) + ' ' + px(tr.e) + ' → ' + px(tr.x) });
    for (var g = 1; g <= 3; g++) { var pv = lo + (hi - lo) * g / 4; zone.appendChild(h('span', { class: 'jr-ch-g', style: 'top:' + Y(pv) })); zone.appendChild(h('span', { class: 'jr-ch-gl', style: 'top:' + Y(pv), text: px(Math.round(pv / B.k) * B.k) })); }
    zone.appendChild(h('span', { class: 'jr-ch-z', style: 'left:' + X(i0) + ';width:calc(' + X(i1) + ' - ' + X(i0) + ')' }));
    if (stop) { zone.appendChild(h('span', { class: 'jr-ch-stop', style: 'left:' + X(i0) + ';width:calc(' + X(i1) + ' - ' + X(i0) + ');top:' + Y(stop) })); zone.appendChild(h('span', { class: 'jr-ch-sl', style: 'left:calc(' + X(i0) + ' - 8px);top:' + Y(stop), text: t.stop.toLowerCase() })); }
    zone.appendChild(h('span', { class: 'jr-ch-in', style: 'left:' + X(i0) + ';width:calc(' + X(i1) + ' - ' + X(i0) + ');top:' + Y(tr.e) }));
    var cw = 'calc(' + (100 / n).toFixed(3) + '% * .62)';
    C.forEach(function (c, k) {
      var up = c.c >= c.o, cl = up ? 'u' : 'd';
      zone.appendChild(h('span', { class: 'jr-w ' + cl, style: 'left:' + X(k) + ';top:' + Y(c.h) + ';bottom:calc(100% - ' + Y(c.l) + ')' }));
      zone.appendChild(h('span', { class: 'jr-b ' + cl, style: 'left:' + X(k) + ';top:' + Y(Math.max(c.o, c.c)) + ';bottom:calc(100% - ' + Y(Math.min(c.o, c.c)) + ');width:' + cw }));
    });
    var tipX = function (k) { return k > n * .7 ? '-90%' : k < n * .3 ? '-10%' : '-50%'; };
    zone.appendChild(h('span', { class: 'jr-mk in', tabindex: '0', style: 'left:' + X(i0) + ';top:' + Y(tr.e) }, h('span', { class: 'jr-mk-t glass', style: 'transform:translateX(' + tipX(i0) + ')', text: t.entree + ' ' + (tr.d > 0 ? t.long.toLowerCase() : t.short.toLowerCase()) + ' ' + hms(tr.t0) + ' · ' + px(tr.e) })));
    zone.appendChild(h('span', { class: 'jr-mk ' + (v >= 0 ? 'up' : 'dn'), tabindex: '0', style: 'left:' + X(i1) + ';top:' + Y(tr.x) }, h('span', { class: 'jr-mk-t glass', style: 'transform:translateX(' + tipX(i1) + ')', text: t.sortie + ' ' + hms(tr.t1) + ' · ' + px(tr.x) + ' · ' + usd(v) })));
    var ev = Math.max(1, Math.round(n / 5));
    for (var k = 0; k < n; k += ev) zone.appendChild(h('span', { class: 'jr-ch-x', style: 'left:' + X(k), text: hm(B.t0 + k * B.s * 1000) }));
    gr.appendChild(h('p', { class: 'jr-fine', text: t.bougies(B.s >= 60 ? (B.s / 60) + ' min' : B.s + ' s') }));
    gr.appendChild(zone);
  }
  // le journal du jour (discipline, humeur, note) et du trade choisi (setup, émotion, plan, stop, note)
  function journalJour(box, D, iso, X, Lx) {
    var nj = D.notes.j[iso] || {};
    var msg = h('span', { class: 'jr-fine jr-ok', role: 'status', 'aria-live': 'polite' });
    var garder = function (corps) { corps.jour = iso; return enFile(function () { return S.ctx.api('journal-note', corps); }).then(function (r) { if (r && r.ok) { D.notes = r.notes; D.notes.j = D.notes.j || {}; D.notes.t = D.notes.t || {}; D.notes.w = D.notes.w || {}; msg.textContent = t.enregistre; setTimeout(function () { msg.textContent = ''; }, 1600); } return r; }); };
    box.appendChild(h('div', { class: 'jr-jh' }, h('h2', { text: t.jrTitre }), h('span', { class: 'jr-fine', text: t.sync })));
    // discipline
    var disc = h('div', { class: 'jr-disc5', role: 'radiogroup', 'aria-label': t.discipline }), aide = h('span', { class: 'jr-fine', text: t.disciplineAide[nj.d || 0] });
    var peindre = function (v) { [].forEach.call(disc.children, function (b, i) { var on = i + 1 <= v; b.className = on ? 'on' : ''; b.setAttribute('aria-checked', i + 1 === v ? 'true' : 'false'); }); aide.textContent = t.disciplineAide[v || 0]; };
    for (var k = 1; k <= 5; k++) (function (v) { disc.appendChild(h('button', { type: 'button', role: 'radio', 'aria-label': t.discipline + ' ' + v + '/5', onclick: function () { var nv = (D.notes.j[iso] || {}).d === v ? null : v; peindre(nv || 0); garder({ d: nv }); } }, String(v))); })(k);
    peindre(nj.d || 0);
    box.appendChild(h('div', { class: 'jr-blk' }, h('span', { class: 'jr-k', text: t.discipline }), disc, aide));
    // humeur du jour
    var hum = h('div', { class: 'jr-chips' }), H = (nj.h || []).slice();
    EMOTIONS.forEach(function (e) { var b = h('button', { type: 'button', class: H.indexOf(e) >= 0 ? 'on' : '', 'aria-pressed': H.indexOf(e) >= 0 ? 'true' : 'false', onclick: function () { var i = H.indexOf(e); if (i >= 0) H.splice(i, 1); else H.push(e); b.className = H.indexOf(e) >= 0 ? 'on' : ''; b.setAttribute('aria-pressed', H.indexOf(e) >= 0 ? 'true' : 'false'); garder({ h: H }); } }, trEmo(e)); hum.appendChild(b); });
    box.appendChild(h('div', { class: 'jr-blk' }, h('span', { class: 'jr-k', text: t.humeur }), hum));
    // 20/12 : la revue du jour (la même que dans Omegga) : ce qui a bien marché, ce qui a coûté, la règle de demain
    if (S.v13) {
      var rv = h('div', { class: 'jr-blk jr-rev' }, h('span', { class: 'jr-kt', text: t.revue })), errsJ = {}, errsO = [];
      Lx.forEach(function (x) { (noteDe(D, x.tr).er || []).forEach(function (e) { if (!errsJ[e]) { errsJ[e] = 0; errsO.push(e); } errsJ[e]++; }); });
      [['bi', t.revBien, t.revBienPh], ['ma', t.revMal, t.revMalPh], ['de', t.revDemain, t.revDemainPh]].forEach(function (c) {
        var k = c[0], ta = zoneTexte(c[1], c[2], nj[k], 2000, 2, function () { return (D.notes.j[iso] || {})[k]; }, function (v) { var o = {}; o[k] = v; garder(o); });
        rv.appendChild(h('label', { class: 'jr-blk' }, h('span', { class: 'jr-k', text: c[1] }), ta));
        if (k === 'ma' && errsO.length) rv.appendChild(h('span', { class: 'jr-fine', text: t.errJour(errsO.map(function (e) { return trErr(e) + (errsJ[e] > 1 ? ' × ' + errsJ[e] : ''); }).join(', ')) }));
      });
      box.appendChild(rv);
    }
    // note du jour
    var ta = h('textarea', { class: 'jr-ta', rows: 4, placeholder: t.noteJourPh, 'aria-label': t.noteJour, maxlength: 5000 }); ta.value = nj.tx || '';
    var tmr; ta.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(function () { garder({ tx: ta.value }); }, 1200); });
    ta.addEventListener('blur', function () { clearTimeout(tmr); if ((D.notes.j[iso] || {}).tx !== ta.value.trim()) garder({ tx: ta.value }); });
    box.appendChild(h('label', { class: 'jr-blk' }, h('span', { class: 'jr-k', text: t.noteJour }), ta));
    // le trade choisi
    if (X) {
      var tr = X.tr, n = noteDe(D, tr), sec = h('div', { class: 'jr-blk jr-trn' }), garderT = function (o) { o.trade = tr.i; return garder(o); };
      sec.appendChild(h('span', { class: 'jr-kt', text: t.ceTrade(hm(tr.t0)) }));
      var su = h('div', { class: 'jr-chips' }), cur = n.se || '';
      setupsPour(cur).forEach(function (v) { su.appendChild(h('button', { type: 'button', class: cur === v ? 'on' : '', disabled: !D.pro, 'aria-pressed': cur === v ? 'true' : 'false', onclick: function () { garderT({ se: cur === v ? null : v }).then(function () { S.sel[iso] = tr.i; dessinerJourBox(); }); } }, trSetup(v))); });
      sec.appendChild(h('span', { class: 'jr-k', text: t.setup + (D.pro ? '' : ' · Pro') })); sec.appendChild(su);
      var em = h('div', { class: 'jr-chips' }), ce = n.em || '';
      EMOTIONS.forEach(function (v) { em.appendChild(h('button', { type: 'button', class: ce === v ? 'on' : '', 'aria-pressed': ce === v ? 'true' : 'false', onclick: function () { garderT({ em: ce === v ? null : v }).then(function () { dessinerJourBox(); }); } }, trEmo(v))); });
      sec.appendChild(h('span', { class: 'jr-k', text: t.emotion })); sec.appendChild(em);
      var pl = h('button', { type: 'button', role: 'switch', class: 'jr-sw' + (n.pl ? ' on' : ''), 'aria-checked': n.pl ? 'true' : 'false', 'aria-label': t.plan, onclick: function () { garderT({ pl: !n.pl }).then(function () { dessinerJourBox(); }); } }, h('span'));
      sec.appendChild(h('div', { class: 'jr-line' }, h('span', { class: 'jr-k', text: t.plan }), pl));
      if (S.v13) {   // 20/12 : les erreurs taguées (celles du playbook, et celles déjà sur ce trade)
        var er = (n.er || []).slice(), ec = h('div', { class: 'jr-chips' }), Le = pbErreurs(); er.forEach(function (e) { if (Le.indexOf(e) < 0) Le.push(e); });
        Le.forEach(function (e) {
          var on = er.indexOf(e) >= 0;
          ec.appendChild(h('button', { type: 'button', class: on ? 'on' : '', 'aria-pressed': on ? 'true' : 'false', onclick: function () { var L2 = er.slice(), i = L2.indexOf(e); if (i >= 0) L2.splice(i, 1); else L2.push(e); garderT({ er: L2 }).then(function () { dessinerJourBox(); }); } }, trErr(e)));
        });
        sec.appendChild(h('span', { class: 'jr-k', text: t.erreurs })); sec.appendChild(ec);
      }
      if (D.pro) {
        var si = h('input', { class: 'jr-in', type: 'number', step: 'any', inputmode: 'decimal', placeholder: px(tr.e), 'aria-label': t.stop }); si.value = n.st || tr.st || '';
        si.addEventListener('change', function () { var v = parseFloat(String(si.value).replace(',', '.')); garderT({ st: isFinite(v) && v > 0 ? v : null }).then(function () { dessinerJourBox(); }); });
        sec.appendChild(h('label', { class: 'jr-line' }, h('span', { class: 'jr-k', text: t.stop }), si)); sec.appendChild(h('span', { class: 'jr-fine', text: t.stopAide }));
      }
      var tt = h('textarea', { class: 'jr-ta', rows: 3, placeholder: t.noteTradePh, 'aria-label': t.noteTrade, maxlength: 3000 }); tt.value = n.tx || '';
      var tm2; tt.addEventListener('input', function () { clearTimeout(tm2); tm2 = setTimeout(function () { garderT({ tx: tt.value }); }, 1200); });
      tt.addEventListener('blur', function () { clearTimeout(tm2); if ((noteDe(D, tr).tx || '') !== tt.value.trim()) garderT({ tx: tt.value }); });
      sec.appendChild(h('span', { class: 'jr-k', text: t.noteTrade })); sec.appendChild(tt);
      box.appendChild(sec);
    }
    // objectifs (Pro)
    var O = (D.reglages && D.reglages.obj) || {};
    if (D.pro && (O.maxTrades || O.perteMax)) {
      var C = chiffres(Lx), ob = h('div', { class: 'jr-blk' }, h('span', { class: 'jr-k', text: t.objectifs }));
      if (O.maxTrades) ob.appendChild(h('div', { class: 'jr-line' }, h('span', { text: t.maxTrades(O.maxTrades) }), h('b', { class: C.n <= O.maxTrades ? 'up' : 'dn', text: C.n + ' / ' + O.maxTrades + ' · ' + (C.n <= O.maxTrades ? t.tenu : t.depasse) })));
      if (O.perteMax) ob.appendChild(h('div', { class: 'jr-line' }, h('span', { text: t.perteMax(usd(O.perteMax).replace(/^\+/, '')) }), h('b', { class: C.tot >= -O.perteMax ? 'up' : 'dn', text: usd(C.tot) + ' · ' + (C.tot >= -O.perteMax ? t.tenu : t.depasse) })));
      ob.appendChild(h('a', { class: 'jr-fine', href: '#profil', text: t.changerObj }));
      box.appendChild(ob);
    }
    box.appendChild(msg);
    function dessinerJourBox() { var el = box.closest('[data-jr]'); if (el) dessinerJour(el, D, iso); }
  }

  // ====================== 20/12 (V25) : ce qui coûte, la semaine, le playbook (serveur v13) ======================
  function setupsPour(cur) { var Ls = S.pb && Array.isArray(S.pb.s) ? S.pb.s.map(function (x) { return x.n; }) : SETUPS.slice(); if (cur && Ls.indexOf(cur) < 0) Ls.push(cur); return Ls; }
  function pbErreurs() { return S.pb && Array.isArray(S.pb.e) ? S.pb.e.slice() : ERREURS.slice(); }
  function heureParis(ms) { return +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(new Date(ms)); }
  function jourMois(iso) { var d = dj(iso); return L === 'en' ? t.mois[d.m] + ' ' + d.n : d.n + ' ' + t.mois[d.m].toLowerCase(); }
  function lundiDe(iso) { var d = new Date(iso + 'T12:00:00Z'); return new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10); }
  // une zone de texte qui s'enregistre toute seule (1,2 s après la dernière frappe, et en la quittant)
  function zoneTexte(label, ph, val, max, rows, lire, garderFn) {
    var ta = h('textarea', { class: 'jr-ta', rows: rows, placeholder: ph, 'aria-label': label, maxlength: max }); ta.value = val || '';
    var tm; ta.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { garderFn(ta.value); }, 1200); });
    ta.addEventListener('blur', function () { clearTimeout(tm); if ((lire() || '') !== ta.value.trim()) garderFn(ta.value); });
    return ta;
  }
  // les envois partent l'un après l'autre : deux notes écrites coup sur coup ne s'écrasent pas
  function enFile(fn) { var p = (S.file || Promise.resolve()).then(fn, fn); S.file = p.then(function () { }, function () { }); return p; }

  // ---------- ce qui te coûte le plus : les groupes d'au moins 2 trades qui perdent (erreur, émotion, setup, heure, plan) ----------
  function coutCarte(D, Lx) {
    var G = [];
    function add(lab, X) { if (X.length < 2) return; var s = 0; X.forEach(function (x) { s += x.v; }); if (s < 0) G.push([lab, s, X.length]); }
    function grp(fn, lab) { var M = {}, O = []; Lx.forEach(function (x) { [].concat(fn(x) || []).forEach(function (v) { if (v === '' || v == null) return; if (!M[v]) { M[v] = []; O.push(v); } M[v].push(x); }); }); O.forEach(function (v) { add(lab(v), M[v]); }); }
    grp(function (x) { return noteDe(D, x.tr).er; }, function (v) { return t.coutErr(trErr(v)); });
    grp(function (x) { return noteDe(D, x.tr).em; }, function (v) { return t.coutEmo(trEmo(v)); });
    grp(function (x) { return noteDe(D, x.tr).se; }, function (v) { return t.coutSetup(trSetup(v)); });
    grp(function (x) { return String(heureParis(x.tr.t0)); }, function (v) { return t.coutHeure(v); });
    add(t.coutPlan, Lx.filter(function (x) { return noteDe(D, x.tr).pl === false; }));
    G.sort(function (a, b) { return a[1] - b[1]; });
    var sec = h('section', { class: 'jr-cout glass glow', 'aria-label': t.coutTitre }, h('h2', { class: 'jr-h2', text: t.coutTitre }));
    if (!G.length) sec.appendChild(h('p', { class: 'jr-fine', text: t.coutVide }));
    G.slice(0, 3).forEach(function (g) { sec.appendChild(h('div', { class: 'jr-cout-l' }, h('span', { text: g[0] }), h('b', { class: 'dn', text: usd(g[1]) }), h('span', { class: 'jr-fine', text: t.surN(g[2]) }))); });
    return sec;
  }

  // ---------- la semaine (lundi → dimanche) : ses chiffres et son bilan, sous le détail du jour ----------
  function semaineCarte(box, iso) {
    var lun = lundiDe(iso), dim = new Date(Date.parse(lun + 'T12:00:00Z') + 6 * 864e5).toISOString().slice(0, 10), m1 = lun.slice(0, 7), m2 = dim.slice(0, 7);
    var titre = t.semTitre(jourMois(lun)), sec = h('section', { class: 'jr-sem glass glow', 'aria-label': titre }, h('h2', { class: 'jr-h2', text: titre }));
    box.appendChild(sec);
    Promise.all([charger(m1), m2 !== m1 ? charger(m2) : null]).then(function (R) {
      var D1 = R[0]; if (!D1) return;
      var X = []; R.forEach(function (D) { if (D) liste(D, S.F).forEach(function (x) { if (x.j >= lun && x.j <= dim) X.push({ v: x.v, j: x.j, tr: x.tr, D: D }); }); });
      if (!X.length) sec.appendChild(h('p', { class: 'jr-fine', text: t.semVide }));
      else {
        var C = chiffres(X), jours = {}, errs = {};
        X.forEach(function (x) { jours[x.j] = (jours[x.j] || 0) + x.v; (noteDe(x.D, x.tr).er || []).forEach(function (e) { errs[e] = (errs[e] || 0) + 1; }); });
        var ds = Object.keys(jours).sort(function (a, b) { return jours[b] - jours[a]; }), e1 = Object.keys(errs).sort(function (a, b) { return errs[b] - errs[a]; })[0];
        var f = function (k, v, cls) { return h('div', { class: 'jr-f' }, h('span', { text: k }), h('b', { class: cls || '', text: v })); };
        sec.appendChild(h('div', { class: 'jr-fs' }, f(t.resultat, usd(C.tot), C.tot >= 0 ? 'up' : 'dn'), f('Trades', C.n + ' · ' + Math.round(C.win * 100) + (L === 'en' ? '%' : ' %')), f(t.esperance, usd(C.avg, true), C.avg >= 0 ? 'up' : 'dn')));
        sec.appendChild(h('p', { class: 'jr-fine', text: [t.meilleur + ' : ' + t.jours[dj(ds[0]).j].toLowerCase() + ' ' + usd(jours[ds[0]], true), ds.length > 1 ? t.pireJour + ' : ' + t.jours[dj(ds[ds.length - 1]).j].toLowerCase() + ' ' + usd(jours[ds[ds.length - 1]], true) : '', e1 ? t.errFreq(trErr(e1), errs[e1]) : ''].filter(Boolean).join(' · ') }));
      }
      var msg = h('span', { class: 'jr-fine jr-ok', role: 'status', 'aria-live': 'polite' });
      var ta = zoneTexte(t.semBilan, t.semPh, (D1.notes.w[lun] || {}).tx, 3000, 3, function () { return ((S.cache[m1] || D1).notes.w[lun] || {}).tx; }, function (v) {
        enFile(function () { return S.ctx.api('journal-note', { semaine: lun, tx: v }); }).then(function (r) {
          if (!r || !r.ok) return; var Cc = S.cache[r.mois || m1]; if (Cc) { Cc.notes = r.notes; Cc.notes.j = Cc.notes.j || {}; Cc.notes.t = Cc.notes.t || {}; Cc.notes.w = Cc.notes.w || {}; }
          msg.textContent = t.enregistre; setTimeout(function () { msg.textContent = ''; }, 1600);
        });
      });
      sec.appendChild(ta); sec.appendChild(msg);
    });
  }

  // ---------- le playbook : les setups et leurs règles, les erreurs qu'on tague et ce qu'elles coûtent ----------
  function playbookVue(el) {
    var mois = S.mois || aujourdhui().slice(0, 7); S.mois = mois; attendre(el);
    charger(mois).then(function (D) { if (!D) { rate(el); return; } dessinerPlaybook(el, D); });
  }
  function dessinerPlaybook(el, D) {
    el.textContent = '';
    var mois = D.mois, re = function () { dessinerPlaybook(el, D); }, Lx = liste(D, S.F);
    var PB = { s: (S.pb && Array.isArray(S.pb.s) ? S.pb.s : SETUPS.map(function (n) { return { n: n, r: [] }; })).map(function (x) { return { n: x.n, r: (x.r || []).slice() }; }), e: pbErreurs() };
    var msg = h('p', { class: 'jr-fine jr-ok', role: 'status', 'aria-live': 'polite' });
    var garder = function (puis) {
      return enFile(function () { return S.ctx.api('journal-playbook', { s: PB.s, e: PB.e }); }).then(function (r) {
        if (r && r.ok && r.pb) { S.pb = r.pb; msg.textContent = t.enregistre; setTimeout(function () { msg.textContent = ''; }, 1600); if (puis) puis(); }
        else msg.textContent = r && r.raison === 'trop_long' ? t.pbTropLong : t.pbPasGarde;
        return r;
      });
    };
    el.appendChild(h('section', { class: 'jr-tete' }, h('div', { class: 'jr-tete-g' },
      h('div', { class: 'jr-mois' }, h('button', { type: 'button', class: 'jr-fl', 'aria-label': t.moisPrec, onclick: function () { S.mois = moisDec(mois, -1); playbookVue(el); } }, '‹'), h('h1', { class: 'jr-h1', text: t.nav.playbook + ' · ' + moisNom(mois) }), h('button', { type: 'button', class: 'jr-fl', 'aria-label': t.moisSuiv, onclick: function () { S.mois = moisDec(mois, 1); playbookVue(el); } }, '›')),
      filtres(D, re))));
    if (!S.v13) { el.appendChild(h('section', { class: 'jr-vide glass' }, h('p', { text: t.pbBientot }))); return; }
    el.appendChild(h('p', { class: 'jr-pb-i', text: t.pbIntro }));
    // les setups
    var c1 = h('section', { class: 'jr-pb glass glow', 'aria-label': t.pbSetups }, h('h2', { class: 'jr-h2', text: t.pbSetups }), h('p', { class: 'jr-fine', text: t.pbSetupsAide }));
    if (!D.pro) c1.appendChild(h('p', { class: 'jr-fine' }, h('a', { href: 'formules.html' + (L === 'en' ? '?lang=en' : ''), text: t.pbPro })));
    PB.s.forEach(function (su) {
      var X = Lx.filter(function (x) { return noteDe(D, x.tr).se === su.n; }), C = chiffres(X);
      var sm = h('summary', null, h('b', { text: trSetup(su.n) }),
        h('span', { class: 'jr-fine', text: !X.length ? t.pbPasTrade : D.pro ? [t.trade(C.n), Math.round(C.win * 100) + (L === 'en' ? '%' : ' %'), t.esperance.toLowerCase() + ' ' + usd(C.avg, true)].join(' · ') : t.trade(C.n) }),
        X.length && D.pro ? h('b', { class: 'jr-pb-p ' + (C.tot >= 0 ? 'up' : 'dn'), text: usd(C.tot) }) : null);
      var ta = h('textarea', { class: 'jr-ta', rows: 3, placeholder: t.pbRegles, 'aria-label': t.pbReglesDe(su.n), maxlength: 2400 }); ta.value = su.r.join('\n');
      var lire = function () { return ta.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 12); }, tm;
      ta.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { tm = null; su.r = lire(); garder(); }, 1500); });
      ta.addEventListener('blur', function () { clearTimeout(tm); var r = lire(); if (r.join('\n') !== su.r.join('\n') || tm) { su.r = r; garder(); } tm = null; });
      var arme = false, del = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', title: t.pbRetirerAide, text: t.pbRetirer, onclick: function () {
        if (!arme) { arme = true; del.textContent = t.pbConfirmer(su.n); setTimeout(function () { arme = false; del.textContent = t.pbRetirer; }, 4000); return; }
        PB.s.splice(PB.s.indexOf(su), 1); garder(re);
      } });
      c1.appendChild(h('details', { class: 'jr-pb-s' }, sm, ta, h('div', { class: 'jr-pb-a' }, del)));
    });
    var in1 = h('input', { class: 'jr-in', type: 'text', maxlength: 40, placeholder: t.pbNouveau, 'aria-label': t.pbNouveau });
    c1.appendChild(h('form', { class: 'jr-pb-f', onsubmit: function (ev) { ev.preventDefault(); var v = in1.value.replace(/\s+/g, ' ').trim(); if (!v || PB.s.length >= 24 || PB.s.some(function (x) { return x.n.toLowerCase() === v.toLowerCase(); })) { in1.focus(); return; } PB.s.push({ n: v, r: [] }); garder(re); } }, in1, h('button', { type: 'submit', class: 'btn btn-ghost btn-sm', text: t.ajouter })));
    el.appendChild(c1);
    // les erreurs
    var c2 = h('section', { class: 'jr-pb glass glow', 'aria-label': t.pbErreurs }, h('h2', { class: 'jr-h2', text: t.pbErreurs }), h('p', { class: 'jr-fine', text: t.pbErreursAide }));
    PB.e.forEach(function (e) {
      var X = Lx.filter(function (x) { return (noteDe(D, x.tr).er || []).indexOf(e) >= 0; }), s = 0; X.forEach(function (x) { s += x.v; });
      c2.appendChild(h('div', { class: 'jr-pb-e' }, h('span', { text: trErr(e) }), h('span', { class: 'jr-fine', text: X.length ? t.pbFois(X.length) : '' }), h('b', { class: X.length ? (s >= 0 ? 'up' : 'dn') : '', text: X.length ? usd(s) : '' }),
        h('button', { type: 'button', class: 'jr-pb-x', 'aria-label': t.pbRetirerErr(e), title: t.pbRetirerErr(e), onclick: function () { PB.e.splice(PB.e.indexOf(e), 1); garder(re); } }, '×')));
    });
    var in2 = h('input', { class: 'jr-in', type: 'text', maxlength: 40, placeholder: t.pbNouvelle, 'aria-label': t.pbNouvelle });
    c2.appendChild(h('form', { class: 'jr-pb-f', onsubmit: function (ev) { ev.preventDefault(); var v = in2.value.replace(/\s+/g, ' ').trim(); if (!v || PB.e.length >= 30 || PB.e.some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) { in2.focus(); return; } PB.e.push(v); garder(re); } }, in2, h('button', { type: 'submit', class: 'btn btn-ghost btn-sm', text: t.ajouter })));
    el.appendChild(c2); el.appendChild(msg);
  }

  // ---------- la liste du journal ----------
  function journalListe(el) {
    var mois = S.mois || aujourdhui().slice(0, 7); S.mois = mois; attendre(el);
    charger(mois).then(function (D) {
      if (!D) { rate(el); return; }
      el.textContent = '';
      var re = function () { journalListe(el); };
      el.appendChild(h('section', { class: 'jr-tete' }, h('div', { class: 'jr-tete-g' },
        h('div', { class: 'jr-mois' }, h('button', { type: 'button', class: 'jr-fl', 'aria-label': t.moisPrec, onclick: function () { S.mois = moisDec(mois, -1); re(); } }, '‹'), h('h1', { class: 'jr-h1', text: t.nav.journal + ' · ' + moisNom(mois) }), h('button', { type: 'button', class: 'jr-fl', 'aria-label': t.moisSuiv, onclick: function () { S.mois = moisDec(mois, 1); re(); } }, '›')),
        filtres(D, re))));
      var Lx = liste(D, S.F), parJour = {}; Lx.forEach(function (x) { (parJour[x.j] = parJour[x.j] || []).push(x); });
      var jours = Object.keys(parJour).sort().reverse();
      if (!jours.length) { el.appendChild(h('section', { class: 'jr-vide glass' }, h('h2', { text: t.listeVide }), h('p', { text: t.videTxt }))); return; }
      var ul = h('ul', { class: 'jr-liste' });
      jours.forEach(function (j) {
        var c = chiffres(parJour[j]), nj = D.notes.j[j] || {};
        ul.appendChild(h('li', null, h('a', { class: 'jr-li glass', href: '#jour=' + j },
          h('span', { class: 'jr-li-j', text: jourLong(j) }), h('b', { class: 'jr-li-p ' + (c.tot >= 0 ? 'up' : 'dn'), text: usd(c.tot) }),
          h('span', { class: 'jr-fine', text: [t.trade(c.n), Math.round(c.win * 100) + ' %', nj.d ? t.discipline + ' ' + nj.d + '/5' : '', (nj.h || []).map(trEmo).join(', ')].filter(Boolean).join(' · ') }),
          (nj.tx || nj.bi || nj.ma || nj.de) ? h('span', { class: 'jr-li-n', text: nj.tx || nj.bi || nj.ma || nj.de }) : null)));
      });
      el.appendChild(ul);
    });
  }

  // ---------- partager ----------
  var CARTE = { per: 'mois' };
  function partagerVue(el) {
    attendre(el);
    var mois = aujourdhui().slice(0, 7);
    Promise.all([charger(mois), charger(moisDec(mois, -1))]).then(function (R) {
      var D = R[0]; if (!D) { rate(el); return; }
      dessinerPartage(el, D, R[1]);
    });
  }
  function dessinerPartage(el, D, Dprec) {
    el.textContent = '';
    var P = Object.assign({ on: false, dol: false, cal: true, crb: true, st: true, nt: false, nc: false, per: 'mois' }, (D.reglages && D.reglages.partage) || {});
    var lien = D.lien, msgL = h('span', { class: 'jr-fine', text: P.dol ? t.dolOn : t.dolOff });
    var enr = function (o) { return S.ctx.api('journal-reglages', { partage: o }).then(function (r) { if (r && r.ok) { D.reglages = r.reglages; lien = r.lien; D.lien = r.lien; Object.keys(S.cache).forEach(function (k) { if (S.cache[k] && S.cache[k].reglages) { S.cache[k].reglages = r.reglages; S.cache[k].lien = r.lien; } }); } return r; }); };
    var re = function () { dessinerPartage(el, D, Dprec); };
    el.appendChild(h('section', { class: 'jr-tete' }, h('div', { class: 'jr-tete-g' }, h('div', { class: 'jr-nav' }, pill('‹ ' + t.nav.dashboard, { href: '#dashboard' })), h('h1', { class: 'jr-h1', text: t.partTitre }), h('span', { class: 'jr-lab', text: t.partIntro }))));
    var gauche = h('section', { class: 'jr-pg glass glow', 'aria-label': t.voient }), droite = h('section', { class: 'jr-pd' });
    el.appendChild(h('div', { class: 'jr-p' }, gauche, droite));
    // le lien
    var lienTxt = h('span', { class: 'jr-lien', text: lien ? lien.replace(/^https:\/\//, '') : '—' });
    var bc = h('button', { type: 'button', class: 'btn btn-buy btn-sm', text: t.copier, disabled: !lien || !P.on, onclick: function () { try { navigator.clipboard.writeText(lien).then(function () { bc.textContent = t.copie; setTimeout(function () { bc.textContent = t.copier; }, 1600); }); } catch (e) { } } });
    gauche.appendChild(h('div', { class: 'jr-blk' }, h('span', { class: 'jr-k', text: t.tonLien }), h('div', { class: 'jr-lienrow' }, lienTxt, bc), lien && P.on ? h('a', { class: 'jr-fine', href: lien, target: '_blank', rel: 'noopener', text: t.ouvrirPage }) : null));
    gauche.appendChild(interrupteur(t.lienActif, t.lienActifAide, P.on, function (v) { P.on = v; enr({ on: v, dol: P.dol, cal: P.cal, crb: P.crb, st: P.st, nt: P.nt, nc: P.nc, per: P.per }).then(re); }));
    gauche.appendChild(h('div', { class: 'jr-blk' }, h('span', { class: 'jr-k', text: t.periode }), seg([['mois', t.ceMois], ['semaine', t.cetteSemaine], ['tout', t.depuisDebut]], P.per, function (v) { P.per = v; enr({ per: v }).then(re); }, t.periode)));
    var bl = h('div', { class: 'jr-blk' }, h('span', { class: 'jr-k', text: t.voient }));
    t.tg.forEach(function (x) { bl.appendChild(interrupteur(x[1], x[2], !!P[x[0]], function (v) { P[x[0]] = v; var o = {}; o[x[0]] = v; enr(o).then(re); })); });
    gauche.appendChild(bl); gauche.appendChild(msgL);
    // la carte
    var data = carteDonnees(D, Dprec, P);
    var cv = carteDom(data, P);
    droite.appendChild(cv);
    var msgI = h('span', { class: 'jr-fine', role: 'status', 'aria-live': 'polite' });
    droite.appendChild(h('div', { class: 'jr-act' },
      h('button', { type: 'button', class: 'jr-pill', text: t.telecharger, onclick: function () { carteImage(data, P).then(function (c) { var a = h('a', { href: c.toDataURL('image/png'), download: 'omegga-' + (D.pseudo || 'journal').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png' }); document.body.appendChild(a); a.click(); a.remove(); }); } }),
      window.ClipboardItem ? h('button', { type: 'button', class: 'jr-pill', text: t.copierImg, onclick: function () { carteImage(data, P).then(function (c) { c.toBlob(function (b) { try { navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { msgI.textContent = t.imgCopiee; }); } catch (e) { } }); }); } }) : null));
    droite.appendChild(h('span', { class: 'jr-fine', text: t.imgNote })); droite.appendChild(msgI);
  }
  function interrupteur(lab, aide, on, fn) {
    var b = h('button', { type: 'button', role: 'switch', class: 'jr-tg', 'aria-checked': on ? 'true' : 'false', onclick: function () { fn(!on); } },
      h('span', { class: 'jr-tg-t' }, h('span', { text: lab }), aide ? h('span', { class: 'jr-fine', text: aide }) : null), h('span', { class: 'jr-sw' + (on ? ' on' : '') }, h('span')));
    return b;
  }
  // les chiffres de la carte (le mois, la semaine ou les deux derniers mois chargés pour « depuis le début »)
  function carteDonnees(D, Dprec, P) {
    var F = { compte: 'tous', demo: false }, auj = aujourdhui(), dd = new Date(auj + 'T12:00:00Z'), lundi = new Date(dd.getTime() - ((dd.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
    var tous = liste(D, F).concat(Dprec ? liste(Dprec, F) : []), Lx, titre, semaines;
    if (P.per === 'semaine') { Lx = tous.filter(function (x) { return x.j >= lundi; }); titre = t.semaineDu(dj(lundi).n + ' ' + t.mois[dj(lundi).m].toLowerCase()); semaines = [[0, 1, 2, 3, 4].map(function (k) { return new Date(Date.parse(lundi + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10); })]; }
    else if (P.per === 'tout') { Lx = tous; var j0 = Lx.length ? Lx[0].j : auj; titre = t.depuisLe(dj(j0).n + ' ' + t.mois[dj(j0).m].toLowerCase()); semaines = null; }
    else {
      Lx = liste(D, F); titre = moisNom(D.mois) + ' ' + D.mois.slice(0, 4);
      var p = D.mois.split('-').map(Number), pr = new Date(Date.UTC(p[0], p[1] - 1, 1)), d0 = new Date(pr.getTime() - ((pr.getUTCDay() + 6) % 7) * 864e5); semaines = [];
      for (var w = 0; w < 6; w++) { var lu = new Date(d0.getTime() + w * 7 * 864e5); if (lu.getUTCMonth() !== p[1] - 1 && lu.getTime() > pr.getTime()) break; semaines.push([0, 1, 2, 3, 4].map(function (k) { var x = new Date(lu.getTime() + k * 864e5); return x.getUTCMonth() === p[1] - 1 ? x.toISOString().slice(0, 10) : null; })); }
    }
    var C = chiffres(Lx), parJour = {}; Lx.forEach(function (x) { parJour[x.j] = (parJour[x.j] || 0) + x.v; });
    var cum = 0, courbeP = Object.keys(parJour).sort().map(function (j) { cum += parJour[j]; return cum; });
    var verts = Object.keys(parJour).filter(function (j) { return parJour[j] > 0; }).length;
    return { titre: titre, C: C, taille: D.taille, parJour: parJour, semaines: semaines, courbe: courbeP, verts: verts, nbJours: Object.keys(parJour).length, pseudo: D.pseudo || '' };
  }
  function montant(v, P, tl, court) { return P.dol || !tl ? (P.dol ? usd(v, court) : '—') : pc(v / tl * 100); }
  function carteDom(d, P) {
    var C = d.C, tl = d.taille;
    var big = P.dol ? usd(C.tot) : tl ? pc(C.tot / tl * 100) : '—';
    var card = h('div', { class: 'jr-card glass' },
      h('div', { class: 'jr-card-h' }, h('span', { class: 'jr-card-l' }, h('span', { class: 'jr-om', 'aria-hidden': 'true', text: 'Ω' }), 'omegga'), h('span', { class: 'jr-fine', text: d.pseudo })),
      h('div', { class: 'jr-card-t' }, h('span', { class: 'jr-fine', text: d.titre }), h('span', { class: 'jr-card-big', text: big }), h('span', { class: 'jr-fine', text: P.dol ? (tl ? t.soit(pc(C.tot / tl * 100)) : '') : t.masques })),
      h('div', { class: 'jr-card-s' },
        h('div', null, h('b', { text: C.win === null ? '—' : Math.round(C.win * 100) + ' %' }), h('span', { text: t.winrate })),
        h('div', null, h('b', { text: String(C.n) }), h('span', { text: 'Trades' })),
        d.semaines ? h('div', null, h('b', { text: t.sur(d.verts, d.nbJours) }), h('span', { text: t.verts })) : null));
    if (P.cal && d.semaines) {
      var cal = h('div', { class: 'jr-card-cal' + (d.semaines.length === 1 ? ' grand' : '') });
      d.semaines.forEach(function (w) { var r = h('div', { class: 'jr-card-r' }); w.forEach(function (j) { if (!j) { r.appendChild(h('span', { class: 'jr-cc out' })); return; } var v = d.parJour[j]; r.appendChild(h('span', { class: 'jr-cc' + (v === undefined ? '' : v >= 0 ? ' up' : ' dn') }, h('span', { text: String(dj(j).n) }), v !== undefined ? h('b', { text: montant(v, P, tl, true) }) : null)); }); cal.appendChild(r); });
      card.appendChild(cal);
    }
    if (P.crb && d.courbe.length > 1) {
      var mx = Math.max.apply(null, d.courbe.concat([0])), mn = Math.min.apply(null, d.courbe.concat([0])), sp = mx - mn || 1, st = 360 / (d.courbe.length - 1);
      var pts = d.courbe.map(function (c, i) { return (10 + i * st).toFixed(1) + ',' + (50 - (c - mn) / sp * 44).toFixed(1); }).join(' ');
      var g = s('linearGradient', { id: 'jrsg', x1: 0, x2: 1 }); g.appendChild(s('stop', { offset: 0, 'stop-color': '#9C88D6' })); g.appendChild(s('stop', { offset: 1, 'stop-color': '#F4A6C8' }));
      card.appendChild(s('svg', { viewBox: '0 0 380 56', class: 'jr-card-c', 'aria-hidden': 'true' }, s('defs', {}, g), s('polyline', { fill: 'none', stroke: 'url(#jrsg)', 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', points: pts })));
    }
    card.appendChild(h('span', { class: 'jr-card-f', text: t.journalTenu }));
    return card;
  }
  // la même carte en image (1080 × 1350), dessinée sur un canvas
  function carteImage(d, P) {
    var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var pret = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 150px Inter'), document.fonts.load('600 40px Inter')]).catch(function () { }) : Promise.resolve();
    return pret.then(function () {
      var F = function (w, sz) { return w + ' ' + sz + 'px Inter, system-ui, sans-serif'; };
      x.fillStyle = '#0B0A0F'; x.fillRect(0, 0, W, H);
      var rg = x.createRadialGradient(140, 0, 0, 140, 0, 900); rg.addColorStop(0, 'rgba(156,136,214,.45)'); rg.addColorStop(1, 'rgba(156,136,214,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
      var rg2 = x.createRadialGradient(W, H, 0, W, H, 800); rg2.addColorStop(0, 'rgba(244,166,200,.28)'); rg2.addColorStop(1, 'rgba(244,166,200,0)'); x.fillStyle = rg2; x.fillRect(0, 0, W, H);
      var C = d.C, tl = d.taille, m = 84, y = 120;
      x.fillStyle = G; x.font = F(700, 46); x.fillText('Ω', m, y); x.fillStyle = '#F2ECF5'; x.font = F(700, 40); x.fillText('omegga', m + 52, y - 2);
      x.textAlign = 'right'; x.fillStyle = '#B1A6BC'; x.font = F(500, 34); x.fillText(d.pseudo, W - m, y - 2); x.textAlign = 'left';
      y = 230; x.fillStyle = '#B1A6BC'; x.font = F(500, 36); x.fillText(d.titre, m, y);
      var big = P.dol ? usd(C.tot) : tl ? pc(C.tot / tl * 100) : '—', lg = x.createLinearGradient(m, 0, m + 800, 0); lg.addColorStop(0, '#C9B6EC'); lg.addColorStop(.55, '#F4A6C8'); lg.addColorStop(1, '#FBE6F0');
      y = 390; x.fillStyle = lg; x.font = F(800, 150); x.fillText(big, m - 6, y);
      y = 450; x.fillStyle = '#9C91A8'; x.font = F(500, 32); x.fillText(P.dol ? (tl ? t.soit(pc(C.tot / tl * 100)) : '') : t.masques, m, y);
      y = 560; var cols = [[C.win === null ? '—' : Math.round(C.win * 100) + ' %', t.winrate], [String(C.n), 'Trades']]; if (d.semaines) cols.push([t.sur(d.verts, d.nbJours), t.verts]);
      cols.forEach(function (k, i) { x.fillStyle = '#F2ECF5'; x.font = F(700, 54); x.fillText(k[0], m + i * 280, y); x.fillStyle = '#9C91A8'; x.font = F(500, 28); x.fillText(k[1], m + i * 280, y + 42); });
      y = 660;
      if (P.cal && d.semaines) {
        var gw = (W - 2 * m - 4 * 14) / 5, gh = d.semaines.length === 1 ? 150 : Math.max(58, Math.min(84, (H - 150 - y - (P.crb && d.courbe.length > 1 ? 110 : 0)) / d.semaines.length - 12));
        d.semaines.forEach(function (w, r) {
          w.forEach(function (j, k) {
            var X = m + k * (gw + 14), Y = y + r * (gh + 12); if (!j) return; var v = d.parJour[j];
            x.fillStyle = v === undefined ? 'rgba(255,255,255,.05)' : v >= 0 ? 'rgba(244,166,200,.22)' : 'rgba(179,164,230,.22)';
            rr(x, X, Y, gw, gh, 18); x.fill();
            x.fillStyle = '#9C91A8'; x.font = F(500, 22); x.fillText(String(dj(j).n), X + 14, Y + 28);
            if (v !== undefined) { x.fillStyle = v >= 0 ? G : V; x.font = F(700, d.semaines.length === 1 ? 38 : 24); x.fillText(montant(v, P, tl, true), X + 14, Y + gh - 12); }
          });
        });
        y += d.semaines.length * (gh + 12) + 30;
      }
      if (P.crb && d.courbe.length > 1) {
        var mx = Math.max.apply(null, d.courbe.concat([0])), mn = Math.min.apply(null, d.courbe.concat([0])), sp = mx - mn || 1, cw = W - 2 * m, chh = Math.max(60, Math.min(220, H - 150 - y));
        var lg2 = x.createLinearGradient(m, 0, W - m, 0); lg2.addColorStop(0, '#9C88D6'); lg2.addColorStop(1, '#F4A6C8');
        x.strokeStyle = lg2; x.lineWidth = 6; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath();
        d.courbe.forEach(function (v, i) { var X = m + i * cw / (d.courbe.length - 1), Y = y + chh - (v - mn) / sp * chh; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.stroke();
      }
      x.fillStyle = '#786E83'; x.font = F(500, 28); x.fillText(t.journalTenu, m, H - 70);
      return c;
    });
  }
  function rr(x, X, Y, w, hh, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + hh, r); x.arcTo(X + w, Y + hh, X, Y + hh, r); x.arcTo(X, Y + hh, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

  // ---------- réglages (page Profil) ----------
  function reglages(el) {
    var mois = aujourdhui().slice(0, 7);
    charger(mois).then(function (D) {
      if (!D) return;
      var R = D.reglages || {}, carte = h('section', { class: 'cpt-c glass cpt-wide jr-reg' }, h('h2', { text: t.regTitre }));
      carte.appendChild(interrupteur(t.recap, t.recapAide, R.recap !== false, function (v) { S.ctx.api('journal-reglages', { recap: v }).then(function (r) { if (r && r.ok) { D.reglages = r.reglages; el.textContent = ''; reglages(el); } }); }));
      // comptes
      carte.appendChild(h('h3', { text: t.mesComptes })); carte.appendChild(h('p', { class: 'cpt-txt', text: t.mesComptesAide }));
      var cs = Object.keys(D.comptes).filter(function (a) { return a !== 'cdemo'; }).sort(), msg = h('p', { class: 'cpt-msg', role: 'status' });
      if (!cs.length) carte.appendChild(h('p', { class: 'cpt-txt', text: t.aucunCompte }));
      cs.forEach(function (a) {
        var r = (R.comptes || {})[a] || {}, nom = h('input', { class: 'jr-in', type: 'text', maxlength: 40, value: r.nom || '', placeholder: (D.comptes[a] && D.comptes[a].n) || a, 'aria-label': t.mesComptes + ' ' + ((D.comptes[a] && D.comptes[a].n) || a) });
        var st = h('select', { class: 'jr-sel', 'aria-label': t.statut[''] }); Object.keys(t.statut).forEach(function (k) { st.appendChild(h('option', { value: k, text: t.statut[k] })); }); st.value = r.statut || '';
        var save = function () { var o = {}; o[a] = { nom: nom.value.trim(), statut: st.value || null }; S.ctx.api('journal-reglages', { comptes: o }).then(function (x) { if (x && x.ok) { Object.keys(S.cache).forEach(function (k) { if (S.cache[k] && S.cache[k].reglages) S.cache[k].reglages = x.reglages; }); msg.className = 'cpt-msg ok'; msg.textContent = t.enregistre; } }); };
        nom.addEventListener('change', save); st.addEventListener('change', save);
        carte.appendChild(h('div', { class: 'jr-cpt' }, h('span', { class: 'jr-fine', text: (D.comptes[a] && D.comptes[a].n) || a }), nom, st));
      });
      carte.appendChild(msg);
      // objectifs (Pro)
      carte.appendChild(h('h3', { text: t.objTitre + (D.pro ? '' : ' · Pro') })); carte.appendChild(h('p', { class: 'cpt-txt', text: t.objAide }));
      var O = R.obj || {}, mt = h('input', { class: 'jr-in', type: 'number', min: 1, max: 200, value: O.maxTrades || '', disabled: !D.pro, 'aria-label': t.objTrades }), pm = h('input', { class: 'jr-in', type: 'number', min: 1, value: O.perteMax || '', disabled: !D.pro, 'aria-label': t.objPerte }), mo = h('p', { class: 'cpt-msg', role: 'status' });
      carte.appendChild(h('div', { class: 'jr-obj' }, h('label', null, h('span', { class: 'jr-k', text: t.objTrades }), mt), h('label', null, h('span', { class: 'jr-k', text: t.objPerte }), pm),
        h('button', { type: 'button', class: 'btn btn-ghost btn-sm', disabled: !D.pro, text: t.enregistrer, onclick: function () { S.ctx.api('journal-reglages', { obj: { maxTrades: +mt.value || null, perteMax: +pm.value || null } }).then(function (x) { if (x && x.ok) { Object.keys(S.cache).forEach(function (k) { if (S.cache[k] && S.cache[k].reglages) S.cache[k].reglages = x.reglages; }); mo.className = 'cpt-msg ok'; mo.textContent = t.enregistre; } }); } })));
      carte.appendChild(mo);
      el.appendChild(carte);
    });
  }

  // ---------- l'entrée depuis compte.js ----------
  // ctx = { api(route, corps) → Promise, L }
  OJ.init = function (ctx) { S.ctx = ctx; L = ctx.L === 'en' ? 'en' : 'fr'; t = TX[L]; };
  OJ.nav = function () { return t.nav; };
  OJ.vue = function (quoi, el, arg) {
    el.setAttribute('data-jr', '');
    if (quoi === 'jour') jourVue(el, arg); else if (quoi === 'journal') journalListe(el); else if (quoi === 'playbook') playbookVue(el); else if (quoi === 'partager') partagerVue(el); else if (quoi === 'reglages') reglages(el); else dashboard(el);
  };
  OJ.oublier = function () { S.cache = {}; S.sel = {}; S.pb = null; S.v13 = false; };

  // ---------- la page publique (omegga.app/p/?<lien>) ----------
  OJ.publique = function (root, api, lang) {
    L = lang === 'en' ? 'en' : 'fr'; t = TX[L];
    var slug = (location.search.slice(1).split('&').filter(function (x) { return x && x.indexOf('=') < 0; })[0] || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    root.textContent = ''; root.appendChild(h('p', { class: 'cpt-info', text: t.chargement }));
    fetch(api + '/v1/p/' + encodeURIComponent(slug)).then(function (r) { return r.json(); }).then(function (d) {
      root.textContent = '';
      if (!d || !d.ok) { root.appendChild(h('section', { class: 'jr-vide glass' }, h('h1', { class: 'jr-h1', text: d && d.raison === 'ferme' ? t.pub.ferme : t.pub.inconnu }), h('a', { class: 'btn btn-buy', href: '../', text: t.pub.omegga }))); return; }
      document.title = t.pub.titre(d.pseudo || 'Omegga') + ' · Omegga';
      var D = { jours: {}, comptes: {}, notes: { j: (d.notes && d.notes.j) || {}, t: {} }, reglages: { comptes: {} }, taille: null, pro: true, mois: d.mois };
      Object.keys(d.jours || {}).forEach(function (j) { D.jours[j] = d.jours[j].map(function (x) { return { i: x.i, a: 'c', s: x.s, d: x.d, q: x.q || 1, e: x.e, x: x.x, t0: x.t0, t1: x.t1, p: d.dol ? x.p : x.pc || (x.g || 0) * 1e-6, cp: [] }; }); });
      var F = { compte: 'tous', demo: false }, Lx = liste(D, F), C = chiffres(Lx), unite = function (v) { return d.dol ? usd(v) : pc(v); };
      var ph = d.photo ? h('img', { class: 'jr-pub-ph', src: d.photo, alt: '' }) : h('span', { class: 'jr-pub-ph jr-pub-in', text: String(d.pseudo || '?').slice(0, 2).toUpperCase() });
      var titre = d.per === 'semaine' ? t.cetteSemaine : d.per === 'tout' ? t.depuisDebut : moisNom(d.mois) + ' ' + d.mois.slice(0, 4);
      root.appendChild(h('section', { class: 'jr-tete' }, h('div', { class: 'jr-tete-g' }, h('div', { class: 'jr-pub-id' }, ph, h('span', { class: 'jr-lab', text: d.pseudo || '' })), h('h1', { class: 'jr-h1', text: titre })),
        h('div', { class: 'jr-tete-d' }, h('span', { class: 'jr-big ' + (C.tot >= 0 ? 'up' : 'dn'), text: C.n ? unite(C.tot) : '—' }), h('span', { class: 'jr-lab', text: d.dol ? '' : t.masques }))));
      root.appendChild(h('section', { class: 'jr-kpi pub glass glow' },
        h('div', null, h('span', { class: 'jr-big', text: C.win === null ? '—' : Math.round(C.win * 100) + ' %' }), h('span', { class: 'jr-lab', text: t.winrate })),
        h('div', null, h('span', { class: 'jr-big', text: String(C.n) }), h('span', { class: 'jr-lab', text: 'Trades' })),
        h('div', null, h('span', { class: 'jr-big', text: C.pf === null ? '—' : C.pf === Infinity ? '∞' : nb(C.pf, 2) }), h('span', { class: 'jr-lab', text: t.pf })),
        h('div', null, h('span', { class: 'jr-big', text: String(Object.keys(d.jours || {}).length) }), h('span', { class: 'jr-lab', text: L === 'en' ? 'Trading days' : 'Jours tradés' }))));
      PCT = !d.dol;
      if (d.cal && d.per === 'mois') root.appendChild(calendrierPublic(D, Lx));
      if (d.crb || d.st) { S.onglet = d.crb ? 'courbe' : 'sessions'; S.pub = { crb: d.crb, st: d.st }; root.appendChild(statsPanneau(D, Lx)); }
      root.appendChild(h('div', { class: 'jr-act' }, h('a', { class: 'btn btn-buy', href: '../', text: t.pub.omegga }), h('a', { class: 'jr-pill', href: '../classement.html', text: t.pub.classement })));
    }).catch(function () { root.textContent = ''; root.appendChild(h('p', { class: 'cpt-info', text: t.erreur })); });
  };
  // la page publique se dessine toute seule
  var PR = document.querySelector('[data-jr-public]');
  if (PR) { var lg = new URLSearchParams(location.search).get('lang'); try { lg = lg || localStorage.getItem('omegga-lang'); } catch (e) { } OJ.publique(PR, PR.getAttribute('data-api'), lg); }
  function calendrierPublic(D, Lx) { var c = calendrier(D, Lx, null); [].forEach.call(c.querySelectorAll('a.jr-day'), function (a) { var sp = h('span', { class: a.className, style: a.getAttribute('style') }); while (a.firstChild) sp.appendChild(a.firstChild); a.replaceWith(sp); }); return c; }
})();
