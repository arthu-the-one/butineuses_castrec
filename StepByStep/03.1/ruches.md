# Ruches

## Service
- ``src/services/ruches.service.ts`` :
```ts
import { AppDataSource } from "../data-source.js";
import { Ruche } from "../entities/Ruche.js";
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
 * Vérifie qu'une valeur correspond à une date réelle au format AAAA-MM-JJ.
 *
 * @param value Valeur à vérifier.
 * @returns La date validée.
 * @throws ValidationError Si la date est absente, mal formatée ou invalide.
 */
function validateDate(value: unknown): string {
    const date = validateRequiredText(value, "dateInstallation");

    // Vérifie le format de la date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new ValidationError(
            "Le champ dateInstallation doit respecter le format AAAA-MM-JJ"
        );
    }

    // Vérifie que la date existe réellement
    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        throw new ValidationError(
            "Le champ dateInstallation doit être une date valide"
        );
    }

    return date;
}

/**
 * Vérifie qu'une année est un entier positif compatible avec SMALLINT.
 *
 * @param value Valeur à vérifier.
 * @returns L'année validée.
 * @throws ValidationError Si la valeur n'est pas un entier positif valide.
 */
function validateYear(value: unknown): number {
    if (
        typeof value !== "number" ||
        !Number.isInteger(value) ||
        value <= 0 ||
        value > 32767
    ) {
        throw new ValidationError(
            "Le champ anneeReine doit être un entier positif inférieur ou égal à 32767"
        );
    }

    return value;
}

/**
 * Récupère une ruche à partir de son identifiant.
 *
 * @param id Identifiant de la ruche à rechercher.
 * @returns La ruche trouvée.
 * @throws ValidationError Si l'identifiant n'est pas un entier positif.
 * @throws NotFoundError Si aucune ruche ne correspond à cet identifiant.
 */
export async function getRucheById(id: string): Promise<Ruche> {
    const numRuche = Number(id);

    if (!Number.isInteger(numRuche) || numRuche <= 0) {
        throw new ValidationError(
            "L'identifiant de la ruche doit être un entier positif"
        );
    }

    const rucheRepository = AppDataSource.getRepository(Ruche);

    const ruche = await rucheRepository.findOneBy({
        numRuche
    });

    if (!ruche) {
        throw new NotFoundError(
            `Aucune ruche trouvée avec le numéro ${numRuche}`
        );
    }

    return ruche;
}

/**
 * Crée une nouvelle ruche après validation des informations fournies.
 *
 * Vérifie le modèle, la date d'installation et l'année de la reine.
 * Le numéro de la ruche est généré automatiquement par la base de données.
 *
 * @param data Informations de la ruche à créer.
 * @returns La ruche créée.
 * @throws ValidationError Si une donnée fournie est invalide.
 */
export async function createRuche(data: {
    modele?: unknown;
    dateInstallation?: unknown;
    anneeReine?: unknown;
}): Promise<Ruche> {
    const modele = validateRequiredText(data.modele, "modele");
    const dateInstallation = validateDate(data.dateInstallation);
    const anneeReine = validateYear(data.anneeReine);

    // Vérifie que le modèle fait partie des valeurs autorisées
    const modelesAutorises = [
        "Dadant",
        "Langstroth",
        "Warré",
        "Voirnot"
    ];

    if (!modelesAutorises.includes(modele)) {
        throw new ValidationError(
            `Le modèle doit être l'une des valeurs suivantes : ${modelesAutorises.join(", ")}`
        );
    }

    const rucheRepository = AppDataSource.getRepository(Ruche);

    // Prépare et enregistre la nouvelle ruche
    const ruche = rucheRepository.create({
        modele,
        dateInstallation: dateInstallation as Ruche["dateInstallation"],
        anneeReine
    });

    return await rucheRepository.save(ruche);
}
```

## Routes
- ``src/routes/ruches.routes.ts`` :
```ts
import { Router } from "express";
import {
    getRucheById,
    createRuche
} from "../services/ruches.service.js";

const router = Router();

// Récupérer une ruche à partir de son identifiant
router.get("/:id", async (req, res, next) => {
    try {
        const ruche = await getRucheById(req.params.id);
        res.status(200).json(ruche);
    } catch (error) {
        next(error);
    }
});

// Enregistrer une nouvelle ruche
router.post("/", async (req, res, next) => {
    try {
        const ruche = await createRuche(req.body);
        res.status(201).json(ruche);
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
import ruchesRoutes from "./routes/ruches.routes.js";

...

// Routes de l'API
...
app.use("/ruches", ruchesRoutes);

// Middleware de gestion des erreurs
...
```

## Test
- ``rest/ruches.rest`` :
```http
@baseUrl = http://localhost:3000

### Récupérer une ruche
GET {{baseUrl}}/ruches/1


### Enregistrer une nouvelle ruche
POST {{baseUrl}}/ruches
Content-Type: application/json

{
    "modele": "Dadant",
    "dateInstallation": "2026-04-15",
    "anneeReine": 2024
}
```