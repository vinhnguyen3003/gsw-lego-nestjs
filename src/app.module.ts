import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';

import { AdminModule } from '@modules/admin/admin.module';
import { AuditModule } from '@modules/audit/audit.module';
import { AuthModule } from '@modules/auth/auth.module';
import { CharacterModule } from '@modules/character/character.module';
import { GlobalModule } from '@modules/global/global.module';
import { ItemModule } from '@modules/item/item.module';
import { OrderModule } from '@modules/order/order.module';
import { ProductModule } from '@modules/product/product.module';
import { UserSocialAccountModule } from '@modules/user-social-account/user-social-account.module';
import { UserModule } from '@modules/user/user.module';
import { WebhookModule } from '@modules/webhook/webhook.module';

import { ENV_KEY } from '@shared/constants';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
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
    CharacterModule,
    ItemModule,
    UserSocialAccountModule,
    AdminModule,
    ProductModule,
    OrderModule,
    WebhookModule,
    ProductModule,
    AdminModule,
  ],
})
export class AppModule {}
