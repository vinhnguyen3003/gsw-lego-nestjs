import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { GetListOfOrdersDTO } from '@modules/admin/dtos/order-admin.dto';
import { ShopifyService } from '@modules/shopify/shopify.service';

@ApiTags('Order')
@Controller('orders')
export class OrderController {
  constructor(protected shopifyService: ShopifyService) {}

  @Get(':userId')
  @ApiOperation({ summary: 'Get list of orders by user id' })
  public async getListOfOrders(
    @Param('userId') userId: string,
    @Query() dto: GetListOfOrdersDTO,
  ): Promise<HttpResponse> {
    const paginatedResult = await this.shopifyService.getListOfOrders(
      dto,
      userId,
    );

    return {
      success: true,
      data: paginatedResult,
    };
  }
}
