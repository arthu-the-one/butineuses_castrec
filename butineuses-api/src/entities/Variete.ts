import { Entity, PrimaryColumn, Column, OneToMany, Check } from 'typeorm';
import { Recolte } from './Recolte.js';
import { Vente } from './Vente.js';

@Check('CHK_variete_couleur', `"couleur" IN ('claire', 'doree', 'ambree', 'foncee')`)
@Entity({ name: 'variete' })
export class Variete {

    @PrimaryColumn({ name: 'code_variete', type: 'varchar', length: 5 })
    codeVariete!: string;

    @Column({ type: 'varchar', length: 30 })
    libelle!: string;

    @Column({ type: 'varchar', length: 10 })
    couleur!: string;

    @OneToMany(() => Recolte, (recolte) => recolte.variete)
    recoltes!: Recolte[];

    @OneToMany(() => Vente, (vente) => vente.variete)
    ventes!: Vente[];

}