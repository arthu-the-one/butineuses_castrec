import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Rucher } from './Rucher.js';
import { Visite } from './Visite.js';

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

    @OneToMany(() => Rucher, (rucher) => rucher.apiculteur)
    ruchers!: Rucher[];

    @OneToMany(() => Visite, (visite) => visite.apiculteur)
    visites!: Visite[];

}