import { CacheService } from 'mvc-common-toolkit';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  cacheAllItemsTagsPattern,
  cacheAllTagPattern,
} from '@shared/cache-key';
import { APP_EVENT, INJECTION_TOKEN } from '@shared/constants';

@Injectable()
export class ItemEventHandlerService {
  constructor(
    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  @OnEvent(APP_EVENT.ITEM_MODIFIED)
  public onItemUpdatedInvalidateCache() {
    this.cacheService.deleteByPattern(cacheAllTagPattern);
    this.cacheService.deleteByPattern(cacheAllItemsTagsPattern);
  }
}
