import {
  IsDateString,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDTO {
  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @MinLength(2)
  @MaxLength(30)
  @Matches(/^[a-zA-ZÀ-ỹ\s\-']+$/, {
    message:
      'First name must contain only letters, spaces, hyphens, or apostrophes',
  })
  firstName: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @MinLength(2)
  @MaxLength(30)
  @Matches(/^[a-zA-ZÀ-ỹ\s\-']+$/, {
    message:
      'Last name must contain only letters, spaces, hyphens, or apostrophes',
  })
  lastName: string;

  @ApiPropertyOptional({
    example: '2000-01-01',
    description: 'Birthdate in ISO 8601 format (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  birthdate: string;

  @ApiPropertyOptional({ example: 'Vietnam' })
  @IsOptional()
  @IsString()
  country: string;

  @ApiPropertyOptional({ example: 'Hanoi' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  city: string;

  @ApiPropertyOptional({ example: 'Hanoi, Vietnam' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Matches(/^[a-zA-ZÀ-ỹ0-9\s,.-]+$/, {
    message:
      'Location may only contain letters, numbers, spaces, commas, dots, or hyphens',
  })
  location: string;

  @ApiPropertyOptional({
    example: '+84901234567',
    description:
      'Phone number in international E.164 format (e.g., +14155552671)',
  })
  @IsOptional()
  @IsPhoneNumber(null, {
    message:
      'Phone number must be a valid international number in E.164 format',
  })
  phone: string;
}
