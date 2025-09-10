import { Model } from 'mongoose';
import {
  AuditService,
  CacheService,
  ErrorLog,
  OperationResult,
  SET_CACHE_POLICY,
  stringUtils,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { ShopifyService } from '@modules/shopify/shopify.service';

import { reconcileOrdersFromShopifyCacheKey } from '@shared/cache-key';
import {
  APP_ACTION,
  CACHE_TTL_10_MINUTES,
  INJECTION_TOKEN,
  ORDER_STATUS,
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
  SHOPIFY_WEBHOOK_TOPIC,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { UserAuthProfile } from '@shared/types';
import {
  generateBadRequestResult,
  generateInternalServerResult,
} from '@shared/utils/operation-result';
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

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,

    protected shopifyService: ShopifyService,
  ) {
    super(model);
  }

  public async finalizePendingOrders(
    user: UserAuthProfile,
  ): Promise<OperationResult> {
    const pendingOrders = await this.getAll({
      email: user.email,
      status: { $in: [ORDER_STATUS.SHOPIFY_PROCESSING, ORDER_STATUS.FAILED] },
    });
    if (!pendingOrders.length) return;

    for (const order of pendingOrders) {
      try {
        const { printifyProductId, requestedQuantity } = order.metadata || {};
        if (!printifyProductId) continue;

        const shopifyProduct = {
          success: true,
          data: {
            external: {
              id: '1',
            },
          },
        };
        // const shopifyProduct =
        //   await this.printifyService.getProductById(printifyProductId);
        if (!shopifyProduct.success) {
          continue;
        }

        const shopifyProductId = shopifyProduct.data?.external?.id;

        const getShopifyProductVariantIdResult =
          await this.shopifyService.getShopifyProductVariantIdByPrintifyProductId(
            shopifyProductId,
          );
        if (!getShopifyProductVariantIdResult.success) {
          await this.updateById(order.id, {
            status: ORDER_STATUS.FAILED,
            metadata: { ...order.metadata, error: 'Failed to get variantId' },
          });
          continue;
        }

        const { id: shopifyProductVariantId } =
          getShopifyProductVariantIdResult.data;

        const createShopifyOrderResult = await this.shopifyService.createOrder({
          variantId: shopifyProductVariantId,
          quantity: requestedQuantity,
          userEmail: user.email,
          phoneNumber: user.phone || order.shippingAddress.phone,
          shippingAddress: {
            firstName: order.shippingAddress.firstName,
            lastName: order.shippingAddress.lastName,
            address1: order.shippingAddress.address1,
            countryCode: order.shippingAddress.countryCode,
            phone: order.shippingAddress.phone,
            city: order.shippingAddress.city,
            zip: order.shippingAddress.zip,
          },
        });

        if (!createShopifyOrderResult.success) {
          await this.updateById(order.id, {
            status: ORDER_STATUS.FAILED,
            metadata: {
              ...order.metadata,
              error: 'Failed to create order on Shopify',
            },
          });
          continue;
        }

        const createdShopifyOrderResultData = createShopifyOrderResult.data;
        const shopifyOrderId = createdShopifyOrderResultData.id;

        if (shopifyOrderId) {
          await this.updateById(order.id, {
            externalId: shopifyOrderId,
            name: createdShopifyOrderResultData.name,
            financialStatus:
              createdShopifyOrderResultData.displayFinancialStatus?.toLowerCase() ||
              SHOPIFY_FINANCIAL_STATUS.PENDING,
            fulfillmentStatus:
              createdShopifyOrderResultData.displayFulfillmentStatus?.toLowerCase() ||
              SHOPIFY_FULFILLMENT_STATUS.UNFULFILLED,
            deliveryStatus:
              createdShopifyOrderResultData.fulfillments?.[0]?.displayStatus?.toLowerCase() ||
              SHOPIFY_DELIVERY_STATUS.NOT_DELIVERED,
            totalPrice: {
              amount:
                createdShopifyOrderResultData.totalPriceSet?.shopMoney
                  ?.amount || null,
              currencyCode:
                createdShopifyOrderResultData.totalPriceSet?.shopMoney
                  ?.currencyCode || null,
            },
            items: [createdShopifyOrderResultData.lineItems?.nodes[0] || {}],
            status: ORDER_STATUS.ORDER_CREATED,
            metadata: {},
          });

          this.cacheService.del(reconcileOrdersFromShopifyCacheKey(user.email));

          const sendInvoiceResult = await this.shopifyService.sendInvoice({
            orderId: shopifyOrderId,
            userEmail: user.email,
          });

          if (!sendInvoiceResult.success) {
            return generateInternalServerResult('Failed to send invoice');
          }
        }
      } catch (error) {
        this.logger.error(`Finalize order ${order.id} failed`, error.stack);

        await this.updateById(order.id, {
          status: ORDER_STATUS.FAILED,
          metadata: { ...order.metadata, error: error.message },
        });
      }
    }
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
      let result: any;

      if (existingOrder) {
        const updateData = Object.assign(
          {},
          existingOrder.toObject(),
          orderData,
        );
        result = await this.updateById(existingOrder.id, updateData);
      } else {
        result = await this.create(orderData);
      }

      this.cacheService.del(reconcileOrdersFromShopifyCacheKey(result.email));

      return { success: true, data: result };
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
      this.cacheService.del(
        reconcileOrdersFromShopifyCacheKey(existingOrder.email),
      );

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

  public async fetchAndReconcileOrdersFromShopify(email?: string) {
    const cacheKey = reconcileOrdersFromShopifyCacheKey(email || 'all');
    const cachedData = await this.cacheService.get(cacheKey);

    if (cachedData) {
      this.logger.log(
        `Skip reconcile, still in cache window for ${email || 'all users'}`,
      );
      return;
    }

    try {
      const shopifyOrders = await this.shopifyService.getListOfOrders(email);
      if (!shopifyOrders.length) return;

      const bulkOps = shopifyOrders.map((o: any) => ({
        updateOne: {
          filter: { externalId: o.id },
          update: {
            $set: {
              externalId: o.id,
              name: o.name,
              financialStatus:
                o.displayFinancialStatus?.toLowerCase() ||
                SHOPIFY_FINANCIAL_STATUS.PENDING,
              fulfillmentStatus:
                o.displayFulfillmentStatus?.toLowerCase() ||
                SHOPIFY_FULFILLMENT_STATUS.FULFILLED,
              deliveryStatus:
                o.fulfillments?.[0]?.displayStatus?.toLowerCase() ||
                SHOPIFY_DELIVERY_STATUS.NOT_DELIVERED,
              totalPrice: o.totalPriceSet?.shopMoney,
              email: o.email,
              shippingAddress: o.shippingAddress,
              items: o.lineItems?.edges.map((li: any) => li.node) || [],
            },
          },
          upsert: true,
        },
      }));

      await this.bulkUpsert(bulkOps);
      this.logger.log(
        `Reconciled ${bulkOps.length} orders for ${email || 'all users'}`,
      );

      await this.cacheService.set(cacheKey, '1', {
        policy: SET_CACHE_POLICY.WITH_TTL,
        value: CACHE_TTL_10_MINUTES,
      });
    } catch (err) {
      this.logger.error(
        `Reconcile failed for ${email || 'all users'}`,
        err.stack,
      );
    }
  }

  public handleFinalizePendingOrders(user: UserAuthProfile) {
    this.finalizePendingOrders(user).catch((error: any) => {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          payload: user,
          action: APP_ACTION.FINALIZE_ORDER_PENDING,
        }),
      );
    });
  }

  public handleFetchAndReconcileOrdersFromShopify(email?: string) {
    this.fetchAndReconcileOrdersFromShopify(email).catch((error: any) => {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          payload: email || null,
          action: APP_ACTION.FETCH_AND_RECONCILE_ORDER,
        }),
      );
    });
  }
}
