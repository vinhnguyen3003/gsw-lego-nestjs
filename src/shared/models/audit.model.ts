import { Prop } from '@nestjs/mongoose';

export class Audit {
  @Prop({ type: Date, default: null })
  deletedAt: Date | null;
}
