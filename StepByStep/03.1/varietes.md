# Variétés

## Service

- ``services/varietes.service.ts`` :
```ts
import { AppDataSource } from "../data-source.js";
import { Variete } from "../entities/Variete.js";

/**
 * Récupère la liste de toutes les variétés de miel.
 *
 * Les variétés sont classées par code, dans l'ordre alphabétique.
 *
 * @returns La liste des variétés.
 */
export async function getAllVarietes(): Promise<Variete[]> {
    const varieteRepository = AppDataSource.getRepository(Variete);

    return await varieteRepository.find({
        order: {
            codeVariete: "ASC"
        }
    });
}
```

## Routes
- ``src/routes/varietes.routes.ts`` :
```ts
import { Router } from "express";
import { getAllVarietes } from "../services/varietes.service.js";

const router = Router();

// Récupérer la liste de toutes les variétés
router.get("/", async (req, res, next) => {
    try {
        const varietes = await getAllVarietes();
        res.status(200).json(varietes);
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
import varietesRoutes from "./routes/varietes.routes.js";

...

// Routes de l'API
...
app.use("/varietes", varietesRoutes);

// Middleware de gestion des erreurs
...
```

## Test
- ``rest/varietes.rest`` :
```http
@baseUrl = http://localhost:3000

### Récupérer toutes les variétés
GET {{baseUrl}}/varietes
```