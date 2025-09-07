import { Module } from '@nestjs/common';

import { CharacterModule } from '@modules/character/character.module';
import { ItemCategoryModule } from '@modules/item-category/item-category.module';
import { ItemTagModule } from '@modules/item-tag/item-tag.module';
import { ItemModule } from '@modules/item/item.module';
import { OssModule } from '@modules/oss/oss.module';
import { SystemUserModule } from '@modules/system-user/system-user.module';
import { UserModule } from '@modules/user/user.module';

import { ItemCategoryAdminController } from './controllers/admin-category.controller';
import { AdminUploadController } from './controllers/admin-upload.controller';
import { AuthAdminController } from './controllers/auth-admin.controller';
import { CharacterAdminController } from './controllers/character-admin.controller';
import { ItemAdminController } from './controllers/item-admin.controller';
import { TagAdminController } from './controllers/tag-admin.controller';
import { UserAdminController } from './controllers/user-admin.controller';
import { AuthAdminService } from './services/auth-admin.service';
import { UserAdminService } from './services/user-admin.service';

@Module({
  imports: [
    SystemUserModule,
    UserModule,
    CharacterModule,
    ItemModule,
    ItemTagModule,
    OssModule,
    ItemCategoryModule,
  ],
  controllers: [
    AuthAdminController,
    UserAdminController,
    CharacterAdminController,
    ItemAdminController,
    TagAdminController,
    AdminUploadController,
    ItemCategoryAdminController,
  ],
  providers: [UserAdminService, AuthAdminService],
})
export class AdminModule {}
