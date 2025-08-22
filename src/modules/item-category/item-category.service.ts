import { Model } from 'mongoose';

import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { ITEM_CATEGORIES } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import { ItemCategory, ItemCategoryDocument } from './item-category.model';

@Injectable()
export class ItemCategoryService extends BaseCRUDService {
  protected logger = new Logger(ItemCategoryService.name);

  constructor(
    @InjectModel(ItemCategory.name)
    model: Model<ItemCategoryDocument>,
  ) {
    super(model);
  }

  public async initDefaultItemCategories() {
    const totalExistingItemCategories = await this.count();

    if (totalExistingItemCategories === 0) {
      this.logger.warn(
        'No item categories found. Initializing default categories...',
      );

      const categoriesToInsert = Object.values(ITEM_CATEGORIES).map(
        (category) => ({
          name: category.name,
          metadata: category.metadata,
        }),
      );

      await this.bulkCreate(categoriesToInsert);

      this.logger.log('Default item categories initialized.');
    }
  }
}
