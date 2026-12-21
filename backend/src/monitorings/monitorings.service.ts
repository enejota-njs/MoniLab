import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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

interface ResolvedSchedule {
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  laboratoryId: string | null;
  customLocation: string | null;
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
    const resolvedSchedules = await this.validateAndResolveSchedules(
      dto.schedules,
    );
    await this.validateNoConflictWithOtherMonitorings(
      monitorId,
      resolvedSchedules,
    );

    const monitoring = this.monitoringsRepository.create({
      subject: dto.subject.trim(),
      monitorId,
      schedules: resolvedSchedules.map((s) =>
        this.schedulesRepository.create({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          laboratoryId: s.laboratoryId,
          customLocation: s.customLocation,
        }),
      ),
    });

    const saved = await this.monitoringsRepository.save(monitoring);
    return this.findOneFormatted(saved.id);
  }

  async findAll(filters?: ListMonitoringsFilters) {
    const monitorings = await this.monitoringsRepository.find({
      relations: {
        monitor: true,
        schedules: {
          laboratory: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });

    const filtered = monitorings.filter((m) => {
      if (
        filters?.laboratoryId &&
        !m.schedules.some((s) => s.laboratoryId === filters.laboratoryId)
      ) {
        return false;
      }

      if (
        filters?.dayOfWeek &&
        !m.schedules.some((s) => s.dayOfWeek === filters.dayOfWeek)
      ) {
        return false;
      }

      return true;
    });

    return filtered.map((monitoring) => this.formatMonitoring(monitoring));
  }

  async findByMonitor(monitorId: string) {
    const monitorings = await this.monitoringsRepository.find({
      where: { monitorId },
      relations: {
        monitor: true,
        schedules: {
          laboratory: true,
        },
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

    let resolvedSchedules: ResolvedSchedule[] | null = null;

    if (dto.schedules) {
      resolvedSchedules = await this.validateAndResolveSchedules(dto.schedules);
      await this.validateNoConflictWithOtherMonitorings(
        monitorId,
        resolvedSchedules,
        monitoring.id,
      );
    }

    monitoring.subject = dto.subject ? dto.subject.trim() : monitoring.subject;

    await this.monitoringsRepository.save(monitoring);

    if (resolvedSchedules) {
      await this.schedulesRepository.delete({ monitoringId: monitoring.id });

      const nextSchedules = resolvedSchedules.map((s) =>
        this.schedulesRepository.create({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          laboratoryId: s.laboratoryId,
          customLocation: s.customLocation,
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

  private async validateAndResolveSchedules(
    schedules: MonitoringScheduleDto[],
  ): Promise<ResolvedSchedule[]> {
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

    const resolved: ResolvedSchedule[] = [];
    const labIdsToVerify = new Set<string>();

    for (const schedule of schedules) {
      const cleanLabId = schedule.laboratoryId ?? null;
      const cleanCustom = schedule.customLocation?.trim() || null;

      if ((cleanLabId && cleanCustom) || (!cleanLabId && !cleanCustom)) {
        throw new BadRequestException(
          'Em cada horário, escolha um local da lista ou digite um local personalizado.',
        );
      }

      if (cleanLabId) {
        labIdsToVerify.add(cleanLabId);
      }

      resolved.push({
        dayOfWeek: schedule.dayOfWeek,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        laboratoryId: cleanLabId,
        customLocation: cleanCustom,
      });
    }

    for (const labId of labIdsToVerify) {
      await this.laboratoriesService.findOne(labId);
    }

    return resolved;
  }

  private async validateNoConflictWithOtherMonitorings(
    monitorId: string,
    schedules: ResolvedSchedule[],
    excludeMonitoringId?: string,
  ) {
    const existingMonitorings = await this.monitoringsRepository.find({
      where: { monitorId },
      relations: { schedules: true },
    });

    for (const existing of existingMonitorings) {
      if (excludeMonitoringId && existing.id === excludeMonitoringId) {
        continue;
      }

      for (const existingSchedule of existing.schedules ?? []) {
        for (const newSchedule of schedules) {
          const sameDay = existingSchedule.dayOfWeek === newSchedule.dayOfWeek;
          const overlaps =
            newSchedule.startTime < existingSchedule.endTime &&
            existingSchedule.startTime < newSchedule.endTime;

          if (sameDay && overlaps) {
            throw new ConflictException(
              `Você já possui a monitoria "${existing.subject}" nesse mesmo dia e horário (${existingSchedule.startTime}–${existingSchedule.endTime}).`,
            );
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
        monitor: true,
        schedules: {
          laboratory: true,
        },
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
      monitorId: monitoring.monitorId,
      createdAt: monitoring.createdAt,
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
        laboratoryId: s.laboratoryId,
        customLocation: s.customLocation,
        laboratory: s.laboratory
          ? {
              id: s.laboratory.id,
              name: s.laboratory.name,
              location: s.laboratory.location,
              type: s.laboratory.type,
              university: s.laboratory.university,
            }
          : undefined,
      })),
    };
  }
}
