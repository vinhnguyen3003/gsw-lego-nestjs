import { Module } from '@nestjs/common';

import { CharacterModule } from '@modules/character/character.module';
import { FileExportModule } from '@modules/file-export/file-export.module';
import { ItemCategoryModule } from '@modules/item-category/item-category.module';
import { ItemTagModule } from '@modules/item-tag/item-tag.module';
import { ItemModule } from '@modules/item/item.module';
import { OrderModule } from '@modules/order/order.module';
import { OssModule } from '@modules/oss/oss.module';
import { ShopifyModule } from '@modules/shopify/shopify.module';
import { SystemUserModule } from '@modules/system-user/system-user.module';
import { UserModule } from '@modules/user/user.module';

import { AuthAdminController } from './controllers/auth-admin.controller';
import { CharacterAdminController } from './controllers/character-admin.controller';
import { ItemAdminController } from './controllers/item-admin.controller';
import { ItemCategoryAdminController } from './controllers/item-category-admin.controller';
import { ItemTagAdminController } from './controllers/item-tag-admin.controller';
import { OrderAdminController } from './controllers/order-admin.controller';
import { AdminUploadController } from './controllers/upload-admin.controller';
import { UserAdminController } from './controllers/user-admin.controller';
import { AuthAdminService } from './services/auth-admin.service';
import { OrderAdminService } from './services/order-admin.service';
import { UserAdminService } from './services/user-admin.service';

@Module({
  imports: [
    UserModule,
    CharacterModule,
    ItemModule,
    ItemTagModule,
    OssModule,
    ItemCategoryModule,
    SystemUserModule,
    UserModule,
    CharacterModule,
    ShopifyModule,
    OrderModule,
    FileExportModule,
  ],
  controllers: [
    CharacterAdminController,
    ItemAdminController,
    ItemTagAdminController,
    AdminUploadController,
    ItemCategoryAdminController,
    AuthAdminController,
    UserAdminController,
    OrderAdminController,
  ],

  providers: [UserAdminService, AuthAdminService, OrderAdminService],
})
export class AdminModule {}
