import { randomInt } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { IsNull, Repository } from 'typeorm';
import { MailService } from '../mail/mail.service.js';
import { Monitor } from '../monitors/entities/monitor.entity.js';
import { MonitorService } from '../monitors/monitors.service.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResendVerificationDto } from './dto/resend-verification.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { VerifyEmailDto } from './dto/verify-email.dto.js';
import { VerificationCode } from './entities/verification-code.entity.js';
import { VerificationCodeType } from './enums/verification-code-type.enum.js';

const CODE_EXPIRATION_MINUTES = 15;

@Injectable()
export class AuthService {
  constructor(
    private readonly monitorService: MonitorService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    @InjectRepository(VerificationCode)
    private readonly codesRepository: Repository<VerificationCode>,
  ) {}

  async register(dto: RegisterDto) {
    const existingMonitor = await this.monitorService.findByEmail(dto.email);

    if (existingMonitor && existingMonitor.emailVerifiedAt) {
      throw new ConflictException(
        'Já existe um monitor cadastrado com este e-mail.',
      );
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(dto.password, saltRounds);

    const monitor = existingMonitor
      ? await this.monitorService.updatePendingMonitor(
          existingMonitor.id,
          dto.name,
          passwordHash,
        )
      : await this.monitorService.create({
          name: dto.name,
          email: dto.email,
          passwordHash,
        });

    if (!monitor) {
      throw new BadRequestException('Não foi possível iniciar o cadastro.');
    }

    await this.createAndSendCode(
      monitor,
      VerificationCodeType.EMAIL_VERIFICATION,
    );

    return {
      requiresVerification: true,
      email: monitor.email,
      message: 'Enviamos um código de 6 dígitos para o seu e-mail.',
    };
  }

  async verifyEmail(dto: VerifyEmailDto) {
    const monitor = await this.monitorService.findByEmail(dto.email);

    if (!monitor) {
      throw new BadRequestException('Código inválido ou expirado.');
    }

    if (monitor.emailVerifiedAt) {
      throw new BadRequestException(
        'Este e-mail já foi verificado. Faça login.',
      );
    }

    await this.consumeCode(
      monitor.id,
      VerificationCodeType.EMAIL_VERIFICATION,
      dto.code,
    );

    const verifiedMonitor = await this.monitorService.markEmailAsVerified(
      monitor.id,
    );

    if (!verifiedMonitor) {
      throw new BadRequestException('Monitor não encontrado.');
    }

    return this.buildAuthResponse(verifiedMonitor);
  }

  async resendVerification(dto: ResendVerificationDto) {
    const monitor = await this.monitorService.findByEmail(dto.email);

    if (monitor && !monitor.emailVerifiedAt) {
      await this.createAndSendCode(
        monitor,
        VerificationCodeType.EMAIL_VERIFICATION,
      );
    }

    return {
      message:
        'Se houver um cadastro pendente para este e-mail, enviamos um novo código.',
    };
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

    if (!monitor.emailVerifiedAt) {
      throw new ForbiddenException(
        'E-mail ainda não verificado. Confirme o código enviado para o seu e-mail.',
      );
    }

    return this.buildAuthResponse(monitor);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const monitor = await this.monitorService.findByEmail(dto.email);

    if (monitor && monitor.emailVerifiedAt) {
      await this.createAndSendCode(
        monitor,
        VerificationCodeType.PASSWORD_RESET,
      );
    }

    return {
      message:
        'Se o e-mail estiver cadastrado, enviamos um código de recuperação.',
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const monitor = await this.monitorService.findByEmail(dto.email);

    if (!monitor) {
      throw new BadRequestException('Código inválido ou expirado.');
    }

    await this.consumeCode(
      monitor.id,
      VerificationCodeType.PASSWORD_RESET,
      dto.code,
    );

    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(dto.newPassword, saltRounds);

    await this.monitorService.updatePasswordHash(monitor.id, newPasswordHash);

    return {
      message: 'Senha redefinida com sucesso. Agora você já pode entrar.',
    };
  }

  async getMe(monitorId: string) {
    const monitor = await this.monitorService.findById(monitorId);

    if (!monitor) {
      throw new UnauthorizedException('Monitor não encontrado.');
    }

    return {
      id: monitor.id,
      name: monitor.name,
      email: monitor.email,
    };
  }

  async updateProfile(monitorId: string, dto: UpdateProfileDto) {
    const updatedMonitor = await this.monitorService.updateName(
      monitorId,
      dto.name,
    );

    if (!updatedMonitor) {
      throw new UnauthorizedException('Monitor não encontrado.');
    }

    return this.buildAuthResponse(updatedMonitor);
  }

  async changePassword(monitorId: string, dto: ChangePasswordDto) {
    const monitor = await this.monitorService.findById(monitorId);

    if (!monitor) {
      throw new UnauthorizedException('Monitor não encontrado.');
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      dto.currentPassword,
      monitor.passwordHash,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('A senha atual está incorreta.');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'A nova senha deve ser diferente da senha atual.',
      );
    }

    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(dto.newPassword, saltRounds);

    await this.monitorService.updatePasswordHash(monitor.id, newPasswordHash);

    return { message: 'Senha alterada com sucesso.' };
  }

  private async createAndSendCode(
    monitor: Monitor,
    type: VerificationCodeType,
  ) {
    // Invalida códigos antigos ainda abertos desse mesmo tipo
    await this.codesRepository.update(
      { monitorId: monitor.id, type, usedAt: IsNull() },
      { usedAt: new Date() },
    );

    const code = randomInt(100000, 1000000).toString();
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(
      Date.now() + CODE_EXPIRATION_MINUTES * 60 * 1000,
    );

    const record = this.codesRepository.create({
      monitorId: monitor.id,
      codeHash,
      type,
      expiresAt,
      usedAt: null,
    });

    await this.codesRepository.save(record);

    await this.mailService.sendCodeEmail({
      to: monitor.email,
      name: monitor.name,
      code,
      purpose: type,
    });
  }

  private async consumeCode(
    monitorId: string,
    type: VerificationCodeType,
    code: string,
  ) {
    const latestCode = await this.codesRepository.findOne({
      where: {
        monitorId,
        type,
        usedAt: IsNull(),
      },
      order: { createdAt: 'DESC' },
    });

    if (!latestCode || latestCode.expiresAt < new Date()) {
      throw new BadRequestException('Código inválido ou expirado.');
    }

    const isValid = await bcrypt.compare(code, latestCode.codeHash);

    if (!isValid) {
      throw new BadRequestException('Código inválido ou expirado.');
    }

    latestCode.usedAt = new Date();
    await this.codesRepository.save(latestCode);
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