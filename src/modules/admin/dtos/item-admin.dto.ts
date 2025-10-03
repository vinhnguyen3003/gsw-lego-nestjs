import { Transform, Type } from 'class-transformer';
import {
  IsAlphanumeric,
  IsArray,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  OnlyTextAndNumbers,
  TrimAndLowercase,
} from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

export class PaginateItemsDTO extends PaginatedDateTimeDTO {
  protected parseFilters(): void {
    super.parseFilters();

    if (this.categoryId) {
      this.addFilter({
        categoryId: this.categoryId,
      });
    }

    if (this.tagIds && this.tagIds.length > 0) {
      this.addFilter({
        tagIds: { $in: this.tagIds },
      });
    }
  }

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
  @TrimAndLowercase({ each: true })
  tagIds: string[];

  @ApiPropertyOptional({
    name: 'keyword',
    description: 'The keyword for filtering',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(60)
  @IsOptional()
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  keyword: string;
}

export class ImageDTO {
  @ApiProperty()
  @IsString()
  thumbnail: string;

  @ApiProperty()
  @IsString()
  display: string;
}

export class I18nDTO {
  @ApiProperty({ description: 'English name' })
  @IsString()
  en: string;

  @ApiProperty({ description: 'Vietnamese name' })
  @IsString()
  vi: string;
}

export class CreateItemDTO {
  @ApiProperty()
  @IsString()
  @Length(3, 100)
  name: string;

  @ApiProperty()
  @IsString()
  @Length(24, 24)
  categoryId: string;

  @ApiProperty({
    description: 'The tags of the item',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @TrimAndLowercase({ each: true })
  tagIds: string[];

  @ApiProperty({
    example: { thumbnail: 'thumbnail.png', display: 'display.png' },
    type: () => ImageDTO,
  })
  @ValidateNested()
  @Type(() => ImageDTO)
  image: ImageDTO;

  @ApiProperty({
    description: 'Internationalization fields',
    type: () => I18nDTO,
    example: { en: 'Tousled Hair', vi: 'Tóc rối' },
  })
  @ValidateNested()
  @Type(() => I18nDTO)
  i18n: I18nDTO;
}

export class UpdateItemDTO {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(3, 100)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Length(24, 24)
  categoryId: string;

  @ApiPropertyOptional({
    description: 'The tags of the item',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @TrimAndLowercase({ each: true })
  tagIds: string[];

  @ApiPropertyOptional({
    example: { thumbnail: 'thumbnail.png', display: 'display.png' },
    type: () => ImageDTO,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ImageDTO)
  image: ImageDTO;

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
