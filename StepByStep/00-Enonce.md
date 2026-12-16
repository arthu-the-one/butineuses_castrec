[Retour au sommaire](../README.md)

# Projet « Les Butineuses » — De la base de données à l'API

## Objectif

Vous allez transformer la base de données de la coopérative en une **API REST** fonctionnelle, qui remplacera les carnets papier des apiculteurs.

## Environnement technique et mise en place

Organisez le code ainsi, une entité par fichier et une route par ressource :

```text
butineuses-api/
├── src/
│   ├── data-source.ts
│   ├── app.ts
│   ├── index.ts
│   ├── entities/
│   ├── routes/
│   ├── services/
│   └── migrations/
├── .env.example
├── compose.yml
└── README.md
```

Les identifiants de connexion (hôte, port, utilisateur, mot de passe, nom de la base) vont dans un fichier `.env`, qui ne doit **jamais** être versionné. Fournissez un `.env.example` à la place.

## Travail demandé

### Étape 1 — Base et connexion

1. Créez la base PostgreSQL `butineuses` (via Docker Compose ou une installation locale).
2. Configurez le `DataSource` TypeORM à partir des variables du `.env`.
3. Démarrez avec `synchronize: true` pour avancer vite, puis comparez le schéma généré à votre MPD (tables, types, clés). Toute différence est une erreur à corriger côté entités.

### Étape 2 — Entités TypeORM

Créez une entité par table du MPD. Les points à respecter :

- Les noms de colonnes en base doivent être ceux du MPD (`snake_case`), même si vos propriétés TypeScript sont en `camelCase`.
- Chaque clé étrangère devient une relation `@ManyToOne` (côté enfant) et `@OneToMany` (côté parent), avec le `@JoinColumn` correspondant.
- La table `visite` a une **clé primaire composée** de trois colonnes (`num_adherent`, `num_ruche`, `date_visite`). Cherchez comment la déclarer avec plusieurs `@PrimaryColumn` associés à des `@ManyToOne`.
- Les valeurs limitées (`type_emplacement`, `modele`, `couleur`) doivent être restreintes à la liste donnée dans l'énoncé, par une énumération ou une contrainte `CHECK`.

### Étape 3 — API REST

Implémentez au minimum les routes suivantes. Les réponses sont en JSON, avec les codes HTTP adaptés (200, 201, 204, 400, 404, 409).

| Méthode et route | Action |
| --- | --- |
| `GET /apiculteurs`, `GET /apiculteurs/:id` | Lister, consulter (avec ses ruchers) |
| `POST /apiculteurs`, `PUT /apiculteurs/:id`, `DELETE /apiculteurs/:id` | Créer, modifier, supprimer |
| `GET /ruchers`, `POST /ruchers` | Lister (avec le responsable), créer |
| `GET /ruchers/:code/ruches` | Ruches d'un rucher |
| `GET /ruches/:id`, `POST /ruches` | Consulter, créer |
| `POST /ruches/:id/visites` | Enregistrer une visite (apiculteur, date, observations) |
| `GET /ruches/:id/visites` | Historique des visites, de la plus récente à la plus ancienne |
| `GET /varietes` | Lister les variétés de miel |
| `POST /recoltes` | Enregistrer une récolte (ruche, variété, date, poids) |
| `GET /recoltes?varieteId=&du=&au=` | Lister les récoltes avec filtres facultatifs |
| `GET /stats/production-par-variete` | Total des kilos récoltés par variété |
| `GET /stats/production-par-rucher` | Total des kilos récoltés par rucher |

### Étape 4 — Règles de gestion et erreurs

L'API doit refuser les données incohérentes avec un message clair :

- `400` si un champ obligatoire manque, si le poids d'une récolte est négatif ou nul, ou si une date est invalide.
- `404` si la ruche, le rucher ou l'apiculteur demandé n'existe pas.
- `409` si la visite existe déjà (même apiculteur, même ruche, même date).
- On ne peut pas supprimer un apiculteur encore responsable d'un rucher : choisissez et documentez votre comportement (refus ou réaffectation).

### Étape 5 — Requêtes d'agrégation

Les deux routes `/stats` doivent utiliser le `QueryBuilder` de TypeORM (`SUM`, `GROUP BY`, jointures), pas un calcul en JavaScript après avoir tout chargé en mémoire. Indiquez dans le README la requête SQL générée.

## Niveau 2 : transhumance et ventes

Partez de votre MPD complet. Les ruches changent de rucher au fil de la saison, et la coopérative vend son miel sur les marchés.

**Transhumance.** La table `emplacement` remplace la clé étrangère `code_rucher` de `ruche`. Cela impose de modifier l'entité `Ruche` et les routes du niveau 1 qui s'appuyaient sur cette clé (`GET /ruchers/:code/ruches` ne renvoie plus que les ruches actuellement présentes).

| Méthode et route | Action |
| --- | --- |
| `POST /ruches/:id/deplacements` | Déplacer une ruche vers un autre rucher à une date donnée |
| `GET /ruches/:id/emplacements` | Historique des emplacements de la ruche |
| `POST /marches`, `GET /marches` | Créer et lister les marchés |
| `POST /marches/:id/ventes` | Enregistrer une vente (variété, format de pot, quantité, prix unitaire) |
| `GET /stats/ventes-par-marche` | Chiffre d'affaires et nombre de pots par marché |

Règles de gestion supplémentaires :

- Un déplacement **ferme** l'emplacement en cours (sa `date_fin` est renseignée) et en **ouvre** un nouveau. Les deux opérations doivent se faire dans une seule transaction.
- Une ruche ne peut pas avoir deux emplacements ouverts en même temps, et `date_fin` ne peut pas précéder `date_debut`.
- Le prix unitaire et la quantité d'une vente sont strictement positifs. Le chiffre d'affaires d'un marché est la somme de `quantite × prix_unitaire`.

[Retour au sommaire](../README.md)