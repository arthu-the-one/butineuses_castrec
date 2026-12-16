import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Ruche } from './Ruche.js';
import { Variete } from './Variete.js';

@Entity({ name: 'recolte' })
export class Recolte {

    @PrimaryGeneratedColumn({ name: 'num_recolte' })
    numRecolte!: number;

    @Column({ name: 'date_recolte', type: 'date' })
    dateRecolte!: string;

    @Column({ name: 'poids_kg', type: 'decimal', precision: 6, scale: 2 })
    poidsKg!: string;

    @ManyToOne(() => Ruche, (ruche) => ruche.recoltes, { nullable: false })
    @JoinColumn({ name: 'num_ruche' })
    ruche!: Ruche;

    @ManyToOne(() => Variete, (variete) => variete.recoltes, { nullable: false })
    @JoinColumn({ name: 'code_variete' })
    variete!: Variete;

}