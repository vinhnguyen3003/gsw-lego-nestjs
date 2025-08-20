import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { ENTITY_STATUS } from '@shared/constants';
import {
  OnlyTextAndNumbers,
  TrimAndLowercase,
} from '@shared/decorators/sanitize-input';
import { PaginationDTO } from '@shared/models/pagination.dto';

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
}

export class PaginateUsersDTO extends PaginationDTO {
  protected parseFilters(): void {
    super.parseFilters();

    if (this.status) {
      this.addFilter({ status: this.status });
    }
  }

  @ApiPropertyOptional({
    name: 'keyword',
    description: 'find user by id, username, email',
  })
  @MaxLength(60)
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({ example: ENTITY_STATUS.ACTIVE })
  @IsOptional()
  @IsString()
  @IsEnum(ENTITY_STATUS)
  status?: ENTITY_STATUS;
}

export class BanUnbanUserDto {
  @ApiPropertyOptional({
    example: 'user1234',
  })
  @MinLength(3)
  @MaxLength(100)
  @IsString()
  @TrimAndLowercase()
  usernameOrEmail: string;

  @ApiPropertyOptional({ example: ENTITY_STATUS.SUSPENDED })
  @IsOptional()
  @IsString()
  @IsEnum(ENTITY_STATUS)
  status: ENTITY_STATUS;

  @ApiPropertyOptional({
    example: 'Admin is checking..',
  })
  @IsOptional()
  @MinLength(1)
  @IsString()
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  reason: string;
}
