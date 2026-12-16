# Projet « Les Butineuses »

Bienvenue dans la documentation du projet Les Butineuses.

Cette documentation est divisée en plusieurs parties afin de
faciliter sa lecture, sa maintenance et son évolution.

---

## Sommaire

### Enoncé

- [Présentation et objectifs](./StepByStep/00-Enonce.md)

### Préparatifs

- [Modèles de données (MLD, MPD) | Environnement technique et mise en place](./StepByStep/00-Preparatifs.md)

### I - Configuration du projet

- [Étape 1 — Base et connexion](./StepByStep/01-Install_Config.md)

### II - Création des Entités

- [Étape 2 — Entités TypeORM](./StepByStep/02-Entities.md)
    - [2. 1 — Relations](./StepByStep/02.1-Relations.md)
    - [2. 2 — Valeurs Limites](./StepByStep/02.2-Limited_Values.md)
    - [2. 3 — Enregistrer et Vérifier](./StepByStep/02.3-CheckItOut.md)

### III - API REST & Errors

- [Étape 3 & 4 — API REST | Gestions des erreurs](./StepByStep/03-api.md)
    - [3. 1 — Services, Routes, Test](./StepByStep/03.1-services_routes.md)

### IV - Les statistiques avec TypeORM QueryBuilder
- [Étape 5 — Requêtes d'agrégation](./StepByStep/04-agreg.md)

---

PLUS TARD

**Évolutions futures (demandes du client) :**

Ordre | Fonctionnalité | Routes
--- | --- | ---
7 | Transhumance                | POST déplacements, GET emplacements
8 | Marchés et ventes           | GET, POST
9 | Statistiques commerciales   | GET ventes par marché