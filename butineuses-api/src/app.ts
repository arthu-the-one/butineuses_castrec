import express from 'express';
import { errMiddleware } from './middlewares/errors.js';
import apiculteursRoutes from './routes/apiculteurs.routes.js';
import ruchersRoutes from "./routes/ruchers.routes.js";
import ruchesRoutes from "./routes/ruches.routes.js";
import visitesRoutes from "./routes/visites.routes.js";
import varietesRoutes from "./routes/varietes.routes.js";
import recoltesRoutes from "./routes/recoltes.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import emplacementsRoutes from "./routes/emplacements.routes.js";
import marchesRoutes from "./routes/marches.routes.js";
import ventesRoutes from "./routes/ventes.routes.js";

const app = express();

// Permet à Express de lire les requêtes au format JSON
app.use(express.json());

// Routes de l'API
app.use('/apiculteurs', apiculteursRoutes);
app.use("/ruchers", ruchersRoutes);
app.use("/ruches", ruchesRoutes);
app.use("/", visitesRoutes);
app.use("/", emplacementsRoutes);
app.use("/varietes", varietesRoutes);
app.use("/recoltes", recoltesRoutes);
app.use("/stats", statsRoutes);
app.use("/marches", marchesRoutes);
app.use("/ventes", ventesRoutes);

// Middleware de gestion des erreurs
app.use(errMiddleware);

export default app;