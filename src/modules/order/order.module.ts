import { Module } from '@nestjs/common';

import { PrintifyModule } from '@modules/printify/printify.module';
import { UserModule } from '@modules/user/user.module';

import { OrderController } from './order.controller';

@Module({
  imports: [PrintifyModule, UserModule],
  controllers: [OrderController],
})
export class OrderModule {}
