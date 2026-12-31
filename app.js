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
    plus2: null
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

function estCours(date) {
  const jour = instant(date, '12:00').getDay() || 7;   // getDay() donne 0 le dimanche
  return reglages().joursCours.includes(jour);
}

function lendemain(date) {
  const d = instant(date, '12:00');
  d.setDate(d.getDate() + 1);
  return texteDate(d);
}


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
  const attendChoix = soirDeCours && !jour.choix;

  document.body.dataset.moment = ecran.moment;
  ecrire('date', dateLisible(ecran.date));
  ecrire('info', infoDuJour(jour));
  ecrire('compte', attendChoix ? '' : `${faites}/${taches.length}`);
  marquer('[data-vue]', bouton => bouton.dataset.vue === ecran.moment);
  marquer('[data-choix]', bouton => bouton.dataset.choix === jour.choix);

  $('choix').hidden = !soirDeCours || attendChoix;
  $('question').hidden = !attendChoix;
  $('pied').hidden = ecran.moment !== 'matin';
  $('debloquer').hidden = !toutFait(jour.matin);

  afficherProgression(taches.length, faites);
  afficherRebours(jour);
  afficherTaches(taches);
}

function infoDuJour(jour) {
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
   6. DÉMARRAGE
   ================================================================== */

document.querySelectorAll('[data-vue]').forEach(bouton => {
  bouton.addEventListener('click', () => { vueChoisie = bouton.dataset.vue; afficher(); });
});
document.querySelectorAll('[data-choix]').forEach(bouton => {
  bouton.addEventListener('click', () => choisir(bouton.dataset.choix));
});

// iOS garde l'app en mémoire : quand tu reviens dessus, on se remet sur le bon moment.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  vueChoisie = null;
  afficher();
});

// Et si elle reste ouverte, on suit l'horloge.
let derniereMinute = '';
function suivreHorloge() {
  const minute = texteDate(maintenant()) + texteHeure(maintenant());
  if (minute === derniereMinute) return;
  derniereMinute = minute;
  afficher();
}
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
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (dejaInstallee) location.reload();
  });
}
