import { AppDataSource } from "../data-source.js";
import { Variete } from "../entities/Variete.js";

/**
 * Récupère la liste de toutes les variétés de miel.
 *
 * Les variétés sont classées par code, dans l'ordre alphabétique.
 *
 * @returns La liste des variétés.
 */
export async function getAllVarietes(): Promise<Variete[]> {
    const varieteRepository = AppDataSource.getRepository(Variete);

    return await varieteRepository.find({
        order: {
            codeVariete: "ASC"
        }
    });
}