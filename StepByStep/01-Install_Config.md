[Retour au sommaire](../README.md)

## 1 - Configuration de la base de données et connexion

Ajouter au script dans ``package.json`` :
```json
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "dev": "tsx watch src/index.ts"
  },
```

Configurer le ``compose.yml`` :
```yml
services:
  database:
    image: postgres:alpine
    container_name: butineuses_database
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${PG_USER}
      POSTGRES_PASSWORD: ${PG_PASSWORD}
      POSTGRES_DB: ${PG_DATABASE}
    ports:
      - "${PG_PORT}:5432"
    volumes:
      - postgres_data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${PG_USER} -d ${PG_DATABASE}"]
      interval: 2s
      timeout: 2s
      retries: 4

  application:
    image: node:slim
    container_name: butineuses_application
    working_dir: /app
    command: sh -c "npm install && npm run dev"
    ports:
      - "3000:3000"
    volumes:
      - .:/app
    depends_on:
      database:
        condition: service_healthy

volumes:
  postgres_data:
```

Permettre les imports modernes ES Modules :

- Dans ``package.json``, changer ``"type": "commonjs",`` en
```json
"type": "module",
```

- Puis dans ``tsconfig.json``, tout remplacer par:
```ts
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "./src",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "verbatimModuleSyntax": true
  },
  "include": ["src"]
}
```

Configurer TypeORM, dans ``src/data-source.ts`` :
```ts
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';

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
    entities: [],
    migrations: []
});
```

Initialiser la connexion, dans ``src/index.ts`` :
```ts
import { AppDataSource } from './data-source.js';

AppDataSource.initialize()
    .then(() => {
        console.log('Connexion à PostgreSQL réussie !');
    })
    .catch((error) => {
        console.error('Erreur de connexion à PostgreSQL :', error);
    });
```

Vérifier que tout fonctionne
```bash
docker compose up -d
docker compose logs -f application
```

Résultat:

![Illustration vérification container good](./images/1_Connexion_reussie.png)

(Pour les arrêter puis relancer):
```bash
docker compose down
docker compose up -d
```

[Retour au sommaire](../README.md)