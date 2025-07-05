import { Model } from 'mongoose';
import {
  AuditService,
  ErrorLog,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import {
  APP_ACTION,
  DEFAULT_APPEARANCES,
  ERR_CODE,
  INJECTION_TOKEN,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import {
  generateBadRequestResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';

import { GetAllAppearancesByFilterDTO } from './appearance.dto';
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

      await this.appearanceCategoryService.onModuleInit();

      const categories: any[] = await this.appearanceCategoryService.getAll();
      const categoryMap = new Map(categories.map((c) => [c.name, c._id]));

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

  public async getAllAppearancesByFilter(
    dto: GetAllAppearancesByFilterDTO,
  ): Promise<OperationResult> {
    try {
      const result = await this.paginate(dto, dto.filter);

      if (!result.rows || result.rows.length === 0) {
        return generateNotFoundResult(
          'no appearance found with the specified filters',
          ERR_CODE.APPEARANCE_NOT_FOUND,
        );
      }

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog?.(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.GET_APPEARANCE,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }
}
