import { Module } from '@nestjs/common';

import { PrintifyModule } from '@modules/printify/printify.module';
import { ShopifyModule } from '@modules/shopify/shopify.module';

import { OrderController } from './order.controller';

@Module({
  imports: [PrintifyModule, ShopifyModule],
  controllers: [OrderController],
})
export class OrderModule {}
