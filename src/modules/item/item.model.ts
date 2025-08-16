import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HasTimestamp } from '@shared/types';

export type ItemDocument = HydratedDocument<Item> & HasTimestamp;
@Schema({ collection: 'items', timestamps: true })
export class Item {
  @Prop({ type: Object })
  image: Record<string, any>;

  @Prop({
    type: String,
    required: true,
    index: true,
  })
  type: string;

  @Prop({
    type: [String],
    index: true,
  })
  categoryId: string[];

  @Prop({ type: [String] })
  tag: string[];

  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

export const ItemSchema = SchemaFactory.createForClass(Item);
