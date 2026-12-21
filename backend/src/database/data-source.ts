import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Laboratory } from '../laboratories/entities/laboratory.entity.js';
import { Monitor } from '../monitors/entities/monitor.entity.js';
import { Monitoring } from '../monitorings/entities/monitoring.entity.js';
import { MonitoringSchedule } from '../monitorings/entities/monitoring-schedule.entity.js';
import { VerificationCode } from '../auth/entities/verification-code.entity.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [Laboratory, Monitor, Monitoring, MonitoringSchedule, VerificationCode],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});