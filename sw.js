// Fait marcher l'app sans internet : tous les fichiers sont gardés sur le téléphone.
//
// À CHAQUE MODIFICATION de l'app, augmente ce numéro avant d'envoyer sur GitHub.
// Sans ça, l'iPhone garde l'ancienne version.
const VERSION = 4;

const CACHE = 'routine-v' + VERSION;

const FICHIERS = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'manifest.webmanifest',
  'icones/apple-touch-icon.png',
  'icones/icone-192.png',
  'icones/icone-512.png'
];

// Nouvelle version : on retélécharge tout. "reload" évite de reprendre de vieux fichiers
// que le navigateur aurait gardés de son côté.
self.addEventListener('install', evenement => {
  evenement.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Puis on jette les anciennes versions. Seulement les nôtres : tes autres sites
// sur la même adresse GitHub partagent le même espace.
self.addEventListener('activate', evenement => {
  evenement.waitUntil(
    caches.keys()
      .then(noms => noms.filter(nom => nom.startsWith('routine-v') && nom !== CACHE))
      .then(vieux => Promise.all(vieux.map(nom => caches.delete(nom))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', evenement => {
  const { request } = evenement;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  evenement.respondWith(enLocal ? reseauPuisCache(request) : cachePuisReseau(request));
});

// Sur ton PC (Live Server), le réseau passe en premier : tes modifs se voient tout de suite.
const enLocal = ['localhost', '127.0.0.1'].includes(location.hostname);

async function cachePuisReseau(request) {
  return await dansLeCache(request) ?? fetch(request);
}

async function reseauPuisCache(request) {
  try {
    return await fetch(request);
  } catch (erreur) {
    const copie = await dansLeCache(request);
    if (copie) return copie;
    throw erreur;
  }
}

async function dansLeCache(request) {
  const cache = await caches.open(CACHE);
  return cache.match(request, { ignoreSearch: true });
}
