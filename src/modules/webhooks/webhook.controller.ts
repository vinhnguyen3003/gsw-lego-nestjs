import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Param, Post, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { OrderService } from '@modules/order/order.service';

import { ENV_KEY, HEADER_KEY } from '@shared/constants';
import { verifyShopifyWebhook } from '@shared/utils/webhook';

import { WebhookOfOrdersDTO } from './webhook.dto';

@ApiTags('Webhook')
@Controller('webhooks')
@ApiBearerAuth()
export class WebhookController {
  constructor(
    protected configService: ConfigService,
    protected orderService: OrderService,
  ) {}

  @ApiOperation({ summary: 'test webhook' })
  @Post('shopify/:type')
  public async testWebhook(
    @Req() req: any,
    @Param() dto: WebhookOfOrdersDTO,
  ): Promise<HttpResponse> {
    const shopifyApiSecretKey = this.configService.getOrThrow(
      ENV_KEY.SHOPIFY_API_SECRET_KEY,
    );

    const hmac = req.headers[HEADER_KEY.SHOPIFY_HMAC_SHA256.toLowerCase()];
    const rawBody: Buffer = req.body;

    if (!verifyShopifyWebhook(rawBody, hmac, shopifyApiSecretKey)) {
      throw new Error('Invalid HMAC for incoming webhook');
    }

    const type = req.params.type;
    const body = JSON.parse(rawBody.toString('utf8'));

    console.log(`Đã nhận webhook: ${type}`);
    await this.orderService.syncShopifyOrdersWithWebhook(type, body);

    return {
      success: true,
    };
  }
}
