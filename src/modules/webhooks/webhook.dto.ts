import { IsEnum } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { WEBHOOK_TYPE } from '@shared/constants';

export class WebhookOfOrdersDTO {
  @ApiProperty()
  @IsEnum(WEBHOOK_TYPE)
  type: WEBHOOK_TYPE;
}
