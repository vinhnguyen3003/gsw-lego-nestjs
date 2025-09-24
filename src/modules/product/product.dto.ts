import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';

import { PRINTIFY_IMAGE_SCALE } from '@shared/constants';

export class CreateProductDTO {
  @IsString()
  imageId: string;

  @IsNumber()
  variantId: number;

  @IsString()
  @IsNotEmpty()
  position: string;

  @IsEnum(PRINTIFY_IMAGE_SCALE)
  scale: PRINTIFY_IMAGE_SCALE;
}
