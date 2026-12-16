[Retour au sommaire](../README.md)

---

# Nouvelle demande client — Gestion de la transhumance & ventes

## Vue d'ensemble des nouvelles fonctionnalités et routes

Ordre | Fonctionnalité | Routes
--- | --- | ---
1 | Transhumance                | POST déplacements, GET emplacements
2 | Marchés et ventes           | GET, POST
3 | Statistiques commerciales   | GET ventes par marché

# Création des Services, Routes, Tests

## Les emplacements (Transhumance)
Fonctionnalités attendues :
- POST /emplacements : déplacer une ruche vers un autre rucher, en fermant son ancien emplacement et en conservant son historique.
- GET /ruches/:id/emplacements : récupérer l'historique des emplacements d'une ruche, du plus récent au plus ancien.

Créer les fichiers ``emplacements.routes.ts`` et ``emplacements.service.ts`` :
```bash
touch src/routes/emplacements.routes.ts
touch src/services/emplacements.service.ts
touch rest/emplacements.rest
```

[Transhumance | Services, Routes, Rest](./05/emplacements.md)

## Les marchés
Fonctionnalités attendues :
- GET /marches : récupérer la liste des marchés.

Créer les fichiers ``emplacements.routes.ts`` et ``emplacements.service.ts`` :
```bash
touch src/routes/marches.routes.ts
touch src/services/marches.service.ts
touch rest/marches.rest
```

[Marchés | Services, Routes, Rest](./05/marches.md)

## Les ventes
Fonctionnalités attendues :
- POST /ventes : enregistrer une vente (marché, variété, format, quantité et prix unitaire).

Créer les fichiers ``ventes.routes.ts`` et ``ventes.service.ts`` :
```bash
touch src/routes/ventes.routes.ts
touch src/services/ventes.service.ts
touch rest/ventes.rest
```

[Ventes | Services, Routes, Rest](./05/ventes.md)

## Les statistiques commerciales (update)

Fonctionnalités attendues :

- GET /stats/ventes-par-marche : récupérer le total des ventes regroupées par marché.

Créer les fichiers nécessaires si les statistiques commerciales sont séparées des statistiques de production existantes :

```bash
touch rest/stats-commerciales.rest
```

[Statistiques commerciales | Services, Routes, Rest](./05/stats-commerciales.md)

## Vérification des requêtes SQL générées

Depuis la console avec nos containers lancés :

```bash
docker compose logs -f application
```

Exécuter les request depuis le ``/rest/stats-commerciales.rest``.

Voir dans la console:

![Ce qu'il doit s'afficher dans la console](./images/6_demande_client.png)

En remise en forme:

```sql
SELECT
    m.num_marche,
    m.commune_marche,
    m.date_marche,
    SUM(v.quantite) AS total_quantite,
    SUM(v.quantite * v.prix_unitaire) AS chiffre_affaires
FROM marche m
INNER JOIN vente v
    ON v.num_marche = m.num_marche
GROUP BY
    m.num_marche,
    m.commune_marche,
    m.date_marche
ORDER BY m.date_marche ASC;
```

Client content !

---

[Retour au sommaire](../README.md)
