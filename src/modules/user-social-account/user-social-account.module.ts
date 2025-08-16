import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  UserSocialAccount,
  UserSocialAccountSchema,
} from './user-social-account.model';
import { UserSocialAccountService } from './user-social-account.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: UserSocialAccountSchema,
        name: UserSocialAccount.name,
      },
    ]),
  ],
  providers: [UserSocialAccountService],
  exports: [UserSocialAccountService],
})
export class UserSocialAccountModule {}
