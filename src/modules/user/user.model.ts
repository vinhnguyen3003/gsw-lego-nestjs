import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { ENTITY_STATUS } from '@shared/constants';
import { HasTimestamp } from '@shared/types';
import { Audit } from '@shared/models/audit.model';

export type UserDocument = HydratedDocument<User>;

@Schema({ collection: 'users', timestamps: true })
export class User extends Audit {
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
    index: true,
    default: ENTITY_STATUS.ACTIVE,
  })
  status: ENTITY_STATUS;

  @Prop({
    type: SchemaTypes.Mixed,
  })
  metadata: Record<string, any>;

  @Prop({
    type: String,
    nullable: true,
  })
  label: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
