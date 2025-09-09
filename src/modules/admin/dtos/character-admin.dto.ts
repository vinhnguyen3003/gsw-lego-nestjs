import { IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { PaginationDTO } from '@shared/models/pagination.dto';

export class PaginateCharactersByUserIdDTO extends PaginationDTO {
  protected parseFilters(): void {
    super.parseFilters();

    this.addFilter({
      userId: this.userId,
    });
  }

  @ApiProperty()
  @IsString()
  userId: string;
}
