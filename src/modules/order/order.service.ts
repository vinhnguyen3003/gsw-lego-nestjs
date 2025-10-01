import * as _ from 'lodash';
import { Model } from 'mongoose';
import {
  AuditService,
  CacheService,
  ErrorLog,
  OperationResult,
  SET_CACHE_POLICY,
  stringUtils,
} from 'mvc-common-toolkit';
import { tryParseStringIntoCorrectData } from 'mvc-common-toolkit/dist/src/pkg/object-helper';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectModel } from '@nestjs/mongoose';

import { PrintifyService } from '@modules/printify/printify.service';
import { ProductService } from '@modules/product/product.service';
import { ShopifyService } from '@modules/shopify/shopify.service';
import { UserService } from '@modules/user/user.service';

import { OrderCreatedEvent, OrderUpdatedEvent } from '@shared/app-events';
import {
  generateFilterHash,
  processingLockOrderCacheKey,
  reconcileOrdersFromShopifyCacheKey,
  viewTotalOrdersStatisticsCacheKey,
} from '@shared/cache-key';
import {
  APP_ACTION,
  APP_EVENT,
  CACHE_TTL_1_HOUR,
  CACHE_TTL_1_MINUTE,
  CREATE_ORDER_FAIL_REASON,
  INJECTION_TOKEN,
  ORDER_STATUS,
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
  SHOPIFY_WEBHOOK_TOPIC,
} from '@shared/constants';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { UserAuthProfile } from '@shared/types';
import { escapeRegex } from '@shared/utils/email';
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
    protected userService: UserService,

    protected eventEmitter: EventEmitter2,
  ) {
    super(model);
  }

  public getOrderFilterByKeyword(keyword: string) {
    const escaped = escapeRegex(keyword);

    return [
      {
        name: {
          $regex: `.*${escaped}.*`,
          $options: 'i',
        },
      },
    ];
  }

  public async reconcilePendingOrders(): Promise<void> {
    try {
      const pendingOrders = await this.getAll(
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
          new Set(pendingOrders.map((order: Order) => order.email)),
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

        await Promise.all(
          userEmails.map((email: string) => {
            const user = usersByEmail[email] as UserAuthProfile;
            if (!user) return;

            return this.finalizePendingOrders(user);
          }),
        );
      }
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          action: APP_ACTION.RECONCILE_PENDING_ORDERS,
          message: error.message,
          logId: stringUtils.generateRandomId(),
        }),
      );
    }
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
      const orderLockKey = processingLockOrderCacheKey(order.id);
      const lockAcquired = await this.cacheService.set(
        orderLockKey,
        Date.now().toString(),
        {
          policy: SET_CACHE_POLICY.IF_NOT_EXISTS,
          value: CACHE_TTL_1_MINUTE,
        },
      );

      if (!lockAcquired) {
        this.logger.debug(
          `Order ${order.id} is being processed by another request, skipping`,
        );
        continue;
      }

      try {
        const freshOrder = await this.getById(order.id);

        if (freshOrder.status !== ORDER_STATUS.SHOPIFY_PROCESSING) {
          this.logger.debug(
            `Order ${order.id} status changed to ${freshOrder.status}, skipping`,
          );
          continue;
        }

        if (freshOrder.externalId) {
          this.logger.warn(
            `Order ${freshOrder.id} already has Shopify order ${freshOrder.externalId}, skipping`,
          );
          continue;
        }

        const { printifyProductId, requestedQuantity } =
          freshOrder.metadata || {};

        if (!printifyProductId) {
          await this.updateById(freshOrder.id, {
            status: ORDER_STATUS.FAILED,
            metadata: {
              ...freshOrder.metadata,
              reason: 'Missing printifyProductId',
            },
          });
          continue;
        }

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
          phoneNumber: user.phone || freshOrder.shippingAddress.phone,
          shippingAddress: {
            firstName: freshOrder.shippingAddress.firstName,
            lastName: freshOrder.shippingAddress.lastName,
            address1: freshOrder.shippingAddress.address1,
            countryCode: freshOrder.shippingAddress.countryCode,
            phone: freshOrder.shippingAddress.phone,
            city: freshOrder.shippingAddress.city,
            zip: freshOrder.shippingAddress.zip,
          },
        });

        if (!createShopifyOrderResult.success) {
          await this.updateById(freshOrder.id, {
            status: ORDER_STATUS.FAILED,
            metadata: {
              ...freshOrder.metadata,
              reason: CREATE_ORDER_FAIL_REASON.CREATE_SHOPIFY_ORDER_FAILED,
              error: 'Failed to create order on Shopify',
            },
          });
          continue;
        }

        const createdShopifyOrderResultData = createShopifyOrderResult.data;
        const shopifyOrderId = createdShopifyOrderResultData.id;

        if (shopifyOrderId) {
          await this.updateById(freshOrder.id, {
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

          hasUpdatedOrder = true;

          const sendInvoiceResult = await this.shopifyService.sendInvoice({
            orderId: shopifyOrderId,
            userEmail: user.email,
          });

          if (!sendInvoiceResult.success) {
            this.logger.warn(
              `Failed to send invoice for order ${freshOrder.id}`,
            );
          }
        }
      } catch (error) {
        this.logger.error(`Finalize order ${order.id} failed`, error.stack);

        await this.updateById(order.id, {
          status: ORDER_STATUS.FAILED,
          metadata: { ...order.metadata, error: error.message },
        });
      } finally {
        await this.cacheService.del(orderLockKey);
      }
    }

    if (hasUpdatedOrder) {
      this.eventEmitter.emit(APP_EVENT.ORDER_UPDATED, {
        email: user.email,
      } as OrderUpdatedEvent);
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
        this.logger.error(`Unhandled webhook topic: ${topic}`);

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
        const updateData = {
          email: orderData.email ?? existingOrder.email,
          financialStatus:
            orderData.financialStatus ?? existingOrder.financialStatus,
          fulfillmentStatus:
            orderData.fulfillmentStatus ?? existingOrder.fulfillmentStatus,
          shippingAddress:
            orderData.shippingAddress ?? existingOrder.shippingAddress,
          totalPrice: orderData.totalPrice ?? existingOrder.totalPrice,
          webhookUpdatedAt: webhookTime,
          lastWebhookType:
            orderData.lastWebhookType ?? existingOrder.lastWebhookType,
          shopifyCreatedAt:
            orderData.shopifyCreatedAt ?? existingOrder.shopifyCreatedAt,
          shopifyUpdatedAt:
            orderData.shopifyUpdatedAt ?? existingOrder.shopifyUpdatedAt,
          cancelledAt: orderData.cancelledAt ?? existingOrder.cancelledAt,
          items: existingOrder.items,
        };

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

  public async getMaxUpdatedAt(): Promise<string | null> {
    const result = await this.model.aggregate([
      { $group: { _id: null, maxDate: { $max: '$updatedAt' } } },
    ]);

    return result.length ? result[0].maxDate.toISOString() : null;
  }

  public async getTotalOrdersByUserEmail(userEmails: string[]) {
    const queryResult = await this.model.aggregate([
      {
        $match: { email: { $in: userEmails } },
      },
      {
        $group: {
          _id: '$email',
          total: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          userEmail: '$_id',
          total: 1,
        },
      },
    ]);

    return _.keyBy(queryResult, 'userEmail');
  }

  public async viewTotalOrdersStatistics(dto: PaginatedDateTimeDTO) {
    const filterHash = generateFilterHash(dto.filter);
    const cacheKey = viewTotalOrdersStatisticsCacheKey(filterHash);
    const cachedData = await this.cacheService.get(cacheKey);

    if (cachedData) {
      return tryParseStringIntoCorrectData(cachedData);
    }

    const aggregateResult = await this.model.aggregate([
      { $match: dto.filter },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalFulfilledOrders: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    '$fulfillmentStatus',
                    SHOPIFY_FULFILLMENT_STATUS.FULFILLED,
                  ],
                },
                1,
                0,
              ],
            },
          },
          totalDeliveredOrders: {
            $sum: {
              $cond: [
                { $eq: ['$deliveryStatus', SHOPIFY_DELIVERY_STATUS.DELIVERED] },
                1,
                0,
              ],
            },
          },
          totalPaidNotDeliveredOrders: {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $in: [
                        '$financialStatus',
                        [SHOPIFY_FINANCIAL_STATUS.PAID],
                      ],
                    },
                    {
                      $not: [
                        {
                          $in: [
                            '$deliveryStatus',
                            [SHOPIFY_DELIVERY_STATUS.DELIVERED],
                          ],
                        },
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
          totalCompletedOrders: {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $in: [
                        '$deliveryStatus',
                        [SHOPIFY_DELIVERY_STATUS.DELIVERED],
                      ],
                    },
                    {
                      $in: [
                        '$financialStatus',
                        [SHOPIFY_FINANCIAL_STATUS.PAID],
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalOrders: 1,
          totalFulfilledOrders: 1,
          totalDeliveredOrders: 1,
          totalPaidNotDeliveredOrders: 1,
          totalCompletedOrders: 1,
        },
      },
    ]);

    const aggregateData = aggregateResult[0] || {
      totalOrders: 0,
      totalFulfilledOrders: 0,
      totalDeliveredOrders: 0,
      totalPaidNotDeliveredOrders: 0,
      totalCompletedOrders: 0,
    };

    this.cacheService.set(cacheKey, JSON.stringify(aggregateData), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_HOUR,
    });

    return aggregateData;
  }
}
