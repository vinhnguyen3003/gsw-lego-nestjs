import { Type } from 'class-transformer';
import { IsAlphanumeric, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

export class GetAllAppearancesByFilterDTO extends PaginatedDateTimeDTO {
  protected parseFilters(): void {
    super.parseFilters();

    if (this.type) {
      this.addFilter({
        type: this.type,
      });
    }

    if (this.categoryId) {
      this.addFilter({
        categoryId: this.categoryId,
      });
    }

    if (this.tag && this.tag.length > 0) {
      this.addFilter({
        tag: { $in: this.tag },
      });
    }
  }

  @ApiProperty()
  @IsString()
  type: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsAlphanumeric()
  categoryId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Type(() => String)
  tag?: string[];
}
