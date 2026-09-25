import { Laboratory } from '../../../../domain/entities/laboratory.entity.js';
import { LaboratoryOrmEntity } from '../entities/laboratory.orm-entity.js';

export class LaboratoryMapper {
  static toDomain(entity: LaboratoryOrmEntity): Laboratory {
    return new Laboratory(
      entity.id,
      entity.name,
      entity.location,
    );
  }
}