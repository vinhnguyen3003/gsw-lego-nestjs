import { groupBy } from 'lodash';
import { Model } from 'mongoose';
import { OperationResult } from 'mvc-common-toolkit';

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectModel } from '@nestjs/mongoose';

import { ItemCategoryService } from '@modules/item-category/item-category.service';
import { ItemTagService } from '@modules/item-tag/item-tag.service';

import { DEFAULT_ITEMS } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { escapeRegex } from '@shared/utils/regex';

import { Item, ItemDocument } from './item.model';

@Injectable()
export class ItemService extends BaseCRUDService implements OnModuleInit {
  protected logger = new Logger(ItemService.name);

  constructor(
    @InjectModel(Item.name)
    model: Model<ItemDocument>,

    protected itemCategoryService: ItemCategoryService,
    protected itemTagService: ItemTagService,
    protected eventEmitter: EventEmitter2,
  ) {
    super(model);
  }

  public getItemFilterByKeyword(keyword: string) {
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

  public findItemsByKeyword(keyword: string): Promise<ItemDocument[]> {
    return this.getAll({
      $or: this.getItemFilterByKeyword(keyword),
    });
  }

  public async onModuleInit() {
    await this.itemCategoryService.initDefaultItemCategories();
    await this.itemTagService.initDefaultItemTags();

    const itemCount = await this.count();

    if (itemCount === 0) {
      this.logger.warn('No items found. Initializing default items...');

      const [categories, tags] = await Promise.all([
        this.itemCategoryService.getAll(),
        this.itemTagService.getAll(),
      ]);

      const categoryMap = new Map(
        categories.map((category) => [category.name, category.id]),
      );
      const tagMap = new Map(tags.map((tag) => [tag.name, tag.id]));

      const itemsToInsert = DEFAULT_ITEMS.map((item) => {
        const categoryId = categoryMap.get(item.categoryName);

        if (!categoryId)
          throw new Error(`Category not found for: ${item.name}`);

        const tagIds = (item.tagName || []).map((tagName) => {
          const tagId = tagMap.get(tagName);

          if (!tagId) throw new Error(`Tag not found for: ${tagName}`);
          return tagId;
        });

        return {
          name: item.name,
          image: item.image,
          metadata: item.metadata ?? {},
          categoryId,
          tagIds,
        };
      });

      await this.bulkCreate(itemsToInsert);

      this.logger.log('Default items initialized.');
    }
  }

  public async getAllItemTagsGroupedByCategory(): Promise<OperationResult> {
    const categories = await this.itemCategoryService.getAll();
    const categoryIds = categories.map((c) => c.id);

    const tags = await this.itemTagService.getAll({
      categoryIds: { $in: categoryIds },
    });

    const categoryTagPairs = tags.flatMap((tag) =>
      tag.categoryIds.map((categoryId: string) => ({
        categoryId,
        tag: { id: tag.id, name: tag.name, metadata: tag.metadata },
      })),
    );

    const groupedTags = groupBy(categoryTagPairs, 'categoryId');

    const tagsGroupedByCategory = categories.map((category) => ({
      categoryId: category.id,
      categoryName: category.name,
      tags: (groupedTags[category.id] || []).map((p) => p.tag),
    }));

    return {
      success: true,
      data: tagsGroupedByCategory,
    };
  }
}
