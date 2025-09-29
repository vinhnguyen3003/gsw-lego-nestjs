import { Response } from 'express';
import { HttpResponse } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { FileExportDTO } from '@modules/file-export/file-export.dto';
import { FileExportService } from '@modules/file-export/file-export.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UseCallQueue } from '@shared/interceptors/call-queue.interceptor';
import { UserAuthProfile } from '@shared/types';

import { OrderExportService } from './order-export.service';
import { PaginateListOfOrdersDTO, PlaceOrderDTO } from './order.dto';
import { OrderService } from './order.service';

@ApiTags('Order')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('orders')
export class OrderController {
  constructor(
    protected shopifyService: ShopifyService,
    protected orderService: OrderService,
    protected orderExportService: OrderExportService,
    protected fileExportService: FileExportService,
  ) {}

  // TODO: Add rate limit interceptor
  @Get('history')
  @ApiOperation({ summary: 'Get list of orders by user id' })
  @UseCallQueue()
  public async paginateListOfOrders(
    @RequestUser() user: UserAuthProfile,
    @Query() dto: PaginateListOfOrdersDTO,
  ): Promise<HttpResponse> {
    dto.addFilter({
      email: user.email,
    });

    // TODO: Revise order flow to implement cronjob for fetchAndReconcileOrdersFromShopify
    this.orderService.finalizePendingOrders(user);

    const paginatedResult = await this.orderService.paginate(dto);

    return {
      success: true,
      data: paginatedResult,
    };
  }

  @UseCallQueue()
  @Post('place')
  @ApiOperation({ summary: 'Place order' })
  public async placeOrder(
    @RequestUser() user: UserAuthProfile,
    @Body() dto: PlaceOrderDTO,
  ): Promise<HttpResponse> {
    const placeOrderResult = await this.orderService.placeOrder(user, dto);

    if (!placeOrderResult.success) {
      return placeOrderResult;
    }

    return {
      success: true,
      data: placeOrderResult.data,
    };
  }

  @Get('export')
  public async exportOrders(@Query() dto: FileExportDTO, @Res() res: Response) {
    const exportResult = await this.orderExportService.exportOrders(dto.type);

    res.setHeader('Content-Type', exportResult.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${exportResult.fileName}"`,
    );
    res.send(exportResult.buffer);
  }
}
