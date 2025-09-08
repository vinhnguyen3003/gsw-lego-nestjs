import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { createDefaultMetadata } from '@shared/constants';
import { CharacterMetadata, HasTimestamp } from '@shared/types';

export type CharacterDocument = HydratedDocument<Character> & HasTimestamp;

@Schema({ collection: 'characters', timestamps: true })
export class Character {
  @Prop({ type: String, trim: true, unique: true })
  name: string;

  @Prop({
    type: String,
    required: true,
    index: true,
  })
  userId: string;

  @Prop({
    type: SchemaTypes.Mixed,
    default: createDefaultMetadata,
  })
  metadata: CharacterMetadata;
}

export const CharacterSchema = SchemaFactory.createForClass(Character);
