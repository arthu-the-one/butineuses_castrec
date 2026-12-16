import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Vente } from './Vente.js';

@Entity({ name: 'marche' })
export class Marche {

    @PrimaryGeneratedColumn({ name: 'num_marche' })
    numMarche!: number;

    @Column({ name: 'commune_marche', type: 'varchar', length: 50 })
    communeMarche!: string;

    @Column({ name: 'date_marche', type: 'date' })
    dateMarche!: string;

    @OneToMany(() => Vente, (vente) => vente.marche)
    ventes!: Vente[];

}