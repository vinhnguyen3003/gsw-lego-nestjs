import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ItemCategoryModule } from '@modules/item-category/item-category.module';

import { ItemTag, ItemTagSchema } from './item-tag.model';
import { ItemTagService } from './item-tag.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: ItemTagSchema,
        name: ItemTag.name,
      },
    ]),
    ItemCategoryModule,
  ],
  providers: [ItemTagService],
  exports: [ItemTagService],
})
export class ItemTagModule {}
