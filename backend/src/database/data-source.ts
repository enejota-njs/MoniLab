import 'dotenv/config';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';
import { VerificationCode } from '../auth/entities/verification-code.entity.js';
import { Laboratory } from '../laboratories/entities/laboratory.entity.js';
import { Monitor } from '../monitors/entities/monitor.entity.js';
import { MonitoringSchedule } from '../monitorings/entities/monitoring-schedule.entity.js';
import { Monitoring } from '../monitorings/entities/monitoring.entity.js';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const isCompiled = fileURLToPath(import.meta.url).endsWith('.js');
const databaseUrl = process.env.DATABASE_URL;
const useSsl = Boolean(databaseUrl) || process.env.DB_SSL === 'true';

export const AppDataSource = new DataSource({
  type: 'postgres',
  ...(databaseUrl
    ? { url: databaseUrl }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
      }),
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  entities: [
    Laboratory,
    Monitor,
    Monitoring,
    MonitoringSchedule,
    VerificationCode,
  ],
  migrations: [
    resolve(CURRENT_DIR, isCompiled ? 'migrations/*.js' : 'migrations/*.ts'),
  ],
  synchronize: false,
});