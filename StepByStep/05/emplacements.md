# Les emplacements (Transhumance)

## Service
- ``src/services/emplacements.service.ts`` :
```ts
import { IsNull } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { Ruche } from "../entities/Ruche.js";
import { Rucher } from "../entities/Rucher.js";
import { Emplacement } from "../entities/Emplacement.js";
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
    if (
        typeof value !== "number" ||
        !Number.isInteger(value) ||
        value <= 0
    ) {
        throw new ValidationError(
            `Le champ ${fieldName} doit être un entier positif`
        );
    }

    return value;
}

/**
 * Vérifie qu'une valeur est une chaîne de caractères obligatoire.
 *
 * Les espaces au début et à la fin sont supprimés.
 *
 * @param value Valeur à vérifier.
 * @param fieldName Nom du champ concerné par la validation.
 * @returns La chaîne de caractères nettoyée.
 * @throws ValidationError Si la valeur est absente ou vide.
 */
function validateRequiredText(
    value: unknown,
    fieldName: string
): string {
    if (typeof value !== "string" || value.trim() === "") {
        throw new ValidationError(
            `Le champ ${fieldName} est obligatoire et ne peut pas être vide`
        );
    }

    return value.trim();
}

/**
 * Vérifie qu'une valeur correspond à une date réelle au format AAAA-MM-JJ.
 *
 * @param value Valeur à vérifier.
 * @returns La date validée.
 * @throws ValidationError Si la date est mal formatée ou invalide.
 */
function validateDate(value: unknown): string {
    const date = validateRequiredText(value, "dateDebut");

    // Vérifie le format de la date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new ValidationError(
            "Le champ dateDebut doit respecter le format AAAA-MM-JJ"
        );
    }

    // Vérifie que la date existe réellement
    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        throw new ValidationError(
            "Le champ dateDebut doit être une date valide"
        );
    }

    return date;
}

/**
 * Déplace une ruche vers un autre rucher.
 *
 * Vérifie l'existence de la ruche et du rucher de destination,
 * ainsi que l'existence de son emplacement actuel.
 *
 * Ferme l'ancien emplacement et crée le nouveau dans une seule
 * transaction afin de conserver la cohérence de l'historique.
 *
 * @param data Informations nécessaires au déplacement.
 * @returns Le nouvel emplacement créé.
 * @throws ValidationError Si une donnée est invalide.
 * @throws NotFoundError Si la ruche ou le rucher n'existe pas.
 * @throws ConflictError Si la ruche n'a pas d'emplacement actuel,
 * si elle est déjà dans ce rucher ou si la date est incohérente.
 */
export async function moveRuche(data: {
    numRuche?: unknown;
    codeRucher?: unknown;
    dateDebut?: unknown;
}): Promise<Emplacement> {
    const numRuche = validateId(data.numRuche, "numRuche");
    const codeRucher = validateRequiredText(
        data.codeRucher,
        "codeRucher"
    );
    const dateDebut = validateDate(data.dateDebut);

    // Vérifie la longueur du code du rucher
    if (codeRucher.length > 10) {
        throw new ValidationError(
            "Le code du rucher ne doit pas dépasser 10 caractères"
        );
    }

    // Effectue le déplacement dans une transaction
    return await AppDataSource.manager.transaction(async (manager) => {
        const rucheRepository = manager.getRepository(Ruche);
        const rucherRepository = manager.getRepository(Rucher);
        const emplacementRepository = manager.getRepository(Emplacement);

        // Verrouille la ruche pour éviter deux déplacements simultanés
        const ruche = await rucheRepository.findOne({
            where: {
                numRuche
            },
            lock: {
                mode: "pessimistic_write"
            }
        });

        if (!ruche) {
            throw new NotFoundError(
                `Aucune ruche trouvée avec le numéro ${numRuche}`
            );
        }

        // Vérifie que le rucher de destination existe
        const rucher = await rucherRepository.findOneBy({
            codeRucher
        });

        if (!rucher) {
            throw new NotFoundError(
                `Aucun rucher trouvé avec le code ${codeRucher}`
            );
        }

        // Recherche l'emplacement actuel de la ruche
        const emplacementActuel = await emplacementRepository.findOne({
            where: {
                numRuche,
                dateFin: IsNull()
            }
        });

        if (!emplacementActuel) {
            throw new ConflictError(
                `La ruche ${numRuche} ne possède aucun emplacement actuel`
            );
        }

        // Empêche de déplacer une ruche vers son rucher actuel
        if (emplacementActuel.codeRucher === codeRucher) {
            throw new ConflictError(
                `La ruche ${numRuche} se trouve déjà dans le rucher ${codeRucher}`
            );
        }

        // Vérifie que la date du déplacement n'est pas antérieure
        // au début de l'emplacement actuel
        if (dateDebut < emplacementActuel.dateDebut) {
            throw new ValidationError(
                "La date du déplacement ne peut pas précéder le début de l'emplacement actuel"
            );
        }

        // Ferme l'ancien emplacement à la date du déplacement
        emplacementActuel.dateFin = dateDebut;
        await emplacementRepository.save(emplacementActuel);

        // Prépare le nouvel emplacement
        const nouvelEmplacement = emplacementRepository.create({
            numRuche,
            codeRucher,
            dateDebut,
            dateFin: null,
            ruche,
            rucher
        });

        // Enregistre le nouvel emplacement
        return await emplacementRepository.save(nouvelEmplacement);
    });
}

/**
 * Récupère l'historique des emplacements d'une ruche.
 *
 * Les ruchers associés sont chargés afin de fournir les informations
 * de chaque lieu de passage.
 *
 * @param id Identifiant de la ruche recherchée.
 * @returns Les emplacements de la ruche, du plus récent au plus ancien.
 * @throws ValidationError Si l'identifiant n'est pas un entier positif.
 * @throws NotFoundError Si la ruche n'existe pas.
 */
export async function getEmplacementsByRuche(
    id: string
): Promise<Emplacement[]> {
    const numRuche = Number(id);

    if (!Number.isInteger(numRuche) || numRuche <= 0) {
        throw new ValidationError(
            "L'identifiant de la ruche doit être un entier positif"
        );
    }

    const rucheRepository = AppDataSource.getRepository(Ruche);
    const emplacementRepository = AppDataSource.getRepository(Emplacement);

    // Vérifie que la ruche existe
    const ruche = await rucheRepository.findOneBy({
        numRuche
    });

    if (!ruche) {
        throw new NotFoundError(
            `Aucune ruche trouvée avec le numéro ${numRuche}`
        );
    }

    // Récupère l'historique avec les informations des ruchers
    return await emplacementRepository.find({
        where: {
            numRuche
        },
        relations: {
            rucher: true
        },
        order: {
            dateDebut: "DESC"
        }
    });
}
```

## Routes
- ``src/routes/emplacements.routes.ts`` :
```ts
import { Router } from "express";
import {
    moveRuche,
    getEmplacementsByRuche
} from "../services/emplacements.service.js";

const router = Router();

// Déplacer une ruche vers un autre rucher
router.post("/emplacements", async (req, res, next) => {
    try {
        const emplacement = await moveRuche(req.body);
        res.status(201).json(emplacement);
    } catch (error) {
        next(error);
    }
});

// Récupérer l'historique des emplacements d'une ruche
router.get("/ruches/:id/emplacements", async (req, res, next) => {
    try {
        const emplacements = await getEmplacementsByRuche(req.params.id);
        res.status(200).json(emplacements);
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
import emplacementsRoutes from "./routes/emplacements.routes.js";

...

// Routes de l'API
...
app.use("/", visitesRoutes);
// Sous le visitesRoutes
app.use("/", emplacementsRoutes);
...

// Middleware de gestion des erreurs
...
```

## Test
- ``rest/emplacements.rest`` :
```http
@baseUrl = http://localhost:3000

### Déplacer une ruche vers un autre rucher
POST {{baseUrl}}/emplacements
Content-Type: application/json

{
    "numRuche": 1,
    "codeRucher": "RUCHER01",
    "dateDebut": "2026-12-01"
}


### Consulter l'historique des emplacements d'une ruche
GET {{baseUrl}}/ruches/1/emplacements
```