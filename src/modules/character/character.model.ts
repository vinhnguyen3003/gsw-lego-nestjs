import { HydratedDocument, SchemaTypes } from 'mongoose';

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { createDefaultMetadata } from '@shared/constants';
import { CharacterMetadata } from '@shared/types';

export type CharacterDocument = HydratedDocument<Character>;

@Schema({ collection: 'characters', timestamps: true })
export class Character {
  @Prop({ type: [[Object]] })
  image: Record<string, any>[][];

  @Prop({ type: String, trim: true })
  name: string;

  @Prop({
    type: String,
    required: true,
  })
  userId: string;

  @Prop({
    type: SchemaTypes.Mixed,
    default: createDefaultMetadata,
  })
  metadata: CharacterMetadata;
}

export const CharacterSchema = SchemaFactory.createForClass(Character);
