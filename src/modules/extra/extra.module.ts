import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ExtraController } from './extra.controller';
import {
  Extra,
  ExtraCategory,
  ExtraCategorySchema,
  ExtraSchema,
} from './extra.model';
import { ExtraService } from './extra.service';
import { ExtraCategoryService } from './extra_category.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: ExtraSchema,
        name: Extra.name,
      },
      {
        schema: ExtraCategorySchema,
        name: ExtraCategory.name,
      },
    ]),
  ],
  providers: [ExtraCategoryService, ExtraService],
  exports: [ExtraCategoryService, ExtraService],
  controllers: [ExtraController],
})
export class ExtraModule {}
