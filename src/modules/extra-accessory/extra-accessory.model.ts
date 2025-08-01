import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type ExtraAccessoryDocument = HydratedDocument<ExtraAccessory>;
export type ExtraAccessoryCategoryDocument =
  HydratedDocument<ExtraAccessoryCategory>;

@Schema({ collection: 'extra_accessories', timestamps: true })
export class ExtraAccessory {
  @Prop({ type: [[Object]], required: true })
  image: Record<string, any>[][];

  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({
    type: String,
    required: true,
  })
  categoryId: string;

  @Prop({ type: [String], default: [] })
  tag: string[];

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

@Schema({ collection: 'extra_accessory_categories', timestamps: true })
export class ExtraAccessoryCategory {
  @Prop({ type: String, required: true, trim: true })
  name: string;
}

export const ExtraAccessorySchema =
  SchemaFactory.createForClass(ExtraAccessory);
export const ExtraAccessoryCategorySchema = SchemaFactory.createForClass(
  ExtraAccessoryCategory,
);
