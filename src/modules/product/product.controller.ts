import { HttpResponse, RedisService } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import {
  CreatePrintifyProductDTO,
  PaginationVariantDTO,
  UploadImageDTO,
} from '@modules/printify/printify.dto';
import { PrintifyService } from '@modules/printify/printify.service';

import { INJECTION_TOKEN } from '@shared/constants';
import { AuthGuard } from '@shared/guards/auth.guard';

import { ProductService } from './product.service';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('products')
export class ProductController {
  constructor(
    protected printifyService: PrintifyService,
    protected productService: ProductService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected redisService: RedisService,
  ) {}

  @ApiOperation({ summary: 'create product in printify' })
  @Post()
  public createProduct(
    @Body() dto: CreatePrintifyProductDTO,
  ): Promise<HttpResponse> {
    return this.printifyService.createProduct(dto);
  }

  @ApiOperation({ summary: 'create product in printify' })
  @Get()
  public async getProduct(): Promise<HttpResponse> {
    const paginateResult = await this.printifyService.getBaseProduct();

    return {
      success: true,
      data: paginateResult,
    };
  }

  @ApiOperation({ summary: 'Get list of variants' })
  @Get('variants')
  public async getVariants(
    @Query() dto: PaginationVariantDTO,
  ): Promise<HttpResponse> {
    const variants = await this.productService.getVariantFromProduct();

    return {
      success: true,
      data: variants,
    };
  }

  @ApiOperation({ summary: 'upload image to printify' })
  @Post('uploads/images')
  public uploadImage(@Body() dto: UploadImageDTO): Promise<HttpResponse> {
    console.log(dto.fileName);
    return this.printifyService.uploadImage(dto);
  }
}
