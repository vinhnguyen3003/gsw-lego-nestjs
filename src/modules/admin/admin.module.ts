import { Module } from '@nestjs/common';

import { AuthModule } from '@modules/auth/auth.module';
import { SystemUserModule } from '@modules/system-user/system-user.module';
import { UserModule } from '@modules/user/user.module';

import { AuthAdminController } from './auth-admin.controller';
import { UserAdminController } from './user-admin.controller';
import { UserAdminService } from './user-admin.service';

@Module({
  imports: [SystemUserModule, UserModule, AuthModule],
  controllers: [AuthAdminController, UserAdminController],
  providers: [UserAdminService],
})
export class AdminModule {}
