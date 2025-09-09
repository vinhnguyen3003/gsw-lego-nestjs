import { Module } from '@nestjs/common';

import { CharacterModule } from '@modules/character/character.module';
import { ItemTagModule } from '@modules/item-tag/item-tag.module';
import { ItemModule } from '@modules/item/item.module';
import { UserModule } from '@modules/user/user.module';

import { CharacterAdminController } from './controllers/character-admin.controller';
import { ItemAdminController } from './controllers/item-admin.controller';
import { TagAdminController } from './controllers/tag-admin.controller';

@Module({
  imports: [UserModule, CharacterModule, ItemModule, ItemTagModule],
  controllers: [
    CharacterAdminController,
    ItemAdminController,
    TagAdminController,
  ],
})
export class AdminModule {}
