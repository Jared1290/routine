# Routine

Ma routine du matin et du soir, sur iPhone. Pas de serveur, pas de compte : les données restent sur le téléphone.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La structure de l'écran |
| `style.css` | Couleurs, tailles, animations |
| `app.js` | La logique. Heures et tâches de base sont tout en haut |
| `sw.js` | Le hors ligne et le numéro de version |
| `manifest.webmanifest` | Nom et icône de l'app installée |
| `icones/` | Les icônes PNG |

## Modifier l'app

1. Modifie le fichier dans VS Code et regarde le résultat avec Live Server.
2. Dans `sw.js`, augmente `VERSION` (1, puis 2, puis 3). **Sans ça, l'iPhone garde l'ancienne version.**
3. Envoie sur GitHub. La mise en ligne peut prendre jusqu'à 10 minutes.
4. Rouvre l'app avec internet : elle se recharge toute seule.

Tes cases cochées ne bougent pas. Ne change pas l'`id` d'une tâche, et ne renomme pas le dépôt GitHub : l'icône pointe sur son adresse.

Pour voir l'app à une autre heure, ajoute `?heure=` à l'adresse sur ton PC :
`http://127.0.0.1:5500/?heure=2027-01-04T21:47`

## Installer sur l'iPhone

1. Ouvre l'adresse de l'app dans Safari.
2. Partager, puis « Sur l'écran d'accueil ».
3. Laisse « Ouvrir comme app web » activé, puis « Ajouter ».
4. Ouvre l'app depuis son icône **une fois avec internet**, attends 5 secondes. Ensuite elle marche en mode avion.

L'app installée et Safari n'ont pas les mêmes données : coche toujours depuis l'icône.

## Sauvegarder mes données

Réglages > Exporter. Pour les remettre : Réglages > Importer. L'import remplace tout.

## Installer le blocage

**C'est un frein, pas un coffre-fort.** Tu peux le contourner en désactivant l'automatisation ou en lançant « Routine OK » à la main.

Le même guide est dans l'app : Réglages > Installer le blocage. Les options marquées * n'ont pas de nom vérifié : cherche le plus proche dans Raccourcis.

### 1. Raccourci « Routine OK »

Le nom doit être exactement celui-là : c'est lui que lance le bouton « Débloquer mon téléphone ».

1. **Formater la date** : Date actuelle, format Personnalisé, `yyyy-MM-dd`.
2. **Enregistrer** dans iCloud Drive, dossier Shortcuts, sous le nom `routine.txt`. Sans demander où*, en écrasant l'ancien*.
3. **Afficher la notification** : « C'est bon, téléphone débloqué ».

### 2. Raccourci « Garde Routine »

Le plus rapide : dans l'app, copie la description, colle-la dans un nouveau raccourci, puis compare.

1. **Formater** la date actuelle, format Personnalisé, `EEEE` (donne « lundi »).
2. **Si** le texte `lundi mardi mercredi jeudi` **contient** la date formatée. Tout le reste va à l'intérieur.
3. **Formater** la date actuelle, format Personnalisé, `yyyy-MM-dd`.
4. **Récupérer le fichier depuis** Shortcuts **au chemin** `routine.txt`, sans erreur s'il est introuvable*.
5. **Si** le fichier **possède n'importe quelle valeur** : **Obtenir le texte de** Fichier, puis **Si** ce texte contient la date du jour, rien. L'app s'ouvre.
6. Dans les deux **Sinon** : **Afficher la notification** « Routine d'abord », puis **Accéder à l'écran d'accueil**.

### 3. L'automatisation

1. Raccourcis, **Automatisation**, **+**.
2. Colle la description copiée dans l'app, ou choisis le déclencheur **App** : TikTok, Instagram, YouTube, Snapchat, « Est ouvert » seulement.
3. Elle doit lancer **Garde Routine**, sans confirmation*.

À laisser libre : Téléphone, Messages, Horloge, CFF, Plans, banque.

### 4. Le soir

Réglages de l'iPhone > **Temps d'écran** > **Programme de temps d'écran** (« Temps d'arrêt » sur d'autres versions d'iOS). Une plage ne peut pas passer minuit, il en faut donc deux :

1. Soir : **22:30 à 23:59**.
2. Nuit : **00:00 à 05:45**.

Dans les deux, sous **Catégories autorisées**, décoche les apps à bloquer. Une app sans sa propre ligne est dans « Tous les autres ». Si tu décoches cette ligne, ajoute d'abord Horloge, Raccourcis et les apps à laisser libres dans **Toujours autorisées**.

Si tu choisis les jours, la plage de la nuit tombe le lendemain : le soir du dimanche va avec la nuit du lundi.

Si tu changes tes jours de cours dans l'app, change-les aussi dans « Garde Routine » : l'app ne peut pas parler à Raccourcis.

## Les modes

- **Survie** : aérer, 5 pompes, douche, rien le soir. Le jour compte. 2 fois par semaine maximum.
- **Pause** : Réglages > Pause. Série gelée. « Débloquer » reste affiché.
- **+2 pompes** : proposé après 14 jours sans raté. Ne change que le matin.
- **Lancer la routine** : une tâche à la fois, avec chrono.
- **Les phrases** : dans `MESSAGES`, en haut de `app.js`.
