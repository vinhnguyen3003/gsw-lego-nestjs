import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsAlphanumeric,
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { CharacterMetadata } from '@shared/types';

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

export class UpdateCharacterDTO {
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  image?: Record<string, any>[][];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  @Type(() => String)
  metadata?: CharacterMetadata;
}
