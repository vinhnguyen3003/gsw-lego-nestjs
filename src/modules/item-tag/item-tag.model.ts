import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HasDeletedAt } from '@shared/models/audit.model';
import { HasTimestamp } from '@shared/types';

export type ItemTagDocument = HydratedDocument<ItemTag> &
  HasTimestamp &
  HasDeletedAt;

@Schema({ collection: 'item_tags', timestamps: true })
export class ItemTag extends HasDeletedAt {
  @Prop({ type: String, required: true })
  name: string;

  @Prop({
    type: [String],
    index: true,
  })
  categoryIds: string[];

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

export const ItemTagSchema = SchemaFactory.createForClass(ItemTag);
