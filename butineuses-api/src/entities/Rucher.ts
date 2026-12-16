import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, OneToMany, Check } from 'typeorm';
import { Apiculteur } from './Apiculteur.js';
import { Emplacement } from './Emplacement.js';

@Check('CHK_rucher_type_emplacement', `"type_emplacement" IN ('prairie', 'foret', 'culture', 'urbain')`)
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

    @ManyToOne(() => Apiculteur, (apiculteur) => apiculteur.ruchers, { nullable: false })
    @JoinColumn({ name: 'num_adherent' })
    apiculteur!: Apiculteur;

    @OneToMany(() => Emplacement, (emplacement) => emplacement.rucher)
    emplacements!: Emplacement[];

}