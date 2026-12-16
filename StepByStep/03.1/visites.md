# Visites

## Service

- ``src/services/visites.service.ts`` :
```ts
import { AppDataSource } from "../data-source.js";
import { Apiculteur } from "../entities/Apiculteur.js";
import { Ruche } from "../entities/Ruche.js";
import { Visite } from "../entities/Visite.js";
import {
    ValidationError,
    NotFoundError,
    ConflictError
} from "../middlewares/errors.js";

/**
 * Vérifie qu'une valeur est un identifiant numérique entier positif.
 *
 * @param value Valeur à vérifier.
 * @param fieldName Nom du champ concerné par la validation.
 * @returns L'identifiant validé.
 * @throws ValidationError Si la valeur n'est pas un entier positif.
 */
function validateId(value: unknown, fieldName: string): number {
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
        throw new ValidationError(
            `Le champ ${fieldName} doit être un entier positif`
        );
    }

    return value;
}

/**
 * Vérifie qu'une valeur correspond à une date réelle au format AAAA-MM-JJ.
 *
 * @param value Valeur à vérifier.
 * @returns La date validée.
 * @throws ValidationError Si la date est absente, mal formatée ou invalide.
 */
function validateDate(value: unknown): string {
    if (typeof value !== "string" || value.trim() === "") {
        throw new ValidationError(
            "Le champ dateVisite est obligatoire et ne peut pas être vide"
        );
    }

    const date = value.trim();

    // Vérifie le format de la date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new ValidationError(
            "Le champ dateVisite doit respecter le format AAAA-MM-JJ"
        );
    }

    // Vérifie que la date existe réellement
    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        throw new ValidationError(
            "Le champ dateVisite doit être une date valide"
        );
    }

    return date;
}

/**
 * Vérifie les observations fournies pour une visite.
 *
 * Les observations sont facultatives et peuvent être nulles.
 * Les espaces au début et à la fin sont supprimés.
 *
 * @param value Valeur des observations.
 * @returns Les observations nettoyées ou null.
 * @throws ValidationError Si les observations ne sont pas une chaîne.
 */
function validateObservations(value: unknown): string | null {
    if (value === undefined || value === null) {
        return null;
    }

    if (typeof value !== "string") {
        throw new ValidationError(
            "Le champ observations doit être une chaîne de caractères ou null"
        );
    }

    const observations = value.trim();

    return observations === "" ? null : observations;
}

/**
 * Récupère l'historique des visites d'une ruche.
 *
 * Les visites sont classées de la plus récente à la plus ancienne.
 * Les informations de l'apiculteur ayant effectué chaque visite
 * sont également récupérées.
 *
 * @param id Identifiant de la ruche recherchée.
 * @returns La liste des visites de la ruche.
 * @throws ValidationError Si l'identifiant de la ruche est invalide.
 * @throws NotFoundError Si la ruche n'existe pas.
 */
export async function getVisitesByRuche(id: string): Promise<Visite[]> {
    const numRuche = Number(id);

    if (!Number.isInteger(numRuche) || numRuche <= 0) {
        throw new ValidationError(
            "L'identifiant de la ruche doit être un entier positif"
        );
    }

    const rucheRepository = AppDataSource.getRepository(Ruche);
    const visiteRepository = AppDataSource.getRepository(Visite);

    // Vérifie que la ruche existe
    const ruche = await rucheRepository.findOneBy({
        numRuche
    });

    if (!ruche) {
        throw new NotFoundError(
            `Aucune ruche trouvée avec le numéro ${numRuche}`
        );
    }

    // Récupère les visites de la ruche, de la plus récente à la plus ancienne
    return await visiteRepository.find({
        where: {
            ruche: {
                numRuche
            }
        },
        relations: {
            apiculteur: true
        },
        order: {
            dateVisite: "DESC"
        }
    });
}

/**
 * Enregistre une nouvelle visite sur une ruche.
 *
 * Vérifie l'existence de la ruche et de l'apiculteur,
 * la validité de la date et des observations,
 * ainsi que l'absence de doublon sur la clé primaire composée.
 *
 * @param id Identifiant de la ruche concernée.
 * @param data Informations de la visite à enregistrer.
 * @returns La visite créée avec les informations de l'apiculteur.
 * @throws ValidationError Si une donnée fournie est invalide.
 * @throws NotFoundError Si la ruche ou l'apiculteur n'existe pas.
 * @throws ConflictError Si une visite existe déjà pour cette combinaison.
 */
export async function createVisite(
    id: string,
    data: {
        numAdherent?: unknown;
        dateVisite?: unknown;
        observations?: unknown;
    }
): Promise<Visite> {
    const numRuche = Number(id);

    if (!Number.isInteger(numRuche) || numRuche <= 0) {
        throw new ValidationError(
            "L'identifiant de la ruche doit être un entier positif"
        );
    }

    const numAdherent = validateId(data.numAdherent, "numAdherent");
    const dateVisite = validateDate(data.dateVisite);
    const observations = validateObservations(data.observations);

    const rucheRepository = AppDataSource.getRepository(Ruche);
    const apiculteurRepository = AppDataSource.getRepository(Apiculteur);
    const visiteRepository = AppDataSource.getRepository(Visite);

    // Vérifie que la ruche existe
    const ruche = await rucheRepository.findOneBy({
        numRuche
    });

    if (!ruche) {
        throw new NotFoundError(
            `Aucune ruche trouvée avec le numéro ${numRuche}`
        );
    }

    // Vérifie que l'apiculteur existe
    const apiculteur = await apiculteurRepository.findOneBy({
        numAdherent
    });

    if (!apiculteur) {
        throw new NotFoundError(
            `Aucun apiculteur trouvé avec le numéro ${numAdherent}`
        );
    }

    // Vérifie qu'une visite identique n'existe pas déjà
    const existingVisite = await visiteRepository.findOneBy({
        ruche: {
            numRuche
        },
        apiculteur: {
            numAdherent
        },
        dateVisite
    });

    if (existingVisite) {
        throw new ConflictError(
            "Une visite existe déjà pour cette ruche, cet apiculteur et cette date"
        );
    }

    // Prépare et enregistre la nouvelle visite
    const visite = visiteRepository.create({
        ruche,
        apiculteur,
        dateVisite,
        observations
    });

    await visiteRepository.save(visite);

    // Recharge la visite pour retourner les informations de l'apiculteur
    return await visiteRepository.findOneOrFail({
        where: {
            ruche: {
                numRuche
            },
            apiculteur: {
                numAdherent
            },
            dateVisite
        },
        relations: {
            apiculteur: true
        }
    });
}
```

## Routes
- ``src/routes/visites.routes.ts`` :
```ts
import { Router } from "express";
import {
    getVisitesByRuche,
    createVisite
} from "../services/visites.service.js";

const router = Router();

// Récupérer l'historique des visites d'une ruche
router.get("/ruches/:id/visites", async (req, res, next) => {
    try {
        const visites = await getVisitesByRuche(req.params.id);
        res.status(200).json(visites);
    } catch (error) {
        next(error);
    }
});

// Enregistrer une visite sur une ruche
router.post("/ruches/:id/visites", async (req, res, next) => {
    try {
        const visite = await createVisite(req.params.id, req.body);
        res.status(201).json(visite);
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
import visitesRoutes from "./routes/visites.routes.js";

...

// Routes de l'API
...
app.use("/", visitesRoutes);

// Middleware de gestion des erreurs
...
```

## Test
- ``rest/visites.rest`` :
```http
@baseUrl = http://localhost:3000

### Récupérer l'historique des visites d'une ruche
GET {{baseUrl}}/ruches/1/visites


### Enregistrer une visite
POST {{baseUrl}}/ruches/1/visites
Content-Type: application/json

{
    "numAdherent": 1,
    "dateVisite": "2026-12-15",
    "observations": "Vérification de la colonie et de la reine."
}


### Enregistrer une visite sans observations
POST {{baseUrl}}/ruches/1/visites
Content-Type: application/json

{
    "numAdherent": 1,
    "dateVisite": "2026-12-16"
}
```