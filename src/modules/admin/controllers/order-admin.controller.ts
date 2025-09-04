import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { PaginateListOfOrdersDTO } from '@modules/order/order.dto';
import { OrderService } from '@modules/order/order.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

@ApiTags('Admin Order')
@Controller('admin/orders')
export class OrderAdminController {
  constructor(
    protected shopifyService: ShopifyService,
    protected orderService: OrderService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get list of orders' })
  public async getListOfOrders(
    @Query() dto: PaginateListOfOrdersDTO,
  ): Promise<HttpResponse> {
    this.orderService.fetchAndReconcileOrdersFromShopify().catch(() => null);

    const paginatedResult = await this.orderService.paginate(dto);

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
