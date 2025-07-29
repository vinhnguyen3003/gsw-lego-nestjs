import { Model } from 'mongoose';
import { AuditService } from 'mvc-common-toolkit';

import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { DEFAULT_EXTRA_ACCESSORIES, INJECTION_TOKEN } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import {
  ExtraAccessory,
  ExtraAccessoryDocument,
} from './extra-accessory.model';
import { ExtraAccessoryCategoryService } from './extra-accessory_category.service';

@Injectable()
export class ExtraAccessoryService
  extends BaseCRUDService
  implements OnModuleInit
{
  protected logger = new Logger(ExtraAccessoryService.name);

  constructor(
    @InjectModel(ExtraAccessory.name)
    model: Model<ExtraAccessoryDocument>,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
    protected extraCategoryService: ExtraAccessoryCategoryService,
  ) {
    super(model);
  }

  public async onModuleInit() {
    const count = await this.count();
    if (count === 0) {
      this.logger.warn(
        'No extra accessories found. Initializing default extra accessories...',
      );

      await this.extraCategoryService.initDefaultCategoriesIfNotExist();

      const categories: any[] = await this.extraCategoryService.getAll();

      const categoryMap = new Map(categories.map((c) => [c.name, c._id]));

      const appearanceDocs = DEFAULT_EXTRA_ACCESSORIES.map((a) => ({
        name: a.name,
        image: a.image,
        tag: a.tag ?? [],
        metadata: a.metadata ?? {},
        categoryId: categoryMap.get(a.categoryName),
      }));

      const missingCategory = appearanceDocs.find((doc) => !doc.categoryId);
      if (missingCategory) {
        throw new Error(`Category ID not found for: ${missingCategory.name}`);
      }

      await this.bulkCreate(appearanceDocs);

      this.logger.log('Default extra accessories initialized.');
    }
  }
}
