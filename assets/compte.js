/* Omegga : « Mon compte » sur omegga.app (07/12). Connexion par mail + mot de passe ; création depuis le lien du mail (#creer=…) ou avec sa clé ;
   mot de passe oublié (#mdp=…) ; tableau de bord : clés, pseudo du classement, changer de PC, stats. Français et anglais (?lang=en).
   Tout passe par le serveur d'Omegga (/v1/compte/*). La session est gardée dans ce navigateur ; rien de ce que renvoie le serveur n'est inséré comme HTML. */
(function () {
  'use strict';
  var root = document.querySelector('[data-compte]'); if (!root) return;
  var API = root.getAttribute('data-api') + '/v1/compte/';
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } } };
  var q = new URLSearchParams(location.search);
  var L = q.get('lang') === 'en' || q.get('lang') === 'fr' ? q.get('lang') : (store.get('omegga-lang') || 'fr');
  var session = store.get('omegga-session'), compte = null, vue = null, jeton = null;
  var retour = q.get('retour'); if (!/^(boutique|vendeur)\.html(#[a-z0-9._%-]{1,80})?$/i.test(retour || '')) retour = null;

  var TX = {
    fr: {
      titre: 'Mon compte', connexion: 'Se connecter', email: 'Adresse mail', mdp: 'Mot de passe', mdp8: 'Au moins 8 caractères', voir: 'Voir', cacher: 'Cacher',
      oublie: 'Mot de passe oublié ?', pasDeCompte: 'Pas encore de compte ?', pasDeCompteTxt: 'Colle ta clé de licence : on t’envoie par mail le lien pour créer ton compte.',
      cle: 'Ta clé de licence', clePh: 'Colle ta clé ici', envoyerLien: 'Recevoir le lien', emailSiBeso: 'Ton adresse mail', emailSiBesoTxt: 'Ta clé n’est pas liée à une adresse : dis-nous où envoyer le lien.',
      lienParti: function (a) { return 'C’est parti : regarde ta boîte mail (' + a + '). Le lien marche 30 jours.'; },
      creerTitre: 'Crée ton compte.', creerTxt: 'Choisis ton pseudo et ton mot de passe. Tu te connecteras avec cette adresse :', pseudo: 'Ton pseudo', pseudoAide: 'Le même partout : dans Omegga et au classement. 3 à 20 caractères.',
      pseudoActuel: function (p) { return 'Ton pseudo actuel au classement : ' + p + '.'; }, creer: 'Créer mon compte',
      existeTxt: 'Tu as déjà un compte avec cette adresse : connecte-toi, et ta nouvelle clé y sera ajoutée.',
      oublieTitre: 'Mot de passe oublié.', oublieTxt: 'Indique ton adresse : si un compte existe, on t’envoie un lien pour en choisir un nouveau. Il marche 1 heure.', recevoir: 'Recevoir le lien', oublieOk: 'Si un compte existe avec cette adresse, le mail est parti. Regarde aussi tes spams.',
      nouveauTitre: 'Nouveau mot de passe.', nouveau: 'Nouveau mot de passe', valider: 'Valider', retour: 'Retour à la connexion',
      salut: function (p) { return p ? 'Salut, ' + p + '.' : 'Ton compte.'; }, deconnexion: 'Se déconnecter',
      cles: 'Mes clés', aucuneCle: 'Aucune clé dans ton compte pour l’instant.', ajouterCle: 'Ajouter une clé', ajouter: 'Ajouter',
      afficher: 'Afficher', masquer: 'Masquer', copier: 'Copier', copie: 'Copiée', telecharger: 'Télécharger Omegga', gerer: 'Gérer mon abonnement', retirer: 'Retirer du compte',
      pcs: function (n, m) { return n === null || n === undefined ? '' : 'PC reliés : ' + n + ' sur ' + m; }, fin: function (d) { return 'Jusqu’au ' + d; },
      changerPc: 'Changer de PC', changerPcTxt: 'Tous les PC reliés à cette clé seront libérés : tu actives ensuite Omegga sur le nouveau. Possible 3 fois par 30 jours.', confirmer: 'Oui, libérer mes PC', annuler: 'Annuler', pcLibres: 'C’est fait : lance Omegga sur ton nouveau PC.',
      retirerTxt: 'La clé reste valable : elle n’est simplement plus dans ce compte.', retiree: 'Clé retirée du compte.',
      monPseudo: 'Mon pseudo', enregistrer: 'Enregistrer', pseudoOk: 'Pseudo enregistré : Omegga le reprend tout seul au prochain envoi.',
      stats: 'Mes stats', semaine: 'Cette semaine', mois: 'Ce mois-ci', tout: 'Depuis le début', rang: function (r, n) { return (r === 1 ? '1er' : r + 'e') + ' sur ' + n; },
      pasClasse: function (n) { return n > 0 ? 'Pas encore classé : encore ' + n + ' trade' + (n > 1 ? 's' : '') : 'Pas encore classé'; }, gagnants: 'Gagnants', trades: 'Trades', voirClassement: 'Voir le classement',
      statsVide: 'Tes chiffres arrivent depuis Omegga dès que tu trades avec un compte réel.',
      photoAjouter: 'Ajouter une photo', photoChanger: 'Changer ma photo', photoRetirer: 'Retirer ma photo', photoEnvoi: 'Envoi de la photo…', photoOk: 'Photo enregistrée : elle apparaît au classement.', photoRetiree: 'Photo retirée.',
      decoNote: 'Ta bannière et ton cadre se choisissent dans Omegga : Profil → Mes bannières, puis Mes cadres d’avatar.',
      dcBan: 'Changer ma bannière', dcCad: 'Changer mon cadre', dcBanT: 'Ta bannière', dcCadT: 'Ton cadre', dcBanS: 'Elle habille ta place au classement et tes cartes de partage.', dcCadS: 'Il entoure ta photo, ici, au classement et dans Omegga.', dcOk: 'Enregistré. Omegga le reprend tout seul, et le classement change dans les 2 minutes.', dcVerr: 'À débloquer avec tes trades', dcFermer: 'Fermer', dcNb: function (n, m) { return n + ' sur ' + m + ' débloqués'; }, dcCadre: function (n) { return 'Se débloque avec la bannière « ' + n + ' ».'; }, dcVide: 'Ouvre Omegga une fois avec la dernière mise à jour : ce que tu as débloqué apparaîtra ici, et tu pourras choisir depuis le site.', fondateur: function (n) { return n === 0 ? 'Créateur d’Omegga' : 'Fondateur n°\u00A0' + n; },
      frB: 'Changer de formule', frT: 'Changer de formule', frCharge: 'Lecture de ton abonnement…', frMois: ' par mois', frAn: ' par an', frMoisC: '/mois', frAnC: '/an',
      frTu: function (f, p) { return 'Tu as la formule ' + f + ', ' + p + '.'; }, frPro: function (d) { return 'Prochain paiement le ' + d + '.'; }, frEssaiFin: function (d) { return 'Ton essai gratuit finit le ' + d + '.'; }, frComparer: 'Comparer les formules',
      frPlus: { pro: 'Tout Basic, plus Delta Clash, absorption, heatmap, LVN, Flow Zones, la page Macro, le Créateur, le replay et les options avec ton Vexity Pro.', max: 'Tout Pro, plus Swing Flow, Mes stats et jusqu’à 6 mois d’historique.' },
      frMoins: { basic: 'L’order flow de base, le trading et le copieur. Tu n’auras plus Delta Clash, l’absorption, la heatmap, le Créateur, le replay ni les options.', pro: 'Tout sauf Swing Flow, Mes stats et l’historique au-delà de 2 mois.' },
      frNow: 'Maintenant, je paie la différence', frLater: 'Au prochain paiement, rien à payer aujourd’hui', frDown: function (d) { return 'Passer à cette formule le ' + d; }, frTrial: 'Continuer mon essai avec cette formule',
      frConf: function (f) { return 'Passer en ' + f; }, frAuj: 'Aujourd’hui', frEnsuite: 'Ensuite', frRien: 'Rien à payer', frEnviron: function (p) { return 'Environ ' + p; }, frDes: function (p, d) { return p + ', à partir du ' + d; },
      frNote: function (m) { return 'C’est la différence de prix pour les jours qui restent, débitée sur ta carte enregistrée chez Whop. Le montant exact est calculé au moment du paiement, à quelques centimes près, et ne dépasse jamais ' + m + '.'; },
      frRetr: 'En payant, tu demandes l’accès tout de suite et tu renonces au délai de rétractation de 14 jours pour ce complément.', frCle: 'Ta clé et tes réglages ne changent pas.', frGarde: function (f, d) { return 'Tu gardes ' + f + ' jusqu’au ' + d + '. Tu peux annuler ce changement avant.'; },
      frPayer: function (f) { return 'Payer et passer en ' + f; }, frValider: 'Valider le changement', frRetour: 'Retour', frAttente: 'Paiement en cours chez Whop…', frOk: function (f) { return 'C’est fait : tu as la formule ' + f + '.'; }, frOkTxt: 'Ferme puis rouvre Quantower (ou MotiveWave) et Omegga pour l’avoir tout de suite. Sinon, elle arrive toute seule en moins de 6 heures.',
      frPrevu: function (f, d) { return 'Tu passes en ' + f + ' le ' + d + '.'; }, frAnnuler: 'Annuler ce changement', frAnnule: 'Changement annulé : tu gardes ta formule.', frRefus: function (f) { return 'Ta banque n’a pas accepté le paiement. Rien n’a changé, tu as toujours ' + f + '. Tu peux réessayer, changer de carte avec « Gérer mon abonnement », ou choisir « au prochain paiement ».'; },
      frLong: 'Le paiement prend plus de temps que prévu. Rien à refaire : reviens sur cette page dans quelques minutes.', frAutre: { 30: 'Passer à un abonnement à l’année demande un nouvel achat : ouvre un ticket sur le Discord.', 365: 'Passer à un abonnement au mois demande un nouvel achat à la fin de ton année.' }, frRienPossible: 'Ton prochain paiement est trop proche : reviens juste après.',
      monCompte: 'Mon compte', langue: 'Langue', changerMdp: 'Changer de mot de passe', ancien: 'Mot de passe actuel', mdpOk: 'Mot de passe changé.',
      supprimer: 'Supprimer mon compte', supprimerTxt: 'Ton compte est effacé (adresse, mot de passe, pseudo réservé). Tes clés et ton abonnement Whop ne changent pas.', supprimerOk: 'Ton compte est supprimé.',
      formules: { basic: 'Basic', pro: 'Pro', max: 'Max', beta: 'Bêta' },
      statuts: { active: 'Actif', trialing: 'Essai en cours', past_due: 'Paiement en attente', completed: 'Payé', canceled: 'Annulé', expired: 'Terminé', invalide: 'Clé invalide', inconnu: 'État inconnu pour l’instant' },
      err: {
        identifiants: 'Adresse mail ou mot de passe incorrect.', trop_d_essais: 'Trop d’essais : réessaie dans 15 minutes.', trop_de_demandes: 'Trop de demandes d’affilée : réessaie dans un moment.',
        mdp_court: 'Le mot de passe doit faire au moins 8 caractères.', pseudo: 'Ce pseudo n’est pas possible : 3 à 20 caractères (lettres, chiffres, espace, point, tiret, _), sans « Omegga », « admin »…',
        pseudo_pris: 'Ce pseudo est déjà pris : choisis-en un autre.', lien_perime: 'Ce lien ne marche plus : il a expiré ou a déjà servi.', compte_existe: 'Un compte existe déjà avec cette adresse : connecte-toi.',
        cle_inconnue: 'Cette clé n’existe pas. Recopie-la depuis Whop, sans espace avant ou après.', autre_produit: 'Cette clé ne correspond pas à Omegga.',
        deja_relie: 'Cette clé est déjà reliée à un compte. Connecte-toi, ou fais « Mot de passe oublié ».', email_requis: 'Indique ton adresse mail : on t’y envoie le lien.',
        mail_indisponible: 'L’envoi du mail ne marche pas pour l’instant. Réessaie dans quelques minutes, ou écris-nous sur le Discord.', whop_indisponible: 'Whop ne répond pas : réessaie dans quelques minutes.',
        verrouille: 'Tu ne l’as pas encore débloqué.', deco_omegga: 'Ouvre Omegga une fois avec la dernière mise à jour, puis reviens ici.',
        image: 'Ce fichier n’est pas une image (JPEG, PNG ou WebP).', image_lourde: 'Cette image est trop lourde.', photo_bloquee: 'Ta photo a été retirée par l’équipe d’Omegga : tu ne peux plus en mettre. Écris-nous sur le Discord si c’est une erreur.',
        arret: 'Ton abonnement est réglé pour s’arrêter. Reprends-le d’abord avec « Gérer mon abonnement ».', paiement_attente: 'Ton dernier paiement n’est pas passé. Règle-le d’abord avec « Gérer mon abonnement ».', abonnement_inactif: 'Cet abonnement est terminé.', en_cours: 'Un paiement est en cours : reviens dans quelques minutes.', pas_encore: 'Le changement de formule arrive bientôt. En attendant, ouvre un ticket sur le Discord.', formule_a_part: 'Cette clé a une formule à part : ouvre un ticket sur le Discord.', deja_prevu: 'Un changement est déjà prévu : annule-le d’abord.', montant_change: 'Le montant vient de changer : vérifie-le avant de valider.', changement_impossible: 'Ce changement n’est pas possible pour l’instant.', whop_refus: 'Whop a refusé ce changement. Rien n’a changé ; écris-nous sur le Discord.', trop_de_changements: 'Trop de changements aujourd’hui : réessaie demain.',
        trop_de_liberations: 'Tu as déjà changé de PC 3 fois ces 30 derniers jours.', session: 'Ta session a expiré : reconnecte-toi.', reseau: 'Le serveur ne répond pas. Réessaie dans un moment.', erreur: 'Une erreur est survenue. Réessaie dans un moment.'
      },
      prochaine: function (d) { return ' Prochain changement possible le ' + d + '.'; }
    },
    en: {
      titre: 'My account', connexion: 'Log in', email: 'Email address', mdp: 'Password', mdp8: 'At least 8 characters', voir: 'Show', cacher: 'Hide',
      oublie: 'Forgot your password?', pasDeCompte: 'No account yet?', pasDeCompteTxt: 'Paste your licence key: we email you the link to create your account.',
      cle: 'Your licence key', clePh: 'Paste your key here', envoyerLien: 'Get the link', emailSiBeso: 'Your email address', emailSiBesoTxt: 'Your key is not tied to an address: tell us where to send the link.',
      lienParti: function (a) { return 'Done: check your inbox (' + a + '). The link works for 30 days.'; },
      creerTitre: 'Create your account.', creerTxt: 'Pick your nickname and your password. You will log in with this address:', pseudo: 'Your nickname', pseudoAide: 'The same everywhere: in Omegga and on the leaderboard. 3 to 20 characters.',
      pseudoActuel: function (p) { return 'Your current leaderboard nickname: ' + p + '.'; }, creer: 'Create my account',
      existeTxt: 'You already have an account with this address: log in, and your new key will be added to it.',
      oublieTitre: 'Forgot your password.', oublieTxt: 'Enter your address: if an account exists, we email you a link to choose a new one. It works for 1 hour.', recevoir: 'Get the link', oublieOk: 'If an account exists with this address, the email is on its way. Check your spam folder too.',
      nouveauTitre: 'New password.', nouveau: 'New password', valider: 'Confirm', retour: 'Back to login',
      salut: function (p) { return p ? 'Hi, ' + p + '.' : 'Your account.'; }, deconnexion: 'Log out',
      cles: 'My keys', aucuneCle: 'No key in your account yet.', ajouterCle: 'Add a key', ajouter: 'Add',
      afficher: 'Show', masquer: 'Hide', copier: 'Copy', copie: 'Copied', telecharger: 'Download Omegga', gerer: 'Manage my subscription', retirer: 'Remove from account',
      pcs: function (n, m) { return n === null || n === undefined ? '' : 'Linked computers: ' + n + ' of ' + m; }, fin: function (d) { return 'Until ' + d; },
      changerPc: 'Switch computers', changerPcTxt: 'Every computer linked to this key will be released: then activate Omegga on the new one. Possible 3 times per 30 days.', confirmer: 'Yes, release my computers', annuler: 'Cancel', pcLibres: 'Done: open Omegga on your new computer.',
      retirerTxt: 'The key stays valid: it is simply no longer in this account.', retiree: 'Key removed from your account.',
      monPseudo: 'My nickname', enregistrer: 'Save', pseudoOk: 'Nickname saved: Omegga picks it up by itself next time it sends your numbers.',
      stats: 'My stats', semaine: 'This week', mois: 'This month', tout: 'All time', rang: function (r, n) { return '#' + r + ' of ' + n; },
      pasClasse: function (n) { return n > 0 ? 'Not ranked yet: ' + n + ' more trade' + (n > 1 ? 's' : '') : 'Not ranked yet'; }, gagnants: 'Winners', trades: 'Trades', voirClassement: 'See the leaderboard',
      statsVide: 'Your numbers come from Omegga as soon as you trade on a real account.',
      photoAjouter: 'Add a photo', photoChanger: 'Change my photo', photoRetirer: 'Remove my photo', photoEnvoi: 'Uploading the photo…', photoOk: 'Photo saved: it shows on the leaderboard.', photoRetiree: 'Photo removed.',
      decoNote: 'Your banner and frame are chosen in Omegga: Profile → My banners, then My avatar frames.',
      dcBan: 'Change my banner', dcCad: 'Change my frame', dcBanT: 'Your banner', dcCadT: 'Your frame', dcBanS: 'It dresses your leaderboard spot and your share cards.', dcCadS: 'It surrounds your photo here, on the leaderboard and in Omegga.', dcOk: 'Saved. Omegga picks it up on its own, and the leaderboard changes within 2 minutes.', dcVerr: 'Unlock with your trades', dcFermer: 'Close', dcNb: function (n, m) { return n + ' of ' + m + ' unlocked'; }, dcCadre: function (n) { return 'Unlocks with the “' + n + '” banner.'; }, dcVide: 'Open Omegga once with the latest update: what you have unlocked will show here, and you will be able to choose from the site.', fondateur: function (n) { return n === 0 ? 'Omegga’s creator' : 'Founder #' + n; },
      frB: 'Change plan', frT: 'Change plan', frCharge: 'Reading your subscription…', frMois: ' per month', frAn: ' per year', frMoisC: '/month', frAnC: '/year',
      frTu: function (f, p) { return 'You are on the ' + f + ' plan, ' + p + '.'; }, frPro: function (d) { return 'Next payment on ' + d + '.'; }, frEssaiFin: function (d) { return 'Your free trial ends on ' + d + '.'; }, frComparer: 'Compare plans',
      frPlus: { pro: 'Everything in Basic, plus Delta Clash, absorption, heatmap, LVN, Flow Zones, the Macro page, the Creator, replay and options with your Vexity Pro.', max: 'Everything in Pro, plus Swing Flow, My stats and up to 6 months of history.' },
      frMoins: { basic: 'Core order flow, trading and the copier. You will no longer have Delta Clash, absorption, the heatmap, the Creator, replay or options.', pro: 'Everything except Swing Flow, My stats and history beyond 2 months.' },
      frNow: 'Now, I pay the difference', frLater: 'At the next payment, nothing to pay today', frDown: function (d) { return 'Move to this plan on ' + d; }, frTrial: 'Continue my trial on this plan',
      frConf: function (f) { return 'Move to ' + f; }, frAuj: 'Today', frEnsuite: 'Then', frRien: 'Nothing to pay', frEnviron: function (p) { return 'About ' + p; }, frDes: function (p, d) { return p + ', from ' + d; },
      frNote: function (m) { return 'This is the price difference for the days left, charged to the card you saved on Whop. The exact amount is worked out when you pay, within a few cents, and is never more than ' + m + '.'; },
      frRetr: 'By paying, you ask for access right away and give up the 14-day withdrawal period for this upgrade.', frCle: 'Your key and your settings do not change.', frGarde: function (f, d) { return 'You keep ' + f + ' until ' + d + '. You can cancel this change before then.'; },
      frPayer: function (f) { return 'Pay and move to ' + f; }, frValider: 'Confirm the change', frRetour: 'Back', frAttente: 'Payment in progress on Whop…', frOk: function (f) { return 'Done: you are on the ' + f + ' plan.'; }, frOkTxt: 'Close and reopen Quantower (or MotiveWave) and Omegga to get it right away. Otherwise it arrives on its own within 6 hours.',
      frPrevu: function (f, d) { return 'You move to ' + f + ' on ' + d + '.'; }, frAnnuler: 'Cancel this change', frAnnule: 'Change cancelled: you keep your plan.', frRefus: function (f) { return 'Your bank did not accept the payment. Nothing changed, you still have ' + f + '. You can try again, change your card with “Manage my subscription”, or pick “at the next payment”.'; },
      frLong: 'The payment is taking longer than expected. Nothing to redo: come back to this page in a few minutes.', frAutre: { 30: 'Moving to a yearly subscription needs a new purchase: open a ticket on our Discord.', 365: 'Moving to a monthly subscription needs a new purchase at the end of your year.' }, frRienPossible: 'Your next payment is too close: come back right after it.',
      monCompte: 'My account', langue: 'Language', changerMdp: 'Change password', ancien: 'Current password', mdpOk: 'Password changed.',
      supprimer: 'Delete my account', supprimerTxt: 'Your account is erased (address, password, reserved nickname). Your keys and your Whop subscription do not change.', supprimerOk: 'Your account is deleted.',
      formules: { basic: 'Basic', pro: 'Pro', max: 'Max', beta: 'Beta' },
      statuts: { active: 'Active', trialing: 'Trial', past_due: 'Payment pending', completed: 'Paid', canceled: 'Canceled', expired: 'Ended', invalide: 'Invalid key', inconnu: 'Status unknown for now' },
      err: {
        identifiants: 'Wrong email address or password.', trop_d_essais: 'Too many attempts: try again in 15 minutes.', trop_de_demandes: 'Too many requests in a row: try again in a moment.',
        mdp_court: 'The password must be at least 8 characters.', pseudo: 'This nickname is not possible: 3 to 20 characters (letters, digits, space, dot, dash, _), without “Omegga”, “admin”…',
        pseudo_pris: 'This nickname is taken: pick another one.', lien_perime: 'This link no longer works: it expired or was already used.', compte_existe: 'An account already exists with this address: log in.',
        cle_inconnue: 'This key does not exist. Copy it again from Whop, without spaces.', autre_produit: 'This key is not an Omegga key.',
        deja_relie: 'This key is already linked to an account. Log in, or use “Forgot your password”.', email_requis: 'Enter your email address: we send the link there.',
        mail_indisponible: 'Sending emails does not work right now. Try again in a few minutes, or write to us on Discord.', whop_indisponible: 'Whop is not responding: try again in a few minutes.',
        verrouille: 'You have not unlocked it yet.', deco_omegga: 'Open Omegga once with the latest update, then come back here.',
        image: 'This file is not an image (JPEG, PNG or WebP).', image_lourde: 'This image is too heavy.', photo_bloquee: 'Your photo was removed by the Omegga team: you can no longer add one. Write to us on Discord if this is a mistake.',
        arret: 'Your subscription is set to end. Resume it first with “Manage my subscription”.', paiement_attente: 'Your last payment did not go through. Settle it first with “Manage my subscription”.', abonnement_inactif: 'This subscription has ended.', en_cours: 'A payment is in progress: come back in a few minutes.', pas_encore: 'Changing plans is coming soon. Until then, open a ticket on our Discord.', formule_a_part: 'This key has a separate plan: open a ticket on our Discord.', deja_prevu: 'A change is already planned: cancel it first.', montant_change: 'The amount has just changed: check it before you confirm.', changement_impossible: 'This change is not possible right now.', whop_refus: 'Whop refused this change. Nothing changed; write to us on Discord.', trop_de_changements: 'Too many changes today: try again tomorrow.',
        trop_de_liberations: 'You already switched computers 3 times in the last 30 days.', session: 'Your session expired: log in again.', reseau: 'The server is not responding. Try again in a moment.', erreur: 'Something went wrong. Try again in a moment.'
      },
      prochaine: function (d) { return ' Next switch possible on ' + d + '.'; }
    }
  };
  var t = TX[L];
  document.documentElement.lang = L;

  // ---------- petits outils ----------
  function h(tag, a) {
    var e = document.createElement(tag), i, k;
    if (a) for (k in a) {
      if (k === 'class') e.className = a[k]; else if (k === 'text') e.textContent = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]);
      else if (a[k] === true) e.setAttribute(k, ''); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]);
    }
    for (i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null || c === false) continue; if (Array.isArray(c)) c.forEach(function (x) { if (x) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); else e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
    return e;
  }
  function msg() { return h('p', { class: 'cpt-msg', role: 'status', 'aria-live': 'polite' }); }
  function dire(m, txt, ok) { m.textContent = txt || ''; m.className = 'cpt-msg' + (txt ? (ok ? ' ok' : ' ko') : ''); }
  function erreur(r) { var e = t.err[r && r.raison] || t.err.erreur; if (r && r.raison === 'trop_de_liberations' && r.prochaine) e += t.prochaine(date(r.prochaine)); return e; }
  function date(v) { var d = new Date(typeof v === 'number' ? v : Date.parse(v)); return isNaN(d) ? '' : d.toLocaleDateString(L === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function champ(id, lab, type, o) {
    o = o || {};
    var inp = h('input', { id: id, name: id, type: type, autocomplete: o.ac || 'off', spellcheck: 'false', autocapitalize: 'off', placeholder: o.ph || '', required: true, value: o.val || null, readonly: o.ro || false, minlength: o.min || null, maxlength: o.max || null });
    var row = h('div', { class: 'cpt-in' }, inp);
    if (type === 'password') row.appendChild(h('button', { type: 'button', class: 'cpt-eye', 'aria-controls': id, text: t.voir, onclick: function (ev) { var b = ev.currentTarget, v = inp.type === 'password'; inp.type = v ? 'text' : 'password'; b.textContent = v ? t.cacher : t.voir; } }));
    return h('div', { class: 'cpt-f' }, h('label', { for: id, text: lab }), row, o.aide ? h('p', { class: 'cpt-aide', text: o.aide }) : null);
  }
  function bouton(txt, o) { return h('button', { class: 'btn ' + ((o && o.cls) || 'btn-buy'), type: (o && o.type) || 'submit', text: txt, onclick: o && o.onclick }); }
  function occupe(form, oui) { form.querySelectorAll('button, input').forEach(function (e) { if (e.type !== 'button' || e.className.indexOf('cpt-eye') < 0) e.disabled = oui; }); form.setAttribute('aria-busy', oui ? 'true' : 'false'); }
  function api(route, corps) {
    var o = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps || {}) };
    if (session) o.headers.Authorization = 'Bearer ' + session;
    return fetch(API + route, o).then(function (r) { return r.json().catch(function () { return { ok: false, raison: 'erreur' }; }); }, function () { return { ok: false, raison: 'reseau' }; })
      .then(function (j) { if (j && j.raison === 'session') { garderSession(null); } return j || { ok: false, raison: 'erreur' }; });
  }
  function garderSession(s) { session = s; store.set('omegga-session', s); }
  function lienLang(l) { var u = new URL(location.href); u.searchParams.set('lang', l); u.hash = ''; return u.pathname + u.search; }
  function carte(titre, contenu, cls) { return h('section', { class: 'cpt-c glass ' + (cls || '') }, titre ? h('h2', { text: titre }) : null, contenu); }
  function afficher(noeuds, foc) {
    root.textContent = '';
    root.appendChild(h('div', { class: 'cpt-lang' }, h('a', { href: lienLang('fr'), 'aria-current': L === 'fr' ? 'true' : null, text: 'FR', onclick: function () { store.set('omegga-lang', 'fr'); } }), h('a', { href: lienLang('en'), 'aria-current': L === 'en' ? 'true' : null, text: 'EN', onclick: function () { store.set('omegga-lang', 'en'); } })));
    noeuds.forEach(function (n) { if (n) root.appendChild(n); });
    var f = foc && root.querySelector(foc); if (f) f.focus({ preventScroll: true });
    document.title = t.titre + ' · Omegga';
  }

  // ---------- connexion ----------
  function vueConnexion(info, avecJeton, emailFixe) {
    vue = 'connexion';
    var m = msg(), f = h('form', { class: 'cpt-form', novalidate: true },
      champ('c-email', t.email, 'email', { ac: 'email', val: emailFixe, ro: !!emailFixe, max: 254 }), champ('c-mdp', t.mdp, 'password', { ac: 'current-password', max: 200 }),
      h('div', { class: 'cpt-act' }, bouton(t.connexion), h('a', { href: '#', class: 'cpt-lien', text: t.oublie, onclick: function (ev) { ev.preventDefault(); vueOublie(); } })), m);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); occupe(f, true); dire(m, '');
      api('connexion', { email: f['c-email'].value, mdp: f['c-mdp'].value, jeton: avecJeton || undefined }).then(function (r) {
        occupe(f, false); if (!r.ok) { dire(m, erreur(r)); return; }
        garderSession(r.session); compte = r.compte; vueMoi();
      });
    });
    var demande = vueDemandeBloc();
    afficher([h('h1', { class: 'cpt-h1', text: t.titre + '.' }), info ? h('p', { class: 'cpt-info', text: info }) : null, carte(null, f, 'cpt-login'), avecJeton ? null : carte(t.pasDeCompte, demande, 'cpt-demande')], emailFixe ? '#c-mdp' : '#c-email');
  }
  function vueDemandeBloc() {
    var m = msg(), mail = champ('d-email', t.emailSiBeso, 'email', { ac: 'email', aide: t.emailSiBesoTxt, max: 254 }); mail.hidden = true;
    var f = h('form', { class: 'cpt-form', novalidate: true }, h('p', { class: 'cpt-txt', text: t.pasDeCompteTxt }), champ('d-cle', t.cle, 'text', { ph: t.clePh, max: 120 }), mail, h('div', { class: 'cpt-act' }, bouton(t.envoyerLien, { cls: 'btn-ghost' })), m);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); occupe(f, true); dire(m, '');
      api('demande', { cle: f['d-cle'].value.trim(), email: mail.hidden ? undefined : f['d-email'].value.trim(), lang: L }).then(function (r) {
        occupe(f, false);
        if (r.ok) { dire(m, t.lienParti(r.envoye), true); return; }
        if (r.raison === 'email_requis') { if (mail.hidden) { mail.hidden = false; f['d-email'].focus(); dire(m, ''); return; } }
        dire(m, erreur(r));
      });
    });
    return f;
  }

  // ---------- créer son compte depuis le lien du mail ----------
  function vueCreer(j) {
    vue = 'creer'; afficher([h('p', { class: 'cpt-info', text: '…' })]);
    api('jeton', { jeton: j }).then(function (r) {
      if (!r.ok) { vueConnexion(erreur(r)); return; }
      if (r.existe) { vueConnexion(t.existeTxt, j, r.email); return; }
      var m = msg(), f = h('form', { class: 'cpt-form', novalidate: true },
        h('p', { class: 'cpt-txt' }, t.creerTxt, ' ', h('b', { text: r.email })),
        champ('n-pseudo', t.pseudo, 'text', { val: r.pseudo || '', aide: (r.pseudo ? t.pseudoActuel(r.pseudo) + ' ' : '') + t.pseudoAide, min: 3, max: 20, ac: 'nickname' }),
        champ('n-mdp', t.mdp, 'password', { ac: 'new-password', aide: t.mdp8, min: 8, max: 200 }),
        h('input', { type: 'email', name: 'username', autocomplete: 'username', value: r.email, hidden: true, tabindex: '-1', 'aria-hidden': 'true' }),
        h('div', { class: 'cpt-act' }, bouton(t.creer)), m);
      f.addEventListener('submit', function (ev) {
        ev.preventDefault(); occupe(f, true); dire(m, '');
        api('creer', { jeton: j, pseudo: f['n-pseudo'].value.trim(), mdp: f['n-mdp'].value, lang: L }).then(function (x) {
          occupe(f, false); if (!x.ok) { dire(m, erreur(x)); return; }
          garderSession(x.session); compte = x.compte; vueMoi();
        });
      });
      afficher([h('h1', { class: 'cpt-h1', text: t.creerTitre }), carte(null, f)], '#n-pseudo');
    });
  }

  // ---------- mot de passe oublié / nouveau ----------
  function vueOublie() {
    vue = 'oublie';
    var m = msg(), f = h('form', { class: 'cpt-form', novalidate: true }, h('p', { class: 'cpt-txt', text: t.oublieTxt }), champ('o-email', t.email, 'email', { ac: 'email', max: 254 }),
      h('div', { class: 'cpt-act' }, bouton(t.recevoir), h('a', { href: '#', class: 'cpt-lien', text: t.retour, onclick: function (ev) { ev.preventDefault(); vueConnexion(); } })), m);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); occupe(f, true);
      api('mdp-oublie', { email: f['o-email'].value, lang: L }).then(function (r) { occupe(f, false); dire(m, r.ok ? t.oublieOk : erreur(r), r.ok); });
    });
    afficher([h('h1', { class: 'cpt-h1', text: t.oublieTitre }), carte(null, f)], '#o-email');
  }
  function vueNouveau(j) {
    vue = 'nouveau';
    var m = msg(), f = h('form', { class: 'cpt-form', novalidate: true }, champ('p-mdp', t.nouveau, 'password', { ac: 'new-password', aide: t.mdp8, min: 8, max: 200 }), h('div', { class: 'cpt-act' }, bouton(t.valider)), m);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); occupe(f, true);
      api('mdp-nouveau', { jeton: j, mdp: f['p-mdp'].value }).then(function (r) { occupe(f, false); if (!r.ok) { dire(m, erreur(r)); return; } garderSession(r.session); compte = r.compte; vueMoi(t.mdpOk); });
    });
    afficher([h('h1', { class: 'cpt-h1', text: t.nouveauTitre }), carte(null, f)], '#p-mdp');
  }

  // ---------- l'avatar (photo ou initiales) dans son cadre, la bannière en fond : comme au classement ----------
  var CADRES = 'simple cuivre chaine orbite griffes viseur laurier engrenage lierre flammes sakura bigben artdeco diamant etoiles trois couronne supernova laser mille emeraude foudre ailes fondateur'.split(' ');
  function initiales(p) { var w = String(p || '?').trim().split(/[\s._-]+/).filter(Boolean), s = w.length > 1 ? w[0][0] + w[1][0] : String(p || '?').trim().slice(0, 2); return (s || '?').toUpperCase(); }
  function teinte(p) { var x = 2166136261, s = String(p || '').toLowerCase(); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return 200 + (x >>> 0) % 140; }
  function avatar(c, px) {
    var a = h('span', { class: 'av', 'aria-hidden': 'true' }); a.style.setProperty('--av', px + 'px');
    if (/^https:\/\/[a-z0-9.-]+\/v1\/photo\/[0-9a-f]{16}\.\d+$/.test(c.photo || '')) a.appendChild(h('img', { class: 'av-ph', alt: '', src: c.photo }));
    else { var i = h('span', { class: 'av-in', 'data-i': initiales(c.pseudo) }); i.style.setProperty('--h', teinte(c.pseudo)); a.appendChild(i); }
    var cid = CADRES.indexOf(c.cadre) >= 0 ? c.cadre : 'simple';
    a.appendChild(window.OmDeco ? OmDeco.cadre(cid, px) : h('img', { class: 'av-fr', alt: '', src: 'assets/deco/c-' + cid + '.webp' }));
    return a;
  }
  // la photo choisie : recadrée au carré, 256 × 256, en JPEG (20 à 40 Ko), puis envoyée
  function preparer(file) {
    return new Promise(function (ok, ko) {
      if (!file || !/^image\//.test(file.type)) { ko('image'); return; }
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var s = Math.min(im.naturalWidth, im.naturalHeight), cv = document.createElement('canvas'); cv.width = cv.height = 256;
        var g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#15121A'; g.fillRect(0, 0, 256, 256);
        g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 256, 256); URL.revokeObjectURL(url);
        var d = cv.toDataURL('image/jpeg', .86); if (d.length > 150000) d = cv.toDataURL('image/jpeg', .7); ok(d);
      };
      im.onerror = function () { URL.revokeObjectURL(url); ko('image'); };
      im.src = url;
    });
  }
  // 24/12 (Louis : « modifier nos cadres et cartes dans notre profil ») : choisir sa bannière ou son cadre parmi ce qu'Omegga a débloqué (serveur v18 : c.deco)
  function choisirDeco(quoi) {
    var N = window.OmDecoNoms, R = compte && compte.deco, en = L === 'en' ? 2 : 1, ban = quoi === 'b'; if (!N || !window.HTMLDialogElement) return;
    var d = h('dialog', { class: 'dcx', 'aria-labelledby': 'dcx-t' }), m = msg(), change = false, occ = false; document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); d.addEventListener('close', function () { d.remove(); if (change && vue === 'moi') vueMoi(); });
    var tete = h('div', { class: 'dcx-h', tabindex: '-1', autofocus: 'autofocus' }, h('h2', { id: 'dcx-t', text: ban ? t.dcBanT : t.dcCadT }), h('p', { text: ban ? t.dcBanS : t.dcCadS }), m), fermer = h('button', { type: 'button', class: 'pf-x', 'aria-label': t.dcFermer, text: '×', onclick: function () { d.close(); } });
    if (!R) { tete.appendChild(h('p', { class: 'dcx-v', text: t.dcVide })); d.appendChild(tete); d.appendChild(fermer); d.showModal(); return; }
    var deb = function (x) { return R.all || R.d.indexOf(x) >= 0; }, nomB = function (id) { var y = N.b.filter(function (z) { return z[0] === id; })[0]; return y ? y[en] : id; };
    var T = ban ? N.b.map(function (x) { return { id: x[0] === 'aurore' ? '' : x[0], nom: x[en], ok: !x[6] || deb(x[0]), sous: N.r[x[3]][en - 1], r: x[3], com: x[en + 3], img: x[0] === 'aurore' ? '' : 'b-' + x[0] }; })
      : N.c.map(function (x) { return { id: x[0] === 'simple' ? '' : x[0], nom: x[en], ok: !x[3] || deb(x[3]), sous: '', com: x[3] ? t.dcCadre(nomB(x[3])) : '', img: 'c-' + x[0] }; });
    var L1 = T.filter(function (x) { return x.ok; }), L2 = T.filter(function (x) { return !x.ok; });
    function vig(x) {
      var v = h('span', { class: 'dcx-i' + (x.img ? '' : ' au') }); if (ban) { if (x.img) v.appendChild(h('img', { alt: '', loading: 'lazy', decoding: 'async', src: 'assets/deco/' + x.img + '.webp' })); return v; }
      var a = h('span', { class: 'av' }); a.style.setProperty('--av', '58px');
      if (/^https:\/\/[a-z0-9.-]+\/v1\/photo\/[0-9a-f]{16}\.\d+$/.test(compte.photo || '')) a.appendChild(h('img', { class: 'av-ph', alt: '', src: compte.photo })); else { var i = h('span', { class: 'av-in', 'data-i': initiales(compte.pseudo) }); i.style.setProperty('--h', teinte(compte.pseudo)); a.appendChild(i); }
      a.appendChild(h('img', { class: 'av-fr', alt: '', loading: 'lazy', decoding: 'async', src: 'assets/deco/' + x.img + '.webp' })); v.appendChild(a); return v;
    }
    var g = h('div', { class: 'dcx-g' + (ban ? '' : ' c'), role: 'group', 'aria-labelledby': 'dcx-t' });
    L1.forEach(function (x) {
      var b = h('button', { type: 'button', class: 'dcx-c', 'aria-pressed': (ban ? R.b : R.c) === x.id ? 'true' : 'false', 'data-id': x.id, onclick: function () {
        if (occ || b.getAttribute('aria-pressed') === 'true') return; occ = true; var av = g.querySelector('[aria-pressed=true]'); if (av) av.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-pressed', 'true'); dire(m, '…', true);
        api('deco', ban ? { banniere: x.id } : { cadre: x.id }).then(function (r) { occ = false; if (!r.ok) { b.setAttribute('aria-pressed', 'false'); if (av) av.setAttribute('aria-pressed', 'true'); dire(m, erreur(r)); return; } compte = r.compte; R = compte.deco || R; change = true; dire(m, t.dcOk, true); });
      } }, vig(x), h('b', { text: x.nom }), x.sous ? h('small', { class: 'r-' + x.r, text: x.sous }) : null); g.appendChild(b);
    });
    var dans = h('div', { class: 'dcx-in' }, h('p', { class: 'dcx-n', text: t.dcNb(L1.length, T.length) }), g);
    if (L2.length) { dans.appendChild(h('h3', { text: t.dcVerr })); dans.appendChild(h('ul', { class: 'dcx-g v' + (ban ? '' : ' c') }, L2.map(function (x) { return h('li', { class: 'dcx-c' }, vig(x), h('b', { text: x.nom }), h('small', { text: x.com })); }))); }
    d.appendChild(tete); d.appendChild(dans); d.appendChild(fermer); d.showModal(); var s = g.querySelector('[aria-pressed=true]'); if (s) dans.scrollTop = Math.max(0, s.offsetTop - 120);
  }
  function profil(c, info) {
    var mph = msg(), inp = h('input', { type: 'file', accept: 'image/*', class: 'vh', id: 'f-photo', tabindex: '-1' });
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0]; if (!f) return; dire(mph, t.photoEnvoi, true);
      preparer(f).then(function (d) { return api('photo', { image: d }); }, function (e) { return { ok: false, raison: e }; })
        .then(function (r) { inp.value = ''; if (!r.ok) { dire(mph, erreur(r)); return; } compte = r.compte; vueMoi(t.photoOk); });
    });
    var actions = h('div', { class: 'cpt-act cpt-pf-act' },
      c.photoBloquee ? null : h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: c.photo ? t.photoChanger : t.photoAjouter, onclick: function () { inp.click(); } }),
      c.deco === undefined ? null : h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: t.dcBan, onclick: function () { choisirDeco('b'); } }), c.deco === undefined ? null : h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: t.dcCad, onclick: function () { choisirDeco('c'); } }),
      c.photo ? h('button', { type: 'button', class: 'cpt-lien', text: t.photoRetirer, onclick: function () { api('photo', { supprimer: true }).then(function (r) { if (!r.ok) { dire(mph, erreur(r)); return; } compte = r.compte; vueMoi(t.photoRetiree); }); } }) : null,
      h('button', { type: 'button', class: 'cpt-lien cpt-deco', text: t.deconnexion, onclick: function () { api('deconnexion').then(function () { garderSession(null); compte = null; if (window.OmeggaJournal) OmeggaJournal.oublier(); vueConnexion(); }); } }));
    var bn = c.banniere && /^[a-z0-9-]{2,30}$/.test(c.banniere) ? h('img', { class: 'bn-bg', alt: '', src: 'assets/deco/b-' + c.banniere + '.webp' }) : null;
    if (bn && window.OmDeco) OmDeco.animer(bn, c.banniere);
    return h('section', { class: 'cpt-profil glass' + (bn ? ' a-bn' : '') }, bn,
      h('div', { class: 'cpt-pf-in' }, avatar(c, 92),
        h('div', { class: 'cpt-pf-txt' }, h('h1', { class: 'cpt-h1', text: t.salut(c.pseudo) }),
          c.fondateur !== null && c.fondateur !== undefined ? h('span', { class: 'pod-tag', text: t.fondateur(c.fondateur) }) : null,
          h('p', { class: 'cpt-mail', text: c.email }))),
      actions, inp, c.photoBloquee ? h('p', { class: 'cpt-msg ko', text: t.err.photo_bloquee }) : mph,
      info ? h('p', { class: 'cpt-info ok', text: info }) : null,
      c.deco === undefined ? h('p', { class: 'cpt-pf-note', text: t.decoNote }) : null);
  }

  // ---------- le tableau de bord ----------
  var nf2 = new Intl.NumberFormat(L === 'en' ? 'en-US' : 'fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), nf0 = new Intl.NumberFormat(L === 'en' ? 'en-US' : 'fr-FR', { maximumFractionDigits: 0 });
  function signe(v) { return v > 0 ? '+' : v < 0 ? '−' : ''; }
  function pct(v) { return v === null || v === undefined ? '—' : signe(v) + nf2.format(Math.abs(v)) + ' %'; }
  function usd(v) { return v === null || v === undefined ? '—' : signe(v) + nf0.format(Math.abs(v)) + ' $'; }
  function masque(c) { return c.length > 10 ? c.slice(0, 4) + '••••••••' + c.slice(-4) : '••••••••'; }

  // 24/12 (Louis : « que quelqu'un puisse payer la différence ou descendre… que ce soit eux qui choisissent ») : changer de formule, serveur v19.
  // Rien n'est débité sans l'écran qui montre le montant et le bouton « Payer ».
  var FORM = { basic: 'Basic', pro: 'Pro', max: 'Max' };
  function eur(v) { return new Intl.NumberFormat(L === 'en' ? 'en-GB' : 'fr-FR', { style: 'currency', currency: 'EUR' }).format(v); }
  function changerFormule(k) {
    var change = false, occ = false, stop = false, E = null, m = msg(), d = h('dialog', { class: 'dcx frm', 'aria-labelledby': 'frm-t' }); document.body.appendChild(d);
    var titre = h('h2', { id: 'frm-t', text: t.frT }), sous = h('p', { text: t.frCharge }), dans = h('div', { class: 'dcx-in' });
    d.appendChild(h('div', { class: 'dcx-h', tabindex: '-1', autofocus: 'autofocus' }, titre, sous, m)); d.appendChild(dans); d.appendChild(h('button', { type: 'button', class: 'pf-x', 'aria-label': t.dcFermer, text: '×', onclick: function () { d.close(); } }));
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); d.addEventListener('close', function () { stop = true; d.remove(); if (change) api('moi').then(function (r) { if (r.ok) { compte = r.compte; if (vue === 'moi') vueMoi(); } }); }); d.showModal();
    var par = function (p) { return eur(p) + (E.jours > 180 ? t.frAn : t.frMois); }, le = function () { return date(E.prochain); }, vide = function () { dans.textContent = ''; dans.scrollTop = 0; };
    function demander(c, b) { if (occ) return null; occ = true; if (b) b.disabled = true; return api('formule', Object.assign({ cle: k.cle }, c)).then(function (r) { occ = false; if (b) b.disabled = false; if (r.etat) E = r.etat; return r; }); }
    function accueil(txt, ok) {
      vide(); titre.textContent = t.frT; dire(m, txt || '', ok); sous.textContent = E.formule ? t.frTu(FORM[E.formule], par(E.prix)) + ' ' + (E.essai ? t.frEssaiFin(le()) : t.frPro(le())) : '';
      if (E.prevu) { dans.appendChild(h('div', { class: 'frm-pv' }, h('p', { text: t.frPrevu(FORM[E.prevu.formule], le()) }), h('p', { class: 'dcx-n', text: t.frDes(par(E.prevu.prix), le()) }), bouton(t.frAnnuler, { type: 'button', cls: 'btn-ghost', onclick: function (ev) { var p = demander({ action: 'annuler' }, ev.currentTarget); if (p) p.then(function (r) { if (!r.ok) { dire(m, erreur(r)); return; } accueil(t.frAnnule, true); }); } }))); return; }
      if (E.bloque) { if (!txt) dire(m, t.err[E.bloque] || t.err.erreur); if (k.gerer && (E.bloque === 'arret' || E.bloque === 'paiement_attente')) dans.appendChild(h('a', { class: 'btn btn-ghost', href: k.gerer, target: '_blank', rel: 'noopener', text: t.gerer })); return; }
      E.options.forEach(function (o) {
        var b = []; if (E.essai) { if (o.maintenant) b.push(bouton(t.frTrial, { type: 'button', cls: 'btn-ghost', onclick: function () { confirmer(o, true); } })); }
        else if (o.haut) { if (o.maintenant) b.push(bouton(t.frNow, { type: 'button', onclick: function () { confirmer(o, true); } })); if (o.plusTard) b.push(bouton(t.frLater, { type: 'button', cls: 'btn-ghost', onclick: function () { confirmer(o, false); } })); }
        else if (o.plusTard) b.push(bouton(t.frDown(le()), { type: 'button', cls: 'btn-ghost', onclick: function () { confirmer(o, false); } }));
        dans.appendChild(h('section', { class: 'frm-o' }, h('div', { class: 'frm-o-t' }, h('h3', { text: FORM[o.formule] }), h('span', { text: eur(o.prix) + (E.jours > 180 ? t.frAnC : t.frMoisC) })), h('p', { text: (o.haut ? t.frPlus : t.frMoins)[o.formule] }), b.length ? h('div', { class: 'frm-b' }, b) : h('p', { class: 'dcx-n', text: t.frRienPossible })));
      });
      dans.appendChild(h('p', { class: 'dcx-n frm-pied' }, h('a', { href: L === 'en' ? 'pricing.html' : 'formules.html', target: '_blank', text: t.frComparer }), ' ', t.frAutre[E.jours > 180 ? 365 : 30]));
    }
    function confirmer(o, tout) {
      vide(); dire(m, ''); var f = FORM[o.formule], paye = tout && !E.essai; titre.textContent = t.frConf(f); sous.textContent = t.frCle;
      dans.appendChild(h('dl', { class: 'frm-r' }, h('div', null, h('dt', { text: t.frAuj }), h('dd', { text: paye ? t.frEnviron(eur(o.montant)) : t.frRien })), h('div', null, h('dt', { text: t.frEnsuite }), h('dd', { text: t.frDes(par(o.prix), le()) }))));
      if (paye) { dans.appendChild(h('p', { class: 'dcx-n', text: t.frNote(eur(o.plafond)) })); dans.appendChild(h('p', { class: 'dcx-n' }, t.frRetr + ' ', h('a', { href: 'conditions.html', target: '_blank', text: L === 'en' ? 'Terms of sale' : 'Conditions de vente' }))); } else if (!tout) dans.appendChild(h('p', { class: 'dcx-n', text: t.frGarde(FORM[E.formule], le()) }));
      var go = bouton(paye ? t.frPayer(f) : t.frValider, { type: 'button', onclick: function () {
        var avant = E.formule, p = demander({ action: 'changer', vers: o.id, quand: tout ? 'maintenant' : 'prochain', montant: paye ? o.montant : undefined }, go); if (!p) return; dire(m, paye ? t.frAttente : '…', true);
        p.then(function (r) { if (!r.ok) { if (r.etat) accueil(erreur(r)); else dire(m, erreur(r)); return; } change = true; if (r.fait === 'en_cours') { go.disabled = true; suivre(o, avant, 0); } else if (tout) fini(f); else accueil(''); });
      } });
      dans.appendChild(h('div', { class: 'frm-b' }, go, bouton(t.frRetour, { type: 'button', cls: 'btn-ghost', onclick: function () { if (!occ) accueil(''); } })));
    }
    function suivre(o, avant, n) {   // le paiement se termine chez Whop : on relit l'abonnement toutes les 3 secondes, 90 secondes au plus
      if (stop) return; vide(); dire(m, t.frAttente, true); if (n > 30) { dire(m, t.frLong, true); return; }
      setTimeout(function () { if (stop) return; api('formule', { cle: k.cle }).then(function (r) { if (r.ok) { E = r; if (r.formule === o.formule) { fini(FORM[o.formule]); return; } if (r.bloque !== 'en_cours' && r.dernier && r.dernier.etat !== 'pending' && r.dernier.etat !== 'applied') { accueil(t.frRefus(FORM[avant])); return; } } suivre(o, avant, n + 1); }); }, n ? 3000 : 1500);
    }
    function fini(f) { vide(); titre.textContent = t.frOk(f); sous.textContent = t.frOkTxt; dire(m, ''); dans.appendChild(h('div', { class: 'frm-b' }, bouton(t.dcFermer, { type: 'button', cls: 'btn-ghost', onclick: function () { d.close(); } }))); }
    api('formule', { cle: k.cle }).then(function (r) { if (!r.ok) { sous.textContent = ''; dire(m, erreur(r)); return; } E = r; accueil(''); });
  }
  function blocCle(k) {
    var m = msg(), vis = false, val = h('code', { class: 'cpt-cle', text: masque(k.cle) });
    var bVoir = h('button', { type: 'button', class: 'cpt-mini', text: t.afficher, onclick: function () { vis = !vis; val.textContent = vis ? k.cle : masque(k.cle); bVoir.textContent = vis ? t.masquer : t.afficher; } });
    var bCop = h('button', { type: 'button', class: 'cpt-mini', text: t.copier, onclick: function () { try { navigator.clipboard.writeText(k.cle).then(function () { bCop.textContent = t.copie; setTimeout(function () { bCop.textContent = t.copier; }, 1600); }); } catch (e) { } } });
    var etat = t.statuts[k.statut] || k.statut || '';
    var tete = h('div', { class: 'cpt-k-tete' }, h('span', { class: 'cpt-badge', text: (t.formules[k.formule] || k.formule || '?') }), h('span', { class: 'cpt-etat ' + (k.actif ? 'on' : 'off'), text: etat }));
    var infos = h('p', { class: 'cpt-k-info' }, [t.pcs(k.pcs, k.postes), k.fin ? t.fin(date(k.fin)) : ''].filter(Boolean).join(' · '));
    var confirm = h('div', { class: 'cpt-confirm', hidden: true }, h('p', { text: t.changerPcTxt }),
      h('div', { class: 'cpt-act' }, bouton(t.confirmer, { type: 'button', onclick: function (ev) { var b = ev.currentTarget; b.disabled = true; api('liberer', { cle: k.cle }).then(function (r) { b.disabled = false; confirm.hidden = true; if (!r.ok) { dire(m, erreur(r)); return; } compte = r.compte; dire(m, t.pcLibres, true); infos.textContent = [t.pcs(0, k.postes), k.fin ? t.fin(date(k.fin)) : ''].filter(Boolean).join(' · '); }); } }),
        bouton(t.annuler, { type: 'button', cls: 'btn-ghost', onclick: function () { confirm.hidden = true; } })));
    var actions = h('div', { class: 'cpt-act cpt-k-act' },
      k.actif ? h('a', { class: 'btn btn-buy', href: 'telecharger.html' + (L === 'en' ? '?lang=en' : '') + '#cle=' + encodeURIComponent(k.cle), text: t.telecharger }) : null,
      k.actif && k.pcs !== null ? bouton(t.changerPc, { type: 'button', cls: 'btn-ghost', onclick: function () { confirm.hidden = false; } }) : null,
      k.actif && k.src === 'whop' && FORM[k.formule] && window.HTMLDialogElement ? bouton(t.frB, { type: 'button', cls: 'btn-ghost', onclick: function () { changerFormule(k); } }) : null,
      k.gerer ? h('a', { class: 'cpt-lien', href: k.gerer, target: '_blank', rel: 'noopener', text: t.gerer }) : null,
      h('button', { type: 'button', class: 'cpt-lien cpt-retirer', text: t.retirer, onclick: function () { if (!window.confirm(t.retirerTxt)) return; api('cle-retirer', { cle: k.cle }).then(function (r) { if (!r.ok) { dire(m, erreur(r)); return; } compte = r.compte; vueMoi(t.retiree); }); } }));
    return h('li', { class: 'cpt-k' }, tete, h('div', { class: 'cpt-k-cle' }, val, bVoir, bCop), infos, actions, confirm, m);
  }
  function blocStats(s) {
    var per = [['semaine', t.semaine], ['mois', t.mois], ['tout', t.tout]];
    var vide = per.every(function (p) { var x = s && s[p[0]]; return !x || (!x.classe && !x.trades); });
    if (vide) return h('div', null, h('p', { class: 'cpt-txt', text: t.statsVide }), h('a', { class: 'more', href: 'classement.html', text: t.voirClassement }));
    return h('div', null, h('div', { class: 'cpt-stats' }, per.map(function (p) {
      var x = s[p[0]] || {};
      return h('div', { class: 'cpt-s' }, h('p', { class: 'cpt-s-per', text: p[1] }),
        h('p', { class: 'cpt-s-rang' + (x.classe ? ' on' : ''), text: x.classe ? t.rang(x.rang, x.sur) : t.pasClasse(x.manque) }),
        h('p', { class: 'cpt-s-pc ' + (x.pct > 0 ? 'up' : x.pct < 0 ? 'dn' : ''), text: x.trades ? pct(x.pct) : '—' }),
        h('dl', { class: 'cpt-s-dl' }, h('div', null, h('dt', { text: 'P&L' }), h('dd', { text: x.trades ? usd(x.pnl) : '—' })), h('div', null, h('dt', { text: t.gagnants }), h('dd', { text: x.trades && x.win !== null && x.win !== undefined ? Math.round(x.win * 100) + ' %' : '—' })), h('div', null, h('dt', { text: t.trades }), h('dd', { text: String(x.trades || 0) }))));
    })), h('a', { class: 'more', href: 'classement.html', text: t.voirClassement }));
  }
  var dejaF = false;
  function vueMoi(info) {
    if (retour) { var ou = retour; retour = null; location.replace(ou); return; }   // 22/12 : venu de la Boutique pour se connecter
    vue = 'moi'; var c = compte;
    if (!c) { vueConnexion(); return; }
    if (c.lang && c.lang !== L && !q.get('lang')) { /* la langue choisie dans le compte gagne, sauf ?lang= */ L = c.lang; t = TX[L]; document.documentElement.lang = L; }
    // les clés
    var mk = msg(), fk = h('form', { class: 'cpt-form cpt-add', novalidate: true }, champ('k-cle', t.ajouterCle, 'text', { ph: t.clePh, max: 120 }), h('div', { class: 'cpt-act' }, bouton(t.ajouter, { cls: 'btn-ghost' })), mk);
    fk.addEventListener('submit', function (ev) { ev.preventDefault(); occupe(fk, true); api('cle-ajouter', { cle: fk['k-cle'].value.trim() }).then(function (r) { occupe(fk, false); if (!r.ok) { dire(mk, erreur(r)); return; } compte = r.compte; vueMoi(); }); });
    var cles = c.cles.length ? h('ul', { class: 'cpt-ks' }, c.cles.map(blocCle)) : h('p', { class: 'cpt-txt', text: t.aucuneCle });
    // le pseudo
    var mp = msg(), fp = h('form', { class: 'cpt-form', novalidate: true }, champ('m-pseudo', t.pseudo, 'text', { val: c.pseudo || '', aide: t.pseudoAide, min: 3, max: 20, ac: 'nickname' }), h('div', { class: 'cpt-act' }, bouton(t.enregistrer, { cls: 'btn-ghost' })), mp);
    fp.addEventListener('submit', function (ev) { ev.preventDefault(); occupe(fp, true); api('pseudo', { pseudo: fp['m-pseudo'].value.trim() }).then(function (r) { occupe(fp, false); if (!r.ok) { dire(mp, erreur(r)); return; } compte = r.compte; vueMoi(t.pseudoOk); }); });
    // le compte : mot de passe, langue, suppression
    var mm = msg(), fm = h('form', { class: 'cpt-form', novalidate: true }, h('input', { type: 'email', name: 'username', autocomplete: 'username', value: c.email, hidden: true, tabindex: '-1', 'aria-hidden': 'true' }),
      champ('a-ancien', t.ancien, 'password', { ac: 'current-password', max: 200 }), champ('a-nouveau', t.nouveau, 'password', { ac: 'new-password', aide: t.mdp8, min: 8, max: 200 }), h('div', { class: 'cpt-act' }, bouton(t.changerMdp, { cls: 'btn-ghost' })), mm);
    fm.addEventListener('submit', function (ev) { ev.preventDefault(); occupe(fm, true); api('mdp-changer', { ancien: fm['a-ancien'].value, nouveau: fm['a-nouveau'].value }).then(function (r) { occupe(fm, false); if (!r.ok) { dire(mm, erreur(r)); return; } garderSession(r.session); fm.reset(); dire(mm, t.mdpOk, true); }); });
    var ms = msg(), fs = h('form', { class: 'cpt-form', novalidate: true }, h('p', { class: 'cpt-txt', text: t.supprimerTxt }), champ('s-mdp', t.mdp, 'password', { ac: 'current-password', max: 200 }), h('div', { class: 'cpt-act' }, bouton(t.supprimer, { cls: 'btn-danger' })), ms);
    fs.addEventListener('submit', function (ev) { ev.preventDefault(); occupe(fs, true); api('supprimer', { mdp: fs['s-mdp'].value }).then(function (r) { occupe(fs, false); if (!r.ok) { dire(ms, erreur(r)); return; } garderSession(null); compte = null; vueConnexion(t.supprimerOk); }); });
    var choixLangue = h('p', { class: 'cpt-txt' }, t.langue + ' : ', h('a', { href: lienLang('fr'), text: 'Français', onclick: function () { store.set('omegga-lang', 'fr'); api('langue', { lang: 'fr' }); } }), ' · ', h('a', { href: lienLang('en'), text: 'English', onclick: function () { store.set('omegga-lang', 'en'); api('langue', { lang: 'en' }); } }));
    // 10/12 : quatre onglets (maquette validée par Louis) : Dashboard (le journal de trading), Journal, Clés, Profil
    var J = window.OmeggaJournal, rt = route(); if (J) J.init({ api: api, L: L });
    var noms = J ? J.nav() : { dashboard: 'Dashboard', journal: 'Journal', playbook: 'Playbook', cles: t.cles, profil: t.monCompte }, actif = rt.k === 'jour' || rt.k === 'partager' ? 'dashboard' : rt.k;
    var nav = h('nav', { class: 'jr-onglets', 'aria-label': t.titre }, ['dashboard', 'journal', 'playbook', 'cles', 'profil'].map(function (k) { return h('a', { href: '#' + k, 'aria-current': actif === k ? 'page' : null, text: noms[k] }); }));
    var tete = h('div', { class: 'jr-moi' }, h('a', { class: 'jr-moi-id', href: '#profil' }, avatar(c, 40), h('span', { class: 'jr-moi-p', text: c.pseudo || c.email })), nav);
    var reglages = h('details', { class: 'cpt-c glass cpt-reglages' }, h('summary', null, h('h2', { text: t.monCompte })), h('div', { class: 'cpt-reglages-in' }, choixLangue, h('h3', { text: t.changerMdp }), fm, h('h3', { text: t.supprimer }), fs));
    if (rt.k === 'cles') afficher([tete, carte(t.cles, h('div', null, cles, fk), 'cpt-wide')]);
    else if (rt.k === 'profil') { var rg = h('div', { class: 'jr-rg' }); if (J) J.vue('reglages', rg); afficher([tete, profil(c, info), h('div', { class: 'cpt-deux' }, carte(t.monPseudo, fp), carte(t.stats, blocStats(c.stats))), rg, reglages]); }
    else { var zone = h('div', { class: 'jr-zone' }); afficher([tete, zone]); if (J) J.vue(rt.k, zone, rt.arg); else zone.appendChild(profil(c, info)); }
    if (q.get('formule') && !dejaF) { dejaF = true; var kf = c.cles.filter(function (x) { return x.actif && x.src === 'whop' && FORM[x.formule]; })[0]; if (kf && window.HTMLDialogElement) changerFormule(kf); }   // 24/12 : lien « Changer de formule » d'Omegga
  }

  // 10/12 : l'onglet ouvert (#dashboard, #journal, #cles, #profil, #jour=AAAA-MM-JJ, #partager)
  function route() {
    var m = /^#(dashboard|journal|playbook|cles|profil|partager)$/.exec(location.hash), j = /^#jour=(\d{4}-\d{2}-\d{2})$/.exec(location.hash);
    return j ? { k: 'jour', arg: j[1] } : m ? { k: m[1] } : { k: 'dashboard' };
  }

  // ---------- au chargement ----------
  function depart() {
    var hs = location.hash, mC = /#creer=([A-Za-z0-9_\-.]{20,2000})/.exec(hs), mM = /#mdp=([A-Za-z0-9_\-.]{20,2000})/.exec(hs);
    if (mC || mM) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
    if (mC) { jeton = mC[1]; vueCreer(jeton); }
    else if (mM) vueNouveau(mM[1]);
    else if (session) { afficher([h('p', { class: 'cpt-info', text: '…' })]); api('moi').then(function (r) { if (r.ok) { compte = r.compte; vueMoi(); } else vueConnexion(r.raison === 'session' ? t.err.session : (r.raison === 'reseau' ? t.err.reseau : null)); }); }
    else vueConnexion();
  }
  window.addEventListener('hashchange', function () { if (/#(creer|mdp)=/.test(location.hash)) depart(); else if (compte && vue === 'moi') { vueMoi(); window.scrollTo(0, 0); } });   // 10/12 : les onglets   // un 2e lien ouvert dans le même onglet
  depart();
})();
