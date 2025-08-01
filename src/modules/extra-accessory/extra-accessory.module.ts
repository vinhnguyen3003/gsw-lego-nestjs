import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ExtraAccessoryController } from './extra-accessory.controller';
import {
  ExtraAccessory,
  ExtraAccessoryCategory,
  ExtraAccessoryCategorySchema,
  ExtraAccessorySchema,
} from './extra-accessory.model';
import { ExtraAccessoryService } from './extra-accessory.service';
import { ExtraAccessoryCategoryService } from './extra-accessory_category.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: ExtraAccessorySchema,
        name: ExtraAccessory.name,
      },
      {
        schema: ExtraAccessoryCategorySchema,
        name: ExtraAccessoryCategory.name,
      },
    ]),
  ],
  providers: [ExtraAccessoryCategoryService, ExtraAccessoryService],
  exports: [ExtraAccessoryCategoryService, ExtraAccessoryService],
  controllers: [ExtraAccessoryController],
})
export class ExtraAccessoryModule {}
