import { Injectable } from '@nestjs/common';

import { Laboratory } from '../../domain/entities/laboratory.entity.js';
import { LaboratoryRepository } from '../../domain/repositories/laboratory.repository.js';

@Injectable()
export class FindLaboratoryByIdUseCase {
  constructor(
    private readonly laboratoryRepository: LaboratoryRepository,
  ) {}

  async execute(id: string): Promise<Laboratory | null> {
    return this.laboratoryRepository.findById(id);
  }
}