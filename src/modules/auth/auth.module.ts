import { Global, Module } from '@nestjs/common';

import { CommGatewayModule } from '@modules/comm-gateway/comm-gateway.module';
import { SystemUserModule } from '@modules/system-user/system-user.module';
import { SystemUserService } from '@modules/system-user/system-user.service';
import { UserSocialAccountModule } from '@modules/user-social-account/user-social-account.module';
import { UserModule } from '@modules/user/user.module';

import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import { AuthGuard } from '@shared/guards/auth.guard';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Global()
@Module({
  imports: [
    UserModule,
    CommGatewayModule,
    UserSocialAccountModule,
    SystemUserModule,
  ],
  providers: [AuthGuard, AuthService, AdminAuthGuard],
  exports: [AuthGuard, AuthService, AdminAuthGuard],
  controllers: [AuthController],
})
export class AuthModule {}
