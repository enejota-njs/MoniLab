import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AuthenticatedRequest } from '../interfaces/authenticated-request.interface.js';

interface JwtPayload {
    sub: string;
    email: string;
    name: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const token = this.extractTokenFromHeader(request);
        
        if (!token) {
            throw new UnauthorizedException('Token de autenticação não informado.');
        }

        try {
            const payload = await this.jwtService.verifyAsync<JwtPayload>(token);

            request.monitor = {
                id: payload.sub,
                email: payload.email,
                name: payload.name,
            };

            return true;
        } catch {
            throw new UnauthorizedException('Token inválido ou expirado.');
        }
    }

    private extractTokenFromHeader(request: Request): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}