'use strict';

/* ==================================================================
   1. CE QUE TU PEUX CHANGER FACILEMENT
   Heures, jours de cours et tâches de base.
   ================================================================== */

const REGLAGES = {
  joursCours: [1, 2, 3, 4],   // 1 = lundi … 7 = dimanche
  lever: '05:45',
  bascule: '14:00',           // avant : matin. Après : soir.
  finJournee: '03:00',        // avant 3h, on est encore hier soir
  rebours: '21:30',           // début du compte à rebours
  lit: '22:00',
  dodo: '22:30'
};

// id   : ne change plus une fois choisi, c'est lui qui retient la case cochée
// nom  : ce qui suit " : " s'affiche en petit sous le nom
// quoi : ce que ça compte dans le bilan de la semaine, et n combien
// siCoursDemain : la tâche n'apparaît que la veille d'un jour de cours
const LISTES = {
  matin: [
    { id: 'aerer', nom: 'Aérer la chambre' },
    { id: 'pompes', nom: '10 pompes', quoi: 'pompes', n: 10 },
    { id: 'douche', nom: 'Douche / toilettes' },
    { id: 'dejeuner', nom: 'Déjeuner : protéine + fibres' }
  ],
  salle: [
    { id: 'salle', nom: 'Salle faite', quoi: 'salle', n: 1 },
    { id: 'lire', nom: 'Lire 10 pages', quoi: 'pages', n: 10 },
    { id: 'repas', nom: 'Repas : protéine + fibres' },
    { id: 'sac', nom: 'Sac prêt pour demain' }
  ],
  revision: [
    { id: 'revision', nom: 'Révision faite', quoi: 'revision', n: 1 },
    { id: 'pompes-soir', nom: '2 x 10 pompes à la maison', quoi: 'pompes', n: 20 },
    { id: 'repas', nom: 'Repas : protéine + fibres' },
    { id: 'sac', nom: 'Sac prêt pour demain' }
  ],
  legerMatin: [
    { id: 'aerer', nom: 'Aérer la chambre' },
    { id: 'pompes', nom: '10 pompes', quoi: 'pompes', n: 10 },
    { id: 'douche', nom: 'Douche / toilettes' },
    { id: 'dejeuner', nom: 'Déjeuner : protéine + fibres' }
  ],
  legerSoir: [
    { id: 'repas', nom: 'Repas : protéine + fibres' },
    { id: 'sac', nom: 'Sac prêt pour demain', siCoursDemain: true }
  ],
  survie: [
    { id: 'aerer', nom: 'Aérer la chambre' },
    { id: 'pompes', nom: '5 pompes', quoi: 'pompes', n: 5 },
    { id: 'douche', nom: 'Douche' }
  ]
};

const SURVIES_PAR_SEMAINE = 2;

// Une phrase par jour, tirée de la bonne liste. Ajoute les tiennes.
const MESSAGES = {
  matinDebut: [
    "Techniquement, t'es réveillé.",
    'Un œil ouvert suffit.',
    'La fenêtre ne va pas s\'ouvrir toute seule.',
    'Personne ne te regarde. Profite.',
    'Le lit sera encore là ce soir.'
  ],
  matinFini: [
    'Voilà. Le pire est passé.',
    'Déjà plus productif que ton réveil.',
    'Le téléphone peut reprendre sa vie.',
    'Propre, nourri, aéré. Comme la chambre.'
  ],
  soirFini: [
    'Rideau.',
    'Plus rien à cocher. Bizarre, hein.',
    'Demain, on fait semblant que c\'était facile.',
    'Le sac est plus prêt que toi.'
  ],
  survie: [
    'Mode survie. Respirer compte aussi.',
    'Version courte. Aucun jury.',
    'Le minimum, mais fait.'
  ]
};


/* ==================================================================
   2. LES DONNÉES
   Tout est dans localStorage, sur ce téléphone et nulle part ailleurs.
   ================================================================== */

const CLE = 'routine';
const VERSION_DONNEES = 1;   // à augmenter si la forme des données change

let donnees = charger();

function charger() {
  const vides = {
    v: VERSION_DONNEES,
    debut: null,      // jour de la première case cochée
    reglages: {},     // seulement ce que tu as changé, le reste vient de REGLAGES
    listes: {},       // pareil, le reste vient de LISTES
    jours: {},        // une entrée par jour, par exemple "2027-01-04"
    pauses: [],
    plus2: null       // jour de ta dernière réponse à « +2 pompes ? »
  };
  const texte = localStorage.getItem(CLE);
  if (!texte) return vides;
  try {
    return { ...vides, ...JSON.parse(texte) };
  } catch {
    // Données illisibles : on les met de côté au lieu de les écraser.
    localStorage.setItem(CLE + '-abime', texte);
    return vides;
  }
}

function sauver() {
  try {
    localStorage.setItem(CLE, JSON.stringify(donnees));
  } catch {
    alert('Sauvegarde impossible : le stockage du téléphone est plein ou bloqué.');
  }
}

const reglages = () => ({ ...REGLAGES, ...donnees.reglages });
const liste = nom => donnees.listes[nom] ?? LISTES[nom];


/* ==================================================================
   3. LE TEMPS
   Toujours l'heure du téléphone. Jamais toISOString(), qui est en UTC
   et se trompe de jour autour de minuit.
   ================================================================== */

// Pour tester sur le PC : ajoute ?heure=2027-01-04T21:47 à l'adresse.
const heureTest = new URLSearchParams(location.search).get('heure');
const decalage = heureTest ? (new Date(heureTest) - Date.now()) || 0 : 0;
const maintenant = () => new Date(Date.now() + decalage);

const deux = n => String(n).padStart(2, '0');
const texteDate = d => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
const texteHeure = d => `${deux(d.getHours())}:${deux(d.getMinutes())}`;

// "05:45" devient "5h45", "22:00" devient "22h"
function heureLisible(heure) {
  const [h, min] = heure.split(':');
  return Number(h) + 'h' + (min === '00' ? '' : min);
}

function dureeLisible(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const reste = minutes % 60;
  return `${Math.floor(minutes / 60)} h` + (reste ? ` ${deux(reste)}` : '');
}

// La journée en cours. Avant 3h du matin, c'est encore celle d'hier.
function dateDuJour() {
  const d = maintenant();
  if (texteHeure(d) < reglages().finJournee) d.setDate(d.getDate() - 1);
  return texteDate(d);
}

function momentActuel() {
  const heure = texteHeure(maintenant());
  const { finJournee, bascule } = reglages();
  return heure >= finJournee && heure < bascule ? 'matin' : 'soir';
}

// Le moment exact d'une heure dans une journée. 00:30 le lundi soir, c'est mardi.
function instant(date, heure) {
  const [annee, mois, jour] = date.split('-').map(Number);
  const [h, min] = heure.split(':').map(Number);
  const apresMinuit = heure < reglages().finJournee ? 1 : 0;
  return new Date(annee, mois - 1, jour + apresMinuit, h, min);
}

const enPause = date => donnees.pauses.some(p => date >= p.du && date <= p.au);

function estCours(date) {
  if (enPause(date)) return false;
  const jour = instant(date, '12:00').getDay() || 7;   // getDay() donne 0 le dimanche
  return reglages().joursCours.includes(jour);
}

// decaler("2027-01-04", -1) donne "2027-01-03"
function decaler(date, jours) {
  const d = instant(date, '12:00');
  d.setDate(d.getDate() + jours);
  return texteDate(d);
}
const lendemain = date => decaler(date, 1);
const lundiDe = date => decaler(date, 1 - (instant(date, '12:00').getDay() || 7));


/* ==================================================================
   4. LA JOURNÉE
   ================================================================== */

// Copie une liste pour ce jour, en gardant les cases déjà cochées dans `avant`.
// Chaque jour a sa propre copie : changer une tâche ne réécrit pas le passé.
function copier(nom, date, avant) {
  const coursDemain = estCours(lendemain(date));
  return liste(nom)
    .filter(tache => !tache.siCoursDemain || coursDemain)
    .map(tache => avant.find(t => t.id === tache.id && t.fait) ?? { ...tache, fait: false });
}

function jourDe(date) {
  const avant = donnees.jours[date] ?? { choix: null, matin: [], soir: [], mot: '' };
  const cours = estCours(date);
  const listeSoir = cours ? avant.choix : 'legerSoir';
  if (avant.survie) {
    // La liste courte, plus ce que tu avais déjà coché. Rien d'autre à faire le soir.
    const court = copier('survie', date, avant.matin);
    const enPlus = avant.matin.filter(t => t.fait && !court.some(c => c.id === t.id));
    return { ...avant, type: cours ? 'cours' : 'leger', matin: [...court, ...enPlus], soir: avant.soir.filter(t => t.fait) };
  }
  return {
    type: cours ? 'cours' : 'leger',
    choix: avant.choix,
    matin: copier(cours ? 'matin' : 'legerMatin', date, avant.matin),
    soir: listeSoir ? copier(listeSoir, date, avant.soir) : [],
    mot: avant.mot
  };
}

const toutFait = taches => taches.length > 0 && taches.every(t => t.fait);

function cocher(id, fait) {
  const jour = jourDe(ecran.date);
  const taches = jour[ecran.moment];
  taches.find(t => t.id === id).fait = fait;
  if (fait) donnees.debut ??= ecran.date;
  enregistrer(jour);
  if (fait && toutFait(taches)) feter();
}

function choisir(choix) {
  const jour = jourDe(ecran.date);
  jour.choix = choix;
  jour.soir = copier(choix, ecran.date, jour.soir);
  enregistrer(jour);
}

function survieRestantes(date) {
  let restantes = SURVIES_PAR_SEMAINE;
  for (let i = 0; i < 7; i++) {
    const d = decaler(lundiDe(date), i);
    if (d !== date && donnees.jours[d]?.survie) restantes--;
  }
  return restantes;
}

function basculerSurvie() {
  const jour = donnees.jours[ecran.date] ?? jourDe(ecran.date);
  if (!jour.survie && survieRestantes(ecran.date) <= 0) return;
  if (jour.survie) delete jour.survie; else jour.survie = true;
  donnees.jours[ecran.date] = jour;
  enregistrer(jourDe(ecran.date));
}

// Deux semaines sans jour raté, depuis ta dernière réponse. Les pauses ne comptent pas.
function pompesAProposer() {
  const pompes = liste('matin').find(t => t.quoi === 'pompes');
  if (!pompes || !donnees.debut) return null;
  let reussis = 0;
  for (let date = decaler(dateDuJour(), -1); date >= (donnees.plus2 ?? donnees.debut); date = decaler(date, -1)) {
    const s = statut(date);
    if (s === 'rate') return null;
    if (s !== 'pause' && ++reussis === 14) return pompes.n + 2;
  }
  return null;
}

function repondrePompes(oui) {
  donnees.plus2 = dateDuJour();
  if (oui) {
    for (const nom of ['matin', 'legerMatin']) {
      donnees.listes[nom] = liste(nom).map(t => t.quoi !== 'pompes' ? t
        : { ...t, n: t.n + 2, nom: t.nom.replace(new RegExp(`\\b${t.n}\\b`), t.n + 2) });
    }
  }
  apresReglage();
}

function enregistrer(jour) {
  donnees.jours[ecran.date] = jour;
  sauver();
  afficher();
}


/* ==================================================================
   5. L'ÉCRAN AUJOURD'HUI
   ================================================================== */

const $ = id => document.getElementById(id);

const ecran = { date: null, moment: null };   // ce qui est affiché là, maintenant
let vueChoisie = null;                        // 'matin' ou 'soir' si tu changes à la main

function afficher() {
  ecran.date = dateDuJour();
  ecran.moment = vueChoisie ?? momentActuel();

  const jour = jourDe(ecran.date);
  const taches = jour[ecran.moment];
  const faites = taches.filter(t => t.fait).length;
  const soirDeCours = ecran.moment === 'soir' && jour.type === 'cours';
  const attendChoix = soirDeCours && !jour.choix && !jour.survie;
  const pause = enPause(ecran.date);

  document.body.dataset.moment = ecran.moment;
  ecrire('date', dateLisible(ecran.date));
  ecrire('info', infoDuJour(jour));
  ecrire('compte', taches.length ? `${faites}/${taches.length}` : '');
  marquer('[data-vue]', bouton => bouton.dataset.vue === ecran.moment);
  marquer('[data-choix]', bouton => bouton.dataset.choix === jour.choix);

  $('choix').hidden = !soirDeCours || attendChoix || Boolean(jour.survie);
  $('question').hidden = !attendChoix;
  $('pied').hidden = ecran.moment !== 'matin' && !pause;
  $('debloquer').hidden = !toutFait(jour.matin) && !pause;   // en pause, on ne bloque rien

  $('lancer').hidden = attendChoix || !taches.some(t => !t.fait);
  const restantes = survieRestantes(ecran.date);
  $('survie').hidden = pause || (!jour.survie && toutFait(taches));
  $('survie').disabled = !jour.survie && restantes <= 0;
  ecrire('survie', jour.survie ? 'Quitter la survie' : restantes > 0 ? 'Mode survie' : 'Survie : plus cette semaine');

  const messageDuJour = choisirMessage(jour, taches, faites, pause);
  ecrire('message', messageDuJour);

  const pompes = ecran.moment === 'matin' && !pause ? pompesAProposer() : null;
  $('message').hidden = !messageDuJour || Boolean(pompes);   // pas les deux à la fois, ça déborde
  $('proposition').hidden = !pompes;
  if (pompes) ecrire('proposition-texte', `Deux semaines sans rater. ${pompes} pompes au lieu de ${pompes - 2} ?`);

  $('bien').hidden = ecran.moment !== 'soir' || attendChoix;
  if (document.activeElement !== $('mot')) $('mot').value = jour.mot ?? '';

  afficherProgression(taches.length, faites);
  afficherRebours(jour);
  afficherTaches(taches);
  if (page === 'suivi') afficherSuivi();
  if (page === 'guide') afficherGuide();
}

function choisirMessage(jour, taches, faites, pause) {
  if (pause) return 'En pause. Ta série t\'attend, rien n\'est obligatoire.';
  if (ecran.moment === 'soir' && jour.survie && !taches.length) return 'Rien de prévu ce soir. Dors.';
  const matin = ecran.moment === 'matin';
  const fini = toutFait(taches);
  const liste = fini ? (matin ? 'matinFini' : 'soirFini')
    : jour.survie ? 'survie'
    : matin && faites === 0 ? 'matinDebut' : null;
  if (!liste) return '';
  const numero = Math.round(instant(ecran.date, '12:00') / 86400000);   // change chaque jour
  return MESSAGES[liste][numero % MESSAGES[liste].length];
}

function noterBien(texte) {
  const jour = jourDe(ecran.date);
  jour.mot = texte;
  donnees.jours[ecran.date] = jour;
  sauver();
}

function infoDuJour(jour) {
  if (enPause(ecran.date)) return 'Pause';
  const { lever, lit, dodo } = reglages();
  if (ecran.moment === 'soir' && couvreFeu(jour)) return `Lit ${heureLisible(lit)}, dodo ${heureLisible(dodo)}`;
  return jour.type === 'cours' ? 'Lever ' + heureLisible(lever) : 'Routine légère';
}

// Le coucher à heure fixe vaut les soirs de cours et les veilles de cours.
// Donc pas le vendredi ni le samedi.
function couvreFeu(jour) {
  return jour.type === 'cours' || estCours(lendemain(ecran.date));
}

function dateLisible(date) {
  const texte = instant(date, '12:00')
    .toLocaleDateString('fr-CH', { weekday: 'long', day: 'numeric', month: 'long' })
    .replace(' 1 ', ' 1er ');
  return texte[0].toUpperCase() + texte.slice(1);
}

function afficherProgression(total, faites) {
  const barre = $('progression');
  while (barre.children.length > total) barre.lastChild.remove();
  while (barre.children.length < total) {
    const morceau = document.createElement('span');
    morceau.style.setProperty('--i', barre.children.length);
    barre.append(morceau);
  }
  [...barre.children].forEach((morceau, i) => morceau.classList.toggle('fait', i < faites));
  barre.classList.toggle('finie', total > 0 && faites === total);
}

function afficherRebours(jour) {
  const { rebours, dodo } = reglages();
  const lance = maintenant() >= instant(ecran.date, rebours);
  const minutes = Math.ceil((instant(ecran.date, dodo) - maintenant()) / 60000);

  $('rebours').hidden = !(ecran.moment === 'soir' && couvreFeu(jour) && lance);
  ecrire('temps', minutes > 0 ? dureeLisible(minutes) : 'Dodo');
  ecrire('repere', minutes > 0 ? 'avant dodo' : 'Le reste attendra demain.');
}

// Les lignes ne sont refaites que si la liste change. Sinon on met juste les cases à jour,
// pour que l'animation de la coche ait le temps de se voir.
function afficherTaches(taches) {
  const boite = $('taches');
  const cle = [ecran.date, ecran.moment, ...taches.map(t => t.id + t.nom)].join('|');
  if (boite.dataset.cle !== cle) {
    boite.dataset.cle = cle;
    boite.replaceChildren(...taches.map(creerLigne));
  }
  taches.forEach((t, i) => { boite.children[i].querySelector('input').checked = t.fait; });
}

function creerLigne(tache) {
  const ligne = $('modele-tache').content.firstElementChild.cloneNode(true);
  const [nom, detail] = tache.nom.split(/ : (.+)/);
  ligne.querySelector('.nom').textContent = nom;
  ligne.querySelector('.detail').textContent = detail ?? '';
  ligne.querySelector('input').addEventListener('change', e => cocher(tache.id, e.target.checked));
  return ligne;
}

function feter() {
  const barre = $('progression');
  barre.classList.remove('fete');
  void barre.offsetWidth;   // force le navigateur à relancer l'animation
  barre.classList.add('fete');
}

function ecrire(id, texte) {
  if ($(id).textContent !== texte) $(id).textContent = texte;
}

function marquer(selecteur, estActif) {
  document.querySelectorAll(selecteur).forEach(bouton => {
    bouton.setAttribute('aria-pressed', estActif(bouton));
  });
}


/* ==================================================================
   6. LE SUIVI
   Rien n'est stocké : tout est recalculé depuis donnees.jours.
   ================================================================== */

// 'complet', 'partiel', 'rate', 'pause', ou null si le jour ne compte pas (encore)
function statut(date) {
  const auj = dateDuJour();
  if (enPause(date)) return 'pause';
  if (!donnees.debut || date < donnees.debut || date > auj) return null;

  const jour = date === auj ? jourDe(date) : donnees.jours[date];
  const taches = jour ? [...jour.matin, ...jour.soir] : [];
  if (!taches.some(t => t.fait)) return date === auj ? null : 'rate';   // aujourd'hui n'est pas fini

  const soirChoisi = jour.survie || jour.type !== 'cours' || jour.choix;
  return soirChoisi && taches.every(t => t.fait) ? 'complet' : 'partiel';
}

// Un jour raté ne casse rien, deux d'affilée remettent à zéro. Une pause ne change rien.
function calculerSerie() {
  let serie = 0, meilleure = 0, rates = 0;
  if (!donnees.debut) return { serie, meilleure };
  const auj = dateDuJour();
  for (let date = donnees.debut; date <= auj; date = lendemain(date)) {
    const s = statut(date);
    if (s === 'complet' || s === 'partiel') { serie++; rates = 0; }
    if (s === 'rate' && ++rates === 2) serie = 0;
    meilleure = Math.max(meilleure, serie);
  }
  return { serie, meilleure };
}

// Additionne les n des tâches cochées, du lundi au dimanche de cette semaine.
function bilanSemaine() {
  const total = { pompes: 0, salle: 0, revision: 0, pages: 0 };
  const auj = dateDuJour();
  const lundi = lundiDe(auj);
  for (let i = 0; i < 7; i++) {
    const jour = donnees.jours[decaler(lundi, i)];
    if (!jour) continue;
    for (const t of [...jour.matin, ...jour.soir]) if (t.fait && t.quoi in total) total[t.quoi] += t.n;
  }
  return total;
}

let moisVu = null;   // "2027-01", ou null pour le mois en cours

function afficherSuivi() {
  const { serie, meilleure } = calculerSerie();
  ecrire('serie', `${serie} ${serie > 1 ? 'jours' : 'jour'}`);
  ecrire('meilleure', `d'affilée. Record : ${meilleure}`);

  const auj = dateDuJour();
  const mois = moisVu ?? auj.slice(0, 7);
  const premier = instant(mois + '-01', '12:00');
  const nom = premier.toLocaleDateString('fr-CH', { month: 'long', year: 'numeric' });
  ecrire('mois', nom[0].toUpperCase() + nom.slice(1));
  $('mois-avant').disabled = mois <= (donnees.debut ?? auj).slice(0, 7);
  $('mois-apres').disabled = mois >= auj.slice(0, 7);

  const cases = [];
  for (let date = mois + '-01'; date.startsWith(mois); date = lendemain(date)) {
    const s = statut(date);
    const c = document.createElement('span');
    c.className = 'jour ' + (s ?? '') + (date === auj ? ' aujourdhui' : '');
    c.textContent = Number(date.slice(8));
    if (s) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${dateLisible(date)} : ${s === 'rate' ? 'raté' : s}`); }
    cases.push(c);
  }
  cases[0].style.gridColumnStart = premier.getDay() || 7;
  $('calendrier').replaceChildren(...cases);

  const b = bilanSemaine();
  const lignes = [['Pompes', b.pompes], ['Salle', b.salle], ['Révisions', b.revision], ['Pages lues', b.pages]];
  $('bilan').replaceChildren(...lignes.map(([nomLigne, n]) => {
    const div = document.createElement('div');
    div.append(element('dt', { textContent: nomLigne }), element('dd', { textContent: n }));
    return div;
  }));

  const mots = Object.keys(donnees.jours).filter(d => donnees.jours[d].mot?.trim()).sort().reverse().slice(0, 10);
  $('titre-mots').hidden = !mots.length;
  $('mots').replaceChildren(...mots.map(d => element('p', { className: 'souvenir' },
    element('span', { textContent: dateLisible(d) }), donnees.jours[d].mot)));
}

function changerMois(sens) {
  const [annee, mois] = (moisVu ?? dateDuJour().slice(0, 7)).split('-').map(Number);
  moisVu = texteDate(new Date(annee, mois - 1 + sens, 1)).slice(0, 7);
  afficherSuivi();
}

// Raccourci pour créer une balise : element('p', { textContent: 'Salut' })
function element(balise, proprietes = {}, ...enfants) {
  const e = Object.assign(document.createElement(balise), proprietes);
  e.append(...enfants);
  return e;
}


/* ==================================================================
   7. LES RÉGLAGES
   ================================================================== */

const NOMS_HEURES = {
  lever: 'Lever',
  bascule: 'Passage au soir',
  rebours: 'Compte à rebours dès',
  lit: 'Au lit',
  dodo: 'Dodo',
  finJournee: 'Nouvelle journée à'
};
const NOMS_LISTES = {
  matin: 'Matin', salle: 'Soir salle', revision: 'Soir révision',
  legerMatin: 'Matin léger', legerSoir: 'Soir léger', survie: 'Mode survie'
};
const NOMS_BILAN = { '': 'Rien', pompes: 'Pompes', salle: 'Salle', revision: 'Révisions', pages: 'Pages' };

let tacheOuverte = null;   // id de la tâche dépliée dans l'éditeur

function changerReglage(nom, valeur) {
  donnees.reglages[nom] = valeur;
  apresReglage();
}

function changerListe(nouvelle) {
  donnees.listes[$('quelle-liste').value] = nouvelle;
  apresReglage();
}

// Si la journée est déjà commencée, elle suit le changement.
function apresReglage() {
  const auj = dateDuJour();
  if (donnees.jours[auj]) donnees.jours[auj] = jourDe(auj);
  sauver();
  afficher();
}

function afficherReglages() {
  $('jours').replaceChildren(...['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map((nom, i) => {
    const bouton = element('button', { type: 'button', textContent: nom });
    bouton.setAttribute('aria-pressed', reglages().joursCours.includes(i + 1));
    bouton.addEventListener('click', () => {
      const avant = reglages().joursCours;
      const apres = avant.includes(i + 1) ? avant.filter(j => j !== i + 1) : [...avant, i + 1].sort();
      changerReglage('joursCours', apres);
      bouton.setAttribute('aria-pressed', apres.includes(i + 1));
    });
    return bouton;
  }));

  $('heures').replaceChildren(...Object.entries(NOMS_HEURES).map(([cle, nom]) => {
    const champ = element('input', { type: 'time', value: reglages()[cle] });
    champ.addEventListener('change', () => {
      const essai = { ...reglages(), [cle]: champ.value };
      if (!champ.value || essai.bascule <= essai.finJournee) {
        if (champ.value) alert('Le passage au soir doit venir après la nouvelle journée.');
        champ.value = reglages()[cle];
        return;
      }
      changerReglage(cle, champ.value);
    });
    return element('label', { className: 'champ' }, nom, champ);
  }));

  $('pause-du').value = $('pause-au').value = dateDuJour();
  afficherPauses();
  afficherEditeur();
  afficherVersion();
}

function afficherPauses() {
  $('pauses').replaceChildren(...donnees.pauses.map(pause => {
    const court = d => instant(d, '12:00').toLocaleDateString('fr-CH', { day: 'numeric', month: 'short', year: 'numeric' });
    const retirer = element('button', { type: 'button', className: 'retirer', textContent: 'Retirer' });
    retirer.addEventListener('click', () => {
      donnees.pauses = donnees.pauses.filter(p => p !== pause);
      apresReglage();
      afficherPauses();
    });
    return element('div', { className: 'champ' }, pause.du === pause.au ? court(pause.du) : `${court(pause.du)} au ${court(pause.au)}`, retirer);
  }));
}

function ajouterPause() {
  const du = $('pause-du').value, au = $('pause-au').value;
  if (!du || !au || au < du) return alert('La fin doit venir après le début.');
  donnees.pauses = [...donnees.pauses, { du, au }].sort((a, b) => a.du.localeCompare(b.du));
  apresReglage();
  afficherPauses();
}

function afficherEditeur() {
  const taches = structuredClone(liste($('quelle-liste').value));

  $('editeur').replaceChildren(...taches.map((tache, i) => {
    const ouverte = tache.id === tacheOuverte;
    const titre = element('button', { type: 'button', className: 'ouvrir', textContent: tache.nom });
    titre.setAttribute('aria-expanded', ouverte);
    titre.addEventListener('click', () => { tacheOuverte = ouverte ? null : tache.id; afficherEditeur(); });

    const fleche = (signe, sens, texte) => {
      const b = element('button', { type: 'button', className: 'bouger', textContent: signe, disabled: !taches[i + sens] });
      b.setAttribute('aria-label', `${texte} ${tache.nom}`);
      b.addEventListener('click', () => {
        [taches[i], taches[i + sens]] = [taches[i + sens], taches[i]];
        changerListe(taches);
        afficherEditeur();
      });
      return b;
    };

    const bloc = element('div', { className: 'edition' },
      element('div', {}, titre, fleche('↑', -1, 'Monter'), fleche('↓', 1, 'Descendre')));
    if (ouverte) bloc.append(creerFiche(tache, taches, titre));
    return bloc;
  }));
}

function creerFiche(tache, taches, titre) {
  const nom = element('input', { type: 'text', className: 'nom-tache', value: tache.nom, maxLength: 60 });
  nom.setAttribute('aria-label', 'Nom de la tâche');
  nom.addEventListener('change', () => {
    nom.value = nom.value.trim() || tache.nom;
    tache.nom = titre.textContent = nom.value;
    changerListe(taches);
  });

  const quoi = element('select', {}, ...Object.entries(NOMS_BILAN).map(([value, textContent]) => element('option', { value, textContent })));
  quoi.value = tache.quoi ?? '';
  const n = element('input', { type: 'number', min: 1, max: 999, inputMode: 'numeric', value: tache.n ?? 1 });
  const ligneN = element('label', { className: 'champ', hidden: !tache.quoi }, 'Combien', n);
  const changerBilan = () => {
    n.value = Math.min(999, Math.max(1, Math.round(n.value) || 1));
    ligneN.hidden = !quoi.value;
    if (quoi.value) { tache.quoi = quoi.value; tache.n = Number(n.value); }
    else { delete tache.quoi; delete tache.n; }
    changerListe(taches);
  };
  quoi.addEventListener('change', changerBilan);
  n.addEventListener('change', changerBilan);

  const veille = element('input', { type: 'checkbox', checked: Boolean(tache.siCoursDemain) });
  veille.addEventListener('change', () => {
    if (veille.checked) tache.siCoursDemain = true; else delete tache.siCoursDemain;
    changerListe(taches);
  });

  const supprimer = element('button', { type: 'button', className: 'supprimer', textContent: 'Supprimer' });
  supprimer.addEventListener('click', () => {
    if (!confirm(`Supprimer « ${tache.nom} » ? Les jours passés ne changent pas.`)) return;
    changerListe(taches.filter(t => t !== tache));
    afficherEditeur();
  });

  return element('div', { className: 'fiche' }, nom,
    element('label', { className: 'champ' }, 'Compte dans le bilan', quoi), ligneN,
    element('label', { className: 'champ' }, 'Seulement la veille d\'un cours', veille),
    supprimer);
}

function ajouterTache() {
  const tache = { id: 't' + Date.now().toString(36), nom: 'Nouvelle tâche' };
  tacheOuverte = tache.id;
  changerListe([...liste($('quelle-liste').value), tache]);
  afficherEditeur();
  $('editeur').querySelector('.nom-tache').select();
}

async function afficherVersion() {
  const noms = await window.caches?.keys() ?? [];
  const numeros = noms.filter(nom => nom.startsWith('routine-v')).map(nom => Number(nom.slice('routine-v'.length)));
  ecrire('version', numeros.length ? 'Version ' + Math.max(...numeros) : '');
}

async function exporter() {
  const nom = `routine-${texteDate(maintenant())}.json`;
  const fichier = new File([JSON.stringify(donnees, null, 2)], nom, { type: 'application/json' });
  // Sur l'iPhone : la feuille de partage, avec « Enregistrer dans Fichiers ».
  if (navigator.canShare?.({ files: [fichier] })) {
    try { await navigator.share({ files: [fichier] }); return; }
    catch (erreur) { if (erreur.name === 'AbortError') return; }   // tu as fermé la feuille
  }
  const lien = element('a', { href: URL.createObjectURL(fichier), download: nom });
  lien.click();
  setTimeout(() => URL.revokeObjectURL(lien.href), 10000);
}

async function importer(fichier) {
  let nouvelles;
  try { nouvelles = JSON.parse(await fichier.text()); } catch { /* refusé juste après */ }
  if (!donneesValides(nouvelles)) {
    alert('Ce fichier ne vient pas de Routine, ou il est abîmé. Rien n\'a changé.');
    return;
  }
  const nb = Object.keys(nouvelles.jours).length;
  if (!confirm(`Remplacer tes données actuelles par ce fichier (${nb} jours) ?`)) return;
  donnees = nouvelles;
  sauver();
  tacheOuverte = moisVu = null;
  afficher();
  afficherReglages();
  alert('C\'est importé.');
}

// Un fichier bancal pourrait empêcher l'app de démarrer : on vérifie avant de remplacer.
function donneesValides(d) {
  const objet = o => o !== null && typeof o === 'object' && !Array.isArray(o);
  const date = t => /^\d{4}-\d\d-\d\d$/.test(t);
  const taches = l => Array.isArray(l) && l.every(t => objet(t) && typeof t.id === 'string' && typeof t.nom === 'string'
    && (t.quoi === undefined || Number.isFinite(t.n)));
  return objet(d) && d.v === VERSION_DONNEES
    && (d.debut === null || date(d.debut))
    && objet(d.reglages) && Object.entries(d.reglages).every(([cle, v]) => cle === 'joursCours'
      ? Array.isArray(v) && v.every(j => j >= 1 && j <= 7)
      : /^\d\d:\d\d$/.test(v))
    && objet(d.listes) && Object.values(d.listes).every(taches)
    && objet(d.jours) && Object.entries(d.jours).every(([cle, j]) => date(cle) && objet(j) && taches(j.matin) && taches(j.soir)
      && [null, 'salle', 'revision'].includes(j.choix) && (j.mot === undefined || typeof j.mot === 'string'))
    && (d.plus2 == null || date(d.plus2))
    && Array.isArray(d.pauses) && d.pauses.every(p => objet(p) && date(p.du) && date(p.au));
}

const DESCRIPTIONS = {
  auto: "Quand j'ouvre TikTok, Instagram, YouTube ou Snapchat, exécute immédiatement le raccourci Garde Routine, sans demander.",
  garde: `Formate la date actuelle avec le format personnalisé EEEE. Si le texte « lundi mardi mercredi jeudi » contient ce jour, alors : formate la date actuelle avec le format personnalisé yyyy-MM-dd, puis lis le fichier routine.txt dans iCloud Drive, dossier Shortcuts, sans erreur si le fichier n'existe pas. Si le contenu du fichier contient la date du jour, ne fais rien. Sinon, affiche la notification « Routine d'abord », puis va à l'écran d'accueil. Les autres jours, ne fais rien.`
};

async function copierDescription(bouton) {
  const texte = DESCRIPTIONS[bouton.dataset.copier];
  try {
    await navigator.clipboard.writeText(texte);
    bouton.textContent = 'Copié';
    setTimeout(() => { bouton.textContent = 'Copier la description'; }, 2000);
  } catch {
    prompt('Copie ce texte :', texte);
  }
}


/* ==================================================================
   LE MODE GUIDÉ
   Une tâche à la fois. Le chrono est gardé à part, pour survivre
   si l'iPhone ferme l'app pendant ta douche.
   ================================================================== */

const CLE_CHRONO = 'routine-chrono';
let chrono = null;   // { date, moment, debut, passees: [ids], fin }
try { chrono = JSON.parse(localStorage.getItem(CLE_CHRONO)); } catch { /* tant pis pour le chrono */ }

function garderChrono(nouveau) {
  chrono = nouveau;
  if (chrono) localStorage.setItem(CLE_CHRONO, JSON.stringify(chrono));
  else localStorage.removeItem(CLE_CHRONO);
}

const chronoValable = () => Boolean(chrono) && chrono.date === dateDuJour();

function lancerGuide() {
  garderChrono({ date: ecran.date, moment: ecran.moment, debut: Date.now(), passees: [], fin: null });
  aller('guide');
}

function quitterGuide() {
  vueChoisie = chrono?.moment ?? null;
  garderChrono(null);
  aller('aujourdhui');
}

const tachesRestantes = () => jourDe(chrono.date)[chrono.moment].filter(t => !t.fait && !chrono.passees.includes(t.id));

function avancerGuide(fait) {
  const [tache] = tachesRestantes();
  if (!tache) return;
  if (fait) cocher(tache.id, true);
  else { garderChrono({ ...chrono, passees: [...chrono.passees, tache.id] }); afficher(); }
}

function afficherGuide() {
  if (!chronoValable()) return quitterGuide();   // la journée a changé
  const taches = jourDe(chrono.date)[chrono.moment];
  const [tache] = tachesRestantes();
  const fini = !tache;
  if (fini && !chrono.fin) garderChrono({ ...chrono, fin: Date.now() });

  $('guide-actions').hidden = fini;
  $('guide-fin').hidden = !fini;
  $('guide-debloquer').hidden = chrono.moment !== 'matin' || !toutFait(taches);
  ecrire('guide-compte', `${taches.filter(t => t.fait).length}/${taches.length}`);
  if (fini) {
    const passees = taches.filter(t => !t.fait).length;
    ecrire('guide-nom', 'Terminé');
    ecrire('guide-detail', passees ? `${passees} pour plus tard` : '');
  } else {
    const [nom, detail] = tache.nom.split(/ : (.+)/);
    ecrire('guide-nom', nom);
    ecrire('guide-detail', detail ?? '');
  }
  afficherChrono();
}

function afficherChrono() {
  const s = Math.max(0, Math.floor(((chrono.fin ?? Date.now()) - chrono.debut) / 1000));
  ecrire('guide-chrono', `${Math.floor(s / 60)}:${deux(s % 60)}`);
}


/* ==================================================================
   8. PASSER D'UN ÉCRAN À L'AUTRE
   ================================================================== */

let page = 'aujourdhui';
let miseAJourPrete = false;

function aller(nouvelle) {
  if (miseAJourPrete) return location.reload();
  page = nouvelle;
  document.querySelectorAll('[data-page]').forEach(p => { p.hidden = p.dataset.page !== page; });
  document.querySelector('.onglets').hidden = page === 'guide';
  if (page === 'guide') vueChoisie = chrono.moment;
  const onglet = page === 'blocage' ? 'reglages' : page;
  marquer('.onglets button', bouton => bouton.dataset.aller === onglet);
  moisVu = null;
  if (page === 'reglages') afficherReglages();
  afficher();
  scrollTo(0, 0);
}


/* ==================================================================
   9. DÉMARRAGE
   ================================================================== */

document.querySelectorAll('[data-aller]').forEach(bouton => {
  bouton.addEventListener('click', () => aller(bouton.dataset.aller));
});
$('mois-avant').addEventListener('click', () => changerMois(-1));
$('mois-apres').addEventListener('click', () => changerMois(1));

$('quelle-liste').append(...Object.entries(NOMS_LISTES).map(([value, textContent]) => element('option', { value, textContent })));
$('quelle-liste').addEventListener('change', () => { tacheOuverte = null; afficherEditeur(); });
$('ajouter').addEventListener('click', ajouterTache);
$('exporter').addEventListener('click', exporter);
$('importer').addEventListener('click', () => $('fichier').click());
$('fichier').addEventListener('change', async e => {
  const [fichier] = e.target.files;
  if (fichier) await importer(fichier);
  e.target.value = '';   // pour pouvoir reprendre le même fichier
});
document.querySelectorAll('[data-copier]').forEach(bouton => {
  bouton.addEventListener('click', () => copierDescription(bouton));
});

$('ajouter-pause').addEventListener('click', ajouterPause);
$('survie').addEventListener('click', basculerSurvie);
$('pompes-oui').addEventListener('click', () => repondrePompes(true));
$('pompes-non').addEventListener('click', () => repondrePompes(false));
$('mot').addEventListener('input', e => noterBien(e.target.value));
$('mot').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
$('lancer').addEventListener('click', lancerGuide);
$('guide-fait').addEventListener('click', () => avancerGuide(true));
$('guide-passer').addEventListener('click', () => avancerGuide(false));
document.querySelectorAll('[data-quitter]').forEach(bouton => bouton.addEventListener('click', quitterGuide));

document.querySelectorAll('[data-vue]').forEach(bouton => {
  bouton.addEventListener('click', () => { vueChoisie = bouton.dataset.vue; afficher(); });
});
document.querySelectorAll('[data-choix]').forEach(bouton => {
  bouton.addEventListener('click', () => choisir(bouton.dataset.choix));
});

// iOS garde l'app en mémoire : quand tu reviens dessus, on se remet sur le bon moment.
// Après plus d'une minute, on revient aussi sur Aujourd'hui.
let cacheeDepuis = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cacheeDepuis = Date.now(); return; }
  if (page === 'guide') return afficher();
  vueChoisie = null;
  if (page !== 'blocage' && Date.now() - cacheeDepuis > 60000) aller('aujourdhui');
  else afficher();
});

// Et si elle reste ouverte, on suit l'horloge.
let derniereMinute = '';
function suivreHorloge() {
  if (page === 'guide') afficherChrono();
  const minute = texteDate(maintenant()) + texteHeure(maintenant());
  if (minute === derniereMinute) return;
  derniereMinute = minute;
  afficher();
}
if (!chronoValable()) garderChrono(null);
aller(chrono && !chrono.fin ? 'guide' : 'aujourdhui');
suivreHorloge();
setInterval(suivreHorloge, 1000);

// Demande au téléphone de ne jamais faire le ménage dans nos données.
navigator.storage?.persist?.();

// Hors ligne et mises à jour : voir sw.js
if ('serviceWorker' in navigator) {
  const dejaInstallee = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.register('sw.js').then(inscription => {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) inscription.update().catch(() => {});   // pas de réseau : tant pis
    });
  }).catch(erreur => console.warn('Mode hors ligne indisponible :', erreur));

  // Une nouvelle version vient de s'installer : on recharge pour l'afficher.
  // Pas pendant que tu es dans les réglages : ça attend que tu changes d'écran.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!dejaInstallee) return;
    if (page === 'aujourdhui') location.reload();
    else miseAJourPrete = true;
  });
}
