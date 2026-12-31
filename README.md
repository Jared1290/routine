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

## Raccourci « Routine OK »

C'est lui que lance le bouton « Débloquer mon téléphone ». Il écrit la date du jour dans un fichier.

Dans l'app Raccourcis, crée un raccourci nommé exactement **Routine OK**, avec trois actions :

1. **Formater la date**
   - Date : la date actuelle
   - Format : **Personnalisé**
   - **Formater la chaîne** : `yyyy-MM-dd` (respecte les majuscules)
2. **Enregistrer le fichier**
   - Ce qu'on enregistre : la date de l'étape 1
   - Où : iCloud Drive, dossier de Raccourcis, sous le nom `routine.txt`
   - Désactive l'option qui demande où enregistrer
   - Active l'option qui écrase le fichier s'il existe
3. **Une action qui affiche un message** (notification ou alerte)
   - Texte : `C'est bon, téléphone débloqué`

Lance-le une fois à la main et accepte les autorisations. Puis vérifie dans l'app Fichiers que `routine.txt` contient la date du jour.

### Ce qui est vérifié ou pas

- Trouvés dans le guide d'Apple : « Formater la date », « Personnalisé », « Formater la chaîne » et l'adresse `shortcuts://run-shortcut?name=…`.
- « Enregistrer le fichier » vient d'une ancienne version du guide. Le nom a pu changer.
- Pas trouvés : le nom exact des deux options d'enregistrement et de l'action qui affiche un message. Je les décris au lieu d'inventer.
- Le dossier peut s'appeler « Shortcuts » ou « Raccourcis » selon l'endroit où tu le regardes.

Le reste du blocage (« Garde Routine », l'automatisation, le temps d'arrêt) viendra une fois ce bouton testé.
