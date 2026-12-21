import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { MonitoringScheduleDto } from './monitoring-schedule.dto.js';

export class CreateMonitoringDto {
  @IsString()
  @IsNotEmpty({ message: 'A disciplina é obrigatória.' })
  @MaxLength(120)
  subject: string;

  @IsArray({ message: 'Os horários devem ser enviados em uma lista.' })
  @ArrayMinSize(1, {
    message: 'Informe pelo menos um horário para a monitoria.',
  })
  @ValidateNested({ each: true })
  @Type(() => MonitoringScheduleDto)
  schedules: MonitoringScheduleDto[];
}
