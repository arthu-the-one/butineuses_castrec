import { Router } from "express";
import {
    getAllRuchers,
    createRucher,
    getRuchesByRucher
} from "../services/ruchers.service.js";

const router = Router();

// Récupérer la liste des ruchers avec leur apiculteur responsable
router.get("/", async (req, res, next) => {
    try {
        const ruchers = await getAllRuchers();
        res.status(200).json(ruchers);
    } catch (error) {
        next(error);
    }
});

// Créer un nouveau rucher
router.post("/", async (req, res, next) => {
    try {
        const rucher = await createRucher(req.body);
        res.status(201).json(rucher);
    } catch (error) {
        next(error);
    }
});

// Récupérer les ruches actuellement présentes dans un rucher
router.get("/:code/ruches", async (req, res, next) => {
    try {
        const ruches = await getRuchesByRucher(req.params.code);
        res.status(200).json(ruches);
    } catch (error) {
        next(error);
    }
});

export default router;