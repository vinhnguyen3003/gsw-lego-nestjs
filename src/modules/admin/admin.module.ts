import { Module } from '@nestjs/common';

import { CharacterModule } from '@modules/character/character.module';
import { ItemModule } from '@modules/item/item.module';
import { UserModule } from '@modules/user/user.module';
import { CharacterAdminController } from './controllers/character-admin.controller';
import { ItemAdminController } from './controllers/item-admin.controller';

@Module({
  imports: [UserModule, CharacterModule, ItemModule],
  controllers: [
    CharacterAdminController,
    ItemAdminController,
  ],
})
export class AdminModule {}
