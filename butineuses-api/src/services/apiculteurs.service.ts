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