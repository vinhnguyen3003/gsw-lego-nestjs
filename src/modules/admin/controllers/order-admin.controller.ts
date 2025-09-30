import { Response } from 'express';
import * as _ from 'lodash';
import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { FileExportDTO } from '@modules/file-export/file-export.dto';
import { PaginateListOfOrdersDTO } from '@modules/order/order.dto';
import { OrderService } from '@modules/order/order.service';
import { ShopifyService } from '@modules/shopify/shopify.service';
import { UserService } from '@modules/user/user.service';

import { ERR_CODE, ORDER_STATUS } from '@shared/constants';
import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';
import { UserAuthProfile } from '@shared/types';
import { generateNotFoundResult } from '@shared/utils/operation-result';

import { OrderIdDTO } from '../dtos/order-admin.dto';
import { OrderAdminService } from '../services/order-admin.service';

@ApiTags('Order Admin')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/orders')
export class OrderAdminController {
  constructor(
    protected shopifyService: ShopifyService,
    protected orderService: OrderService,
    protected userService: UserService,
    protected orderAdminService: OrderAdminService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get list of orders' })
  public async getListOfOrders(
    @Query() dto: PaginateListOfOrdersDTO,
  ): Promise<HttpResponse> {
    const pendingOrders = await this.orderService.getAll(
      {
        status: ORDER_STATUS.SHOPIFY_PROCESSING,
      },
      {
        select: {
          email: 1,
        },
      },
    );

    if (pendingOrders) {
      const userEmails = Array.from(
        new Set(pendingOrders.map((order) => order.email)),
      );

      const arrayOfUsers = await this.userService.getAll(
        {
          email: { $in: userEmails },
        },
        {
          select: {
            email: 1,
            phone: 1,
          },
        },
      );

      const usersByEmail = _.keyBy(arrayOfUsers, 'email');

      userEmails.forEach((email: string) => {
        const user = usersByEmail[email] as UserAuthProfile;
        if (!user) return;

        this.orderService.finalizePendingOrders(user);
      });
    }

    if (dto.keyword) {
      const userKeywordFilters = this.orderService.getOrderFilterByKeyword(
        dto.keyword,
      );

      dto.addFilter({
        $or: userKeywordFilters,
      });
    }

    const paginatedResult = await this.orderService.paginate(dto);

    return {
      success: true,
      data: paginatedResult,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'View total orders statistics' })
  public viewTotalOrdersStatistics(
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    return this.orderService.viewTotalOrdersStatistics(dto);
  }

  @Get('details')
  @ApiOperation({ summary: 'View order details' })
  public async viewCharacterDetails(
    @Query() order: OrderIdDTO,
  ): Promise<HttpResponse> {
    const getOrderResult = await this.orderService.getById(order.orderId);

    if (!getOrderResult) {
      return generateNotFoundResult(
        'order not found',
        ERR_CODE.ORDER_NOT_FOUND,
      );
    }

    return {
      success: true,
      data: getOrderResult,
    };
  }

  @Get('export')
  public async exportOrders(@Query() dto: FileExportDTO, @Res() res: Response) {
    const exportResult = await this.orderAdminService.exportOrders(dto.type);

    res.setHeader('Content-Type', exportResult.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${exportResult.fileName}"`,
    );
    res.send(exportResult.buffer);
  }
}
