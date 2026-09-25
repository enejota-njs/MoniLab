import { Controller, Get, Param } from '@nestjs/common';

import { FindLaboratoryByIdUseCase } from '../../application/use-cases/find-laboratory-by-id.use-case.js';
import { ListLaboratoriesUseCase } from '../../application/use-cases/list-laboratories.use-case.js';

@Controller('laboratorios')
export class LaboratoriesController {
  constructor(
    private readonly listLaboratoriesUseCase: ListLaboratoriesUseCase,
    private readonly findLaboratoryByIdUseCase: FindLaboratoryByIdUseCase,
  ) {}

  @Get()
  async findAll() {
    return this.listLaboratoriesUseCase.execute();
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.findLaboratoryByIdUseCase.execute(id);
  }
}