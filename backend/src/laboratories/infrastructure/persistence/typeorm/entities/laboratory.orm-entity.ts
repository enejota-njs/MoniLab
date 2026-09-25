import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('laboratories')
export class LaboratoryOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar' })
  location: string;
}