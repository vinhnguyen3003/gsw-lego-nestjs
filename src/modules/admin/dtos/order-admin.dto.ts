import { IsAlphanumeric, MaxLength, MinLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class OrderIdDTO {
  @ApiProperty()
  @IsAlphanumeric()
  @MinLength(24)
  @MaxLength(24)
  orderId: string;
}
