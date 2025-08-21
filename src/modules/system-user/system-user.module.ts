import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CommGatewayModule } from '@modules/comm-gateway/comm-gateway.module';

import { SystemUser, SystemUserSchema } from './system-user.model';
import { SystemUserService } from './system-user.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: SystemUser.name,
        schema: SystemUserSchema,
      },
    ]),
    CommGatewayModule,
  ],
  providers: [SystemUserService],
  exports: [SystemUserService],
})
export class SystemUserModule {}
