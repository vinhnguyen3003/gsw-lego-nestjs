import { CacheService } from 'mvc-common-toolkit';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { OrderCreatedEvent, OrderUpdatedEvent } from '@shared/app-events';
import {
  reconcileOrdersFromShopifyCacheKey,
  viewTotalOrdersStatisticsCacheKey,
} from '@shared/cache-key';
import { APP_EVENT, INJECTION_TOKEN } from '@shared/constants';

@Injectable()
export class OrderEventHandlerService {
  constructor(
    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  @OnEvent(APP_EVENT.ORDER_CREATED)
  public async onOrderCreated(event: OrderCreatedEvent) {
    const { email } = event;

    this.cacheService.del(reconcileOrdersFromShopifyCacheKey(email));
    this.cacheService.deleteByPattern(viewTotalOrdersStatisticsCacheKey('*'));
  }

  @OnEvent(APP_EVENT.ORDER_UPDATED)
  public async onOrderUpdated(event: OrderUpdatedEvent) {
    const { email } = event;

    this.cacheService.del(reconcileOrdersFromShopifyCacheKey(email));
    this.cacheService.deleteByPattern(viewTotalOrdersStatisticsCacheKey('*'));
  }
}
