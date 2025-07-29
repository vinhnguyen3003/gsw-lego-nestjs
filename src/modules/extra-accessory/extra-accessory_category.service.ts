import { Model } from 'mongoose';

import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { EXTRA_ACCESSORY_CATEGORIES } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import {
  ExtraAccessoryCategory,
  ExtraAccessoryCategoryDocument,
} from './extra-accessory.model';

@Injectable()
export class ExtraAccessoryCategoryService extends BaseCRUDService {
  protected logger = new Logger(ExtraAccessoryCategoryService.name);

  constructor(
    @InjectModel(ExtraAccessoryCategory.name)
    model: Model<ExtraAccessoryCategoryDocument>,
  ) {
    super(model);
  }

  public async initDefaultCategoriesIfNotExist() {
    const count = await this.count();
    if (count > 0) return;

    this.logger.warn(
      'No extra accessory categories found. Initializing default categories...',
    );

    const categoriesToInsert = Object.values(EXTRA_ACCESSORY_CATEGORIES).map(
      (name) => ({
        name,
      }),
    );

    await this.bulkCreate(categoriesToInsert);
    this.logger.log('Default extra accessory categories initialized.');
  }
}
