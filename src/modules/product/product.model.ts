import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HasTimestamp } from '@shared/types';

export type ProductDocument = HydratedDocument<Product> & HasTimestamp;

@Schema({ collection: 'products', timestamps: true })
export class Product {
  @Prop({
    type: String,
    index: true,
  })
  userId: string;

  @Prop({
    type: String,
    index: true,
  })
  externalProductId: string;

  @Prop({
    index: true,
  })
  status: string;

  @Prop({
    type: SchemaTypes.Mixed,
  })
  productData: any;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
