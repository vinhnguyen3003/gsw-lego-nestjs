import { Module } from '@nestjs/common';

import { SystemUserModule } from '@modules/system-user/system-user.module';
import { UserModule } from '@modules/user/user.module';

import { AuthAdminController } from './controllers/auth-admin.controller';
import { UserAdminController } from './controllers/user-admin.controller';
import { AuthAdminService } from './services/auth-admin.service';
import { UserAdminService } from './services/user-admin.service';

@Module({
  imports: [SystemUserModule, UserModule],
  controllers: [AuthAdminController, UserAdminController],
  providers: [UserAdminService, AuthAdminService],
})
export class AdminModule {}
