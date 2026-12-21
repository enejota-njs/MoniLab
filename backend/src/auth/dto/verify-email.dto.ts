import { IsEmail, Matches } from 'class-validator';

export class VerifyEmailDto {
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  email: string;

  @Matches(/^\d{6}$/, { message: 'O código deve ter exatamente 6 dígitos.' })
  code: string;
}