import {
  IsEnum,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ENTITY_STATUS } from '@shared/constants';
import { OnlyTextAndNumbers } from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

export class BanUnbanUserDTO {
  @ApiProperty({
    example: 'user1234',
  })
  @Length(24, 24)
  @IsString()
  userId: string;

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

export class PaginateUsersDTO extends PaginatedDateTimeDTO {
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
  @MinLength(3)
  keyword: string;

  @ApiPropertyOptional({ example: ENTITY_STATUS.ACTIVE })
  @IsOptional()
  @IsString()
  @IsEnum(ENTITY_STATUS)
  status: ENTITY_STATUS;
}
