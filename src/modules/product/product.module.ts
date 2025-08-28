import { Module } from '@nestjs/common';

import { PrintifyModule } from '@modules/printify/printify.module';
import { UserModule } from '@modules/user/user.module';

import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
  imports: [PrintifyModule, UserModule],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
