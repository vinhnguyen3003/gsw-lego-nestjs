import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { ShopifyService } from '@modules/shopify/shopify.service';

import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

@ApiTags('Admin Order')
@Controller('admin/orders')
export class OrderAdminController {
  constructor(protected shopifyService: ShopifyService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of orders' })
  public getListOfOrders(
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    return this.shopifyService.getListOfOrders(dto);
  }

  @Post()
  @ApiOperation({ summary: 'Get list of orders' })
  public createOrder(@Body() dto: any): Promise<HttpResponse> {
    console.log('here');
    return this.shopifyService.createOrder(dto);
  }
}
