import { Model } from 'mongoose';

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { DEFAULT_EXTRA_CATEGORIES } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import { ExtraCategory, ExtraCategoryDocument } from './extra.model';

@Injectable()
export class ExtraCategoryService
  extends BaseCRUDService
  implements OnModuleInit
{
  protected logger = new Logger(ExtraCategoryService.name);

  constructor(
    @InjectModel(ExtraCategory.name)
    model: Model<ExtraCategoryDocument>,
  ) {
    super(model);
  }

  public async onModuleInit() {
    const count = await this.count();
    if (count === 0) {
      this.logger.warn(
        'No extra categories found. Initializing default categories...',
      );

      const categoriesToInsert = Object.values(DEFAULT_EXTRA_CATEGORIES).map(
        (name) => ({
          name,
        }),
      );

      await this.bulkCreate(categoriesToInsert);

      this.logger.log('Default extra categories initialized.');
    }
  }
}
