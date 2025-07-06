import { Type } from 'class-transformer';
import { IsAlphanumeric, IsOptional, IsString } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

export class GetAllExtrasByFilterDTO extends PaginatedDateTimeDTO {
  protected parseFilters(): void {
    super.parseFilters();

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
