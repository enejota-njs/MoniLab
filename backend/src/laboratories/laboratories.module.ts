import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ListLaboratoriesUseCase } from './application/use-cases/list-laboratories.use-case.js';
import { FindLaboratoryByIdUseCase } from './application/use-cases/find-laboratory-by-id.use-case.js';
import { LaboratoryRepository } from './domain/repositories/laboratory.repository.js';
import { LaboratoryOrmEntity } from './infrastructure/persistence/typeorm/entities/laboratory.orm-entity.js';
import { TypeOrmLaboratoryRepository } from './infrastructure/persistence/typeorm/repositories/typeorm-laboratory.repository.js';
import { LaboratoriesController } from './presentation/controllers/laboratories.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([LaboratoryOrmEntity]),
  ],

  controllers: [LaboratoriesController],

  
  providers: [
    ListLaboratoriesUseCase,
    FindLaboratoryByIdUseCase,
    {
      provide: LaboratoryRepository,
      useClass: TypeOrmLaboratoryRepository,
    },
  ],
})
export class LaboratoriesModule {}