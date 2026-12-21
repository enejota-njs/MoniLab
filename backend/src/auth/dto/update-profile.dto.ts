import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateProfileDto {
    @IsString()
    @IsNotEmpty({message: 'O nome é obrigatório.'})
    @MinLength(3, {message: 'O nome deve conter no mínimo 3 caracteres.'})
    @MaxLength(120)
    name: string;
}