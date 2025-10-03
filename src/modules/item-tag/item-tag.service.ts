import { groupBy } from 'lodash';
import { Model } from 'mongoose';
import {
  CacheService,
  OperationResult,
  SET_CACHE_POLICY,
} from 'mvc-common-toolkit';
import { tryParseStringIntoCorrectData } from 'mvc-common-toolkit/dist/src/pkg/object-helper';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectModel } from '@nestjs/mongoose';

import { GetAllItemTagsByFilterDTO } from '@modules/item/item.dto';

import { getAllItemTagsByFilterCacheKey } from '@shared/cache-key';
import {
  APP_EVENT,
  CACHE_TTL_1_DAY,
  INJECTION_TOKEN,
  ITEM_TAGS,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { escapeRegex } from '@shared/utils/email';

import { ItemCategoryService } from './../item-category/item-category.service';
import { ItemTag, ItemTagDocument } from './item-tag.model';

@Injectable()
export class ItemTagService extends BaseCRUDService {
  protected logger = new Logger(ItemTagService.name);

  constructor(
    @InjectModel(ItemTag.name)
    model: Model<ItemTagDocument>,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,

    protected itemCategoryService: ItemCategoryService,
    protected eventEmitter: EventEmitter2,
  ) {
    super(model);
  }

  public async create(createDTO: any) {
    const created = await super.create(createDTO);

    this.eventEmitter.emit(APP_EVENT.ITEM_MODIFIED);

    return created;
  }

  public async updateById(id: string, updateDTO: any) {
    const updated = await super.updateById(id, updateDTO);

    this.eventEmitter.emit(APP_EVENT.ITEM_MODIFIED);

    return updated;
  }

  public async updateOne(filter: any, updateDTO: any) {
    const updated = await super.updateOne(filter, updateDTO);

    this.eventEmitter.emit(APP_EVENT.ITEM_MODIFIED);

    return updated;
  }

  public async deleteById(id: string) {
    const deleted = await super.deleteById(id);

    this.eventEmitter.emit(APP_EVENT.ITEM_MODIFIED);

    return deleted;
  }

  public getItemTagFilterByKeyword(keyword: string) {
    const escaped = escapeRegex(keyword);

    return [
      {
        name: {
          $regex: `.*${escaped}.*`,
          $options: 'i',
        },
      },
      {
        'metadata.i18n.en': {
          $regex: `.*${escaped}.*`,
          $options: 'i',
        },
      },
      {
        'metadata.i18n.vi': {
          $regex: `.*${escaped}.*`,
          $options: 'i',
        },
      },
    ];
  }

  public async initDefaultItemTags() {
    const totalExistingItemTags = await this.count();

    if (totalExistingItemTags === 0) {
      this.logger.warn('No tags found. Initializing default tags...');

      const categories = await this.itemCategoryService.getAll();
      const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

      const tagsToInsert = Object.values(ITEM_TAGS).map((tag) => {
        const categoryIds = (tag.categoryName || []).map((name) => {
          const categoryId = categoryMap.get(name);

          if (!categoryId) throw new Error(`Category not found for: ${name}`);
          return categoryId;
        });

        return {
          name: tag.name,
          categoryIds,
          metadata: tag.metadata ?? {},
        };
      });

      await this.bulkCreate(tagsToInsert);

      this.logger.log('Default tags initialized.');
    }
  }

  public async getAllItemTagsByFilter(
    dto: GetAllItemTagsByFilterDTO,
  ): Promise<OperationResult> {
    const cacheKey = getAllItemTagsByFilterCacheKey(dto.tagIds, dto.groupBy);
    const cachedData = await this.cacheService.get(cacheKey);

    if (cachedData) {
      return tryParseStringIntoCorrectData(cachedData);
    }

    if (dto.groupBy && dto.groupBy === 'category') {
      const categories = await this.itemCategoryService.getAll();
      const categoryIds = categories.map((c) => c.id);

      const tags = await this.getAll({
        categoryIds: { $in: categoryIds },
        ...(dto.tagIds?.length ? { _id: { $in: dto.tagIds } } : {}),
      });
      const tagsGroupedByCategory = this.groupTagsByCategory(tags, categories);

      this.cacheService.set(cacheKey, JSON.stringify(tagsGroupedByCategory), {
        policy: SET_CACHE_POLICY.WITH_TTL,
        value: CACHE_TTL_1_DAY,
      });

      return {
        success: true,
        data: tagsGroupedByCategory,
      };
    }

    const tags = await this.getAll(
      {
        ...(dto.tagIds?.length ? { _id: { $in: dto.tagIds } } : {}),
      },
      {
        select: {
          _id: 1,
          name: 1,
          metadata: 1,
          categoryIds: 1,
        },
      },
    );

    await this.cacheService.set(cacheKey, JSON.stringify(tags), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_DAY,
    });

    return {
      success: true,
      data: tags,
    };
  }

  protected groupTagsByCategory(tags: any[], categories: any[]) {
    const categoryTagPairs = tags.flatMap((tag) =>
      tag.categoryIds.map((categoryId: string) => ({
        categoryId,
        tag: { id: tag.id, name: tag.name, metadata: tag.metadata },
      })),
    );

    const groupedTags = groupBy(categoryTagPairs, 'categoryId');

    return categories.map((category) => ({
      categoryId: category.id,
      categoryName: category.name,
      tags: (groupedTags[category.id] || []).map((p) => p.tag),
    }));
  }
}
