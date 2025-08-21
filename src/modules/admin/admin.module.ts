import { Module } from '@nestjs/common';

import { CharacterModule } from '@modules/character/character.module';
import { ItemModule } from '@modules/item/item.module';
import { SystemUserModule } from '@modules/system-user/system-user.module';
import { UserModule } from '@modules/user/user.module';

import { AuthAdminController } from './controllers/auth-admin.controller';
import { CharacterAdminController } from './controllers/character-admin.controller';
import { ItemAdminController } from './controllers/item-admin.controller';
import { UserAdminController } from './controllers/user-admin.controller';
import { AuthAdminService } from './services/auth-admin.service';
import { UserAdminService } from './services/user-admin.service';

@Module({
  imports: [SystemUserModule, UserModule, CharacterModule, ItemModule],
  controllers: [
    AuthAdminController,
    UserAdminController,
    CharacterAdminController,
    ItemAdminController,
  ],
  providers: [UserAdminService, AuthAdminService],
})
export class AdminModule {}
