[Retour au sommaire](../README.md)

## MLD:

![MLD butineuse façon Pierre Castrec](../MLD.png)

## MPD:

```sql
-- =============================================
-- 1. SUPPRESSION DES ANCIENNES TABLES
-- =============================================

DROP TABLE IF EXISTS VENTE;
DROP TABLE IF EXISTS EMPLACEMENT;
DROP TABLE IF EXISTS VISITE;
DROP TABLE IF EXISTS RECOLTE;
DROP TABLE IF EXISTS RUCHER;
DROP TABLE IF EXISTS FORMAT_POT;
DROP TABLE IF EXISTS MARCHE;
DROP TABLE IF EXISTS VARIETE;
DROP TABLE IF EXISTS RUCHE;
DROP TABLE IF EXISTS APICULTEUR;


-- =============================================
-- 2. CREATION DES TABLES PRINCIPALES
-- =============================================

CREATE TABLE IF NOT EXISTS APICULTEUR (
    num_adherent SERIAL PRIMARY KEY,
    nom VARCHAR(50) NOT NULL,
    prenom VARCHAR(50) NOT NULL,
    telephone VARCHAR(15) NOT NULL,
    date_adhesion DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS RUCHE (
    num_ruche SERIAL PRIMARY KEY,
    modele VARCHAR(15) NOT NULL,
    date_installation DATE NOT NULL,
    annee_reine SMALLINT NOT NULL
);

CREATE TABLE IF NOT EXISTS VARIETE (
    code_variete VARCHAR(5) PRIMARY KEY,
    libelle VARCHAR(30) NOT NULL,
    couleur VARCHAR(10) NOT NULL
);

CREATE TABLE IF NOT EXISTS MARCHE (
    num_marche SERIAL PRIMARY KEY,
    commune_marche VARCHAR(50) NOT NULL,
    date_marche DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS FORMAT_POT (
    code_format VARCHAR(5) PRIMARY KEY,
    contenance_g INT NOT NULL
);


-- =============================================
-- 3. CREATION DES TABLES DEPENDANTES
-- =============================================

CREATE TABLE IF NOT EXISTS RUCHER (
    code_rucher VARCHAR(10) PRIMARY KEY,
    nom_rucher VARCHAR(50) NOT NULL,
    commune VARCHAR(50) NOT NULL,
    type_emplacement VARCHAR(10) NOT NULL,
    num_adherent INT NOT NULL REFERENCES APICULTEUR(num_adherent)
);

CREATE TABLE IF NOT EXISTS RECOLTE (
    num_recolte SERIAL PRIMARY KEY,
    date_recolte DATE NOT NULL,
    poids_kg DECIMAL(6,2) NOT NULL,
    num_ruche INT NOT NULL REFERENCES RUCHE(num_ruche),
    code_variete VARCHAR(5) NOT NULL REFERENCES VARIETE(code_variete)
);


-- =============================================
-- 4. CREATION DES TABLES ASSOCIATIVES
-- =============================================

CREATE TABLE IF NOT EXISTS VISITE (
    num_adherent INT NOT NULL REFERENCES APICULTEUR(num_adherent),
    num_ruche INT NOT NULL REFERENCES RUCHE(num_ruche),
    date_visite DATE NOT NULL,
    observations TEXT,
    PRIMARY KEY (num_adherent, num_ruche, date_visite)
);

CREATE TABLE IF NOT EXISTS EMPLACEMENT (
    num_ruche INT NOT NULL REFERENCES RUCHE(num_ruche),
    code_rucher VARCHAR(10) NOT NULL REFERENCES RUCHER(code_rucher),
    date_debut DATE NOT NULL,
    date_fin DATE,
    PRIMARY KEY (num_ruche, code_rucher, date_debut)
);

CREATE TABLE IF NOT EXISTS VENTE (
    num_marche INT NOT NULL REFERENCES MARCHE(num_marche),
    code_variete VARCHAR(5) NOT NULL REFERENCES VARIETE(code_variete),
    code_format VARCHAR(5) NOT NULL REFERENCES FORMAT_POT(code_format),
    quantite INT NOT NULL,
    prix_unitaire DECIMAL(5,2) NOT NULL,
    PRIMARY KEY (num_marche, code_variete, code_format)
);
```

## Environnement technique et mise en place

Depuis Ubuntu, dans le dossier:
```bash
mkdir butineuses-api
cd butineuses-api
```

Lancement d'un conteneur Node.js avec montage du dossier courant dans ``/app``.
```bash
docker run -u 1000:1000 --rm -w /app -v $(pwd):/app -it -p 3000:3000 node:slim bash
```

Initialisation du projet Node.js
```bash
npm init -y
```

Installation des dépendances principales
```bash
npm install express typeorm pg dotenv reflect-metadata
```

Installation des dépendances de développement
```bash
npm install -D typescript tsx @types/node @types/express
```

Initialisation de TypeScript
```bash
npx tsc --init
```

Quitter le conteneur. Les fichiers créés dans ``/app`` étant synchronisés avec le dossier Ubuntu, la structure peut être créée depuis l'hôte.

Création de la structure du projet:
```bash
mkdir -p src/entities src/routes src/services src/migrations

touch src/data-source.ts
touch src/app.ts
touch src/index.ts
touch .env
touch .env.example
touch .gitignore
touch compose.yml
touch README.md
```

Dans ``.gitignore`` :
```
node_modules/
dist/
.env
```

Dans .env.example :
```dotenv
PORT=3000
PG_HOST=database
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=your_password
PG_DATABASE=db_name
```

Insérer vos propres données dans .env :
```dotenv
PORT=<mon_port>
PG_HOST=<mon_host>
PG_PORT=<mon_pg_port>
PG_USER=<mon_user>
PG_PASSWORD=<mon_password>
PG_DATABASE=<mon_db_name>
```

[Retour au sommaire](../README.md)