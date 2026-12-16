import { Router } from "express";
import { getAllMarches } from "../services/marches.service.js";

const router = Router();

// Récupérer la liste de tous les marchés
router.get("/", async (_req, res, next) => {
    try {
        const marches = await getAllMarches();
        res.status(200).json(marches);
    } catch (error) {
        next(error);
    }
});

export default router;