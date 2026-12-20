import { IsEnum, IsOptional, IsUUID } from "class-validator";
import { DayOfWeek } from "../enums/day-of-week.enum.js";

export class ListMonitoringsQueryDto {
    @IsOptional()
    @IsUUID('4', {message: 'O filtro laboratoryId deve ser um UUID válido.'})
    laboratoryId?: string;

    @IsOptional()
    @IsEnum(DayOfWeek, {message: 'O filtro dayOfWeek é inválido.'})
    dayOfWeek?: DayOfWeek;
}