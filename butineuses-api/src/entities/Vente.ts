import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Variete } from './Variete.js';
import { Marche } from './Marche.js';
import { FormatPot } from './FormatPot.js';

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

    @ManyToOne(() => Variete, (variete) => variete.ventes, { nullable: false })
    @JoinColumn({ name: 'code_variete' })
    variete!: Variete;

    @ManyToOne(() => Marche, (marche) => marche.ventes, { nullable: false })
    @JoinColumn({ name: 'num_marche' })
    marche!: Marche;

    @ManyToOne(() => FormatPot, (formatPot) => formatPot.ventes, { nullable: false })
    @JoinColumn({ name: 'code_format' })
    formatPot!: FormatPot;

}