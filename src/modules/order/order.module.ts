import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ShopifyModule } from '@modules/shopify/shopify.module';
import { UserModule } from '@modules/user/user.module';

import { Order, OrderSchema } from './order.model';
import { OrderService } from './order.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: OrderSchema,
        name: Order.name,
      },
    ]),
    UserModule,
    ShopifyModule,
  ],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
