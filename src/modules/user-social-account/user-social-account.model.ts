import { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HasTimestamp } from '@shared/types';

export type UserSocialAccountDocument = HydratedDocument<UserSocialAccount> &
  HasTimestamp;

@Schema({ collection: 'user_social_accounts', timestamps: true })
export class UserSocialAccount {
  @Prop({
    type: String,
    unique: true,
  })
  userId: string;

  @Prop({
    type: String,
    index: true,
  })
  provider: string;

  @Prop({
    type: String,
    unique: true,
  })
  providerUserId: string;
}

export const UserSocialAccountSchema =
  SchemaFactory.createForClass(UserSocialAccount);
