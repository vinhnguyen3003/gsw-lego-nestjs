import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { ENTITY_STATUS, USER_LABEL } from '@shared/constants';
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
    nullable: true,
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
  })
  city: string;

  @Prop({
    type: String,
  })
  phone: string;

  @Prop({
    type: String,
  })
  location: string;

  @Prop({
    type: String,
    nullable: true,
  })
  note: string;

  @Prop({
    type: String,
    enum: USER_LABEL,
    default: USER_LABEL.NEW,
    nullable: true,
  })
  label: USER_LABEL;

  @Prop({
    type: String,
    index: true,
    default: ENTITY_STATUS.ACTIVE,
  })
  status: ENTITY_STATUS;

  @Prop({
    type: SchemaTypes.Mixed,
  })
  metadata: Record<string, any>;
}

export const UserSchema = SchemaFactory.createForClass(User);
