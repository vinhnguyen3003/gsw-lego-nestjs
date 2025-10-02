import { Prop } from '@nestjs/mongoose';

export class HasDeletedAt {
  @Prop({ type: Date, default: null })
  deletedAt: Date | null;
}
