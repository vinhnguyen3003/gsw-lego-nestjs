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

// DTO cho appearance details khi view
export class AppearanceDetailsDTO {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  image: Record<string, any>[][];

  @ApiProperty()
  categoryId: string;

  @ApiProperty()
  tag: string[];
}

// DTO cho character response với appearance details
export class CharacterWithAppearancesDTO {
  @ApiProperty()
  _id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  metadata: CharacterMetadata;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  appearances: {
    skin?: AppearanceDetailsDTO;
    head?: AppearanceDetailsDTO;
    legs?: AppearanceDetailsDTO;
    hatAndHair?: AppearanceDetailsDTO;
    body?: AppearanceDetailsDTO;
    extra?: AppearanceDetailsDTO;
  };
}
