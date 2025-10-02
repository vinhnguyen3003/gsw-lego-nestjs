import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { PRODUCT_STATUS } from '@shared/constants';
import { Audit } from '@shared/models/audit.model';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ collection: 'products', timestamps: true })
export class Product extends Audit {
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
    type: String,
    default: PRODUCT_STATUS.DRAFT,
    index: true,
  })
  status: PRODUCT_STATUS;

  @Prop({
    type: SchemaTypes.Mixed,
  })
  productData: any;

  @Prop({
    type: SchemaTypes.Mixed,
  })
  metadata: any;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
