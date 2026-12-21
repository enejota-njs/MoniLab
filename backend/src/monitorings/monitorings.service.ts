import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { LaboratoriesService } from '../laboratories/laboratories.service.js';
import { CreateMonitoringDto } from './dto/create-monitoring.dto.js';
import { MonitoringScheduleDto } from './dto/monitoring-schedule.dto.js';
import { UpdateMonitoringDto } from './dto/update-monitoring.dto.js';
import { MonitoringSchedule } from './entities/monitoring-schedule.entity.js';
import { Monitoring } from './entities/monitoring.entity.js';
import { DayOfWeek } from './enums/day-of-week.enum.js';

export interface ListMonitoringsFilters {
  laboratoryId?: string;
  dayOfWeek?: DayOfWeek;
}

const DAY_ORDER: DayOfWeek[] = [
  DayOfWeek.MONDAY,
  DayOfWeek.TUESDAY,
  DayOfWeek.WEDNESDAY,
  DayOfWeek.THURSDAY,
  DayOfWeek.FRIDAY,
  DayOfWeek.SATURDAY,
  DayOfWeek.SUNDAY,
];

@Injectable()
export class MonitoringsService {
  constructor(
    @InjectRepository(Monitoring)
    private readonly monitoringsRepository: Repository<Monitoring>,
    @InjectRepository(MonitoringSchedule)
    private readonly schedulesRepository: Repository<MonitoringSchedule>,
    private readonly laboratoriesService: LaboratoriesService,
  ) {}

  async create(monitorId: string, dto: CreateMonitoringDto) {
    this.validateSchedules(dto.schedules);
    await this.validateNoConflictWithOtherMonitorings(monitorId, dto.schedules);

    const location = await this.resolveLocation(
      dto.laboratoryId,
      dto.customLocation,
    );

    const monitoring = this.monitoringsRepository.create({
      subject: dto.subject.trim(),
      laboratoryId: location.laboratoryId,
      customLocation: location.customLocation,
      monitorId,
      schedules: dto.schedules.map((s) =>
        this.schedulesRepository.create({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
        }),
      ),
    });

    const saved = await this.monitoringsRepository.save(monitoring);
    return this.findOneFormatted(saved.id);
  }

  async findAll(filters?: ListMonitoringsFilters) {
    const where: FindOptionsWhere<Monitoring> = {};

    if (filters?.laboratoryId) {
      where.laboratoryId = filters.laboratoryId;
    }

    const monitorings = await this.monitoringsRepository.find({
      where,
      relations: {
        laboratory: true,
        monitor: true,
        schedules: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });

    const filtered = filters?.dayOfWeek
      ? monitorings.filter((m) =>
          m.schedules.some((s) => s.dayOfWeek === filters.dayOfWeek),
        )
      : monitorings;

    return filtered.map((monitoring) => this.formatMonitoring(monitoring));
  }

  async findByMonitor(monitorId: string) {
    const monitorings = await this.monitoringsRepository.find({
      where: { monitorId },
      relations: {
        laboratory: true,
        monitor: true,
        schedules: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });

    return monitorings.map((monitoring) => this.formatMonitoring(monitoring));
  }

  async update(id: string, monitorId: string, dto: UpdateMonitoringDto) {
    const monitoring = await this.findEntityOrFail(id);

    if (monitoring.monitorId !== monitorId) {
      throw new ForbiddenException(
        'Você só pode editar suas próprias monitorias.',
      );
    }

    if (dto.laboratoryId !== undefined || dto.customLocation !== undefined) {
      const location = await this.resolveLocation(
        dto.laboratoryId,
        dto.customLocation,
      );
      monitoring.laboratoryId = location.laboratoryId;
      monitoring.customLocation = location.customLocation;
    }

    if (dto.schedules) {
      this.validateSchedules(dto.schedules);
      await this.validateNoConflictWithOtherMonitorings(
        monitorId,
        dto.schedules,
        monitoring.id,
      );
    }

    monitoring.subject = dto.subject ? dto.subject.trim() : monitoring.subject;

    await this.monitoringsRepository.save(monitoring);

    if (dto.schedules) {
      await this.schedulesRepository.delete({ monitoringId: monitoring.id });

      const nextSchedules = dto.schedules.map((s) =>
        this.schedulesRepository.create({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          monitoringId: monitoring.id,
        }),
      );

      await this.schedulesRepository.save(nextSchedules);
    }

    return this.findOneFormatted(monitoring.id);
  }

  async remove(id: string, monitorId: string): Promise<void> {
    const monitoring = await this.findEntityOrFail(id);

    if (monitoring.monitorId !== monitorId) {
      throw new ForbiddenException(
        'Você só pode excluir suas próprias monitorias.',
      );
    }

    await this.monitoringsRepository.remove(monitoring);
  }

  private validateSchedules(schedules: MonitoringScheduleDto[]) {
    for (const schedule of schedules) {
      if (schedule.startTime >= schedule.endTime) {
        throw new BadRequestException(
          'O horário de início deve ser anterior ao horário de término.',
        );
      }
    }

    for (let i = 0; i < schedules.length; i++) {
      for (let j = i + 1; j < schedules.length; j++) {
        const a = schedules[i];
        const b = schedules[j];

        const sameDay = a.dayOfWeek === b.dayOfWeek;
        const overlaps = a.startTime < b.endTime && b.startTime < a.endTime;

        if (sameDay && overlaps) {
          throw new BadRequestException(
            'Existem horários sobrepostos no mesmo dia nessa monitoria.',
          );
        }
      }
    }
  }

  private async resolveLocation(
    laboratoryId?: string | null,
    customLocation?: string | null,
  ): Promise<{ laboratoryId: string | null; customLocation: string | null }> {
    const cleanLabId = laboratoryId ?? null;
    const cleanCustom = customLocation?.trim() || null;

    if ((cleanLabId && cleanCustom) || (!cleanLabId && !cleanCustom)) {
      throw new BadRequestException(
        'Escolha um local da lista ou digite um local personalizado.',
      );
    }

    if (cleanLabId) {
      await this.laboratoriesService.findOne(cleanLabId);
    }

    return {
      laboratoryId: cleanLabId,
      customLocation: cleanCustom,
    };
  }

  private async validateNoConflictWithOtherMonitorings(
    monitorId: string,
    schedules: MonitoringScheduleDto[],
    excludeMonitoringId?: string,
  ) {
    const existingMonitorings = await this.monitoringsRepository.find({
        where: {monitorId},
        relations: {schedules: true},
    });

    for (const existing of existingMonitorings) {
        if (excludeMonitoringId && existing.id === excludeMonitoringId) {
            continue;
        }
        
        for (const existingSchedule of existing.schedules ?? []) {
            for (const newSchedule of schedules) {
                const sameDay = existingSchedule.dayOfWeek === newSchedule.dayOfWeek;
                const overlaps = newSchedule.startTime < existingSchedule.endTime && existingSchedule.startTime < newSchedule.endTime;

                if (sameDay && overlaps) {
                    throw new ConflictException(`Você já possui a monitoria "${existing.subject}" nesse mesmo dia e horário (${existingSchedule.startTime}–${existingSchedule.endTime}).`,);
                }
            }
        }
    }
  }

  private async findEntityOrFail(id: string): Promise<Monitoring> {
    const monitoring = await this.monitoringsRepository.findOne({
      where: { id },
    });

    if (!monitoring) {
      throw new NotFoundException(`Monitoria com id ${id} não encontrada.`);
    }

    return monitoring;
  }

  private async findOneFormatted(id: string) {
    const monitoring = await this.monitoringsRepository.findOne({
      where: { id },
      relations: {
        laboratory: true,
        monitor: true,
        schedules: true,
      },
    });

    if (!monitoring) {
      throw new NotFoundException(`Monitoria com id ${id} não encontrada.`);
    }

    return this.formatMonitoring(monitoring);
  }

  private formatMonitoring(monitoring: Monitoring) {
    const sortedSchedules = [...(monitoring.schedules ?? [])].sort((a, b) => {
      const dayDiff =
        DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek);
      return dayDiff !== 0 ? dayDiff : a.startTime.localeCompare(b.startTime);
    });

    return {
      id: monitoring.id,
      subject: monitoring.subject,
      laboratoryId: monitoring.laboratoryId,
      customLocation: monitoring.customLocation,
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
      schedules: sortedSchedules.map((s) => ({
        id: s.id,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
    };
  }
}