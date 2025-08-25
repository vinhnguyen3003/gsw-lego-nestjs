import { Module } from '@nestjs/common';

import { PrintifyService } from './Printify.service';

@Module({
  providers: [PrintifyService],
  exports: [PrintifyService],
})
export class PrintifyModule {}
