import { Global, Module } from '@nestjs/common';

import { CommGatewayModule } from '@modules/comm-gateway/comm-gateway.module';
import { UserModule } from '@modules/user/user.module';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Global()
@Module({
  imports: [UserModule, CommGatewayModule],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
