import {
    Column, 
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn
} from 'typeorm';

@Entity('monitors')
export class Monitor {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({type: 'varchar', length:120})
    name: string;

    @Column({type: 'varchar', length:120, unique: true})
    email: string;

    @Column({name: 'password_hash', type: 'varchar', length:255})
    passwordHash: string;

    @Column({name: 'email_verified_at', type: 'timestamp', nullable:true})
    emailVerifiedAt: Date | null;

    @CreateDateColumn({name: 'created_at'})
    createdAt: Date;
}