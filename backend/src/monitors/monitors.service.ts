import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Monitor } from "./entities/monitor.entity.js";

export interface CreateMonitorData {
    name: string;
    email: string;
    passwordHash: string;
}

@Injectable()
export class MonitorService {
    constructor(
        @InjectRepository(Monitor)
        private readonly monitorsRepository: Repository<Monitor>,
    ) {}

    async findByEmail(email: string): Promise<Monitor | null> {
        return this.monitorsRepository.findOne({
            where: {email: email.toLowerCase().trim() },
        });
    }

    async findById(id: string): Promise<Monitor | null> {
        return this.monitorsRepository.findOne({
            where: {id},
        });
    }

    async create(data: CreateMonitorData): Promise<Monitor> {
        const monitor = this.monitorsRepository.create({
            name: data.name.trim(),
            email: data.email.toLowerCase().trim(),
            passwordHash: data.passwordHash,
        });
        
        return this.monitorsRepository.save(monitor);
    }

    async updateName(id: string, name: string): Promise<Monitor | null> {
        const monitor = await this.findById(id);

        if (!monitor) return null;

        monitor.name = name.trim()
        return this.monitorsRepository.save(monitor);
    }

    async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
        await this.monitorsRepository.update({id}, {passwordHash});
    }

    async markEmailAsVerified(id: string): Promise<Monitor | null> {
        const monitor = await this.findById(id);
        if (!monitor) return null;

        monitor.emailVerifiedAt = new Date();
        return this.monitorsRepository.save(monitor);
    }

    async updatePendingMonitor(
        id: string,
        name: string,
        passwordHash: string,
        ): Promise<Monitor | null> {
            const monitor = await this.findById(id);
            if (!monitor) return null;

            monitor.name = name.trim();
            monitor.passwordHash = passwordHash;
            return this.monitorsRepository.save(monitor);
    }
}