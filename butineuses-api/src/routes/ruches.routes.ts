import { Router } from "express";
import {
    getRucheById,
    createRuche
} from "../services/ruches.service.js";

const router = Router();

// Récupérer une ruche à partir de son identifiant
router.get("/:id", async (req, res, next) => {
    try {
        const ruche = await getRucheById(req.params.id);
        res.status(200).json(ruche);
    } catch (error) {
        next(error);
    }
});

// Enregistrer une nouvelle ruche
router.post("/", async (req, res, next) => {
    try {
        const ruche = await createRuche(req.body);
        res.status(201).json(ruche);
    } catch (error) {
        next(error);
    }
});

export default router;