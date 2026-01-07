import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
  @IsString({ message: 'El nombre debe ser un texto' })
  @IsOptional()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  firstName?: string;

  @IsEmail({}, { message: 'El email debe ser válido' })
  @IsOptional()
  email?: string;

  @IsString({ message: 'El workspaceId debe ser un texto' })
  @IsOptional()
  workspaceId?: string;

  @IsString({ message: 'El apiKey debe ser un texto' })
  @IsOptional()
  apiKey?: string;
}
