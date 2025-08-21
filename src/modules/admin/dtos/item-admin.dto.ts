import { Transform, Type } from 'class-transformer';
import {
  IsAlphanumeric,
  IsArray,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ITEM_TAGS, ITEM_TYPES } from '@shared/constants';
import { TrimAndLowercase } from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

const VALID_TAG_NAMES = Object.values(ITEM_TAGS).map((tag) => tag.name);

export class PaginateItemsDTO extends PaginatedDateTimeDTO {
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

class ImageDTO {
  @IsUrl(
    {
      protocols: ['https'],
      require_protocol: true,
      require_host: true,
      require_valid_protocol: true,
    },
    { message: 'Invalid thumbnail URL' },
  )
  thumbnail: string;

  @IsUrl(
    {
      protocols: ['https'],
      require_protocol: true,
      require_host: true,
      require_valid_protocol: true,
    },
    { message: 'Invalid display URL' },
  )
  display: string;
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
  })
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @IsIn(VALID_TAG_NAMES, { each: true })
  @TrimAndLowercase({ each: true })
  tags: string[];

  @ApiPropertyOptional({
    example: { thumbnail: 'thumbnail.png', display: 'display.png' },
    type: () => ImageDTO,
  })
  @ValidateNested()
  @Type(() => ImageDTO)
  image: ImageDTO;
}

export class UpdateItemDTO extends CreateItemDTO {}
