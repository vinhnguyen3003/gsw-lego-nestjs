import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HasTimestamp } from '@shared/types';

export type ItemCategoryDocument = HydratedDocument<ItemCategory> &
  HasTimestamp;

@Schema({ collection: 'item_categories', timestamps: true })
export class ItemCategory {
  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

export const ItemCategorySchema = SchemaFactory.createForClass(ItemCategory);
