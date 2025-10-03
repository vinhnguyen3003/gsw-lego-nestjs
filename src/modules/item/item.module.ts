import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ItemCategoryModule } from '@modules/item-category/item-category.module';
import { ItemTagModule } from '@modules/item-tag/item-tag.module';

import { ItemEventHandlerService } from './item-event-handler.service';
import { ItemController } from './item.controller';
import { Item, ItemSchema } from './item.model';
import { ItemService } from './item.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: ItemSchema,
        name: Item.name,
      },
    ]),
    ItemCategoryModule,
    ItemTagModule,
  ],
  providers: [ItemService, ItemEventHandlerService],
  exports: [ItemService],
  controllers: [ItemController],
})
export class ItemModule {}
