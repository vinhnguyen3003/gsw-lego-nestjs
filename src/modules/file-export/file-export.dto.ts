import { IsEnum } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { FILE_EXPORT_TYPE } from '@shared/constants';
import { PaginationDTO } from '@shared/models/pagination.dto';

export class FileExportDTO extends PaginationDTO {
  @ApiProperty({
    description: 'The type of file to export',
    enum: FILE_EXPORT_TYPE,
  })
  @IsEnum(FILE_EXPORT_TYPE)
  type: FILE_EXPORT_TYPE;
}
