import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';

import { Apiculteur } from './entities/Apiculteur.js';
import { Ruche } from './entities/Ruche.js';
import { Variete } from './entities/Variete.js';
import { Marche } from './entities/Marche.js';
import { FormatPot } from './entities/FormatPot.js';
import { Rucher } from './entities/Rucher.js';
import { Recolte } from './entities/Recolte.js';
import { Visite } from './entities/Visite.js';
import { Emplacement } from './entities/Emplacement.js';
import { Vente } from './entities/Vente.js';

dotenv.config();

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.PG_HOST,
    port: Number(process.env.PG_PORT),
    username: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE,
    synchronize: true,
    logging: true,
    entities: [
        Apiculteur,
        Ruche,
        Variete,
        Marche,
        FormatPot,
        Rucher,
        Recolte,
        Visite,
        Emplacement,
        Vente
    ],
    migrations: []
});
