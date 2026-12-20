import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface.js';
import { CreateMonitoringDto } from './dto/create-monitoring.dto.js';
import { ListMonitoringsQueryDto } from './dto/list-monitorings-query.dto.js';
import { UpdateMonitoringDto } from './dto/update-monitoring.dto.js';
import { MonitoringsService } from './monitorings.service.js';

@Controller('monitorings')
export class MonitoringController {
    constructor(private readonly monitoringsService: MonitoringsService) {}

    @Get()
    findAll(@Query() query: ListMonitoringsQueryDto) {
        return this.monitoringsService.findAll(query);
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    findMine(@Req() request: AuthenticatedRequest) {
        return this.monitoringsService.findByMonitor(request.monitor.id);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    create(
        @Req() request: AuthenticatedRequest,
        @Body() dto: CreateMonitoringDto,
    ) {
        return this.monitoringsService.create(request.monitor.id, dto);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Req() request: AuthenticatedRequest,
        @Body() dto: UpdateMonitoringDto,
    ) {
        return this.monitoringsService.update(id, request.monitor.id, dto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(
        @Param('id', ParseUUIDPipe) id: string,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.monitoringsService.remove(id, request.monitor.id); 
    }
}