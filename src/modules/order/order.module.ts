import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PrintifyModule } from '@modules/printify/printify.module';
import { ProductModule } from '@modules/product/product.module';
import { ShopifyModule } from '@modules/shopify/shopify.module';
import { UserModule } from '@modules/user/user.module';

import { OrderCronService } from './order-cron.service';
import { OrderEventHandlerService } from './order-event-handler.service';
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
    UserModule,
    PrintifyModule,
    ProductModule,
  ],
  controllers: [OrderController],
  providers: [OrderService, OrderEventHandlerService, OrderCronService],
  exports: [OrderService],
  controllers: [OrderController],
})
export class OrderModule {}
