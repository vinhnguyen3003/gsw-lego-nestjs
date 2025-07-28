import { Type } from 'class-transformer';
import {
  IsAlphanumeric,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CharacterIdDTO {
  @ApiProperty()
  @IsAlphanumeric()
  @MinLength(24)
  @MaxLength(24)
  characterId: string;
}

export class CreateCharacterDTO {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;
}

export class AppearanceDataDTO {
  @ApiProperty()
  @IsString()
  skinId: string;

  @ApiProperty()
  @IsString()
  hatAndHairId: string;

  @ApiProperty()
  @IsString()
  legsId: string;

  @ApiProperty()
  @IsString()
  headId: string;

  @ApiProperty()
  @IsString()
  bodyId: string;

  @ApiProperty()
  @IsString()
  extraId: string;
}

export class UpdateCharacterDTO {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  @Type(() => Object)
  data?: AppearanceDataDTO;
}
