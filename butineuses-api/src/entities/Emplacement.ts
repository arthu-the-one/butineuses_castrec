import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Ruche } from './Ruche.js';
import { Rucher } from './Rucher.js';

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

    @ManyToOne(() => Ruche, (ruche) => ruche.emplacements, { nullable: false })
    @JoinColumn({ name: 'num_ruche' })
    ruche!: Ruche;

    @ManyToOne(() => Rucher, (rucher) => rucher.emplacements, { nullable: false })
    @JoinColumn({ name: 'code_rucher' })
    rucher!: Rucher;

}