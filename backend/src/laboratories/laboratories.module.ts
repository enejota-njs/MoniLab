import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Laboratory } from './entities/laboratory.entity.js';
import { LaboratoriesController } from './laboratories.controller.js';
import { LaboratoriesService } from './laboratories.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([Laboratory])],
    controllers: [LaboratoriesController],
    providers: [LaboratoriesService],
    exports: [LaboratoriesService],
})
export class LaboratoriesModule {}