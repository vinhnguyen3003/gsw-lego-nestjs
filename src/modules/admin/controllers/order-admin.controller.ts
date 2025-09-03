import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { PaginateListOfOrdersDTO } from '@modules/order/order.dto';
import { ShopifyService } from '@modules/shopify/shopify.service';

@ApiTags('Admin Order')
@Controller('admin/orders')
export class OrderAdminController {
  constructor(protected shopifyService: ShopifyService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of orders' })
  public async getListOfOrders(
    @Query() dto: PaginateListOfOrdersDTO,
  ): Promise<HttpResponse> {
    const paginatedResult = await this.shopifyService.getListOfOrders(dto);

    return {
      success: true,
      data: paginatedResult,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create order' })
  public createOrder(@Body() dto: any): Promise<HttpResponse> {
    return this.shopifyService.createOrder(dto);
  }
}
