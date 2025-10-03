import * as dayjs from 'dayjs';
import {
  AuditService,
  CacheService,
  ErrorLog,
  SET_CACHE_POLICY,
  stringUtils,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { ShopifyService } from '@modules/shopify/shopify.service';

import { ordersLastUpdatedAtCacheKey } from '@shared/cache-key';
import {
  APP_ACTION,
  CACHE_TTL_1_HOUR,
  INJECTION_TOKEN,
  ORDER_STATUS,
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
} from '@shared/constants';

import { OrderDocument } from './order.model';
import { OrderService } from './order.service';

@Injectable()
export class OrderCronService {
  protected logger = new Logger(OrderCronService.name);

  constructor(
    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,

    protected orderService: OrderService,
    protected shopifyService: ShopifyService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  public async finalizeShopifyProcessingOrders(): Promise<void> {
    const pendingOrders = await this.orderService.getAll({
      status: ORDER_STATUS.SHOPIFY_PROCESSING,
    });

    if (!pendingOrders.length) return;

    await Promise.allSettled(
      pendingOrders.map((order: OrderDocument) =>
        this.orderService.syncPrintifyPublishedOrdersToShopify(order),
      ),
    );
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  public async fetchAndReconcileOrdersFromShopify(email?: string) {
    try {
      const cacheKey = ordersLastUpdatedAtCacheKey();
      const rawLastUpdates = await Promise.all([
        this.cacheService.get(cacheKey),
        this.orderService.getMaxUpdatedAt(),
      ]);

      const lastUpdatedAt =
        rawLastUpdates.filter(Boolean).map((i) => dayjs(i).toISOString())[0] ||
        dayjs().toISOString();

      this.logger.log(`Fetching orders updated since ${lastUpdatedAt}`);

      let hasNextPage = true;
      let cursor: string | null = null;

      const allOrders: any[] = [];

      const now = new Date();

      while (hasNextPage) {
        const { orders, pageInfo } = await this.shopifyService.getListOfOrders(
          email,
          {
            updatedSince: lastUpdatedAt,
            cursor,
          },
        );

        if (orders.length) {
          allOrders.push(...orders);
        }

        hasNextPage = pageInfo?.hasNextPage ?? false;
        cursor = pageInfo?.endCursor;
      }

      if (!allOrders.length) {
        this.logger.log(`No new orders since ${lastUpdatedAt}`);
        return;
      }

      const bulkOps = allOrders.map((o: any) => ({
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
              updatedAt: o.updatedAt,
            },
          },
          upsert: true,
        },
      }));

      await this.orderService.bulkUpsert(bulkOps);
      this.logger.log(
        `Reconciled ${bulkOps.length} orders for ${email || 'all users'}`,
      );

      this.cacheService.set(cacheKey, now.toISOString(), {
        policy: SET_CACHE_POLICY.WITH_TTL,
        value: CACHE_TTL_1_HOUR,
      });

      this.logger.log(
        `Reconciled ${bulkOps.length} orders for ${
          email || 'all users'
        } | lastUpdatedAt=${now.toISOString()}`,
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
}
