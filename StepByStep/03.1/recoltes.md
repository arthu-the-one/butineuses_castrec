# Récoltes

## Service
- ``src/services/recoltes.service.ts`` :
```ts
import {
    AppDataSource
} from "../data-source.js";
import {
    Between,
    LessThanOrEqual,
    MoreThanOrEqual
} from "typeorm";
import { Recolte } from "../entities/Recolte.js";
import { Ruche } from "../entities/Ruche.js";
import { Variete } from "../entities/Variete.js";
import {
    ValidationError,
    NotFoundError
} from "../middlewares/errors.js";

/**
 * Vérifie qu'une valeur est une chaîne de caractères obligatoire
 * et qu'elle ne contient pas uniquement des espaces.
 *
 * Les espaces au début et à la fin sont supprimés.
 *
 * @param value Valeur à vérifier.
 * @param fieldName Nom du champ concerné par la validation.
 * @returns La chaîne de caractères nettoyée.
 * @throws ValidationError Si la valeur est absente ou vide.
 */
function validateRequiredText(value: unknown, fieldName: string): string {
    if (typeof value !== "string" || value.trim() === "") {
        throw new ValidationError(
            `Le champ ${fieldName} est obligatoire et ne peut pas être vide`
        );
    }

    return value.trim();
}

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
 * @param fieldName Nom du champ concerné par la validation.
 * @returns La date validée.
 * @throws ValidationError Si la date est mal formatée ou invalide.
 */
function validateDate(value: unknown, fieldName: string): string {
    if (typeof value !== "string" || value.trim() === "") {
        throw new ValidationError(
            `Le champ ${fieldName} doit être une date au format AAAA-MM-JJ`
        );
    }

    const date = value.trim();

    // Vérifie le format de la date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new ValidationError(
            `Le champ ${fieldName} doit respecter le format AAAA-MM-JJ`
        );
    }

    // Vérifie que la date existe réellement
    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        throw new ValidationError(
            `Le champ ${fieldName} doit être une date valide`
        );
    }

    return date;
}

/**
 * Vérifie qu'un poids est un nombre strictement positif
 * compatible avec une colonne NUMERIC(6,2).
 *
 * @param value Valeur du poids à vérifier.
 * @returns Le poids sous forme de chaîne avec deux décimales.
 * @throws ValidationError Si le poids est invalide.
 */
function validatePoids(value: unknown): string {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value <= 0 ||
        value > 9999.99 ||
        !/^\d+(\.\d{1,2})?$/.test(String(value))
    ) {
        throw new ValidationError(
            "Le champ poidsKg doit être un nombre positif avec deux décimales maximum, sans dépasser 9999.99"
        );
    }

    return value.toFixed(2);
}

/**
 * Récupère les récoltes avec leurs informations de ruche et de variété.
 *
 * Des filtres facultatifs permettent de limiter les résultats
 * à une variété et/ou à une période donnée.
 *
 * @param filters Filtres facultatifs de recherche.
 * @returns La liste des récoltes correspondant aux filtres.
 * @throws ValidationError Si un filtre fourni est invalide.
 */
export async function getAllRecoltes(filters: {
    varieteId?: unknown;
    du?: unknown;
    au?: unknown;
} = {}): Promise<Recolte[]> {
    const recolteRepository = AppDataSource.getRepository(Recolte);

    // Prépare les filtres facultatifs
    const where: {
        variete?: { codeVariete: string };
        dateRecolte?: ReturnType<typeof Between> | ReturnType<typeof MoreThanOrEqual> | ReturnType<typeof LessThanOrEqual>;
    } = {};

    if (filters.varieteId !== undefined) {
        where.variete = {
            codeVariete: validateRequiredText(filters.varieteId, "varieteId")
        };
    }

    const dateDebut = filters.du !== undefined
        ? validateDate(filters.du, "du")
        : undefined;

    const dateFin = filters.au !== undefined
        ? validateDate(filters.au, "au")
        : undefined;

    // Vérifie que la date de début ne soit pas postérieure à la date de fin
    if (dateDebut && dateFin && dateDebut > dateFin) {
        throw new ValidationError(
            "La date du début de période ne peut pas être postérieure à la date de fin"
        );
    }

    // Applique les filtres de dates
    if (dateDebut && dateFin) {
        where.dateRecolte = Between(dateDebut, dateFin);
    } else if (dateDebut) {
        where.dateRecolte = MoreThanOrEqual(dateDebut);
    } else if (dateFin) {
        where.dateRecolte = LessThanOrEqual(dateFin);
    }

    // Récupère les récoltes avec leurs relations
    return await recolteRepository.find({
        where,
        relations: {
            ruche: true,
            variete: true
        },
        order: {
            dateRecolte: "DESC"
        }
    });
}

/**
 * Enregistre une nouvelle récolte après validation des informations fournies.
 *
 * Vérifie la ruche, la variété, la date et le poids avant l'enregistrement.
 *
 * @param data Informations de la récolte à enregistrer.
 * @returns La récolte créée avec sa ruche et sa variété.
 * @throws ValidationError Si une donnée fournie est invalide.
 * @throws NotFoundError Si la ruche ou la variété n'existe pas.
 */
export async function createRecolte(data: {
    numRuche?: unknown;
    codeVariete?: unknown;
    dateRecolte?: unknown;
    poidsKg?: unknown;
}): Promise<Recolte> {
    const numRuche = validateId(data.numRuche, "numRuche");
    const codeVariete = validateRequiredText(data.codeVariete, "codeVariete");
    const dateRecolte = validateDate(data.dateRecolte, "dateRecolte");
    const poidsKg = validatePoids(data.poidsKg);

    const rucheRepository = AppDataSource.getRepository(Ruche);
    const varieteRepository = AppDataSource.getRepository(Variete);
    const recolteRepository = AppDataSource.getRepository(Recolte);

    // Vérifie que la ruche existe
    const ruche = await rucheRepository.findOneBy({
        numRuche
    });

    if (!ruche) {
        throw new NotFoundError(
            `Aucune ruche trouvée avec le numéro ${numRuche}`
        );
    }

    // Vérifie que la variété existe
    const variete = await varieteRepository.findOneBy({
        codeVariete
    });

    if (!variete) {
        throw new NotFoundError(
            `Aucune variété trouvée avec le code ${codeVariete}`
        );
    }

    // Prépare et enregistre la nouvelle récolte
    const recolte = recolteRepository.create({
        ruche,
        variete,
        dateRecolte,
        poidsKg
    });

    await recolteRepository.save(recolte);

    // Recharge la récolte pour retourner également sa ruche et sa variété
    return await recolteRepository.findOneOrFail({
        where: {
            numRecolte: recolte.numRecolte
        },
        relations: {
            ruche: true,
            variete: true
        }
    });
}
```

## Routes
- ``src/routes/recoltes.routes.ts`` :
```ts
import { Router } from "express";
import {
    getAllRecoltes,
    createRecolte
} from "../services/recoltes.service.js";

const router = Router();

// Récupérer les récoltes avec leurs éventuels filtres
router.get("/", async (req, res, next) => {
    try {
        const recoltes = await getAllRecoltes({
            varieteId: req.query.varieteId,
            du: req.query.du,
            au: req.query.au
        });

        res.status(200).json(recoltes);
    } catch (error) {
        next(error);
    }
});

// Enregistrer une nouvelle récolte
router.post("/", async (req, res, next) => {
    try {
        const recolte = await createRecolte(req.body);
        res.status(201).json(recolte);
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
import recoltesRoutes from "./routes/recoltes.routes.js";

...

// Routes de l'API
...
app.use("/recoltes", recoltesRoutes);

// Middleware de gestion des erreurs
...
```

## Test
**Note :** Il est impossible de tester sans insérer des variétés manuellement pour l'instant.
- ``rest/recoltes.rest`` :
```http
@baseUrl = http://localhost:3000

### Récupérer toutes les récoltes
GET {{baseUrl}}/recoltes


### Récupérer les récoltes d'une variété
GET {{baseUrl}}/recoltes?varieteId=AC


### Récupérer les récoltes à partir d'une date
GET {{baseUrl}}/recoltes?du=2026-01-01


### Récupérer les récoltes jusqu'à une date
GET {{baseUrl}}/recoltes?au=2026-12-31


### Récupérer les récoltes sur une période
GET {{baseUrl}}/recoltes?du=2026-01-01&au=2026-12-31


### Récupérer les récoltes d'une variété sur une période
GET {{baseUrl}}/recoltes?varieteId=AC&du=2026-01-01&au=2026-12-31


### Enregistrer une récolte
POST {{baseUrl}}/recoltes
Content-Type: application/json

{
    "numRuche": 1,
    "codeVariete": "AC",
    "dateRecolte": "2026-08-15",
    "poidsKg": 12.5
}
```