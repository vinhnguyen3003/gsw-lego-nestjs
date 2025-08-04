import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ItemModule } from '@modules/item/item.module';
import { UserModule } from '@modules/user/user.module';

import { CharacterController } from './character.controller';
import { Character, CharacterSchema } from './character.model';
import { CharacterService } from './character.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        schema: CharacterSchema,
        name: Character.name,
      },
    ]),
    UserModule,
    ItemModule,
  ],
  providers: [CharacterService],
  exports: [CharacterService],
  controllers: [CharacterController],
})
export class CharacterModule {}
