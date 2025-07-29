import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { MongooseModule } from '@nestjs/mongoose';

import { AppearanceModule } from '@modules/appearance/appearance.module';
import { AuditModule } from '@modules/audit/audit.module';
import { AuthModule } from '@modules/auth/auth.module';
import { CharacterModule } from '@modules/character/character.module';
import { ExtraAccessoryModule } from '@modules/extra-accessory/extra-accessory.module';
import { GlobalModule } from '@modules/global/global.module';
import { UserModule } from '@modules/user/user.module';

import { ENV_KEY } from '@shared/constants';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.local.env', '.env'],
    }),
    MongooseModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow(ENV_KEY.MONGO_URI),
      }),
      inject: [ConfigService],
    }),
    AuditModule,
    GlobalModule,
    UserModule,
    AuthModule,
    AppearanceModule,
    ExtraAccessoryModule,
    CharacterModule,
  ],
})
export class AppModule {}
