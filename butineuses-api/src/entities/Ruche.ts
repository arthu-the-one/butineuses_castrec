import { Entity, PrimaryGeneratedColumn, Column, OneToMany, Check } from 'typeorm';
import { Recolte } from './Recolte.js';
import { Visite } from './Visite.js';
import { Emplacement } from './Emplacement.js';

@Check('CHK_ruche_modele', `"modele" IN ('Dadant', 'Langstroth', 'Warré', 'Voirnot')`)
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

    @OneToMany(() => Recolte, (recolte) => recolte.ruche)
    recoltes!: Recolte[];

    @OneToMany(() => Visite, (visite) => visite.ruche)
    visites!: Visite[];

    @OneToMany(() => Emplacement, (emplacement) => emplacement.ruche)
    emplacements!: Emplacement[];

}