import { Type } from 'class-transformer';
import { IsArray, IsString, ValidateNested } from 'class-validator';

import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';

import { I18nDTO } from './item-admin.dto';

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

export class UpdateTagDTO extends PartialType(CreateTagDTO) {}
