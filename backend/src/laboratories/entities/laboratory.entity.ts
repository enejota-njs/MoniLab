import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LaboratoryType } from '../enums/laboratory-type.enum.js';

@Entity('laboratories')
export class Laboratory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  location: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: LaboratoryType.CLASSROOM,
  })
  type: LaboratoryType;

  @Column({ type: 'varchar', length: 120 })
  university: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
