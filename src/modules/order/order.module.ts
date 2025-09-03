import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PrintifyModule } from '@modules/printify/printify.module';
import { ProductModule } from '@modules/product/product.module';
import { ShopifyModule } from '@modules/shopify/shopify.module';
import { UserModule } from '@modules/user/user.module';

import { OrderController } from './order.controller';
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
    ShopifyModule,
    ProductModule,
    UserModule,
    PrintifyModule,
  ],
  providers: [OrderService],
  exports: [OrderService],
  controllers: [OrderController],
})
export class OrderModule {}
