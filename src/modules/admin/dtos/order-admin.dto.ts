import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  Max,
  Min,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { SHOPIFY_FULFILLMENT_STATUS } from '@shared/constants';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

export class GetListOfOrdersDTO extends PaginatedDateTimeDTO {
  @ApiPropertyOptional({
    description: 'The fulfillment status of order from Shopify',
  })
  @IsOptional()
  @IsEnum(SHOPIFY_FULFILLMENT_STATUS)
  fulfillmentStatus: SHOPIFY_FULFILLMENT_STATUS;

  @ApiPropertyOptional({
    description: 'The limit items of each order from Shopify',
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(1)
  @Max(250)
  limitItemsOfEachOrder: number;
}
