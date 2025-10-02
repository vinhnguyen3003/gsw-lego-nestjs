import { HydratedDocument } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { ENTITY_STATUS } from '@shared/constants';
import { Audit } from '@shared/models/audit.model';

export type SystemUserDocument = HydratedDocument<SystemUser>;

@Schema({ collection: 'system_users', timestamps: true })
export class SystemUser extends Audit {
  @Prop({
    type: String,
    unique: true,
  })
  username: string;

  @Prop({
    type: String,
    unique: true,
  })
  fullName: string;

  @Prop({
    type: String,
  })
  password: string;

  @Prop({
    type: String,
    index: true,
    default: ENTITY_STATUS.ACTIVE,
  })
  status: ENTITY_STATUS;
}

export const SystemUserSchema = SchemaFactory.createForClass(SystemUser);
