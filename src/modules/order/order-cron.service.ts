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
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
} from '@shared/constants';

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

  @Cron(CronExpression.EVERY_5_MINUTES)
  public async fetchAndReconcileOrdersFromShopify(email?: string) {
    try {
      const cacheKey = ordersLastUpdatedAtCacheKey();
      let lastUpdatedAt =
        (await this.cacheService.get(cacheKey)) ||
        (await this.orderService.getMaxUpdatedAt());

      if (!lastUpdatedAt) {
        const today = new Date();

        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(today.getDate() - 30);

        lastUpdatedAt = thirtyDaysAgo.toISOString();
      }

      this.logger.log(`Fetching orders updated since ${lastUpdatedAt}`);

      let hasNextPage = true;
      let cursor: string | null = null;

      const allOrders: any[] = [];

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

        hasNextPage = pageInfo?.hasNextPage || false;
        cursor = pageInfo?.endCursor || null;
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

      const latestUpdatedAt = allOrders.reduce((latestTime, order) => {
        const orderTime = new Date(order.updatedAt).getTime();
        return orderTime > latestTime ? orderTime : latestTime;
      }, new Date(lastUpdatedAt).getTime());

      this.cacheService.set(cacheKey, new Date(latestUpdatedAt).toISOString(), {
        policy: SET_CACHE_POLICY.WITH_TTL,
        value: CACHE_TTL_1_HOUR,
      });

      this.logger.log(
        `Reconciled ${bulkOps.length} orders for ${
          email || 'all users'
        } | lastUpdatedAt=${new Date(latestUpdatedAt).toISOString()}`,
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
