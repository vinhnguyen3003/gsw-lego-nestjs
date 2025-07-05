import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type ExtraDocument = HydratedDocument<Extra>;
export type ExtraCategoryDocument = HydratedDocument<ExtraCategory>;

@Schema({ collection: 'extras', timestamps: true })
export class Extra {
  @Prop({ type: [[Object]], required: true })
  image: Record<string, any>[][];

  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'ExtraCategory',
    required: true,
  })
  categoryId: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  tag: string[];

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

@Schema({ collection: 'extra_categories', timestamps: true })
export class ExtraCategory {
  @Prop({ type: String, required: true, trim: true })
  name: string;
}

export const ExtraSchema = SchemaFactory.createForClass(Extra);
export const ExtraCategorySchema = SchemaFactory.createForClass(ExtraCategory);
