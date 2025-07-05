import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AppearanceController } from './appearance.controller';
import {
  Appearance,
  AppearanceCategory,
  AppearanceCategorySchema,
  AppearanceSchema,
} from './appearance.model';
import { AppearanceService } from './appearance.service';
import { AppearanceCategoryService } from './appearance_category.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: AppearanceSchema,
        name: Appearance.name,
      },
      {
        schema: AppearanceCategorySchema,
        name: AppearanceCategory.name,
      },
    ]),
  ],
  providers: [AppearanceCategoryService, AppearanceService],
  exports: [AppearanceCategoryService, AppearanceService],
  controllers: [AppearanceController],
})
export class AppearanceModule {}
