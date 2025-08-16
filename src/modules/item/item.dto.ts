import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { LANGUAGE_CODE } from '@shared/constants';
import { TrimAndLowercase } from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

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

    if (this.categoryIds && this.categoryIds.length > 0) {
      this.addFilter({
        categoryId: { $in: this.categoryIds },
      });
    }

    if (this.tagIds && this.tagIds.length > 0) {
      this.addFilter({
        tagIds: { $in: this.tagIds },
      });
    }
  }

  @ApiPropertyOptional({
    description: 'The category ids of the item',
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @TrimAndLowercase({ each: true })
  categoryIds: string[];

  @ApiPropertyOptional({
    description: 'The tags of the item',
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @TrimAndLowercase({ each: true })
  tagIds: string[];
}

export class GetAllItemTagsByFilterDTO {
  @ApiPropertyOptional({
    description: 'The tags of the item',
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @TrimAndLowercase({ each: true })
  tagIds: string[];

  @ApiPropertyOptional({
    example: 'category',
  })
  @IsOptional()
  @IsString()
  @TrimAndLowercase()
  @Length(3, 20)
  groupBy: string;
}
