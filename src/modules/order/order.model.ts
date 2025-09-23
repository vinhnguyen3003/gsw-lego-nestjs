import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import {
  ORDER_STATUS,
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
} from '@shared/constants';
import { HasTimestamp } from '@shared/types';

export type OrderDocument = HydratedDocument<Order> & HasTimestamp;

@Schema({ collection: 'orders', timestamps: true })
export class Order {
  @Prop({ type: String, required: false, unique: true, index: true })
  externalId: string;

  @Prop({ type: String, required: true, index: true })
  userId: string;

  @Prop({ type: String, index: true })
  name: string;

  @Prop({
    type: String,
    enum: ORDER_STATUS,
    default: ORDER_STATUS.SUBMITTED,
  })
  status: ORDER_STATUS;

  @Prop({
    type: String,
    enum: SHOPIFY_FINANCIAL_STATUS,
    required: false,
  })
  financialStatus: SHOPIFY_FINANCIAL_STATUS;

  @Prop({
    type: String,
    enum: SHOPIFY_FULFILLMENT_STATUS,
    required: false,
  })
  fulfillmentStatus: SHOPIFY_FULFILLMENT_STATUS;

  @Prop({
    type: String,
    enum: SHOPIFY_DELIVERY_STATUS,
    required: false,
  })
  deliveryStatus: SHOPIFY_DELIVERY_STATUS;

  @Prop({ type: SchemaTypes.Mixed })
  totalPrice: Record<string, any>;

  @Prop({ type: String, index: true, required: true })
  email: string;

  @Prop({ type: SchemaTypes.Mixed })
  shippingAddress: Record<string, any>;

  @Prop({ type: [SchemaTypes.Mixed] })
  items: Record<string, any>[];

  @Prop({ type: Date, default: null })
  deletedAt: Date;

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
