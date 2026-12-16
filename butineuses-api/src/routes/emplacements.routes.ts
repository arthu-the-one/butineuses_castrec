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