import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MailModule } from "../mail/mail.module.js";
import { MonitorModule } from "../monitors/monitors.module.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { VerificationCode } from "./entities/verification-code.entity.js";
import { JwtAuthGuard } from "./guards/jwt-auth.guard.js";

@Module({
    imports: [
        TypeOrmModule.forFeature([VerificationCode]),
        MonitorModule,
        MailModule,
        JwtModule.registerAsync({
            global: true,
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.getOrThrow<string>('JWT_SECRET'),
                signOptions: { expiresIn: '7d'},
            }),
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtAuthGuard],
    exports: [JwtAuthGuard],
})
export class AuthModule {}