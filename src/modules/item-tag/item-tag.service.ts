import { Model } from 'mongoose';

import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { ITEM_TAGS } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import { ItemCategoryService } from './../item-category/item-category.service';
import { ItemTag, ItemTagDocument } from './item-tag.model';

@Injectable()
export class ItemTagService extends BaseCRUDService {
  protected logger = new Logger(ItemTagService.name);

  constructor(
    @InjectModel(ItemTag.name)
    model: Model<ItemTagDocument>,

    protected itemCategoryService: ItemCategoryService,
  ) {
    super(model);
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
}
