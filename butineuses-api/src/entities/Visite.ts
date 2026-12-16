import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Apiculteur } from './Apiculteur.js';
import { Ruche } from './Ruche.js';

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

    @ManyToOne(() => Apiculteur, (apiculteur) => apiculteur.visites, { nullable: false })
    @JoinColumn({ name: 'num_adherent' })
    apiculteur!: Apiculteur;

    @ManyToOne(() => Ruche, (ruche) => ruche.visites, { nullable: false })
    @JoinColumn({ name: 'num_ruche' })
    ruche!: Ruche;

}