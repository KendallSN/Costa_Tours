import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { USER_ROLES, type UserRole } from '../../common/enums';

export class LoginDto {
  @ApiProperty({ example: 'turista@puravida.demo' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  email: string;

  @ApiProperty({ example: 'Demo1234!' })
  @IsString()
  @MinLength(1)
  @MaxLength(72)
  password: string;
}

export class RefreshDto {
  @ApiProperty({ description: 'Refresh token entregado por /auth/login' })
  @IsString()
  @MinLength(10)
  refreshToken: string;
}

export class DemoLoginDto {
  @ApiPropertyOptional({ enum: USER_ROLES, default: 'customer' })
  @IsOptional()
  @IsIn(USER_ROLES)
  role?: UserRole;
}
