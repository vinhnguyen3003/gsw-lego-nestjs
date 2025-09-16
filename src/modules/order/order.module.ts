import { Module } from '@nestjs/common';

import { ShopifyModule } from '@modules/shopify/shopify.module';
import { UserModule } from '@modules/user/user.module';

@Module({
  imports: [ShopifyModule, UserModule],
})
export class OrderModule {}
