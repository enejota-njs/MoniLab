import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Laboratory } from '../../laboratories/entities/laboratory.entity.js';
import { DayOfWeek } from '../enums/day-of-week.enum.js';
import { Monitoring } from './monitoring.entity.js';

@Entity('monitoring_schedules')
export class MonitoringSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'day_of_week', type: 'varchar', length: 15 })
  dayOfWeek: DayOfWeek;

  @Column({ name: 'start_time', type: 'varchar', length: 5 })
  startTime: string;

  @Column({ name: 'end_time', type: 'varchar', length: 5 })
  endTime: string;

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

  @Column({ name: 'monitoring_id', type: 'uuid' })
  monitoringId: string;

  @ManyToOne(() => Monitoring, (monitoring) => monitoring.schedules, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'monitoring_id' })
  monitoring: Relation<Monitoring>;
}
