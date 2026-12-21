import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppDataSource } from '../data-source.js';
import { Laboratory } from '../../laboratories/entities/laboratory.entity.js';
import { LaboratoryType } from '../../laboratories/enums/laboratory-type.enum.js';

interface SeedItem {
  name: string;
  location?: string;
}

const UNIVERSITY = 'UEFS';
const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));

async function loadJson(fileName: string): Promise<SeedItem[]> {
  const filePath = resolve(CURRENT_DIR, 'data', fileName);
  const content = await readFile(filePath, 'utf-8');
  return JSON.parse(content) as SeedItem[];
}

async function seedLaboratories() {
  await AppDataSource.initialize();

  const repository = AppDataSource.getRepository(Laboratory);

  const laboratoriesData = await loadJson('uefs-laboratories.json');
  const classroomsData = await loadJson('uefs-classrooms.json');

  const itemsToSeed = [
    {
      name: 'Online',
      location: null,
      type: LaboratoryType.REMOTE,
      university: UNIVERSITY,
    },
    ...laboratoriesData.map((item) => ({
      name: item.name,
      location: item.location ?? null,
      type: LaboratoryType.LABORATORY,
      university: UNIVERSITY,
    })),
    ...classroomsData.map((item) => ({
      name: item.name,
      location: item.location ?? null,
      type: LaboratoryType.CLASSROOM,
      university: UNIVERSITY,
    })),
  ];

  await repository.update(
    { name: 'Remoto (Online)', university: UNIVERSITY },
    { name: 'Online' },
  );

  let insertedCount = 0;

  for (const item of itemsToSeed) {
    const exists = await repository.findOne({
      where: {
        name: item.name,
        university: item.university,
      },
    });

    if (!exists) {
      const laboratory = repository.create(item);
      await repository.save(laboratory);
      insertedCount++;
    }
  }

  console.log(
    `Seed finalizado: ${insertedCount} novos locais cadastrados (total na lista: ${itemsToSeed.length}).`,
  );

  await AppDataSource.destroy();
}

void seedLaboratories();
