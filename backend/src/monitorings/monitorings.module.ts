import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { LaboratoriesModule } from '../laboratories/laboratories.module.js';
import { MonitoringSchedule } from './entities/monitoring-schedule.entity.js';
import { Monitoring } from './entities/monitoring.entity.js';
import { MonitoringController } from './monitorings.controller.js';
import { MonitoringsService } from './monitorings.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Monitoring, MonitoringSchedule]),
    LaboratoriesModule,
    AuthModule,
  ],
  controllers: [MonitoringController],
  providers: [MonitoringsService],
})
export class MonitoringModule {}