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
import { InjectModel } from '@nestjs/mongoose';

import { PrintifyService } from '@modules/printify/printify.service';
import { ProductService } from '@modules/product/product.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

import {
  APP_ACTION,
  CACHE_TTL_1_HOUR,
  CACHE_TTL_10_MINUTES,
  INJECTION_TOKEN,
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
  SHOPIFY_WEBHOOK_TOPIC,
} from '@shared/constants';
import {
  generateFilterHash,
  reconcileOrdersFromShopifyCacheKey,
  viewTotalOrdersStatisticsCacheKey,
} from '@shared/key';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { UserAuthProfile } from '@shared/types';
import {
  generateBadRequestResult,
  generateInternalServerResult,
} from '@shared/utils/operation-result';
import { escapeRegex } from '@shared/utils/regex';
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
  ) {
    super(model);
  }

  protected async waitForExternalShopifyProductId(
    printifyProductId: string,
    maxAttempts = 10,
    initialDelayMs = 500,
  ): Promise<string | null> {
    let delayMs = initialDelayMs;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const viewPrintifyProductResult =
        await this.printifyService.getProductById(printifyProductId);

      if (viewPrintifyProductResult.success) {
        const externalId = viewPrintifyProductResult.data?.external?.id;
        if (externalId) {
          return externalId;
        }
      }

      await new Promise((resolve) => setTimeout(resolve, delayMs));
      delayMs = Math.min(delayMs * 2, 10000);
    }

    return null;
  }

  public async placeOrder(
    user: UserAuthProfile,
    dto: PlaceOrderDTO,
  ): Promise<OperationResult> {
    const createProductResult = await this.productService.createProduct(
      dto,
      user,
    );

    if (!createProductResult.success) {
      return generateInternalServerResult('Failed to create product');
    }

    const { productId, printifyProductId } = createProductResult.data;

    const publishProductResult =
      await this.productService.publishProductToShopify(
        productId,
        printifyProductId,
      );

    if (!publishProductResult.success) {
      return generateInternalServerResult('Failed to publish product');
    }

    const shopifyProductId =
      await this.waitForExternalShopifyProductId(printifyProductId);

    if (!shopifyProductId) {
      return generateInternalServerResult('Shopify product not ready');
    }

    const getShopifyProductVariantIdResult =
      await this.shopifyService.getShopifyProductVariantIdByPrintifyProductId(
        shopifyProductId,
      );

    if (!getShopifyProductVariantIdResult.success) {
      return generateInternalServerResult(
        'Failed to get shopify product variant id',
      );
    }

    const { id: shopifyProductVariantId } =
      getShopifyProductVariantIdResult.data;

    const createOrderResult = await this.shopifyService.createOrder({
      variantId: shopifyProductVariantId,
      quantity: dto.quantity || 1,
      userEmail: user.email,
      phoneNumber: user.phone || dto.shippingAddress.phone,
      shippingAddress: {
        firstName: dto.shippingAddress.firstName,
        lastName: dto.shippingAddress.lastName,
        address1: dto.shippingAddress.address,
        countryCode: dto.shippingAddress.countryCode,
        phone: dto.shippingAddress.phone,
        city: dto.shippingAddress.city,
      },
    });

    if (!createOrderResult.success) {
      return generateInternalServerResult('Failed to create order');
    }

    const createOrderResultData = createOrderResult.data;
    const orderId = createOrderResultData.id;

    await this.create({
      externalId: orderId,
      name: createOrderResultData.name,
      financialStatus:
        createOrderResultData.displayFinancialStatus.toLowerCase(),
      fulfillmentStatus:
        createOrderResultData.displayFulfillmentStatus.toLowerCase(),
      totalPrice: {
        amount: createOrderResultData.totalPriceSet.shopMoney.amount,
        currencyCode:
          createOrderResultData.totalPriceSet.shopMoney.currencyCode,
      },
      shippingAddress: createOrderResultData.shippingAddress,
      items: [createOrderResultData.lineItems.nodes[0]],
      email: createOrderResultData.email,
    });

    const sendInvoiceResult = await this.shopifyService.sendInvoice({
      orderId,
      userEmail: user.email,
    });

    if (!sendInvoiceResult.success) {
      return generateInternalServerResult('Failed to send invoice');
    }

    return {
      success: true,
      data: createOrderResult.data,
    };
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

      const existing = await this.getOne({ externalId });

      if (existing && isWebhookOutdated(existing, webhookTime)) {
        return { success: false, message: 'Outdated webhook' };
      }

      if (shouldSoftDelete(payload)) {
        if (existing) {
          const deleted = await this.deleteById(existing.id);
          return { success: true, data: deleted };
        }
        return { success: false, message: 'Order not found for deletion' };
      }

      const orderData = buildOrderData(payload, webhookTime);

      if (existing) {
        const updateData = Object.assign({}, existing.toObject(), orderData);
        const updated = await this.updateById(existing.id, updateData);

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
      const existing = await this.getOne({ externalId });

      if (!existing) {
        return { success: false, message: 'Order not found' };
      }

      await this.deleteById(existing.id);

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
        },
      },
      {
        $project: {
          _id: 0,
          totalOrders: 1,
          totalFulfilledOrders: 1,
          totalDeliveredOrders: 1,
        },
      },
    ]);

    const aggregateData = aggregateResult[0] || {
      totalOrders: 0,
      totalFulfilledOrders: 0,
      totalDeliveredOrders: 0,
    };

    this.cacheService.set(cacheKey, JSON.stringify(aggregateData), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_HOUR,
    });

    return aggregateData;
  }
}
