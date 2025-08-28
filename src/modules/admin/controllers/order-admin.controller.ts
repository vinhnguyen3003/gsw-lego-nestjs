import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { ShopifyService } from '@modules/shopify/shopify.service';

import { GetListOfOrdersDTO } from '../dtos/order-admin.dto';

@ApiTags('Admin Order')
@Controller('admin/orders')
export class OrderAdminController {
  constructor(protected shopifyService: ShopifyService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of orders' })
  public async getListOfOrders(
    @Query() dto: GetListOfOrdersDTO,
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
