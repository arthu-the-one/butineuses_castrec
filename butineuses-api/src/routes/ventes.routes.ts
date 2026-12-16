import { Router } from "express";
import { createVente } from "../services/ventes.service.js";

const router = Router();

// Enregistrer une nouvelle vente
router.post("/", async (req, res, next) => {
    try {
        const vente = await createVente(req.body);
        res.status(201).json(vente);
    } catch (error) {
        next(error);
    }
});

export default router;