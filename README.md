# Marina Vertex · Tour mixte de Dubaï

**[Ouvrir le projet dans le navigateur](https://bsd25.github.io/tour-dubai/)** · [Visite 3D](https://bsd25.github.io/tour-dubai/atelier/maquette.html) · [Cahier des charges de 16 pages](https://bsd25.github.io/tour-dubai/atelier/programme.pdf)

Comment faire cohabiter logements, bureaux et commerces dans une tour de 40 niveaux en bord de mer à Dubaï ? Cette étude relie le programme architectural à des choix que l’on peut tester. Les bureaux et les logements disposent chacun de 21 000 m² utiles dans l’hypothèse retenue. Trois terrasses avec piscine sont accessibles sans supplément aux usagers autorisés.

## Explorer le projet

| Ressource | Ce qu’on peut y faire |
| --- | --- |
| [Maquettes 3D](https://bsd25.github.io/tour-dubai/atelier/maquette.html) | Faire tourner la tour, explorer un plateau de bureaux tech, une galerie commerciale, quatre logements du studio au T4 et trois rooftops. |
| [Coupe interactive](https://bsd25.github.io/tour-dubai/atelier/index.html#coupe) | Situer les commerces aux niveaux 1 à 3, les bureaux aux niveaux 4 à 18, le sport au niveau 19 et les logements aux niveaux 20 à 40. |
| [Eau et ombrage](https://bsd25.github.io/tour-dubai/atelier/index.html#calculs) | Faire varier l’évaporation des bassins ou la profondeur des balcons. Avec 212 m² d’eau et 5 mm d’évaporation par jour, les bassins perdent 1,06 m³ par jour dans le modèle. |
| [Scénarios d’exploitation](https://bsd25.github.io/tour-dubai/atelier/scenarios.html) | Comparer la consommation horaire des bureaux et étudier la répartition entre vente et location de 300 lots sur 20 ans. |
| [Variante à deux tours](https://bsd25.github.io/tour-dubai/variante.html) | Comparer le parti architectural principal avec deux volumes séparés pour les bureaux et les logements. |

Les [dix fichiers GLB](https://bsd25.github.io/tour-dubai/atelier/maquettes-3d.zip) s’ouvrent aussi dans Blender. La parcelle est fictive. Les dimensions, consommations et loyers sont des hypothèses destinées à comparer les choix de conception. Le [guide de l’atelier](atelier/README.md) détaille les méthodes et les limites.

## Exécuter et vérifier

Pour visiter l’atelier hors ligne, décompresser le dépôt puis ouvrir `atelier/index.html`. Pour servir les deux variantes, lancer `python3 -m http.server 8000` à la racine et ouvrir `http://localhost:8000`. La variante à deux tours utilise Three.js en ligne et propose un rendu local de secours.

Avec Node.js 22 et npm, lancer `npm run check` à la racine. Cette commande vérifie la syntaxe et exécute les tests de géométrie, d’énergie et d’économie.

## Contributions

Boussad SADOU (BSD25) a défini le programme, les usages des espaces partagés et les objectifs économiques. Le prototype et ses modèles numériques ont été développés avec Codex à partir de ces choix.
