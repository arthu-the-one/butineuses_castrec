import { AppDataSource } from "../data-source.js";
import { Marche } from "../entities/Marche.js";

/**
 * Récupère la liste de tous les marchés.
 *
 * Les marchés sont classés par date, du plus ancien au plus récent.
 *
 * @returns La liste des marchés enregistrés en base de données.
 */
export async function getAllMarches(): Promise<Marche[]> {
    const marcheRepository = AppDataSource.getRepository(Marche);

    return await marcheRepository.find({
        order: {
            dateMarche: "ASC"
        }
    });
}