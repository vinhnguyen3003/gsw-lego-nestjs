import { Model } from 'mongoose';
import { AuditService } from 'mvc-common-toolkit';

import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import {
  DEFAULT_APPEARANCE_CATEGORIES,
  INJECTION_TOKEN,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import {
  AppearanceCategory,
  AppearanceCategoryDocument,
} from './appearance.model';

@Injectable()
export class AppearanceCategoryService
  extends BaseCRUDService
  implements OnModuleInit
{
  protected logger = new Logger(AppearanceCategoryService.name);

  constructor(
    @InjectModel(AppearanceCategory.name)
    model: Model<AppearanceCategoryDocument>,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
  ) {
    super(model);
  }

  public async onModuleInit() {
    const count = await this.count();
    if (count === 0) {
      this.logger.warn(
        'No appearance categories found. Initializing default categories...',
      );

      const categoriesToInsert = Object.values(
        DEFAULT_APPEARANCE_CATEGORIES,
      ).map((name) => ({
        name,
      }));

      await this.bulkCreate(categoriesToInsert);

      this.logger.log('Default appearance categories initialized.');
    }
  }
}
