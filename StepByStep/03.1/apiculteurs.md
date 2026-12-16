# Apiculteurs

## Service

- ``src/services/apiculteurs.service.ts`` :
```ts
import { AppDataSource } from '../data-source.js';
import { Apiculteur } from '../entities/Apiculteur.js';
import {
    ValidationError,
    NotFoundError,
    ConflictError
} from '../middlewares/errors.js';

/**
 * Vérifier qu'une valeur est une chaîne de caractères non vide.
 * Les espaces au début et à la fin sont supprimés.
 * @param value Valeur à vérifier.
 * @param fieldName Nom du champ concerné.
 * @returns La chaîne de caractères nettoyée.
 * @throws ValidationError si la valeur est vide ou invalide.
 */
function validateRequiredText(value: unknown, fieldName: string): string {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new ValidationError(`Le champ ${fieldName} est obligatoire et ne peut pas être vide`);
    }

    return value.trim();
}

// GET liste, GET détail

/**
 * Récupérer la liste de tous les apiculteurs enregistrés en base de données.
 * @returns La liste des apiculteurs.
 */
export function getAllApiculteurs() {
    return AppDataSource.getRepository(Apiculteur).find();
}

/**
 * Récupérer un apiculteur à partir de son numéro d'adhérent,
 * ainsi que les ruchers dont il est responsable.
 * @param id Numéro d'adhérent de l'apiculteur.
 * @returns L'apiculteur correspondant.
 * @throws NotFoundError si l'apiculteur n'existe pas.
 */
export async function getApiculteurById(id: number) {
    const apiculteur = await AppDataSource.getRepository(Apiculteur).findOne({
        where: { numAdherent: id },
        relations: {
            ruchers: true
        }
    });

    if (!apiculteur) {
        throw new NotFoundError('Apiculteur introuvable');
    }

    return apiculteur;
}

// POST, PUT, DELETE

/**
 * Ajouter un nouvel apiculteur dans la base de données.
 * @param data Informations du nouvel apiculteur.
 * @returns L'apiculteur créé et enregistré en base de données.
 * @throws ValidationError si un champ obligatoire est manquant ou vide.
 */
export function createApiculteur(data: Partial<Apiculteur>) {
    const nom = validateRequiredText(data.nom, 'nom');
    const prenom = validateRequiredText(data.prenom, 'prenom');
    const telephone = validateRequiredText(data.telephone, 'telephone');

    if (!data.dateAdhesion) {
        throw new ValidationError('Le champ dateAdhesion est obligatoire');
    }

    const repository = AppDataSource.getRepository(Apiculteur);

    const apiculteur = repository.create({
        nom,
        prenom,
        telephone,
        dateAdhesion: data.dateAdhesion
    });

    return repository.save(apiculteur);
}

/**
 * Modifier les informations d'un apiculteur existant.
 * @param id Numéro d'adhérent de l'apiculteur à modifier.
 * @param data Nouvelles informations de l'apiculteur.
 * @returns L'apiculteur modifié.
 * @throws ValidationError si aucune information n'est fournie ou si une valeur est vide.
 * @throws NotFoundError si l'apiculteur n'existe pas.
 */
export async function updateApiculteur(id: number, data: Partial<Apiculteur>) {
    if (
        data.nom === undefined &&
        data.prenom === undefined &&
        data.telephone === undefined &&
        data.dateAdhesion === undefined
    ) {
        throw new ValidationError('Au moins un champ doit être renseigné');
    }

    const repository = AppDataSource.getRepository(Apiculteur);
    const apiculteur = await repository.findOneBy({ numAdherent: id });

    if (!apiculteur) {
        throw new NotFoundError('Apiculteur introuvable');
    }

    const updateData: Partial<Apiculteur> = {};

    if (data.nom !== undefined) {
        updateData.nom = validateRequiredText(data.nom, 'nom');
    }

    if (data.prenom !== undefined) {
        updateData.prenom = validateRequiredText(data.prenom, 'prenom');
    }

    if (data.telephone !== undefined) {
        updateData.telephone = validateRequiredText(data.telephone, 'telephone');
    }

    if (data.dateAdhesion !== undefined) {
        if (!data.dateAdhesion) {
            throw new ValidationError('Le champ dateAdhesion ne peut pas être vide');
        }

        updateData.dateAdhesion = data.dateAdhesion;
    }

    repository.merge(apiculteur, updateData);

    return repository.save(apiculteur);
}

/**
 * Supprimer un apiculteur de la base de données.
 * @param id Numéro d'adhérent de l'apiculteur à supprimer.
 * @returns Confirmation de la suppression.
 * @throws NotFoundError si l'apiculteur n'existe pas.
 * @throws ConflictError si l'apiculteur est encore responsable d'un rucher.
 */
export async function deleteApiculteur(id: number) {
    const repository = AppDataSource.getRepository(Apiculteur);

    const apiculteur = await repository.findOne({
        where: { numAdherent: id },
        relations: {
            ruchers: true
        }
    });

    if (!apiculteur) {
        throw new NotFoundError('Apiculteur introuvable');
    }

    if (apiculteur.ruchers.length > 0) {
        throw new ConflictError(
            'Impossible de supprimer cet apiculteur : il est encore responsable d’un ou plusieurs ruchers'
        );
    }

    await repository.remove(apiculteur);

    return true;
}
```

## Errors

Ajouter nos nouvelles erreurs dans ``src/middlewares/errors.ts`` :
```ts
import ...

// Erreur HTTP de base
...

// Erreurs de l'api

// // Erreur de validation (400)
export class ValidationError extends HttpError {
    constructor(message = 'Échec de validation') {
        super(400, message);
    }
}

// // Ressource introuvable (404)
export class NotFoundError extends HttpError {
    constructor(message = 'Ressource introuvable') {
        super(404, message);
    }
}

// // Conflit avec une ressource existante (409)
export class ConflictError extends HttpError {
    constructor(message = 'Conflit avec une ressource existante') {
        super(409, message);
    }
}

// Middleware de gestion des erreurs
...
```

## Routes

``src/routes/apiculteurs.routes.ts`` :
```ts
import { Router } from 'express';
import {
    getAllApiculteurs,
    getApiculteurById,
    createApiculteur,
    updateApiculteur,
    deleteApiculteur
} from '../services/apiculteurs.service.js';
import { ValidationError } from '../middlewares/errors.js';

const router = Router();

/**
 * Vérifier et convertir un identifiant d'apiculteur.
 * @param value Identifiant reçu dans l'URL.
 * @returns L'identifiant numérique.
 * @throws ValidationError si l'identifiant est invalide.
 */
function parseApiculteurId(value: string): number {
    const id = Number(value);

    if (!Number.isInteger(id) || id <= 0) {
        throw new ValidationError('Identifiant invalide');
    }

    return id;
}

// GET /apiculteurs - Récupérer tous les apiculteurs
router.get('/', async (req, res, next) => {
    try {
        const apiculteurs = await getAllApiculteurs();

        res.status(200).json(apiculteurs);
    } catch (error) {
        next(error);
    }
});

// GET /apiculteurs/:id - Récupérer un apiculteur précis
router.get('/:id', async (req, res, next) => {
    try {
        const id = parseApiculteurId(req.params.id);
        const apiculteur = await getApiculteurById(id);

        res.status(200).json(apiculteur);
    } catch (error) {
        next(error);
    }
});

// POST /apiculteurs - Ajouter un nouvel apiculteur
router.post('/', async (req, res, next) => {
    try {
        const apiculteur = await createApiculteur(req.body);

        res.status(201).json(apiculteur);
    } catch (error) {
        next(error);
    }
});

// PUT /apiculteurs/:id - Modifier un apiculteur
router.put('/:id', async (req, res, next) => {
    try {
        const id = parseApiculteurId(req.params.id);
        const apiculteur = await updateApiculteur(id, req.body);

        res.status(200).json(apiculteur);
    } catch (error) {
        next(error);
    }
});

// DELETE /apiculteurs/:id - Supprimer un apiculteur
router.delete('/:id', async (req, res, next) => {
    try {
        const id = parseApiculteurId(req.params.id);

        await deleteApiculteur(id);

        res.status(204).send();
    } catch (error) {
        next(error);
    }
});

export default router;
```

Dans ``src/app.ts``, ajouter l'import et la route :
```ts
...
// // Nouvel Import
import apiculteursRoutes from './routes/apiculteurs.routes.js';

...

// Permet à Express de lire les requêtes au format JSON
...

// Routes de l'API
// // Nouvelle Route
app.use('/apiculteurs', apiculteursRoutes);

// Middleware de gestion des erreurs
...
```

## Test
```bash
touch rest/apiculteurs.rest
```

- ``rest/apiculteurs.rest`` :
```http
# ================================
#           Apiculteurs
# ================================

### Récupérer tous les apiculteurs
GET http://localhost:3000/apiculteurs

### Récupérer un apiculteur précis
GET http://localhost:3000/apiculteurs/1

### Tester un identifiant invalide (400)
GET http://localhost:3000/apiculteurs/abc

### Tester un apiculteur inexistant (404)
GET http://localhost:3000/apiculteurs/9999


### Ajouter un apiculteur
POST http://localhost:3000/apiculteurs
Content-Type: application/json

{
    "nom": "Dupont",
    "prenom": "Jean",
    "telephone": "0601020304",
    "dateAdhesion": "2026-12-15"
}

### Tester un ajout incomplet (400)
POST http://localhost:3000/apiculteurs
Content-Type: application/json

{
    "nom": "Dupont"
}

### Création avec un nom vide (400)
POST http://localhost:3000/apiculteurs
Content-Type: application/json

{
    "nom": "",
    "prenom": "Jean",
    "telephone": "0601020304",
    "dateAdhesion": "2026-12-15"
}

### Création avec un nom contenant uniquement des espaces (400)
POST http://localhost:3000/apiculteurs
Content-Type: application/json

{
    "nom": "   ",
    "prenom": "Jean",
    "telephone": "0601020304",
    "dateAdhesion": "2026-12-15"
}


### Modifier un apiculteur
PUT http://localhost:3000/apiculteurs/1
Content-Type: application/json

{
    "telephone": "0611223344"
}

### Tester une modification vide (400)
PUT http://localhost:3000/apiculteurs/1
Content-Type: application/json

{}

### Tester une modification sur un apiculteur inexistant (404)
PUT http://localhost:3000/apiculteurs/9999
Content-Type: application/json

{
    "nom": "Martin"
}

### Modification avec un nom vide (400)
PUT http://localhost:3000/apiculteurs/1
Content-Type: application/json

{
    "nom": ""
}

### Modification avec un nom contenant uniquement des espaces (400)
PUT http://localhost:3000/apiculteurs/1
Content-Type: application/json

{
    "nom": "   "
}

### Modification avec un champ vide et un autre renseigné (400)
PUT http://localhost:3000/apiculteurs/1
Content-Type: application/json

{
    "nom": "",
    "prenom": "Jean"
}

### Modification avec des espaces autour du nom (200)
PUT http://localhost:3000/apiculteurs/1
Content-Type: application/json

{
    "nom": "  Martin  "
}


### Supprimer un apiculteur
DELETE http://localhost:3000/apiculteurs/1

### Tester la suppression d'un apiculteur inexistant (404)
DELETE http://localhost:3000/apiculteurs/9999
```