[Retour au sommaire](../README.md)

---

[Suite (Services & Routes)](./03.1-services_routes.md)

# 3 & 4 — API REST & Gestion des erreurs

## Vue d'ensemble des fonctionnalités et des routes

Ordre |	Fonctionnalité | Routes
--- | --- | ---
1 |	Apiculteurs                 | GET liste, GET détail
2 |	Apiculteurs                 | POST, PUT, DELETE
3 |	Ruchers et ruches           | GET, POST
4 |	Visites                     | GET historique, POST visite
5 |	Variétés et récoltes        | GET, POST
6 |	Statistiques                | GET production par variété et rucher

## Préparer Express

Configurer dans ``src/app.ts`` :
```ts
import express from 'express';

const app = express();

// Permet à Express de lire les requêtes au format JSON
app.use(express.json());

export default app;
```

Définir dans le point d'entrée ``src/index.ts`` :
```ts
import { AppDataSource } from './data-source.js';
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

AppDataSource.initialize()
    .then(() => {
        console.log('Connexion à PostgreSQL réussie !');

        app.listen(PORT, () => {
            console.log(`Serveur démarré sur le port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Erreur de connexion à PostgreSQL :', error);
    });
```

Vérifier au démarrage:
```bash
docker compose up -d
docker compose logs -f application
```

Résultat:
![Tables](./images/4_good_on_port3000.png)

Pour tester les prochaines fonctions de l'API, créer le dossier `/rest` pour y regrouper les fichiers de test des requêtes HTTP
```bash
mkdir -p rest
```

Créer le fichier ``src/middlewares/errors.ts`` pour configurer les erreurs:
```bash
mkdir -p src/middlewares
touch src/middlewares/errors.ts
```

Ajouter cette base dans ``errors.ts`` :
```ts
import type { Request, Response, NextFunction } from 'express';

// Erreur HTTP de base
export class HttpError extends Error {
    constructor(
        readonly statusCode: number,
        message: string
    ) {
        super(message);
        this.name = this.constructor.name;
    }
}

// Futures erreurs ici

// Middleware de gestion des erreurs
export function errMiddleware(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (err instanceof HttpError) {
        res.status(err.statusCode).json({
            error: err.message
        });
        return;
    }

    console.error('Erreur inattendue :', err);

    res.status(500).json({
        error: 'Erreur interne du serveur'
    });
}
```

Appeler le middleware dans ``app.ts`` :
```ts
import express from 'express';
import { errMiddleware } from './middlewares/errors.js';

const app = express();

// Permet à Express de lire les requêtes au format JSON
app.use(express.json());

// Futures Routes de l'API

// Middleware de gestion des erreurs
app.use(errMiddleware);

export default app;
```

[Suite (Services & Routes)](./03.1-services_routes.md)

---

[Retour au sommaire](../README.md)