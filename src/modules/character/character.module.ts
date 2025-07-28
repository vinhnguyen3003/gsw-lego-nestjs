import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AppearanceModule } from '@modules/appearance/appearance.module';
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
    AppearanceModule,
  ],
  providers: [CharacterService],
  exports: [CharacterService],
  controllers: [CharacterController],
})
export class CharacterModule {}
