# Rapport de vérification — Marina Vertex v1.1.0

Date de revue : 9 décembre 2026. Vérification du **prototype de visualisation**, et non de la faisabilité du bâtiment.

## Contrôles effectués

| Vérification | État | Remarque |
| --- | --- | --- |
| Syntaxe des 6 modules JavaScript | **OK** | `npm run lint` sous Node 22 |
| Tests automatiques de géométrie, projection, interface et repli Canvas | **OK** | 14 tests réussis, `npm test` |
| Tour de bureaux : 40 niveaux | **OK** | 150 m pour la seule tour + socle de 14,1 m, dimensions conceptuelles |
| Trois piscines sur les trois toits | **OK** | Présence codée et test de l'inventaire |
| Équipements du podium sans collision avec les tours | **OK** | Vérification des emprises 2D ; le terrain a été déplacé |
| Répartition des 5 vues et boutons | **OK en simulation DOM** | Vues, sélection d'étage, mode nuit, repères, filaire et réinitialisation |
| Connexion Internet absente / WebGL indisponible | **OK en simulation** | Le moteur local Canvas est initialisé sans bibliothèque distante |
| Aperçu du modèle hors ligne | **OK indicatif** | Image PNG générée à partir des tracés Canvas, non capture d'un vrai navigateur |
| Fichiers statiques et chemins relatifs | **OK** | Les modules sont sous `src/`, la CI prépare `dist/` uniquement |
| Tests en navigateur réel, souris, tactile, FPS | **À confirmer** | Le navigateur automatisé de l'environnement renvoie `ERR_BLOCKED_BY_ADMINISTRATOR` lors de la navigation ; impossible de valider la vue WebGL réelle ici |
| Publication GitHub / GitHub Pages | **En attente** | Accès dépôt en écriture refusé par le connecteur (`403`) ; Pages à activer après autorisation |
| Plans d'intérieur détaillés, BIM, devis, rentabilité, réglementation | **Hors périmètre de v1.1** | À produire lors des sprints B et C avec données et professionnels compétents |

## Problèmes repérés puis corrigés

1. Les premières coordonnées de caméra coupaient la partie supérieure de la tour dans la projection simplifiée ; cadrage revu et aperçu vérifié.
2. Le terrain de sport était placé sous l'emprise de la résidence : déplacé sur la partie disponible du podium ; test anti-chevauchement ajouté.
3. Des géométries Three.js identiques étaient allouées plusieurs fois : géométries de boîtes, plans et cylindres réutilisées.
4. Le mode filaire clonait des matériaux à chaque activation : bascule sur les matériaux partagés, sans créer ces clones.
5. Dépendance intégrale au CDN Three.js : ajout d'un moteur 3D Canvas local et d'un délai de repli.
6. Les cinq tests initiaux ne couvraient pas les commandes UI : enrichissement jusqu'à 14 tests et vérifications syntaxiques.
7. La CI déployait potentiellement la documentation et les tests : création d'un répertoire de publication dédié `dist/`.
8. Les boutons n'indiquaient pas leur état aux technologies d'assistance : ajout de `aria-pressed` et d'indices de focus.
9. L'emprise documentaire du socle ne correspondait pas au volume rendu : corrigée à 2 772 m² indicatifs.

## À faire lors de la connexion GitHub

1. Autoriser `BSD25/tour-dubai` dans la connexion GitHub ChatGPT. Ne pas partager de mot de passe ni de token dans le chat.
2. Importer l'archive dans le dépôt et lancer `npm run check` dans GitHub Actions.
3. Dans **Settings → Pages**, choisir **GitHub Actions** comme source, et vérifier le déploiement.
4. Tester la page publiée dans Chrome, Safari et sur smartphone : ouverture de la scène WebGL, trois piscines, glisser/zoom, cinq vues, modes, terminal console sans erreur.
5. Planifier les travaux des agents (voir `docs/ROADMAP.md`) et la géométrie intérieure.

## Avertissements de portée

La prévisualisation est schématique ; **aucune conformité, stabilité, capacité structurelle, performance énergétique ou rentabilité n'a été validée**. Aucun agent extérieur n'a été exécuté en autonomie. Une revue manuelle dans un navigateur connecté reste indispensable avant d'affirmer que le site WebGL est prêt pour la production.