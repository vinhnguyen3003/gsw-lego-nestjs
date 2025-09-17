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
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectModel } from '@nestjs/mongoose';

import { PrintifyService } from '@modules/printify/printify.service';
import { ProductService } from '@modules/product/product.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

import { OrderCreatedEvent, OrderUpdatedEvent } from '@shared/app-events';
import { reconcileOrdersFromShopifyCacheKey } from '@shared/cache-key';
import {
  APP_ACTION,
  APP_EVENT,
  CACHE_TTL_5_MINUTES,
  CACHE_TTL_10_MINUTES,
  CREATE_ORDER_FAIL_REASON,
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

import { PlaceOrderDTO } from './order.dto';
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
    protected printifyService: PrintifyService,
    protected productService: ProductService,

    protected eventEmitter: EventEmitter2,
  ) {
    super(model);
  }

  /**
   * Create shopify orders for published products from Printify.
   * We only publish from printify, but for shopify we need to create the order
   * @param user
   * @returns
   */
  public async finalizePendingOrders(
    user: UserAuthProfile,
  ): Promise<OperationResult> {
    const pendingOrders = await this.getAll({
      email: user.email,
      status: ORDER_STATUS.SHOPIFY_PROCESSING,
    });

    if (!pendingOrders.length) return;

    let hasUpdatedOrder = false;

    for (const order of pendingOrders) {
      try {
        const { printifyProductId, requestedQuantity } = order.metadata || {};
        if (!printifyProductId) continue;

        // TODO: Check error code to disable audit
        const shopifyProduct =
          await this.printifyService.getProductById(printifyProductId);

        if (!shopifyProduct.success) continue;

        const shopifyProductId: string | undefined =
          shopifyProduct?.data?.external?.id;

        // Shopify product still not available yet after publishing from Printify
        if (!shopifyProduct?.success || !shopifyProductId) continue;

        const getShopifyProductVariantIdResult =
          await this.shopifyService.getShopifyProductVariantIdByPrintifyProductId(
            shopifyProductId,
          );

        if (!getShopifyProductVariantIdResult.success) continue;

        const { id: shopifyProductVariantId } =
          getShopifyProductVariantIdResult.data;

        // TODO: Check if order already created and got conflict. Why update to fail?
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
              reason: CREATE_ORDER_FAIL_REASON.CREATE_SHOPIFY_ORDER_FAILED,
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

          if (!hasUpdatedOrder) {
            hasUpdatedOrder = true;
          }

          const sendInvoiceResult = await this.shopifyService.sendInvoice({
            orderId: shopifyOrderId,
            userEmail: user.email,
          });

          if (!sendInvoiceResult.success) {
            return generateInternalServerResult('Failed to send invoice');
          }
        }

        if (hasUpdatedOrder) {
          this.eventEmitter.emit(APP_EVENT.ORDER_UPDATED, {
            email: user.email,
          } as OrderUpdatedEvent);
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

      this.eventEmitter.emit(APP_EVENT.ORDER_UPDATED, {
        email: result.email,
      } as OrderUpdatedEvent);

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
    } catch (err) {
      this.auditService.emitLog(
        new ErrorLog({
          action: APP_ACTION.FETCH_AND_RECONCILE_ORDER,
          message: err.message,
          logId: stringUtils.generateRandomId(),
        }),
      );

      this.logger.error(
        `Reconcile failed for ${email || 'all users'}`,
        err.stack,
      );
    }
  }

  public async placeOrder(
    user: UserAuthProfile,
    dto: PlaceOrderDTO,
  ): Promise<OperationResult> {
    const order: OrderDocument = await this.create({
      email: user.email,
      shippingAddress: {
        firstName: dto.shippingAddress.firstName,
        lastName: dto.shippingAddress.lastName,
        address1: dto.shippingAddress.address,
        countryCode: dto.shippingAddress.countryCode,
        phone: dto.shippingAddress.phone,
        city: dto.shippingAddress.city,
        zip: dto.shippingAddress.zip,
      },
      status: ORDER_STATUS.SUBMITTED,
      metadata: {
        requestedQuantity: dto.quantity || 1,
      },
    });

    try {
      const createProductResult = await this.productService.createProduct(
        dto,
        user,
      );

      if (!createProductResult.success) {
        await this.updateById(order.id, {
          status: ORDER_STATUS.FAILED,
          metadata: {
            ...order.metadata,
            reason: 'Failed to create product',
          },
        });

        return createProductResult;
      }

      const { productId, printifyProductId } = createProductResult.data;

      const publishResult = await this.productService.publishProduct(
        productId,
        printifyProductId,
      );

      if (!publishResult.success) {
        await this.updateById(order.id, {
          status: ORDER_STATUS.FAILED,
          metadata: {
            ...order.metadata,
            printifyProductId,
            reason: CREATE_ORDER_FAIL_REASON.PUBLISH_PRODUCT_TO_SHOPIFY_FAILED,
          },
        });

        return generateInternalServerResult(
          'Failed to publish product to Shopify',
        );
      }

      await this.updateById(order.id, {
        status: ORDER_STATUS.SHOPIFY_PROCESSING,
        metadata: {
          ...order.metadata,
          printifyProductId,
        },
      });

      this.eventEmitter.emit(APP_EVENT.ORDER_CREATED, {
        email: user.email,
        orderId: order.id,
      } as OrderCreatedEvent);

      return { success: true, data: order };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      await this.updateById(order.id, {
        status: ORDER_STATUS.FAILED,
        metadata: { ...order.metadata, error: error.message },
      });

      return generateInternalServerResult('Unexpected error placing order');
    }
  }
}
