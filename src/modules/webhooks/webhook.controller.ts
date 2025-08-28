import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Webhook')
@Controller('webhooks')
@ApiBearerAuth()
export class WebhookController {
  constructor() {}

  @ApiOperation({ summary: 'test webhook' })
  @Post()
  public async testWebhook(@Body() payload: any): Promise<HttpResponse> {
    return {
      success: true,
      data: payload,
    };
  }
}
