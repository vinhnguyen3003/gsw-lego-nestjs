import { Transform } from 'class-transformer';
import {
  IsAlphanumeric,
  IsArray,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ITEM_TAGS, ITEM_TYPES, LANGUAGE_CODE } from '@shared/constants';
import { TrimAndLowercase } from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

const VALID_TAG_NAMES = Object.values(ITEM_TAGS).map((tag) => tag.name);

export class SortByLanguageDTO extends PaginatedDateTimeDTO {
  @ApiPropertyOptional({
    description: 'The code of language',
    enum: LANGUAGE_CODE,
  })
  @IsOptional()
  @IsEnum(LANGUAGE_CODE)
  languageCode: string;

  @ApiPropertyOptional({
    description: 'The code of order',
  })
  @IsOptional()
  @IsNumber()
  @IsIn([1, -1])
  orderCode: number;
}

export class PaginateItemsDTO extends SortByLanguageDTO {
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
    description: 'The type of item',
    enum: ITEM_TYPES,
  })
  @IsEnum(ITEM_TYPES)
  type: ITEM_TYPES;

  @ApiPropertyOptional({
    description: 'The category id of the item',
  })
  @IsOptional()
  @IsAlphanumeric()
  categoryId: string;

  @ApiPropertyOptional({
    description: 'The tags of the item',
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @IsIn(VALID_TAG_NAMES, { each: true })
  @TrimAndLowercase({ each: true })
  tags: string[];
}
