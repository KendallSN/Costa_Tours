import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  DIFFICULTIES,
  TOUR_CATEGORIES,
  type Difficulty,
  type TourCategory,
} from '../../common/enums';

export class ItineraryItemDto {
  @ApiProperty({ example: '07:30', maxLength: 20 })
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  time: string;

  @ApiProperty({ example: 'Recogida en el hotel', maxLength: 120 })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title: string;

  @ApiPropertyOptional({ example: 'Transporte privado hasta el punto de partida.', maxLength: 400 })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  description?: string;
}

export class MeetingPointDto {
  @ApiProperty({ example: 10.4631, minimum: -90, maximum: 90 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @ApiProperty({ example: -84.7031, minimum: -180, maximum: 180 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;

  @ApiProperty({ example: 'Terminal de buses de La Fortuna', minLength: 5, maxLength: 200 })
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  address: string;
}

export class CreateTourDto {
  @ApiPropertyOptional({
    description: 'Se genera a partir del título cuando se omite.',
    maxLength: 120,
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  slug?: string;

  @ApiProperty({ example: 'Rafting en el Río Pacuare', minLength: 3, maxLength: 120 })
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  title: string;

  @ApiProperty({ example: 'Descenso de clase III–IV con guías certificados.', minLength: 10, maxLength: 220 })
  @IsString()
  @MinLength(10)
  @MaxLength(220)
  summary: string;

  @ApiProperty({ minLength: 20, maxLength: 4000 })
  @IsString()
  @MinLength(20)
  @MaxLength(4000)
  description: string;

  @ApiProperty({ enum: [...TOUR_CATEGORIES], example: 'aventura' })
  @IsIn([...TOUR_CATEGORIES])
  category: TourCategory;

  @ApiProperty({ enum: [...DIFFICULTIES], example: 'moderado' })
  @IsIn([...DIFFICULTIES])
  difficulty: Difficulty;

  @ApiProperty({ example: 6, minimum: 1, maximum: 48 })
  @IsNumber()
  @Min(1)
  @Max(48)
  durationHours: number;

  @ApiProperty({ example: 120, minimum: 1 })
  @IsNumber()
  @Min(1)
  priceUsd: number;

  @ApiProperty({ example: 16, minimum: 1, maximum: 200 })
  @IsInt()
  @Min(1)
  @Max(200)
  maxCapacity: number;

  @ApiPropertyOptional({ type: [String], maxItems: 8 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional({ type: [ItineraryItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItineraryItemDto)
  itinerary?: ItineraryItemDto[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includes?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludes?: string[];

  @ApiProperty({ type: MeetingPointDto })
  @ValidateNested()
  @Type(() => MeetingPointDto)
  meetingPoint: MeetingPointDto;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
