# Tour mixte de Dubaï

Étude interactive d’une tour fictive de 40 niveaux en bord de mer. Une coupe interactive, des maquettes 3D et des calculs reproductibles traduisent les décisions du [cahier des charges](programme.pdf).

## Utiliser le projet

Ouvrir `index.html` dans un navigateur moderne, ou servir le dossier avec `python3 -m http.server 8000` et visiter `http://localhost:8000`. La modélisation et les calculs fonctionnent localement.

- **Maquettes 3D** — Explorer le bâtiment entier, le plateau de bureaux tech, les commerces et la galerie, quatre logements meublés et les trois rooftops. Choisir Jour, Heure dorée ou Nuit pour comparer les reliefs de la façade et l’éclairage des espaces. Glisser pour tourner, utiliser la molette ou les boutons pour zoomer. Les commandes de caméra sont accessibles au clavier.
- **Coupe** — Sélectionner une partie du bâtiment pour en lire les usages. Les plateaux de bureaux et les logements représentent chacun 21 000 m² utiles dans l’hypothèse de travail.
- **Calculs** — Modifier la profondeur d’un balcon, l’évaporation imposée sur les bassins ou le loyer net d’un lot fictif. La page des scénarios rassemble les hypothèses et résultats de l’étude.

## Lire les résultats

Pour une baie de 2,40 m, avec un soleil à 45° face à la façade, un balcon horizontal de 1 m ombre environ 42 % de sa hauteur. À 2 m, cette part passe à 83 %. Avec 212 m² de bassins et 5 mm d’évaporation, le modèle calcule 1,06 m³ de perte quotidienne. Le cas financier de référence donne environ 1 229 398 AED en valeur actualisée pour un lot conservé vingt ans, contre 1 200 000 AED pour sa cession immédiate.

Les bâtiments voisins, les aménagements intérieurs et le site sont des esquisses. Les surfaces, loyers, tarifs, rendements et profils de consommation sont des hypothèses d’étude. Une étude locale, des observations datées et des validations professionnelles sont nécessaires pour conclure sur la constructibilité ou la rentabilité d’une opération réelle.

## Réalisation

Boussad SADOU (BSD25) a défini le programme, les usages, les principes d’architecture et les objectifs économiques. Codex a développé le prototype et ses modèles numériques à partir de ces choix.
