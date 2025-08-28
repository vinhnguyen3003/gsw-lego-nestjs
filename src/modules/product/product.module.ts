import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PrintifyModule } from '@modules/printify/printify.module';
import { UserModule } from '@modules/user/user.module';

import { ProductController } from './product.controller';
import { Product, ProductSchema } from './product.model';
import { ProductService } from './product.service';

@Module({
  imports: [
    PrintifyModule,
    UserModule,
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
