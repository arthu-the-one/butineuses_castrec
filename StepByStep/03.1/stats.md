# Stats

## Service
- ``src/services/stats.service.ts`` :
```ts
import { AppDataSource } from "../data-source.js";
import { Recolte } from "../entities/Recolte.js";

/**
 * Calcule la quantité totale de miel récoltée pour chaque variété.
 *
 * Les récoltes sont regroupées par variété et classées par libellé.
 *
 * @returns La liste des variétés avec leur production totale en kilogrammes.
 */
export async function getProductionParVariete(): Promise<{
    codeVariete: string;
    libelle: string;
    totalKg: string;
}[]> {
    const recolteRepository = AppDataSource.getRepository(Recolte);

    return await recolteRepository
        .createQueryBuilder("recolte")
        .innerJoin("recolte.variete", "variete")
        .select("variete.codeVariete", "codeVariete")
        .addSelect("variete.libelle", "libelle")
        .addSelect("SUM(recolte.poidsKg)", "totalKg")
        .groupBy("variete.codeVariete")
        .addGroupBy("variete.libelle")
        .orderBy("variete.libelle", "ASC")
        .getRawMany();
}

/**
 * Calcule la quantité totale de miel récoltée pour chaque rucher.
 *
 * Chaque récolte est associée au rucher dans lequel se trouvait
 * la ruche à la date de cette récolte.
 *
 * @returns La liste des ruchers avec leur production totale en kilogrammes.
 */
export async function getProductionParRucher(): Promise<{
    codeRucher: string;
    nomRucher: string;
    commune: string;
    totalKg: string;
}[]> {
    const recolteRepository = AppDataSource.getRepository(Recolte);

    return await recolteRepository
        .createQueryBuilder("recolte")
        .innerJoin("recolte.ruche", "ruche")
        .innerJoin(
            "ruche.emplacements",
            "emplacement",
            `emplacement.dateDebut <= recolte.dateRecolte
            AND (
                emplacement.dateFin IS NULL
                OR emplacement.dateFin >= recolte.dateRecolte
            )`
        )
        .innerJoin("emplacement.rucher", "rucher")
        .select("rucher.codeRucher", "codeRucher")
        .addSelect("rucher.nomRucher", "nomRucher")
        .addSelect("rucher.commune", "commune")
        .addSelect("SUM(recolte.poidsKg)", "totalKg")
        .groupBy("rucher.codeRucher")
        .addGroupBy("rucher.nomRucher")
        .addGroupBy("rucher.commune")
        .orderBy("rucher.nomRucher", "ASC")
        .getRawMany();
}
```

## Routes
- ``src/routes/stats.routes.ts`` :
```ts
import { Router } from "express";
import {
    getProductionParVariete,
    getProductionParRucher
} from "../services/stats.service.js";

const router = Router();

// Récupérer la production totale par variété
router.get("/production-par-variete", async (req, res, next) => {
    try {
        const stats = await getProductionParVariete();
        res.json(stats);
    } catch (error) {
        next(error);
    }
});

// Récupérer la production totale par rucher
router.get("/production-par-rucher", async (req, res, next) => {
    try {
        const stats = await getProductionParRucher();
        res.json(stats);
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
import statsRoutes from "./routes/stats.routes.js";

...

// Routes de l'API
...
app.use("/stats", statsRoutes);

// Middleware de gestion des erreurs
...
```

## Vérification des requêtes SQL générées
- ``rest/stats.rest`` :
```http
@baseUrl = http://localhost:3000

### Production totale par variété
GET {{baseUrl}}/stats/production-par-variete


### Production totale par rucher
GET {{baseUrl}}/stats/production-par-rucher
```