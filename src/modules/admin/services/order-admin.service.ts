import { Injectable, Logger } from '@nestjs/common';

import { FileExportDTO } from '@modules/file-export/file-export.dto';
import { FileExportService } from '@modules/file-export/file-export.service';

import {
  EXCEL_TEMPLATE,
  EXCEL_WORKSHEET,
  FILE_EXPORT_TYPE,
} from '@shared/constants';
import { PaginationDTO } from '@shared/models/pagination.dto';
import { generateNotFoundResult } from '@shared/utils/operation-result';

import { OrderService } from '../../order/order.service';

@Injectable()
export class OrderAdminService {
  protected logger = new Logger(OrderAdminService.name);

  constructor(
    protected orderService: OrderService,
    protected fileExportService: FileExportService,
  ) {}

  public async exportOrders(dto: FileExportDTO) {
    const { type } = dto;

    switch (type) {
      case FILE_EXPORT_TYPE.EXCEL:
        return this.exportOrdersToExcel(dto);
      default:
        this.logger.error(`Unsupported export type: ${type}`);
        return generateNotFoundResult(`Unsupported export type: ${type}`);
    }
  }

  public async exportOrdersToExcel(dto: PaginationDTO) {
    const ordersData = await this.orderService.paginate(dto, {
      select: {
        externalId: 1,
        name: 1,
        email: 1,
        status: 1,
        financialStatus: 1,
        fulfillmentStatus: 1,
        deliveryStatus: 1,
        totalPrice: 1,
        shippingAddress: 1,
        createdAt: 1,
      },
    });

    const excelResult = await this.fileExportService.exportExcel(
      EXCEL_TEMPLATE.EXAMPLE_ORDER,
      EXCEL_WORKSHEET.ORDERS,
      ordersData.rows,
      (order) => [
        order.externalId,
        order.name,
        order.email,
        order.status,
        order.financialStatus,
        order.fulfillmentStatus,
        order.deliveryStatus,
        `${order.totalPrice?.amount} ${order.totalPrice?.currency}`,
        `${order.shippingAddress?.address1 || ''}, ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.country || ''}`,
        order['createdAt']?.toISOString(),
      ],
    );

    if (!excelResult.success) {
      return excelResult;
    }

    return {
      success: true,
      data: excelResult.data,
    };
  }
}
