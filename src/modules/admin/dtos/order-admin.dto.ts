import { IsAlphanumeric, Length } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class OrderIdDTO {
  @ApiProperty({
    description: 'The order id',
  })
  @IsAlphanumeric()
  @Length(24, 24)
  orderId: string;
}
