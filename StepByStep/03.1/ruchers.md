# Ruchers

## Service

- ``src/services/ruchers.service.ts`` :
```ts
import { IsNull } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { Apiculteur } from "../entities/Apiculteur.js";
import { Rucher } from "../entities/Rucher.js";
import { Emplacement } from "../entities/Emplacement.js";
import {
    ValidationError,
    NotFoundError,
    ConflictError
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
 * Récupère la liste de tous les ruchers avec les informations
 * de leur apiculteur responsable.
 *
 * @returns La liste des ruchers et de leurs apiculteurs.
 */
export async function getAllRuchers(): Promise<Rucher[]> {
    const rucherRepository = AppDataSource.getRepository(Rucher);

    return await rucherRepository.find({
        relations: {
            apiculteur: true
        },
        order: {
            codeRucher: "ASC"
        }
    });
}

/**
 * Crée un nouveau rucher après validation des informations fournies.
 *
 * Vérifie les champs obligatoires, leurs longueurs, le type d'emplacement,
 * l'unicité du code et l'existence de l'apiculteur responsable.
 *
 * @param data Informations du rucher à créer.
 * @returns Le rucher créé avec son apiculteur responsable.
 * @throws ValidationError Si une donnée fournie est invalide.
 * @throws ConflictError Si le code du rucher existe déjà.
 * @throws NotFoundError Si l'apiculteur responsable n'existe pas.
 */
export async function createRucher(data: {
    codeRucher?: unknown;
    nomRucher?: unknown;
    commune?: unknown;
    typeEmplacement?: unknown;
    numAdherent?: unknown;
}): Promise<Rucher> {
    const codeRucher = validateRequiredText(data.codeRucher, "codeRucher");
    const nomRucher = validateRequiredText(data.nomRucher, "nomRucher");
    const commune = validateRequiredText(data.commune, "commune");
    const typeEmplacement = validateRequiredText(
        data.typeEmplacement,
        "typeEmplacement"
    );
    const numAdherent = validateId(data.numAdherent, "numAdherent");

    // Vérifie les longueurs maximales des champs
    if (codeRucher.length > 10) {
        throw new ValidationError(
            "Le code du rucher ne doit pas dépasser 10 caractères"
        );
    }

    if (nomRucher.length > 50) {
        throw new ValidationError(
            "Le nom du rucher ne doit pas dépasser 50 caractères"
        );
    }

    if (commune.length > 50) {
        throw new ValidationError(
            "La commune ne doit pas dépasser 50 caractères"
        );
    }

    // Vérifie que le type d'emplacement fait partie des valeurs autorisées
    const typesAutorises = ["prairie", "foret", "culture", "urbain"];

    if (!typesAutorises.includes(typeEmplacement)) {
        throw new ValidationError(
            `Le type d'emplacement doit être l'une des valeurs suivantes : ${typesAutorises.join(", ")}`
        );
    }

    const rucherRepository = AppDataSource.getRepository(Rucher);
    const apiculteurRepository = AppDataSource.getRepository(Apiculteur);

    // Vérifie que le code du rucher n'est pas déjà utilisé
    const existingRucher = await rucherRepository.findOneBy({
        codeRucher
    });

    if (existingRucher) {
        throw new ConflictError(
            `Un rucher avec le code ${codeRucher} existe déjà`
        );
    }

    // Vérifie que l'apiculteur responsable existe
    const apiculteur = await apiculteurRepository.findOneBy({
        numAdherent
    });

    if (!apiculteur) {
        throw new NotFoundError(
            `Aucun apiculteur trouvé avec le numéro ${numAdherent}`
        );
    }

    // Prépare et enregistre le nouveau rucher
    const rucher = rucherRepository.create({
        codeRucher,
        nomRucher,
        commune,
        typeEmplacement: typeEmplacement as Rucher["typeEmplacement"],
        apiculteur
    });

    await rucherRepository.save(rucher);

    // Recharge le rucher pour retourner également son apiculteur
    return await rucherRepository.findOneOrFail({
        where: {
            codeRucher
        },
        relations: {
            apiculteur: true
        }
    });
}

/**
 * Récupère les ruches actuellement présentes dans un rucher.
 *
 * Une ruche est considérée comme présente lorsque son emplacement
 * dans ce rucher possède une date de fin NULL.
 *
 * @param code Code du rucher recherché.
 * @returns La liste des ruches actuellement présentes.
 * @throws ValidationError Si le code fourni est invalide.
 * @throws NotFoundError Si aucun rucher ne correspond au code fourni.
 */
export async function getRuchesByRucher(
    code: string
): Promise<Emplacement["ruche"][]> {
    const codeRucher = validateRequiredText(code, "code");

    if (codeRucher.length > 10) {
        throw new ValidationError(
            "Le code du rucher ne doit pas dépasser 10 caractères"
        );
    }

    const rucherRepository = AppDataSource.getRepository(Rucher);
    const emplacementRepository = AppDataSource.getRepository(Emplacement);

    // Vérifie que le rucher existe
    const rucher = await rucherRepository.findOneBy({
        codeRucher
    });

    if (!rucher) {
        throw new NotFoundError(
            `Aucun rucher trouvé avec le code ${codeRucher}`
        );
    }

    // Récupère les emplacements qui n'ont pas encore de date de fin
    const emplacements = await emplacementRepository.find({
        where: {
            rucher: {
                codeRucher
            },
            dateFin: IsNull()
        },
        relations: {
            ruche: true
        },
        order: {
            dateDebut: "DESC"
        }
    });

    // Retourne uniquement les ruches associées aux emplacements trouvés
    return emplacements.map((emplacement) => emplacement.ruche);
}
```

## Routes
- ``src/routes/ruchers.routes.ts`` :
```ts
import { Router } from "express";
import {
    getAllRuchers,
    createRucher,
    getRuchesByRucher
} from "../services/ruchers.service.js";

const router = Router();

// Récupérer la liste des ruchers avec leur apiculteur responsable
router.get("/", async (req, res, next) => {
    try {
        const ruchers = await getAllRuchers();
        res.status(200).json(ruchers);
    } catch (error) {
        next(error);
    }
});

// Créer un nouveau rucher
router.post("/", async (req, res, next) => {
    try {
        const rucher = await createRucher(req.body);
        res.status(201).json(rucher);
    } catch (error) {
        next(error);
    }
});

// Récupérer les ruches actuellement présentes dans un rucher
router.get("/:code/ruches", async (req, res, next) => {
    try {
        const ruches = await getRuchesByRucher(req.params.code);
        res.status(200).json(ruches);
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
import ruchersRoutes from "./routes/ruchers.routes.js";

...

// Routes de l'API
...
app.use("/ruchers", ruchersRoutes);

// Middleware de gestion des erreurs
...
```

## Test
- ``rest/ruchers.rest`` :
```http
@baseUrl = http://localhost:3000

### Récupérer tous les ruchers
GET {{baseUrl}}/ruchers


### Créer un nouveau rucher
POST {{baseUrl}}/ruchers
Content-Type: application/json

{
    "codeRucher": "RUCHER01",
    "nomRucher": "Rucher des Chênes",
    "commune": "Dinard",
    "typeEmplacement": "foret",
    "numAdherent": 1
}


### Récupérer les ruches actuellement présentes dans un rucher
GET {{baseUrl}}/ruchers/RUCHER01/ruches
```