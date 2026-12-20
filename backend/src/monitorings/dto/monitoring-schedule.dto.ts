import { IsEnum, Matches } from 'class-validator';
import { DayOfWeek } from '../enums/day-of-week.enum.js';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export class MonitoringScheduleDto {
  @IsEnum(DayOfWeek, { message: 'Dia da semana inválido.' })
  dayOfWeek: DayOfWeek;

  @Matches(TIME_REGEX, {
    message: 'O horário de início deve estar no formato HH:mm (ex: 14:00).',
  })
  startTime: string;

  @Matches(TIME_REGEX, {
    message: 'O horário de término deve estar no formato HH:mm (ex: 16:00).',
  })
  endTime: string;
}