import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HasTimestamp } from '@shared/types';
import { HasDeletedAt } from '@shared/models/HasDeletedAt';

export type ItemDocument = HydratedDocument<Item> & HasTimestamp & HasDeletedAt;

@Schema({ collection: 'items', timestamps: true })
export class Item extends HasDeletedAt {
  @Prop({ type: Object })
  image: Record<string, any>;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({
    type: String,
    index: true,
  })
  categoryId: string;

  @Prop({ type: [String], index: true })
  tagIds: string[];

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

export const ItemSchema = SchemaFactory.createForClass(Item);
