import { Transform, Type } from 'class-transformer';
import {
  IsAlphanumeric,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { APPEARANCE_TAGS, APPEARANCE_TYPES } from '@shared/constants';
import { TrimAndLowercase } from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

export class PaginateAppearancesDTO extends PaginatedDateTimeDTO {
  protected parseFilters(): void {
    super.parseFilters();

    this.addFilter({
      type: this.type,
    });

    if (this.categoryId) {
      this.addFilter({
        categoryId: this.categoryId,
      });
    }

    if (this.tags && this.tags.length > 0) {
      this.addFilter({
        tag: { $in: this.tags },
      });
    }
  }

  @ApiProperty({
    description: 'The type of appearance',
    enum: APPEARANCE_TYPES,
  })
  @IsEnum(APPEARANCE_TYPES)
  type: APPEARANCE_TYPES;

  @ApiPropertyOptional({
    description: 'The category id of the appearance',
  })
  @IsOptional()
  @IsAlphanumeric()
  categoryId: string;

  @ApiPropertyOptional({
    description: 'The tags of the appearance',
    enum: APPEARANCE_TAGS,
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @IsEnum(APPEARANCE_TAGS, { each: true })
  @TrimAndLowercase({ each: true })
  tags: APPEARANCE_TAGS[];
}
