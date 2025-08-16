import { Model } from 'mongoose';

import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { BaseCRUDService } from '@shared/services/base-crud.service';

import { UserSocialAccount } from './user-social-account.model';

@Injectable()
export class UserSocialAccountService extends BaseCRUDService {
  protected logger = new Logger(UserSocialAccountService.name);

  constructor(
    @InjectModel(UserSocialAccount.name)
    model: Model<UserSocialAccount>,
  ) {
    super(model);
  }
}
