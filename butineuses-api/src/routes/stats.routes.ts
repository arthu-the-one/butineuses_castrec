import { Router } from "express";
import {
    getProductionParVariete,
    getProductionParRucher,
    getVentesParMarche
} from "../services/stats.service.js";

const router = Router();

// Récupérer la production totale par variété
router.get("/production-par-variete", async (req, res, next) => {
    try {
        const stats = await getProductionParVariete();
        res.json(stats);
    } catch (error) {
        next(error);
    }
});

// Récupérer la production totale par rucher
router.get("/production-par-rucher", async (req, res, next) => {
    try {
        const stats = await getProductionParRucher();
        res.json(stats);
    } catch (error) {
        next(error);
    }
});


// Récupérer les ventes totales par marché
router.get("/ventes-par-marche", async (req, res, next) => {
    try {
        const stats = await getVentesParMarche();
        res.status(200).json(stats);
    } catch (error) {
        next(error);
    }
});


export default router;