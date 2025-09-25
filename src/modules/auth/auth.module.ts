import { Global, Module } from '@nestjs/common';

import { CommGatewayModule } from '@modules/comm-gateway/comm-gateway.module';
import { UserSocialAccountModule } from '@modules/user-social-account/user-social-account.module';
import { UserModule } from '@modules/user/user.module';

import { AuthGuard } from '@shared/guards/auth.guard';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Global()
@Module({
  imports: [UserModule, CommGatewayModule, UserSocialAccountModule],
  providers: [AuthGuard, AuthService],
  exports: [AuthGuard, AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
