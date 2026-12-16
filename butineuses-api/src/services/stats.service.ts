import { AppDataSource } from "../data-source.js";
import { Recolte } from "../entities/Recolte.js";

/**
 * Calcule la quantité totale de miel récoltée pour chaque variété.
 *
 * Les récoltes sont regroupées par variété et classées par libellé.
 *
 * @returns La liste des variétés avec leur production totale en kilogrammes.
 */
export async function getProductionParVariete(): Promise<{
    codeVariete: string;
    libelle: string;
    totalKg: string;
}[]> {
    const recolteRepository = AppDataSource.getRepository(Recolte);

    return await recolteRepository
        .createQueryBuilder("recolte")
        .innerJoin("recolte.variete", "variete")
        .select("variete.codeVariete", "codeVariete")
        .addSelect("variete.libelle", "libelle")
        .addSelect("SUM(recolte.poidsKg)", "totalKg")
        .groupBy("variete.codeVariete")
        .addGroupBy("variete.libelle")
        .orderBy("variete.libelle", "ASC")
        .getRawMany();
}

/**
 * Calcule la quantité totale de miel récoltée pour chaque rucher.
 *
 * Chaque récolte est associée au rucher dans lequel se trouvait
 * la ruche à la date de cette récolte.
 *
 * @returns La liste des ruchers avec leur production totale en kilogrammes.
 */
export async function getProductionParRucher(): Promise<{
    codeRucher: string;
    nomRucher: string;
    commune: string;
    totalKg: string;
}[]> {
    const recolteRepository = AppDataSource.getRepository(Recolte);

    return await recolteRepository
        .createQueryBuilder("recolte")
        .innerJoin("recolte.ruche", "ruche")
        .innerJoin(
            "ruche.emplacements",
            "emplacement",
            `emplacement.dateDebut <= recolte.dateRecolte
            AND (
                emplacement.dateFin IS NULL
                OR emplacement.dateFin >= recolte.dateRecolte
            )`
        )
        .innerJoin("emplacement.rucher", "rucher")
        .select("rucher.codeRucher", "codeRucher")
        .addSelect("rucher.nomRucher", "nomRucher")
        .addSelect("rucher.commune", "commune")
        .addSelect("SUM(recolte.poidsKg)", "totalKg")
        .groupBy("rucher.codeRucher")
        .addGroupBy("rucher.nomRucher")
        .addGroupBy("rucher.commune")
        .orderBy("rucher.nomRucher", "ASC")
        .getRawMany();
}