import { AppDataSource } from './data-source.js';
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

AppDataSource.initialize()
    .then(() => {
        console.log('Connexion à PostgreSQL réussie !');

        app.listen(PORT, () => {
            console.log(`Serveur démarré sur le port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Erreur de connexion à PostgreSQL :', error);
    });