[Retour au sommaire](../README.md)

---

## Pourquoi des routes dédiées aux statistiques ?

Jusqu'à présent, les routes de l'API permettaient principalement de gérer les différentes ressources de la base de données : récupérer des apiculteurs, créer des ruches, enregistrer des visites ou encore consulter les récoltes.

Ces opérations portent sur des enregistrements individuels ou des listes d'enregistrements.

Les statistiques répondent à un besoin différent : elles permettent de regrouper et de calculer des informations à partir des données déjà enregistrées.

Par exemple, au lieu de simplement récupérer la liste des récoltes, on souhaite connaître :

- La quantité totale de miel récoltée pour chaque variété.

- La quantité totale de miel récoltée pour chaque rucher.

Ces résultats ne correspondent pas directement à une table de la base de données. Ils sont calculés à partir de plusieurs enregistrements et parfois de plusieurs tables.

C'est pourquoi nous créons une section dédiée aux statistiques, avec des routes spécifiques commençant par `/stats`.

## Pourquoi utiliser QueryBuilder ?

Pour réaliser ces calculs, nous utilisons le **QueryBuilder** de **TypeORM**.

**QueryBuilder** permet de construire des **requêtes SQL** plus complexes directement depuis **TypeORM**, notamment lorsqu'il faut :

- Effectuer des **jointures** entre plusieurs tables `JOIN`.

- **Calculer** des sommes `SUM`.

- **Regrouper** les résultats `GROUP BY`.

- Appliquer des **conditions** de filtrage `WHERE`.

L'intérêt est de laisser **PostgreSQL** effectuer directement les calculs, plutôt que de récupérer toutes les données dans l'application pour ensuite les traiter en **JavaScript**.

Cela permet également de conserver une requête structurée et adaptée aux relations définies dans nos entités **TypeORM**.

---

# Réaliser les deux routes demandées :

Fonctionnalités attendues :

- GET /stats/production-par-variete : récupérer le total des kilos récoltés par variété.
- GET /stats/production-par-rucher : récupérer le total des kilos récoltés par rucher.

Créer les fichiers ``stats.routes.ts``, ``stats.service.ts`` et ``rest/stats.rest`` :
```bash
touch src/routes/stats.routes.ts
touch src/services/stats.service.ts
touch rest/stats.rest
```

[Stats | Services, Routes, Rest](./03.1/stats.md)

## Vérification des requêtes SQL générées

Depuis la console avec nos containers lancés :

```bash
docker compose logs -f application
```

Exécuter les request depuis le ``/rest/stats.rest``.

Voir dans la console:

![Ce qu'il doit s'afficher dans la console](./images/5_agreg_good.png)

En remise en forme:

```sql
SELECT
    variete.code_variete AS "codeVariete",
    variete.libelle AS "libelle",
    SUM(recolte.poids_kg) AS "totalKg"
FROM recolte
INNER JOIN variete
    ON variete.code_variete = recolte.code_variete
GROUP BY
    variete.code_variete,
    variete.libelle
ORDER BY variete.libelle ASC;
```

```sql
SELECT
    rucher.code_rucher AS "codeRucher",
    rucher.nom_rucher AS "nomRucher",
    rucher.commune AS "commune",
    SUM(recolte.poids_kg) AS "totalKg"
FROM recolte
INNER JOIN ruche
    ON ruche.num_ruche = recolte.num_ruche
INNER JOIN emplacement
    ON emplacement.num_ruche = ruche.num_ruche
    AND emplacement.date_debut <= recolte.date_recolte
    AND (
        emplacement.date_fin IS NULL
        OR emplacement.date_fin >= recolte.date_recolte
    )
INNER JOIN rucher
    ON rucher.code_rucher = emplacement.code_rucher
GROUP BY
    rucher.code_rucher,
    rucher.nom_rucher,
    rucher.commune
ORDER BY rucher.nom_rucher ASC;
```

Magnifico !

---

[Retour au sommaire](../README.md)
