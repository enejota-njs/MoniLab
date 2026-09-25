import { AppDataSource } from '../typeorm.config.js';
import { LaboratoryOrmEntity } from '../../laboratories/infrastructure/persistence/typeorm/entities/laboratory.orm-entity.js';

async function seedLaboratories() {
  await AppDataSource.initialize();

  const repository = AppDataSource.getRepository(LaboratoryOrmEntity);

  const existingLaboratories = await repository.count();

  if (existingLaboratories > 0) {
    console.log('Laboratories already seeded.');

    await AppDataSource.destroy();
    return;
  }

  const laboratories = repository.create([
    {
      name: 'Laboratório de Informática 1',
      location: 'Módulo 3',
    },
    {
      name: 'Laboratório de Informática 2',
      location: 'Módulo 3',
    },
    {
      name: 'Laboratório de Eletrônica',
      location: 'Módulo 5',
    },
  ]);

  await repository.save(laboratories);

  console.log('Laboratories seeded successfully.');

  await AppDataSource.destroy();
}

void seedLaboratories();