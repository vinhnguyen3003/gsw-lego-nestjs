import { Model } from 'mongoose';
import {
  AuditService,
  ErrorLog,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import {
  APP_ACTION,
  INJECTION_TOKEN,
  SHOPIFY_WEBHOOK_TOPIC,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { generateBadRequestResult } from '@shared/utils/operation-result';
import {
  buildOrderData,
  isWebhookOutdated,
  shouldSoftDelete,
} from '@shared/utils/webhook';

import { Order, OrderDocument } from './order.model';

@Injectable()
export class OrderService extends BaseCRUDService {
  protected logger = new Logger(OrderService.name);

  constructor(
    @InjectModel(Order.name)
    model: Model<OrderDocument>,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
  ) {
    super(model);
  }

  public async syncShopifyOrders(topic: string, payload: any) {
    switch (topic) {
      case SHOPIFY_WEBHOOK_TOPIC.ORDERS_CREATE:
      case SHOPIFY_WEBHOOK_TOPIC.ORDERS_UPDATED:
      case SHOPIFY_WEBHOOK_TOPIC.ORDERS_PAID:
      case SHOPIFY_WEBHOOK_TOPIC.ORDERS_CANCELLED:
      case SHOPIFY_WEBHOOK_TOPIC.ORDERS_EDITED:
      case SHOPIFY_WEBHOOK_TOPIC.ORDERS_FULFILLED:
      case SHOPIFY_WEBHOOK_TOPIC.ORDERS_RISK_ASSESSMENT_CHANGED:
        await this.upsertOrderFromShopify(payload);
        break;

      case SHOPIFY_WEBHOOK_TOPIC.ORDERS_DELETE:
        await this.deleteOrderFromShopify(payload);
        break;

      default:
        this.logger.error('Unhandled webhook topic');

        this.auditService.emitLog(
          new ErrorLog({
            logId: stringUtils.generateRandomId(),
            message: `Unhandled webhook topic: ${topic}`,
            action: APP_ACTION.SYNC_ORDER_FROM_SHOPIFY,
          }),
        );

        break;
    }
  }

  public async upsertOrderFromShopify(payload: any): Promise<OperationResult> {
    try {
      const externalId = payload.admin_graphql_api_id;
      const webhookTime = new Date(payload.updated_at);

      const existingOrder = await this.getOne({ externalId });

      if (existingOrder && isWebhookOutdated(existingOrder, webhookTime)) {
        return { success: false, message: 'Outdated webhook' };
      }

      if (shouldSoftDelete(payload)) {
        if (existingOrder) {
          const deleted = await this.deleteById(existingOrder.id);
          return { success: true, data: deleted };
        }
        return { success: false, message: 'Order not found for deletion' };
      }

      const orderData = buildOrderData(payload, webhookTime);

      if (existingOrder) {
        const updateData = Object.assign(
          {},
          existingOrder.toObject(),
          orderData,
        );
        const updated = await this.updateById(existingOrder.id, updateData);

        return { success: true, data: updated };
      } else {
        const created = await this.create(orderData);
        return { success: true, data: created };
      }
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.UPSERT_ORDER_FROM_SHOPIFY,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }

  public async deleteOrderFromShopify(payload: any): Promise<OperationResult> {
    try {
      const externalId = 'gid://shopify/Order/' + payload.id;
      const existingOrder = await this.getOne({ externalId });

      if (!existingOrder) {
        return { success: false, message: 'Order not found' };
      }

      await this.deleteById(existingOrder.id);

      return { success: true };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.DELETE_ORDER_FROM_SHOPIFY,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }
}
