import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { PrintifyService } from '@modules/printify/printify.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UserAuthProfile } from '@shared/types';

import { PaginateListOfOrdersDTO } from './order.dto';
import { OrderService } from './order.service';

@ApiTags('Order')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('orders')
export class OrderController {
  constructor(
    protected shopifyService: ShopifyService,
    protected orderService: OrderService,
  ) {}

  // TODO: Add rate limit interceptor
  @Get('history')
  @ApiOperation({ summary: 'Get list of orders by user id' })
  public async paginateListOfOrders(
    @RequestUser() user: UserAuthProfile,
    @Query() dto: PaginateListOfOrdersDTO,
  ): Promise<HttpResponse> {
    dto.addFilter({
      email: user.email,
    });

    // TODO: Revise order flow
    this.orderService.finalizePendingOrders(user);
    this.orderService.fetchAndReconcileOrdersFromShopify(user.email);

    const paginatedResult = await this.orderService.paginate(dto);

    return {
      success: true,
      data: paginatedResult,
    };
  }
}
