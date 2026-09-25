import 'dotenv/config';

import { DataSource } from 'typeorm';

import { LaboratoryOrmEntity } from '../laboratories/infrastructure/persistence/typeorm/entities/laboratory.orm-entity.js';

export const AppDataSource = new DataSource({
  type: 'postgres',

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),

  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,

  entities: [LaboratoryOrmEntity],

  migrations: ['src/database/migrations/*.ts'],

  synchronize: false,
});