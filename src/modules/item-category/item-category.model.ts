import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { Audit } from '@shared/models/audit.model';

export type ItemCategoryDocument = HydratedDocument<ItemCategory> & Audit;

@Schema({ collection: 'item_categories', timestamps: true })
export class ItemCategory extends Audit {
  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

export const ItemCategorySchema = SchemaFactory.createForClass(ItemCategory);
