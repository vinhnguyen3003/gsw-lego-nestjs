import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class PlaceOrderDTO {
  @IsString()
  imageId: string;

  @IsNumber()
  variantId: number;

  @IsString()
  @IsNotEmpty()
  position: string;

  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  quantity: number;
}
