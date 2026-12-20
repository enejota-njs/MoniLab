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

  @Column({ name: 'laboratory_id', type: 'uuid' })
  laboratoryId: string;

  @ManyToOne(() => Laboratory, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'laboratory_id' })
  laboratory: Laboratory;

  @OneToMany(() => MonitoringSchedule, (schedule) => schedule.monitoring, {
    cascade: true,
  })
  schedules: Relation<MonitoringSchedule[]>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}