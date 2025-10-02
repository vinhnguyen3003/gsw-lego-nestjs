import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import {
  ORDER_STATUS,
  SHOPIFY_DELIVERY_STATUS,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
} from '@shared/constants';
import { Audit } from '@shared/models/audit.model';
import { HasTimestamp } from '@shared/types';

export type OrderDocument = HydratedDocument<Order> & HasTimestamp & Audit;

@Schema({ collection: 'orders', timestamps: true })
export class Order extends Audit {
  @Prop({ type: String, required: false, index: true })
  externalId: string;

  @Prop({ type: String, index: true })
  name: string;

  @Prop({
    type: String,
    index: true,
    default: ORDER_STATUS.SUBMITTED,
  })
  status: ORDER_STATUS;

  @Prop({
    type: String,
    index: true,
    required: false,
  })
  financialStatus: SHOPIFY_FINANCIAL_STATUS;

  @Prop({
    type: String,
    index: true,
    required: false,
  })
  fulfillmentStatus: SHOPIFY_FULFILLMENT_STATUS;

  @Prop({
    type: String,
    index: true,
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

  @Prop({ type: SchemaTypes.Mixed })
  metadata: Record<string, any>;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
