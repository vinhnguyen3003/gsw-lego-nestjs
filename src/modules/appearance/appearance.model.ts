import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { DEFAULT_APPEARANCE_TYPES } from '@shared/constants';
import { AppearanceType } from '@shared/types';

export type AppearanceDocument = HydratedDocument<Appearance>;
export type AppearanceCategoryDocument = HydratedDocument<AppearanceCategory>;

@Schema({ collection: 'appearances', timestamps: true })
export class Appearance {
  @Prop({ type: [[Object]], required: true })
  image: Record<string, any>[][];

  @Prop({
    type: String,
    enum: Object.values(DEFAULT_APPEARANCE_TYPES),
    required: true,
  })
  type: AppearanceType;

  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'AppearanceCategory',
    required: true,
  })
  categoryId: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  tag: string[];

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

@Schema({ collection: 'appearance_categories', timestamps: true })
export class AppearanceCategory {
  @Prop({ type: String, required: true, trim: true })
  name: string;
}

export const AppearanceSchema = SchemaFactory.createForClass(Appearance);
export const AppearanceCategorySchema =
  SchemaFactory.createForClass(AppearanceCategory);
