import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { TrimAndLowercase } from '@shared/decorators/sanitize-input';

export class GetListOfVariantsDTO {
  @ApiProperty()
  @IsString()
  @MaxLength(20)
  @TrimAndLowercase()
  blueprintId: string;

  @ApiProperty()
  @IsString()
  @MaxLength(20)
  @TrimAndLowercase()
  providerId: string;
}

export class GetListOfProdcutsByShopIdDTO {
  @ApiProperty()
  @IsString()
  @MaxLength(20)
  @TrimAndLowercase()
  shopId: string;
}

class VariantDTO {
  @ApiProperty({ example: 45740 })
  @IsInt()
  @IsPositive()
  id: number;

  @ApiProperty({ example: 400 })
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  isEnabled: boolean;
}

class ImageDTO {
  @ApiProperty({ example: '68a7deb76495d3367aa9b521' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ example: 'preview' })
  @IsString()
  type: string;

  @ApiProperty({ example: 0.5 })
  @IsNumber()
  x: number;

  @ApiProperty({ example: 0.5 })
  @IsNumber()
  y: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  scale: number;

  @ApiProperty({ example: 0 })
  @IsNumber()
  angle: number;
}

class PlaceholderDTO {
  @ApiProperty({ example: 'front' })
  @IsString()
  position: string;

  @ApiProperty({ type: [ImageDTO] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImageDTO)
  images: ImageDTO[];
}

class PrintAreaDTO {
  @ApiProperty({ type: [Number], example: [45740, 45742] })
  @IsArray()
  @IsInt({ each: true })
  variantIds: number[];

  @ApiProperty({ type: [PlaceholderDTO] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlaceholderDTO)
  placeholders: PlaceholderDTO[];
}

export class CreatePrintifyProductDTO {
  @ApiProperty()
  @IsString()
  @MaxLength(20)
  @TrimAndLowercase()
  shopId: string;

  @ApiProperty({ example: 'Product test hahahahahaha' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'yeahhh' })
  @IsString()
  description: string;

  @ApiProperty({ example: '1234' })
  @IsString()
  safetyInformation: string;

  @ApiProperty({ example: 384 })
  @IsInt()
  @IsPositive()
  blueprintId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  printProviderId: number;

  @ApiProperty({ type: [VariantDTO] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantDTO)
  variants: VariantDTO[];

  @ApiProperty({ type: [PrintAreaDTO] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrintAreaDTO)
  printAreas: PrintAreaDTO[];
}
