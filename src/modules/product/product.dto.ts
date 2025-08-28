import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateProductDTO {
  @IsString()
  imageId: string;

  @IsNumber()
  variantId: number;

  @IsString()
  @IsNotEmpty()
  position: string;
}
