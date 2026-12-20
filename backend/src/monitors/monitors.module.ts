import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Monitor } from "./entities/monitor.entity.js";
import { MonitorService } from "./monitors.service.js";

@Module({
    imports: [TypeOrmModule.forFeature([Monitor])],
    providers: [MonitorService],
    exports: [MonitorService],
})
export class MonitorModule {}