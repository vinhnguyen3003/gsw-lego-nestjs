import { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { ENTITY_STATUS } from '@shared/constants';
import { HasTimestamp } from '@shared/types';

export type UserDocument = HydratedDocument<User> & HasTimestamp;

@Schema({ collection: 'users', timestamps: true })
export class User {
  @Prop({
    type: Boolean,
    default: false,
  })
  isVerified: boolean;

  @Prop({
    type: String,
    index: true,
  })
  token: string;

  @Prop({
    type: String,
    unique: true,
  })
  username: string;

  @Prop({
    type: String,
    unique: true,
  })
  email: string;

  @Prop({
    type: String,
  })
  firstName: string;

  @Prop({
    type: String,
  })
  lastName: string;

  @Prop({
    type: String,
  })
  password: string;

  @Prop({
    type: Date,
  })
  birthdate: Date;

  @Prop({
    type: String,
  })
  country: string;

  @Prop({
    type: String,
    index: true,
  })
  googleId: string;

  @Prop({
    type: String,
  })
  socialType: string;

  @Prop({
    type: String,
    index: true,
    default: ENTITY_STATUS.ACTIVE,
  })
  status: ENTITY_STATUS;
}

export const UserSchema = SchemaFactory.createForClass(User);
