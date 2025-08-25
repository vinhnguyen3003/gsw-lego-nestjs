import { Module } from '@nestjs/common';

import { PrintifyModule } from '@modules/printify/printify.module';

import { OrderController } from './order.controller';

@Module({
  imports: [PrintifyModule],
  controllers: [OrderController],
})
export class OrderModule {}
