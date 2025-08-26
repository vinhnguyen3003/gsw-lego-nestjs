import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ItemCategory, ItemCategorySchema } from './item-category.model';
import { ItemCategoryService } from './item-category.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: ItemCategorySchema,
        name: ItemCategory.name,
      },
    ]),
  ],
  providers: [ItemCategoryService],
  exports: [ItemCategoryService],
})
export class ItemCategoryModule {}
