import { Module } from '@nestjs/common';

import { OrderModule } from '@modules/order/order.module';

import { WebhookController } from './webhook.controller';

@Module({
  imports: [OrderModule],
  controllers: [WebhookController],
})
export class WebhookModule {}
