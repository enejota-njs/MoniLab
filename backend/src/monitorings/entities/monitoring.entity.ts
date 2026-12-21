import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Laboratory } from '../../laboratories/entities/laboratory.entity.js';
import { Monitor } from '../../monitors/entities/monitor.entity.js';
import { MonitoringSchedule } from './monitoring-schedule.entity.js';

@Entity('monitorings')
export class Monitoring {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  subject: string;

  @Column({ name: 'monitor_id', type: 'uuid' })
  monitorId: string;

  @ManyToOne(() => Monitor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'monitor_id' })
  monitor: Monitor;

  @Column({ name: 'laboratory_id', type: 'uuid', nullable: true })
  laboratoryId: string | null;

  @ManyToOne(() => Laboratory, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'laboratory_id' })
  laboratory: Laboratory | null;

  @Column({
    name: 'custom_location',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  customLocation: string | null;

  @OneToMany(() => MonitoringSchedule, (schedule) => schedule.monitoring, {
    cascade: true,
  })
  schedules: Relation<MonitoringSchedule[]>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}