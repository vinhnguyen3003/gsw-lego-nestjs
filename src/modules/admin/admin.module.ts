import { Module } from '@nestjs/common';

import { SystemUserModule } from '@modules/system-user/system-user.module';

import { AuthAdminController } from './controllers/auth-admin.controller';
import { AuthAdminService } from './services/auth-admin.service';

@Module({
  imports: [SystemUserModule],
  controllers: [AuthAdminController],
  providers: [AuthAdminService],
})
export class AdminModule {}
