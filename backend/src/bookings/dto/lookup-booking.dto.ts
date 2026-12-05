import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length } from 'class-validator';

export class LookupBookingDto {
  @ApiProperty({ example: 'PVT-8F3K2A' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @Length(10, 10, { message: 'El código de reserva tiene 10 caracteres (PVT-XXXXXX)' })
  code: string;

  @ApiProperty({ example: 'ana@example.com' })
  @IsEmail({}, { message: 'El correo no es válido' })
  email: string;
}
