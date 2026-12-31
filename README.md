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

Le même guide est dans l'app : Réglages > Installer le blocage. Les noms marqués * ne sont pas vérifiés : cherche le plus proche dans Raccourcis.

### 1. Raccourci « Routine OK »

Le nom doit être exactement celui-là : c'est lui que lance le bouton « Débloquer mon téléphone ».

1. **Formater la date** : Date actuelle, format Personnalisé, `yyyy-MM-dd`.
2. **Enregistrer** dans iCloud Drive, dossier Shortcuts, sous le nom `routine.txt`. Sans demander où*, en écrasant l'ancien*.
3. **Afficher la notification** : « C'est bon, téléphone débloqué ».

### 2. Raccourci « Garde Routine »

1. **Formater la date** : Date actuelle, format Personnalisé, `EEEE` (donne « lundi »).
2. **Si*** le texte `lundi mardi mercredi jeudi` contient ce jour, faire les étapes 3 à 6. Les autres jours, rien.
3. **Formater la date** : Date actuelle, format Personnalisé, `yyyy-MM-dd`.
4. **Obtenir le fichier*** `routine.txt` dans Shortcuts, sans erreur s'il est introuvable*.
5. **Si*** le fichier contient la date du jour : rien, l'app s'ouvre.
6. **Sinon*** : **Afficher la notification** « Routine d'abord », puis l'action qui ramène à l'**écran d'accueil***.

### 3. L'automatisation

1. Raccourcis, onglet **Automatisation**, nouvelle automatisation.
2. Déclencheur **App** : TikTok, Instagram, YouTube, Snapchat. **Est ouvert** seulement.
3. Exécution immédiate*, sans confirmation.
4. Lancer **Garde Routine**.

À laisser libre : Téléphone, Messages, Horloge, CFF, Plans, banque.

### 4. Le soir

Réglages > Temps d'écran > Temps d'arrêt, de 22h30 à 5h45.

Si tu changes tes jours de cours dans l'app, change-les aussi dans « Garde Routine » : l'app ne peut pas parler à Raccourcis.
