import { HttpResponse, RedisService } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { UploadImageDTO } from '@modules/printify/printify.dto';
import { PrintifyService } from '@modules/printify/printify.service';

import { ENTITY_STATUS, INJECTION_TOKEN } from '@shared/constants';
import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UserAuthProfile } from '@shared/types';

import { CreateProductDTO } from './product.dto';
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
  public async createProduct(
    @RequestUser() user: UserAuthProfile,
    @Body() dto: CreateProductDTO,
  ): Promise<HttpResponse> {
    const createProductRes = await this.productService.createProduct(dto, user);

    if (!createProductRes.success) {
      return createProductRes;
    }

    const { productId, printifyProductId } = createProductRes.data;

    const publishProductRes = await this.productService.publishProductToShopify(
      productId,
      printifyProductId,
    );

    if (!publishProductRes.success) {
      return publishProductRes;
    }

    await this.productService.updateById(productId, {
      status: ENTITY_STATUS.ACTIVE,
    });

    return {
      success: true,
    };
  }

  @ApiOperation({ summary: 'get product in printify' })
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
  public async getVariants(): Promise<HttpResponse> {
    const variants = await this.productService.getVariantFromProduct();

    return {
      success: true,
      data: variants,
    };
  }

  @ApiOperation({ summary: 'upload image to printify' })
  @Post('uploads/images')
  public uploadImage(@Body() dto: UploadImageDTO): Promise<HttpResponse> {
    return this.printifyService.uploadImage(dto);
  }

  @ApiOperation({ summary: 'get product by id' })
  @Get(':id')
  public async getProductById(@Param('id') id: string): Promise<HttpResponse> {
    const product = await this.printifyService.getProductById(id);

    return product;
  }
}
