import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { TrimAndLowercase } from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

import { I18nDTO } from './item-admin.dto';

export class PaginateTagsDTO extends PaginatedDateTimeDTO {
  protected parseFilters(): void {
    super.parseFilters();

    if (this.categoryIds?.length > 0) {
      this.addFilter({
        categoryIds: { $in: this.categoryIds },
      });
    }
  }

  @ApiPropertyOptional({
    name: 'keyword',
    description: 'find tag by name, en, vi',
  })
  @MaxLength(60)
  @IsString()
  @IsOptional()
  keyword: string;

  @ApiPropertyOptional({
    description: 'The category of the item',
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @TrimAndLowercase({ each: true })
  categoryIds: string[];
}

export class CreateTagDTO {
  @ApiProperty({
    type: [String],
    example: ['64e8f3a2b7d3f1c2a1234567', '64e8f3a2b7d3f1c2a7654321'],
    description: 'List of category IDs',
  })
  @IsArray()
  @IsString({ each: true })
  categoryIds: string[];

  @ApiProperty({
    example: 'Weapon',
    description: 'Tag name',
  })
  @IsString()
  name: string;

  @ApiProperty({ type: I18nDTO })
  @ValidateNested()
  @Type(() => I18nDTO)
  i18n: I18nDTO;
}

export class UpdateTagDTO {
  @ApiPropertyOptional({
    type: [String],
    example: ['64e8f3a2b7d3f1c2a1234567', '64e8f3a2b7d3f1c2a7654321'],
    description: 'List of category IDs',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categoryIds: string[];

  @ApiPropertyOptional({
    example: 'Weapon',
    description: 'Tag name',
  })
  @IsOptional()
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Internationalization fields',
    type: () => I18nDTO,
    example: { en: 'Tousled Hair', vi: 'Tóc rối' },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => I18nDTO)
  i18n: I18nDTO;
}
