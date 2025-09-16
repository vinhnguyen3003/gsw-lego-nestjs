import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Post, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { OrderService } from '@modules/order/order.service';

import { ENV_KEY, HEADER_KEY } from '@shared/constants';
import { isShopifyWebhookValid } from '@shared/utils/webhook';

@ApiTags('Webhook')
@Controller('webhooks')
@ApiBearerAuth()
export class WebhookController {
  constructor(
    protected configService: ConfigService,
    protected orderService: OrderService,
  ) {}

  @ApiOperation({ summary: 'Shopify webhook' })
  @Post('shopify')
  public async shopifyWebhook(@Req() req: any): Promise<HttpResponse> {
    const shopifyApiSecretKey = this.configService.getOrThrow(
      ENV_KEY.SHOPIFY_API_SECRET_KEY,
    );

    const hmac = req.headers[HEADER_KEY.SHOPIFY_HMAC_SHA256.toLowerCase()];
    const topic = req.headers[HEADER_KEY.SHOPIFY_TOPIC.toLowerCase()];
    const rawBody: Buffer = req.body;

    if (!isShopifyWebhookValid(rawBody, hmac, shopifyApiSecretKey)) {
      throw new Error('Invalid HMAC for incoming webhook');
    }

    const body = JSON.parse(rawBody.toString('utf8'));
    await this.orderService.syncShopifyOrders(topic, body);

    return {
      success: true,
    };
  }
}
