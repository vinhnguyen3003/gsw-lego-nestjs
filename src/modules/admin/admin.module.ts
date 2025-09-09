import { Module } from '@nestjs/common';

import { CharacterModule } from '@modules/character/character.module';
import { ItemTagModule } from '@modules/item-tag/item-tag.module';
import { ItemModule } from '@modules/item/item.module';
import { OssModule } from '@modules/oss/oss.module';
import { UserModule } from '@modules/user/user.module';

import { CharacterAdminController } from './controllers/character-admin.controller';
import { ItemAdminController } from './controllers/item-admin.controller';
import { TagAdminController } from './controllers/tag-admin.controller';
import { AdminUploadController } from './controllers/upload-admin.controller';

@Module({
  imports: [UserModule, CharacterModule, ItemModule, ItemTagModule, OssModule],
  controllers: [
    CharacterAdminController,
    ItemAdminController,
    TagAdminController,
    AdminUploadController,
  ],
})
export class AdminModule {}
