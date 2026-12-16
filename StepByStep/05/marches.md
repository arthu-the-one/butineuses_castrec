# Les marchés

## Service
- ``src/services/marches.service.ts`` :
```ts
import { AppDataSource } from "../data-source.js";
import { Marche } from "../entities/Marche.js";

/**
 * Récupère la liste de tous les marchés.
 *
 * Les marchés sont classés par date, du plus ancien au plus récent.
 *
 * @returns La liste des marchés enregistrés en base de données.
 */
export async function getAllMarches(): Promise<Marche[]> {
    const marcheRepository = AppDataSource.getRepository(Marche);

    return await marcheRepository.find({
        order: {
            dateMarche: "ASC"
        }
    });
}
```

## Routes
- ``src/routes/marches.routes.ts`` :
```ts
import { Router } from "express";
import { getAllMarches } from "../services/marches.service.js";

const router = Router();

// Récupérer la liste de tous les marchés
router.get("/", async (_req, res, next) => {
    try {
        const marches = await getAllMarches();
        res.status(200).json(marches);
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
import marchesRoutes from "./routes/marches.routes.js";

...

// Routes de l'API
...
app.use("/marches", marchesRoutes);

// Middleware de gestion des erreurs
...
```

## Test
- ``rest/marhes.rest`` :
```http
@baseUrl = http://localhost:3000

### Récupérer la liste de tous les marchés
GET {{baseUrl}}/marches
```