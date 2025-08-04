import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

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
  ],
  providers: [ItemService],
  exports: [ItemService],
  controllers: [ItemController],
})
export class ItemModule {}
