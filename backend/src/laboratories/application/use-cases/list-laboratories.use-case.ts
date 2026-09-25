import { Injectable } from '@nestjs/common';

import { Laboratory } from '../../domain/entities/laboratory.entity.js';
import { LaboratoryRepository } from '../../domain/repositories/laboratory.repository.js';

@Injectable()
export class ListLaboratoriesUseCase {
  constructor(
    private readonly laboratoryRepository: LaboratoryRepository,
  ) {}

  async execute(): Promise<Laboratory[]> {
    return this.laboratoryRepository.findAll();
  }
}