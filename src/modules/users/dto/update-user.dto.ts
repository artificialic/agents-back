import {
  IsEmail,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class BillingConfigDto {
  @IsNumber()
  @Min(1.0)
  multiplier: number;
}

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

  @IsNumber({}, { message: 'El balance debe ser un número' })
  @IsOptional()
  @Min(0, { message: 'El balance debe ser mayor o igual a 0' })
  balance?: number;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => BillingConfigDto)
  billingConfig?: BillingConfigDto;
}
