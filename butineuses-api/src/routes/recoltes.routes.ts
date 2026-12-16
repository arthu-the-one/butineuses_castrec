import { Router } from "express";
import {
    getAllRecoltes,
    createRecolte
} from "../services/recoltes.service.js";

const router = Router();

// Récupérer les récoltes avec leurs éventuels filtres
router.get("/", async (req, res, next) => {
    try {
        const recoltes = await getAllRecoltes({
            varieteId: req.query.varieteId,
            du: req.query.du,
            au: req.query.au
        });

        res.status(200).json(recoltes);
    } catch (error) {
        next(error);
    }
});

// Enregistrer une nouvelle récolte
router.post("/", async (req, res, next) => {
    try {
        const recolte = await createRecolte(req.body);
        res.status(201).json(recolte);
    } catch (error) {
        next(error);
    }
});

export default router;