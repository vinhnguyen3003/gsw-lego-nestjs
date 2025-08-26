import { HttpResponse } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { PrintifyService } from '@modules/printify/printify.service';

import { AuthGuard } from '@shared/guards/auth.guard';

import {
  CreatePrintifyProductDTO,
  GetListOfProdcutsByShopIdDTO,
  GetListOfVariantsDTO,
} from './order.dto';

@ApiTags('Order')
@ApiBearerAuth()
@Controller('orders')
@UseGuards(AuthGuard)
export class OrderController {
  constructor(protected printifyService: PrintifyService) {}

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
  public getListOfProductsByShopId(
    @Param() dto: GetListOfProdcutsByShopIdDTO,
  ): Promise<HttpResponse> {
    return this.printifyService.getListOfProductsByShopId(dto);
  }

  @Post('shops/:shopId/products')
  @ApiOperation({ summary: 'Get list of products by shop id' })
  public createProduct(
    @Param() params: GetListOfProdcutsByShopIdDTO,
    @Body() dto: CreatePrintifyProductDTO,
  ): Promise<HttpResponse> {
    return this.printifyService.createProduct(params.shopId, dto);
  }
}
