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
  DEFAULT_EXTRAS,
  ERR_CODE,
  INJECTION_TOKEN,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import {
  generateBadRequestResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';

import { GetAllExtrasByFilterDTO } from './extra.dto';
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

  public async getAllExtrasByFilter(
    dto: GetAllExtrasByFilterDTO,
  ): Promise<OperationResult> {
    try {
      const result = await this.paginate(dto, dto.filter);

      if (!result.rows || result.rows.length === 0) {
        return generateNotFoundResult(
          'no extra found with the specified filters',
          ERR_CODE.EXTRA_NOT_FOUND,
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
          action: APP_ACTION.GET_EXTRA,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }
}
