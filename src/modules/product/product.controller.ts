import { HttpResponse, RedisService } from 'mvc-common-toolkit';

import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { UploadImageDTO } from '@modules/printify/printify.dto';
import { PrintifyService } from '@modules/printify/printify.service';

import { INJECTION_TOKEN } from '@shared/constants';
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
}
