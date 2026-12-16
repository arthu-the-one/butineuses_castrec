[Retour au sommaire](../README.md)

---

[Suite (Relations)](./02.1-Relations.md)

# 2 - Entités TypeORM

[Rappel du MLD & MPD](./00-Preparatifs.md)

## Vue d'ensemble des entités

### Entités principales :

- Apiculteur
- Ruche
- Variété
- Marché
- FormatPot

### Entités dépendantes :

- Rucher
- Récolte

### Entités associatives :

- Visite
- Emplacement
- Vente

## Création des entités

Depuis la console Ubuntu dans le dossier racine du projet :
```bash
touch src/entities/{Apiculteur,Ruche,Variete,Marche,FormatPot,Rucher,Recolte,Visite,Emplacement,Vente}.ts
```

### Configuration des Entités principales :

#### Apiculteur
- ``src/entities/Apiculteur.ts`` :
```ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'apiculteur' })
export class Apiculteur {

    @PrimaryGeneratedColumn({ name: 'num_adherent' })
    numAdherent!: number;

    @Column({ type: 'varchar', length: 50 })
    nom!: string;

    @Column({ type: 'varchar', length: 50 })
    prenom!: string;

    @Column({ type: 'varchar', length: 15 })
    telephone!: string;

    @Column({ name: 'date_adhesion', type: 'date' })
    dateAdhesion!: string;

}
```

#### Ruche
- ``src/entities/Ruche.ts`` :
```ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'ruche' })
export class Ruche {

    @PrimaryGeneratedColumn({ name: 'num_ruche' })
    numRuche!: number;

    @Column({ type: 'varchar', length: 15 })
    modele!: string;

    @Column({ name: 'date_installation', type: 'date' })
    dateInstallation!: string;

    @Column({ name: 'annee_reine', type: 'smallint' })
    anneeReine!: number;

}
```

#### Variété
- ``src/entities/Variete.ts`` :
```ts
import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ name: 'variete' })
export class Variete {

    @PrimaryColumn({ name: 'code_variete', type: 'varchar', length: 5 })
    codeVariete!: string;

    @Column({ type: 'varchar', length: 30 })
    libelle!: string;

    @Column({ type: 'varchar', length: 10 })
    couleur!: string;

}
```

#### Marché
- ``src/entities/Marche.ts`` :
```ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'marche' })
export class Marche {

    @PrimaryGeneratedColumn({ name: 'num_marche' })
    numMarche!: number;

    @Column({ name: 'commune_marche', type: 'varchar', length: 50 })
    communeMarche!: string;

    @Column({ name: 'date_marche', type: 'date' })
    dateMarche!: string;

}
```

#### FormatPot
- ``src/entities/FormatPot.ts`` :
```ts
import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ name: 'format_pot' })
export class FormatPot {

    @PrimaryColumn({ name: 'code_format', type: 'varchar', length: 5 })
    codeFormat!: string;

    @Column({ name: 'contenance_g', type: 'int' })
    contenanceG!: number;

}
```

### Configuration des Entités associatives :

#### Rucher
- ``src/entities/Rucher.ts`` :
```ts
import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ name: 'rucher' })
export class Rucher {

    @PrimaryColumn({ name: 'code_rucher', type: 'varchar', length: 10 })
    codeRucher!: string;

    @Column({ name: 'nom_rucher', type: 'varchar', length: 50 })
    nomRucher!: string;

    @Column({ type: 'varchar', length: 50 })
    commune!: string;

    @Column({ name: 'type_emplacement', type: 'varchar', length: 10 })
    typeEmplacement!: string;

}
```

#### Recolte
- ``src/entities/Recolte.ts`` :
```ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'recolte' })
export class Recolte {

    @PrimaryGeneratedColumn({ name: 'num_recolte' })
    numRecolte!: number;

    @Column({ name: 'date_recolte', type: 'date' })
    dateRecolte!: string;

    @Column({ name: 'poids_kg', type: 'decimal', precision: 6, scale: 2 })
    poidsKg!: string;

}
```
**Note technique :** PostgreSQL renvoie généralement les champs DECIMAL sous forme de chaînes de caractères avec le pilote pg. Pour cela, on donne le type ``string`` au lieu de ``number`` pour le ``poidsKg!``

### Configuration des Entités associatives :

#### Visite
- ``src/entities/Visite.ts`` :
```ts
import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ name: 'visite' })
export class Visite {

    @PrimaryColumn({ name: 'num_adherent', type: 'int' })
    numAdherent!: number;

    @PrimaryColumn({ name: 'num_ruche', type: 'int' })
    numRuche!: number;

    @PrimaryColumn({ name: 'date_visite', type: 'date' })
    dateVisite!: string;

    @Column({ type: 'text', nullable: true })
    observations!: string | null;

}
```

#### Emplacement
- ``src/entities/Emplacement.ts`` :
```ts
import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ name: 'emplacement' })
export class Emplacement {

    @PrimaryColumn({ name: 'num_ruche', type: 'int' })
    numRuche!: number;

    @PrimaryColumn({ name: 'code_rucher', type: 'varchar', length: 10 })
    codeRucher!: string;

    @PrimaryColumn({ name: 'date_debut', type: 'date' })
    dateDebut!: string;

    @Column({ name: 'date_fin', type: 'date', nullable: true })
    dateFin!: string | null;

}
```

#### Vente
- ``src/entities/Vente.ts`` :
```ts
import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ name: 'vente' })
export class Vente {

    @PrimaryColumn({ name: 'num_marche', type: 'int' })
    numMarche!: number;

    @PrimaryColumn({ name: 'code_variete', type: 'varchar', length: 5 })
    codeVariete!: string;

    @PrimaryColumn({ name: 'code_format', type: 'varchar', length: 5 })
    codeFormat!: string;

    @Column({ type: 'int' })
    quantite!: number;

    @Column({ name: 'prix_unitaire', type: 'decimal', precision: 5, scale: 2 })
    prixUnitaire!: string;

}
```

[Suite (Relations)](./02.1-Relations.md)

---

[Retour au sommaire](../README.md)