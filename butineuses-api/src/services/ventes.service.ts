import { AppDataSource } from "../data-source.js";
import { Vente } from "../entities/Vente.js";
import { Marche } from "../entities/Marche.js";
import { Variete } from "../entities/Variete.js";
import { FormatPot } from "../entities/FormatPot.js";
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
 * @returns La chaîne de caractères validée.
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
 * Vérifie qu'une valeur est un nombre strictement positif.
 *
 * @param value Valeur à vérifier.
 * @param fieldName Nom du champ concerné par la validation.
 * @returns Le nombre validé.
 * @throws ValidationError Si la valeur n'est pas un nombre positif.
 */
function validatePositiveNumber(
    value: unknown,
    fieldName: string
): number {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value <= 0
    ) {
        throw new ValidationError(
            `Le champ ${fieldName} doit être un nombre strictement positif`
        );
    }

    return value;
}

/**
 * Enregistre une nouvelle vente.
 *
 * Vérifie les informations fournies, l'existence du marché,
 * de la variété et du format de pot, puis contrôle que la
 * combinaison des trois identifiants n'est pas déjà enregistrée.
 *
 * @param data Informations nécessaires à l'enregistrement de la vente.
 * @returns La vente enregistrée.
 * @throws ValidationError Si une donnée est absente ou invalide.
 * @throws NotFoundError Si le marché, la variété ou le format n'existe pas.
 * @throws ConflictError Si cette vente existe déjà pour cette combinaison.
 */
export async function createVente(data: {
    numMarche?: unknown;
    codeVariete?: unknown;
    codeFormat?: unknown;
    quantite?: unknown;
    prixUnitaire?: unknown;
}): Promise<Vente> {
    const numMarche = validateId(data.numMarche, "numMarche");
    const codeVariete = validateRequiredText(
        data.codeVariete,
        "codeVariete"
    );
    const codeFormat = validateRequiredText(
        data.codeFormat,
        "codeFormat"
    );
    const quantite = validateId(data.quantite, "quantite");
    const prixUnitaire = validatePositiveNumber(
        data.prixUnitaire,
        "prixUnitaire"
    ).toFixed(2);

    const venteRepository = AppDataSource.getRepository(Vente);
    const marcheRepository = AppDataSource.getRepository(Marche);
    const varieteRepository = AppDataSource.getRepository(Variete);
    const formatPotRepository = AppDataSource.getRepository(FormatPot);

    // Vérifie que le marché existe
    const marche = await marcheRepository.findOneBy({
        numMarche
    });

    if (!marche) {
        throw new NotFoundError(
            `Aucun marché trouvé avec le numéro ${numMarche}`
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

    // Vérifie que le format de pot existe
    const formatPot = await formatPotRepository.findOneBy({
        codeFormat
    });

    if (!formatPot) {
        throw new NotFoundError(
            `Aucun format de pot trouvé avec le code ${codeFormat}`
        );
    }

    // Vérifie que la vente n'existe pas déjà
    const venteExistante = await venteRepository.findOneBy({
        numMarche,
        codeVariete,
        codeFormat
    });

    if (venteExistante) {
        throw new ConflictError(
            "Une vente existe déjà pour ce marché, cette variété et ce format"
        );
    }

    // Prépare la nouvelle vente
    const nouvelleVente = venteRepository.create({
        numMarche,
        codeVariete,
        codeFormat,
        quantite,
        prixUnitaire,
        marche,
        variete,
        formatPot
    });

    // Enregistre la vente
    return await venteRepository.save(nouvelleVente);
}