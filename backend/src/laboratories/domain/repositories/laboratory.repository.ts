import { Laboratory } from "../entities/laboratory.entity.js";

export abstract class LaboratoryRepository {
  abstract findAll(): Promise<Laboratory[]>;
  abstract findById(id: string): Promise<Laboratory | null>;
}