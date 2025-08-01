import { Model } from 'mongoose';
import { AuditService } from 'mvc-common-toolkit';

import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { DEFAULT_APPEARANCES, INJECTION_TOKEN } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import { Appearance, AppearanceDocument } from './appearance.model';
import { AppearanceCategoryService } from './appearance_category.service';

@Injectable()
export class AppearanceService extends BaseCRUDService implements OnModuleInit {
  protected logger = new Logger(AppearanceService.name);

  constructor(
    @InjectModel(Appearance.name)
    model: Model<AppearanceDocument>,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    protected appearanceCategoryService: AppearanceCategoryService,
  ) {
    super(model);
  }

  public async onModuleInit() {
    const count = await this.count();
    if (count === 0) {
      this.logger.warn(
        'No appearances found. Initializing default appearances...',
      );

      await this.appearanceCategoryService.initDefaultCategoriesIfNotExist();

      const categories: any[] = await this.appearanceCategoryService.getAll();
      const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

      const appearanceDocs = DEFAULT_APPEARANCES.map((a) => ({
        name: a.name,
        type: a.type,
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

      this.logger.log('Default appearances initialized.');
    }
  }
}
