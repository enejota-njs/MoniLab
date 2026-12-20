import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';
import { DayOfWeek } from '../enums/day-of-week.enum.js';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export class UpdateMonitoringDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'A disciplina não pode ficar vazia.' })
  @MaxLength(120)
  subject?: string;

  @IsOptional()
  @IsEnum(DayOfWeek, { message: 'Dia da semana inválido.' })
  dayOfWeek?: DayOfWeek;

  @IsOptional()
  @Matches(TIME_REGEX, {
    message: 'O horário de início deve estar no formato HH:mm (ex: 14:00).',
  })
  startTime?: string;

  @IsOptional()
  @Matches(TIME_REGEX, {
    message: 'O horário de término deve estar no formato HH:mm (ex: 16:00).',
  })
  endTime?: string;

  @IsOptional()
  @IsUUID('4', { message: 'O laboratório informado é inválido.' })
  laboratoryId?: string;
}