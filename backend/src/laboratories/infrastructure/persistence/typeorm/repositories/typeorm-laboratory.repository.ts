import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Laboratory } from '../../../../domain/entities/laboratory.entity.js';
import { LaboratoryRepository } from '../../../../domain/repositories/laboratory.repository.js';
import { LaboratoryOrmEntity } from '../entities/laboratory.orm-entity.js';
import { LaboratoryMapper } from '../mappers/laboratory.mapper.js';

@Injectable()
export class TypeOrmLaboratoryRepository extends LaboratoryRepository {
  constructor(
    @InjectRepository(LaboratoryOrmEntity)
    private readonly repository: Repository<LaboratoryOrmEntity>,
  ) {
    super();
  }

  async findAll(): Promise<Laboratory[]> {
    const laboratories = await this.repository.find();

    return laboratories.map(LaboratoryMapper.toDomain);
  }

  async findById(id: string): Promise<Laboratory | null> {
    const laboratory = await this.repository.findOne({
      where: { id },
    });

    if (!laboratory) {
      return null;
    }

    return LaboratoryMapper.toDomain(laboratory);
  }
}