import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm';
import { Laboratory } from "./entities/laboratory.entity.js";

@Injectable()
export class LaboratoriesService {
    constructor(
        @InjectRepository(Laboratory)
        private readonly laboratoriesRepository: Repository<Laboratory>,
    ) {}

    async findAll(): Promise<Laboratory[]> {
        return this.laboratoriesRepository.find({
            order: {
                location: 'ASC',
                name: 'ASC',
            },
        });
    }

    async findOne(id: string): Promise<Laboratory> {
        const laboratory = await this.laboratoriesRepository.findOne({
            where: { id },
        });

        if (!laboratory) {
            throw new NotFoundException(`Laboratório com id ${id} não encontrado.`);
        }

        return laboratory;
    }
}