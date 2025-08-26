import { Module } from '@nestjs/common';

import { ShopifyModule } from '@modules/shopify/shopify.module';

import { OrderAdminController } from './controllers/order-admin.controller';

@Module({
  imports: [ShopifyModule],
  controllers: [OrderAdminController],
})
export class AdminModule {}
