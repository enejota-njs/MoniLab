import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
export class RegisterDto {
    @IsString()
    @IsNotEmpty({message: 'O nome é obrigatório.'})
    @MaxLength(120)
    name: string;

    @IsEmail({}, {message: 'Informe um e-mail válido.'})
    @MaxLength(120)
    email: string;

    @IsString()
    @MinLength(6, {message: 'A senha deve ter no mínimo 6 caracteres.'})
    password: string;
}