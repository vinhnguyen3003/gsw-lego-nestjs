import { Global, Module } from '@nestjs/common';

import { CommGatewayModule } from '@modules/comm-gateway/comm-gateway.module';
import { SystemUserModule } from '@modules/system-user/system-user.module';
import { UserSocialAccountModule } from '@modules/user-social-account/user-social-account.module';
import { UserModule } from '@modules/user/user.module';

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
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
