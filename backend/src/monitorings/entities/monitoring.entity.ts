import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { Laboratory } from '../../laboratories/entities/laboratory.entity.js';
import { Monitor } from '../../monitors/entities/monitor.entity.js';
import { DayOfWeek } from '../enums/day-of-week.enum.js';

@Entity('monitorings')
export class Monitoring {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({type: 'varchar', length:120})
    subject: string;

    @Column({name: 'day_of_week', type: 'varchar', length:15})
    dayOfWeek: DayOfWeek;

    @Column({name: 'start_time', type: 'varchar', length:5})
    startTime: string;

    @Column({name: 'end_time', type: 'varchar', length:5})
    endTime: string;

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

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}