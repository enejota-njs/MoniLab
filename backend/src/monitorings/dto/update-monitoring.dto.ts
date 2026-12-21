import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { MonitoringScheduleDto } from './monitoring-schedule.dto.js';

export class UpdateMonitoringDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'A disciplina não pode ficar vazia.' })
  @MaxLength(120)
  subject?: string;

  @IsOptional()
  @IsUUID('4', { message: 'O laboratório informado é inválido.' })
  laboratoryId?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'O local personalizado não pode ficar vazio.' })
  @MaxLength(120)
  customLocation?: string | null;

  @IsOptional()
  @IsArray({ message: 'Os horários devem ser enviados em uma lista.' })
  @ArrayMinSize(1, {
    message: 'Informe pelo menos um horário para a monitoria.',
  })
  @ValidateNested({ each: true })
  @Type(() => MonitoringScheduleDto)
  schedules?: MonitoringScheduleDto[];
}
