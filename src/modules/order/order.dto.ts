import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
} from '@shared/constants';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';
import {
  extractShopifyOrderId,
  isValidShopifyOrderGid,
} from '@shared/utils/graphql-query';

export class ShippingAddressDTO {
  @ApiProperty()
  @IsString()
  firstName: string;

  @ApiProperty()
  @IsString()
  lastName: string;

  @ApiProperty()
  @IsString()
  address: string;

  @ApiProperty({
    example: 'VN',
  })
  @IsString()
  countryCode: string;

  @ApiProperty({
    example: '0909091234',
  })
  @IsString()
  phone: string;

  @ApiProperty({
    example: 'Ho Chi Minh',
  })
  @IsString()
  city: string;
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
}

export class PaginateListOfOrdersDTO extends PaginatedDateTimeDTO {
  protected parseFilters(): void {
    super.parseFilters();

    if (this.orderId && isValidShopifyOrderGid(this.orderId)) {
      this.addFilter({
        id: extractShopifyOrderId(this.orderId),
      });
    }

    if (this.fulfillmentStatus && Array.isArray(this.fulfillmentStatus)) {
      this.addFilter({
        fulfillmentStatus: { $in: this.fulfillmentStatus },
      });
    } else if (this.fulfillmentStatus) {
      this.addFilter({
        fulfillmentStatus: this.fulfillmentStatus,
      });
    }

    if (this.financialStatus && Array.isArray(this.financialStatus)) {
      this.addFilter({
        financialStatus: { $in: this.financialStatus },
      });
    } else if (this.financialStatus) {
      this.addFilter({
        financialStatus: this.financialStatus,
      });
    }

    if (this.deliveryStatus && Array.isArray(this.deliveryStatus)) {
      this.addFilter({
        deliveryStatus: { $in: this.deliveryStatus },
      });
    } else if (this.deliveryStatus) {
      this.addFilter({
        deliveryStatus: this.deliveryStatus,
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
  @MaxLength(60)
  keyword: string;
}
