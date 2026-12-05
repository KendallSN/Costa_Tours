import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { DIFFICULTIES, TOUR_CATEGORIES, type Difficulty, type TourCategory } from '../../common/enums';

export const TOUR_SORTS = ['relevance', 'price-asc', 'price-desc', 'rating', 'duration'] as const;
export type TourSort = (typeof TOUR_SORTS)[number];

export class TourQueryDto {
  @ApiPropertyOptional({ description: 'Texto a buscar en el título.', maxLength: 80 })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;

  @ApiPropertyOptional({ enum: [...TOUR_CATEGORIES] })
  @IsOptional()
  @IsIn([...TOUR_CATEGORIES])
  category?: TourCategory;

  @ApiPropertyOptional({ enum: [...DIFFICULTIES] })
  @IsOptional()
  @IsIn([...DIFFICULTIES])
  difficulty?: Difficulty;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxDuration?: number;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 12, minimum: 1, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 12;

  @ApiPropertyOptional({ enum: [...TOUR_SORTS], default: 'relevance' })
  @IsOptional()
  @IsIn([...TOUR_SORTS])
  sort: TourSort = 'relevance';
}
