import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  ORDER_STATUS,
  PRINTIFY_IMAGE_SCALE,
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
} from '@shared/constants';
import { OnlyTextAndNumbers } from '@shared/decorators/sanitize-input';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

export class PaginateListOfOrdersDTO extends PaginatedDateTimeDTO {
  protected parseFilters(): void {
    super.parseFilters();

    if (this.fulfillmentStatus) {
      this.addFilter({
        fulfillmentStatus: { $in: this.fulfillmentStatus },
      });
    }

    if (this.financialStatus) {
      this.addFilter({
        financialStatus: { $in: this.financialStatus },
      });
    }

    if (this.deliveryStatus) {
      this.addFilter({
        deliveryStatus: { $in: this.deliveryStatus },
      });
    }

    if (this.orderStatus) {
      this.addFilter({
        status: { $in: this.orderStatus },
      });
    }
  }

  @ApiPropertyOptional({
    description: 'The order id from Shopify',
  })
  @IsOptional()
  @IsString()
  orderId: string;

  @ApiPropertyOptional({
    description: 'The status of order',
  })
  @IsOptional()
  @IsEnum(ORDER_STATUS, { each: true })
  @Transform(({ value }) => value.split(','))
  orderStatus: ORDER_STATUS[];

  @ApiPropertyOptional({
    description: 'The fulfillment status of order from Shopify',
  })
  @IsOptional()
  @IsEnum(SHOPIFY_FULFILLMENT_STATUS, { each: true })
  @Transform(({ value }) => value.split(','))
  fulfillmentStatus: SHOPIFY_FULFILLMENT_STATUS[];

  @ApiPropertyOptional({
    description: 'The financial status of the order',
  })
  @IsOptional()
  @IsEnum(SHOPIFY_FINANCIAL_STATUS, { each: true })
  @Transform(({ value }) => value.split(','))
  financialStatus: SHOPIFY_FINANCIAL_STATUS[];

  @ApiPropertyOptional({
    description: 'The delivery status of the order',
  })
  @IsOptional()
  @IsEnum(SHOPIFY_DELIVERY_STATUS, { each: true })
  @Transform(({ value }) => value.split(','))
  deliveryStatus: SHOPIFY_DELIVERY_STATUS[];

  @ApiPropertyOptional({
    description: 'Find order by alias order id (name)',
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(60)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  keyword: string;
}

export class ShippingAddressDTO {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  firstName: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  lastName: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  address: string;

  @ApiProperty({
    example: 'VN',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(10)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  countryCode: string;

  @ApiProperty({
    example: '0909091234',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(15)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  phone: string;

  @ApiProperty({
    example: 'Ho Chi Minh',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  city: string;

  @ApiProperty({
    example: '70000',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: false,
    throwOnError: true,
    allowedSymbols: false,
  })
  zip: string;
}

export class PlaceOrderDTO {
  @ApiProperty()
  @IsString()
  imageId: string;

  @ApiProperty()
  @IsNumber()
  variantId: number;

  @ApiProperty()
  @IsString()
  position: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  quantity: number;

  @ApiProperty({ type: ShippingAddressDTO })
  @ValidateNested()
  @Type(() => ShippingAddressDTO)
  shippingAddress: ShippingAddressDTO;

  @ApiProperty({
    enum: PRINTIFY_IMAGE_SCALE,
  })
  @IsEnum(PRINTIFY_IMAGE_SCALE)
  scale: PRINTIFY_IMAGE_SCALE;
}
