import { Transform, Type } from 'class-transformer';
import { IsAlphanumeric, IsArray, IsEnum, IsOptional } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { EXTRA_TAGS } from '@shared/constants';
import { TrimAndLowercase } from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

export class PaginateExtrasDTO extends PaginatedDateTimeDTO {
  protected parseFilters(): void {
    super.parseFilters();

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

  @ApiPropertyOptional({
    description: 'The category id of the extra',
  })
  @IsOptional()
  @IsAlphanumeric()
  categoryId: string;

  @ApiPropertyOptional({
    description: 'The tags of the extra',
    enum: EXTRA_TAGS,
  })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(','))
  @IsEnum(EXTRA_TAGS, { each: true })
  @TrimAndLowercase({ each: true })
  tags: EXTRA_TAGS[];
}
