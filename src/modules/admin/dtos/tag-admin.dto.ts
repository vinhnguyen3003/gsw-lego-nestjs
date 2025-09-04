import { IsArray, IsString, Length } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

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
}

export class UpdateTagDTO extends CreateTagDTO {}
