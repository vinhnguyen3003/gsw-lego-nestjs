import { Module } from '@nestjs/common';

import { ShopifyModule } from '@modules/shopify/shopify.module';

import { OrderController } from './order.controller';

@Module({
  imports: [ShopifyModule],
  controllers: [OrderController],
})
export class OrderModule {}
