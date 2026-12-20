import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { LaboratoriesService } from './laboratories.service.js';

@Controller('laboratories')
export class LaboratoriesController {
    constructor(private readonly laboratoriesService: LaboratoriesService) {}

    @Get()
    findAll() {
        return this.laboratoriesService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.laboratoriesService.findOne(id);
    }
}