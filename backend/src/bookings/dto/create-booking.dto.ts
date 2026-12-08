import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { CURRENCIES, type Currency } from '../../common/enums';

export class TravelerDto {
  @ApiProperty({ example: 'Ana Solano' })
  @IsString()
  @MaxLength(80)
  fullName: string;

  @ApiPropertyOptional({ example: '1-1234-5678' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  documentId?: string;
}

export class CreateBookingDto {
  @ApiProperty({ description: 'Id del tour' })
  @IsMongoId({ message: 'Identificador de tour inválido' })
  tourId: string;

  @ApiProperty({ description: 'Id de la salida (fecha) elegida' })
  @IsMongoId({ message: 'Identificador de salida inválido' })
  departureId: string;

  @ApiProperty({ example: 2, minimum: 1, maximum: 20 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  guests: number;

  @ApiPropertyOptional({ type: [TravelerDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => TravelerDto)
  travelers?: TravelerDto[];

  @ApiProperty({ example: 'ana@example.com' })
  @IsEmail({}, { message: 'El correo de contacto no es válido' })
  contactEmail: string;

  @ApiPropertyOptional({ enum: CURRENCIES, default: 'USD' })
  @IsOptional()
  @IsIn(CURRENCIES)
  currency?: Currency;

  @ApiProperty({
    description: 'Últimos 4 dígitos de la tarjeta. Solo se acepta 4242 (pago simulado).',
    example: '4242',
  })
  @Matches(/^\d{4}$/, { message: 'Ingresa los últimos 4 dígitos de la tarjeta' })
  paymentLast4: string;
}
