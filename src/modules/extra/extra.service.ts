import { Model } from 'mongoose';
import { AuditService } from 'mvc-common-toolkit';

import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { DEFAULT_EXTRAS, INJECTION_TOKEN } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import { Extra, ExtraDocument } from './extra.model';
import { ExtraCategoryService } from './extra_category.service';

@Injectable()
export class ExtraService extends BaseCRUDService implements OnModuleInit {
  protected logger = new Logger(ExtraService.name);

  constructor(
    @InjectModel(Extra.name)
    model: Model<ExtraDocument>,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
    protected extraCategoryService: ExtraCategoryService,
  ) {
    super(model);
  }

  public async onModuleInit() {
    const count = await this.count();
    if (count === 0) {
      this.logger.warn('No extras found. Initializing default extras...');

      await this.extraCategoryService.onModuleInit();

      const categories: any[] = await this.extraCategoryService.getAll();

      const categoryMap = new Map(categories.map((c) => [c.name, c._id]));

      const appearanceDocs = DEFAULT_EXTRAS.map((a) => ({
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

      this.logger.log('Default extras initialized.');
    }
  }
}
