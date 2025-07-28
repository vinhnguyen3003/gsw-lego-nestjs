import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HasTimestamp } from '@shared/types';

export type AppearanceDocument = HydratedDocument<Appearance> & HasTimestamp;
export type AppearanceCategoryDocument = HydratedDocument<AppearanceCategory> &
  HasTimestamp;

@Schema({ collection: 'appearances', timestamps: true })
export class Appearance {
  @Prop({ type: [[Object]], required: true })
  image: Record<string, any>[][];

  @Prop({
    type: String,
    required: true,
  })
  type: string;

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

@Schema({ collection: 'appearance_categories', timestamps: true })
export class AppearanceCategory {
  @Prop({ type: String, required: true, trim: true })
  name: string;
}

export const AppearanceSchema = SchemaFactory.createForClass(Appearance);
export const AppearanceCategorySchema =
  SchemaFactory.createForClass(AppearanceCategory);
