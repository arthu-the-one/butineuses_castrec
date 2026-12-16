# Stats (update)

## Service
On ajoute ``getVentesParMarche()`` à la fin de ``src/services/stats.service.ts``.

Le calcul sera le suivant :
- ``totalQuantite`` : somme des quantités vendues.
- ``chiffreAffaires`` : somme de quantite × prixUnitaire.
```ts
import ...
import { Vente } from "../entities/Vente.js";

...


/**
 * Calcule les quantités vendues et le chiffre d'affaires pour chaque marché.
 *
 * Les ventes sont regroupées par marché et classées par date.
 *
 * Le chiffre d'affaires correspond à la somme des quantités vendues
 * multipliées par leur prix unitaire.
 *
 * @returns La liste des marchés avec leurs quantités vendues
 * et leur chiffre d'affaires total.
 */
export async function getVentesParMarche(): Promise<{
    numMarche: number;
    communeMarche: string;
    dateMarche: string;
    totalQuantite: string;
    chiffreAffaires: string;
}[]> {
    const venteRepository = AppDataSource.getRepository(Vente);

    return await venteRepository
        .createQueryBuilder("vente")
        .innerJoin("vente.marche", "marche")
        .select("marche.numMarche", "numMarche")
        .addSelect("marche.communeMarche", "communeMarche")
        .addSelect("marche.dateMarche", "dateMarche")
        .addSelect("SUM(vente.quantite)", "totalQuantite")
        .addSelect(
            "SUM(vente.quantite * vente.prixUnitaire)",
            "chiffreAffaires"
        )
        .groupBy("marche.numMarche")
        .addGroupBy("marche.communeMarche")
        .addGroupBy("marche.dateMarche")
        .orderBy("marche.dateMarche", "ASC")
        .getRawMany();
}
```

## Routes
Ajouter ``getVentesParMarche`` à ``src/routes/stats.routes.ts`` :
```ts
import {
    ...,
    getVentesParMarche
} from "../services/stats.service.js";

...

// Récupérer les ventes totales par marché
router.get("/ventes-par-marche", async (req, res, next) => {
    try {
        const stats = await getVentesParMarche();
        res.status(200).json(stats);
    } catch (error) {
        next(error);
    }
});

```

## Test
- ``rest/.rest`` :
```http
@baseUrl = http://localhost:3000

### Récupérer les ventes totales par marché
GET {{baseUrl}}/stats/ventes-par-marche
```