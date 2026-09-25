import { describe, expect, it } from 'vitest';

import { Laboratory } from '../../domain/entities/laboratory.entity.js';
import { LaboratoryRepository } from '../../domain/repositories/laboratory.repository.js';
import { ListLaboratoriesUseCase } from './list-laboratories.use-case.js';

class FakeLaboratoryRepository extends LaboratoryRepository {
  private laboratories: Laboratory[] = [
    new Laboratory(
      '1',
      'Laboratório de Sistemas Digitais',
      'Módulo 3',
    ),
    new Laboratory(
      '2',
      'Laboratório de Informática',
      'Módulo 5',
    ),
  ];

  async findAll(): Promise<Laboratory[]> {
    return this.laboratories;
  }

  async findById(id: string): Promise<Laboratory | null> {
    return (
      this.laboratories.find((laboratory) => laboratory.id === id) ??
      null
    );
  }
}

describe('ListLaboratoriesUseCase', () => {
  it('should list all laboratories', async () => {
    const repository = new FakeLaboratoryRepository();

    const useCase = new ListLaboratoriesUseCase(repository);

    const laboratories = await useCase.execute();

    expect(laboratories).toHaveLength(2);
  });
});