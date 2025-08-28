import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { GetListOfOrdersDTO } from '@modules/admin/dtos/order-admin.dto';
import { PrintifyService } from '@modules/printify/printify.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

import {
  CreatePrintifyProductDTO,
  GetListOfProdcutsByShopIdDTO,
  GetListOfVariantsDTO,
} from './order.dto';

@ApiTags('Order')
@Controller('orders')
export class OrderController {
  constructor(
    protected printifyService: PrintifyService,
    protected shopifyService: ShopifyService,
  ) {}

  @Get('variants')
  @ApiOperation({ summary: 'Get list of variants' })
  public getListOfVariants(
    @Query() dto: GetListOfVariantsDTO,
  ): Promise<HttpResponse> {
    return this.printifyService.getListOfVariants(dto);
  }

  @Get('blueprints')
  @ApiOperation({ summary: 'Get list of blueprints' })
  public getListOfBlueprints(): Promise<HttpResponse> {
    return this.printifyService.getListOfBlueprints();
  }

  @Get('providers')
  @ApiOperation({ summary: 'Get list of providers' })
  public getListOfProviders(): Promise<HttpResponse> {
    return this.printifyService.getListOfProviders();
  }

  @Get('shops')
  @ApiOperation({ summary: 'Get list of shops' })
  public getListOfShops(): Promise<HttpResponse> {
    return this.printifyService.getListOfShops();
  }

  @Get('shops/:shopId/products')
  @ApiOperation({ summary: 'Get list of products by shop id' })
  public async getListOfProductsByShopId(
    @Param() dto: GetListOfProdcutsByShopIdDTO,
  ): Promise<HttpResponse> {
    const paginateResult =
      await this.printifyService.getListOfProductsByShopId(dto);

    return {
      success: true,
      data: paginateResult,
    };
  }

  @Post('shops/:shopId/products')
  @ApiOperation({ summary: 'Get list of products by shop id' })
  public createProduct(
    @Param() params: GetListOfProdcutsByShopIdDTO,
    @Body() dto: CreatePrintifyProductDTO,
  ): Promise<HttpResponse> {
    return this.printifyService.createProduct(params.shopId, dto);
  }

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
}
