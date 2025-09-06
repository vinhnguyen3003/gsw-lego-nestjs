import { Transform, Type } from 'class-transformer';
import {
  IsAlphanumeric,
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { TrimAndLowercase } from '@shared/decorators/sanitize-input';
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
    description: 'the keyword filter',
  })
  @IsOptional()
  @MaxLength(60)
  keyword: string;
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

  @ApiPropertyOptional({
    description: 'The tags of the item',
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @TrimAndLowercase({ each: true })
  tagIds: string[];

  @ApiPropertyOptional({
    example: { thumbnail: 'thumbnail.png', display: 'display.png' },
    type: () => ImageDTO,
  })
  @ValidateNested()
  @Type(() => ImageDTO)
  image: ImageDTO;
}

export class UpdateItemDTO extends CreateItemDTO {}
