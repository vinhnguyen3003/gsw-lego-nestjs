import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';

import { CommGatewayService } from './comm-gateway.service';

@Module({
  imports: [HttpModule],
  providers: [CommGatewayService],
  exports: [CommGatewayService],
})
export class CommGatewayModule {}
