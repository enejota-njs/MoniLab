import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { LaboratoriesService } from '../laboratories/laboratories.service.js';
import { CreateMonitoringDto } from './dto/create-monitoring.dto.js';
import { UpdateMonitoringDto } from './dto/update-monitoring.dto.js';
import { Monitoring } from './entities/monitoring.entity.js';
import { DayOfWeek } from './enums/day-of-week.enum.js';

export interface ListMonitoringsFilters {
    laboratoryId?: string;
    dayOfWeek?: DayOfWeek;
}

@Injectable()
export class MonitoringsService {
    constructor(
        @InjectRepository(Monitoring)
        private readonly monitoringsRepository: Repository<Monitoring>,
        private readonly laboratoriesService: LaboratoriesService,
    ) {}

    async create(monitorId: string, dto: CreateMonitoringDto) {
        this.validateTimeRange(dto.startTime, dto.endTime);
        await this.laboratoriesService.findOne(dto.laboratoryId);

        const monitoring = this.monitoringsRepository.create({
            subject: dto.subject.trim(),
            dayOfWeek: dto.dayOfWeek,
            startTime: dto.startTime,
            endTime: dto.endTime,
            laboratoryId: dto.laboratoryId,
            monitorId,
        });

        const saved = await this.monitoringsRepository.save(monitoring);
        return this.findOneFormatted(saved.id);
    }

    async findAll(filters?: ListMonitoringsFilters) {
        const where: FindOptionsWhere<Monitoring> = {};

        if (filters?.laboratoryId) {
            where.laboratoryId = filters.laboratoryId;
        }

        if (filters?.dayOfWeek) {
            where.dayOfWeek = filters.dayOfWeek;
        }

        const monitorings = await this.monitoringsRepository.find({
            where,
            relations: {
                laboratory: true,
                monitor: true,
            },
            order: {
                dayOfWeek: 'ASC',
                startTime: 'ASC',
            },
        });

        return monitorings.map((monitoring) => this.formatMonitoring(monitoring));
    }

    async findByMonitor(monitorId: string) {
        const monitorings = await this.monitoringsRepository.find({
            where: {monitorId},
            relations: {
                laboratory: true,
                monitor: true,
            },
            order: {
                dayOfWeek: 'ASC',
                startTime: 'ASC',
            },
        });

        return monitorings.map((monitoring) =>this.formatMonitoring(monitoring));
    }

    async update(id: string, monitorId: string, dto: UpdateMonitoringDto) {
        const monitoring = await this.findEntityOrFail(id);

        if (monitoring.monitorId !== monitorId) {
            throw new ForbiddenException(
                'Você só pode editar suas próprias monitorias',
            );
        }

        if (dto.laboratoryId) {
            await this.laboratoriesService.findOne(dto.laboratoryId);
        }

        const nextStartTime = dto.startTime ?? monitoring.startTime;
        const nextEndTime = dto.endTime ?? monitoring.endTime;
        this.validateTimeRange(nextStartTime, nextEndTime);

        monitoring.subject = dto.subject ? dto.subject.trim() : monitoring.subject;
        monitoring.dayOfWeek = dto.dayOfWeek ?? monitoring.dayOfWeek;
        monitoring.startTime = nextStartTime;
        monitoring.endTime = nextEndTime;
        monitoring.laboratoryId = dto.laboratoryId ?? monitoring.laboratoryId;

        await this.monitoringsRepository.save(monitoring);
        return this.findOneFormatted(monitoring.id);
    }

    async remove(id: string, monitorId: string): Promise<void> {
        const monitoring = await this.findEntityOrFail(id);

        if (monitoring.monitorId !== monitorId) {
            throw new ForbiddenException(
                'Você só pode excluir sua próprias monitorias.',
            );
        }

        await this.monitoringsRepository.remove(monitoring);
    }

    private validateTimeRange(startTime: string, endTime: string) {
        if (startTime >= endTime) {
            throw new BadRequestException(
                'O horário de início deve ser anterior ao horário de término.',
            );
        }
    }

    private async findEntityOrFail(id: string): Promise<Monitoring> {
        const monitoring = await this.monitoringsRepository.findOne({
            where: {id},
        });

        if (!monitoring) {
            throw new NotFoundException(`Monitoria com id ${id} não encontrada.`);
        }

        return monitoring;
    }

    private async findOneFormatted(id: string) {
        const monitoring = await this.monitoringsRepository.findOne({
            where: {id},
            relations: {
                laboratory: true,
                monitor: true,
            },
        });

        if (!monitoring) {
            throw new NotFoundException(`Monitoria com id ${id} não encontrada.`);
        }

        return this.formatMonitoring(monitoring);
    }

    private formatMonitoring(monitoring: Monitoring) {
        return {
      id: monitoring.id,
      subject: monitoring.subject,
      dayOfWeek: monitoring.dayOfWeek,
      startTime: monitoring.startTime,
      endTime: monitoring.endTime,
      laboratoryId: monitoring.laboratoryId,
      monitorId: monitoring.monitorId,
      createdAt: monitoring.createdAt,
      laboratory: monitoring.laboratory
        ? {
            id: monitoring.laboratory.id,
            name: monitoring.laboratory.name,
            location: monitoring.laboratory.location,
            type: monitoring.laboratory.type,
            university: monitoring.laboratory.university,
          }
        : undefined,
      monitor: monitoring.monitor
        ? {
            id: monitoring.monitor.id,
            name: monitoring.monitor.name,
          }
        : undefined,
    };
    }
}