import { Router } from "express";
import { getAllVarietes } from "../services/varietes.service.js";

const router = Router();

// Récupérer la liste de toutes les variétés
router.get("/", async (req, res, next) => {
    try {
        const varietes = await getAllVarietes();
        res.status(200).json(varietes);
    } catch (error) {
        next(error);
    }
});

export default router;