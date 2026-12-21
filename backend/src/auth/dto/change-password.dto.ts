import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class ChangePasswordDto {
    @IsString()
    @IsNotEmpty({message: 'A senha atual é obrigatória.'})
    currentPassword: string;

    @IsString()
    @MinLength(6, {message: 'A nova senha deve ter no mínimo 6 caracteres.'})
    newPassword: string;
}