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