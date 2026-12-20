import {
    ConflictException,
    Injectable,
    UnauthorizedException
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { Monitor } from '../monitors/entities/monitor.entity.js';
import { MonitorService } from '../monitors/monitors.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly monitorService: MonitorService,
        private readonly jwtService: JwtService,
    ) {}

    async register(dto: RegisterDto) {
        const existingMonitor = await this.monitorService.findByEmail(dto.email);

        if (existingMonitor) {
            throw new ConflictException('Já existe um monitor cadastrado com este e-mail.');
        }

        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(dto.password, saltRounds);

        const monitor = await this.monitorService.create({
            name: dto.name,
            email: dto.email,
            passwordHash,
        });

        return this.buildAuthResponse(monitor);
    }

    async login(dto: LoginDto) {
        const monitor = await this.monitorService.findByEmail(dto.email);

        if (!monitor) {
            throw new UnauthorizedException('E-mail ou senha inválidos.');
        }

        const isPasswordValid = await bcrypt.compare(
            dto.password,
            monitor.passwordHash,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('E-mail ou senha inválidos.');
        }

        return this.buildAuthResponse(monitor);
    }

    private async buildAuthResponse(monitor: Monitor) {
        const payload = {
            sub: monitor.id,
            email: monitor.email,
            name: monitor.name,
        };

        const accessToken = await this.jwtService.signAsync(payload);

        return {
            accessToken,
            monitor: {
                id: monitor.id,
                name: monitor.name,
                email: monitor.email,
            },
        };
    }
}