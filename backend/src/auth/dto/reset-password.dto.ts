import { IsEmail, IsString, Matches, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  email: string;

  @Matches(/^\d{6}$/, { message: 'O código deve ter exatamente 6 dígitos.' })
  code: string;

  @IsString()
  @MinLength(6, { message: 'A nova senha deve ter no mínimo 6 caracteres.' })
  newPassword: string;
}