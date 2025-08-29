import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class PlaceOrderDTO {
  @IsString()
  imageId: string;

  @IsNumber()
  variantId: number;

  @IsString()
  @IsNotEmpty()
  position: string;

  @IsNotEmpty()
  @IsNumber()
  quantity: number;
}
