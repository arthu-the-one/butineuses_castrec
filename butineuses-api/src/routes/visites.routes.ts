import { Router } from "express";
import {
    getVisitesByRuche,
    createVisite
} from "../services/visites.service.js";

const router = Router();

// Récupérer l'historique des visites d'une ruche
router.get("/ruches/:id/visites", async (req, res, next) => {
    try {
        const visites = await getVisitesByRuche(req.params.id);
        res.status(200).json(visites);
    } catch (error) {
        next(error);
    }
});

// Enregistrer une visite sur une ruche
router.post("/ruches/:id/visites", async (req, res, next) => {
    try {
        const visite = await createVisite(req.params.id, req.body);
        res.status(201).json(visite);
    } catch (error) {
        next(error);
    }
});

export default router;