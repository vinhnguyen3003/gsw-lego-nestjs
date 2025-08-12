import { Model } from 'mongoose';
import { AuditService } from 'mvc-common-toolkit';

import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import {
  DEFAULT_ITEMS,
  INJECTION_TOKEN,
  ITEM_CATEGORIES,
  ITEM_TAGS,
  ITEM_TYPES,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import { Item, ItemDocument } from './item.model';

@Injectable()
export class ItemService extends BaseCRUDService implements OnModuleInit {
  protected logger = new Logger(ItemService.name);

  constructor(
    @InjectModel(Item.name)
    model: Model<ItemDocument>,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
  ) {
    super(model);
  }

  public async onModuleInit() {
    const [categoryCount, tagCount, itemCount] = await Promise.all([
      this.count({
        type: ITEM_TYPES.CATEGORY,
      }),
      this.count({
        type: ITEM_TYPES.TAG,
      }),
      this.count({
        type: ITEM_TYPES.ITEM,
      }),
    ]);

    const seeds = [
      {
        count: categoryCount,
        data: ITEM_CATEGORIES,
        type: ITEM_TYPES.CATEGORY,
      },
      { count: tagCount, data: ITEM_TAGS, type: ITEM_TYPES.TAG },
    ];

    for (const { count, data: data, type } of seeds) {
      if (count === 0) {
        this.logger.warn('Initializing default categories and tags...');

        const items = Object.values(data).map((item) => ({
          name: item.name,
          type,
          metadata: item.metadata,
        }));

        await this.bulkCreate(items);

        this.logger.log('Default categories and tags initialized.');
      }
    }

    if (itemCount === 0) {
      const categories: any[] = await this.getAll({
        type: ITEM_TYPES.CATEGORY,
      });

      const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

      const itemDocs = DEFAULT_ITEMS.map((a) => ({
        image: a.image,
        type: a.type,
        name: a.name,
        tag: a.tag ?? [],
        metadata: a.metadata ?? {},
        categoryId: categoryMap.get(a.categoryName),
      }));

      const missingCategory = itemDocs.find((doc) => !doc.categoryId);

      if (missingCategory) {
        throw new Error(`Category ID not found for: ${missingCategory.name}`);
      }

      await this.bulkCreate(itemDocs);
      this.logger.log('Default items initialized.');
    }
  }
}
