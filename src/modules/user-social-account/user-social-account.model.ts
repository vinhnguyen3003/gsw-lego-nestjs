import { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HasTimestamp } from '@shared/types';
import { Audit } from '@shared/models/audit.model';

export type UserSocialAccountDocument = HydratedDocument<UserSocialAccount>;

@Schema({ collection: 'user_social_accounts', timestamps: true })
export class UserSocialAccount extends Audit {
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
