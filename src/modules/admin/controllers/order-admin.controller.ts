import { Response } from 'express';

import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import { ExportPaginationOrdersDTO } from '@shared/types';

import { OrderAdminService } from '../services/order-admin.service';

@ApiTags('Order Admin')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/orders')
export class OrderAdminController {
  constructor(protected orderAdminService: OrderAdminService) {}

  @Get('export')
  public async exportOrders(
    @Query() dto: ExportPaginationOrdersDTO,
    @Res() res: Response,
  ) {
    const exportResult = await this.orderAdminService.exportOrders(dto);

    res.setHeader('Content-Type', exportResult.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${exportResult.fileName}"`,
    );
    res.send(exportResult.buffer);
  }
}
