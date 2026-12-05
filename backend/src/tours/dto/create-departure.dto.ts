import { IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDepartureDto {
  @ApiProperty({
    example: '2026-12-25',
    description: 'Fecha en formato YYYY-MM-DD. Se almacena como medianoche UTC.',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$',
  })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;

  @ApiPropertyOptional({
    description: 'Se usa la capacidad máxima del tour cuando se omite.',
    minimum: 1,
    maximum: 200,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(200)
  capacity?: number;
}
