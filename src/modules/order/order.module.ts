import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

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
  ],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
