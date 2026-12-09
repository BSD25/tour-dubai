# Feuille de route et tâches à déléguer

Les rôles d'`AGENTS.md` sont **préparés, mais pas des agents autonomes actuellement exécutés**. Une fois les autorisations GitHub accordées, on pourra utiliser cette feuille de route pour créer les issues et branches.

## Sprint A — livraison publiable (prioritaire)

| Lot | Responsable prévu | Branche cible | Critères de validation |
| --- | --- | --- | --- |
| Cadrage / surfaces | Agent Architecture & BIM | `feature/architecture` | 40 niveaux bureaux, 22 résidences, 3 niveaux commerces, dimensions et intersections vérifiées |
| Enrichissement 3D | Agent Visualisation 3D | `feature/scene` | caméras, trois piscines visibles, moteur local disponible si WebGL/CDN échoue |
| Navigation UX | Agent UX & Frontend | `feature/ux` | 5 vues, clavier et touch, boutons accessibles, petits écrans |
| Comparatif économique | Agent Économie & Environnement | `feature/economics` | grille d'hypothèses CAPEX/OPEX/revenus, sans hypothèse présentée comme un résultat |
| Tests et déploiement | Agent QA & DevOps | `feature/qa` | `npm run check` vert, Pages configuré et URL de publication vérifiée |

## Sprint B — modèles architecturaux de niveau supérieur

1. **Bureaux** : noyaux techniques, circulation, cloisons modulables, exemples de plateaux, salles de réunion, restauration.
2. **Résidences** : typologies de logements, dégagements, noyaux, terrasses, surfaces exploitables, séparations public/privé.
3. **Commerces** : trames de boutiques, entrées, flux piétons, livraisons, accessibilité et extraction restaurant.
4. **Rooftops** : variantes de piscines, terrain sportif, salle de sport, charges indicatives et composants structurels à étudier.
5. **Méthodes** : export GLB / IFC à envisager selon l'outil d'architecture choisi, cotes et matériaux, documentation des variantes.

## Sprint C — faisabilité et arbitrage financier

- Étude de site : parcelle, gabarits urbanistiques, climat, vent, eau, corrosion, réseaux, sécurité incendie.
- Pré-dimensionnement par bureaux d'étude qualifiés ; piscines et charges en toiture prioritaires.
- Modèle comparatif bureaux seuls / programme mixte / variantes avec ou sans espaces communs.
- Coût de construction, recettes locatives, charges d'exploitation, taux d'occupation et scénarios ; conclure seulement à partir de données fiabilisées.

## Blocage GitHub à lever

Le dépôt identifié est `BSD25/tour-dubai`. La connexion GitHub interrogée le 09/12/2026 retourne `403 Resource not accessible by integration` pour l'écriture ; aucune installation d'application donnant accès au dépôt n'a été trouvée. Après octroi des droits, initialiser `main`, importer les fichiers, exécuter les tests, activer GitHub Pages et ouvrir les issues des cinq lots.

**Aucun projet n'a été poussé sur GitHub tant que ce blocage subsiste.**