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

import { CharacterMetadata } from '@shared/types';

export class CharacterIdDTO {
  @ApiProperty()
  @IsAlphanumeric()
  @MinLength(24)
  @MaxLength(24)
  characterId: string;
}

export class ItemDataDTO {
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
  extraAccessoryId: string;
}

export class CreateCharacterDTO {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  @Type(() => Object)
  data?: ItemDataDTO;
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
  data?: ItemDataDTO;
}

// DTO cho item details khi view
export class ItemDetailsDTO {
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

// DTO cho character response với item details
export class CharacterWithItemsDTO {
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
  items: {
    skin?: ItemDetailsDTO;
    head?: ItemDetailsDTO;
    legs?: ItemDetailsDTO;
    hatAndHair?: ItemDetailsDTO;
    body?: ItemDetailsDTO;
    extraAccessory?: ItemDetailsDTO;
  };
}
